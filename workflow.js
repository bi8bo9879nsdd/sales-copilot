'use strict';
// A value is either original user text or a pair [简中, English] for bilingual interface and source material.
let locale = 'cn';
let hk, loadingHK=false;
// The dictionary is optional. Keep a readable Chinese page if it cannot load.
function requestHK(){
  if(loadingHK || typeof document==='undefined')return;
  loadingHK=true;
  const dictionary=document.createElement('script');
  dictionary.src='./vendor/cn2t.js';
  dictionary.async=true;
  dictionary.onload=()=>{if(locale==='hk'&&typeof render==='function'&&globalThis.OpenCC?.Converter)render();};
  dictionary.onerror=()=>{loadingHK=false;if(locale==='hk'&&typeof toast==='function')toast('繁體字典載入失敗，暫用簡體顯示。');};
  document.head.appendChild(dictionary);
}
function tr(zh, en, lang=locale) {
  if (lang === 'en') return en;
  if (lang !== 'hk') return zh;
  if (!globalThis.OpenCC?.Converter){if(locale==='hk')requestHK();return zh;}
  hk ||= OpenCC.Converter({from:'cn',to:'hk'});
  return hk(zh).replaceAll('客户','客戶').replaceAll('用户','用戶').replaceAll('演示','示範').replaceAll('模塊','模組');
}
const value = (v, lang=locale) => Array.isArray(v) ? tr(v[0],v[1],lang) : v;
const stages = [['初步接洽','New lead'],['需求沟通','Discovery'],['产品演示','Demo'],['方案报价','Proposal'],['已签约','Won'],['暂缓跟进','On hold']];
const channels = [['待确认','Unspecified'],['官网咨询','Website'],['活动获客','Events'],['客户转介','Referrals'],['广告投放','Paid ads'],['市场调研','Research']];
const languages = {cn:'简中',hk:'繁中',en:'EN'};
const profile = {
  crm:{
    name:['客户管理','CRM'],
    terms:/客户资料|客戶資料|客户信息|客戶資訊|通讯录|通訊錄|客户跟进|客戶跟進|销售线索|銷售線索|客源|商机|商機|客户记录|客戶記錄|销售记录|銷售記錄|\bcrm\b|leads?\b|sales pipeline|contacts?\b|customer (?:data|information|records|details|handovers?|handoffs?|history|conversations?)|client (?:data|records|information|details)/gi,
    pain:['先了解客户资料存放在哪里，以及同事如何查看最近一次沟通。','Check where customer information lives and how colleagues find the latest exchange.'],
    ask:['团队现在到哪里查客户最近一次沟通？','Where would a teammate find the last client conversation?'],
    example:['用一条客户记录串起前后两次沟通','trace two conversations on one customer record'],
    focus:['客户沟通记录','customer history']
  },
  task:{
    name:['任务管理','Tasks'],
    terms:/漏跟进|漏跟進|任务|任務|交接|协作|協作|进度|進度|待办|待辦|项目管理|項目管理|跟进提醒|跟進提醒|負責人|负责人|handoffs?|handovers?|tasks?|deadlines?|reminders?|miss(ed|ing)? follow[- ]?ups?|projects?\b|ownership/gi,
    pain:['先核实任务如何交接，以及谁来跟进期限。','Check how work changes hands and who tracks deadlines.'],
    ask:['交接后由谁确认下一步，怎样知道有没有逾期？','Who takes ownership after handoff, and how do you spot overdue work?'],
    example:['把一次交接拆成有负责人和期限的任务','assign an owner and a due date to a handoff'],
    focus:['跨团队任务交接','task handoffs']
  },
  finance:{
    name:['财务管理','Finance'],
    terms:/财务|財務|报销|報銷|發票|发票|請款|请款|收款|账单|賬單|帳單|對賬|對帳|对账|核销|核銷|费用审批|費用批核|會計|会计|开票|開票|發還款項|invoic|expenses?|reimburse|reconcil|billing|accounts? payable|accounting|finance/gi,
    pain:['需要核实财务单据在提交、核对和审批之间的耗时。','Check where time is lost between submission, reconciliation and approval.'],
    ask:['最近一张单据从提交到核对，哪一步等得最久？','Which step took longest for your most recent expense or invoice?'],
    example:['用一张脱敏单据走一遍提交和核对流程','walk through submission and review with a redacted document'],
    focus:['财务单据核对','finance document review']
  },
  hr:{
    name:['人事管理','HR'],
    terms:/排班|轮班|輪班|调休|調休|薪资|薪資|薪酬|工資|工资|休假|请假|請假|假期|考勤|打卡|年假|出勤|人事|人力资源|人力資源|糧單|出糧|員工資料|员工资料|\bhr\b|payroll|attendance|staff schedul|shift[s ]|leave request|annual leave|roster|salary|timesheets?/gi,
    pain:['人员变动和出勤记录需要及时核对。','Staff changes and attendance records need to stay aligned.'],
    ask:['最近一次排班或请假变更，需要通知几个人？','Who needs to know when a shift or leave request changes?'],
    example:['跟着一名员工的请假申请核对人员记录','review a leave request against an employee record'],
    focus:['人事记录与审批','HR records and approvals']
  },
  hiring:{
    name:['招聘管理','Recruitment'],
    terms:/招聘|简历|簡歷|履歷|履历|應徵|应聘|面试|面試|招聘|候选人|候選人|招人|hiring|recruit|resum[eé]s?\b|\bcvs?\b|applicant|candidate|interview/gi,
    pain:['需要梳理候选人从初筛到面试的交接。','Map how candidates move from screening to interviews.'],
    ask:['简历筛选之后，谁负责确认候选人的下一步？','Who confirms the next step once a résumé has been reviewed?'],
    example:['追踪一位候选人从简历初筛到面试的进度','track a candidate from résumé screening to interview'],
    focus:['招聘进度跟踪','candidate tracking']
  }
};
const combined = {
  pain:['核实客户记录和下一次跟进任务如何一起交接。','Check how customer history and next steps are handed over.'],
  ask:['销售交接时，谁来确认下一次跟进？','Who owns the next follow-up when an account changes hands?'],
  example:['从客户记录出发，给下一位同事分派跟进任务','turn a customer note into a follow-up task for the next rep'],
  focus:['客户记录与销售交接','sales handoffs and customer records']
};
const unknown = {
  pain:['现有信息还不足以判断需求，先了解实际工作流程。','There is not enough detail to identify a workflow yet.'],
  ask:['能否用最近一次具体经历，说明哪一步最花时间？','Could you walk me through the most time-consuming step in a recent case?'],
  example:['用一个实际案例梳理当前流程','map the current process with a real example'],
  focus:['业务流程沟通','a workflow discussion']
};

