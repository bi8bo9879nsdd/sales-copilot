'use strict';
// The sample lives in this tab only. It never enters the workspace or its lead history.
const Story=(()=>{
  const matches=hash=>/^(?:#\/?|#\/demo|#\/story(?:\/(?:[1-4]|done|scope|handoff))?)?$/.test(hash);
  const link=n=>'#/story/'+n;
  const sample=[
    ['你好，我们团队有 18 人，用 Excel 和 WhatsApp 管理销售线索。交接时，我们有时会漏跟客户。','Hi, our team of 18 uses Excel and WhatsApp to manage sales leads. We sometimes miss follow-ups when work changes hands.'],
    ['想用 ERP 管理客户。每月预算是 3,000 港元。请问还有一次性费用吗？',"We're looking for an ERP system. Our budget is HK$3,000 a month. Are there any setup fees?"],
    ['能在下周三前发邮件报价吗？请不要打电话，谢谢。','Could you email a quote by next Wednesday? No calls, please.']
  ];
  const claim='We guarantee a 50% reduction in costs.';
  const source='Pricing depends on the number of users. Setup fees require a scope review. No cost savings are guaranteed.';
  const facts=language=>SalesFacts.extract(sample.map(line=>v(line,language)).join('\n'));
  const nameplates=()=>[t('客户来信','Enquiry'),t('整理需求','Needs'),t('英文回复','Reply'),t('核对承诺','Review')];
  const grid='<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="2" width="8" height="8" rx="1.3"/><rect x="14" y="2" width="8" height="8" rx="1.3"/><rect x="2" y="14" width="8" height="8" rx="1.3"/><rect x="14" y="14" width="8" height="8" rx="1.3"/></svg>';
  const clock='<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 3"/></svg>';
  let edited=null;
  function template(){
    const x=facts('en');
    const budget=x.budget.match(/HK\$[\d,]+ a month/)?.[0];
    const deadline=x.timing.match(/next Wednesday/i)?.[0];
    return [
      'Hi Alex,',
      'Thanks for explaining the handover issue. How many of the 18 people on your team need to update leads? Would a summary work for the rest?',
      (budget?"I've noted your budget of "+budget:'Thanks for the details')+(deadline?" and your request for a quote by "+deadline+'.':'.')+" I'll check setup fees separately"+(x.contact?" and reply by email.":'.'),
      'Best,\nSam'
    ].join('\n\n');
  }
  const draft=()=>edited??template();
  const flag=text=>ClaimReview.check(text,source).filter(item=>item.status==='review');
  const action=(key,text)=>`<button type="button" data-story="${key}" class="tour-link">${text}</button>`;
  function intro(quick){
    const team=t('团队有 18 人','team of 18');
    const budget=t('每月预算是 3,000 港元','HK$3,000 a month');
    const letter=sample.map(line=>'<p>'+e(v(line)).replace(team,'<mark>'+team+'</mark>').replace(budget,'<mark>'+budget+'</mark>')+'</p>').join('');
    return `<article class="story-letter">
      <div class="story-from"><span aria-hidden="true">A</span><div><b>Alex</b> / ${t('运营部','Operations')}</div></div>
      <h2>${t('想给我们团队询个价','A quote for our team')}</h2>${letter}
    </article>
    <div class="story-question">
      <img class="story-accounts" src="./assets/accounts.png" alt="" fetchpriority="high">
      <h2>${t('18 个人，18 个账号？','18 people, 18 accounts?')}</h2>
      <p>${t('报价前，先问清楚谁需要登录系统。','Before quoting, find out who actually needs to sign in.')}</p>
      <a href="${quick?'#/story/2':'#/story/scope'}" class="tour-link skip-to-reply">${quick?t('逐步分析原始来信','Explore the enquiry in detail'):t('直接看客户回信','Skip to Alex’s reply')}${ic('arrow')}</a>
    </div>`;
  }
  function needs(){
    const f=facts(locale);
    const matched=interpret({note:sample.map(line=>v(line,'en')).join('\n'),stage:1});
    const rows=[
      [t('场景匹配','Text match'),matched.keys.map(k=>v(profile[k].name)).join(' / ')],
      [t('预算','Budget'),f.budget],
      [t('费用顾虑','Concern'),f.objection],
      [t('报价时间','Timing'),f.timing],
      [t('联系偏好','Contact'),f.contact]
    ];
    return `<div class="story-details">
      <h2>${t('客户已经说了什么？','What did Alex tell us?')}</h2>
      <p>${t('团队交接时会漏跟客户，希望用 ERP 管好销售线索。','The team wants to keep track of leads when colleagues hand over work.')}</p>
      <dl class="tour-facts">${rows.map(([name,text])=>`<div><dt>${name}</dt><dd>${e(text||t('待确认','To confirm'))}</dd></div>`).join('')}</dl>
    </div>
    <div class="story-question">
      <h2>${t('还差一个关键信息','One detail is missing')}</h2>
      <p>${t('18 人是团队规模。可能只有负责跟进的同事需要登录，其他人只看汇总。','There are 18 people on the team. Some may only need a summary of what happened.')}</p>
      <div class="story-callout"><h3>${ic('star')}${t('报价前先问','Ask before quoting')}</h3><p>${t('哪几位同事需要登录系统、更新销售线索？','Who needs to sign in and update leads?')}</p></div>
    </div>`;
  }
  function compose(){
    return `<div class="story-compose">
      <div class="story-row"><h2><label for="story-draft">${t('给 Alex 的英文回复','Reply to Alex')}</label></h2>
        ${action('restore',ic('reset')+t('恢复原稿','Reset draft'))}</div>
      <textarea id="story-draft" lang="en" spellcheck="false" maxlength="3500" rows="11">${e(draft())}</textarea>
    </div>
    <div class="story-question">
      <h2>${t('先问人数，再报价格','Check the scope first')}</h2>
      <p>${t('按客户要求用邮件回复。先问需要几个账号，另行确认一次性费用。','Ask who needs access. Check one-off fees before quoting.')}</p>
      <div class="story-callout"><h3>${ic('star')}${t('试试承诺核查','Test a sales claim')}</h3>
      <p>${t('能保证节省 50% 成本吗？对照产品资料看看。','Could we promise 50% savings? Check the product notes.')}</p></div>
    </div>`;
  }
  function review(done){
    const original=draft();
    // Only the temporary review copy gets the deliberately unsupported sentence.
    const trial=done?original:original.trimEnd()+'\n\n'+claim;
    const hits=flag(trial);
    const testHit=!done&&hits.some(hit=>hit.sentence===claim);
    const hold=hits.length>0||!original.trim();
    const state=hold?'warn':'safe';
    const title=testHit?t('这句承诺没有依据','An unsupported promise'):
      hold?t('草稿仍需修改','Check the draft again'):t('留给销售确认','Ready for human review');
    const content=testHit?t('资料只说明如何定价，没有保证能节省多少。删掉这句话，保留对使用人数的追问。','The notes give no savings guarantee. Remove the claim and keep the question about account access.'):
      hold?t('返回邮件草稿，核对标出的内容，补充或修改后再检查。','Go back to the email draft to review the flagged text or fill in the missing reply.'):t('等 Alex 确认账号数量，再与产品团队核对费用，最后由销售邮件报价。','Confirm the user count with Alex and the fees with the product team before quoting.');
    const quote=testHit?claim:hits[0]?.sentence;
    const left=testHit?`<h2>${t('如果加上这句话呢？','Can we promise this?')}</h2>
        <blockquote lang="en"><mark>${e(claim)}</mark></blockquote>
        <h3>${t('产品资料摘录','Product notes')}</h3><p class="story-product" lang="en">${e(source)}</p>
        ${locale==='en'?'':`<p class="story-small">${t('价格取决于用户数。实施费用须核实范围，不保证节省成本。','')}</p>`}`:
      `<div class="story-row"><h2>${t('修订后的回复','Revised reply')}</h2>
        ${hold?'':action('copy',ic('copy')+t('复制草稿','Copy draft'))}</div>
        <div class="story-final" lang="en" tabindex="0" id="story-final">${e(original||t('尚未填写邮件','Empty draft'))}</div>`;
    return `<div class="story-check">${left}</div>
      <div class="story-question">
        <div class="story-callout ${state}"><h3>${ic('star')}${title}</h3>
        ${!testHit&&quote?'<p class="story-quote">'+e(quote)+'</p>':''}<p>${content}</p></div>
        <p class="story-small">${!done?t('只在模拟副本中测试，原稿保留。','This test uses a copy. Your draft stays intact.'):t('规则只能发现部分风险，发送前仍需人工核对。','Rules can miss claims. Review before sending.')}</p>
        ${done&&!hold?`<a class="tour-link" data-story="restart" href="#/demo">${ic('reset')}${t('重新演示','Restart demo')}</a>`:''}
      </div>`;
  }
  function render(){
    const quick=!location.hash.startsWith('#/story/');
    const done=location.hash==='#/story/done';
    const n=done?4:Number(location.hash.split('/')[2])||1;
    const titles=[
      [t('报价前，先问清楚','Before you quote'),t('帮 ERP 销售核算费用，检查回复。','Help ERP sales teams estimate costs and review replies.')],
      [t('弄清客户需求','What Alex needs'),t('区分客户已经告诉我们的事和仍要确认的事。','What do we still need to ask?')],
      [t('准备英文回复','An email to Alex'),t('把客户的顾虑变成一个具体的问题。','Ask about access before quoting.')],
      [done?t('交给销售复核','Final check'):t('核对销售承诺','Check the claim'),done?t('草稿仅供复核，没有发送邮件。','Draft only. No email has been sent.'):t('把测试语句与产品资料放在一起看。','Compare the proposed claim with the product notes.')]
    ];
    const [title,sub]=titles[n-1];
    document.title=nameplates()[n-1]+' · AI Sales Copilot';
    document.querySelector('.headline h1').textContent=title;
    $('subtitle').textContent=sub;
    const toolsLabel=t('完整工具','All tools');
    $('nav').innerHTML=`<a class="story-radar" href="#/founders">${t('创业者雷达','Founder radar')}</a>
      <a class="story-tools" href="#/intro" aria-label="${toolsLabel}" title="${toolsLabel}">${grid}<span>${toolsLabel}</span></a>
      <label class="languages">${ic('globe')}<span>${languages[locale]}</span>${ic('down')}
      <select id="locale" aria-label="语言 / Language">${langOpts(locale)}</select></label>`;
    $('foot').replaceChildren();
    if(location.hash==='#/story/scope'||location.hash==='#/story/handoff')return FollowUp.render(location.hash.endsWith('/handoff'));
    const notices=[clock+(quick?t('约 30 秒 · 3 步','30 sec · 3 steps'):t('详细演示 · 4 步','Detailed walkthrough')),t('从模拟来信中提取','Extracted from the sample email'),t('可直接编辑，不会发送','Editable draft · No email is sent'),t('仅在本机核对，不会发送','Checked locally · No email is sent')];
    const held=done&&(!draft().trim()||flag(draft()).length);
    const actions=[t('整理客户需求','Identify needs'),t('准备英文回复','Draft a reply'),t('测试节省 50% 的说法','Test the 50% claim'),t('移除这句承诺','Remove this claim')];
    const next=quick?'#/story/scope':done?(held?link(3):'#/story/scope'):(n===4?'#/story/done':link(n+1));
    const nextLabel=quick?t('查看客户回信','See Alex’s reply'):done?(held?t('返回修改','Edit the reply'):t('查看模拟回信','See Alex’s reply')):actions[n-1];
    const back=n===1?'':`<a class="tour-back" href="${link(n-1)}">${ic('arrow')}${t('上一步','Back')}</a>`;
    const work=$('work');
    work.className='tour story story-'+n+(done?' story-done':'');
    work.innerHTML=(quick?FollowUp.progress(1):Tour.progress(n,nameplates(),link))+
      `<div class="story-body">${n===1?intro(quick):[null,needs,compose,review][n-1](done)}</div>
      <div class="tour-end">${back}<span id="story-note" aria-live="polite">${notices[n-1]}</span>
        <a class="primary" id="story-next" href="${next}">${nextLabel}${ic('arrow')}</a></div>`;
    if(n===3)checkEmpty();
  }
  function checkEmpty(){
    const empty=!draft().trim();
    $('story-next').setAttribute('aria-disabled',String(empty));
    $('story-note').textContent=empty?t('请填写回复或恢复原稿','Enter a reply or reset the draft.'):t('可直接编辑，不会发送','Editable draft · No email is sent');
  }
  document.addEventListener('input',ev=>{
    if(ev.target.id==='story-draft'){edited=ev.target.value;checkEmpty();}
  });
  document.addEventListener('click',async ev=>{
    const control=ev.target.closest('[data-story],#story-next');
    if(!control)return;
    if(control.getAttribute('aria-disabled')==='true'){ev.preventDefault();$('story-draft')?.focus();return;}
    switch(control.dataset.story){
      case 'restore':edited=null;$('story-draft').value=draft();checkEmpty();break;
      case 'restart':edited=null;FollowUp.reset();break;
      case 'copy':
        try{await navigator.clipboard.writeText(draft());toast(t('已复制英文草稿','Draft copied'));}
        catch{
          const el=$('story-final');if(!el)break;
          const range=document.createRange();range.selectNodeContents(el);
          const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
          toast(t('已选中草稿，请手动复制','Draft selected. Copy the selected text.'));
        }
        break;
    }
  });
  return {matches,render,leave(){edited=null;FollowUp.reset();}};
})();
