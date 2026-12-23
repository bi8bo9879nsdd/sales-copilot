'use strict';
// A hypothetical price sheet, not the vendor's commercial terms. Never saved as a lead.
const Deal = (() => {
  const team = 18, budget = 3000, rate = 250;
  const money = amount => 'HK$' + amount.toLocaleString('en-US');
  function assess(seats, history) {
    if (!Number.isInteger(seats) || seats < 1 || seats > team) throw new RangeError('Invalid login count');
    const monthly = seats * rate;
    const gap = budget - monthly;
    const next = gap < 0
      ? 'Ask whether a phased rollout would work. Do not assume fewer users or a discount.'
      : 'Verify user permissions and whether a shared summary is sufficient before quoting.';
    const scope = history
      ? 'Check WhatsApp history import with the product team. Confirm what must be retained.'
      : 'Confirm spreadsheet fields and setup fees with implementation.';
    const count = seats === team ? 'All 18 of us need access.' :
      seats + (seats === 1 ? ' person needs' : ' people need') + ' access. The other ' + (team-seats) +
      (seats === team - 1 ? ' person only needs' : ' only need') + ' a weekly summary.';
    const inbound = count + (history ? ' Can you bring over our WhatsApp history?' : ' What would it cost to import our Excel records?');
    const email = [
      'Hi Alex,',
      'Thanks for clarifying who needs access. ' + (seats === team ?
        'I’ve allowed for all 18 team members.' :
        'I’ve noted ' + seats + (seats === 1 ? ' login' : ' logins') + ' and a weekly summary for the rest of the team.'),
      gap < 0 ? 'The subscription alone could exceed your budget of HK$3,000 a month. Would you consider a phased rollout, or does everyone need access from day one?' :
        'Could you walk me through a recent handover where a follow-up was missed? That will help me check the access and reminder settings you need.',
      history ? 'I’ll check whether WhatsApp history can be imported and confirm any setup fees separately. Which conversations would you need to keep?' :
        'Which Excel columns would you need to bring across? Column names alone are enough. I’ll check the one-off setup cost separately.',
      'I’ve noted your request for a quote by next Wednesday. I’ll follow up by email.',
      'Best,\nSam'
    ].join('\n\n');
    const record = {
      sample: true, scenario:seats===6&&history?'Original sample reply':'What-if scenario', lead:'Alex / Operations', stage:'Discovery', channel:'Email only · No calls',
      problem:'Sales follow-ups get missed during handovers between Excel and WhatsApp.',
      request:inbound, team, logins:seats, summaryOnly:team-seats,
      monthlyBudgetHKD:budget, illustrativeSeatHKD:rate, sampleMonthlyHKD:monthly, budgetBalanceHKD:gap,
      setupFeeHKD:null, quotation:'Pending review', requestedBy:'Next Wednesday (customer request, not a commitment)',
      sales:next, product:scope, owner:'Sam', status:'Draft only · Nothing sent'
    };
    const prompt = [
      'Act as a B2B sales assistant. Draft a short English email to Alex (under 110 words).',
      'Ask one specific question about missed follow-ups or rollout. Acknowledge the fee concern and requested timing.',
      'Use only the sample facts below. The unit rate and calculated figures are internal assumptions, not prices to quote.',
      'Never promise integration, savings, a date or a discount. Do not call or send anything. Return only the draft.',
      JSON.stringify(record,null,2)
    ].join('\n');
    return {seats,history,monthly,gap,inbound,email,record,prompt};
  }

  // Review is deliberately narrow. Passing is permission to review, never permission to send.
  function review(text, deal) {
    if (!text.trim()) return ['empty'];
    const issues = [];
    const outreach = text.replace(/\b(?:won['’]t|will not|do not|don['’]t|not going to)\s+(?:call|phone|ring) you\b|(?:不会|不會|无需|無需|不再)(?:致电|致電|给您打电话|給您打電話)/gi,'');
    if (/\b(?:call you|phone you|give you a call|schedule (?:a )?call|book a call|ring you)\b|给您打电话|給您打電話|致电|致電/i.test(outreach)) issues.push('channel');
    const clauses = text.split(/(?<=[.!?。！？])\s*|[,，;；]|\b(?:but|however|though)\b/i).map(s=>s.trim()).filter(Boolean);
    const cautious = /\b(?:check whether|check if|confirm whether|confirm if|need to check|will check|subject to|depends on|not sure whether|may be able to|might be able to|cannot confirm|can't confirm|before confirming)\b|待核实|需核实|需要确认|尚未确认|未确认|能否|是否|需.{0,9}(?:确认|確認|核实|核實)|(?:无法|無法|尚未)(?:确认|確認)/i;
    const feature = /\b(?:will|can|shall|['’]ll|do|does|supports?|offers?)\s+(?:(?:automatically|all|your|our)\s+)*(?:migrate|sync|import|integrate|transfer|bring over|carry over|be there|remain|retain|keep|have|own|include)(?:\s+\w+){0,7}\b|\b(?:WhatsApp|WeChat)\s+(?:history|chats?|messages?)\s+(?:will|shall|can|['’]ll)\s+(?:carry over|be there|transfer|migrate|remain|be retained)\b|(?:全部|所有|所有的)?(?:迁移|轉移|转移|迁过来|迁过來|搬过来|搬過來)|(?:每位|所有|全部)\s*\d*\s*(?:员工|員工|用户|用戶).*?(?:各自|自己的|独立的|登入|登录|账号|帳號)|(?:聊天记录|聊天紀錄|聊天记录|历史记录|歷史記錄).*?(?:自动|自動|可以|会|將會|都).*?(?:迁|轉|搬)/i;
    const access = /(?:all\s+)?(\d+)\s+(?:staff|employees|people|team members|users)\s+(?:will|can)\s+(?:each\s+)?(?:have|get|need)\s+(?:their own|a|individual|separate)\s+(?:login|account|access)s?|(?:所有|全部)?\s*(\d+)\s*(?:名|位)?(?:员工|員工|用户|用戶|人).{0,14}?(?:登入|登录|账号|帳號)/gi;
    const wrongAccess = [...text.matchAll(access)].some(m=>Number(m[1]||m[2])!==deal.seats);
    const fullAccess = /(?:每位|全员|全員|所有|全部).{0,16}(?:账号|帳號|账户|帳戶|登录|登入)|\b(?:all staff|everyone|every \w+|each \w+|whole team)\b.{0,38}\b(?:account|log ?in|access|seat)s?\b/i;
    if (deal.seats<team && clauses.some(c=>fullAccess.test(c.replace(access,''))&&!cautious.test(c)&&!/[?？]$/.test(c))) issues.push('count');
    if (clauses.some(c=>{
      if(cautious.test(c))return false;
      const subject=c.replace(access,'');
      const migration=/\b(?:chats?|messages?|history|conversation|WhatsApp|WeChat|records?|data|sync|import|transfer|migrate|integrate|migration)\b|迁移|遷移|迁过|轉移|转移|搬过|聊天|对话|紀錄|记录|消息|訊息/i;
      const promised=/(?:对话|记录|消息|紀錄|訊息).{0,14}(?:保留|导入|匯入|同步|转移|遷移)|(?:可以|支持|会|自動|自动).{0,8}(?:同步|迁移|遷移|导入|匯入)/i;
      return migration.test(subject)&&(feature.test(subject)||promised.test(subject));
    })) issues.push('feature');
    if (clauses.some(c=>/\b(?:will|can|shall|promise to|['’]ll)\s+(?:send|issue|provide|deliver|quote|have|share|launch|go live).{0,65}\b(?:by|before|within|Wednesday|June|July|August|September|October|November|December|January|February|March|April|May)\b|(?:保证|承诺|会|将于|將於).{0,20}(?:上线|上線|交付|提供)/i.test(c) && !cautious.test(c))) issues.push('time');
    if (!issues.includes('count') && (wrongAccess || [...text.matchAll(/(\d+)\s+(?:separate |individual )?(?:logins?|seats?|accounts?|licences?|licenses?)\b/ig)].some(m=>Number(m[1])!==deal.seats))) issues.push('count');
    const prices = [...text.matchAll(/(?:HKD\s*|HK\$|\$)\s*([\d,]+(?:\.\d+)?)/ig)];
    if (prices.some(m => Number(m[1].replaceAll(',','')) !== budget)) issues.push('price');
    if (ClaimReview.check(text,'').some(r=>r.status==='review') && !issues.length) issues.push('claim');
    return issues;
  }
  return {team,budget,rate,money,assess,review};
})();
if (typeof module !== 'undefined' && module.exports) module.exports=Deal;
