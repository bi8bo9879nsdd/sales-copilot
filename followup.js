'use strict';
const FollowUp = (() => {
  const {money,team,budget,rate} = Deal;
  let deal=Deal.assess(6,true), edited=null, tab='email';
  const issues=()=>Deal.review(edited??deal.email,deal);
  const bad='We will import your full WhatsApp history for free.';
  const labels=()=>({
    empty:t('请填写回复。','The draft is empty.'),
    channel:t('Alex 要求只发邮件，不打电话。','Alex requested email only. Remove the call.'),
    feature:t('聊天记录能否迁移、是否收费，都还没有确认。','Migration support and fees are unconfirmed.'),
    count:t('账号数与客户回信不符。','The login count differs from the customer’s reply.'),
    price:t('模拟费用不能当成正式报价。','Keep illustrative fees out of the customer email.'),
    time:t('下周三是客户的期望，尚未确认交付。','Wednesday is a request, not a promise.'),
    claim:t('含待核实的数字或承诺。','A number or promise needs review.')
  });
  function decision(){
    const {gap,history}=deal;
    if(gap<0)return t('订阅费已经超出预算。先问能否分批上线，不擅自减少账号或打折。','Ask about a phased rollout. Don’t cut seats or offer a discount without agreement.');
    if(history)return t('先请产品同事核实聊天记录能否迁移。一次性费用还没算，不能承诺总价。','Check chat migration with the product team. Setup fees remain unknown, so hold the quote.');
    return t('先确认要导入的字段和一次性实施费，再准备正式报价。','Confirm which fields need importing and the one-off setup cost before quoting.');
  }
  function balance(){
    const {gap}=deal;
    if(gap===0)return t('刚好用完月预算','Exactly on budget');
    const amount=money(Math.abs(gap));
    return gap>0?t('月预算还余 '+amount,amount+' under budget'):t('超出月预算 '+amount,amount+' over budget');
  }
  function scope(){
    return `<div class="scope-controls">
      <div class="story-from"><span aria-hidden="true">A</span><div><b>Alex</b> / <span id="scope-label"></span></div></div>
      <p id="client-reply"></p>
      <div class="seat-control"><div class="story-row"><label for="seats">${t('需要登录的同事','People needing access')}</label><output for="seats" id="seat-count"></output></div>
        <input id="seats" type="range" min="1" max="${team}" value="${deal.seats}" step="1">
        <div class="seat-ticks">${[1,6,12,18].map(n=>`<button type="button" data-seats="${n}" aria-label="${t('选择账号数：','Set logins: ')+n}">${n}</button>`).join('')}</div>
      </div>
      <label class="scope-option"><input type="checkbox" id="history-needed" ${deal.history?'checked':''}>${t('需迁移 WhatsApp 历史记录','WhatsApp history requested')}</label>
    </div><div class="story-question">
      <div class="cost-view"><h2 id="monthly"></h2>
        <p class="story-small" id="formula"></p>
        <div class="cost-bars" aria-hidden="true"><i id="estimate-bar"></i><i class="budget-bar"></i></div>
        <p class="budget-line">${t('客户月预算','Monthly budget')} <b>${money(budget)}</b></p>
      </div>
      <div class="story-callout" id="outcome" aria-live="polite"><h3 id="balance"></h3><p id="recommendation"></p></div>
      <p class="story-small">${t('拖动滑块对比 6 人和 18 人。单价为模拟值，未含实施费。','Try 6 and 18 logins. Sample rate only. Setup fees excluded.')}</p>
    </div>`;
  }
  function updateScope(){
    const {seats,history,monthly,gap,inbound}=deal;
    const others=team-seats;
    $('scope-label').textContent=seats===6 && history?t('运营部','Operations'):t('假设情况','What-if scenario');
    const zh=(others?'我们有 '+seats+' 人要登录，其余 '+others+' 人看周报就够了。':'我们 18 人都需要登录。')+
      (history?'能把 WhatsApp 聊天记录一起迁过来吗？':'导入 Excel 里的记录要另外收费吗？');
    $('client-reply').textContent=t(zh,inbound);
    $('seat-count').textContent=seats+' / '+team;
    document.querySelectorAll('[data-seats]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.seats)===seats)));
    $('monthly').textContent=money(monthly)+t(' / 月',' / month');
    $('formula').textContent=seats+t(' 个账号 × ',seats===1?' login × ':' logins × ')+money(rate)+t(' 每账号每月',' per login per month');
    $('estimate-bar').style.width=(100*seats/team)+'%';
    $('estimate-bar').classList.toggle('over',gap<0);
    $('outcome').className='story-callout '+(gap<0?'warn':gap===0?'':'safe');
    $('balance').textContent=balance();
    $('recommendation').textContent=decision();
  }
  function updateInputs(){
    const seats=Number($('seats').value), history=$('history-needed').checked;
    if(seats===deal.seats && history===deal.history)return;
    if(edited!==null && edited!==deal.email && !confirm(t('修改需求将重置已编辑的英文回复。继续吗？','Changing the scope resets your edited reply. Continue?'))){
      $('seats').value=deal.seats;$('history-needed').checked=deal.history;return;
    }
    deal=Deal.assess(seats,history);edited=null;tab='email';updateScope();
  }
  const modes=()=>({email:t('英文回复','Reply'),record:t('ERP 记录','ERP note'),prompt:t('AI 提示词','AI prompt')});
  function content(){
    if(tab==='email')return edited??deal.email;
    if(tab==='prompt')return deal.prompt;
    const {seats,monthly,history,record:r}=deal;
    return [
      t('Alex · 运营部 ｜ 需求确认中','Alex · Operations  |  Discovery'),
      t('仅邮件联系 · 期望下周三前收到报价','Email only · Quote requested by next Wednesday'),
      '',
      t('交接时容易漏跟客户。',r.problem),
      r.summaryOnly?t('登录账号 '+seats+' 个，另有 '+r.summaryOnly+' 人只看周报。',seats+(seats===1?' login':' logins')+' · '+r.summaryOnly+' on weekly reports only'):t('18 人都需要登录。','All 18 people need access.'),
      t('模拟月费 ','Sample monthly cost  ')+money(monthly)+' / '+t('预算 ','budget ')+money(budget),
      t('一次性费用待核实，报价尚未确认。','Setup fee unknown · Quote pending review'),
      '',
      t('销售跟进 · ','Sales · ')+t(deal.gap<0?'询问能否分批上线。':'确认权限和客户交接流程。',r.sales),
      t('产品核实 · ','Product · ')+t(history?'能否迁移 WhatsApp 聊天记录，以及实施费。':'Excel 导入字段和实施费。',r.product),
      '',
      t('负责人 Sam · 模拟草稿，未发送','Sam · Sample draft · Nothing sent')
    ].join('\n');
  }
  function handoff(){
    const tabs=Object.entries(modes()).map(([id,label])=>
      `<button type="button" data-output="${id}" aria-pressed="${id===tab}">${label}</button>`).join('');
    const r=deal.record;
    return `<div class="story-compose deal-output">
      <div class="story-row"><div class="output-tabs" role="group" aria-label="${t('交接材料','Materials')}">${tabs}</div>
        <button class="iconbtn" type="button" data-deal="copy" aria-label="${t('复制内容','Copy text')}" title="${t('复制内容','Copy text')}">${ic('copy')}</button></div>
      <textarea id="follow-draft" aria-label="${modes()[tab]}" lang="${tab==='record'?document.documentElement.lang:'en'}" spellcheck="false" rows="12" maxlength="3500" ${tab==='email'?'':'readonly'}>${e(content())}</textarea>
      ${tab==='email'?`<div class="story-row"><button class="tour-link" type="button" data-deal="restore">${ic('reset')}${t('恢复原稿','Reset draft')}</button><button class="tour-link" type="button" data-deal="risk">${t('试加「免费迁移」','Test free migration')}</button></div>`:''}
    </div><div class="story-question">
      <h2>${t('暂不报价','Hold the quote')}</h2>
      <dl class="tour-facts">
       <div><dt>${t('需求','Scope')}</dt><dd>${deal.seats+t(' 个账号 · 仅邮件',deal.seats===1?' login · Email only':' logins · Email only')}</dd></div>
       <div><dt>${t('预算','Budget')}</dt><dd>${balance()}</dd></div>
       <div><dt>${t('销售','Sales')}</dt><dd>${t(deal.gap<0?'确认能否分批上线。':'核实访问权限与交接流程。',deal.gap<0?'Discuss a phased rollout.':'Confirm permissions and handovers.')}</dd></div>
       <div><dt>${t('产品','Product')}</dt><dd>${t(deal.history?'核实聊天记录迁移及实施费。':'确认导入字段及实施费。',r.product)}</dd></div>
      </dl>
      <div class="story-callout" id="risk-panel" role="status"><h3 id="risk-title"></h3><p id="risk-body"></p></div>
    </div>`;
  }
  function check(){
    const list=issues(), note=labels();
    $('risk-panel').className='story-callout '+(list.length?'warn':'safe');
    $('risk-title').textContent=list.length?t('回复需修改','Revise the reply'):t('留给销售复核','Ready for human review');
    $('risk-body').textContent=list.length?list.map(x=>note[x]).join(' '):t('本地规则未检出明显冲突，仍需人工确认。','Local rules found no obvious conflicts. A person still needs to check the reply.');
    $('deal-download').disabled=list.length>0;
    const riskButton=document.querySelector('[data-deal=risk]');
    if(riskButton)riskButton.textContent=content().includes(bad)?t('移除这句承诺','Remove promise'):t('试加「免费迁移」','Test free migration');
    document.querySelector('[data-deal=copy]').disabled=tab==='email'&&list.length>0;
  }
  const progress=n=>Tour.progress(n,[t('客户来信','Enquiry'),t('核算预算','Budget'),t('跟进交接','Handoff')],i=>['#/demo','#/story/scope','#/story/handoff'][i-1]);
  function render(final){
    const title=final?t('跟进与交接','Sales handoff'):t('Alex 回信了','Alex replies');
    document.title=title+' · AI Sales Copilot';
    document.querySelector('.headline h1').textContent=title;
    $('subtitle').textContent=final?t('销售、产品团队各自还要确认什么？','What still needs checking before a quote?'):t('知道谁要登录后，预算够用吗？','Will the subscription fit the budget?');
    const work=$('work');
    work.className='tour story deal-story '+(final?'in-handoff':'in-scope');
    work.innerHTML=progress(final?3:2)+
      `<div class="story-body">${final?handoff():scope()}</div>
      <div class="tour-end">
        <a class="tour-back" href="${final?'#/story/scope':'#/demo'}">${ic('arrow')}${t('上一步','Back')}</a>
        <span>${final?t('本地生成 · 不会发出','Local draft · Nothing sent'):t('模拟回信 · 非真实报价','Sample reply · Not a quote')}</span>
        <a href="#/demo" data-story="restart" class="tour-link">${ic('reset')}${t('重来','Restart')}</a>
        ${final?`<button type="button" id="deal-download" class="primary" data-deal="export">${ic('list')}${t('下载交接单','Save handoff')}</button>`:
          `<a class="primary" href="#/story/handoff">${t('生成交接单','Prepare handoff')}${ic('arrow')}</a>`}
      </div>`;
    if(final)check();else updateScope();
  }
  function download(){
    if(issues().length)return;
    const bundle={...deal.record,email:edited??deal.email,method:'Local rules and templates. Manual review required.'};
    const url=URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='Alex-sample-handoff-'+deal.seats+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  document.addEventListener('input',ev=>{
    if(ev.target.id==='seats'||ev.target.id==='history-needed')updateInputs();
    if(ev.target.id==='follow-draft'&&tab==='email'){edited=ev.target.value;check();}
  });
  document.addEventListener('click',async ev=>{
    const b=ev.target.closest('[data-seats],[data-output],[data-deal]');
    if(!b)return;
    if(b.dataset.seats){$('seats').value=b.dataset.seats;updateInputs();return;}
    if(b.dataset.output){
      tab=b.dataset.output;render(true);document.querySelector('[data-output='+tab+']').focus({preventScroll:true});return;
    }
    switch(b.dataset.deal){
      case 'copy':
        try{await navigator.clipboard.writeText(content());toast(t('已复制','Copied'));}
        catch{$('follow-draft').select();toast(t('已选中，请手动复制','Text selected for manual copying.'));}
        break;
      case 'restore':edited=null;$('follow-draft').value=deal.email;check();break;
      case 'risk':{
        const draft=content();
        if(draft.includes(bad))edited=draft.replace(bad+'\n\n','').replace(bad,'').trimEnd();
        else if(draft.includes('\n\nBest,'))edited=draft.replace('\n\nBest,','\n\n'+bad+'\n\nBest,');
        else edited=(draft.trimEnd()+'\n\n'+bad).trim();
        const field=$('follow-draft');
        field.value=edited;
        field.scrollTop=field.scrollHeight;check();
        if(matchMedia('(max-width:670px)').matches)$('risk-panel').scrollIntoView({block:'center'});
        break;
      }
      case 'export':download();break;
    }
  });
  return {render,progress,reset(){deal=Deal.assess(6,true);edited=null;tab='email';}};
})();
