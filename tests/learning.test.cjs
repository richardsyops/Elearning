const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const html = fs.readFileSync("learn.html","utf8");
const js = fs.readFileSync("learn.js","utf8");

test("learning workspace loads the demo store and course data",()=>{
  assert.match(html,/js\/demo-store\.js/);
  assert.match(html,/learn\.js/);
  assert.match(js,/ElearningCourseRepository\.createRepository/);
});
test("lesson workspace supports enrolment, lesson navigation, and completion",()=>{
  for(const token of ["enroll(courseId)","completeLesson(courseId,currentId)","previous","next","data-lesson","getProgress(courseId)"]) assert.ok(js.includes(token),token);
});
test("lesson workspace records last lesson and exposes completion status accessibly",()=>{
  assert.match(js,/elearning-last-lesson-v1/);
  assert.match(js,/role="status"/);
  assert.match(html,/viewport/);
});
test("all demo course lesson ids have learning material or a safe fallback",()=>{
  const courses=JSON.parse(fs.readFileSync("data/courses.json","utf8"));
  const material=js.match(/const lessons = \{([\s\S]*?)\n  \};/);
  assert.ok(material);
  for(const course of courses) for(const lesson of course.lessons) assert.ok(js.includes('"'+lesson.id+'"'),"missing lesson material: "+lesson.id);
});
