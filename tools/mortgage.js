/* Mortgage Readiness Score: what a Spanish bank could lend, the cash needed on top, the monthly payment,
   a readiness score out of 100, live sliders to try other numbers, and renting against buying in the chosen area.
   Lending rules come from mortgage-data.json; places, purchase taxes, fees and exchange rates from cost-data.json,
   so this tool and the Cost of Living tool always agree. A listing can open it with ?price=450000. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const M = (C.mortgage || {}).data, D = (C.cost || {}).data;
if (!M || !D || !window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H, eur = H.eur;

const PURPOSE = [['main', 'My main home', 'Moving to Spain'], ['second', 'A second home', 'Holidays and time in Spain'], ['invest', 'An investment', 'To rent out']];
const RES = [['yes', 'Yes, already resident', ''], ['moving', 'Not yet, moving there', ''], ['no', 'No, I will live elsewhere', '']];
const LIFE = [['coastal', 'Coastal living', ''], ['city', 'City living', ''], ['island', 'Island living', ''], ['interior', 'Interior living', ''], ['spain', 'Not decided yet', 'Use Spain as a whole']];
const ITYPE = [['employed', 'Employed', 'Including remote work'], ['self', 'Self-employed', 'Or a business owner'], ['retired', 'Pension or investments', 'Including Social Security']];
/* until the application opens in My Hub, the form is sent by email on request */
const APPLY = (C.mortgage && C.mortgage.applyUrl) || 'mailto:mortgages@sandtons.com?subject=' + encodeURIComponent('Mortgage application form');
const CUR0 = { us: 'USD', uk: 'GBP', eu: 'EUR', other: 'USD' };

const r10 = v => Math.round(v / 10) * 10, r1k = v => Math.round(v / 1000) * 1000, r5k = v => Math.round(v / 5000) * 5000;
const k = v => '€' + Math.round(v / 1000).toLocaleString('en-GB') + 'k';
const pct = v => Math.round(v) + '%';
const range = (lo, hi) => Math.round(lo / 1000) === Math.round(hi / 1000) ? k(hi) : k(lo) + ' to ' + k(hi);
const pmt = (loan, rate, years) => { const r = rate / 100 / 12, n = years * 12; return loan <= 0 || n <= 0 ? 0 : r ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n; };
const loanFor = (pay, rate, years) => { const r = rate / 100 / 12, n = years * 12; return pay <= 0 || n <= 0 ? 0 : r ? pay * (1 - Math.pow(1 + r, -n)) / r : pay * n; };
const lin = (v, x0, y0, x1, y1) => v <= x0 ? y0 : v >= x1 ? y1 : y0 + (v - x0) * (y1 - y0) / (x1 - x0);

const area = s => s.area === 'spain' ? D.spainAll : D.areas[s.area];
const towns = s => (s.area !== 'spain' && area(s) && area(s).towns) || null;
const town = s => towns(s) && typeof s.town === 'number' ? towns(s)[s.town] : null;
const place = s => town(s) ? town(s).n : area(s) ? area(s).n : 'Spain';
const inPlace = p => (/^Costa /.test(p) ? 'on the ' : 'in ') + p;
const home = s => D.homes[s.home] || D.homes.a2;
const cur = s => s.cur || CUR0[s.from] || 'EUR';
const sym = s => D.sym[cur(s)] || '';
const toE = (s, v) => (v || 0) / D.fx[cur(s)];
const local = (s, e) => sym(s) + (Math.round(e * D.fx[cur(s)] / 10) * 10).toLocaleString('en-GB');
const resMain = s => s.purpose === 'main' && s.res === 'yes';
const band = s => resMain(s) ? M.ltv.resMain : M.ltv[s.purpose] || M.ltv.main;
function typical(s) {
  const a = area(s) || D.spainAll, h = home(s), t = town(s);
  const sale = (t && t.sale) || a.sale, rent = (t && t.rent) || a.rent;
  return { price: r5k(sale * h.m2 * h.sale), rent: r10(rent * h.m2 * h.rent) };
}

