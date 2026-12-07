const test=require("node:test");
const assert=require("node:assert/strict");
const {PASS_MARK,quizzes,gradeQuiz,canIssueCertificate}=require("../js/engagement.js");
test("all three sample courses have a three-question assessment",()=>{assert.equal(Object.keys(quizzes).length,3);for(const quiz of Object.values(quizzes))assert.equal(quiz.length,3);});
test("quiz scoring calculates percentage and pass threshold",()=>{const quiz=quizzes["web-foundations"];const pass=gradeQuiz(quiz,quiz.map(q=>q.answer));assert.equal(pass.percentage,100);assert.equal(pass.passed,true);const fail=gradeQuiz(quiz,[0,0,0]);assert.equal(fail.passed,false);assert.equal(PASS_MARK,70);});
test("certificate requires full course completion and a passing attempt",()=>{assert.equal(canIssueCertificate({percentage:100},{passed:true}),true);assert.equal(canIssueCertificate({percentage:75},{passed:true}),false);assert.equal(canIssueCertificate({percentage:100},{passed:false}),false);assert.equal(canIssueCertificate({percentage:100},null),false);});
test("feedback and assessment page clearly marks demo results",()=>{const html=require("node:fs").readFileSync("engagement.html","utf8");assert.match(html,/NOT an official|not official/i);assert.match(html,/DEMO CERTIFICATE/);});
