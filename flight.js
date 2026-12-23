'use strict';
const Flight=(()=>{
  const tools={
    sales:['销售工作台','Sales workspace','把沟通记录整理成回信和 ERP 草稿。','Turn conversation notes into a reply and an ERP draft.','edit'],
    research:['市场调研','Market research','从公开资料中找出值得追问的细节。','Find questions worth asking in public product notes.','search'],
    ads:['广告分析','Campaign analysis','比较获客成本和有效线索。','Compare acquisition costs and qualified leads.','web'],
    review:['转化复盘','Pipeline review','查看跟进阶段和转化情况。','Review deal stages and follow-ups.','list'],
    founders:['创业者雷达','Founder radar','研究深港团队的产品和收入来源。','Explore how founders in Hong Kong and Shenzhen make money.','team'],
    'campaign-demo':['广告获客演示','From ad to enquiry','从广告点击一路追踪到销售交接。','Follow a campaign from the first click to sales handover.','arrow']
  };
  const cases={
    demo:['试算报价','Check a quote','18 人的团队，真的需要 18 个账号吗？','Does a team of 18 really need 18 logins?'],
    check:['审核回信','Review a reply','找出草稿里未经确认的承诺。','Spot promises the team hasn’t confirmed.'],
    qualify:['筛选线索','Qualify a lead','从客户的一句话，找到下一个好问题。','Decide what to ask before booking a demo.']
  };
  const catalog={...tools,...cases};
  const name=k=>v(catalog[k]?.slice(0,2)||['销售工作台','Sales workspace']);
  const summary=k=>v(catalog[k].slice(2,4));
  const menu=(full=false)=>Object.entries(tools).map(([k,item])=>`<a href="#/${k}">${ic(item[4])}<span>${name(k)}${full?'<small>'+summary(k)+'</small>':''}</span>${ic('next')}</a>`).join('');
  function navigation(home){
    const route=location.hash.slice(2);
    const focus=home&&!['scenarios','tools'].includes(route)?'intro':home?route:tools[route]?'tools':'scenarios';
    const active=id=>id===focus?' aria-current="page"':'';
    $('nav').innerHTML=`<a class="overview-link" href="#/intro"${active('intro')}>${t('首页','Overview')}</a>
      <a href="#/scenarios"${active('scenarios')}>${t('体验案例','Scenarios')}</a>
      <details id="tool-menu"><summary${active('tools')}>${t('工具','Tools')}${ic('down')}</summary><div>${menu()}</div></details>
      <label class="languages">${ic('globe')}<span>${languages[locale]}</span>${ic('down')}<select id="locale" aria-label="Language / 语言">${langOpts(locale)}</select></label>
      <a class="open-desk" href="#/${route==='sales'?'intro':'sales'}">${route==='sales'?t('返回首页','Overview'):t('打开工作台','Open workspace')}${ic('arrow')}</a>`;
  }
  function home(){
    const motto=t('想飞翔的我们有翅膀，想远航的我们有船桨！','Wings to fly. Oars to cross the sea.');
    $('subtitle').innerHTML='<span class="motto">'+motto+'</span>'+
      t('核对报价、审核回信、准备交接单。','Check quotes, review replies and prepare handovers.');
    $('subtitle').insertAdjacentHTML('afterend',`<div class="hero-actions"><a class="takeoff" href="#/demo">${t('体验报价案例','Try a scenario')}${ic('arrow')}</a><a class="browse" href="#/tools">${t('浏览工具','Explore tools')}</a></div>`);
    $('work').className='flight-home';
    $('work').innerHTML=`<section id="scenarios"><h2>${t('选一个场景试试','Choose a scenario')}</h2>
      <div class="tickets">${Object.keys(cases).map((id,i)=>`<a class="ticket t${i}" href="#/${id}">
        <div><h3>${name(id)}</h3><p>${summary(id)}</p>${ic('arrow')}</div><span class="ticket-art" aria-hidden="true"></span></a>`).join('')}</div>
      </section><section id="tools"><h2>${t('销售工具','Sales tools')}</h2><div class="tool-list">${menu(true)}</div></section>`;
    $('foot').innerHTML=`<span class="signature" lang="en">Powered by AI. Steered by you.</span><span>${t('案例使用模拟数据 · 邮件仅生成草稿','Sample scenarios · Drafts only, nothing sent')}</span><button data-do="about">${t('工作原理','How it works')}${ic('next')}</button>`;
  }
  function scrollToSection(){
    const route=location.hash.slice(2);
    if(['tools','scenarios'].includes(route))requestAnimationFrame(()=>$(route)?.scrollIntoView({block:'start'}));
    else if(route==='intro')window.scrollTo(0,0);
  }
  let draft=Briefing.sample,note=null,previous=null;
  const lead=()=>t('我们做跨境批发。销售线索都记在 Excel 表里，交接时总有人忘了跟进。我们想下周先试用，有没有演示？','We’re a cross-border wholesaler. We track leads in Excel and miss follow-ups when sales reps hand over accounts. Could we see a demo next week?');
  function scenario(key){
    const check=key==='check';
    document.title=name(key)+' · '+siteTitle;
    document.querySelector('.headline h1').textContent=name(key);
    $('subtitle').textContent=check?t('模拟案例 · Alex 只接受邮件联系，6 人需要登录，预算为每月 HK$3,000。','Sample case · Alex requested email only, 6 logins and a monthly budget of HK$3,000.'):summary(key);
    $('work').className='brief';
    $('work').innerHTML=`<section><div class="brief-row"><label for="brief-note">${check?t('给 Alex 的草稿','Draft reply to Alex'):t('客户来信','Incoming enquiry')}</label>
      <button id="restore-brief">${ic('reset')}${t('恢复示例','Reset')}</button></div>
      <textarea spellcheck="false" maxlength="2000" id="brief-note" rows="${check?10:7}">${e(check?draft:note??lead())}</textarea>
      <div class="brief-ops">${check?`<button class="takeoff" id="swap-draft"></button>
        <button class="browse" id="copy-draft">${ic('copy')}${t('复制草稿','Copy draft')}</button>`:
        `<button class="takeoff" data-do="use-brief">${t('带入销售工作台','Open in workspace')}${ic('arrow')}</button><button class="browse" id="opt-out">${t('试试拒绝联系','Try an opt-out')}</button>`}</div>
      <p class="brief-hint">${check?t('基于本案例的中英文规则检查，可能漏报或误报。发送前请人工复核。','Local English and Chinese rules for this case can miss or misread claims. Review before sending.'):t('请只使用脱敏信息。带入工作台会替换上一次即时分析。','Use redacted notes only. Opening the workspace replaces the previous quick analysis.')}</p>
      </section><section><div id="findings" aria-live="polite"></div>${check?`<details class="brief-more"><summary>${t('查看案例依据','See case notes')}</summary>${Object.values(Briefing.facts).map(f=>'<p>'+v(f)+'</p>').join('')}</details>
        <details class="brief-more"><summary>${t('AI 改写提示词','AI editing prompt')}</summary><textarea rows="6" aria-label="Prompt" id="brief-prompt" readonly></textarea>
        <button id="copy-prompt">${ic('copy')}${t('复制提示词','Copy prompt')}</button><button hidden id="local-ai">${t('用本机 AI 改写','Rewrite on device')}</button></details>`:''}</section>`;
    const input=$('brief-note');
    function update(){
      const text=input.value.trim();
      $('findings').innerHTML=check?findings(text):qualify(text);
      const btn=$('swap-draft')||document.querySelector('[data-do="use-brief"]');
      btn.disabled=!text&&!(check&&previous!==null);
      if(!check)return;
      btn.textContent=previous===null?t('对比参考回信','Compare sample rewrite'):t('还原我的草稿','Restore my draft');
      $('copy-draft').disabled=!text||Briefing.inspect(text).length>0;
      if(previous!==null)$('findings').insertAdjacentHTML('beforeend','<article><b>'+t('修改前','Original draft')+'</b><p class="prior-draft">'+e(previous)+'</p></article>');
      $('brief-prompt').value=Briefing.prompt(text,Briefing.inspect(text));
    }
    function change(text){
      input.value=text;
      if(check)draft=text;else note=text;
      update();
    }
    input.oninput=()=>{if(check)draft=input.value;else note=input.value;update();};
    $('restore-brief').onclick=()=>{if(check)previous=null;change(check?Briefing.sample:lead());};
    update();
    if(!check){
      $('opt-out').onclick=()=>change(t('谢谢你之前发的 CRM 演示资料。我们已经选了其他系统，请不要再联系。','Thanks for the CRM demo. We chose another system. Please do not contact us again.'));
      return;
    }
    $('swap-draft').onclick=()=>{
      if(previous===null){previous=input.value;change(Briefing.safe);}
      else {const old=previous;previous=null;change(old);}
    };
    $('copy-draft').onclick=()=>copy(input);
    $('copy-prompt').onclick=()=>copy($('brief-prompt'));
    enableLocalAI(input,$('local-ai'),change);
  }
  async function copy(el){
    try{await navigator.clipboard.writeText(el.value);toast(t('已复制','Copied'));}
    catch{el.select();toast(t('已选中，请手动复制','Selected for manual copy'));}
  }
  async function enableLocalAI(input,button,change){
    // Never trigger a model download or upload the user's notes.
    const api=globalThis.LanguageModel;
    try{if(!api||await api.availability()!=='available')return;}catch{return;}
    button.hidden=false;
    button.onclick=async()=>{
      const original=input.value;
      if(!original.trim())return;
      button.disabled=true;
      let session;
      try{
        const prompt=$('brief-prompt').value;
        session=await api.create();
        const result=await session.prompt(prompt);
        if(input.isConnected&&original===input.value&&result.trim()&&result.length<=2000){
          previous=original;change(result);toast(t('已改写，请复核','Draft ready for review'));
        }else if(input.isConnected)toast(t('已保留原稿','Original kept'));
      }catch{toast(t('本机 AI 不可用，请复制提示词','On-device AI unavailable. Copy the prompt instead.'));}
      finally{session?.destroy();button.disabled=false;}
    };
  }
  function findings(text){
    if(!text)return '<h2>'+t('等待草稿','Waiting for a draft')+'</h2>';
    const items=Briefing.inspect(text);
    if(!items.length)return `<h2>${t('未触发风险规则','No rule flags')}</h2><p>${t('仍请核对收件人、费用和时间。规则不能替你确认产品能力。','Double-check the recipient, fees and timing. A rule check cannot confirm product capabilities.')}</p>`;
    return `<h2>${t('有 '+items.length+' 处需要核实',items.length+(items.length===1?' item':' items')+' to check')}</h2>`+items.map(({sentence,key})=>`<article><b>${v(Briefing.advice[key])}</b><blockquote>${e(sentence)}</blockquote><p>${v(Briefing.facts[key])}</p></article>`).join('');
  }
  function qualify(text){
    if(!text)return '<h2>'+t('等待客户信息','Waiting for a message')+'</h2>';
    const info=interpret({note:text,stage:1});
    const title=info.paused?t('暂停跟进','Pause outreach'):info.keys.map(k=>v(profile[k].name)).join(' + ')||t('需要更多信息','Needs clarification');
    const signals=info.scored.flatMap(s=>s.hits).slice(0,5);
    return `<h2>${e(title)}</h2>${!info.paused&&signals.length?'<p>'+e([...new Set(signals)].join(' · '))+'</p>':''}
      ${info.paused?'':`<article><b>${t('可以这样问','A question to ask')}</b><blockquote>${e(v(info.ask))}</blockquote></article>`}
      <article><b>${t('下一步','Next step')}</b><p>${e(v(info.action))}</p></article>`;
  }
  document.addEventListener('click',ev=>{
    const drop=$('tool-menu');
    if(drop&&(!drop.contains(ev.target)||ev.target.closest('a')))drop.open=false;
    if(ev.target.closest('a')?.getAttribute('href')===location.hash)scrollToSection();
  });
  document.addEventListener('keydown',ev=>{
    const drop=$('tool-menu');
    if(ev.key==='Escape'&&drop?.open){drop.open=false;drop.querySelector('summary').focus();}
  });
  return {home,scenario,navigation,name,summary,scrollToSection};
})();
