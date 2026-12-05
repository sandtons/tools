/* Buying Costs Calculator: every tax and fee on a Spanish home, resale or new build, region by region.
   Taxes come from the shared tax table in cost-data.json (also used by Cost of Living and the Mortgage Readiness Score);
   notary and registry follow the official fee scales; everything else from buying-data.json.
   A listing can open it with ?price=450000. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const B = (C.buying || {}).data, D = (C.cost || {}).data, M = (C.mortgage || {}).data;
if (!B || !D || !window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H, eur = H.eur;

const KIND = [['resale', 'A resale home', 'Bought from its owner. You pay transfer tax (ITP)'], ['new', 'A new build', 'First sale by the developer. You pay VAT and stamp duty'], ['both', 'Not sure yet', 'Show me both, side by side']];
const LIFE = [['coastal', 'Coastal living', ''], ['city', 'City living', ''], ['island', 'Island living', ''], ['interior', 'Interior living', ''], ['spain', 'Not decided yet', 'Use typical Spanish rates']];
const PURPOSE = [['main', 'My main home in Spain', 'Some regions have lower rates'], ['second', 'A second home', ''], ['invest', 'An investment', '']];
const FIN = [['cash', 'In cash', ''], ['mortgage', 'With a mortgage', '']];

const r10 = v => Math.round(v / 10) * 10, r5k = v => Math.round(v / 5000) * 5000, r100 = v => Math.round(v / 100) * 100;
const pc = v => (Math.round(v * 10) / 10).toLocaleString('en-GB') + '%';
const area = s => s.area === 'spain' ? D.spainAll : D.areas[s.area];
const towns = s => (s.area !== 'spain' && area(s) && area(s).towns) || null;
const town = s => towns(s) && typeof s.town === 'number' ? towns(s)[s.town] : null;
const place = s => town(s) ? town(s).n : area(s) ? area(s).n : 'Spain';
const inPlace = p => (/^Costa /.test(p) ? 'on the ' : 'in ') + p;
const home = s => D.homes[s.home] || D.homes.a2;
const lc = t => t.charAt(0).toLowerCase() + t.slice(1);
const typical = s => { const a = area(s) || D.spainAll, h = home(s), t = town(s); return r5k(((t && t.sale) || a.sale) * h.m2 * h.sale); };
const price = s => s.price > 0 ? s.price : typical(s);
const region = s => (area(s) || D.spainAll).r;

/* official fee scales: a fixed amount, then per mil on each band */
function scaleFee(sc, v) {
  let t = sc.fixed;
  for (let i = 0; i < sc.bands.length; i++) { const lo = sc.bands[i][0], hi = i + 1 < sc.bands.length ? sc.bands[i + 1][0] : Infinity; if (v > lo) t += (Math.min(v, hi) - lo) * sc.bands[i][1] / 1000; }
  if (sc.max) t = Math.min(t, sc.max);
  return (t + sc.extras) * (1 + sc.vat / 100);
}

/* every cost for one price, region and kind of home */
window.SandtonsBuyCosts = (r, kind, p, fin) => costs(r, kind, p, fin);
function costs(r, kind, p, fin) {
  const tx = D.tax[r] || D.tax.esp, lines = [];
  if (kind === 'new') {
    const ajd = tx.ajdHigh && p >= tx.ajdHigh[0] ? tx.ajdHigh[1] : tx.ajd;
    lines.push(['vat', (tx.vatName || 'VAT') + ' ' + tx.vat + '%', p * tx.vat / 100, 'On the price, paid to the developer']);
    lines.push(['ajd', 'Stamp duty (AJD) ' + ajd + '%', p * ajd / 100, 'Regional tax on the deed']);
  } else {
    const itp = H.scale(tx.itp, p, tx.whole);
    lines.push(['itp', 'Transfer tax (ITP) ' + pc(itp / p * 100), itp, tx.itp.length > 1 ? (tx.whole ? 'One rate on the whole price, set by its band' : 'Charged band by band, like income tax') : 'A single rate in ' + tx.n]);
  }
  lines.push(['not', 'Notary', scaleFee(B.notary, p), 'Official fee scale, with VAT']);
  lines.push(['reg', 'Land registry', scaleFee(B.registry, p), 'Official fee scale, with VAT']);
  lines.push(['law', 'Lawyer', Math.max(B.lawyer.min, p * B.lawyer.pct / 100) * (1 + B.lawyer.vat / 100), 'About ' + B.lawyer.pct + '% plus VAT']);
  if (fin === 'mortgage') lines.push(['val', 'Bank valuation', B.valuation, 'The bank pays the rest of the mortgage costs']);
  else lines.push(['ges', 'Gestoría', B.gestoria.fee * (1 + B.gestoria.vat / 100), 'Often included by your lawyer']);
  const total = lines.reduce((t, l) => t + l[2], 0), tax = lines.filter(l => ['vat', 'ajd', 'itp'].includes(l[0])).reduce((t, l) => t + l[2], 0);
  return { tx, lines, total, tax, fees: total - tax };
}

