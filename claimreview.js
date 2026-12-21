'use strict';
// Exact quotations are still subject to human review. Similar wording is context only.
(() => {
  const split = text => String(text || '').split(/(?<=[.!?])\s+|(?<=[。！？])\s*|\n+/u).map(s=>s.trim()).filter(Boolean);
  const normalize = s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').replace(/[.。!！]+$/,'').trim();
  const tokens = s=>normalize(s).match(/[a-z]+|\d+(?:[,.]\d+)*%?|\p{Script=Han}/gu)||[];
  const promises = /\b(?:guarantee\w*|promise\w*|free|unlimited|always|never|fully support\w*|supports?|deliver\w*|launch\w*|go live|reduc\w+|save\w*|cut\w*|increase\w*|decrease\w*|improve\w*)\b|保证|保證|承诺|承諾|免費|免费|不限|無限|无限|支持|支援|上线|上線|交付|降低|减少|減少|提升|提高|节省|節省|永久/i;
  const figures = /\d+(?:[.,]\d+)*\s*(?:%|％|days?|weeks?|years?|months?|hours?|hkd|usd|cny|rmb|天|周|週|小时|小時|港元|元)|(?:HKD|USD|CNY|RMB|港元|人民币|人民幣|\$)\s*\d|\bwithin\s+\d/i;
  function needsReview(s) {
    if(!promises.test(s)&&!figures.test(s))return false;
    if(/[?？]\s*$/.test(s)&&!/\bwe (?:guarantee|promise)\b|我们保证|我們保證/i.test(s))return false;
    const clauses=s.split(/,(?!\d)|[，;；]|\b(?:and|but|though|however)\b/i);
    return clauses.some(part=>{
      if(/\b(?:we (?:guarantee|promise)|guaranteed (?:to|within))\b|我们保证|我們保證|承诺|承諾/i.test(part))return true;
      if(/\b(?:will check|need to check|subject to|depends on|not guaranteed|no guarantee|before confirming|to be confirmed|for review)\b|待核实|需核实|待確認|需確認/i.test(part))return false;
      if(promises.test(part))return true;
      return figures.test(part)&&!/\b(?:you mentioned|your budget|you asked|customer said)\b|客户预算|客户提到|客戶預算/i.test(part);
    });
  }
  function check(email,docs){
    const source=split(docs).map(s=>({s,norm:normalize(s),words:new Set(tokens(s))}));
    return split(email).filter(needsReview).map(sentence=>{
      const norm=normalize(sentence),words=tokens(sentence),unique=new Set(words);
      const exact=source.find(line=>line.norm===norm);
      let evidence=exact?.s||'',best=.4;
      if(!exact)for(const line of source){
        let overlap=0;
        for(const w of unique)if(line.words.has(w))overlap++;
        const score=overlap/Math.sqrt(unique.size*line.words.size);
        if(score>best){best=score;evidence=line.s;}
      }
      return {sentence,status:exact?'match':'review',tokens:words,evidence};
    });
  }
  globalThis.ClaimReview={check};
})();
