const test=require("node:test");
const assert=require("node:assert/strict");
const {KEY,createAuth}=require("../auth.js");
function memory(){const data=new Map();return{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};}
test("demo identity supports student and admin profiles",()=>{
 const storage=memory(),auth=createAuth(storage);
 assert.equal(auth.signIn("student").role,"student");
 assert.equal(auth.getSession().name,"Demo Learner");
 assert.equal(auth.signIn("admin").role,"admin");
 assert.equal(auth.getSession().id,"demo-admin");
});
test("demo sign out clears the local session",()=>{
 const storage=memory(),auth=createAuth(storage);
 auth.signIn("student");auth.signOut();
 assert.equal(storage.getItem(KEY),null);assert.equal(auth.getSession(),null);
});
test("invalid roles are rejected and corrupted sessions are ignored",()=>{
 const storage=memory(),auth=createAuth(storage);
 assert.throws(()=>auth.signIn("owner"),/valid demo role/);
 storage.setItem(KEY,"{broken");
 assert.equal(auth.getSession(),null);
 storage.setItem(KEY,JSON.stringify({id:"spoofed",role:"admin"}));
 assert.equal(auth.getSession(),null);
});
test("account page clearly warns that demo roles are not authentication",()=>{
 const html=require("node:fs").readFileSync("account.html","utf8");
 assert.match(html,/not authentication/i);
 assert.match(html,/data-role="student"/);
 assert.match(html,/data-role="admin"/);
});
