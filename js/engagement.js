(function(root,factory){
 "use strict";const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;if(root)root.ElearningEngagement=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const PASS_MARK=70;
 const quizzes={
  "web-foundations":[
   {id:"w1",question:"Which technology defines the structure of a web page?",options:["CSS","HTML","JavaScript"],answer:1,explanation:"HTML gives web content its structure and meaning."},
   {id:"w2",question:"What does CSS primarily control?",options:["Presentation and layout","Database storage","Network routing"],answer:0,explanation:"CSS controls visual presentation and layout."},
   {id:"w3",question:"Which practice improves responsive layouts?",options:["Fixed widths everywhere","Flexible layouts and breakpoints","Disabling zoom"],answer:1,explanation:"Flexible layouts adapt to the available screen size."}
  ],
  "digital-marketing":[
   {id:"m1",question:"What should guide the choice of a marketing channel?",options:["The newest trend","Audience and objective","The largest follower count"],answer:1,explanation:"Choose channels based on the audience and desired outcome."},
   {id:"m2",question:"A useful audience profile should be based on…",options:["Evidence and research","Assumptions only","Competitor slogans"],answer:0,explanation:"Research and observed behaviour validate audience needs."},
   {id:"m3",question:"What is a good campaign metric?",options:["Any large number","A metric linked to the objective","A metric that never changes"],answer:1,explanation:"The metric should represent the outcome the campaign aims to achieve."}
  ],
  "ui-ux-essentials":[
   {id:"u1",question:"What does UX describe?",options:["Only the colour palette","The end-to-end user experience","The file format"],answer:1,explanation:"UX includes the whole journey and how effectively people complete tasks."},
   {id:"u2",question:"When should a team validate a design problem?",options:["Before committing to a solution","Only after launch","Never"],answer:0,explanation:"Understanding the problem first prevents premature solution choices."},
   {id:"u3",question:"What is a key purpose of usability testing?",options:["Defend the design","Observe task completion and friction","Collect compliments"],answer:1,explanation:"Usability testing reveals where people struggle with real tasks."}
  ]
 };
 function gradeQuiz(quiz,answers){
  if(!Array.isArray(quiz)||!quiz.length)throw new Error("Quiz has no questions.");
  const results=quiz.map((question,index)=>({questionId:question.id,correct:Number(answers[index])===question.answer,correctAnswer:question.answer,explanation:question.explanation}));
  const correct=results.filter(item=>item.correct).length,percentage=Math.round(correct/quiz.length*100);
  return {correct,total:quiz.length,percentage,passed:percentage>=PASS_MARK,results};
 }
 function canIssueCertificate(progress,attempt){
  return Boolean(progress&&progress.percentage===100&&attempt&&attempt.passed===true);
 }
 return {PASS_MARK,quizzes,gradeQuiz,canIssueCertificate};
});
