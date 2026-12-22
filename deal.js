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
    if (/\b(?:call you|phone you|give you a call|schedule (?:a )?call|book a call|ring you)\b|给您打电话|致电|致電/i.test(text)) issues.push('channel');
    if (/\b(?:can|will|['’]ll|do|does|supports?|offers?)\s+(?:automatically\s+)?(?:migrate|sync|import|integrate|transfer|bring over|WhatsApp)\b/i.test(text)) issues.push('feature');
    if (/\b(?:will|can|shall|promise to|['’]ll)\s+(?:send|issue|provide|deliver|quote|have|share).{0,65}\b(?:by|before|within|Wednesday)\b/i.test(text)) issues.push('time');
    if ([...text.matchAll(/(\d+)\s+(?:logins?|seats?|accounts?|licences?|licenses?)\b/ig)].some(m=>Number(m[1])!==deal.seats)) issues.push('count');
    const prices = [...text.matchAll(/(?:HKD\s*|HK\$|\$)\s*([\d,]+(?:\.\d+)?)/ig)];
    if (prices.some(m => Number(m[1].replaceAll(',','')) !== budget)) issues.push('price');
    if (ClaimReview.check(text,'').some(r=>r.status==='review') && !issues.length) issues.push('claim');
    return issues;
  }
  return {team,budget,rate,money,assess,review};
})();
if (typeof module !== 'undefined' && module.exports) module.exports=Deal;