/* reduced rates the buyer may qualify for: computed only where the rule is simple, otherwise described */
function reduced(s, r, p, kind) {
  const tx = D.tax[r] || {}, out = [];
  if (s.purpose !== 'main' || kind !== 'resale' || !tx.reduced) return out;
  const gen = H.scale(tx.itp, p, tx.whole);
  tx.reduced.forEach(x => {
    if (x.who === 'young' && s.young !== 'yes') return;
    let amt = null;
    if (x.rate && x.cap) amt = x.over ? Math.min(p, x.cap) * x.rate / 100 + Math.max(0, p - x.cap) * x.over / 100 : (p <= x.cap ? p * x.rate / 100 : null);
    if (x.bonus && x.cap) amt = p <= x.cap ? gen * (1 - x.bonus / 100) : null;
    if (x.cap && !x.over && p > x.cap) return; /* over the price limit: this rate does not apply */
    out.push({ text: x.text, saving: amt != null ? gen - amt : null, income: !!x.income, fits: amt != null || !x.cap });
  });
  return out;
}

function analyse(s, ctx) {
  const p = price(s), r = region(s), pl = place(s), fin = s.fin || 'cash', primary = s.kind === 'new' ? 'new' : 'resale', both = s.kind === 'both';
  const c = costs(r, primary, p, fin), other = costs(r, primary === 'new' ? 'resale' : 'new', p, fin);
  const share = c.total / p * 100;
  const ltv = fin === 'mortgage' ? (s.ltv || 70) : 0, loan = p * ltv / 100;
  const cash = p - loan + c.total;
  const h = home(s), homeWord = lc(h.n), red = reduced(s, r, p, primary);

  const COL = { itp: 'tax', vat: 'tax', ajd: 'ajd', not: 'not', reg: 'reg', law: 'law', val: 'val', ges: 'val' };
  const stack = `<div class="st-stack" role="img" aria-label="Where the money goes">${c.lines.map(l => `<i class="${COL[l[0]]}" style="width:${Math.max(1.5, l[2] / c.total * 100)}%"></i>`).join('')}</div>`;
  const tiles = `<div class="st-cash-tiles">${c.lines.map(l => `<div><span class="sw ${COL[l[0]]}"></span><div><span>${H.esc(l[1])}</span><b>${eur(l[2])}</b><em>${H.esc(l[3])}</em></div></div>`).join('')}</div>`;
  const top = `<div class="st-cash-top">
      <div class="ok"><span>${fin === 'mortgage' ? 'CASH NEEDED, WITH A ' + ltv + '% MORTGAGE' : 'CASH NEEDED IN TOTAL'}</span><b>${eur(r100(cash))}</b><em>${fin === 'mortgage' ? 'Deposit ' + eur(r100(p - loan)) + ' plus taxes and fees' : 'The price plus taxes and fees'}</em></div>
      <div><span>TAXES AND FEES</span><b>${eur(r100(c.total))}</b><em>${pc(share)} on top of the price. Taxes ${eur(r100(c.tax))}, fees ${eur(r100(c.fees))}</em></div></div>`;
  const figures = { title: 'YOUR BUYING COSTS', cls: '', rows: [], extra: top + stack + tiles };

  const keyDate = { label: fin === 'mortgage' ? 'CASH NEEDED TO COMPLETE, WITH A ' + ltv + '% MORTGAGE' : 'CASH NEEDED TO COMPLETE', text: eur(r100(cash)), sub: (fin === 'mortgage' ? 'Your deposit plus ' : 'The price plus ') + eur(r100(c.total)) + ' in taxes and fees (' + pc(share) + '), ' + (primary === 'new' ? 'a new build' : 'a resale home') + ' ' + inPlace(pl) };

  /* why: how the tax works here */
  const tx = c.tx, why = [];
  if (primary === 'resale') {
    why.push(['q', tx.itp.length > 1 ? 'Transfer tax ' + inPlace(tx.n).replace(/^in the /, 'in the ') + ' rises with the price: ' + tx.itp.map((b, i) => b[1] + '%' + (i + 1 < tx.itp.length ? ' to ' + eur(tx.itp[i + 1][0]) : ' above')).join(', ') + (tx.whole ? ', with one rate on the whole price.' : ', charged band by band.') : 'Transfer tax in ' + tx.n.replace(/^the /, 'the ') + ' is ' + tx.itp[0][1] + '% of the price.']);
    why.push(['q', 'The tax is charged on the higher of the price and the Catastro reference value. If the reference value is higher, you pay more. We check it before you sign.']);
  } else {
    why.push(['q', 'New builds pay ' + (tx.vatName || 'VAT') + ' of ' + tx.vat + '% instead of transfer tax, plus stamp duty (AJD) of ' + (tx.ajdHigh && p >= tx.ajdHigh[0] ? tx.ajdHigh[1] : tx.ajd) + '% ' + inPlace(tx.n) + '.']);
  }
  const diff = other.total - c.total;
  why.push([diff >= 0 ? 'ok' : 'q', (primary === 'new' ? 'A resale home' : 'A new build') + ' at the same price would cost ' + eur(r100(Math.abs(diff))) + (diff >= 0 ? ' more' : ' less') + ' in taxes and fees here.']);
  red.forEach(x => why.push(['ok', 'As your main home you may pay less: ' + x.text + (x.saving ? ', saving about ' + eur(r100(x.saving)) + ' here' : '') + '.' + (x.income ? ' We check the income limit.' : '')]));
  if (s.purpose === 'main' && primary === 'resale' && !red.length && tx.reduced) why.push(['q', 'Reduced rates for a main home ' + inPlace(tx.n) + ' depend on age, family or income. We check what applies to you.']);
  if (s.purpose === 'invest') why.push(['q', 'Letting it to holidaymakers? From 1 December 2026, stays of up to 30 nights carry 10% VAT, and in stressed rental zones councils can add 50% to 150% to the IBI on tourist flats. You need a regional tourist licence.']);
  if (fin === 'mortgage') why.push(['ok', 'With a mortgage, the bank pays its own notary, registry, gestoría and stamp duty. You pay the valuation.']);

  /* resale against new build */
  /* resale against new build: two cards, bars on one scale, the difference between them */
  const cRes = primary === 'resale' ? c : other, cNew = primary === 'new' ? c : other;
  const vmax = Math.max(cRes.total, cNew.total), cheaper = cNew.total < cRes.total ? 'new' : 'resale', gap = Math.abs(cNew.total - cRes.total);
  const TAXK = ['itp', 'vat', 'ajd'];
  const col = (k, cc) => {
    const tl = cc.lines.filter(l => TAXK.includes(l[0])), fl = cc.lines.filter(l => !TAXK.includes(l[0]));
    return `<div class="col${k === cheaper ? ' win' : ''}${k === primary ? ' mine' : ''}">
      <div class="hd"><span>${k === 'new' ? 'NEW BUILD' : 'RESALE'}</span>${k === cheaper ? '<i>COSTS LESS HERE</i>' : ''}</div>
      <p class="sub">${k === 'new' ? 'First sale by a developer' : 'Bought from its owner'}</p>
      <b class="big">${eur(cc.total)}</b><p class="pc">${pc(cc.total / p * 100)} on top of the price</p>
      <div class="vbar">${cc.lines.map(l => `<i class="${COL[l[0]]}" style="width:${l[2] / vmax * 100}%"></i>`).join('')}</div>
      <div class="grp"><div class="gh"><span>Taxes</span><b>${eur(cc.tax)}</b></div>${tl.map(l => `<div class="ln"><span class="sw ${COL[l[0]]}"></span><i>${H.esc(l[1])}</i><s>${eur(l[2])}</s></div>`).join('')}</div>
      <div class="grp"><div class="gh"><span>Fees</span><b>${eur(cc.fees)}</b></div>${fl.map(l => `<div class="ln"><span class="sw ${COL[l[0]]}"></span><i>${H.esc(l[1])}</i><s>${eur(l[2])}</s></div>`).join('')}</div>
    </div>`;
  };
  const vs = `<div class="st-vs2">${col('resale', cRes)}<div class="mid"><b>${eur(gap)}</b><span>${cheaper === 'resale' ? 'more for a new build' : 'more for a resale home'}</span></div>${col('new', cNew)}</div>
    <div class="st-vsn"><div><b>Resale</b><span>Check the Catastro reference value, debts on the home and the licence before you pay a deposit.</span></div><div><b>New build</b><span>A 10-year structural guarantee, and every payment before completion covered by a bank guarantee.</span></div></div>`;

  /* the same home across Spain */
  const regs = B.compare.filter(k => D.tax[k]).map(k => [k, costs(k, primary, p, fin)]).sort((a, b) => a[1].total - b[1].total);
  if (!regs.some(x => x[0] === r) && D.tax[r]) regs.push([r, c]);
  const mx = Math.max.apply(null, regs.map(x => x[1].total)), mn = Math.min.apply(null, regs.map(x => x[1].total)) * 0.6;
  const acrossHtml = `<div class="st-bars">${regs.map(x => `<div class="row${x[0] === r ? ' me' : ''}"><span>${H.esc(D.tax[x[0]].n.replace(/^the /, '').replace(/^./, ch => ch.toUpperCase()))}</span><div class="track"><div class="fill ${x[0] === r ? '' : 'need'}" style="width:${Math.max(4, Math.round((x[1].total - mn) / Math.max(1, mx - mn) * 100))}%"></div></div><b>${eur(r100(x[1].total))}</b></div>`).join('')}</div><p class="st-src">Taxes and fees on ${eur(p)}, ${primary === 'new' ? 'new build' : 'resale'}, ${fin === 'mortgage' ? 'with a mortgage' : 'in cash'}, at each region's general rates.</p>`;

  /* what the budget buys */
  const life = s.life && s.life !== 'spain' ? s.life : null;
  let areasList = Object.entries(D.areas).filter(e => !life || e[1].life.includes(life));
  const mine = s.area && s.area !== 'spain' ? [s.area] : [];
  areasList = mine.map(k => [k, D.areas[k]]).concat(areasList.filter(e => !mine.includes(e[0])).sort((a, b) => a[1].sale - b[1].sale).filter((e, i, arr) => i % Math.max(1, Math.floor(arr.length / 4)) === 0).slice(0, 4));
  const buysHtml = `<div class="st-prices fit">${areasList.map(e => { const m2 = Math.round(p / e[1].sale); return `<div${e[0] === s.area ? ' class="me"' : ''}><span>${H.esc(e[1].n)}</span><b>${m2} m²</b><em>At about ${eur(e[1].sale)} per m²</em></div>`; }).join('')}</div><p class="st-src">Average asking prices per m² from Idealista, ${D.asOf || 'October 2026'}. Homes vary street by street.</p>`;

  const extraCards = [
    { title: 'RESALE OR NEW BUILD, SAME PRICE', html: vs },
    { title: 'THE SAME HOME ACROSS SPAIN', html: acrossHtml },
    { title: 'WHAT ' + eur(p) + ' BUYS', html: buysHtml }
  ];

  /* new build: when you pay */
  if (primary === 'new') {
    const st = B.stages, vat = c.tx.vat / 100, ajdL = c.lines.find(l => l[0] === 'ajd');
    const pay = [
      ['Reservation', st.reservation, 'To take the home off the market'],
      ['Purchase contract', p * st.contractPct / 100 - st.reservation, 'About ' + st.contractPct + '% of the price, less the reservation'],
      ['During the build', p * st.buildPct / 100, 'Often in instalments'],
      ['At completion', p * (100 - st.contractPct - st.buildPct) / 100, fin === 'mortgage' ? 'The balance. Your mortgage of ' + eur(loan) + ' pays ' + (loan >= p * (100 - st.contractPct - st.buildPct) / 100 ? 'all of it' : 'part of it') : 'The balance']
    ];
    extraCards.push({ title: 'WHEN YOU PAY, OFF PLAN', html: `<ol class="st-tl">${pay.map((x, i) => `<li><span class="n">${i + 1}</span><div><b>${x[0]}: ${eur(r100(x[1]))}</b><em>${x[2]}. Plus ${c.tx.vatName || 'VAT'} of ${eur(r100(x[1] * vat))}${i === 3 && ajdL ? ', stamp duty of ' + eur(ajdL[2]) + ' and the fees' : ''}</em></div></li>`).join('')}</ol><p class="st-src">${H.esc(st.note)}.</p>` });
  }

  /* after you buy, each year */
  const ibi = p * D.running.ibiPct / 100, comm = h.m2 * D.running.community[h.kind] * 12, ins = h.m2 * D.running.insurePerM2 * 12;
  const nonRes = s.purpose !== 'main', irnr = nonRes ? p * B.annual.catastralShare * B.annual.imputed / 100 * (s.from === 'eu' ? B.annual.irnr.eu : B.annual.irnr.other) / 100 : 0;
  const yr = [['IBI (council tax)', ibi, 'About ' + D.running.ibiPct + '% of the price'], ['Community fees', comm, h.kind === 'villa' ? 'Lower for a villa' : 'For a ' + homeWord], ['Home insurance', ins, 'Buildings and contents']]
    .concat(nonRes ? [['Non-resident income tax', irnr, 'On an imputed income, even if you never rent it out. 2026 rate; from 2027 it rises on pricier homes']] : []);
  extraCards.push({ title: 'AFTER YOU BUY, EACH YEAR', html: `<div class="st-prices fit">${yr.map(x => `<div><span>${x[0]}</span><b>${eur(r10(x[1]))}</b><em>${x[2]}</em></div>`).join('')}</div><p class="st-src">About ${eur(r10(yr.reduce((t, x) => t + x[1], 0)))} a year in all, estimated. ${nonRes ? H.esc(B.annual.note) + '.' : ''}</p>` });

  const watch = [
    ['Before you pay a deposit', 'Have your lawyer check the land registry (nota simple), debts on the home, the licence and the Catastro reference value before you sign anything or pay.'],
    primary === 'new' ? ['Off-plan guarantees', 'Every payment before completion must be covered by a bank guarantee or insurance. Do not pay without one.'] : ['Charges that pass with the home', 'Unpaid IBI and community fees can follow the home. Ask the seller for certificates showing they are paid.'],
    ['Your NIE and a Spanish bank account', 'You need both to buy. Allow a few weeks for the NIE.'],
    s.from !== 'eu' ? ['Paying from abroad', 'Move the money through a specialist, not your bank, and keep proof of where it came from: the notary and bank will ask.'] : ['Proof of funds', 'The notary and bank will ask where the money came from. Keep the paperwork.']
  ];

  const steps = [
    { title: 'Book a buying call', text: 'We check the home, the taxes that apply to you and every cost before you commit.', url: ctx.callUrl, button: 'Book a Strategy Call', primary: true },
    { title: 'Read Buying Property Made Simple', text: 'Resale or new build, the buying journey step by step, and how we protect you.', url: ctx.guideUrl, button: 'Read the guide', guide: 'Buying Property Made Simple' }
  ];
  steps.push({ cross: 'mortgages' });
  steps.push({ cross: 'nie' });
  steps.push({ title: 'Build your whole Spain plan', text: 'Your purchase alongside your visa, places, costs and the move itself, in one plan.', url: ctx.planUrl, button: 'Build My Spain Plan', msp: true });

  return {
    level: 'info', verdict: { label: (primary === 'new' ? 'NEW BUILD, ' : 'RESALE, ') + tx.n.replace(/^the /, '').toUpperCase(), title: eur(r100(cash)) + ' in cash to complete', colour: '#441106' },
    summary: (primary === 'new' ? 'A new-build ' : 'A resale ') + homeWord.replace(/^new-build /, '') + (h.n.includes(',') ? ',' : '') + ' ' + inPlace(pl) + ' at ' + eur(p) + ', with ' + eur(r100(c.total)) + ' in taxes and fees (' + pc(share) + ')' + (fin === 'mortgage' ? ', with a ' + ltv + '% mortgage.' : ', in cash.'),
    figures, keyDate, why, watch, extraCards, steps, callFocus: s.price > 0,
    emailExtras: [
      { title: 'YOUR BUYING COSTS', items: c.lines.map(l => l[1] + ': ' + eur(l[2])).concat(['Taxes and fees: ' + eur(r100(c.total)) + ' (' + pc(share) + ')', 'Cash needed: ' + eur(r100(cash))]) },
      { title: 'RESALE OR NEW BUILD', items: ['Resale: ' + eur(r100(cRes.total)), 'New build: ' + eur(r100(cNew.total))] }
    ],
    sample: [['CASH NEEDED', eur(r100(cash)) + (fin === 'mortgage' ? ', with a ' + ltv + '% mortgage' : ''), 'o'], ['PRICE', eur(p)], ['TAXES AND FEES', eur(r100(c.total)) + ', ' + pc(share) + ' on top']],
    card: { figure: eur(r100(c.total)), after: 'taxes and fees', sub: (primary === 'new' ? 'New build' : 'Resale') + ' at ' + eur(p) + ' ' + inPlace(pl) + '.' },
    fine: 'Indicative only, not tax or legal advice. Taxes are the general rates for ' + tx.n + ' (' + tx.law + '), checked ' + D.taxMeta.asOf + '. ' + D.taxMeta.note + '. Notary and registry follow the official fee scales; the lawyer at about ' + B.lawyer.pct + '% plus VAT. Sources: ' + B.sources + '. Version ' + B.version + '. ' + B.status + '.',
    fields: { from: s.from, kind: s.kind, area: s.area, town: town(s) ? town(s).n : '', region: r, home: s.home, price: Math.round(p), purpose: s.purpose, young: s.young || '', finance: fin, ltv, taxes: Math.round(c.tax), fees: Math.round(c.fees), total: Math.round(c.total), share: Math.round(share * 10) / 10, cash_needed: Math.round(cash), other_kind_total: Math.round(other.total) }
  };
}

