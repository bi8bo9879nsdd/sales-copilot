'use strict';
const $ = id=>document.getElementById(id);
const escapeText = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escapeText, t=tr, v=value;
const storeKey='sales-copilot.workspace.v3';
const glyphs={
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M2.5 12h19M4 7.1h16M4 16.9h16"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  arrow:'<path d="M2 12h20M14 4l8 8-8 8"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  user:'<circle cx="12" cy="7" r="5"/><path d="M3 22v-2c0-4 3-6 6-6h6c3 0 6 2 6 6v2Z"/>',
  edit:'<path d="m4 15-1 6 6-1L21 8a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0ZM14 5l5 5M4 15l5 5"/>',
  copy:'<rect x="3" y="7" width="13" height="15" rx="2"/><path d="M8 7V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',
  star:'<path fill="#ffda33" stroke-width="1.5" d="M12 1C10.6 8.7 9 10.2 1 12c8 1.8 9.6 3.3 11 11 1.4-7.7 3-9.2 11-11C15 10.2 13.4 8.7 12 1Z"/>',
  0:'<path d="M12 1v13H4L12 1Zm3 4 5 9h-5M2 16.8h20l-3.5 4h-13ZM1 22c2.8-2.2 4.4.9 7.2 0s4.3-.8 6.6 0 4.2-2.2 8.2 0"/>',
  1:'<path d="M5 18C1 8 10 5 22 2c-1 12-6 22-17 16ZM2 22 16 9"/>',
  2:'<path d="M1 22h22M4 22V6h6V2h8v20m0-12h3v12M8 10h.4m5-4h.4M13 10h.4M8 14h.4m5 0h.4M9.5 22v-4h3v4"/>',
  3:'<path d="M3.5 6h4L9 3h6l1.5 3h4A2.5 2.5 0 0 1 23 8.5v10a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 1 18.5v-10A2.5 2.5 0 0 1 3.5 6Z"/><circle cx="12" cy="13.5" r="4.7"/>',
  4:'<path d="m1 19 6-10 5 6m-2-3 6-9 7 16M13.5 7l2.5 2 2-2"/>',
  5:'<path d="M3 21V8h18v13ZM1 8l3-5h16l3 5M8 21v-8h8v8"/>',
  web:'<rect x="3" y="4" width="18" height="14" rx="1.5"/><path d="M1 21h22"/>',
  calendar:'<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M7 2v5M17 2v5M3 10h18M8 15h3"/>',
  team:'<circle cx="12" cy="8" r="4"/><path d="M5 22v-3a7 6 0 0 1 14 0v3H5ZM5 5a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M1 19v-2q0-3 3-3m19 5v-2q0-3-3-3"/>'
};
function ic(name) {
  return '<svg class="ico i-'+name+'" aria-hidden="true" viewBox="0 0 24 24">'+glyphs[name]+'</svg>';
}
const iconButton=(act,icon,label,cls='')=>'<button type="button" class="iconbtn '+cls+'" data-do="'+act+'" title="'+e(label)+'" aria-label="'+e(label)+'">'+ic(icon)+'</button>';
const opts=(items,active)=>items.map((i,n)=>'<option value="'+n+'"'+(+active===n?' selected':'')+'>'+e(v(i))+'</option>').join('');
const langOpts=active=>Object.entries(languages).map(([k,n])=>'<option value="'+k+'"'+(k===active?' selected':'')+'>'+n+'</option>').join('');
const primary=(action,title,icon=true)=>'<button type="button" class="primary" data-do="'+action+'">'+title+(icon?ic('arrow'):'')+'</button>';
const saved=()=>{try{const db=JSON.parse(localStorage.getItem(storeKey)); if(Array.isArray(db?.leads) && (db.active==='practice'||db.leads.some(x=>x.id===db.active)))return db;}catch{}return null;};
let practice=newPractice();
let state=saved()||{leads:[],active:'practice',lang:'en'};
const onIntro=()=>!['#/review','#/sales','#/ads','#/research','#/founders'].includes(location.hash);
let inputText=null;
locale=state.lang;
const preferred=new URLSearchParams(location.search).get('lang');
if(['cn','hk','en'].includes(preferred))locale=preferred;
let tab=0,query='',drawer=false,mailLang=locale==='cn'?'hk':locale,canStore=true;
let toastTimeout, generation=0;
const current=()=>state.leads.find(l=>l.id===state.active)||practice;
const isLocal=['127.0.0.1','localhost'].includes(location.hostname) && location.protocol==='http:';
const report=()=>location.hash==='#/review';
function toast(msg) {
  clearTimeout(toastTimeout);
  $('toast').textContent=msg;
  $('toast').hidden=false;
  toastTimeout=setTimeout(()=>$('toast').hidden=true,3000);
}
function persist(){
  try{localStorage.setItem(storeKey,JSON.stringify(state));}
  catch{canStore=false;toast(t('浏览器禁止存储，本次改动只在此页有效。','Storage unavailable. Changes last only for this tab.'));}
}
function addEvent(l,text,extra={}) {
  l.events.unshift({at:Date.now(),text,...extra});
}
function formatTime(time) {
  const d=new Date(time);
  return d.toLocaleString(locale==='en'?'en-GB':'zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).replace(',', '');
}
function switchLead(id) {
  state.active=id; query=''; drawer=false; tab=0;
  persist();
  if(location.hash!=='#/sales')location.hash='#/sales';
  else render();
}
function inputPanel() {
  return '<section class="try"><h2>'+ic('star')+t('新建分析','New analysis')+'</h2>'+
    '<div class="row input-label"><label for="material">'+t('沟通内容','Conversation notes')+'</label><button id="restore" data-do="restore" type="button">'+ic('reset')+t('清空','Clear')+'</button></div>'+
    '<textarea id="material" rows="4" maxlength="2000" aria-describedby="privacy" placeholder="'+t('粘贴已脱敏的客户消息、通话笔记，或输入一个业务主题…','Paste redacted messages or call notes, or enter a business topic…')+'"></textarea>'+
    '<div class="topics"><span>'+t('常用主题','Topics')+'</span>'+topics.map((topic,i)=>'<button type="button" data-topic="'+i+'">'+v(topic)+'</button>').join('')+'</div>'+
    '<p class="muted" id="privacy">'+t('仅在本机处理，不会自动创建客户记录。','Processed on this device. No lead is created automatically.')+'</p>'+
    primary('try',t('准备跟进问题','Prepare follow-up questions'))+'</section>';
}
function drawIntro(){
  const cases=[
    ['demo',t('客户询盘 · 报价','Enquiry · Pricing'),t('18 个人，需要买 18 个账号吗？','Does a team of 18 need 18 accounts?')],
    ['story/3',t('客户询盘 · 英文回信','Enquiry · Email review'),t('回信里能承诺「节省 50%」吗？','Can we promise 50% savings in our reply?')],
    ['campaign-demo',t('广告投放 · 渠道对比','Ad spend · Channels'),t('点击更便宜，为什么每单反而更贵？','Why do cheaper clicks cost more per order?')]
  ];
  const steps=[
    ['search','research',t('市场调研','Market research'),t('整理公开资料，找出值得追问的细节。','Turn public sources into discovery questions.')],
    ['team','founders',t('创业者雷达','Founder radar'),t('了解深港团队怎么收费，准备访谈。','Compare business models and prepare interviews.')],
    ['web','ads',t('广告分析','Campaign analysis'),t('比较不同渠道的线索成本和订单成本。','Compare costs per lead and per order.')],
    ['edit','sales',t('销售工作台','Sales workspace'),t('梳理客户需求，起草回信和交接记录。','Review enquiries, draft replies and hand off leads.')],
    ['list','review',t('转化复盘','Conversion review'),t('看各渠道的线索走到了销售的哪一步。','See how far leads progress by channel.')]
  ];
  $('subtitle').textContent=t('帮销售团队筛选线索、核算报价、跟进客户。','Qualify leads, check quotes and plan follow-ups.');
  $('work').className='intro overview';
  $('work').innerHTML=`<section class="case-list">
    <h2>${ic('star')}${t('看模拟案例','Explore examples')}</h2>
    <ol>${cases.map(([route,topic,question],i)=>`<li><a href="#/${route}">
      <div><span>0${i+1} · ${topic}</span><h3>${question}</h3></div>${ic('arrow')}
    </a></li>`).join('')}</ol>
    </section><section class="purpose">
    <h2>${t('用工具','Sales tools')}</h2>
    <ol>${steps.map(([icon,route,label,text],i)=>`<li><a class="home-path" href="#/${route}">
      <span class="badge b${i}">${ic(icon)}</span><div><h3>${label}</h3><p>${text}</p></div>${ic('next')}
    </a></li>`).join('')}</ol></section>`;
}
function initInput(){
  $('material').value=inputText??'';
  refreshOrigin();
}
function refreshOrigin(){
  const note=$('material').value.trim();
  $('restore').hidden=!$('material').value;
  document.querySelector('[data-do="try"]').disabled=!note;
  document.querySelectorAll('[data-topic]').forEach(el=>el.setAttribute('aria-pressed',String(note===el.textContent)));
}
function practiceContent(l){
  if(!l.note)return '<section class="client start-quick"><div class="row"><h2>'+t('即时分析','Quick analysis')+'</h2><button class="mobile client-pick" data-do="drawer">'+ic('list')+t('线索','Leads')+'</button></div>'+
    '<p>'+t('把沟通内容放在这里，先确认还有什么需要问。','Start with a conversation and decide what to ask next.')+'</p>'+
    '<div class="start-options">'+topics.map((topic,i)=>'<button data-topic="'+i+'">'+v(topic)+ic('next')+'</button>').join('')+'</div></section>'+
    '<section class="history"><p class="practice-help">'+t('如需长期跟进，可以单独录入客户线索。','Add a lead separately to keep a longer-term record.')+'</p></section>';
  return '<section class="client"><div class="client-head"><div class="row"><button class="mobile client-pick" data-do="drawer" aria-label="'+t('切换线索','Choose lead')+'">'+ic('list')+ic('down')+'</button><h2>'+e(v(l.name))+'</h2><span class="stage s2">'+t('仅本次会话','Session only')+'</span></div></div>'+
    '<div class="notes"><div class="row"><h3>'+t('沟通内容','Conversation notes')+'</h3>'+iconButton('edit','edit',t('编辑内容','Edit notes'))+'</div>'+
    '<button class="quote" data-do="edit">'+e(v(l.note))+'</button></div></section>'+
    '<section class="history"><h3>'+t('临时笔记','Session notes')+'</h3>'+
    (l.events.length?'<div class="timeline">'+l.events.map(evt=>'<div><time>'+e(formatTime(evt.at))+'</time><p>'+e(v(evt.text))+'</p><p class="next-line">'+e(evt.next)+'</p></div>').join('')+'</div>':
    '<p class="practice-help">'+t('可将 ERP 草稿暂存到这里。刷新页面后，临时笔记会清除。','Save an ERP draft here for this session. These notes clear on reload.')+'</p>')+'</section>';
}
function render() {
  document.documentElement.lang={cn:'zh-CN',hk:'zh-HK',en:'en'}[locale];
  const story=Story.matches(location.hash);
  const guided=location.hash==='#/campaign-demo'||/^#\/demo\/[1-4]$/.test(location.hash);
  const page=document.querySelector('.page');
  page.classList.toggle('tour-page',guided||story);
  page.classList.toggle('story-page',story);
  $('wordmark').textContent=story?'AI Sales Copilot':'Copilot';
  document.querySelector('.brand').href='#/intro';
  if(!guided)Tour.leave();
  if(!story)Story.leave();
  if(story)return Story.render();
  if(guided)return Tour.render();
  document.querySelector('.headline h1').innerHTML='AI Sales <span>Copilot</span>';
  const active=report(), intro=onIntro();
  const section=location.hash.slice(2),marketing=['ads','research','founders'].includes(section);
  document.title=(marketing?(section==='ads'?t('广告分析','Campaigns'):t('市场调研','Research'))+' · ':active?t('转化复盘','Conversion review')+' · ':'')+'AI Sales Copilot';
  $('nav').innerHTML='<a href="#/intro" '+(intro?'aria-current="page"':'')+'>'+t('首页','Home')+'</a>'+
    '<a href="#/research" '+(['research','founders'].includes(section)?'aria-current="page"':'')+'>'+t('市场调研','Research')+'</a>'+
    '<a href="#/ads" '+(section==='ads'?'aria-current="page"':'')+'>'+t('广告分析','Campaigns')+'</a>'+
    '<a href="#/sales" '+(section==='sales'?'aria-current="page"':'')+'>'+t('销售工作台','Workspace')+'</a>'+
    '<a href="#/review" '+(active?'aria-current="page"':'')+'>'+t('转化复盘','Review')+'</a>'+
    '<label class="languages">'+ic('globe')+'<span>'+languages[locale]+'</span>'+ic('down')+
    '<select id="locale" aria-label="语言 / Language">'+langOpts(locale)+'</select></label>';
  $('subtitle').textContent=t('从市场调研到销售跟进','Market research and sales follow-up');
  $('foot').innerHTML='<button data-do="about">'+(canStore?t('本机处理 · 邮件仅生成草稿','Local processing · Drafts only'):t('仅本次会话','Session only'))+'</button>'+
    ((intro||marketing)?'<button data-do="about">'+t('工作原理','How it works')+ic('next')+'</button>':'<button data-do="reset">'+ic('reset')+t('清空即时分析','Clear quick analysis')+'</button>');
  if(section==='founders'){
    document.title=t('创业者雷达','Founder radar')+' · AI Sales Copilot';
    $('subtitle').textContent=t('从开源项目到第一笔订单','From open source to a first sale');
    $('foot').innerHTML='<span>'+t('公开资料研究 · 不是实际客户记录','Public research · Not customer records')+'</span><span>'+t('仅在本机处理','Local only')+'</span>';
  }
  if(marketing)return Market.render(section);
  if(intro)return drawIntro();
  $('work').className=active?'review':'workspace';
  if(active) return drawReview();
  const l=current();
  $('work').innerHTML='<aside id="leads" class="'+(drawer?'expanded':'')+'">'+
    '<div class="row"><h2>'+t('客户线索','Leads')+'</h2><div class="actions">'+iconButton('add','plus',t('新增客户','New lead'),'add')+iconButton('drawer','close',t('收起','Close'),'mobile')+'</div></div>'+
    '<label class="search">'+ic('search')+'<input type="search" id="query" value="'+e(query)+'" placeholder="'+t('搜索客户','Search leads')+'" aria-label="'+t('搜索客户','Search leads')+'"></label><div id="list"></div></aside>'+
    (l.practice?practiceContent(l):'<section class="client"><div class="client-head"><div class="row"><button class="mobile client-pick" data-do="drawer" aria-label="'+t('切换客户','Choose lead')+'">'+badge(l)+ic('down')+'</button>'+
    '<h2>'+e(v(l.name))+'</h2><label class="stage s'+l.stage+'"><span>'+e(v(stages[l.stage]))+'</span>'+ic('down')+'<select id="stage" aria-label="'+t('销售阶段','Sales stage')+'">'+opts(stages,l.stage)+'</select></label></div>'+
    '<button class="contact" data-do="edit" title="'+t('编辑客户','Edit lead')+'">'+ic('user')+e([v(l.person),v(l.role)].filter(Boolean).join(' · ')||t('待确认联系人','Confirm contact'))+'</button></div>'+
    '<div class="notes"><div class="row"><h3>'+t('沟通记录','Client notes')+'</h3>'+iconButton('edit','edit',t('编辑客户原话','Edit client notes'))+'</div>'+
    '<button class="quote" data-do="edit">'+e(v(l.note))+'</button></div></section>'+
    '<section class="history"><div class="row"><h3>'+t('跟进记录','Activity')+'</h3>'+iconButton('log','plus',t('添加跟进记录','Log activity'),'log')+'</div><div class="timeline">'+l.events.map(evt=>'<div><time>'+e(formatTime(evt.at))+'</time><p>'+e(v(evt.text))+'</p>'+(evt.next?'<p class="next-line">'+e(evt.due)+' · '+e(evt.next)+'</p>':'')+'</div>').join('')+'</div></section>')+
    '<section class="copilot" id="copilot"></section>';
  drawList();
  if(l.practice && !l.note){
    $('copilot').innerHTML=inputPanel();
    initInput();
  }else{drawCopilot();runModel(l);}
}
function badge(l) {return '<span class="badge b'+l.icon+'">'+ic(l.icon)+'</span>';}
function drawList(){
  const q=query.toLowerCase().trim();
  const list=state.leads.filter(l=>[l.name,l.person,l.role,l.note,channels[l.source],stages[l.stage]].some(f=>[v(f,'cn'),v(f,'en'),v(f)].join(' ').toLowerCase().includes(q)));
  const preview='<button data-lead="practice" class="lead sandbox" aria-pressed="'+(current().practice===true)+'"><span class="badge b0">'+ic('star')+'</span><span class="lead-info"><strong>'+t('即时分析','Quick analysis')+'</strong><small>'+t('仅本次会话','Session only')+'</small></span>'+ic('next')+'</button>';
  $('list').innerHTML=preview+(list.map(l=>'<button class="lead" data-lead="'+e(l.id)+'" aria-pressed="'+(state.active===l.id)+'">'+badge(l)+'<span class="lead-info"><strong>'+e(v(l.name))+'</strong><small>'+e(v(stages[l.stage]))+'</small></span>'+ic('next')+'</button>').join('')||(q?'<p class="empty">'+t('没有匹配的客户','No matching leads')+'</p>':'<div class="no-leads"><p>'+t('还没有录入客户。添加线索后可跟踪沟通进度。','Add a lead to track its progress.')+'</p><button class="secondary" data-do="add">'+ic('plus')+t('录入线索','Add a lead')+'</button></div>'));
}
const pending=new WeakSet();
async function runModel(l){
  if(!isLocal || l.scores || pending.has(l) || l.modelDown) return;
  const note=v(l.note);
  const version=generation;
  pending.add(l);
  try{
    const r=await fetch('/api/match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({note}),signal:AbortSignal.timeout(12000)});
    if(!r.ok) throw Error();
    const scores=await r.json();
    if(!Object.keys(profile).every(k=>Number.isFinite(scores[k]))) throw Error();
    if(note===v(l.note) && version===generation)l.scores=scores;
  }catch{l.modelDown=true;}
  finally{
    pending.delete(l);
    if(current()===l && $('copilot')){
      if(tab===0)drawCopilot();
      if(note!==v(l.note))runModel(l);
    }
  }
}

function drawCopilot(){
  const l=current(), a=interpret(l);
  const label=l.scores?t('本地 AI 分析','On-device AI'):isLocal&&!l.modelDown?t('正在分析…','Analysing…'):t('文本匹配','Text match');
  const tabs=[['需求分析','Needs'],['跟进邮件','Email'],['ERP 草稿','ERP draft']];
  const language=tab===1?mailLang:locale;
  $('copilot').innerHTML='<div class="row"><h2 class="assistant">'+ic('star')+'Copilot</h2>'+
    (tab===0?'<button data-do="basis" class="method">'+label+'</button>':tab===1?'<label class="stage lang">'+languages[language]+ic('down')+'<select aria-label="邮件语言 / Email language" id="mail-lang">'+langOpts(language)+'</select></label>':'<button class="method" data-do="about">'+t('仅写入本机','Local only')+'</button>')+'</div>'+
    '<div class="tabs">'+tabs.map((item,i)=>'<button data-tab="'+i+'" aria-pressed="'+(tab===i)+'">'+v(item)+'</button>').join('')+'</div>'+
    (tab===0?analysisPanel(l,a):tab===1?emailPanel(l,a):draftPanel(l,a));
}
function analysisPanel(l,a){
  const snippets=excerpts(l);
  const chips=a.keys.map(k=>'<button class="chip" data-do="basis">'+v(profile[k].name)+'</button>').join('');
  const pain=a.paused?t('已暂停跟进，不再起草外联邮件。','Outreach is on hold. Email drafting is paused.'):t('已签约，准备交接。','The deal is won. Prepare the handover.');
  const question=a.paused||l.stage===4?'':'<div class="question"><h3>'+t('我会先问','My first question')+'</h3><p>'+v(a.ask)+'</p></div>';
  return '<div class="analysis">'+(question||'<div><h3>'+t('当前状态','Current status')+'</h3><p>'+pain+'</p></div>')+
    '<div><h3>'+t('候选模块','Possible fit')+'</h3><div class="chips">'+(chips||t('待确认需求','Needs clarification'))+'</div></div>'+
    '<div><h3>'+t('下一步建议','Next step')+'</h3><p>'+v(a.action)+'</p></div></div>'+
    (snippets.length?'<dl class="evidence">'+snippets.map(([title,quote])=>'<div><dt>'+title+'</dt><dd>'+e(quote)+'</dd></div>').join('')+'</dl>':'')+
    (a.paused?primary('draft',t('检查 ERP 草稿','Review ERP draft')):primary('email',t('生成跟进邮件','Draft follow-up email')));
}
function emailPanel(l,a){
  if(a.paused)return '<p class="hold">'+v(a.action)+'</p>'+primary('draft',t('检查 ERP 草稿','Review ERP draft'));
  const draft=l.drafts[mailLang]||compose(l,mailLang);
  return '<div class="editor"><label>'+t('邮件主题','Subject')+'<input id="subject" maxlength="180" value="'+e(draft.subject)+'"></label>'+
    '<label class="grow">'+(l.practice?t('邮件草稿 · 未指定收件人','Draft · No recipient'):t('邮件内容','Message'))+'<textarea id="body" maxlength="5000">'+e(draft.body)+'</textarea></label></div>'+
    '<button type="button" class="checkclaim" data-do="verify">'+ic('search')+t('对照产品资料核查表述','Check claims against product notes')+'</button>'+
    '<div class="editor-actions"><button class="secondary" data-do="copy">'+ic('copy')+t('复制邮件','Copy')+'</button>'+primary('draft',t('检查 ERP 草稿','Review ERP'))+'</div>';
}
function draftPanel(l,a) {
  const rec=l.record?.[locale]||{};
  const summary=rec.summary??recordSummary(l,a);
  return '<form id="record" class="editor"><div class="record-header">'+e(v(l.name))+' · '+(l.practice?t('不写入客户记录','Session only'):e(v(stages[l.stage])))+'</div>'+
    '<label class="grow">'+t('沟通摘要','Discussion summary')+'<textarea id="summary" name="summary" maxlength="3500" required>'+e(summary)+'</textarea></label>'+
    '<label>'+t('下一步行动','Next action')+'<textarea id="follow" name="follow" rows="2" maxlength="600" required>'+e(rec.follow??v(a.action))+'</textarea></label>'+
    (a.paused||l.practice?'':'<label class="horiz">'+t('确认跟进日','Confirm date')+'<input name="due" id="due" required type="date" value="'+e(rec.due??getFacts(l).due)+'"></label>')+
    '<button type="submit" class="primary">'+(l.practice?t('暂存笔记','Save session note'):t('确认记录到本机','Save local record'))+'</button></form>';
}
function drawReview(){
  const all=state.leads;
  if(!all.length){
    $('work').className='review blank-report';
    $('work').innerHTML='<section><span class="badge b1">'+ic('list')+'</span><h2>'+t('还没有可复盘的线索','No leads to review yet')+'</h2><p>'+t('这里只统计已录入的客户和销售阶段。即时分析和邮件草稿不会计入转化。','Only saved leads count. Quick analyses and email drafts are excluded.')+'</p><div class="report-actions"><button class="secondary" data-do="back">'+t('返回工作台','Workspace')+'</button>'+primary('add',t('录入第一条线索','Add your first lead'))+'</div></section>';
    return;
  }
  const reached=(arr,i)=>arr.filter(l=>i===0||(l.stage>=i && l.stage!==5)).length;
  const rows=[[t('全部线索','All leads'),0],...[1,2,3,4].map(i=>[v(stages[i]),i])];
  const open=all.filter(l=>l.stage<4 && !interpret(l).paused).sort((a,b)=>b.stage-a.stage);
  const focus=open[0];
  const groups=channels.map((ch,i)=>all.filter(l=>l.source===i));
  const summary=focus?t('还有 '+open.length+' 条线索在跟进。先联系处于「'+v(stages[focus.stage])+'」的'+v(focus.name)+'，'+(focus.stage===3?'确认报价范围和决策人。':'确认下一步安排。'),
    open.length+' open lead(s). Start with '+v(focus.name)+' ('+v(stages[focus.stage])+') and confirm '+(focus.stage===3?'the proposal scope and decision maker.':'the next action.')):t('现有线索均已签约或暂停跟进。','All leads are won or on hold.');
  $('work').innerHTML='<section class="funnel"><h2>'+t('销售漏斗','Sales funnel')+'</h2><div class="bars">'+
    rows.map(([title,i])=>'<div class="bar"><b>'+title+'</b><span><i class="b'+i+'" style="width:'+reached(all,i)/all.length*100+'%"></i></span><strong>'+reached(all,i)+'</strong></div>').join('')+
    '</div><small>'+t('按当前阶段及之后的客户数统计，暂停客户仅计入全部线索。','Counts leads at or beyond each stage. On-hold leads count only in the total.')+'</small></section>'+
    '<section class="channels"><h2>'+t('渠道表现','Channel performance')+'</h2><div class="table-wrap"><table><thead><tr>'+
    [t('来源','Source'),t('线索','Leads'),t('演示','Demo'),t('签约','Won'),t('签约率','Win rate')].map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+
    groups.map((g,i)=>'<tr><th>'+ic(['list','web','calendar','team','web','search'][i])+v(channels[i])+'</th><td>'+g.length+'</td><td>'+reached(g,2)+'</td><td>'+reached(g,4)+'</td><td>'+(g.length?Math.round(100*reached(g,4)/g.length)+'%':'—')+'</td></tr>').join('')+
    '</tbody></table></div><div class="suggestion"><h3>'+ic('star')+t('跟进建议','Suggested follow-up')+'</h3><p>'+e(summary)+'</p></div>'+
    primary('focus',focus?t('查看待跟进客户','Open priority lead'):t('返回工作台','Back to workspace'))+'</section>';
  $('work').dataset.focus=focus?.id||state.active;
}

function popup(title,body,action='',commit=''){
  const dialog=$('popup');
  dialog.innerHTML='<div class="row"><h2 id="dialog-title">'+title+'</h2>'+iconButton('cancel','close',t('关闭','Close'))+'</div>'+
    (action?'<form class="form" id="'+action+'">'+body+'<div class="end"><button type="button" class="secondary" data-do="cancel">'+t('取消','Cancel')+'</button><button class="primary" type="submit">'+commit+'</button></div></form>':'<div class="prose">'+body+'</div>');
  dialog.showModal();
  dialog.querySelector('form input,form textarea')?.focus();
}
function editLead(fresh) {
  if(!fresh&&current().practice){
    popup(t('编辑沟通内容','Edit notes'),'<label>'+t('仅输入脱敏需求','Enter redacted notes only')+'<textarea name="note" required maxlength="2000" rows="6">'+e(v(current().note))+'</textarea></label><small>'+t('将重新分析内容，不会新增客户。','The analysis will refresh without adding a lead.')+'</small>','practice',t('重新分析','Analyse again'));return;
  }
  const l=fresh?{name:'',person:'',role:'',source:0,note:''}:current();
  const field=(name,title,limit)=>'<label>'+title+'<input name="'+name+'" value="'+e(v(l[name]))+'" maxlength="'+limit+'" '+(name==='name'?'required':'')+'></label>';
  popup(fresh?t('新增客户','New lead'):t('编辑客户资料','Edit lead'),
    field('name',t('客户名称','Company'),60)+'<div class="pair">'+field('person',t('联系人','Contact'),40)+field('role',t('职位','Role'),50)+'</div>'+
    '<label>'+t('来源','Source')+'<select name="source">'+opts(channels,l.source)+'</select></label>'+
    '<label>'+t('沟通记录','Client notes')+'<textarea name="note" rows="5" maxlength="2000" required placeholder="'+t('粘贴客户消息或会议笔记','Paste an enquiry or meeting note')+'">'+e(v(l.note))+'</textarea></label>'+
    '<small>'+t('只使用已获准使用的脱敏资料。修改资料后会重新起草邮件和 ERP 记录。','Use authorised, redacted data only. Changes refresh the email and ERP drafts.')+'</small>',
    fresh?'create':'edit',t('保存并分析','Save and analyse'));
}
function describe(){
  const l=current(),a=interpret(l);
  const explain=l.scores?
    t('本机用多语言 MiniLM 模型比较客户原话与五类 ERP 场景，再结合关键词选择最多两个候选模块。相似度不代表成交概率。','On-device multilingual MiniLM compares the note with five ERP workflows. Keywords help rank up to two suggestions. Similarity is not win probability.'):
    t('浏览器通过中英文样例的 TF-IDF 文本相似度和关键词匹配场景。请复核原话。','The browser compares English and Chinese examples using TF-IDF and keyword matches. Check against the original note.');
  popup(t('推荐依据','How the match works'),'<p>'+explain+'</p>'+
    a.keys.map(k=>{const s=a.scored.find(r=>r.key===k);return '<h3>'+v(profile[k].name)+'</h3><p>'+e([...new Set(s.hits)].slice(0,6).join(' · ')||t('语义相近，需人工确认','Semantic match, please verify'))+(l.scores?'　'+t('相似度 ','Similarity ')+s.sim.toFixed(2):'')+'</p>';}).join('')+
    (a.keys.length?'<p>'+v(a.main.pain)+'</p>':'')+
    '<h3>'+t('需要你确认','Your call')+'</h3><p>'+t('先听客户解释实际流程，再核对产品能力。邮件来自可编辑模板，报价、交付范围及权限都需要团队确认。','Clarify the process before verifying product fit. Emails use editable templates. Check pricing, scope and access with the team.')+'</p>');
}
async function copyEmail(){
  const text=$('subject').value+'\n\n'+$('body').value;
  try {
    if(!navigator.clipboard?.writeText)throw Error();
    await navigator.clipboard.writeText(text);
    toast(t('邮件已复制，未发送。','Email copied. Nothing was sent.'));
  } catch {
    popup(t('请手动复制邮件','Copy the email manually'),'<textarea rows="10" readonly>'+e(text)+'</textarea>');
    $('popup').querySelector('textarea').select();
  }
}
document.addEventListener('click',ev=>{
  const el=ev.target.closest('button');
  if(!el)return;
  const {lead,do:action,tab:idx}=el.dataset;
  if(el.dataset.topic!==undefined){
    const topic=v(topics[Number(el.dataset.topic)]);
    const box=$('material');
    const existing=box.value.trim();
    const justTopic=topics.some(t=>v(t)===existing);
    if(!existing||justTopic)box.value=topic;
    else if(!existing.includes(topic))box.value=(existing+' · '+topic).slice(0,2000);
    inputText=box.value;refreshOrigin();box.focus();return;
  }
  if(lead)return switchLead(lead);
  if(idx!==undefined){tab=Number(idx);drawCopilot();return;}
  switch(action){
    case 'back':location.hash='#/sales';break;
    case 'restore':inputText=null;$('material').value='';refreshOrigin();$('material').focus();break;
    case 'try':{
      const typed=$('material').value.trim();
      if(!typed)return;
      const note=typed;
      if(note!==practice.note)practice=newPractice(note);
      switchLead('practice');break;
    }
    case 'cancel':$('popup').close();break;
    case 'add':editLead(true);break;
    case 'edit':editLead(false);break;
    case 'log':
      popup(t('添加跟进记录','Log activity'),'<label>'+t('沟通内容','Activity notes')+'<textarea name="log" maxlength="1200" rows="5" required></textarea></label>','log',t('记录到本机','Save locally'));break;
    case 'drawer':drawer=!drawer;$('leads').classList.toggle('expanded',drawer);if(drawer)$('query').focus();break;
    case 'basis':describe();break;
    case 'email':case 'draft':
      tab=action==='email'?1:2; drawCopilot();
      if(matchMedia('(max-width: 760px)').matches)$('copilot').scrollIntoView({block:'start'});
      break;
    case 'copy':copyEmail();break;
    case 'verify':Market.check();break;
    case 'focus':switchLead($('work').dataset.focus);break;
    case 'about':
      popup(t('工作原理','How it works'),'<p>'+
        (isLocal?t('本机使用多语言 MiniLM 和关键词匹配客户管理、任务、财务、人事和招聘场景。模型不可用时使用关键词匹配。','On-device MiniLM and keywords identify possible CRM, task, finance, HR and recruitment needs. If the model is unavailable, keyword rules are used.'):t('此版本在浏览器内用 TF-IDF 样例相似度和关键词匹配五类业务场景，不会调用外部大模型。','This version uses TF-IDF similarity and keywords for five business areas in your browser. No external LLM is called.'))+
        '</p><p>'+t('跟进问题、邮件和 ERP 草稿由模板辅助整理，需要人工审核。系统不会自动发信或写入外部 ERP。','Review the suggested questions, email and ERP draft before use. Templates help organise the text. Nothing is sent or written to an external ERP.')+'</p><p>'+
        t('市场资料、投放数据和即时分析在刷新后清除。手动录入的线索只保存在当前浏览器。','Research, campaign data and quick analyses clear on refresh. Leads you add stay in this browser.')+'</p>');
      break;
    case 'reset':
      popup(t('清空即时分析？','Clear quick analysis?'),'<p>'+t('清除临时文本、草稿和笔记。已保存的客户线索不受影响。','Clear temporary notes, text and drafts. Saved leads are unaffected.')+'</p>','reset',t('确认清空','Clear'));break;

  }
});
document.addEventListener('input',ev=>{
  const el=ev.target;
  el.setCustomValidity?.('');
  if(el.id==='material'){inputText=el.value;refreshOrigin();return;}
  if(el.id==='query'){query=el.value;drawList();return;}
  const l=current();
  if(['subject','body'].includes(el.id)){
    l.drafts[mailLang]={subject:$('subject').value,body:$('body').value};
    persist();
  }else if(el.form?.id==='record') {
    l.record||={};l.record[locale]=Object.fromEntries(new FormData(el.form));persist();
  }
});
document.addEventListener('change',ev=>{
  const el=ev.target, l=current();
  if(el.id==='locale') {
    state.lang=locale=el.value;
    
    mailLang=locale==='cn'?'hk':locale;
    persist();render();
  } else if(el.id==='stage') {
    const next=Number(el.value);
    if(next===l.stage)return;
    const old=l.stage;
    l.stage=next;l.drafts={};l.record={};
    addEvent(l,['阶段变更 · '+stages[old][0]+' → '+stages[next][0],'Stage · '+stages[old][1]+' → '+stages[next][1]]);
    tab=0;persist();render();
    toast(t('销售阶段已更新，复盘数据同步变化。','Stage and conversion report updated.'));
  } else if(el.id==='mail-lang'){mailLang=el.value;drawCopilot();}
});
document.addEventListener('submit',ev=>{
  ev.preventDefault();
  const form=ev.target;
  if(form.closest('.market')||form.dataset.market)return;
  const data=Object.fromEntries(new FormData(form));
  for(const [k,txt] of Object.entries(data)){
    data[k]=txt.trim();
    if(form.elements[k]?.required && !data[k]) {
      form.elements[k].setCustomValidity(t('请输入有效内容。','Please enter text.'));
      form.elements[k].reportValidity();return;
    }
  }
  const l=current();
  if(form.id==='practice'){
    if(data.note!==v(practice.note)){
      inputText=data.note;
      practice=newPractice(inputText);
    }
    $('popup').close();switchLead('practice');return;
  }
  if(form.id==='create'||form.id==='edit'){
    data.source=Number(data.source);
    const fresh=form.id==='create';
    const next=fresh?{id:'l'+Date.now(),icon:5,stage:0,events:[]}:l;
    const changed=Object.entries(data).filter(([key,val])=>v(next[key])!==val);
    if(changed.length){
      if(fresh||data.note!==v(next.note))next.noteAt=Date.now();
      Object.assign(next,Object.fromEntries(changed));
      next.drafts={};next.record={};
      delete next.scores;delete next.modelDown;
      addEvent(next,fresh?['新线索 · '+channels[next.source][0],'New lead · '+channels[next.source][1]]:['已更新客户资料与需求。','Updated lead and requirements.']);
    }
    if(fresh){
      if(form.dataset.origin && [4,5].includes(next.source)) {
        next.origin=form.dataset.origin;
        addEvent(next,[(next.source===4?'广告渠道':'公开资料')+' · '+next.origin,(next.source===4?'Ad channel':'Public source')+' · '+next.origin]);
        if(next.source===5 && form.dataset.letter && next.name===form.dataset.company && !interpret(next).paused){
          next.drafts.en={subject:'A question for '+next.name,body:form.dataset.letter};mailLang='en';
        }
      }
      state.leads.unshift(next);
    }
    $('popup').close();switchLead(next.id);return;
  }
  if(form.id==='record'){
    const previous=l.events[0];
    if(previous && previous.text===data.summary && previous.next===data.follow && previous.due===(data.due||'')) {
      toast(t('相同记录已保存。','This entry is already saved.'));return;
    }
    addEvent(l,data.summary,{next:data.follow,due:data.due||''});
    l.record={};tab=0;toast(l.practice?t('已暂存笔记，刷新后清除。','Note saved until reload.'):t('已保存到本机跟进记录。','Saved to local activity.'));
  }else if(form.id==='log')addEvent(l,data.log);
  else if(form.id==='reset'){
    generation++;practice=newPractice();inputText=null;state.active='practice';tab=0;query='';drawer=false;
    mailLang=locale==='cn'?'hk':locale;
    if(location.hash!=='#/sales')location.hash='#/sales';
    toast(t('即时分析已清空，客户记录未更改。','Quick analysis cleared. Saved leads are unchanged.'));
  }
  $('popup').close();persist();render();
});
window.addEventListener('hashchange',()=>{$('toast').hidden=true;if($('popup').open)$('popup').close();render();window.scrollTo(0,0);
  if(Story.matches(location.hash)){
    const heading=document.querySelector('.headline h1');
    heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
});
render();