/* all the sums, in euros */
function calc(s) {
  const a = area(s) || D.spainAll, h = home(s), tx = D.tax[a.r] || D.tax.esp, typ = typical(s), isNew = s.kind ? s.kind === 'new' : h.kind === 'new';
  const base = s.price > 0 ? s.price : typ.price, price = s.lvPrice > 0 ? s.lvPrice : base;
  const ltv = band(s), maxTerm = resMain(s) ? M.term.resMain : M.term.other;
  const termAvail = Math.max(0, Math.min(maxTerm, M.term.ageEnd - (s.age || 40)));
  const term = s.lvTerm > 0 ? Math.min(s.lvTerm, termAvail) : termAvail;
  const rate = s.lvRate > 0 ? s.lvRate : M.rate.default;
  const inc = toE(s, s.inc), adjInc = cur(s) === 'EUR' ? inc : inc * (1 - M.buffer.foreign / 100);
  const debts = s.noDebts ? 0 : toE(s, s.debts), sav = toE(s, s.sav);
  const room = adjInc * M.dti.max / 100 - debts;
  const afford = term >= M.term.min ? loanFor(room, rate, term) : 0;
  const lo = Math.min(price * ltv[0] / 100, afford), hi = Math.min(price * ltv[1] / 100, afford);
  /* the mortgage slider starts at the most a bank would lend: the band's top, or less where income limits it */
  const ltvFit = Math.max(0, Math.min(ltv[1], Math.floor(afford / price * 100 / 5) * 5));
  const ltvPick = typeof s.lvLtv === 'number' ? Math.min(s.lvLtv, ltv[1]) : ltvFit;
  const wanted = price * ltvPick / 100, loan = Math.max(0, Math.min(wanted, afford)), capped = afford < wanted - 1;
  /* purchase costs, as in the Cost of Living tool */
  let tax, taxLabel;
  if (isNew) { const ajd = tx.ajdHigh && price >= tx.ajdHigh[0] ? tx.ajdHigh[1] : tx.ajd; tax = price * (tx.vat + ajd) / 100; taxLabel = 'VAT ' + tx.vat + '% and stamp duty ' + ajd + '% (new build)'; }
  else { tax = H.scale(tx.itp, price, tx.whole); taxLabel = 'Transfer tax (ITP), ' + (Math.round(tax / price * 1000) / 10) + '%'; }
  /* fees from the Buying Costs Calculator, so both tools show the same cash figure (21 Nov) */
  const BC = window.SandtonsBuyCosts ? window.SandtonsBuyCosts(a.r, isNew ? 'new' : 'resale', price, loan > 0 ? 'mortgage' : 'cash') : null;
  if (BC) { tax = BC.tax; }
  const notary = BC ? BC.lines.filter(l => l[0] === 'not' || l[0] === 'reg').reduce((t, l) => t + l[2], 0) : Math.max(D.fees.notaryMin, price * D.fees.notaryPct / 100);
  const lawyer = BC ? BC.lines.filter(l => l[0] === 'law' || l[0] === 'ges').reduce((t, l) => t + l[2], 0) : Math.max(D.fees.lawyerMin, price * D.fees.lawyerPct / 100) * (1 + D.fees.lawyerVat / 100);
  const valuation = BC ? BC.lines.filter(l => l[0] === 'val').reduce((t, l) => t + l[2], 0) : loan > 0 ? M.costs.valuation : 0;
  const costs = tax + notary + lawyer + valuation;
  const cash = price - loan + costs, cashHi = price - hi + costs;
  const pay = pmt(loan, rate, term), dti = adjInc > 0 ? (pay + debts) / adjInc * 100 : 999;
  const totalPaid = pay * term * 12, interest = Math.max(0, totalPaid - loan);
  const owning = price * D.running.ibiPct / 100 / 12 + h.m2 * D.running.community[h.kind] + h.m2 * D.running.insurePerM2;
  /* the score out of 100: debt to income, cash, term, profile */
  const W = M.score.weights;
  const pDti = termAvail < M.term.min || !loan ? 0 : Math.round(dti <= M.dti.good ? W.dti : dti <= M.dti.max ? lin(dti, M.dti.good, W.dti, M.dti.max, W.dti * 0.75) : dti <= M.dti.stretch ? lin(dti, M.dti.max, W.dti * 0.75, M.dti.stretch, W.dti * 0.3) : lin(dti, M.dti.stretch, W.dti * 0.3, 55, 0));
  const cover = cash > 0 ? sav / cash : 1;
  const pCash = Math.round(cover >= 1 ? W.cash : lin(cover, 0.5, 0, 1, W.cash));
  const pTerm = Math.round(lin(termAvail, M.term.min, 0, 25, W.term));
  const pProf = (cur(s) === 'EUR' ? 5 : 3) + (s.itype === 'self' ? 3 : 5) + (resMain(s) ? 5 : s.purpose === 'invest' ? 3 : 4);
  const score = Math.max(0, Math.min(100, pDti + pCash + pTerm + pProf));
  const bandName = M.score.bands.find(b => score >= b[0])[1];
  return { a, h, tx, typ, isNew, base, price, ltv, ltvPick, maxTerm, termAvail, term, rate, inc, adjInc, debts, sav, afford, lo, hi, wanted, loan, capped, tax, taxLabel, notary, lawyer, valuation, costs, cash, cashHi, pay, dti, totalPaid, interest, owning, score, bandName, pDti, pCash, pTerm, pProf, cover };
}

