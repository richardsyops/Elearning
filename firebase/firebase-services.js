import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, query, where, setDoc, addDoc, updateDoc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js";

const REQUIRED_CONFIG=["apiKey","authDomain","projectId","appId"];
export function validateFirebaseConfig(config){
  if(!config||typeof config!=="object")throw new Error("Firebase configuration is missing.");
  const missing=REQUIRED_CONFIG.filter(key=>typeof config[key]!=="string"||!config[key].trim()||config[key].startsWith("YOUR_"));
  if(missing.length)throw new Error("Firebase is not configured. Missing: "+missing.join(", "));
  return true;
}
export function createFirebaseServices(config){
  validateFirebaseConfig(config);
  const app=initializeApp(config);
  const auth=getAuth(app),db=getFirestore(app),storage=getStorage(app);

  async function registerStudent({email,password,displayName}){
    if(!email||!password||password.length<8||!displayName)throw new Error("Provide a name, valid email, and password of at least 8 characters.");
    const credential=await createUserWithEmailAndPassword(auth,email,password);
    await updateProfile(credential.user,{displayName});
    await setDoc(doc(db,"users",credential.user.uid),{
      uid:credential.user.uid,email:credential.user.email,displayName,role:"student",status:"pending",createdAt:serverTimestamp()
    });
    const pendingProfile={uid:credential.user.uid,email:credential.user.email,displayName,status:"pending"};
    await signOut(auth);
    return pendingProfile;
  }
  async function login(email,password){
    const credential=await signInWithEmailAndPassword(auth,email,password);
    const profile=await getDoc(doc(db,"users",credential.user.uid));
    if(!profile.exists()){
      await signOut(auth);
      throw new Error("Your account profile is not ready. Contact the platform administrator.");
    }
    const data=profile.data();
    if(data.status!=="active"){
      await signOut(auth);
      throw new Error("Your account is awaiting administrator approval.");
    }
    return {user:credential.user,profile:data};
  }
  async function currentProfile(){
    const user=auth.currentUser;if(!user)return null;
    const snapshot=await getDoc(doc(db,"users",user.uid));return snapshot.exists()?snapshot.data():null;
  }
  async function listPublishedCourses(){
    const result=await getDocs(query(collection(db,"courses"),where("status","==","published")));
    return result.docs.map(item=>({id:item.id,...item.data()}));
  }
  async function enroll(courseId){
    const user=auth.currentUser;if(!user)throw new Error("Sign in to enrol.");
    const course=await getDoc(doc(db,"courses",courseId));
    if(!course.exists()||course.data().status!=="published")throw new Error("This course is not available.");
    const enrollmentRef=doc(db,"users",user.uid,"enrollments",courseId);
    const existing=await getDoc(enrollmentRef);
    if(!existing.exists())await setDoc(enrollmentRef,{courseId,completedLessonIds:[],lastLessonId:null,enrolledAt:serverTimestamp(),updatedAt:serverTimestamp()});
    return enrollmentRef.id;
  }
  async function saveProgress(courseId,{completedLessonIds,lastLessonId}){
    const user=auth.currentUser;if(!user)throw new Error("Sign in to save progress.");
    if(!Array.isArray(completedLessonIds))throw new Error("Completed lesson IDs must be a list.");
    const enrollmentRef=doc(db,"users",user.uid,"enrollments",courseId),existing=await getDoc(enrollmentRef);
    if(!existing.exists())throw new Error("Enrol in this course before saving progress.");
    await setDoc(enrollmentRef,{completedLessonIds:[...new Set(completedLessonIds)],lastLessonId:lastLessonId||null,updatedAt:serverTimestamp()},{merge:true});
  }
  async function listAllCourses(){
    const result=await getDocs(collection(db,"courses"));
    return result.docs.map(item=>({id:item.id,...item.data()}));
  }
  async function saveCourse(course){
    if(!course||!course.id||!course.title||!Array.isArray(course.lessons)||!course.lessons.length)throw new Error("Course ID, title, and at least one lesson are required.");
    const courseRef=doc(db,"courses",course.id);
    await setDoc(courseRef,{id:course.id,title:course.title,category:course.category,level:course.level,instructor:course.instructor,description:course.description,durationMinutes:course.durationMinutes,status:course.status||"draft",updatedAt:serverTimestamp()},{merge:true});
    const existing=await getDocs(collection(db,"courses",course.id,"lessons"));
    const nextIds=new Set(course.lessons.map(lesson=>lesson.id));
    for(const oldLesson of existing.docs)if(!nextIds.has(oldLesson.id))await deleteDoc(oldLesson.ref);
    for(const lesson of course.lessons)await setDoc(doc(db,"courses",course.id,"lessons",lesson.id),{...lesson,updatedAt:serverTimestamp()},{merge:true});
  }
  async function deleteCourse(courseId){
    const lessons=await getDocs(collection(db,"courses",courseId,"lessons"));
    for(const lesson of lessons.docs)await deleteDoc(lesson.ref);
    await deleteDoc(doc(db,"courses",courseId));
  }
  async function listPendingStudents(){
    const result=await getDocs(query(collection(db,"users"),where("status","==","pending")));
    return result.docs.map(item=>({id:item.id,...item.data()}));
  }
  async function reviewStudent(uid,status,role){
    if(!["active","rejected"].includes(status))throw new Error("Choose active or rejected status.");
    const update={status,updatedAt:serverTimestamp()};
    if(role&&["student","admin"].includes(role))update.role=role;
    await updateDoc(doc(db,"users",uid),update);
  }
  async function submitFeedback({courseId,message,rating}){
    const user=auth.currentUser;if(!user)throw new Error("Sign in to submit feedback.");
    if(typeof message!=="string"||!message.trim()||message.length>2000)throw new Error("Feedback must contain 1–2000 characters.");
    if(!Number.isInteger(rating)||rating<1||rating>5)throw new Error("Rating must be between 1 and 5.");
    await addDoc(collection(db,"feedback"),{uid:user.uid,courseId:courseId||null,message:message.trim(),rating,createdAt:serverTimestamp()});
  }
  async function uploadCourseAsset(courseId,file){
    if(!auth.currentUser)throw new Error("Sign in before uploading.");
    if(!file||file.size>10*1024*1024)throw new Error("Choose a file smaller than 10 MB.");
    if(!["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type))throw new Error("Only JPG, PNG, WebP, and PDF files are accepted.");
    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
    const target=ref(storage,"course-assets/"+courseId+"/"+Date.now()+"-"+safeName);
    await uploadBytes(target,file,{contentType:file.type});
    return getDownloadURL(target);
  }
  return {app,auth,db,storage,registerStudent,login,logout:()=>signOut(auth),onAuthStateChanged:callback=>onAuthStateChanged(auth,callback),currentProfile,listPublishedCourses,listAllCourses,saveCourse,deleteCourse,listPendingStudents,reviewStudent,enroll,saveProgress,submitFeedback,uploadCourseAsset};
}
