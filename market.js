'use strict';
// Market data and source excerpts stay in memory. Only a deliberately saved lead persists.
const Market=(()=>{
 const template='Channel,Spend,Impressions,Clicks,Leads,Qualified,Installs,Orders,Revenue';
 const demo=template+'\nGoogle Ads,3000,30000,600,60,24,,6,12000\nFacebook Ads,2000,50000,1000,25,9,,1,2000';
 let ads={text:'',grouped:null,sample:false,metric:'cpa',currency:'HKD',page:0}, research=blank(),productNote='';
 let startSample=location.hash==='#/ads'&&new URLSearchParams(location.search).get('example')==='campaign';
 const fn=(name,title,style='secondary')=>'<button type="button" class="'+style+'" data-market="'+name+'">'+title+'</button>';
 const title=s=>'<h2 class="assistant">'+ic('star')+s+'</h2>';
 const sel=(id,choices,chosen,label)=>'<label class="m-select">'+e(choices[chosen])+' '+ic('down')+'<select id="'+id+'" aria-label="'+e(label)+'">'+Object.entries(choices).map(([k,x])=>'<option value="'+k+'" '+(chosen===k?'selected':'')+'>'+e(x)+'</option>').join('')+'</select></label>';
 const currencies=()=>sel('currency',{HKD:'HKD',USD:'USD',CNY:'CNY'},ads.currency,t('报表币种，不做汇率转换','Report currency, no conversion'));
 const format=(n,d=2)=>n==null?'—':n.toLocaleString('en-US',{maximumFractionDigits:d});
 const cash=n=>n==null?'—':({HKD:'HK$',USD:'US$',CNY:'¥'})[ads.currency]+format(n);
 const show=(key,n)=>n==null?'—':['ctr','cvr'].includes(key)?format(n*100)+'%':key==='roas'?format(n)+'×':cash(n);
 function render(section){
   if(startSample && section==='ads'){startSample=false;analyse(demo,true);return;}
   const w=$('work');w.className='market '+section;
   if(section==='ads'){w.innerHTML=ads.grouped?results():upload();return;}
   w.innerHTML='<div class="research-switch">'+
     [['research',t('资料分析','Source review')],['founders',t('创业者雷达','Founder radar')]].map(([id,label])=>
       '<a href="#/'+id+'" '+(id===section?'aria-current="page"':'')+'>'+label+'</a>').join('')+
     '</div>'+(section==='founders'?Founders.panel():researchPanel());
 }
 function upload(){
   return '<section class="m-half">'+title(t('广告分析','Campaign analysis'))+
    '<p>'+t('把同一时期、同一币种的渠道数据放在一起，看看便宜的点击有没有带来订单。','Compare channels over the same period, in one currency. Did cheaper clicks bring in orders?')+'</p>'+
    '<div class="field-guide"><h3>'+t('准备数据','Prepare the report')+'</h3><p>'+t('必填列为渠道、广告消耗、曝光和点击。','Include channel, spend, impressions and clicks.')+'</p><p>'+t('可选列为线索、有效线索、安装、订单和归因收入。可直接从 Excel 复制，也可以导入 UTF-8 CSV。','Optionally include leads, qualified leads, installs, orders and attributed revenue. Paste cells from Excel or import a UTF-8 CSV.')+'</p></div>'+
    '<div class="m-tools">'+fn('template',ic('copy')+t('下载空白模板','Download template'))+fn('sample',t('查看模拟数据','Try sample data'),'secondary sample-btn')+'</div>'+
    '<p class="sub">'+t('只在此页计算，刷新后清空。请勿上传客户姓名或联系方式。','Calculations stay in this tab and clear on refresh. Omit personal information.')+'</p></section>'+
    '<section class="m-half"><div class="m-top"><h2>'+t('导入投放表','Import a report')+'</h2>'+currencies()+'</div>'+
    '<label class="drop" id="drop">'+ic('plus')+'<span>'+t('选择或拖入 CSV 文件','Choose or drop a CSV file')+'</span><input type="file" id="csv-file" accept=".csv,.tsv,.txt,text/csv"></label>'+
    '<label class="m-label" for="csv">'+t('或粘贴表头和数据','Or paste the header and rows')+'</label><textarea id="csv" rows="5" maxlength="2000000" placeholder="'+template+'">'+e(ads.text)+'</textarea>'+
    '<p class="error" role="alert" id="ad-error" hidden></p>'+fn('analyse',t('分析渠道表现','Analyse campaigns'),'primary')+'</section>';
 }
 function fail(msg){if($('ad-error')){$('ad-error').textContent=msg;$('ad-error').hidden=false;}}
 function analyse(text,sample=false){
    try{
      if(text.length>2000000)throw new Error(t('文件过大，请缩减至 2 MB 内。','Please use a file under 2 MB.'));
      const rows=AdMetrics.parse(text.trim()),grouped=AdMetrics.group(rows);
      if(grouped.length>500)throw new Error(t('一次最多分析 500 个渠道。','Analyse up to 500 channels at a time.'));
      const totals=AdMetrics.metrics(AdMetrics.total(rows));
      ads={...ads,text:sample?'':text,grouped,sample,page:0,currency:sample?'HKD':ads.currency,metric:['cpa','cpl','cpc','cpm'].find(x=>totals[x]!=null)||'cpc'};
      render('ads');$('work').scrollIntoView({block:'nearest'});
    }catch(err){fail(err.zh?t(err.zh,err.message):err.message);}
 }
 const metrics=()=>({cpa:t('成交成本','Cost per order'),cpl:t('线索成本','Cost per lead'),qcpl:t('有效线索成本','Cost per qualified lead'),cpc:t('点击成本','Cost per click'),cpm:t('千次曝光成本','Cost per 1K views'),ctr:t('点击率','Click rate'),cvr:t('支付转化率','Order rate'),cpi:t('安装成本','Cost per install'),roas:t('广告回报','ROAS')});
 function nextCheck(data){
   const best=key=>data.filter(o=>o[key]!=null).sort((a,b)=>a[key]-b[key]);
   const c=best('cpc'),p=best('cpa'),q=best('qcpl'),l=best('cpl');
   const name=o=>e(o.channel);
   if(p.length>1&&c.length>1&&p[0].cpc!=null&&c[0].cpa!=null&&p[0].cpc>c[0].cpc&&p[0].cpa<c[0].cpa)
    return t(name(c[0])+' 单次点击只需 '+cash(c[0].cpc)+'，但每单花费 '+cash(c[0].cpa)+'。'+name(p[0])+' 每单花费 '+cash(p[0].cpa)+'。先核对订单量和归因窗口，再决定是否调整预算。',name(c[0])+' had cheaper clicks at '+cash(c[0].cpc)+', but cost '+cash(c[0].cpa)+' per order versus '+cash(p[0].cpa)+' for '+name(p[0])+'. Check order volume and attribution windows before moving budget.');
   if(data.some(o=>o.spend>0&&o.orders===0))return t('有渠道产生了花费但没有订单。先核对支付追踪和转化延迟，再检查线索质量。','Some channels spent money without an order. Check tracking and conversion lag before reviewing lead quality.');
   if(p.length>1&&p[0].cpa<p.at(-1).cpa)return t('有订单的渠道中，'+name(p[0])+' 每单花费最低，为 '+cash(p[0].cpa)+'。先核对订单量、退款和毛利。',name(p[0])+' has the lowest measurable cost per order at '+cash(p[0].cpa)+'. Check volume, refunds and margin.');
   if(q.length&&l.length)return t('比较 CPL 和有效线索成本。确认各渠道用同一套线索标准，再评估成交表现。','Compare raw and qualified lead costs. Align qualification criteria before checking sales outcomes.');
   if(!p.length)return t('缺少可计算的订单数据。先检查线索是否有效，并补充归因订单，才能判断成交成本。','No measurable cost per order. Check lead quality and include attributed orders before comparing sales outcomes.');
   return t('按同一归因窗口比较成交成本，再结合退款与毛利判断投放回报。','Match attribution windows and check refunds and margins before judging returns.');
 }
 function results(){
    const data=ads.grouped.map(r=>({...r,...AdMetrics.metrics(r)})),tot=AdMetrics.total(ads.grouped),m=AdMetrics.metrics(tot),k=ads.metric;
    const range=data.slice(ads.page*8,ads.page*8+8);
    const max=Math.max(0,...range.map(d=>d[k]||0))||1;
    const nums=[[t('广告消耗','Ad spend'),cash(tot.spend)],[t('线索数','Leads'),format(tot.leads)],['CPL',cash(m.cpl)],[t('成交成本','Cost per order'),cash(m.cpa)]];
    const table=(keys,rows,full)=>'<div class="m-scroll" tabindex="0"><table><thead><tr><th>'+t('渠道','Channel')+'</th>'+keys.map(x=>'<th title="'+e(metrics()[x])+'">'+(x==='qcpl'?t('有效 CPL','Qualified CPL'):x.toUpperCase())+'</th>').join('')+'</tr></thead><tbody>'+rows.map(d=>'<tr><th>'+e(d.channel)+'</th>'+keys.map(x=>'<td>'+show(x,d[x])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    return '<section class="ad-result"><div class="m-top">'+title(t('广告分析','Campaign analysis'))+'<div class="m-tools">'+(ads.sample?'<span class="currency">HKD</span>':currencies())+fn('replace',t('更换数据','Replace data'))+fn('clear',t('清空','Clear'))+'</div></div>'+
      '<p class="notice">'+(ads.sample?t('模拟数据 · 仅供演示，不计入销售记录','Sample data · For illustration only. Excluded from sales records.'):t('本次导入 · 相同渠道已汇总，金额均使用所选币种，不换汇。','Imported report · Matching channels combined. Currency labels do not convert amounts.'))+'</p>'+
      '<div class="numbers">'+nums.map(n=>'<div><span>'+n[0]+'</span><strong>'+n[1]+'</strong></div>').join('')+'</div>'+
      '<div class="compare"><section><div class="m-top"><h3>'+t('渠道对比','Channel comparison')+'</h3>'+sel('compare-by',metrics(),k,t('对比指标','Compare by'))+'</div>'+
      '<div class="chart">'+range.map(o=>'<div class="datum"><span>'+e(o.channel)+'</span><div><i style="width:'+Math.min(100,(o[k]||0)*100/max)+'%"></i></div><b>'+show(k,o[k])+'</b></div>').join('')+'</div>'+
      (data.length>8?'<div class="m-tools">'+(ads.page?fn('prev',t('上一页','Previous')):'')+(ads.page+1)+' / '+Math.ceil(data.length/8)+(data.length>(ads.page+1)*8?fn('next',t('下一页','Next')):'')+'</div>':'')+'</section>'+
      '<section><h3>'+t('下一步核对','What to check')+'</h3><p class="recommend">'+nextCheck(data)+'</p><h3>'+t('指标明细','Cost breakdown')+'</h3>'+table(['cpc','cpl','cpa'],range)+'</section></div>'+
      '<details class="more"><summary>'+t('查看全部指标与计算方式','All metrics and calculations')+'</summary>'+table(Object.keys(metrics()),[...range,{channel:t('全部合计','All channels'),...m}],true)+
      '<p class="sub">'+t('按原始数据合计后再算比率。空值和零分母记为 —。ROAS 衡量归因收入，不代表利润。','Ratios use the sums of raw counts. Missing inputs and zero denominators show —. ROAS measures attributed revenue, not profit.')+'</p>'+
      '<p class="sub">'+t('CPM = 花费 ÷ 曝光 × 1,000，CTR = 点击 ÷ 曝光，CVR = 订单 ÷ 点击，ROAS = 归因收入 ÷ 花费。CPC、CPL、有效 CPL、CPI、CPA 分别是花费除以点击、线索、有效线索、安装、订单。','CPM = spend ÷ impressions × 1,000. CTR = clicks ÷ impressions. CVR = orders ÷ clicks. ROAS = attributed revenue ÷ spend. CPC, CPL, qualified CPL, CPI and CPA divide spend by clicks, leads, qualified leads, installs and orders respectively.')+'</p></details>'+
      (!ads.sample?'<div class="handoff">'+sel('ad-source',Object.fromEntries(range.map((r,i)=>[i,r.channel])),'0',t('线索渠道','Lead channel'))+fn('ad-lead',t('录入该渠道的线索','Add a lead from this channel'))+'<span class="sub">'+t('仅在确认后保存一条实际咨询。','Only a confirmed enquiry becomes a lead.')+'</span></div>':'<div class="handoff"><a class="tour-launch" href="#/campaign-demo">'+t('演示从投放到跟进','Walk through this campaign')+ic('arrow')+'</a></div>')+'</section>';
 }
 function blank(){return {name:'',url:'',text:'',brief:null,draft:'',mode:'prospect',sample:false};}
 function examples(){
   return [
    ['Frappe CRM','https://docs.frappe.io/crm/lead',t('线索可来自网页表单、Facebook 和 Instagram 广告，也可以从表格批量导入。线索记录包含负责人、沟通和任务。','Leads can come from web forms, Facebook and Instagram ads or spreadsheet imports. A lead record includes ownership, conversations and tasks.')],
    ['Odoo CRM','https://www.odoo.com/documentation/19.0/applications/sales/crm/optimize/utilize_activities.html',t('跟进任务可以关联线索和商机。预设活动包括邮件提醒、电话和会议，也可以自定义活动类型。','Follow-up tasks can be linked to leads and opportunities. Activities include email reminders, calls and meetings, with support for custom types.')]
   ];
 }
 function sourceLink(url,name){
   try{const x=new URL(url);if(!['https:','http:'].includes(x.protocol)||x.username||x.password)return '';
   return '<a class="source-link" href="'+e(x.href)+'" target="_blank" rel="noreferrer noopener">'+e(name||x.hostname)+' ↗</a>';}catch{return '';}
 }
 function researchPanel(){
   const r=research, b=r.brief;
   return '<section class="m-half">'+title(t('市场调研','Market research'))+
    '<form id="research-form" class="form" data-market="yes">'+
    '<div class="m-top"><span class="sub">'+t('根据公开摘录分析，网址只用于溯源。','Uses pasted text. Links are for reference only.')+'</span>'+fn('r-clear',t('清空','Clear'),'plain')+'</div>'+
    '<div class="pair"><label>'+t('对象','Research type')+'<select id="kind" name="mode">'+['prospect','competitor'].map((x,i)=>'<option value="'+x+'" '+(r.mode===x?'selected':'')+'>'+(i?t('竞品','Competitor'):t('潜在客户','Prospect'))+'</option>').join('')+'</select></label>'+
    '<label>'+t('企业或产品','Company or product')+'<input id="r-name" name="name" required maxlength="60" value="'+e(r.name)+'"></label></div>'+
    '<label>'+t('公开来源','Public source')+'<input id="r-url" name="url" type="url" required maxlength="600" placeholder="https://…" value="'+e(r.url)+'"></label>'+
    '<label>'+t('原文或摘要','Excerpt or summary')+'<textarea id="r-text" name="text" rows="4" maxlength="2000" required placeholder="'+t('从官网或产品说明粘贴可核对的内容。','Paste an excerpt from a website or product guide.')+'">'+e(r.text)+'</textarea></label>'+
    '<button type="submit" class="primary">'+t('整理调研要点','Prepare brief')+'</button></form></section>'+
    '<section class="m-half brief">'+(b?briefContent():'<h2>'+t('从公开产品资料开始','Explore public product guides')+'</h2><p>'+t('对照两份 CRM 文档，看看一条广告线索如何交给销售，再决定访谈时问什么。','Compare how CRM tools pass ad leads to sales, then decide what to ask in discovery.')+'</p>'+
    examples().map((x,i)=>'<article><div class="m-top"><h3>'+sourceLink(x[1],x[0])+'</h3>'+fn('example-'+i,t('分析摘录','Use summary'))+'</div><p>'+e(x[2])+'</p></article>').join('')+
    '<p class="sub">'+t('以上均为官方文档摘要，没有客户关系或购买意向信息。','Summaries of official documentation. No customer relationship or buying intent is implied.')+'</p>')+'</section>';
 }
 function prepare(){
   const r=research;
   const a=interpret({note:r.text,stage:0}),part=r.text.split(/[。！？!?\n]|\. /).map(s=>s.trim()).filter(Boolean);
   const key=a.keys[0];
   const quote=part.find(line=>key&&line.match(profile[key].terms))||part[0];
   r.brief={key,quote:quote||r.text,keys:a.keys};
   if(r.mode==='prospect'){
    const statement=key?'I was reading about '+r.name+' and had a question about '+v(a.main.focus,'en')+'.':'I was reading about '+r.name+' and wanted to understand how your team works.';
    r.draft='Hello,\n\n'+statement+' '+v(a.main.ask,'en')+'\n\nIf this is a priority, would it be useful to compare your current process with a short walkthrough?\n\nBest regards,';
   }else r.draft='';
   render('research');
   if(innerWidth<=760)document.querySelector('.brief').scrollIntoView({block:'start'});
 }
 function briefContent(){
   const r=research,b=r.brief,prospect=r.mode==='prospect';
   const main=b.keys.includes('crm')&&b.keys.includes('task')?combined:(profile[b.key]||unknown);
   return '<div class="m-top"><h2>'+t('调研摘要','Research brief')+'</h2>'+sourceLink(r.url,r.name)+'</div>'+
    '<div class="quote-box"><b>'+t('来源摘录','Source excerpt')+'</b><p>'+e(b.quote)+'</p></div>'+
    '<div><h3>'+t('待验证的方向','Hypothesis to test')+'</h3><p>'+e(v(main.pain))+'</p></div>'+
    '<div><h3>'+t('建议追问','Discovery question')+'</h3><p>'+e(v(main.ask))+'</p></div>'+
    (prospect?'<label class="m-label">'+t('英文开发信 · 发送前核对','Outreach draft · Review first')+'<textarea rows="6" id="r-draft" maxlength="4000">'+e(r.draft)+'</textarea></label><div class="m-tools">'+fn('copy-letter',t('复制开发信','Copy email'))+fn('r-lead',t('转入销售工作台','Create lead'),'primary')+'</div>':
    '<article><h3>'+t('竞品对比时核对','What to compare')+'</h3><p>'+t('用同一条线索比较来源、负责人、提醒和交接历史。文档没提及的功能应标为待验证。','Trace one lead through both products. Compare the source, owner, reminders and history. Verify any capability the guide omits.')+'</p></article>'+fn('more-sources',t('对照其他来源','Compare another source')));
 }
 function check(){
   const body=$('body').value;
   popup(t('核查销售表述','Check sales claims'),'<p>'+t('粘贴获准使用的产品说明，检查数字、保证和交付承诺。原文出现相同片段也需核对适用条件。','Paste approved product notes. Check numbers, guarantees and delivery terms. A matching phrase still needs a scope check.')+'</p>'+
    '<textarea id="product-note" maxlength="10000" rows="5" placeholder="'+t('产品说明、定价或服务条款','Product specifications, pricing or terms')+'">'+e(productNote)+'</textarea>'+
    fn('run-check',t('对照当前邮件','Compare with email'),'primary')+'<div id="findings" aria-live="polite"></div>');
 }
 function verify(){
   productNote=$('product-note').value.trim();
   if(!productNote){$('findings').textContent=t('请先粘贴产品资料。','Paste product notes first.');return;}
   const hits=ClaimReview.check($('subject').value+'\n'+$('body').value,productNote);
   $('findings').innerHTML=hits.map(hit=>{
     const found=hit.status==='match';
     return '<article><b>'+(found?t('资料中有相同表述，请核对适用条件','Matching text. Check the terms.'):t('未找到相同表述，请人工复核','No exact support. Review manually.'))+'</b><p>'+e(hit.sentence)+'</p>'+
       (hit.evidence?'<p class="sub">'+(found?t('资料原文','Source'):t('相关原文，仍需确认','Related text, not verified'))+' · '+e(hit.evidence)+'</p>':'')+'</article>';
   }).join('')||'<p>'+t('规则未标出风险。仍需人工核对产品能力。','No terms flagged by the rules. Check product capabilities manually.')+'</p>';
 }
 function download(){
   const blob=new Blob(['\ufeff'+template+'\r\n'],{type:'text/csv;charset=utf-8;'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='campaigns-template.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 async function fileImport(f){
   if(!f)return;
   if(f.size>2000000||!/\.(csv|tsv|txt)$/i.test(f.name)){fail(t('请选择 2 MB 内的 CSV、TSV 或 TXT 文件。','Choose a CSV, TSV or TXT file up to 2 MB.'));return;}
   try{const text=await f.text();if(!$('csv'))return;$('csv').value=ads.text=text;analyse(text);}
   catch{fail(t('无法读取文件，请改用粘贴。','Could not read the file. Paste the data instead.'));}
 }
 function handoff(type){
    editLead(true);
    const f=$('create');f.elements.source.value=type==='ads'?'4':'5';
    if(type==='ads'){
      const channel=ads.grouped[ads.page*8+Number($('ad-source').value)].channel;
      f.dataset.origin=channel;f.querySelector('small').textContent=t('广告渠道','Ad channel')+' · '+channel;
    }else{
      f.elements.name.value=research.name;
      f.dataset.origin=research.url;
      f.elements.note.value=(t('公开来源，需求待确认','Public source, needs unconfirmed')+' · '+research.brief.quote).slice(0,2000);
      f.dataset.letter=research.draft;f.dataset.company=research.name;
    }
 }
 document.addEventListener('click',async ev=>{
   const key=ev.target.closest('button[data-market]')?.dataset.market;
   if(!key)return;
   switch(key){
     case 'sample':analyse(demo,true);break;
     case 'analyse':analyse($('csv').value);break;
     case 'replace':ads.grouped=null;render('ads');break;
     case 'clear':ads={...ads,text:'',sample:false,grouped:null,page:0};render('ads');break;
     case 'next':case 'prev':ads.page+=key==='next'?1:-1;render('ads');break;
     case 'template':download();break;
     case 'ad-lead':handoff('ads');break;
     case 'example-0':case 'example-1':{
       const [name,url,text]=examples()[Number(key.at(-1))];research={...blank(),name,url,text,mode:'competitor',sample:true};prepare();break;
     }
     case 'r-clear':case 'more-sources':research=blank();render('research');break;
     case 'r-lead':handoff('research');break;
     case 'run-check':verify();break;
     case 'copy-letter':
       try{await navigator.clipboard.writeText(research.draft);toast(t('已复制，未发送。','Copied. Nothing sent.'));}
       catch{$('r-draft').select();toast(t('请手动复制所选文字。','Copy the selected text manually.'));}break;
   }
 });
 document.addEventListener('input',ev=>{
    const el=ev.target;
    if(el.id==='csv'){ads.text=el.value;$('ad-error').hidden=true;}
    if(el.id==='r-draft')research.draft=el.value;
    if(el.form?.id==='research-form'){
      research[el.name]=el.value;
      if(research.brief){
        research.brief=null;
        document.querySelector('.brief').innerHTML='<h2>'+t('资料已更改','Source changed')+'</h2><p>'+t('请重新整理调研要点。','Prepare the brief again to refresh the results.')+'</p>';
      }
    }
 });
 document.addEventListener('submit',ev=>{
    if(ev.target.id!=='research-form')return;
    ev.preventDefault();
    const d=Object.fromEntries(new FormData(ev.target));
    for(const k of Object.keys(d))d[k]=d[k].trim();
    if(!d.name||!d.text||!sourceLink(d.url))return toast(t('请填写名称、有效的网页地址与资料摘录。','Enter a name, a valid web address and an excerpt.'));
    research={...blank(),...d};prepare();
 });
 document.addEventListener('change',ev=>{
   const el=ev.target;
   if(el.id==='currency'){ads.currency=el.value;render('ads');}
   if(el.id==='csv-file')fileImport(el.files[0]);
   if(el.id==='compare-by'){ads.metric=el.value;render('ads');}
   if(el.id==='kind')research.mode=el.value;
   if(el.id==='ad-source')el.parentElement.firstChild.textContent=el.selectedOptions[0].textContent+' ';
 });
 for(const event of ['dragover','drop'])document.addEventListener(event,ev=>{
   if(!ev.target.closest('#drop'))return;
   ev.preventDefault();if(event==='drop')fileImport(ev.dataTransfer.files[0]);
 });
 return {render,check,sampleRows:()=>AdMetrics.parse(demo)};
})();
