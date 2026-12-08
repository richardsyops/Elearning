(() => {
  "use strict";
  const $=id=>document.getElementById(id),guard=$("admin-guard"),app=$("admin-app");
  const auth=window.ElearningDemoAuth.createAuth(window.localStorage),session=auth.getSession();
  if(!session||session.role!=="admin"){guard.hidden=false;return;}
  app.hidden=false;
  const repository=window.ElearningCourseRepository.createRepository({storage:window.localStorage});
  let courses=[];
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const slug=window.ElearningCourseRepository.slug;
  function render(){
    const state=JSON.parse(localStorage.getItem("elearning-demo-state-v1")||'{"enrollments":[]}');
    $("admin-stats").innerHTML='<div class="admin-stat"><strong>'+courses.length+'</strong><span>Total demo courses</span></div><div class="admin-stat"><strong>'+courses.filter(c=>(c.status||"published")==="published").length+'</strong><span>Published courses</span></div><div class="admin-stat"><strong>'+state.enrollments.length+'</strong><span>Demo enrolments</span></div>';
    $("admin-courses").innerHTML=courses.map(course=>'<article class="admin-course"><div><h3>'+esc(course.title)+'</h3><p>'+esc(course.category)+' · '+esc(course.level)+' · '+course.lessons.length+' lessons · <span class="status-label">'+esc(course.status||"published")+'</span></p></div><div class="admin-actions"><button class="admin-action" data-edit="'+esc(course.id)+'">Edit</button><button class="admin-action" data-status="'+esc(course.id)+'">'+((course.status||"published")==="published"?"Unpublish":"Publish")+'</button><button class="admin-action danger" data-delete="'+esc(course.id)+'">Delete</button></div></article>').join("");
    const rows=state.enrollments.map(enrol=>{const course=courses.find(c=>c.id===enrol.courseId);return course?'<tr><td>'+esc(course.title)+'</td><td>'+enrol.completedLessons.length+' / '+course.lessons.length+'</td><td>'+new Date(enrol.enrolledAt).toLocaleDateString()+'</td></tr>':"";}).join("");
    $("admin-enrolments").innerHTML=rows?'<table class="enrolment-table"><thead><tr><th>Course</th><th>Lessons completed</th><th>Enrolled</th></tr></thead><tbody>'+rows+'</tbody></table>':'<p class="muted">No demo enrolments have been recorded in this browser.</p>';
  }
  function openEditor(course){
    $("editor-panel").hidden=false;$("editor-title").textContent=course?"Edit course":"Create a course";
    $("course-id").value=course?course.id:"";$("course-title").value=course?course.title:"";$("course-category").value=course?course.category:"";
    $("course-level").value=course?course.level:"Beginner";$("course-instructor").value=course?course.instructor:"";
    $("course-duration").value=course?course.durationMinutes:60;$("course-description").value=course?course.description:"";
    $("course-lessons").value=course?course.lessons.map(l=>l.title).join("\n"):"Introduction\nCore concepts\nPractical exercise";
    $("course-status").value=course?(course.status||"published"):"draft";$("form-status").textContent="";$("form-status").className="form-status";
    $("editor-panel").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function save(){
    const id=$("course-id").value||slug($("course-title").value)+"-"+Date.now().toString(36);
    const titles=$("course-lessons").value.split("\n").map(v=>v.trim()).filter(Boolean);
    if(!titles.length)throw new Error("Add at least one lesson.");
    const existing=courses.find(c=>c.id===id);
    const duration=Number($("course-duration").value);
    const course={id,title:$("course-title").value.trim(),category:$("course-category").value.trim(),level:$("course-level").value,instructor:$("course-instructor").value.trim(),durationMinutes:duration,description:$("course-description").value.trim(),priceLabel:"Free demo",thumbnail:existing?existing.thumbnail:"Book-Hand.webp",status:$("course-status").value,lessons:titles.map((title,index)=>({id:slug(id+"-"+title)+"-"+(index+1),title,type:"reading",durationMinutes:Math.max(5,Math.round(duration/titles.length))}))};
    const next=existing?courses.map(c=>c.id===id?course:c):[...courses,course];
    repository.save(next);courses=next;render();$("editor-panel").hidden=true;
  }
  $("new-course").addEventListener("click",()=>openEditor(null));
  $("cancel-edit").addEventListener("click",()=>$("editor-panel").hidden=true);
  $("course-form").addEventListener("submit",event=>{event.preventDefault();try{save();}catch(error){$("form-status").textContent=error.message;$("form-status").className="form-status";}});
  $("admin-courses").addEventListener("click",event=>{
    const edit=event.target.closest("[data-edit]"),status=event.target.closest("[data-status]"),del=event.target.closest("[data-delete]");
    if(edit){openEditor(courses.find(c=>c.id===edit.dataset.edit));return;}
    if(status){courses=courses.map(c=>c.id===status.dataset.status?{...c,status:(c.status||"published")==="published"?"draft":"published"}:c);repository.save(courses);render();return;}
    if(del){const course=courses.find(c=>c.id===del.dataset.delete);if(!course||!window.confirm("Delete "+course.title+" from this browser's demo catalogue?"))return;courses=courses.filter(c=>c.id!==course.id);repository.save(courses);render();}
  });
  $("reset-demo").addEventListener("click",()=>{if(!window.confirm("Reset the demo catalogue to its original sample courses?"))return;repository.reset();repository.load().then(data=>{courses=data;render();$("editor-panel").hidden=true;});});
  repository.load().then(data=>{courses=data;render();}).catch(error=>{guard.hidden=false;guard.textContent=error.message;});
})();
