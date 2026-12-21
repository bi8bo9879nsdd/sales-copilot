(() => {
  const fields = ['spend','impressions','clicks','leads','qualified','installs','orders','revenue'];
  const aliases = {
    channel:['channel','渠道','广告渠道','平台','媒体','廣告渠道','來源','渠道名稱','channel name','来源','campaign','campaign name','渠道名称'],
    spend:['spend','cost','amount spent','广告消耗','消耗','花费','费用','广告费','支出','金额','廣告消耗','花費','費用','廣告費','金額'],
    impressions:['impressions','impression','曝光','曝光量','展示','展示量'],
    clicks:['clicks','click','点击','点击量','點擊','點擊量'],
    leads:['leads','lead','线索','留资','表单','询盘','潜在客户','線索','留資','表單'],
    qualified:['qualified leads','qualified','有效线索','合格线索','有效線索'],
    installs:['installs','install','安装','安装量'],
    orders:['orders','conversions','purchases','订单','成交','转化','转化量','购买','訂單','轉化','購買'],
    revenue:['revenue','sales','收入','营收','销售额','归因收入','歸因收入','營收','銷售額']
  };
  const normal=s=>String(s).replace(/^\uFEFF/,'').trim().toLowerCase().replace(/[\s_\-()（）/]+/g,'');
  const lookup=Object.create(null);
  for(const [key,names] of Object.entries(aliases)) for(const n of [key,...names]) lookup[normal(n)]=key;
  function fail(message,zh){const e=new Error(message);e.zh=zh;throw e;}
  function parse(text){
    if(typeof text!=='string') fail('CSV input must be text.','请提供 CSV 文本。');
    text=text.replace(/^\uFEFF/,'');
    const first=text.split(/\r?\n/,1)[0]||'';
    const sep=['\t',',',';'].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
      else if(c==='"'){if(cell.trim())fail('Unexpected quote.','CSV 引号格式无效。');quoted=true;}
      else if(c===sep){row.push(cell);cell='';}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);cell='';if(row.some(x=>x.trim()))rows.push(row);row=[];}
      else cell+=c;
    }
    if(quoted)fail('Unclosed quoted field.','CSV 有未闭合的引号。');
    row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
    if(rows.length<2)fail('CSV needs a header and at least one data row.','请提供标题行和至少一行数据。');
    const header=rows[0].map(normal), mapped=header.map(h=>lookup[h]||null);
    for(const key of ['channel','spend','impressions','clicks']) if(!mapped.includes(key))fail('Missing required column: '+key+'.','缺少必需列：'+key+'。');
    const seen=new Set();for(const key of mapped.filter(Boolean)){if(seen.has(key))fail('Duplicate column: '+key+'.','列重复：'+key+'。');seen.add(key);}
    return rows.slice(1).map((r,i)=>{
      if(r.length!==header.length)fail('Row '+(i+2)+' has '+r.length+' cells; expected '+header.length+'.','第'+(i+2)+'行列数与标题不一致。');
      const out={channel:r[mapped.indexOf('channel')].trim()};if(!out.channel)fail('Row '+(i+2)+' has an empty channel.','第'+(i+2)+'行渠道为空。');
      for(const k of fields){const ix=mapped.indexOf(k);if(ix<0){out[k]=null;continue;}const raw=r[ix].trim().replace(/[\r\n]/g,'');if(!raw){if(['spend','impressions','clicks'].includes(k))fail('Row '+(i+2)+' has an empty '+k+'.','第'+(i+2)+'行'+k+'为空。');out[k]=null;continue;}
        const money=k==='spend'||k==='revenue';
        const cleaned=money?raw.replace(/^(?:HK\$|HKD|US\$|USD|RMB|CNY|[$£€¥￥])\s*/i,''):raw;
        const n=/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(cleaned)?Number(cleaned.replaceAll(',','')):NaN;if(!Number.isFinite(n)||n>Number.MAX_SAFE_INTEGER||n<0||((k==='impressions'||k==='clicks'||k==='leads'||k==='qualified'||k==='installs'||k==='orders')&&!Number.isInteger(n)))fail('Invalid '+k+' at row '+(i+2)+'.','第'+(i+2)+'行'+k+'数值无效。');out[k]=n;}
      if(out.qualified!==null&&out.leads!==null&&out.qualified>out.leads)fail('Qualified leads exceed leads at row '+(i+2)+'.','第'+(i+2)+'行有效线索数超过线索总数。');return out;
    });
  }
  function sumGroup(rows,channel){const out={channel};for(const k of fields){const vals=rows.map(r=>r[k]);out[k]=vals.some(v=>v===null||v===undefined)?null:vals.reduce((a,b)=>a+b,0);}return out;}
  function group(rows){const m=new Map();for(const r of rows){if(!m.has(r.channel))m.set(r.channel,[]);m.get(r.channel).push(r);}return [...m].map(([c,rs])=>sumGroup(rs,c));}
  function total(rows){return sumGroup(rows,'Total');}
  function ratio(a,b,m=1){return a==null||b==null||b===0?null:a/b*m;}
  function metrics(r){return {cpm:ratio(r.spend,r.impressions,1000),ctr:ratio(r.clicks,r.impressions),cpc:ratio(r.spend,r.clicks),cvr:ratio(r.orders,r.clicks),cpa:ratio(r.spend,r.orders),cpi:ratio(r.spend,r.installs),cpl:ratio(r.spend,r.leads),qcpl:ratio(r.spend,r.qualified),roas:ratio(r.revenue,r.spend)};}
  function cheapest(rows,key){
    const eligible=rows.filter(r=>r[key]!=null&&Number.isFinite(r[key]));
    if(!eligible.length)return null;
    const low=Math.min(...eligible.map(r=>r[key]));
    const winners=eligible.filter(r=>Math.abs(r[key]-low)<=Math.max(1,Math.abs(low))*1e-12);
    return winners.length===1?winners[0].channel:null;
  }
  function compare(rows){
    const byChannel=group(rows).map(r=>({...r,...metrics(r)}));
    const orders=total(rows).orders;
    const costs=byChannel.map(r=>r.cpa).filter(v=>v!=null&&v>0);
    const orderRatio=costs.length<2?null:Math.max(...costs)/Math.min(...costs);
    return {byChannel,cheapestClick:cheapest(byChannel,'cpc'),cheapestOrder:cheapest(byChannel,'cpa'),cheapestLead:cheapest(byChannel,'cpl'),orderRatio,orderCount:orders};
  }
  globalThis.AdMetrics={parse,group,total,metrics,compare};
})();