const r100 = v => Math.round(v / 100) * 100;
function analyse(s, ctx) {
  const x = calc(s), p = place(s), cu = cur(s), W = M.score.weights;
  const short = x.sav - x.cash;
  let level;
  if (x.termAvail < M.term.min) level = 'age';
  else if (x.afford < x.price * x.ltv[0] / 100) level = 'income';
  else if (short >= 0) level = 'ok';
  else if (x.sav >= x.cashHi) level = 'may';
  else level = 'cash';
  const V = {
    ok: ['LOOKS WORKABLE', 'Your numbers look workable', '#2E7D4F'],
    may: ['MAY WORK', 'Your numbers may work with a bigger loan', '#B7791F'],
    cash: ['MORE CASH NEEDED', 'You may need more cash', '#B3261E'],
    income: ['INCOME LIMITS THE LOAN', 'Your income supports a smaller loan', '#B7791F'],
    age: ['AGE LIMITS THE LOAN', 'Age may limit a Spanish mortgage', '#B3261E']
  }[level];
  const loc = v => cu === 'EUR' ? '' : ', about ' + local(s, v);

  /* the score and the three numbers */
  const dial = `<div class="st-score"><div class="st-dial" style="--v:${x.score}"><b>${x.score}</b><span>out of 100</span></div>
    <div><p class="k">MORTGAGE READINESS</p><h3>${x.bandName.charAt(0) + x.bandName.slice(1).toLowerCase()}</h3><p>${x.score >= 60 ? 'A planning score from your answers, not a lender’s decision. The higher it is, the stronger your file looks before a bank values the home and checks your income.' : 'A planning score from your answers, not a lender’s decision. Below 60, your file needs work first. The sliders below show what would move it.'}</p></div></div>`;
  const stats = `<div class="st-mstats">
    <div><span>INDICATIVE LOAN</span><b>${x.hi > 0 ? (Math.round(x.lo / 1000) === Math.round(x.hi / 1000) ? k(x.hi) : k(x.lo) + ' to ' + k(x.hi)) : 'To review'}</b><em>${x.hi > 0 ? (Math.round(x.lo / x.price * 100) === Math.round(x.hi / x.price * 100) ? '' : Math.round(x.lo / x.price * 100) + '% to ') + Math.round(x.hi / x.price * 100) + '% of ' + eur(x.price) + (x.afford < x.price * x.ltv[1] / 100 ? ', limited by income' : '') : 'A specialist can check your options'}</em></div>
    <div><span>CASH YOU NEED, WITH ${Math.round(x.loan / x.price * 100)}% BORROWED</span><b>${eur(r100(x.cash))}</b><em>Deposit plus about ${eur(r100(x.costs))} in taxes and fees${loc(x.cash)}</em></div>
    <div class="hi"><span>MONTHLY PAYMENT</span><b>${x.pay ? eur(x.pay) : '&ndash;'}</b><em>${x.pay ? 'At ' + x.rate.toFixed(2) + '% over ' + x.term + ' years' + loc(x.pay) : ''}</em></div></div>`;
  const figures = { title: 'YOUR MORTGAGE POSITION', cls: '', rows: [], extra: dial + stats };

  const keyDate = x.hi > 0
    ? { label: 'A SPANISH BANK COULD LEND YOU', text: Math.round(x.lo / 1000) === Math.round(x.hi / 1000) ? eur(r1k(x.hi)) : eur(r1k(x.lo)) + ' to ' + eur(r1k(x.hi)), sub: 'Over up to ' + x.termAvail + ' years, on a home of ' + eur(x.price) }
    : { label: 'A SPANISH BANK COULD LEND YOU', text: 'To be reviewed', sub: x.termAvail < M.term.min ? 'The loan would need repaying by about ' + M.term.ageEnd : 'Your income after existing payments leaves little room', state: 'bad' };

  /* how a Spanish bank sees you: one line per factor, with the points it earns */
  const why = [];
  why.push([x.dti <= M.dti.good ? 'ok' : x.dti <= M.dti.max ? 'q' : 'no', 'Debt to income ' + pct(x.dti) + ': all your loan payments, the new mortgage included, against your income' + (cu !== 'EUR' ? ' after a ' + M.buffer.foreign + '% currency buffer' : '') + '. Banks look for ' + M.dti.max + '% or less. ' + x.pDti + ' of ' + W.dti + ' points.']);
  why.push([x.cover >= 1 ? 'ok' : x.cover >= 0.8 ? 'q' : 'no', 'Cash: your savings of ' + eur(x.sav) + ' against ' + eur(r100(x.cash)) + ' needed' + (x.cover >= 1 ? ', covered.' : ', ' + eur(r100(x.cash - x.sav)) + ' short.') + ' ' + x.pCash + ' of ' + W.cash + ' points.']);
  why.push([x.termAvail >= 20 ? 'ok' : x.termAvail >= 10 ? 'q' : 'no', 'Age and term: up to ' + x.termAvail + ' years, repaid by about ' + M.term.ageEnd + '. ' + x.pTerm + ' of ' + W.term + ' points.']);
  why.push([x.pProf >= 13 ? 'ok' : 'q', 'Your profile: ' + (cu === 'EUR' ? 'income in euros' : 'income in ' + cu) + ', ' + (s.itype === 'self' ? 'self-employed' : s.itype === 'retired' ? 'pension or investment income' : 'employed') + ', ' + (resMain(s) ? 'a resident buying a main home' : s.purpose === 'invest' ? 'an investment purchase' : s.purpose === 'second' ? 'a second home' : 'moving to Spain') + '. ' + x.pProf + ' of ' + W.profile + ' points.']);

  /* try different numbers: sliders redraw only the parts marked data-lo */
  const pMax = Math.max(2000000, r5k(x.base * 2)), tMax = Math.max(M.term.min, x.termAvail);
  const slider = (key, label, val, min, max, step, out) => `<div class="st-sl"><label><span>${label}</span><b data-lo="lv-${key}">${out}</b></label><input type="range" data-live="${key}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label}"></div>`;
  const lvOut = `<div class="st-lvo" data-lo="lv-out">
    <div><span>Monthly payment</span><b>${x.pay ? eur(x.pay) : '&ndash;'}</b>${cu !== 'EUR' && x.pay ? `<em>${local(s, x.pay)}</em>` : ''}</div>
    <div><span>Cash you need</span><b>${eur(r100(x.cash))}</b><em>${short >= 0 ? 'Covered by your savings' : eur(r1k(-short)) + ' more than your savings'}</em></div>
    <div><span>Debt to income</span><b class="${x.dti <= M.dti.max ? '' : 'bad'}">${x.pay ? pct(x.dti) : '&ndash;'}</b><em>Banks look for ${M.dti.max}% or less</em></div>
    <div><span>Total interest</span><b>${eur(r1k(x.interest))}</b><em>Over ${x.term} years</em></div>
    <div><span>Total repaid</span><b>${eur(r1k(x.totalPaid))}</b><em>Loan of ${eur(r1k(x.loan))}${x.capped ? ', limited by income' : ''}</em></div>
    <div class="sc"><span>Your score</span><b>${x.score}</b><em>out of 100</em></div></div>`;
  const live = `<p class="st-lvh">Move the sliders. The payment, cash, score and the result above update as you go.</p><div class="st-sls">
    ${slider('lvPrice', 'Price of the home', x.price, 50000, pMax, 5000, eur(x.price))}
    ${slider('lvLtv', 'Mortgage, share of the price', x.ltvPick, 0, x.ltv[1], 5, x.ltvPick + '%, ' + eur(r1k(x.price * x.ltvPick / 100)))}
    ${slider('lvTerm', 'Term in years', x.term, M.term.min, tMax, 1, x.term + ' years')}
    ${slider('lvRate', 'Interest rate', x.rate, M.rate.min, M.rate.max, 0.05, x.rate.toFixed(2) + '%')}</div>${lvOut}
    <p class="st-src">Banks lend up to ${x.ltv[1]}% for ${resMain(s) ? 'a resident buying a main home' : s.purpose === 'invest' ? 'an investment' : 'buyers from abroad'}. ${M.rate.note}.</p>`;

  /* the cash you need, line by line */
  const kv = rows => `<div class="st-tblw"><table class="st-tbl"><tbody>${rows.map(r => `<tr class="${r[2] || ''}"><td>${r[0]}${r[3] ? `<em>${r[3]}</em>` : ''}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  /* the cash you need: one stacked bar showing where the money goes, then the parts as tiles, then savings against it */
  const dep = x.price - x.loan;
  const parts = [
    ['dep', 'Deposit', dep, Math.round(dep / x.price * 100) + '% of the price'],
    ['tax', x.isNew ? 'VAT and stamp duty' : 'Transfer tax (ITP)', x.tax, (Math.round(x.tax / x.price * 1000) / 10) + '%, the rate for ' + (x.tx.n || 'this region')],
    ['not', 'Notary and land registry', x.notary, 'For the purchase deed'],
    ['law', 'Lawyer', x.lawyer, 'Including VAT'],
    ['val', 'Bank valuation', x.valuation, 'Paid by you']
  ].filter(q => q[2] > 0);
  const tot = parts.reduce((t, q) => t + q[2], 0) || 1;
  const coverPct = Math.min(100, Math.round(x.sav / Math.max(1, x.cash) * 100));
  const cashHtml = `<div data-lo="cash">
    <div class="st-cash-top">
      <div><span>CASH YOU NEED, WITH ${Math.round(x.loan / x.price * 100)}% BORROWED</span><b>${eur(r100(x.cash))}</b><em>${cu !== 'EUR' ? 'About ' + local(s, x.cash) + '. ' : ''}${Math.round(dep / x.price * 100)}% deposit plus ${eur(r100(x.costs))} in taxes and fees</em></div>
      <div class="${short >= 0 ? 'ok' : 'short'}"><span>YOUR SAVINGS</span><b>${eur(r1k(x.sav))}</b><em>${short >= 0 ? eur(r1k(short)) + ' to spare' : eur(r1k(-short)) + ' short'}</em></div>
    </div>
    <div class="st-stack" role="img" aria-label="Where the cash goes">${parts.map(q => `<i class="${q[0]}" style="width:${Math.max(1.5, q[2] / tot * 100)}%"></i>`).join('')}</div>
    <div class="st-cash-tiles">${parts.map(q => `<div><span class="sw ${q[0]}"></span><div><span>${H.esc(q[1])}</span><b>${eur(q[2])}</b><em>${H.esc(q[3])}</em></div></div>`).join('')}</div>
    <div class="st-cover"><div class="t"><span>Your savings cover</span><b>${coverPct}%</b></div><div class="track"><s class="${short >= 0 ? 'ok' : 'short'}" style="width:${coverPct}%"></s></div></div>
    <p class="st-good"><b>Good to know:</b> since June 2019 the bank pays the mortgage's own notary, land registry, gestoría and stamp duty. You pay the valuation.</p>
  </div>`;

  /* renting against buying, in the chosen place */
  const buyM = x.pay + x.owning, diff = x.typ.rent - buyM;
  const rvb = `<div data-lo="rvb"><div class="st-rvb">
    <div><span>BUYING, EACH MONTH</span><b>${eur(buyM)}</b><em>Mortgage ${eur(x.pay)} and owning costs ${eur(x.owning)}</em></div>
    <div><span>RENTING, EACH MONTH</span><b>${eur(x.typ.rent)}</b><em>A typical ${home(s).n.charAt(0).toLowerCase() + home(s).n.slice(1)} ${H.esc(inPlace(p))}</em></div></div>
    <p class="st-rvbl ${diff >= 0 ? 'save' : 'cost'}">${diff >= 0 ? 'You save ' + eur(diff) + ' a month by buying here' : 'Renting is ' + eur(-diff) + ' a month less than buying here'}</p>
    <p class="st-src">Buying also ties up ${eur(r100(x.cash))} in cash, and taxes and fees of ${eur(r1k(x.costs))} are not recovered if you sell. Typical rent and prices from Idealista, ${D.asOf || 'October 2026'}.</p></div>`;

  const extraCards = [
    { title: 'TRY DIFFERENT NUMBERS', html: live },
    { title: 'THE CASH YOU NEED', html: cashHtml },
    { title: 'RENT OR BUY IN ' + p.toUpperCase(), html: rvb }
  ];

  const watch = [];
  if (cu !== 'EUR') watch.push(['Income in ' + cu, 'Banks reduce foreign-currency income by about ' + M.buffer.foreign + '%, and some only lend to buyers paid in euros. Your payment in ' + cu + ' will also move with the exchange rate.']);
  if ((s.age || 0) >= 55) watch.push(['Age and term', 'Most lenders want the loan repaid by about ' + M.term.ageEnd + ', so the term here is ' + x.termAvail + ' years. A shorter term raises the monthly payment.']);
  if (s.itype === 'self') watch.push(['Self-employed income', 'Banks usually want two to three years of accounts and tax returns, and may average or discount variable income.']);
  if (s.itype === 'retired') watch.push(['Pension income', 'Pensions, Social Security and investment income can all count. Bring recent statements for each source.']);
  if (s.purpose === 'invest') watch.push(['Investment property', 'Many banks lend less on homes bought to rent out, rarely count rental income in full, and holiday rental licences vary by region.']);
  if (s.purpose === 'main' && s.res !== 'yes') watch.push(['Moving to Spain', 'Until you are resident, expect non-resident terms of about 60% to 70%. Some banks offer more once you are resident and established in Spain.']);
  watch.push(['Lower of price and valuation', 'Banks lend on the lower of the price and their own valuation. If the valuation comes in low, you need more cash.']);
  watch.push(['Before you sign', 'You receive a binding offer and have at least 10 days to review it, with a free notary check. Compare the total cost (APR) with and without linked products.']);
  watch.push(['Get ready early', 'Your NIE and a Spanish bank account come first.' + (s.from === 'us' ? ' Holding Spanish accounts may also bring US FBAR reporting.' : '')]);

  const page = T.svcUrl('mortgages', ctx.market);
  const steps = [
    { title: 'Book a mortgage call', text: 'We go through your numbers, then introduce you to a Bank of Spain regulated broker who matches you with the lender most likely to say yes.', url: ctx.callUrl, button: 'Book a Strategy Call', primary: true },
    { title: 'Read Mortgages Made Simple', text: 'How Spanish mortgages work for buyers from abroad, step by step.', url: ctx.guideUrl, button: 'Read the guide', guide: 'Mortgages Made Simple' },
    { title: 'Get an agreement in principle', text: 'An agreement in principle shows sellers your finance is in place, so you can move quickly when you find the home. Ask for the application form and we email it to you.', url: APPLY, button: 'Request the Application Form', guide: 'Mortgage Application', guideUrl: APPLY, cover: 'MOR-guide-application.jpg', verb: 'Start here' }
  ];
  steps.push({ cross: 'buying' });
  if (s.from !== 'eu' && s.purpose === 'main') steps.push({ cross: 'visa' });
  steps.push({ title: 'Build your whole Spain plan', text: 'Your mortgage alongside your visa, places, homes and costs, in one plan.', url: ctx.planUrl, button: 'Build My Spain Plan', msp: true });

  return {
    level, verdict: { label: V[0], title: V[1], colour: V[2] },
    summary: 'A ' + home(s).n.charAt(0).toLowerCase() + home(s).n.slice(1) + (home(s).n.includes(',') ? ',' : '') + ' ' + inPlace(p) + ' at ' + eur(x.price) + ', ' + (s.purpose === 'invest' ? 'as an investment' : s.purpose === 'second' ? 'as a second home' : 'as your main home') + '. Score ' + x.score + ' out of 100.',
    figures, keyDate, why, watch, extraCards, steps,
    emailExtras: [
      { title: 'YOUR MORTGAGE POSITION', items: ['Readiness score: ' + x.score + ' out of 100 (' + x.bandName.toLowerCase() + ')', 'Indicative loan: ' + eur(r1k(x.lo)) + ' to ' + eur(r1k(x.hi)), 'Monthly payment: ' + eur(x.pay) + ' at ' + x.rate.toFixed(2) + '% over ' + x.term + ' years', 'Debt to income: ' + pct(x.dti)] },
      { title: 'THE CASH YOU NEED', items: ['Deposit: ' + eur(r1k(x.price - x.loan)), x.taxLabel + ': ' + eur(x.tax), 'Notary and land registry: ' + eur(x.notary), 'Lawyer, including VAT: ' + eur(x.lawyer), 'Bank valuation: ' + eur(x.valuation), 'Cash you need: ' + eur(r100(x.cash)), 'Your savings: ' + eur(x.sav)] },
      { title: 'RENT OR BUY IN ' + p.toUpperCase(), items: ['Buying each month: ' + eur(buyM), 'Renting each month: ' + eur(x.typ.rent), diff >= 0 ? 'You save ' + eur(diff) + ' a month by buying' : 'Renting is ' + eur(-diff) + ' a month less'] }
    ],
    sample: [['SCORE', x.score + ' out of 100', 'o'], ['LOAN', x.hi > 0 ? range(x.lo, x.hi) : 'To review'], ['CASH YOU NEED', eur(r100(x.cash)) + ', with ' + Math.round(x.loan / x.price * 100) + '% borrowed'], ['MONTHLY', x.pay ? eur(x.pay) : '-']],
    card: { figure: x.score + '/100', after: 'readiness', sub: 'Loan ' + (x.hi > 0 ? range(x.lo, x.hi) : 'to review') + ' on ' + eur(x.price) + ' in ' + p + '.' },
    fine: 'Indicative only, not a mortgage offer or financial advice. Lenders apply their own criteria and lend on the lower of the price and their valuation. Assumptions: loan to value ' + M.ltv.main.join('% to ') + '% for buyers from abroad and second homes, up to ' + M.ltv.resMain[1] + '% for a resident\'s main home, ' + M.ltv.invest.join('% to ') + '% for investment; all loan payments up to ' + M.dti.max + '% of net income; a ' + M.buffer.foreign + '% buffer on income in another currency; terms up to ' + M.term.other + ' years (' + M.term.resMain + ' for a resident\'s main home) ending by about ' + M.term.ageEnd + '. The score is Sandtons\' own guide to how a bank may see you, not a bank or credit score. Purchase taxes are the general rates for ' + (x.tx.n || 'the region') + '. Euribor ' + M.rate.euribor + '% (' + M.rate.euriborDate + '). Sources: ' + M.sources + '. Version ' + M.version + '. ' + M.status + '.',
    fields: { from: s.from, purpose: s.purpose, resident: s.res, area: s.area, town: town(s) ? town(s).n : '', home: s.home, price: Math.round(x.price), applicants: s.applicants, age: s.age, income_cur: cu, income: s.inc, income_type: s.itype, debts: s.noDebts ? 0 : s.debts, savings: s.sav, score: x.score, loan_lo: Math.round(x.lo), loan_hi: Math.round(x.hi), cash_needed: Math.round(x.cash), payment: Math.round(x.pay), dti: Math.round(x.dti), rent_typical: x.typ.rent, verdict: level }
  };
}

