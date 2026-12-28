const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const adapter=fs.readFileSync("firebase/firebase-services.js","utf8");
const firestore=fs.readFileSync("firestore.rules","utf8");
const storage=fs.readFileSync("storage.rules","utf8");
const example=fs.readFileSync("firebase-config.example.js","utf8");
test("Firebase adapter covers auth course progress feedback and admin operations",()=>{
 for(const method of ["registerStudent","login","listPublishedCourses","listAllCourses","saveCourse","deleteCourse","listPendingStudents","reviewStudent","enroll","saveProgress","submitFeedback","uploadCourseAsset"])assert.ok(adapter.includes("function "+method),"missing "+method);
});
test("new students are pending and cannot self-assign administrator role",()=>{
 assert.match(adapter,/role:"student",status:"pending"/);
 assert.match(firestore,/request\.resource\.data\.role == 'student'/);
 assert.match(firestore,/request\.resource\.data\.status == 'pending'/);
});
test("Firestore rules scope enrolments to owners and deny client certificate writes",()=>{
 assert.match(firestore,/match \/enrollments\/\{courseId\}/);
 assert.match(firestore,/allow write: if false/);
 assert.match(firestore,/function admin\(\)/);
});
test("Storage rules expose course assets only to admins or active students in published courses",()=>{
 assert.match(storage,/function publishedCourse\\(courseId\\)/);
 assert.match(storage,/allow read: if admin\\(\\) \\|\\| \\(activeUser\\(\\) && publishedCourse\\(courseId\\)\\)/);
});
test("Storage rules limit uploads to approved file types and size",()=>{
 assert.match(storage,/10 \* 1024 \* 1024/);
 assert.match(storage,/image\/\(jpeg\|png\|webp\)\|application\/pdf/);
});
test("Firebase config template contains placeholders, not a live project credential",()=>{
 assert.match(example,/YOUR_FIREBASE_WEB_API_KEY/);
 assert.doesNotMatch(example,/AIza[0-9A-Za-z_-]{30,}/);
});
test("private local config and Firebase CLI state are ignored",()=>{
 const ignore=fs.readFileSync(".gitignore","utf8");
 assert.match(ignore,/firebase-config\.js/);
 assert.match(ignore,/\.firebaserc/);
});
