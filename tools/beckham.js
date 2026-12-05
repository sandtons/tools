/* Beckham Law Eligibility: questions, maths and examples. Rates come from beckham-rates.json. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const R = (C.beckham || {}).data;
if (!R || !window.SandtonsTools) return;
const H = window.SandtonsTools.H, eur = H.eur;

function kidsMin(n, partner) { let m = 0; for (let i = 0; i < n; i++) m += R.kidsMin[Math.min(i, 3)]; return partner ? m / 2 : m; }
function standardTax(G, region, kids, partner) {
  const ss = R.ssRate / 100 * Math.min(G, R.ssMaxBase);
  const net = G - ss - R.otherExpenses;
  const red = net <= 14852 ? 7302 : net <= 19747.5 ? Math.max(0, 7302 - 1.75 * (net - 14852)) : 0;
  const base = Math.max(0, net - red);
  const km = kidsMin(kids, partner), rg = R.regions[region] || R.regions.other;
  const st = Math.max(0, H.scale(R.state, base) - H.scale(R.state, R.stateMin + km));
  const rt = Math.max(0, H.scale(rg.scale, base) - H.scale(rg.scale, rg.min + km));
  return Math.round(st + rt);
}
function beckhamTax(G) { const b = R.beckham; return Math.round(Math.min(G, b.cap) * b.rate / 100 + Math.max(0, G - b.cap) * b.top / 100); }
const FOREIGN = { none: 0, f1: 5000, f2: 30000, f3: 100000 };

const WORK = [
  ['employee', 'Employed by a Spanish company', 'Or posted to Spain by your employer'],
  ['remote', 'Working remotely for a company outside Spain', 'Usually on the Digital Nomad Visa'],
  ['director', 'Director of a Spanish company', ''],
  ['founder', 'Founder of an innovative startup', 'A business ENISA has approved, or will'],
  ['hqp', 'Highly qualified professional', 'For a Spanish startup, or in training or R&D'],
  ['freelance', 'Self-employed or freelance', 'Working for your own clients'],
  ['unsure', 'Not sure yet', '']
];
const SHARE = [['trading', 'A trading business', 'It sells goods or services'], ['hold_small', 'It mainly holds property or investments', 'And I own less than 25%'], ['hold_big', 'It mainly holds property or investments', 'And I own 25% or more'], ['unsure', 'Not sure', '']];
const FAMILY = [['me', 'Just me'], ['partner', 'With my partner'], ['partner_kids', 'With my partner and children'], ['kids', 'With my children']];
const hasKids = s => s.family === 'partner_kids' || s.family === 'kids';

function analyse(s, c) {
  const G = s.income || 0, partner = s.family === 'partner' || s.family === 'partner_kids', kids = hasKids(s) ? s.kids : 0;
  const std = standardTax(G, s.region || 'other', kids, partner), bk = beckhamTax(G);
  const F = FOREIGN[s.foreign] || 0, fTax = Math.round(H.scale(R.savings, F));
  const yearly = std - bk + fTax, six = yearly * R.beckham.years;
  const why = [], watch = [];
  let level = 'likely';
  const down = l => { if (l === 'unlikely' || (l === 'check' && level === 'likely')) level = l; };
  if (s.taxres === 'no') why.push(['ok', 'You have not been tax resident in Spain in the last five years.']);
  if (s.taxres === 'yes') { why.push(['no', 'You have been tax resident in Spain in the last five years. The regime needs five clear years.']); down('unlikely'); }
  if (s.taxres === 'unsure') { why.push(['q', 'You are not sure about your tax residence in the last five years. This needs checking first.']); down('check'); }
  const W = {
    employee: ['ok', 'A job with a Spanish employer, or a posting to Spain, is the classic Beckham route.'],
    remote: ['ok', 'Remote workers for companies outside Spain can apply under the 2023 Startup Act, usually with the Digital Nomad Visa.'],
    founder: ['q', 'Founders can apply when ENISA has approved the business as innovative. That approval comes first.'],
    hqp: ['q', 'Highly qualified professionals can apply when they work for a startup, or in training or R&D, and that work is most of their income.'],
    freelance: ['no', 'Self-employed and freelance work is not covered, unless it is an innovative business approved by ENISA.'],
    unsure: ['q', 'Your work arrangement decides whether you can apply. This needs checking.']
  };
  if (s.work === 'director') {
    if (s.share === 'trading') why.push(['ok', 'Directors of a Spanish trading company can apply, whatever share they own.']);
    if (s.share === 'hold_small') why.push(['ok', 'Directors of a company that mainly holds assets can apply when they own less than 25% of it.']);
    if (s.share === 'hold_big') { why.push(['no', 'Directors who own 25% or more of a company that mainly holds property or investments cannot apply.']); down('unlikely'); }
    if (s.share === 'unsure') { why.push(['q', 'Whether the company trades or mainly holds assets decides this. It needs checking.']); down('check'); }
  } else if (W[s.work]) { why.push(W[s.work]); if (W[s.work][0] === 'q') down('check'); if (W[s.work][0] === 'no') down('unlikely'); }

  let deadline = null, days = null;
  if (s.date && !s.dateUnknown) {
    deadline = H.addMonths(s.date, R.beckham.windowMonths); days = H.daysFrom(deadline);
    if (days < 0) { why.push(['no', 'Your six-month window to apply ended on ' + H.fmtDate(deadline) + '.']); down('unlikely'); }
    else if (days <= 30) { why.push(['q', 'Your window closes in ' + days + ' days. Apply now.']); down('check'); }
    else why.push(['ok', 'You are inside the six-month window. Apply by ' + H.fmtDate(deadline) + '.']);
    watch.push(['Confirm the start date', 'The six months usually run from your Social Security registration. Where your home country keeps covering you, the date on those papers counts instead. We confirm which date applies before you rely on it.']);
  } else if (s.dateUnknown) why.push(['q', 'Your six-month window starts on your start date, usually your Social Security registration. We confirm it with you so it is never missed.']);
  const pays = yearly > 0;
  if (!pays && level !== 'unlikely') why.push(['q', 'At this income the standard system may cost you less than the 24% flat rate.']);

  watch.push(['Year seven', 'The regime lasts six tax years: the year you arrive and the next five. From year seven you are taxed on your worldwide income, and the Modelo 720 and wealth tax rules apply in full. Plan for it now.']);
  watch.push(['Modelo 720 and wealth tax', 'While you are under Beckham you do not file Modelo 720, and wealth tax applies only to what you own in Spain.']);
  if (s.us === 'yes') watch.push(['US citizens and green card holders', 'You still file with the IRS wherever you live. Under Beckham, the Foreign Earned Income Exclusion and foreign tax credits work differently, so decide which you will use before you apply.']);
  const HOME = {
    uk: ['Leaving the UK', 'The UK can still treat you as resident in the tax year you move. Check the statutory residence test and split-year treatment with an adviser, so your first Spanish year lines up.'],
    eu: ['Keeping your home social security', 'If you stay in your home country’s social security on an A1 certificate, your six months run from the date on that certificate, not from a Spanish registration.'],
    other: ['Your home country', 'Check whether your home country still taxes you after you move, and how its tax treaty with Spain applies to your salary and investments.']
  };
  if (HOME[s.from]) watch.push(HOME[s.from]);
  if (F > 0) watch.push(['Your income from outside Spain', 'Under Beckham, investment income from outside Spain is not taxed in Spain. Under the standard system you would pay about ' + eur(fTax) + ' a year on it, before any foreign tax credit.']);
  if (s.family && s.family !== 'me') watch.push(['Your family', 'Your spouse or partner and children under 25 may also be able to apply, if they move with you or later in your first year, and their combined income is lower than yours. Each applies separately.']);
  if (G > R.beckham.cap) watch.push(['Over €600,000', 'Employment income above €600,000 is taxed at 47% under Beckham.']);
  if (!deadline) watch.push(['Your deadline', 'Your six months start the day you register with Spanish Social Security. Put the date in your diary as soon as you have it.']);

  if (level === 'likely' && !pays) level = 'nopay';
  const V = {
    likely: ['LIKELY ELIGIBLE', 'Beckham Law looks likely for you', '#2E7D4F'],
    check: ['NEEDS CHECKING', 'Beckham Law could work for you, with checks', '#B7791F'],
    unlikely: ['UNLIKELY', 'Beckham Law looks unlikely for you', '#B3261E'],
    nopay: ['ELIGIBLE, BUT CHECK THE SUMS', 'You may qualify, but it may not save you money', '#B7791F']
  }[level];
  const region = (R.regions[s.region] || R.regions.other).name.split(' (')[0];
  const workName = (WORK.find(w => w[0] === s.work) || ['', 'Working in Spain'])[1];
  const saveLine = yearly <= 0 ? eur(-yearly) + ' more tax a year under Beckham' : (level === 'unlikely' ? 'If you could apply: ' : '') + eur(yearly) + ' less tax a year';
  const pct = v => G ? (v / G * 100).toFixed(1) + '% of your salary' : '';
  return {
    level, verdict: { label: V[0], title: V[1], colour: V[2] },
    summary: workName + ', ' + eur(G) + ' a year, ' + region + '.',
    figures: { title: 'YOUR TAX ON YOUR SALARY',
      rows: [{ label: 'Standard Spanish tax', value: eur(std), sub: pct(std) }, { label: 'Under Beckham', value: eur(bk), sub: pct(bk), hi: true }],
      line: fTax ? 'Plus tax on your investment income from outside Spain: about ' + eur(fTax) + ' a year under the standard system, nothing under Beckham.' : '',
      highlight: saveLine, neg: !(yearly > 0 && level !== 'unlikely'),
      highlightSub: yearly > 0 ? eur(six) + ' over the six years of the regime, if your income stays the same.' : '' },
    keyDate: deadline ? { label: days < 0 ? 'YOUR WINDOW CLOSED' : 'APPLY BY', text: H.fmtDate(deadline), sub: days < 0 ? 'Talk to us about what you can still do.' : days + ' days from today', state: days < 0 ? 'past' : days <= 30 ? 'soon' : '' }
      : { label: 'CONFIRM YOUR DEADLINE', text: '6 months', sub: 'from your start date, usually your Spanish Social Security registration. We confirm the exact date with you', state: 'soon' },
    why, watch,
    steps: [
      { title: 'Read Beckham Law Made Simple', text: 'The 5-year rule, family members, your home country and year seven.', url: c.guideUrl, button: 'Read the guide', guide: 'Beckham Law Made Simple' },
      { title: 'Book a strategy call', text: 'A specialist confirms your position, files your application inside the window and gives you a fixed quote.', url: c.callUrl, button: 'Book a Strategy Call', primary: true },
    ].concat(s.from !== 'eu' ? [{ cross: 'visa' }] : [], [
      { title: 'Build your whole Spain plan', text: 'Visa, costs, places and homes, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
    ]),
    sample: [['STANDARD TAX', eur(std) + ' a year, ' + H.esc(region)], ['BECKHAM', eur(bk) + ' a year'], ['SAVING', eur(yearly) + ' a year, ' + eur(six) + ' over six years', 'o'], ['DEADLINE', deadline ? 'Apply by ' + H.fmtDate(deadline) + ', to confirm' : 'To confirm: 6 months from your start date']],
    card: { figure: eur(yearly), after: 'less tax a year', sub: deadline ? 'Apply by ' + H.fmtDate(deadline) : '' },
    fine: 'This check gives an indicative position based on your answers. It is not tax advice or confirmed eligibility. Standard tax uses ' + R.asOf + ' state and regional rates, your employee social security and the standard work expense, before other deductions and credits. Calculation version ' + R.version + '. ' + R.status + '.',
    fields: { from: s.from, work: s.work + (s.share ? ':' + s.share : ''), taxres: s.taxres, ssdate: s.date || 'unknown', region: s.region, income: G, foreign: s.foreign, family: s.family, kids, us: s.us, verdict: level, saving: yearly, deadline: deadline ? H.iso(deadline) : '' }
  };
}

window.SandtonsTools.define({
  id: 'beckham', anchor: 'beckham-check', name: 'Beckham Law Eligibility', label: 'BECKHAM LAW ELIGIBILITY', resultLabel: 'YOUR BECKHAM POSITION',
  category: 'TAX', heroImg: 'BLM-01-hero.jpg', guideCover: 'MSP-guide-beckham.jpg', goLine: 'Here is your Beckham position.', askResult: ["What happens after the six years?", "What happens on a strategy call?"], heroTitle: 'Check Your Beckham Position.',
  ticks: [['Spanish tax against Beckham?', 'See your saving, for your region.'], ['Registered with Social Security?', 'Get your apply-by date.'], ['Remote worker, director or founder?', 'See the risks for your situation.']],
  cardLine: 'Your saving, your apply-by date and your risks under Spain&#39;s 24% regime.',
  defaultCall: 'https://scheduler.zoom.us/sandtons/taxes-made-simple-spain-us-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Beckham-Law-Fact-Sheet.pdf',
  fresh: () => ({ work: null, share: null, taxres: null, date: '', dateUnknown: false, region: null, income: null, foreign: null, family: null, kids: 1, us: null }),
  carry(s, m) {
    let n = 0;
    if (m.live === 'remote' && !s.work) { s.work = 'remote'; n++; }
    if (m.live === 'employed' && !s.work) { s.work = 'employee'; n++; }
    if (m.taxres && !s.taxres) { s.taxres = m.taxres; n++; }
    if (m.who && !s.family) { s.family = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'partner_kids'; if (m.kids) s.kids = m.kids; n++; }
    return n;
  },
  onPick(s, k, v) { if (k === 'work' && v !== 'director') s.share = null; if (k === 'family' && !['partner_kids', 'kids'].includes(v)) s.kids = 1; },
  steps: [
    { id: 'from', ask: ["Can I keep my home country tax status?", "Does the US still tax me in Spain?"], title: 'Where are you moving from?', sub: 'Tax rules depend on where you come from, so we tailor what you see.', body: (s, U) => U.from(), ok: s => !!s.from },
    { id: 'work', ask: ["Can freelancers use Beckham Law?", "Can a company director apply?"], title: 'How will you work in Spain?', sub: 'This decides whether you can apply at all.',
      body: (s, U) => U.opts('work', WORK) + (s.work === 'director' ? U.sub('What kind of company is it?', U.opts('share', SHARE)) : ''), ok: s => !!s.work && (s.work !== 'director' || !!s.share) },
    { id: 'taxres', ask: ["What counts as tax resident in Spain?", "Does a holiday home make me resident?"], title: 'Have you been tax resident in Spain in the last five years?', sub: 'Usually that means living in Spain for more than 183 days in a calendar year.',
      body: (s, U) => U.opts('taxres', [['no', 'No'], ['yes', 'Yes'], ['unsure', 'Not sure']], true), ok: s => !!s.taxres },
    { id: 'date', ask: ["When do I register with Social Security?", "What if I miss the six-month window?"], title: 'When did you, or will you, register with Spanish Social Security?', sub: 'Usually the day you register. If your home country keeps covering you, the date on those papers counts instead. You have six months from it to apply, and a missed window cannot be reopened.',
      body: (s, U) => U.date('date', 'dateUnknown', 'Registration date', 'I do not know the date yet'), ok: s => !!s.date || s.dateUnknown },
    { id: 'region', ask: ["Why does the region change my tax?", "Does Beckham Law apply in the Basque Country?"], title: 'Where in Spain will you live?', sub: 'Standard income tax differs by region. Beckham is the same everywhere.',
      body: (s, U) => U.opts('region', Object.entries(R.regions).map(([k, v]) => [k === 'other' ? 'other' : k, v.name.split(' (')[0], (v.name.match(/\((.*)\)/) || [])[1] || ''])), ok: s => !!s.region },
    { id: 'income', ask: ["Is Beckham Law worth it on a lower salary?", "What happens above €600,000?"], title: 'What will your gross salary in Spain be each year?', sub: 'Before tax. Include bonuses you expect. An estimate is fine.',
      body: (s, U) => U.money('income', 'Gross salary per year', '120,000', [60000, 100000, 150000, 250000, 500000]), ok: s => s.income >= 20000,
      check: s => s.income >= 20000 ? '' : 'Please enter your gross salary, for example 120,000.' },
    { id: 'foreign', ask: ["Is income from outside Spain taxed?", "What about wealth tax?"], title: 'Investment income from outside Spain?', sub: 'Dividends, interest and gains from investments you hold abroad. Beckham can keep these out of Spanish tax.',
      body: (s, U) => U.opts('foreign', [['none', 'None'], ['f1', 'Under €10,000 a year'], ['f2', '€10,000 to €50,000 a year'], ['f3', 'Over €50,000 a year']]), ok: s => !!s.foreign },
    { id: 'family', ask: ["Can my partner and children join the regime?", "What changes for a family?"], title: 'Who is moving with you?', sub: 'Family members may be able to join the regime, and children change your standard tax.',
      body: (s, U) => U.opts('family', FAMILY, true) + (hasKids(s) ? U.sub('How many children under 25?', U.count('kids', 4)) : ''), ok: s => !!s.family },
    { id: 'us', ask: ["Do US citizens still file in the US?", "Does the US-Spain tax treaty help?"], title: 'Do you hold US citizenship or a US green card?', sub: 'The US taxes its citizens and green card holders wherever they live. Most other countries stop once you leave.',
      body: (s, U) => U.opts('us', [['yes', 'Yes'], ['no', 'No']], true), ok: s => !!s.us }
  ],
  analyse,
  examples: [
    { name: 'Jason', who: 'From Seattle to Valencia on the Digital Nomad Visa', img: 'MSP-18-persona-jason.jpg?v=84', st: { from: 'us', work: 'remote', taxres: 'no', region: 'valencia', income: 95000, foreign: 'none', family: 'me', us: 'yes' } },
    { name: 'Paul', who: 'From Edinburgh, working remotely in Madrid', img: 'MSP-03-persona-paul.jpg?v=84', st: { from: 'uk', work: 'remote', taxres: 'no', region: 'madrid', income: 120000, foreign: 'none', family: 'me', us: 'no' } },
    { name: 'Sara and Axel', who: 'From London to Madrid, with their daughter', img: 'MSP-04-persona-sara-axel-poppy.jpg?v=84', st: { from: 'uk', work: 'remote', taxres: 'no', region: 'madrid', income: 150000, foreign: 'f1', family: 'partner_kids', kids: 1, us: 'no' } },
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, with their toddler', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', work: 'remote', taxres: 'no', region: 'andalucia', income: 110000, foreign: 'none', family: 'partner_kids', kids: 1, us: 'no' } },
    { name: 'Sophie', who: 'Self-employed from Ghent, living in Gran Canaria', img: 'MSP-16-persona-sophie.jpg?v=84', st: { from: 'eu', work: 'freelance', taxres: 'no', region: 'canarias', income: 70000, foreign: 'none', family: 'me', us: 'no' } }
  ],
  exampleFix(x) { const d = H.today(); d.setDate(d.getDate() - 30); x.date = H.iso(d); },
  exampleDays(x, days) { const d = H.today(); d.setDate(d.getDate() - days); x.date = H.iso(d); }
});
window.BLM_MATH = { standardTax, beckhamTax };
})();