T.define({
  id: 'mortgage', anchor: 'mortgage-check', name: 'Mortgage Readiness Score', label: 'MORTGAGE READINESS SCORE', resultLabel: 'YOUR MORTGAGE POSITION',
  category: 'MORTGAGES', heroImg: 'MOR-01-hero.jpg', guideCover: 'MSP-guide-mortgages.jpg', goLine: 'Here is your mortgage position.', heroPos: '62% 40%', resultPos: '62% 40%',
  askResult: ['Can I get a Spanish mortgage as a non-resident?', 'What happens on a strategy call?'],
  heroTitle: 'What Could a Spanish Bank Lend You?', startCta: 'Check My Mortgage', time: 'About 3 minutes.',
  ticks: [['What could you borrow?', 'Your loan range, the cash you need and the monthly payment.'], ['Your score out of 100', 'How a Spanish bank is likely to see you.'], ['Rent or buy?', 'Owning against renting where you want to live.']],
  cardLine: 'What a Spanish bank could lend you, the cash you need, your monthly payment and a score out of 100.', cardCta: 'Check My Mortgage',
  defaultCall: 'https://scheduler.zoom.us/sandtons/mortgages-made-simple-spain-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Sandtons-Mortgages-Made-Simple.pdf',
  fresh: () => ({ kind: null, purpose: null, res: null, life: null, area: null, town: null, home: null, price: null, applicants: null, age: null, inc: null, cur: null, itype: null, debts: null, noDebts: false, sav: null, lvPrice: 0, lvLtv: null, lvTerm: 0, lvRate: 0 }),
  /* a property listing can open the tool with its price: ?price=450000 */
  fromUrl(s, q) { const v = parseInt(q.get('price') || '', 10); if (v > 0 && !s.price) s.price = v; },
  carry(s, m) {
    let n = 0;
    if (m.life && m.life.length && !s.life) { const l = m.life.find(v => LIFE.some(x => x[0] === v)); if (l) { s.life = l; n++; } }
    return n;
  },
  onPick(s, key, v) {
    if (key === 'from' && !s.cur) s.cur = CUR0[v];
    if (key === 'from') s.cur = CUR0[v];
    if (key === 'life') { s.area = v === 'spain' ? 'spain' : null; s.town = null; }
    if (key === 'area') s.town = null;
    if (key === 'home' && !s.kind) s.kind = v === 'nb' ? 'new' : null;
    if (['purpose', 'res', 'area', 'town', 'home', 'kind', 'price', 'age', 'inc', 'cur', 'debts', 'sav'].includes(key)) { s.lvPrice = 0; s.lvLtv = null; s.lvTerm = 0; s.lvRate = 0; }
  },
  steps: [
    { id: 'from', ask: ['Can foreigners get a mortgage in Spain?', 'Do I need to be resident?'], title: 'Where do you live now?', sub: 'Banks treat buyers from abroad differently, and look at the currency you are paid in.', body: (s, U) => U.from(), ok: s => !!s.from },
    { id: 'purpose', ask: ['Can I rent out a home with a mortgage?', 'What is a second home mortgage?'], title: 'What is the home for?', sub: 'Banks lend different amounts for each.',
      body: (s, U) => U.opts('purpose', PURPOSE) + U.sub('Will you be resident in Spain when you buy?', U.opts('res', RES, true)), ok: s => !!s.purpose && !!s.res },
    { id: 'where', ask: ['Which areas are best value?', 'Do banks lend less in some areas?'], title: 'Where in Spain?', sub: 'We use typical prices and rents for the place, and its purchase taxes.',
      body: (s, U) => {
        let h = U.opts('life', LIFE);
        if (s.life && s.life !== 'spain') {
          const list = Object.entries(D.areas).filter(e => e[1].life.includes(s.life)).sort((a, b) => a[1].n.localeCompare(b[1].n)).map(e => [e[0], e[1].n, '']);
          h += U.sub('Which area?', U.opts('area', list, true));
          const t = towns(s);
          if (t) h += U.sub('Which town or district?', U.opts('town', t.map((x, i) => [i, x.n]).concat([['all', 'Anywhere in ' + area(s).n, 'The area average']]), true));
        }
        return h;
      },
      ok: s => s.life === 'spain' || (!!s.area && (!towns(s) || s.town !== null)) },
    { id: 'home', ask: ['How big is a typical Spanish apartment?', 'Do banks lend on new builds?'], title: 'What are you looking to buy?', sub: s => 'We use a typical price for ' + place(s) + '. Change it if you have one in mind.',
      body: (s, U) => U.opts('home', Object.entries(D.homes).map(e => [e[0], e[1].n, 'About ' + e[1].m2 + ' m²'])) + (s.home ? U.sub('Resale or new build?', U.opts('kind', [['resale', 'Resale', 'Transfer tax (ITP)'], ['new', 'New build', 'VAT and stamp duty']], true)) + U.sub('Price of the home', U.money('price', 'Typical ' + eur(typical(s).price) + '. Leave blank to use it', typical(s).price.toLocaleString('en-GB'), [], '€')) : ''),
      ok: s => !!s.home && !!s.kind },
    { id: 'who', ask: ['Can two of us apply together?', 'Is there an age limit for a Spanish mortgage?'], title: 'Who is applying?', sub: 'Banks add incomes together, and want the loan repaid by about ' + M.term.ageEnd + '.',
      body: (s, U) => U.opts('applicants', [[1, 'Just me'], [2, 'Two of us']], true) + U.sub('Age of the oldest applicant', U.money('age', 'Age in years', '45', [], '')),
      ok: s => !!s.applicants && s.age >= 18 && s.age <= 90, check: s => s.age < 18 || s.age > 90 ? 'Please check the age.' : '' },
    { id: 'income', ask: ['Which income do Spanish banks count?', 'How do banks treat dollar income?'], title: 'What is your income each month?', sub: 'After tax, for everyone applying.',
      body: (s, U) => U.opts('cur', M.currencies.map(c => [c[0], c[1]]), true) + U.sub('Net income each month', U.money('inc', 'After tax, in ' + cur(s), '8,000', [], sym(s))) + U.sub('Main type of income', U.opts('itype', ITYPE)),
      note: s => s.inc && cur(s) !== 'EUR' ? 'About ' + eur(toE(s, s.inc)) + ' a month.' : '',
      ok: s => s.inc > 0 && !!s.itype },
    { id: 'debts', ask: ['Do banks count my mortgage at home?', 'Do credit cards count?'], title: 'What loans do you pay each month?', sub: 'A mortgage you keep at home, car loans and other credit.',
      body: (s, U) => U.money('debts', 'Each month, in ' + cur(s), '1,200', [], sym(s)) + U.flag('noDebts', 'I have no loan payments'),
      ok: s => s.noDebts || (s.debts != null && s.debts >= 0) },
    { id: 'savings', ask: ['How much deposit do I need in Spain?', 'What are the buying costs?'], title: 'How much can you put in?', sub: 'Savings for the deposit and buying costs, after keeping a reserve.',
      body: (s, U) => U.money('sav', 'Savings, in ' + cur(s), '200,000', [], sym(s)),
      note: s => s.sav && cur(s) !== 'EUR' ? 'About ' + eur(toE(s, s.sav)) + '.' : '',
      ok: s => s.sav > 0 }
  ],
  analyse,
  examples: [
    { name: 'Marek and Ania', who: 'From Kraków, a sea-front apartment in El Campello', img: 'MSP-11-persona-marek-ania.jpg?v=84', st: { from: 'eu', cur: 'EUR', purpose: 'main', res: 'moving', life: 'coastal', area: 'costa-blanca', town: 'all', kind: 'resale', home: 'a3', price: 750000, applicants: 2, age: 44, inc: 11000, itype: 'employed', debts: 0, noDebts: true, sav: 470000, lvLtv: 50 } },
    { name: 'Dan and Lisa', who: 'From Amsterdam, a villa in Palma', img: 'MSP-05-persona-dan-lisa.jpg?v=84', st: { from: 'eu', cur: 'EUR', purpose: 'main', res: 'yes', life: 'island', area: 'mallorca', town: 1, kind: 'resale', home: 'vl', price: 1400000, applicants: 2, age: 48, inc: 16000, itype: 'self', debts: 0, noDebts: true, sav: 600000, lvLtv: 70, lvTerm: 25 } },
    { name: 'Sara and Axel', who: 'From London, an apartment in Madrid', img: 'MSP-04-persona-sara-axel-poppy.jpg?v=84', st: { from: 'uk', cur: 'GBP', purpose: 'main', res: 'moving', life: 'city', area: 'madrid-city', town: 'all', kind: 'resale', home: 'a3', price: 650000, applicants: 2, age: 41, inc: 9500, itype: 'employed', debts: 600, sav: 300000 } },
    { name: 'Gary and Siobhan', who: 'From Cork, a lock-up-and-leave apartment in Lanzarote', img: 'MSP-14-persona-gary-siobhan.jpg?v=84', st: { from: 'eu', cur: 'EUR', purpose: 'second', res: 'no', life: 'island', area: 'lanzarote', kind: 'resale', home: 'a2', price: 480000, applicants: 2, age: 50, inc: 8500, itype: 'employed', debts: 900, sav: 240000, lvLtv: 60 } },
    { name: 'Jason', who: 'From Seattle, his first apartment in Valencia', img: 'MSP-18-persona-jason.jpg?v=84', st: { from: 'us', cur: 'USD', purpose: 'main', res: 'yes', life: 'city', area: 'valencia-city', town: 1, kind: 'resale', home: 'a2', price: 350000, applicants: 1, age: 36, inc: 7000, itype: 'employed', debts: 400, sav: 130000 } },
    { name: 'Kevin and Laura', who: 'From Calgary, an off-plan apartment in Málaga', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', cur: 'CAD', purpose: 'main', res: 'moving', life: 'city', area: 'malaga-city', town: 2, kind: 'new', home: 'nb', price: 520000, applicants: 2, age: 38, inc: 15000, itype: 'employed', debts: 900, sav: 420000, lvLtv: 65 } }
  ]
});
})();
