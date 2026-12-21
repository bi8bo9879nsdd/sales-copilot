// Browser-only nearest-neighbour classification over bilingual workflow examples.
const TextModel=(()=>{
 const samples={
  "crm": [
    "客户线索散落在 Excel 和 WhatsApp，销售跟进记录分散，沟通交接容易漏掉。",
    "客户资料和 sales leads are scattered across spreadsheets and WhatsApp; we lose track of follow-ups.",
    "Need a CRM to manage contacts, prospects, pipeline, customer conversations and sales follow-up.",
    "我们想集中管理客户、潜在客户、联系人、商机和销售沟通记录。"
  ],
  "task": [
    "任务交接时容易漏跟进，希望团队共享项目进度和待办事项。",
    "Tasks get missed during handoff, and the team needs shared project tracking.",
    "We need task management, project collaboration, assignments, deadlines and follow-up reminders.",
    "项目协作需要负责人、截止日期、进度和任务提醒。"
  ],
  "finance": [
    "手工处理发票、员工报销、财务对账和审批很费时间。",
    "Invoices, employee expenses, reconciliation and finance approvals take too long.",
    "We need finance automation for billing, reimbursements, accounting reconciliation and approvals.",
    "财务团队要管理付款、费用报销、发票和审批流程。"
  ],
  "hr": [
    "我们需要管理员工资料、排班、考勤、休假和薪酬。",
    "We want to manage employee records, staff scheduling, attendance, leave and payroll.",
    "HR processes include workforce rosters, timesheets, holidays, salaries and leave requests.",
    "人事想集中处理员工信息、轮班、打卡、请假和工资。"
  ],
  "hiring": [
    "招聘团队处理职位发布、筛选简历、安排面试和候选人跟进。",
    "Hiring teams need to post jobs, screen resumes, schedule interviews and follow candidates.",
    "We need recruitment software for applicants, CV screening and interview scheduling.",
    "招聘需要统一管理应聘者、职位、履历和面试流程。"
  ]
};
 const stop=new Set('to the a an for our your you we and in of with have need want get on too are teams team software include from do not my i us it'.split(' '));
 function words(line){
   const parts=line.toLowerCase().match(/[a-z]+|[\u3400-\u9fff]+/g)||[];
   return new Set(parts.flatMap(w=>/[a-z]/.test(w)?(w.length<3||stop.has(w)?[]:[w.replace(/s$/,'')]):Array.from(w.slice(1),(_,i)=>w.slice(i,i+2))));
 }
 const corpus=Object.entries(samples).flatMap(([key,list])=>list.map(line=>({key,set:words(line)})));
 const idf=new Map();
 for(const {set} of corpus)for(const w of set)idf.set(w,(idf.get(w)||0)+1);
 for(const [w,n] of idf)idf.set(w,(Math.log((corpus.length+1)/(1+n))+1)**2);
 const mass=s=>Array.from(s).reduce((z,w)=>z+(idf.get(w)||1),0);
 function similarity(a,b){
   const shared=new Set([...a].filter(w=>b.has(w)));
   return shared.size<2?0:mass(shared)/Math.sqrt(mass(a)*mass(b));
 }
 function rank(text){
   const out=Object.fromEntries(Object.keys(samples).map(k=>[k,0]));
   for(const fragment of text.split(/[。.!?！？;\n]/).slice(0,32)){
     const query=words(fragment);
     for(const row of corpus)out[row.key]=Math.max(out[row.key],similarity(row.set,query));
   }
   return out;
 }
 return {rank,similarity:(a,b)=>similarity(words(a),words(b))};
})();
