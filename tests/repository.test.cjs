const test=require("node:test");
const assert=require("node:assert/strict");
const courses=require("../data/courses.json");
const {KEY,validate,createRepository}=require("../js/course-repository.js");
function memory(){const map=new Map();return{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};}
test("validates course structure and lesson identifiers",()=>{assert.equal(validate(courses),true);const broken=structuredClone(courses);broken[0].lessons[1].id=broken[0].lessons[0].id;assert.throws(()=>validate(broken),/unique/);});
test("saves and reloads edited courses from browser storage",async()=>{const storage=memory(),repo=createRepository({storage,fetcher:async()=>({ok:true,json:async()=>courses})});const first=await repo.load();first[0].title="Updated demo title";repo.save(first);const second=await repo.load();assert.equal(second[0].title,"Updated demo title");assert.ok(storage.getItem(KEY));});
test("rejects incomplete courses and invalid statuses",()=>{assert.throws(()=>validate([{id:"x",title:"",category:"a",level:"Beginner",instructor:"b",description:"c",durationMinutes:10,lessons:[{id:"l",title:"Lesson",durationMinutes:5}]}]),/missing title/);const bad=structuredClone(courses);bad[0].status="private";assert.throws(()=>validate(bad),/Invalid course status/);});
test("resets saved catalogue override",()=>{const storage=memory(),repo=createRepository({storage,fetcher:async()=>({ok:true,json:async()=>courses})});repo.save(courses);repo.reset();assert.equal(storage.getItem(KEY),null);});
