(function(root){
  const empty=()=>({budget:'',objection:'',contact:'',timing:'',due:''});
  function extract(note,now=new Date()){
    const out=empty(); if(typeof note!=='string')return out;
    const patterns={
      budget:/(?:[^\n。！？.!?]{0,32}(?:预算|預算|budget|预算上限|預算上限|每月.{0,8}(?:港元|元|HKD|USD|RMB)|HKD\s*[\d,.]+|USD\s*[\d,.]+|\$\s*[\d,.]+|¥\s*[\d,.]+)[^\n。！？.!?]{0,48})/i,
      objection:/(?:[^\n。！？.!?]{0,35}(?:太贵|太貴|太贵了|too expensive|too costly|价格|價錢|price|pricing|成本|cost|担心|擔心|concern(?:ed)? about|setup fees?|一次性费用|一次性費用|初装费|初裝費|异议|異議|权限|權限|隐私|私隱|privacy|security|implementation|实施|實施)[^\n。！？.!?]{0,55})/i,
      contact:/(?:[^\n。！？.!?]{0,24}(?:仅邮件|只发邮件|只用邮件|只通过邮件|只透過郵件|不要打电话|只发电邮|只發電郵|仅限邮件|email me only|no calls|別打電話|不要打電話|勿打电话|勿打電話|email only|by email only|no phone calls|do not call|stop contacting|do not contact|unsubscribe|退订|退訂|停止联系|停止聯絡)[^\n。！？.!?]{0,32})/i,
      timing:/(?:[^\n。！？.!?]{0,30}(?:下周|下週|下星期|明天|后天|後天|本周|本週|next\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|week)|tomorrow|this\s+week|by\s+\w{3,9}\s+\d{1,2})[^\n。！？.!?]{0,45})/i
    };
    for(const k of Object.keys(patterns)){const m=note.match(patterns[k]);if(m)out[k]=m[0].trim();}
    const date=note.match(/\b(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})日?\b/);
    if(date){out.timing ||= date[0];const d=new Date(+date[1],+date[2]-1,+date[3]);if(d.getFullYear()==+date[1]&&d.getMonth()==+date[2]-1&&d.getDate()==+date[3]&&d>=new Date(now.getFullYear(),now.getMonth(),now.getDate()))out.due=[date[1],String(+date[2]).padStart(2,'0'),String(+date[3]).padStart(2,'0')].join('-');}
    if(!date && /明天|后天|後天|tomorrow/i.test(out.timing)){
      const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+(/后天|後天/.test(out.timing)?2:1));
      out.due=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    }
    if(!date && !out.due && /下周|下週|下星期|next\s+/i.test(out.timing)){
      const m=out.timing.match(/(?:下周|下週|下星期)\s*(一|二|三|四|五|六|日|天|[1-7]|星期[一二三四五六日天])|next\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i);
      if(m){let target=m[2]?({monday:1,tuesday:2,wednesday:3,thursday:4,friday:5,saturday:6,sunday:0}[m[2].toLowerCase()]):({'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'日':0,'天':0,'1':1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':0}[m[1].replace('星期','')]);const add=7-((now.getDay()+6)%7)+((target+6)%7);const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+add);out.due=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
    }
    return out;
  }
  root.SalesFacts={extract,paused(note){return /(?:不要再联系|停止联系|不再联系|停止聯絡|唔好再聯絡|stop contacting|do not contact|unsubscribe)/i.test(String(note||''));}};
})(globalThis);