T.define({
  id: 'buying', anchor: 'buying-costs', name: 'Buying Costs Calculator', label: 'BUYING COSTS CALCULATOR', resultLabel: 'YOUR BUYING COSTS',
  category: 'BUYING PROPERTY', heroImg: 'BUY-01-hero.jpg', guideCover: 'MSP-guide-buying.jpg', goLine: 'Here is every cost on your purchase.', heroPos: '62% 45%', resultPos: '62% 45%',
  askResult: ['What is the Catastro reference value?', 'Resale or new build: which is better?'],
  heroTitle: 'What Will Buying Really Cost?', startCta: 'Check My Buying Costs', time: 'About 2 minutes.',
  ticks: [['Every tax and fee', 'For your region, at the rates in force now.'], ['Resale or new build', 'Both, side by side, on the same price.'], ['Across Spain', 'The same home in other regions, and what your budget buys.']],
  cardLine: 'Every tax and fee on a Spanish home, resale or new build, region by region, with the cash you need.', cardCta: 'Check My Buying Costs',
  defaultCall: 'https://scheduler.zoom.us/sandtons/buying-property-made-simple',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Buying-Made-Simple-October-2026.pdf',
  fresh: () => ({ kind: null, life: null, area: null, town: null, home: null, price: null, purpose: null, young: null, fin: null, ltv: 70 }),
  fromUrl(s, q) { const v = parseInt(q.get('price') || '', 10); if (v > 0 && !s.price) s.price = v; },
  carry(s, m) { let n = 0; if (m.life && m.life.length && !s.life) { const l = m.life.find(v => LIFE.some(x => x[0] === v)); if (l) { s.life = l; n++; } } return n; },
  onPick(s, key, v) {
    if (key === 'life') { s.area = v === 'spain' ? 'spain' : null; s.town = null; }
    if (key === 'area') s.town = null;
    if (key === 'purpose' && v !== 'main') s.young = null;
  },
  steps: [
    { id: 'from', ask: ['Can foreigners buy property in Spain?', 'Do I need to be resident to buy?'], title: 'Where do you live now?', sub: 'Some costs differ for buyers from abroad.', body: (s, U) => U.from(), ok: s => !!s.from },
    { id: 'kind', ask: ['Resale or new build: which is better?', 'What is off-plan?'], title: 'Resale or new build?', sub: 'They pay different taxes.', body: (s, U) => U.opts('kind', KIND), ok: s => !!s.kind },
    { id: 'where', ask: ['Which regions have the lowest taxes?', 'What is the Catastro reference value?'], title: 'Where in Spain?', sub: 'Each region sets its own rates.',
      body: (s, U) => {
        let h = U.opts('life', LIFE);
        if (s.life && s.life !== 'spain') {
          h += U.sub('Which area?', U.opts('area', Object.entries(D.areas).filter(e => e[1].life.includes(s.life)).sort((a, b) => a[1].n.localeCompare(b[1].n)).map(e => [e[0], e[1].n, (D.tax[e[1].r] || {}).n ? D.tax[e[1].r].n.replace(/^the /, '').replace(/^./, c => c.toUpperCase()) : '']), true));
          const t = towns(s);
          if (t) h += U.sub('Which town or district?', U.opts('town', t.map((x, i) => [i, x.n]).concat([['all', 'Anywhere in ' + area(s).n, 'The area average']]), true));
        }
        return h;
      },
      ok: s => s.life === 'spain' || (!!s.area && (!towns(s) || s.town !== null)) },
    { id: 'home', ask: ['How big is a typical Spanish apartment?', 'How do I know a price is fair?'], title: 'What are you buying?', sub: s => 'We use a typical price ' + inPlace(place(s)) + '. Change it if you have one in mind.',
      body: (s, U) => U.opts('home', Object.entries(D.homes).map(e => [e[0], e[1].n, 'About ' + e[1].m2 + ' m²'])) + (s.home ? U.sub('Price of the home', U.money('price', 'Typical ' + eur(typical(s)) + '. Leave blank to use it', typical(s).toLocaleString('en-GB'), [], '€')) : ''),
      ok: s => !!s.home },
    { id: 'purpose', ask: ['Do residents pay less tax when buying?', 'Can I rent out my Spanish home?'], title: 'What is the home for?', sub: 'Some regions charge less on a main home.',
      body: (s, U) => U.opts('purpose', PURPOSE) + (s.purpose === 'main' ? U.sub('Is anyone buying under 35?', U.opts('young', [['yes', 'Yes'], ['no', 'No']], true)) : ''),
      ok: s => !!s.purpose && (s.purpose !== 'main' || !!s.young) },
    { id: 'fin', ask: ['Who pays the mortgage costs in Spain?', 'How much deposit do I need?'], title: 'How will you pay?', sub: 'A mortgage changes the cash you need and some of the fees.',
      body: (s, U) => U.opts('fin', FIN, true) + (s.fin === 'mortgage' ? U.sub('Mortgage, as a share of the price', U.opts('ltv', [[60, '60%'], [70, '70%'], [80, '80%', 'Usually residents only']], true)) : ''),
      ok: s => !!s.fin }
  ],
  analyse,
  examples: [
    { name: 'Pieter and Sanne', who: 'A family villa in Santa Ponsa at €2.8m', img: 'MSP-15-persona-pieter-sanne.jpg?v=84', st: { from: 'eu', kind: 'resale', life: 'island', area: 'mallorca', town: 0, home: 'vl', price: 2800000, purpose: 'main', young: 'no', fin: 'mortgage', ltv: 60 } },
    { name: 'Mike and Jenni', who: 'Retiring to Estepona, buying in cash', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { from: 'uk', kind: 'resale', life: 'coastal', area: 'costa-del-sol', town: 1, home: 'a3', price: 450000, purpose: 'main', young: 'no', fin: 'cash' } },
    { name: 'Rick and Donna', who: 'A golf-front villa near Marbella at €950,000', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', kind: 'resale', life: 'coastal', area: 'costa-del-sol', town: 2, home: 'vl', price: 950000, purpose: 'main', young: 'no', fin: 'cash' } },
    { name: 'Lars and Kari', who: 'A villa with sea and mountain views in Altea', img: 'MSP-13-persona-lars-kari.jpg?v=84', st: { from: 'eu', kind: 'resale', life: 'coastal', area: 'costa-blanca', town: 'all', home: 'vl', price: 850000, purpose: 'main', young: 'no', fin: 'cash' } },
    { name: 'Henrik and Ingrid', who: 'A branded residence in Salamanca, Madrid', img: 'MSP-17-persona-henrik-ingrid.jpg?v=84', st: { from: 'eu', kind: 'resale', life: 'city', area: 'madrid-city', town: 2, home: 'a3', price: 3200000, purpose: 'main', young: 'no', fin: 'cash' } },
    { name: 'Kevin and Laura', who: 'An off-plan apartment in Teatinos, Málaga', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', kind: 'new', life: 'city', area: 'malaga-city', town: 2, home: 'nb', price: 520000, purpose: 'main', young: 'no', fin: 'mortgage', ltv: 70 } },
    { name: 'Ryan and Megan', who: 'A finca with land near Ronda', img: 'MSP-20-persona-ryan-megan.jpg?v=84', st: { from: 'other', kind: 'resale', life: 'interior', area: 'ronda', town: 2, home: 'vl', price: 700000, purpose: 'main', young: 'no', fin: 'cash' } }
  ]
});
})();
