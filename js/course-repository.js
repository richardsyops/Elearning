(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.ElearningCourseRepository=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const KEY="elearning-demo-courses-v1";
  const slug=value=>String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  function validate(courses){
    if(!Array.isArray(courses))throw new Error("Courses must be a list.");
    const ids=new Set();
    for(const course of courses){
      if(!course||typeof course.id!=="string"||!course.id.trim())throw new Error("Every course needs an identifier.");
      if(ids.has(course.id))throw new Error("Course identifiers must be unique.");
      ids.add(course.id);
      for(const field of ["title","category","level","instructor","description"])if(typeof course[field]!=="string"||!course[field].trim())throw new Error("Course "+course.id+" is missing "+field+".");
      if(!Number.isFinite(course.durationMinutes)||course.durationMinutes<1)throw new Error("Course duration must be a positive number.");
      if(!Array.isArray(course.lessons)||course.lessons.length===0)throw new Error("Every course must have at least one lesson.");
      const lessonIds=new Set();
      for(const lesson of course.lessons){
        if(!lesson||typeof lesson.id!=="string"||!lesson.id.trim()||typeof lesson.title!=="string"||!lesson.title.trim())throw new Error("Every lesson needs an id and title.");
        if(lessonIds.has(lesson.id))throw new Error("Lesson identifiers must be unique within a course.");
        lessonIds.add(lesson.id);
        if(!Number.isFinite(lesson.durationMinutes)||lesson.durationMinutes<1)throw new Error("Lesson duration must be positive.");
      }
      if(course.status&&!["published","draft","archived"].includes(course.status))throw new Error("Invalid course status.");
    }
    return true;
  }
  function createRepository(options){
    const config=options||{},storage=config.storage||null,fetcher=config.fetcher||((url)=>fetch(url));
    async function load(){
      if(storage){try{const saved=storage.getItem(KEY);if(saved){const parsed=JSON.parse(saved);validate(parsed);return parsed;}}catch(_error){/* fall through to source data */}}
      const response=await fetcher(config.url||"data/courses.json");
      if(!response.ok)throw new Error("Course catalogue could not be loaded.");
      const courses=await response.json();validate(courses);return courses.map(course=>({...course,status:course.status||"published"}));
    }
    function save(courses){validate(courses);if(!storage)throw new Error("Demo storage is unavailable.");storage.setItem(KEY,JSON.stringify(courses));return courses;}
    function reset(){if(storage)storage.removeItem(KEY);}
    return {load,save,reset,validate};
  }
  return {KEY,slug,validate,createRepository};
});
