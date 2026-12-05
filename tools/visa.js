/* Visa Route Finder: questions, routes, income test and timeline. Figures come from visa-data.json. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const D = (C.visa || {}).data;
if (!D || !window.SandtonsTools) return;
const H = window.SandtonsTools.H, eur = H.eur;
const isEU = s => s.from === 'eu';

const PLANS = [
  ['remote_emp', 'Working remotely for an employer outside Spain', 'You keep your job and work from Spain'],
  ['remote_free', 'Freelance, with clients mostly outside Spain', 'Self-employed, working from Spain'],
  ['job_spain', 'A job with a Spanish employer', 'An offer or contract in Spain'],
  ['retired', 'Retired, or living on pensions, savings or investments', 'No work in Spain'],
  ['study', 'Studying in Spain', 'A course at a recognised school or university'],
  ['business', 'Starting a business in Spain', ''],
  ['family', 'Joining family who already live in Spain', '']
];
const PLANS_EU = [
  ['eu_work', 'Working in Spain', 'Employed, self-employed or remote'],
  ['retired', 'Retired, or living on pensions, savings or investments', ''],
  ['study', 'Studying in Spain', '']
];
const DNV_CHECKS = [
  ['tenure', 'I have worked with this employer, or these clients, for at least 3 months', '', 'at least 3 months with this employer or these clients'],
  ['company', 'The employer or my main clients have been in business for at least a year', '', 'the employer or main clients in business for at least a year'],
  ['skills', 'I have a degree, or at least 3 years’ experience in this work', '', 'a degree, or at least 3 years’ experience in this work'],
  ['spanish', 'Less than 20% of my income will come from Spanish clients', 'Freelancers only', 'less than 20% of your income from Spanish clients']
];
const FAMILY = [['me', 'Just me'], ['partner', 'With my partner'], ['partner_kids', 'With my partner and children'], ['kids', 'With my children']];
const TIMING = [['m3', 'Within 3 months', '', 2], ['m6', 'In 3 to 6 months', '', 5], ['m12', 'In 6 to 12 months', '', 9], ['m24', 'In a year or more', '', 15]];
const hasKids = s => s.family === 'partner_kids' || s.family === 'kids';
const deps = s => (s.family === 'partner' || s.family === 'partner_kids' ? 1 : 0) + (hasKids(s) ? (s.kids || 1) : 0);
const isRemote = s => s.plan === 'remote_emp' || s.plan === 'remote_free';
const needsIncome = s => isRemote(s) || s.plan === 'retired' || s.plan === 'study';
function dnvNeed(n) { return D.dnv.main + (n > 0 ? D.dnv.first + (n - 1) * D.dnv.further : 0); }
function nlvNeedYear(n) { return D.nlv.mainYear + n * D.nlv.eachYear; }
function home(v, m) {
  if (!v) return '';
  if (m === 'us') return 'About $' + Math.round(v * D.fx.usd).toLocaleString('en-GB');
  if (m === 'uk') return 'About £' + Math.round(v * D.fx.gbp).toLocaleString('en-GB');
  return '';
}

function analyse(s, c) {
  const n = deps(s), why = [], watch = [], docs = [];
  const inc = s.income || 0, sav = s.savings || 0;
  const move = (() => { const t = TIMING.find(x => x[0] === s.timing) || TIMING[2]; const d = H.today(); return new Date(d.getFullYear(), d.getMonth() + t[3], 1); })();
  const mk = s.from === 'other' || !s.from ? 'other' : s.from;
  let route = '', level = 'ready', figures, keyDate, lead = 3, routeKey = '';

  /* EU citizens: no visa, register instead */
  if (isEU(s)) {
    routeKey = 'eu'; route = 'EU residence registration';
    const regBy = H.addMonths(move, 3);
    why.push(['ok', 'As an EU, EEA or Swiss citizen you can live and work in Spain without a visa.']);
    if (s.plan === 'eu_work') why.push(['ok', 'Working in Spain, employed or self-employed, is enough to register.']);
    if (s.plan === 'retired') why.push(['q', 'Without work in Spain you show enough money to live on and full health cover when you register.']);
    if (s.plan === 'study') why.push(['q', 'As a student you show your enrolment, enough money to live on and health cover.']);
    figures = { title: 'WHAT YOU NEED',
      rows: [{ label: 'Visa', value: 'Not needed' }, { label: 'Register within', value: '3 months', sub: 'of arriving', hi: true }],
      line: 'You register at the foreigners’ office or police station for your EU registration certificate, which carries your NIE.',
      highlight: 'No visa needed', highlightSub: 'Plan to register by ' + H.fmtMonth(regBy) + '.' };
    keyDate = { label: 'REGISTER BY', text: H.fmtMonth(regBy), sub: '3 months after you arrive' };
    docs.push('Passport or national ID card', s.plan === 'eu_work' ? 'Employment contract, or proof of self-employment registration' : 'Proof of enough money to live on (bank statements, pension)', s.plan === 'eu_work' ? 'Your padrón (town hall registration)' : 'Health cover: an S1 form, or private insurance with full cover', 'The application form (EX-18) and fee');
    watch.push(['Health cover', 'If you are not working in Spain, a European Health Insurance Card is not enough to register. You need an S1 form from your home country, or private insurance with full cover.']);
    watch.push(['Tax residence', 'Spending more than 183 days a year in Spain usually makes you tax resident here. Plan your first tax year before you move.']);
    return finish();
  }

  if (s.crime === 'serious') { level = 'specialist'; why.push(['no', 'A serious criminal record needs a specialist review before any route is recommended.']); }
  if (s.crime === 'unsure') { why.push(['q', 'Any record in the last five years needs checking before you apply.']); }

  if (isRemote(s)) {
    routeKey = 'dnv'; route = 'Digital Nomad Visa'; lead = D.dnv.leadMonths;
    const need = dnvNeed(n), gap = inc - need;
    why.push(['ok', 'Remote work for employers or clients outside Spain is what the Digital Nomad Visa is for.']);
    const ch = s.checks || [];
    const missing = DNV_CHECKS.filter(x => (x[0] !== 'spanish' || s.plan === 'remote_free') && !ch.includes(x[0]));
    missing.forEach(x => why.push(['q', 'Still to confirm: ' + x[3] + '.']));
    if (missing.length && level === 'ready') level = 'check';
    if (gap >= 0) why.push(['ok', 'Your income of ' + eur(inc) + ' a month meets the ' + eur(need) + ' your household needs.']);
    else { why.push(['no', 'Your income is ' + eur(-gap) + ' a month short of the ' + eur(need) + ' your household needs.']); if (level !== 'specialist') level = 'short'; }
    figures = { title: 'THE INCOME TEST',
      rows: [{ label: 'Your household needs', value: eur(need) + ' a month', sub: n ? 'You, plus ' + n + ' family member' + (n > 1 ? 's' : '') : 'For you' }, { label: 'Your income', value: eur(inc) + ' a month', sub: home(inc, mk), hi: true }],
      highlight: gap >= 0 ? eur(gap) + ' a month above the minimum' : eur(-gap) + ' a month short', neg: gap < 0,
      highlightSub: D.dnv.basis + '.',
      extra: bars(need, inc) };
    docs.push('Passport, valid for the whole stay', s.plan === 'remote_emp' ? 'Letter from your employer allowing you to work from Spain, and your contract' : 'Your client contracts and invoices', 'Proof of income for the last 3 months', 'Proof the employer or clients have been in business for at least a year', 'Your degree, or proof of 3 years’ experience', D.police[mk], 'Private health insurance with full cover in Spain, usually with no co-payments', 'Sworn Spanish translations of documents not in Spanish');
    watch.push(['Tax: Beckham Law', 'Digital Nomad Visa holders can often apply for Beckham Law’s 24% rate. You have six months from your Social Security registration, so check it early.']);
    if (s.plan === 'remote_free') watch.push(['Spanish clients', 'As a freelancer, no more than ' + D.dnv.spanishClientsMax + '% of your income can come from Spanish clients.']);
    if (s.where === 'spain') why.push(['ok', 'You can apply from Spain while your stay is legal, which is usually faster than a consulate.']);
  } else if (s.plan === 'retired') {
    routeKey = 'nlv'; route = 'Non-Lucrative Visa'; lead = D.nlv.leadMonths;
    const need = nlvNeedYear(n), means = inc * 12 + sav, gap = means - need;
    why.push(['ok', 'Living on pensions, savings or investments without working is what the Non-Lucrative Visa is for.']);
    if (gap >= 0) why.push(['ok', 'Your means of ' + eur(means) + ' a year meet the ' + eur(need) + ' your household needs.']);
    else { why.push(['no', 'Your means are ' + eur(-gap) + ' a year short of the ' + eur(need) + ' your household needs.']); if (level !== 'specialist') level = 'short'; }
    if (s.where === 'spain') { why.push(['q', 'This visa is applied for at the Spanish consulate where you legally live, not from inside Spain.']); if (level === 'ready') level = 'check'; }
    figures = { title: 'THE MEANS TEST',
      rows: [{ label: 'Your household needs', value: eur(need) + ' a year', sub: n ? 'You, plus ' + n + ' family member' + (n > 1 ? 's' : '') : 'For you' }, { label: 'Your means', value: eur(means) + ' a year', sub: 'Income ' + eur(inc * 12) + (sav ? ' plus savings ' + eur(sav) : ''), hi: true }],
      highlight: gap >= 0 ? eur(gap) + ' a year above the minimum' : eur(-gap) + ' a year short', neg: gap < 0,
      highlightSub: D.nlv.basis + '. Savings can count towards it.', extra: bars(need, means) };
    docs.push('Passport, valid for the whole stay', 'Proof of means: pension statements, bank statements, investment income', D.police[mk] + ', covering the last 5 years', 'Medical certificate', 'Private health insurance with full cover in Spain, no co-payments and no waiting periods', 'Proof of where you will live in Spain, if your consulate asks', 'Sworn Spanish translations of documents not in Spanish');
    watch.push(['No work at all', 'The Non-Lucrative Visa does not allow any work in Spain, including remote work for a company abroad.']);
    watch.push(['Buying a home', 'Buying property does not give residency in Spain. Your visa and property plans need to work together.']);
  } else if (s.plan === 'job_spain') {
    routeKey = 'work'; route = 'Work visa, through your employer'; lead = 5; if (level === 'ready') level = 'check';
    why.push(['q', 'Your Spanish employer starts the work permit. For senior or specialist roles, the faster highly qualified professional route may apply.']);
    figures = { title: 'HOW IT WORKS', rows: [{ label: 'Who applies first', value: 'Your employer' }, { label: 'Typical time', value: '3 to 6 months', hi: true }], highlight: 'Employer-led route', highlightSub: 'A specialist confirms whether the highly qualified route applies to your role.' };
    docs.push('Signed job offer or contract', 'Work permit approval obtained by your employer', 'Passport', 'Your qualifications', D.police[mk], 'Medical certificate');
    watch.push(['Tax: Beckham Law', 'A job with a Spanish employer is the classic Beckham Law route: 24% on your salary for six years. Check it before you start.']);
  } else if (s.plan === 'study') {
    routeKey = 'student'; route = 'Student visa';
    const need = D.student.month, gap = inc - need;
    why.push(['ok', 'A place on a recognised course in Spain is the basis for a student visa.']);
    if (gap < 0) { why.push(['no', 'You need to show about ' + eur(need) + ' a month for your own costs.']); if (level !== 'specialist') level = 'short'; }
    if (n) { why.push(['q', 'Family members joining a student need their own funds and a separate application.']); if (level === 'ready') level = 'check'; }
    figures = { title: 'THE FUNDS TEST', rows: [{ label: 'You need', value: eur(need) + ' a month', sub: D.student.basis }, { label: 'You have', value: eur(inc) + ' a month', sub: home(inc, mk), hi: true }], highlight: gap >= 0 ? 'Funds test met' : eur(-gap) + ' a month short', neg: gap < 0, extra: bars(need, inc) };
    docs.push('Acceptance letter from a recognised school or university', 'Proof of funds for your stay', 'Private health insurance with full cover', D.police[mk] + ' (for courses over six months)', 'Medical certificate (for courses over six months)', 'Passport');
    watch.push(['Working while you study', 'Students can usually work up to 30 hours a week, as long as it fits around the course.']);
  } else if (s.plan === 'business') {
    routeKey = 'business'; route = 'Entrepreneur visa or self-employed permit'; lead = 5; if (level === 'ready') level = 'check';
    why.push(['q', 'An innovative business approved by ENISA can use the entrepreneur visa. A traditional business uses the self-employed permit, which needs a viable business plan and investment.']);
    figures = { title: 'TWO ROUTES', rows: [{ label: 'Innovative business', value: 'Entrepreneur visa', sub: 'ENISA approval first' }, { label: 'Traditional business', value: 'Self-employed permit', sub: 'Business plan and funds', hi: true }], highlight: 'Business-led route', highlightSub: 'A specialist confirms which route your business fits.' };
    docs.push('Business plan', 'ENISA report (innovative businesses) or proof of investment', 'Proof of funds to live on', 'Your qualifications and experience', D.police[mk], 'Private health insurance');
    watch.push(['Buying a business or property', 'Buying a business or property does not give residency in Spain on its own. You need a route that fits how you will support yourself.']);
  } else if (s.plan === 'family') {
    routeKey = 'family'; route = 'Family route'; lead = 5; if (level === 'ready') level = 'check';
    why.push(['q', 'The route depends on your family member: an EU citizen’s family uses the EU family card, a non-EU resident’s family uses family reunification.']);
    figures = { title: 'TWO ROUTES', rows: [{ label: 'Family of an EU citizen', value: 'EU family card' }, { label: 'Family of a non-EU resident', value: 'Family reunification', hi: true }], highlight: 'Family-led route', highlightSub: 'A specialist confirms which applies and what your family member must show.' };
    docs.push('Proof of the family relationship (marriage or birth certificates, apostilled)', 'Your family member’s residence card', 'Proof of their income and housing', D.police[mk], 'Passport');
  }

  if (level === 'specialist') figures.highlightSub = 'A specialist reviews your situation before any route is recommended.';
  const applyBy = H.addMonths(move, -lead);
  const daysTo = H.daysFrom(applyBy);
  keyDate = daysTo <= 14 ? { label: 'START YOUR APPLICATION', text: 'Now', sub: 'To move in ' + H.fmtMonth(move), state: 'soon' }
    : { label: 'START YOUR APPLICATION BY', text: H.fmtMonth(applyBy), sub: 'To move in ' + H.fmtMonth(move) };

  const MK = {
    us: ['Your consulate', 'You apply at ' + D.consulate.us + '. Appointments fill up, and the FBI check takes several weeks, so start early.'],
    uk: ['The 90-day rule', 'Without a visa, UK citizens can stay in Spain up to 90 days in any 180. Time spent before your visa is granted counts. If you lived in Spain before 2021, you may already have rights under the Withdrawal Agreement.'],
    other: ['Your consulate', 'You apply at ' + D.consulate.other + '. Some countries use legalisation instead of an apostille, so check which your documents need.']
  };
  if (MK[mk]) watch.push(MK[mk]);
  watch.push(['After you arrive', 'Within a month of arriving, book your fingerprint appointment for your residence card (TIE) and register on the padrón at your town hall.']);
  if (!isRemote(s) && s.plan !== 'job_spain') watch.push(['Tax residence', 'Spending more than 183 days a year in Spain usually makes you tax resident here. Plan your first tax year before you move.']);
  return finish();

  function bars(need, have) {
    const max = Math.max(need, have, 1), w = v => Math.max(2, Math.round(v / max * 100));
    return `<div class="st-bars"><div class="row"><span>Needed</span><div class="track"><div class="fill need" style="width:${w(need)}%"></div></div><b>${eur(need)}</b></div><div class="row"><span>${routeKey === 'nlv' ? 'Your means' : 'Your income'}</span><div class="track"><div class="fill" style="width:${w(have)}%"></div></div><b>${eur(have)}</b></div></div>`;
  }
  function finish() {
    const V = {
      ready: ['LIKELY ROUTE', 'The ' + route + ' looks like your route', '#2E7D4F'],
      check: ['FITS, WITH CHECKS', 'The ' + route + ' looks right, with checks', '#B7791F'],
      short: ['NOT YET', 'The ' + route + ' is close, but you are short', '#B3261E'],
      specialist: ['SPECIALIST REVIEW', 'Your route needs a specialist review', '#B3261E'],
      eu: ['NO VISA NEEDED', 'You do not need a visa to live in Spain', '#2E7D4F']
    }[routeKey === 'eu' ? 'eu' : level];
    if (level === 'ready' && routeKey !== 'eu') watch.push(['A likely route, not an approval', 'Your answers fit this route. Before you apply, a specialist checks your documents, your family members and where you apply.']);
    const tl = timeline();
    const fromName = { us: 'the US', uk: 'the UK', eu: 'the EU', other: 'outside the EU' }[s.from] || '';
    const planName = ((isEU(s) ? PLANS_EU : PLANS).find(p => p[0] === s.plan) || ['', ''])[1];
    const steps = [
      { title: 'Read Visas Made Simple', text: 'Every route, the documents and the timings, in plain English.', url: c.guideUrl, button: 'Read the guide', guide: 'Visas Made Simple' },
      { title: 'Book a strategy call', text: 'A specialist confirms your route, checks your documents and gives you a fixed quote.', url: c.callUrl, button: 'Book a Strategy Call', primary: true }
    ];
    /* crossovers: Beckham for remote workers and job offers, NIE for everyone */
    if (routeKey === 'dnv' || routeKey === 'work') steps.push({ cross: 'beckham' });
    steps.push({ cross: 'nie' });
    steps.push({ title: 'Build your whole Spain plan', text: 'Costs, places and homes alongside your visa route, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true });
    const need = routeKey === 'dnv' ? eurExact(dnvNeed(n)) + ' a month' : routeKey === 'nlv' ? eur(nlvNeedYear(n)) + ' a year' : routeKey === 'student' ? eur(D.student.month) + ' a month' : '';
    return {
      level: routeKey === 'eu' ? 'eu' : level, route, routeKey,
      verdict: { label: V[0], title: V[1], colour: V[2] },
      summary: 'Moving from ' + fromName + (planName ? ', ' + planName.charAt(0).toLowerCase() + planName.slice(1) : '') + (n ? ', with ' + n + ' family member' + (n > 1 ? 's' : '') : '') + '.',
      figures, keyDate, why, watch,
      extraCards: [{ title: 'YOUR TIMELINE', html: `<div class="st-tl">${tl.map(r => `<div><span>${r[0]}</span><p>${r[1]}</p></div>`).join('')}</div>` },
                   { title: 'YOUR DOCUMENTS', html: `<ul class="st-list">${docs.map(d => `<li>${H.esc(d)}</li>`).join('')}</ul>` }],
      emailExtras: [{ title: 'YOUR TIMELINE', items: tl.map(r => r[0] + ': ' + r[1]) }, { title: 'YOUR DOCUMENTS', items: docs }],
      steps,
      sample: [['ROUTE', route], need ? ['HOUSEHOLD NEEDS', need] : ['REGISTER', 'Within 3 months of arriving'], routeKey === 'dnv' || routeKey === 'student' ? ['YOUR INCOME', eur(s.income || 0) + ' a month', 'o'] : routeKey === 'nlv' ? ['YOUR MEANS', eur((s.income || 0) * 12 + (s.savings || 0)) + ' a year', 'o'] : ['MOVE', H.fmtMonth(move)], ['START BY', keyDate.text]],
      card: { figure: route, after: '', sub: need ? 'Household needs ' + need : 'No visa needed' },
      fine: 'This finder gives an indicative route based on your answers. It is not legal advice or confirmed eligibility. Figures are for ' + D.asOf + ': ' + (routeKey === 'nlv' ? D.nlv.basis : D.dnv.basis) + '. Currency conversions use rates from ' + D.fx.date + '. Version ' + D.version + '. ' + D.status + '.',
      fields: { from: s.from, where: s.where || '', plan: s.plan, route: routeKey, household: n + 1, income: s.income || 0, savings: s.savings || 0, timing: s.timing, verdict: routeKey === 'eu' ? 'eu' : level, startby: H.iso(applyByDate()) }
    };
    function applyByDate() { return routeKey === 'eu' ? move : H.addMonths(move, -lead); }
    function timeline() {
      const fmt = d => H.daysFrom(d) <= 0 ? 'Now' : H.fmtMonth(d);
      if (routeKey === 'eu') return [['Now', 'Book a call if you want help with the paperwork, and arrange health cover if you will not be working.'], [H.fmtMonth(move), 'Arrive and register on the padrón at your town hall.'], ['Within 3 months', 'Register at the foreigners’ office or police station for your EU registration certificate and NIE.']];
      const ab = H.addMonths(move, -lead);
      const rows = [['Now', 'Confirm your route on a call, and check the figures above.']];
      if (routeKey !== 'work' && routeKey !== 'family') rows.push([fmt(H.addMonths(ab, -2)), 'Request your police certificate (' + D.police[mk].split(',')[0] + '). It must be recent when you apply.']);
      rows.push([fmt(H.addMonths(ab, -1)), 'Get apostilles and sworn Spanish translations, and take out private health insurance.']);
      rows.push([fmt(ab), routeKey === 'dnv' && s.where === 'spain' ? 'Apply online from Spain while your stay is legal.' : routeKey === 'work' ? 'Your employer applies for your work permit; then you apply for the visa.' : 'Submit your application at ' + (D.consulate[mk] || D.consulate.other) + '.']);
      rows.push([H.fmtMonth(move), 'Arrive. Within a month, book your fingerprint appointment for your residence card (TIE) and register on the padrón.']);
      return rows;
    }
  }
}

window.SandtonsTools.define({
  id: 'visa', anchor: 'visa-check', name: 'Visa Route Finder', label: 'VISA ROUTE FINDER', resultLabel: 'YOUR VISA ROUTE',
  category: 'VISAS', heroImg: 'VRF-01-hero.jpg', guideCover: 'MSP-guide-visa.jpg', goLine: 'Here is your visa route.', askResult: ["What happens after my visa is approved?", "What happens on a strategy call?"], heroPos: 'center 30%', resultPos: 'center 22%', heroTitle: 'Find Your Visa Route.', startCta: 'Find My Route',
  ticks: [['Remote worker, retiree or employee?', 'See the route that fits.'], ['Moving as a family?', 'See the income your household needs.'], ['Planning a date?', 'Get your timeline and documents.']],
  cardLine: 'Your route to living in Spain, the income your household needs, and your timeline.', cardCta: 'Find My Route',
  defaultCall: 'https://scheduler.zoom.us/sandtons/visas-made-simple-spain-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Spanish-Visas-Made-Simple.pdf',
  fresh: () => ({ where: null, plan: null, checks: [], family: null, kids: 1, income: null, savings: 0, crime: null, timing: null }),
  carry(s, m) {
    let n = 0;
    if (m.live === 'remote' && !s.plan) { s.plan = 'remote_emp'; n++; }
    if (m.live === 'retired' && !s.plan) { s.plan = 'retired'; n++; }
    if (m.live === 'employed' && !s.plan) { s.plan = 'job_spain'; n++; }
    if (m.who && !s.family) { s.family = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'partner_kids'; if (m.kids) s.kids = m.kids; n++; }
    if (m.when && !s.timing) { s.timing = { '6m': 'm6', '12m': 'm12', '24m': 'm24', exploring: 'm24' }[m.when] || null; if (s.timing) n++; }
    return n;
  },
  onPick(s, k, v) {
    if (k === 'from') s.plan = null;
    if (k === 'family' && !['partner_kids', 'kids'].includes(v)) s.kids = 1;
  },
  steps: [
    { id: 'from', ask: ["Do I need a visa to live in Spain?", "What if I have two passports?"], title: 'Which passport will you move on?', sub: 'Your nationality decides your route. If you hold an EU passport, choose EU.', body: (s, U) => U.from(), ok: s => !!s.from },
    { id: 'where', ask: ["Can I apply from inside Spain?", "How long can I stay as a visitor?"], title: 'Where do you live now?', sub: 'Some visas must be applied for in the country where you legally live.', skip: isEU,
      body: (s, U) => U.opts('where', [['home', 'In my home country'], ['spain', 'Already in Spain', 'On a visa or as a visitor'], ['elsewhere', 'In another country']]), ok: s => !!s.where },
    { id: 'plan', ask: ["Digital Nomad or Non-Lucrative visa: which suits me?", "Can I work on a Non-Lucrative Visa?"], title: 'How will you support yourself in Spain?', sub: 'This decides your route.',
      body: (s, U) => U.opts('plan', isEU(s) ? PLANS_EU : PLANS), ok: s => !!s.plan },
    { id: 'checks', ask: ["What counts as three months with my employer?", "Can I have some Spanish clients?"], title: 'Which of these are true for you?', sub: 'The Digital Nomad Visa has a few conditions. Tick all that apply.', skip: s => isEU(s) || !isRemote(s),
      body: (s, U) => U.multi('checks', DNV_CHECKS.filter(x => x[0] !== 'spanish' || s.plan === 'remote_free').map(x => [x[0], x[1], x[2]])), ok: () => true },
    { id: 'family', ask: ["Can my family come on the same visa?", "Can my partner work in Spain?"], title: 'Who is moving with you?', sub: 'Each family member adds to the income your household must show.',
      body: (s, U) => U.opts('family', FAMILY, true) + (hasKids(s) ? U.sub('How many children?', U.count('kids', 4)) : ''), ok: s => !!s.family },
    { id: 'income', ask: ["What income do I need for a visa?", "Do savings count?"], title: s => s.plan === 'retired' ? 'What is your household income each month?' : 'What is your income each month?',
      sub: s => s.plan === 'retired' ? 'Pensions, investment and rental income, before tax. You can add savings next.' : s.plan === 'study' ? 'Money you will have each month for your costs, from any source.' : 'Before tax, from your remote work.',
      skip: s => isEU(s) || !needsIncome(s),
      body: (s, U) => U.money('income', 'Income per month, in euros', '3,500', [2000, 3000, 4000, 6000, 10000]),
      note: s => { const v = s.income, h = home(v, s.from); const need = s.plan === 'retired' ? 'Your household needs <b>' + eur(nlvNeedYear(deps(s))) + ' a year</b>.' : s.plan === 'study' ? 'You need <b>' + eur(D.student.month) + ' a month</b>.' : 'Your household needs <b>' + eurExact(dnvNeed(deps(s))) + ' a month</b>.'; return (h ? h + ' a month. ' : '') + need; }, ok: s => s.income >= 100, check: s => s.income >= 100 ? '' : 'Please enter your monthly income in euros, for example 3,500.' },
    { id: 'savings', ask: ["How much in savings is enough?", "Can I show investments instead?"], title: 'Savings you could show?', sub: 'For the Non-Lucrative Visa, savings in the bank can count towards the yearly amount.', skip: s => isEU(s) || s.plan !== 'retired',
      body: (s, U) => U.money('savings', 'Savings, in euros', '50,000', [0, 25000, 50000, 100000, 250000]), ok: () => true },
    { id: 'crime', ask: ["Which police certificate do I need?", "What counts as a criminal record?"], title: 'Any criminal record in the last five years?', sub: 'Every visa route asks for a police certificate. Your answer stays private.', skip: isEU,
      body: (s, U) => U.opts('crime', [['clean', 'No, clean record'], ['unsure', 'Not sure, or something minor'], ['serious', 'Yes, something serious']]), ok: s => !!s.crime },
    { id: 'timing', ask: ["How long does a visa take?", "What should I do first?"], title: 'When do you want to move?', sub: 'We work your timeline back from this.',
      body: (s, U) => U.opts('timing', TIMING.map(t => [t[0], t[1]]), true), ok: s => !!s.timing }
  ],
  analyse,
  examples: [
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, a family of three', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', where: 'home', plan: 'remote_emp', checks: ['tenure', 'company', 'skills'], family: 'partner_kids', kids: 1, income: 7500, crime: 'clean', timing: 'm6' } },
    { name: 'Mike and Jenni', who: 'Retiring from Bristol to Estepona', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { from: 'uk', where: 'home', plan: 'retired', family: 'partner', income: 3200, savings: 60000, crime: 'clean', timing: 'm12' } },
    { name: 'Paul', who: 'From Edinburgh, working remotely in Madrid', img: 'MSP-03-persona-paul.jpg?v=84', st: { from: 'uk', where: 'home', plan: 'remote_emp', checks: ['tenure', 'company', 'skills'], family: 'me', income: 6500, crime: 'clean', timing: 'm6' } },
    { name: 'Rick and Donna', who: 'Retiring from Scottsdale to a golf villa in Benahavís', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', where: 'home', plan: 'retired', family: 'partner', income: 9000, savings: 400000, crime: 'clean', timing: 'm12' } },
    { name: 'Ryan and Megan', who: 'From Vancouver to a finca near Ronda', img: 'MSP-20-persona-ryan-megan.jpg?v=84', st: { from: 'other', where: 'home', plan: 'retired', family: 'partner', income: 5500, savings: 250000, crime: 'clean', timing: 'm24' } },
    { name: 'Lars and Kari', who: 'From Bergen, winters in Altea', img: 'MSP-13-persona-lars-kari.jpg?v=84', st: { from: 'eu', plan: 'retired', family: 'partner', timing: 'm6' } }
  ]
});
})();
