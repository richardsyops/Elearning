(() => {
 "use strict";
 const $=id=>document.getElementById(id),quizArea=$("quiz-area"),FEEDBACK_KEY="elearning-demo-feedback-v1",ATTEMPT_KEY="elearning-demo-attempts-v1";
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const announcements=[
  {date:"2026-12-07",title:"Welcome to the learning workspace",body:"Explore the course catalogue and continue lessons from your student portal."},
  {date:"2026-12-07",title:"Assessment guidance",body:"Complete all lessons before taking the course knowledge check. A score of 70% is required to pass the demo assessment."},
  {date:"2026-12-07",title:"Demo certificate notice",body:"Certificates in this demonstration are for interface testing only and are not official qualifications."}
 ];
 $("announcements").innerHTML=announcements.map(a=>'<article class="announcement"><time>'+a.date+'</time><h3>'+a.title+'</h3><p>'+a.body+'</p></article>').join("");
 const repository=window.ElearningCourseRepository.createRepository({storage:window.localStorage});
 repository.load().then(courses=>{
  const store=window.ElearningDemoStore.createStore({storage:window.localStorage,courses});
  const enrolled=store.getDashboard();
  $("feedback-course").innerHTML=enrolled.map(item=>'<option value="'+esc(item.course.id)+'">'+esc(item.course.title)+'</option>').join("");
  if(!enrolled.length){quizArea.innerHTML='<p class="muted">Enrol in a course from the <a href="portal.html">student portal</a> to unlock its assessment.</p>';return;}
  const attempts=JSON.parse(localStorage.getItem(ATTEMPT_KEY)||"{}");
  quizArea.innerHTML=enrolled.map(item=>{
   const quiz=window.ElearningEngagement.quizzes[item.course.id];
   if(!quiz)return '<p>No assessment has been authored for '+esc(item.course.title)+' yet.</p>';
   const eligible=item.progress.percentage===100;
   return '<article class="quiz-card"><h3>'+esc(item.course.title)+'</h3><p class="muted">Lessons completed: '+item.progress.completed+'/'+item.progress.total+' · '+(eligible?"Assessment unlocked":"Complete all lessons to unlock")+'</p><form data-quiz="'+esc(item.course.id)+'" '+(!eligible?"":"")+'>'+quiz.map((q,i)=>'<fieldset class="quiz-question"><legend>'+(i+1)+'. '+esc(q.question)+'</legend>'+q.options.map((option,j)=>'<label><input type="radio" name="'+esc(q.id)+'" value="'+j+'" required '+(!eligible?"disabled":"")+'><span>'+esc(option)+'</span></label>').join("")+'</fieldset>').join("")+'<button class="engage-button" type="submit" '+(!eligible?"disabled":"")+'>Submit assessment</button></form><div class="quiz-result '+(attempts[item.course.id]&&attempts[item.course.id].passed?"":"fail")+'" id="result-'+esc(item.course.id)+'">'+(attempts[item.course.id]?"Last score: "+attempts[item.course.id].percentage+"% · "+(attempts[item.course.id].passed?"Passed":"Not passed"):"")+'</div></article>';
  }).join("");
  quizArea.addEventListener("submit",event=>{
   const form=event.target.closest("[data-quiz]");if(!form)return;event.preventDefault();
   const courseId=form.dataset.quiz,quiz=window.ElearningEngagement.quizzes[courseId],answers=quiz.map(q=>{const choice=form.querySelector('input[name="'+q.id+'"]:checked');return choice?Number(choice.value):-1;});
   const result=window.ElearningEngagement.gradeQuiz(quiz,answers);attempts[courseId]=result;localStorage.setItem(ATTEMPT_KEY,JSON.stringify(attempts));
   $("result-"+courseId).className="quiz-result "+(result.passed?"":"fail");
   $("result-"+courseId).textContent="Score: "+result.percentage+"% · "+(result.passed?"Passed":"Not passed — review the lessons and try again.")+" "+result.results.map(r=>r.correct?"✓":"✗").join(" ");
   const course=courses.find(c=>c.id===courseId),progress=store.getProgress(courseId);
   if(window.ElearningEngagement.canIssueCertificate(progress,result))showCertificate(course,store);
  });
  Object.keys(attempts).forEach(id=>{const course=courses.find(c=>c.id===id);if(course&&window.ElearningEngagement.canIssueCertificate(store.getProgress(id),attempts[id]))showCertificate(course,store);});
  $("feedback-form").addEventListener("submit",event=>{
   event.preventDefault();const feedback=JSON.parse(localStorage.getItem(FEEDBACK_KEY)||"[]");
   feedback.push({courseId:$("feedback-course").value,message:$("feedback-message").value.trim(),rating:Number($("feedback-rating").value),createdAt:new Date().toISOString()});
   localStorage.setItem(FEEDBACK_KEY,JSON.stringify(feedback));$("feedback-message").value="";$("feedback-status").textContent="Feedback saved in this browser's demo storage.";
  });
 }).catch(error=>{quizArea.textContent=error.message;});
 function showCertificate(course,store){
  const session=window.ElearningDemoAuth.createAuth(window.localStorage).getSession();
  $("certificate-name").textContent=session&&session.role==="student"?session.name:"Demo Learner";
  $("certificate-course").textContent=course.title;
  $("certificate-date").textContent="Completed "+new Date().toLocaleDateString();
  $("certificate-panel").hidden=false;
 }
 $("print-certificate").addEventListener("click",()=>window.print());
})();