function dateAt(days, hour=10, min=0) {
  const date=new Date();
  date.setDate(date.getDate()+days);
  date.setHours(hour,min,0,0);
  return date.getTime();
}
function dayString(time) {
  const d=new Date(time);
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}

const topics=[['客户资料交接','Customer records and handoffs'],['费用报销','Expense claims'],['项目进度','Project tracking']];
function newPractice(note='') {
  return {id:'practice',noteAt:Date.now(),practice:true,icon:3,stage:0,name:['即时分析','Quick analysis'],person:'',role:'',note,events:[],drafts:{}};
}

// Hybrid retrieval: rank by semantic similarity plus evidence from the actual note.
// No price, product guarantee, or customer commitment is produced by this function.
function interpret(lead) {
  const raw=value(lead.note);
  const parts=raw.split(/[，,。！？!?\n;；]|(?:但是|但|but |instead )/i);
  const negated=s=>/(不(?:用|想|要|需要|考虑|考虑用|做|关心|需要看|打算|打算做)|暂不|無需|无需|唔需要|不考慮|暫不|不做|不涉及|no need|not interested|don't need|do not need|not looking|not a priority)/i.test(s);
  const scores=lead.scores||TextModel.rank(raw);
  const scored=Object.entries(profile).map(([key,p])=>{
    const hits=parts.flatMap(s=>negated(s)?[]:s.match(p.terms)||[]);
    const blocked=!hits.length && parts.some(s=>negated(s) && s.match(p.terms));
    const sim=blocked?0:scores[key]||0;
    return {key,hits,sim,score:sim+(hits.length?0.36:0)+Math.min(4,hits.length)*.065};
  }).sort((a,b)=>b.score-a.score);
  const matching=scored.filter((s,i)=>s.hits.length || (i===0 && s.sim>=.47 && !scored.some(x=>x.hits.length)));
  const keys=matching.slice(0,2).map(s=>s.key);
  const pair=keys.includes('crm') && keys.includes('task');
  if(pair) keys.splice(0,2,'crm','task');
  const main=pair?combined:(profile[keys[0]]||unknown);
  const budget=/预算|預算|报价|報價|成本|收费|收費|價錢|价格|價錢|太贵|太貴|pric(?:e|ing)|budget|cost|quot(?:e|ation)/i.test(raw);
  const access=/权限|權限|隐私|私隱|保密|安全|私隐|privacy|security|data access|permission/i.test(raw);
  const nextWeek=/下周|下週|下星期|next week/i.test(raw);
  const pause=SalesFacts.paused(raw)||/别联系|不要联系|不再联系|停止联系|毋須跟進|不要聯絡|不要聯繫|退订|退訂|do not contact|stop contacting|unsubscribe/i.test(raw);
  const pilot=raw.match(/(\d+)\s*(?:名|位|个|個)?\s*(?:同事|用户|用戶|使用者|人|pilot users?|users?)\s*(?:试用|試用|试点|試點|做试点|pilot)|(?:试用|試用|试点|試點|pilot (?:for )?)\s*(\d+)\s*(?:位|人|名|用户|用戶|users?)/i);
  const seats=pilot?.[1]||pilot?.[2];
  const ask=access?['哪类资料需要限制查看，哪些岗位可以访问？','Which roles should have access to which records?']:
    budget&&seats?['这 '+seats+' 位试用同事中，谁负责审批？报价需包含哪些实施服务？','Who will approve requests among the '+seats+' pilot users, and which implementation services should the quote cover?']:
    budget?['试点需要多少用户，哪些流程必须包含在报价里？','What user count and workflows should the pilot quote cover?']:main.ask;
  let action;
  if(pause || lead.stage===5) action=['暂停主动联系，记录原因，待客户同意后再跟进。','Pause outreach. Record the reason and wait for permission to follow up.'];
  else if(lead.stage===4) action=['约一次交接会，核对已确认的范围、负责人和验收标准。','Arrange a handover to confirm scope, owners and acceptance criteria.'];
  else if(access) action=['先列出权限清单，交产品团队核实后再答复。','List the access requirements and verify them with the product team before replying.'];
  else if(budget || lead.stage===3) action=['核对试点范围和预算，再向团队申请正式报价。','Verify the scope and budget before requesting an approved quote.'];
  else if(!keys.length) action=['先约一次需求访谈，暂不推荐具体模块。','Schedule discovery before recommending a module.'];
  else if(lead.stage===2) action=['演示时'+main.example[0]+'，再请客户确认是否符合日常操作。','In the demo, '+main.example[1]+'. Ask if this matches daily work.'];
  else action=[(nextWeek?'约下周做一次':'提议一次')+' 20 分钟演示，'+main.example[0]+'。','Suggest a 20-minute demo'+(nextWeek?' next week':'')+' to '+main.example[1]+'.'];
  return {keys,main,ask,action,scored,budget,access,nextWeek,paused:pause||lead.stage===5};
}

function noteFacts(lead, lang=locale){
  const raw=value(lead.note);
  const size=raw.match(/(?:我们有|我們有|共有|共计|共計|团队有|團隊有|团队共|團隊共|We have|team of)\s*([0-9]{1,5})\s*(?:位同事|名员工|名員工|人|staff|employees|people|members)/i)?.[1];
  const tools=['Excel','WhatsApp','Google Sheets','WeChat','Slack','Teams','Outlook'].filter(s=>new RegExp('\\b'+s+'\\b','i').test(raw));
  const z=(cn,en)=>tr(cn,en,lang);
  return {size,tools,details:[size?z(size+' 人团队','Team of '+size):'',tools.join(' / ')].filter(Boolean).join(' · ')};
}
function getFacts(lead) {
  const now=lead.noteAt || lead.events?.at(-1)?.at || Date.now();
  return SalesFacts.extract(value(lead.note),new Date(now));
}
function excerpts(lead){
  const x=getFacts(lead);
  return [[tr('预算','Budget'),x.budget],[tr('待核实的顾虑','Concern to check'),x.objection],[tr('联系偏好','Contact preference'),x.contact],[tr('时间要求','Timing'),x.timing]].filter(([,q])=>q);
}
function recordSummary(lead,a){
  const facts=noteFacts(lead);
  const field=a.keys.map(k=>value(profile[k].name)).join(' / ');
  const lines=[facts.details, ...excerpts(lead).map(([title,quote])=>title+' · '+quote)];
  const raw=value(lead.note);
  const core=raw.split(/[。！？!?\n]|\.\s+/).map(s=>s.trim()).filter(Boolean).filter(s=>!excerpts(lead).some(([,q])=>q.includes(s)));
  if(core.length || !lines.some(Boolean))lines.unshift((core.join(' · ')||raw).slice(0,1200));
  if(!a.paused && lead.stage!==4)lines.push(tr('待核实 · ','To verify · ')+value(a.ask));
  if(a.access)lines.push(tr('资料访问权限待产品团队核实。','Access requirements need product verification.'));
  if(field)lines.push(tr('候选模块','Potential fit')+' · '+field);
  return lines.filter(Boolean).join('\n');
}

function compose(lead,lang) {
  const a=interpret(lead), w=v=>value(v,lang), z=(c,e)=>tr(c,e,lang);
  const person=w(lead.person)||z('您好','there'), org=w(lead.name);
  const focus=w(a.main.focus);
  let content;
  if(a.paused) return {subject:'',body:''};
  if(lead.stage===4) content=z('为方便后续交接，我想和您确认本次约定的范围、各方联系人和验收方式。您本周哪天方便一起核对？','Could we set up a handover this week to confirm the agreed scope, contacts and acceptance criteria?');
  else if(a.access) content=w(a.ask)+z('我会先把要求整理给产品团队，核实后再回复您。',' I will check these requirements with the product team before confirming coverage.');
  else if(a.budget||lead.stage===3) content=w(a.ask)+z('我会据此核实所需模块和实施范围，再请团队提供正式报价。',' I will check the required modules and implementation scope with the team before sharing a formal quote.');
  else if(!a.keys.length) content=w(a.ask)+z('方便约 15 分钟了解一下现有做法吗？',' Could we spend 15 minutes exploring your current process?');
  else {
    const request=lead.stage===2?z('演示时，我可以','During the walkthrough, I can '):z('我想用 20 分钟和您一起','I suggest a 20-minute walkthrough to ');
    const end=lead.stage===2?z('这个例子合适吗？','Would this be a useful example?'):a.nextWeek?z('下周哪天您比较方便？','Which day next week would work for you?'):z('您哪天方便？','What time would suit you?');
    content=w(a.ask)+'\n\n'+request+w(a.main.example)+z('。','. ')+end;
  }
  if(lead.practice) {
    const suggestion=(a.access||a.budget||!a.keys.length)?content:
      w(a.ask)+'\n\n'+z('如果对您有帮助，我可以根据您的回答，准备一次有针对性的产品演示。','If useful, I can tailor a short walkthrough to your answer.');
    return {subject:z('跟进沟通 · ','Follow-up · ')+focus,body:z('您好！','Hello,')+'\n\n'+suggestion+'\n\n'+z('谢谢，期待您的回复！','Thank you for your time.')};
  }
  const subject=org+z('｜',' | ')+focus;
  const facts=noteFacts(lead,lang);
  const detail=facts.tools.length ? z('您提到'+(facts.size?' '+facts.size+' 人的':'')+'团队在用 '+facts.tools.join(' 和 ')+'。','You mentioned that your team'+(facts.size?' of '+facts.size:'')+' uses '+facts.tools.join(' and ')+'. '):z('谢谢您介绍'+org+'的情况。','Thanks for telling me about '+org+'. ');
  const body=lang==='en'?'Hi '+person+',\n\n'+detail+content+'\n\nThank you for your time.':
    (w(lead.person)?person+'，':'')+z('您好！','')+'\n\n'+detail+content+'\n\n'+z('谢谢，期待您的回复！','');
  return {subject,body};
}
