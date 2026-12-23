'use strict';
// One record per team. The commercial claims and the interview hypotheses stay separate.
const Founders=(()=>{
  const checked='2026-12-24';
  const teams=[
    {
      id:'formx',city:'hk',brand:'FormX',person:'Ben Cheng',category:['AI 单据识别','Document AI'],
      role:['Oursky 创办人，往来香港与台北','Oursky founder, based in Hong Kong and Taipei'],
      product:['把发票、收据上的字段提取出来，交给企业现有的财务或 ERP 系统。GitHub 公开的是接入工具。','Extracts invoice and receipt data for finance or ERP systems. The public repository is an integration SDK.'],
      price:['按量版试用 100 页后每页 $0.30 起。Starter 每个提取器每月 $299，含 3,000 页。','After a 100-page trial, usage starts at $0.30 per page. Starter is $299 per extractor per month for 3,000 pages.'],
      insight:['客户买的是少录几行字，还是月底能早点对完账？如果每张单据都得重查，光报识别率很难说服财务主管。','Is the buyer paying for fewer keystrokes or a faster close? Accuracy alone is a weak pitch if finance still checks every field.'],
      test:['拿一张模拟发票，把币种和金额分别识别错一次。让财务同事说说哪种错误会让整批单子退回人工复核。','Change the currency, then the amount on a mock invoice. Ask a bookkeeper which error would send a whole batch back for review.'],
      question:['客户试完前 100 页，通常拿什么结果去说服老板付费？','After the first 100 pages, what result helps a finance team get approval to pay?'],
      opener:['Ben 你好，我看了 FormX 的 100 页试用。假如我是财务，可能更在意还有多少张发票要重新打开核对。试用结束时，客户最常拿哪个数字去跟老板申请预算？','Hi Ben, I noticed the 100-page FormX trial. If I were processing invoices, I’d count how many I still had to reopen. What number do your customers actually take to their manager to get budget approval?'],
      sources:[
        ['GitHub','GitHub','https://github.com/oursky/formx-sdk'],
        ['创办人','Founder','https://www.yourator.co/companies/Oursky'],
        ['个人网站','Bio','https://bencheng.net/about/'],
        ['价格表','Pricing','https://www.formx.ai/pricing/']
      ]
    },
    {
      id:'petoi',city:'sz',brand:'Petoi',person:['李荣仲','Rongzhong Li'],category:['教育机器人','Robotics kits'],
      role:['Petoi 创始人，在美国创办，2019 年在深圳设公司','Petoi founder, started in the US and set up a Shenzhen company in 2019'],
      product:['从开源四足机器人框架 OpenCat 做到可以组装、编程的机器人套件。买家既有个人，也有学校。','Turned OpenCat, an open-source quadruped framework, into programmable robotics kits for individuals and schools.'],
      price:['Bittle X V2 官网 $238.99 起。学校可申请批量报价，也可以用采购单下单。','Bittle X V2 starts at $238.99. Schools can request volume pricing and use purchase orders.'],
      insight:['个人看完演示就可能买一台。老师想买一班的量，还得考虑备课、设备损耗和谁来批预算。同一件产品要卖两次。','A demo may sell one kit. A class set also needs lesson plans, a repair plan and a budget owner. The teacher and the buyer may be different people.'],
      test:['把「学生试玩」和「一班 20 人上课」分别列一张采购清单，看看老师还缺什么才能开课。','Compare a single kit with a plan for 20 students. What else would a teacher need to run the first class?'],
      question:['老师自己买了一台之后，最难过哪一关，学校才肯再买一整班的量？','What usually stands between a teacher buying one robot and a school ordering a class set?'],
      opener:['李老师好，我看 Petoi 既卖单台，也接学校的采购单。挺好奇第一位老师买回去以后，是靠一节好课、学生作品，还是别的东西，说服学校再买一批的？','Hi Rongzhong, I noticed Petoi accepts school purchase orders as well as individual orders. When a teacher starts with one robot, what usually convinces the school to buy a class set: a lesson, student projects, or something else?'],
      sources:[
        ['GitHub','GitHub','https://github.com/PetoiCamp/OpenCatEsp32-Quadruped-Robot'],
        ['团队与学校采购','Team & schools','https://www.petoi.com/pages/about'],
        ['深圳公司','Shenzhen office','https://www.shenzhenmakerfaire.com/2026/11/16/startup-spotlight-petoi/'],
        ['产品报价','Kit prices','https://www.petoi.com/pages/bittle-smart-robot-dog-model-overview']
      ]
    },
    {
      id:'aitable',city:'hk',brand:'AITable',person:['陈霈霖','Kelly Chan'],category:['协作软件出海','Global SaaS'],
      role:['维格与 AITable 创始人，个人履历列香港和旧金山','Vika and AITable founder, lists Hong Kong and San Francisco'],
      product:['维格把协作表格做成海外 AI 产品 AITable。团队可以用表格搭业务流程，开源底座是 APITable。','AITable is Vika’s international AI product. Teams build workflows on shared tables, with APITable as the open-source foundation.'],
      price:['帮助中心列出 Plus 年付折合每月 $39，不限协作席位。付费单位是套餐，不是新增员工人数。','The billing guide lists Plus at $39 a month billed annually, with unlimited seats. The plan, not the headcount, sets the price.'],
      insight:['一间公司 18 人，实际只有 6 人更新客户资料。按人头卖，先要问谁登录；不限人数后，销售得找出客户真正用到了什么上限。','In an 18-person team, only six might update records. Seat pricing starts with who needs access. Unlimited seats shift the conversation to actual usage limits.'],
      test:['用同一支模拟销售团队，分别估算每月订单记录数、附件大小和自动化次数，找出先碰到上限的项目。','Estimate records, attachment storage and automations for the same sample team. Which limit matters first?'],
      question:['海外团队邀请更多同事进来不用加钱，那通常是哪件事让他们决定升级？','If inviting colleagues costs nothing extra, what usually prompts an international team to upgrade?'],
      opener:['Kelly 你好，看到 AITable 的 Plus 套餐不限人数，我有点好奇。假如一个团队从 6 个人用到 18 个人，价格也没变，那海外客户第一次主动要求升级，通常是碰到了什么问题？','Hi Kelly, I noticed the Plus plan lets a team grow from six users to eighteen at the same price. If adding colleagues doesn’t cost extra, what usually prompts an international team to ask for an upgrade?'],
      sources:[
        ['GitHub','GitHub','https://github.com/apitable/apitable'],
        ['创始人自述','Founder bio','https://kellychan.im/resume/zh-cn/'],
        ['计费说明','Billing guide','https://help.aitable.ai/docs/guide/billing/'],
        ['套餐对照','Plans','https://aitable.ai/pricing/']
      ]
    },
    {
      id:'m5stack',city:'sz',brand:'M5Stack',person:'Jimmy Lai',category:['开源硬件出海','Hardware exports'],
      role:['M5Stack 创始人，2017 年在深圳创办','Founded M5Stack in Shenzhen in 2017'],
      product:['StackChan 最早由 Shinya Ishikawa 发起。M5Stack 把社区作品做成开箱能玩的桌面机器人，并在 Kickstarter 推向海外。','Shinya Ishikawa started StackChan. M5Stack turned the community project into a ready-to-use desktop robot and launched it on Kickstarter.'],
      price:['商店标价为单机 $99，带遥控器的套装 $125。两款相差 $26，不能直接当成利润。','The store lists the robot at $99 and the remote-control kit at $125. The $26 difference is not a profit figure.'],
      insight:['一段有趣的视频能吸引人停下来，但为什么有人愿意再花 $26？对礼物买家来说，开箱就能演示，可能比可编程更重要。','A playful clip can earn attention. Does a gift buyer spend another $26 because a remote makes the first demo easier?'],
      test:['给送礼的人和开发者各看一遍两种套餐，先让他们选，再问他们认为多出来的 $26 买到了什么。','Show both versions to a gift buyer and a developer. Ask each to choose before explaining what the extra $26 buys.'],
      question:['买遥控器套装和买单机的人，一开始想拿它做的事一样吗？','Do people buying the remote kit have a different first use in mind from those buying the robot alone?'],
      opener:['Jimmy 你好，我翻了 StackChan 从社区项目到成品的介绍。看到单机和遥控套装差 $26，我第一反应是送人会选套装，自己折腾反而买单机。你们见到的买家也是这样吗？','Hi Jimmy, I saw the $26 gap between the StackChan robot and the remote kit. I’d probably buy the kit as a gift but the robot alone for my own experiments. Is that how buyers describe their choice?'],
      sources:[
        ['GitHub','GitHub','https://github.com/m5stack/StackChan'],
        ['创始人','Founder','https://shop.m5stack.com/pages/about-us'],
        ['原作与众筹','Origins & launch','https://shop.m5stack.com/pages/m5stack'],
        ['两款售价','Store prices','https://shop.m5stack.com/collections/hobby/ROBOT']
      ]
    },
    {
      id:'xiaozhi',city:'sz',brand:['小智 AI','XiaoZhi AI'],person:['黄冠','Huang Guan'],category:['语音模组','Voice modules'],
      role:['深圳十方融海创始人、董事长，小智开发者','Founder and chairman of Shenzhen’s Tenclass, XiaoZhi developer'],
      product:['用 ESP32 开源固件让设备接入语音对话。玩具厂可以先试做样机，再评估如何接进现有产线。','The open ESP32 firmware adds voice interaction to devices. Toy makers can prototype first and assess production integration later.'],
      price:['固件仓库明确可免费商用。行业协会介绍了硬件模组，媒体采访另提到按设备收费的商业方案；具体服务范围和现价未公开核实。','The firmware permits free commercial use. Industry coverage describes hardware modules, and an interview mentions per-device commercial terms. Scope and current rates remain unverified.'],
      insight:['把第一台样机做出来和稳定交付一万台是两件事。厂商愿意买哪一步的省心，才决定了团队能持续卖什么。','Building one prototype and reliably shipping 10,000 units are different jobs. Which part will a factory pay someone else to handle?'],
      test:['为一家准备出口的玩具厂列出模组、语言适配、云服务和售后四项，分别标明一次性还是持续费用，未知项留空。','List modules, localisation, cloud services and support for a toy exporter. Separate upfront and ongoing costs, leaving unknowns blank.'],
      question:['工厂用免费代码跑通样机之后，量产前第一笔钱通常愿意花在哪？','Once a factory has a working prototype on free firmware, what does it usually pay for first?'],
      opener:['黄老师好，我看到小智固件可以免费商用，也看到了你们给工厂做的模组方案。假如一家玩具厂已经做出第一台会说话的样机，准备出海时，最常回来请你们解决的是什么？','Hi, I saw that XiaoZhi’s firmware is free for commercial use and that you also offer modules. Once a toy maker has a talking prototype, what do they come back for when preparing to ship abroad?'],
      sources:[
        ['GitHub','GitHub','https://github.com/78/xiaozhi-esp32'],
        ['创始人','Founder','https://www.tenclass.com/new_pages/det_news_459.html'],
        ['模组出海','Modules','https://szaicx.com/gjsy/27543.html'],
        ['商业方案采访','Interview','https://www.eefocus.com/article/1867624.html']
      ]
    }
  ];
  const prefix='sales-copilot.founders.v1.';
  const edits=new Map();
  let filter='all', canSave=true, tab='brief', pages=1200;
  const area=key=>key==='hk'?t('香港','Hong Kong'):key==='sz'?t('深圳','Shenzhen'):t('其他','Other');
  const person=f=>e(v(f.person));
  const brand=f=>e(v(f.brand));
  const priceText=f=>v(f.price)||t('收费方式待核实。','Pricing not verified.');
  const customKey=prefix+'custom';
  function repository(raw){
    try{
      const url=new URL(raw);
      const parts=url.pathname.split('/').filter(Boolean);
      if(!['https:','http:'].includes(url.protocol)||url.hostname!=='github.com'||url.username||url.password||
         parts.length<2||!/^[-\w]+$/.test(parts[0])||!/^[-\w.]+$/.test(parts[1]))return '';
      const repo=parts[1].replace(/\.git$/i,'');
      return repo?'https://github.com/'+parts[0]+'/'+repo:'';
    }catch{return '';}
  }
  function customTeam(row){
    if(!/^local[0-9]+$/.test(row?.id)||!['sz','hk','other'].includes(row.city)||
      !['brand','person','product','repo','price','evidence'].every(k=>typeof row[k]==='string'))return;
    const repo=repository(row.repo);
    if(!repo||!row.brand||!row.person||!row.product)return;
    const sources=[['GitHub','GitHub',repo]];
    if(row.evidence){
      let url;
      try{url=new URL(row.evidence);}catch{return;}
      if(url.protocol!=='https:'||url.password||url.username)return;
      sources.push(['补充来源','Reference',url.href]);
    }
    return {...row,sources,custom:true,category:['自行收录','My entry'],role:['个人录入，资料待核实','Personal entry, not independently verified'],
      insight:['试用者和批准预算的人可能不是同一个人。','The person trying the product may not approve the budget.'],
      question:['第一批客户在决定付费前，要求你们证明什么？','What did your first customers need to see before paying?'],
      test:['找一条真实的使用反馈，和产品的收费方式对照。这个人有理由付钱吗？','Compare a real use case with the pricing model. Would that user have a reason to pay?'],
      opener:['你好，我在 GitHub 上看到了 '+row.brand+'。想请教一下，你们的第一批客户在决定付费前，最希望看到什么结果？','Hi, I came across '+row.brand+' on GitHub. What did your first customers need to see before deciding to pay?']};
  }
  try{
    const rows=JSON.parse(localStorage.getItem(customKey)||'[]');
    if(Array.isArray(rows))for(const row of rows.reverse()){
      const team=customTeam(row);
      if(team&&!teams.some(x=>x.id===team.id))teams.unshift(team);
    }
  }catch{canSave=false;}
  let selected=teams[0].id;
  function writeTeams(next){
    const saved=next.filter(f=>f.custom).map(({id,city,brand,person,product,repo,price,evidence})=>
      ({id,city,brand,person,product,repo,price,evidence}));
    try{localStorage.setItem(customKey,JSON.stringify(saved));}
    catch{canSave=false;toast(t('存储不可用，改动仅在本页生效。','Storage unavailable. Changes only apply in this tab.'));}
    teams.splice(0,teams.length,...next);
  }
  function editTeam(f){
    const field=(key,label,type='text',required=true)=>'<label>'+label+'<input name="'+key+'" type="'+type+'" '+(required?'required ':'')+
      'maxlength="'+(type==='url'?600:80)+'" value="'+e(f?.[key])+'"></label>';
    popup(f?t('编辑团队','Edit team'):t('收录团队','Add a team'),
      field('repo',t('GitHub 仓库地址','GitHub repository URL'),'url')+
      field('brand',t('团队或产品','Team or product'))+field('person',t('创始人','Founder'))+
      '<label>'+t('地区','Location')+'<select name="city">'+['hk','sz','other'].map(k=>
        '<option value="'+k+'" '+(k===f?.city?'selected':'')+'>'+area(k)+'</option>').join('')+'</select></label>'+
      '<label>'+t('产品解决什么问题？','What does the product solve?')+'<textarea name="product" rows="2" maxlength="800" required>'+e(f?.product)+'</textarea></label>'+
      field('price',t('收费方式（选填）','Pricing (optional)'),'text',false)+
      field('evidence',t('定价或团队来源（选填，HTTPS）','Pricing or founder source (optional, HTTPS)'),'url',false)+
      '<small>'+t('仅在本机保存公开资料，不抓取网页。','Public material only. Saved locally, no web requests.')+'</small><div class="error" id="fr-error" role="alert"></div>',
      'fr-form',t('保存','Save'));
    $('fr-form').dataset.edit=f?.id||'';
    $('fr-form').dataset.market='yes';
  }
  document.addEventListener('submit',ev=>{
    const form=ev.target;
    if(form.id!=='fr-form')return;
    ev.preventDefault();
    const row=Object.fromEntries([...new FormData(form)].map(([key,val])=>[key,val.trim()]));
    row.id=form.dataset.edit||'local'+Date.now();
    row.repo=repository(row.repo);
    const fresh=customTeam(row);
    if(!fresh){
      $('fr-error').textContent=t('检查仓库地址、必填内容和 HTTPS 来源。','Check the repository URL, required fields and HTTPS reference.');
      return;
    }
    const same=teams.find(f=>f.id!==row.id&&(repository(f.sources[0][2]).toLowerCase()===row.repo.toLowerCase()||
      [f.brand].flat().some(name=>name.toLowerCase()===row.brand.toLowerCase())));
    if(same){
      $('fr-error').textContent=t('已有记录：','Already listed: ')+v(same.brand);
      return;
    }
    writeTeams(form.dataset.edit?teams.map(f=>f.id===row.id?fresh:f):[fresh,...teams]);
    selected=row.id;filter='all';tab='brief';
    $('popup').close();refresh('.fr-detail h2');
  });
  const active=()=>teams.find(f=>f.id===selected);
  function read(f){
    if(!edits.has(f.id)){
      let row={};
      try{row=JSON.parse(localStorage.getItem(prefix+f.id))||{};}catch{canSave=false;}
      const draft=key=>typeof row[key]==='string'?row[key]:undefined;
      edits.set(f.id,{keep:row.keep===true,note:draft('note')||'',en:draft('en'),cn:draft('cn'),hk:draft('hk')});
    }
    return edits.get(f.id);
  }
  function save(f){
    try{localStorage.setItem(prefix+f.id,JSON.stringify(read(f)));}
    catch{
      canSave=false;
      if($('fr-save'))$('fr-save').textContent=storageCaption();
      toast(t('未能保存到浏览器，请下载研究笔记。','Storage unavailable. Download your notes before leaving.'));
    }
  }
  const storageCaption=()=>canSave?t('个人笔记与草稿只存在本机','Notes and drafts stay in this browser'):t('仅在本页保留','This tab only');
  const visible=()=>teams.filter(f=>filter==='all'||f.city===filter||(filter==='keep'&&read(f).keep));
  const kept=()=>teams.filter(f=>read(f).keep);
  const btn=(action,label,cls='secondary',extra='')=>'<button type="button" class="'+cls+'" data-radar="'+action+'" '+extra+'>'+label+'</button>';
  function switcher(options,current,action,label){
    return '<div class="fr-options" role="group" aria-label="'+label+'">'+options.map(([key,text])=>
      btn(action+'-'+key,text,'fr-option','aria-pressed="'+(key===current)+'"')).join('')+'</div>';
  }
  function list(rows){
    const filters=[['all',t('全部','All')],['hk',area('hk')],['sz',area('sz')],['keep',t('想聊','Saved')+' '+kept().length]];
    const slots=rows.map(f=>btn('open-'+f.id,
      '<span><strong>'+brand(f)+'</strong><span>'+person(f)+'</span></span><span class="fr-meta">'+area(f.city)+'<span>'+v(f.category)+'</span></span>'+ic('next'),
      'fr-row','aria-pressed="'+(selected===f.id)+'"')).join('');
    const picker=rows.length?'<select id="fr-select" aria-label="'+t('选择创业者','Select a founder')+'">'+rows.map(f=>
      '<option value="'+f.id+'" '+(f.id===selected?'selected':'')+'>'+brand(f)+' · '+person(f)+'</option>').join('')+'</select>':'';
    return '<section class="fr-list"><div class="m-top"><h2>'+t('团队','Teams')+' ('+rows.length+')</h2>'+
      btn('add',ic('plus')+t('收录团队','Add team'),'secondary fr-keep')+'</div>'+
      switcher(filters,filter,'filter',t('按地区或收藏筛选','Filter by location or shortlist'))+
      '<div class="fr-rows">'+slots+'</div>'+picker+'</section>';
  }
  function comparison(){
    // Both plans use one extractor; recurring cost excludes the one-time trial.
    const pay=pages*30,starter=29900+Math.max(0,pages-3000)*10;
    const cost=cents=>'$'+(cents/100).toFixed(2);
    return '<div class="m-top"><label for="fr-pages">'+t('每月处理','Monthly volume')+' <b>'+pages.toLocaleString('en-US')+'</b> '+t('页','pages')+
      '</label><span>'+t('按量','Usage')+' <b>'+cost(pay)+'</b> · Starter <b>'+cost(starter)+'</b></span></div>';
  }
  function volume(){
    return '<details class="fr-volume"><summary>'+t('试算：每月多少页值得换套餐？','Compare plans by monthly volume')+'</summary>'+
      '<div id="fr-result" aria-live="polite">'+comparison()+'</div><input type="range" id="fr-pages" min="0" max="5000" step="1" value="'+pages+'">'+
      '<p class="sub">'+t('按单个提取器和每页 $0.30 估算，从第 997 页起 Starter 较便宜。超过 3,000 页后，Starter 每页另收 $0.10。不计试用额度及功能差异。','At $0.30 per page, Starter costs less from 997 pages for one extractor. Extra pages beyond 3,000 cost $0.10 on Starter. Excludes trial credit and feature differences.')+'</p></details>';
  }
  const integration='https://github.com/m5stack/StackChan/blob/main/server/README.MD';
  const related=f=>f.id==='m5stack'?'xiaozhi':f.id==='xiaozhi'?'m5stack':null;
  function connection(f){
    const other=teams.find(x=>x.id===related(f));
    if(!other)return '';
    return '<div class="fr-related"><div><a class="source-link" href="'+integration+'" target="_blank" rel="noopener noreferrer">'+
      t('StackChan 的接入文档','StackChan integration notes')+' ↗</a> '+
      t('记录了小智的设备解绑与智能体重置接口，未披露交易条款。','describe XiaoZhi device unpairing and agent resets, not commercial terms.')+
      '</div>'+btn('related',t('查看 ','See ')+brand(other)+ic('arrow'),'plain')+'</div>';
  }
  function brief(f){
    const links=f.sources.map(([cn,en,url])=>'<a class="source-link" href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+t(cn,en)+' ↗</a>').join('');
    return '<p>'+e(v(f.product))+'</p><div class="fr-sources">'+links+
      (f.custom?btn('edit',t('修改','Edit'),'plain')+btn('remove',t('删除','Delete'),'plain'):'<span class="sub">'+t('核对于 ','Checked ')+checked+'</span>')+'</div>'+
      '<div class="fr-block"><h3>'+t('怎么收费','Pricing')+'</h3><p>'+e(priceText(f))+'</p></div>'+
      (f.id==='formx'?volume():'')+
      '<div class="fr-block"><h3>'+t('值得聊的猜想','Hypothesis')+'</h3><p>'+v(f.insight)+'</p></div>'+
      '<div class="fr-question"><b>'+t('想问的一句','First question')+'</b><p>'+v(f.question)+'</p></div>'+connection(f);
  }
  function prepare(f){
    const data=read(f);
    return '<div class="fr-block"><h3>'+t('先做个小验证','A quick test')+'</h3><p>'+v(f.test)+'</p></div>'+
      '<label class="m-label">'+t('我的判断','My take')+'<textarea id="fr-note" maxlength="3000" rows="3" placeholder="'+t('我看到了什么？什么证据会让我改主意？','What did I see? What would change my mind?')+'">'+e(data.note)+'</textarea></label>'+
      '<label class="m-label">'+t('开场白草稿','Opening message')+'<textarea id="fr-draft" maxlength="3000" rows="4">'+e(data[locale]??v(f.opener))+'</textarea></label>'+
      '<div class="m-tools">'+btn('copy',ic('copy')+t('复制草稿','Copy draft'))+'<span class="sub" id="fr-save">'+storageCaption()+'</span></div>';
  }
  function panel(){
    const rows=visible();
    if(!rows.length)return list(rows)+'<section class="fr-empty"><h2>'+t('还没有想聊的团队','Your shortlist is empty')+'</h2>'+
      btn('filter-all',t('查看全部','View all'))+'</section>';
    if(!rows.some(f=>f.id===selected))selected=rows[0].id;
    const f=active(),saved=read(f).keep;
    return list(rows)+'<section class="fr-detail"><div class="m-top"><h2 tabindex="-1">'+brand(f)+' <span>'+person(f)+'</span></h2>'+
      btn('save',saved?t('已加入想聊','Saved'):ic('plus')+t('想聊','Save'),'secondary fr-keep','aria-pressed="'+saved+'"')+'</div>'+
      '<p class="sub">'+v(f.role)+'</p>'+
      '<div class="m-top fr-actions">'+switcher([['brief',t('商业模式','Business model')],['prep',t('访谈准备','Interview prep')]],tab,'tab',t('研究视图','Research view'))+
      btn('export',t('下载笔记','Download notes'),'plain')+'</div>'+
      (tab==='prep'?prepare(f):brief(f))+'</section>';
  }
  function download(f){
    const data=read(f);
    const lines=[v(f.brand)+' · '+v(f.person),v(f.role),f.custom?area(f.city):t('资料核对日期','Sources checked')+': '+checked,'',v(f.product),priceText(f),
      ...f.sources.map(([cn,en,url])=>t(cn,en)+': '+url),'',t('待验证','To check'),v(f.insight),v(f.test),v(f.question),
      '',t('我的判断','My take'),data.note,'',t('开场白草稿（未发送）','Opening draft (not sent)'),data[locale]??v(f.opener)];
    if(related(f))lines.push('',t('技术接入记录（非付款证据）','Technical integration, not proof of payment'),integration);
    const a=document.createElement('a');
    a.download=f.id+'-brief.txt';
    a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function refresh(focus){
    Market.render('founders');
    const el=$('work').querySelector(focus);
    if(el)el.focus({preventScroll:true});
  }
  document.addEventListener('click',async ev=>{
    const button=ev.target.closest('[data-radar]');
    if(!button)return;
    const [cmd,key]=button.dataset.radar.split('-'),f=active();
    switch(cmd){
      case 'add':editTeam();return;
      case 'edit':if(f.custom)editTeam(f);return;
      case 'remove':
        if(!f.custom||!confirm(t('删除该团队及本机笔记和草稿？','Delete this team and its local notes and drafts?')))return;
        writeTeams(teams.filter(x=>x.id!==f.id));
        edits.delete(f.id);
        try{localStorage.removeItem(prefix+f.id);}catch{canSave=false;}
        filter='all';selected=teams[0].id;break;
      case 'filter':filter=key;break;
      case 'related':
        selected=related(f);
        if(!visible().some(x=>x.id===selected))filter='all';
        refresh('.fr-detail h2');
        document.querySelector('.fr-detail').scrollIntoView({block:'nearest'});
        return;
      case 'open':selected=key;break;
      case 'tab':tab=key;break;
      case 'save':read(f).keep=!read(f).keep;save(f);break;
      case 'export':download(f);return;
      case 'copy':{
        const field=$('fr-draft');
        if(!field.value.trim()){field.focus();return;}
        try{await navigator.clipboard.writeText(field.value);toast(t('已复制，未发送。','Copied. Nothing sent.'));}
        catch{field.select();toast(t('请手动复制所选文字。','Copy the selected text manually.'));}
        return;
      }
      default:return;
    }
    refresh('[data-radar="'+button.dataset.radar+'"]');
  });
  document.addEventListener('change',ev=>{
    if(ev.target.id!=='fr-select')return;
    selected=ev.target.value;refresh('#fr-select');
  });
  document.addEventListener('input',ev=>{
    const el=ev.target;
    if(el.id==='fr-pages'){
      pages=Number(el.value);
      $('fr-result').innerHTML=comparison();
    }
    if(el.id==='fr-note'||el.id==='fr-draft'){
      const f=active();
      read(f)[el.id==='fr-note'?'note':locale]=el.value;
      save(f);
    }
  });
  return {panel};
})();
