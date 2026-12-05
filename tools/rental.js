/* Renting Costs Breakdown (S1.14): what renting a home in Spain really costs, long-term or seasonal.
   Rents, bills, places and home sizes come from the shared Cost of Living data (cost-data.json), so every tool agrees;
   the rules (deposits, guarantees, fees, rent rises, stressed zones, the October 2026 decree) from rental-data.json.
   A listing can open it with ?rent=1800. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const R = (C.rental || {}).data, D = (C.cost || {}).data;
if (!R || !D || !window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H, eur = H.eur;

const KIND = [['long', 'A long-term rental', 'Your home for a year or more. Five-year rights'], ['season', 'A seasonal rental', 'One to twelve months, for example while you house-hunt'], ['holiday', 'A holiday rental', 'By the night or week, up to a month'], ['both', 'Not sure yet', 'Compare all three, side by side']];
const KINDS = ['long', 'season', 'holiday'];
const KNAME = { long: 'long-term', season: 'seasonal', holiday: 'holiday' };
const STAY_H = [[1, '1 week'], [2, '2 weeks'], [3, '3 weeks'], [4, '4 weeks']];
const LIFE = [['coastal', 'Coastal living', ''], ['city', 'City living', ''], ['island', 'Island living', ''], ['interior', 'Interior living', ''], ['spain', 'Not decided yet', 'Use typical Spanish rents']];
const STAY_S = [[3, '1 to 3 months'], [6, '4 to 6 months'], [12, '7 to 12 months']];
const stayS = m => (STAY_S.find(x => x[0] === m) || STAY_S[1])[1];
const STAY_L = [[1, '1 year'], [2, '2 years'], [3, '3 years'], [5, '5 years or more']];
const PROOF = [['spain', 'Income from a job in Spain', 'Spanish payslips or a contract'], ['abroad', 'Income from abroad', 'A pension, remote work or a business at home'], ['savings', 'Savings', 'Living on savings or investments']];

const r10 = v => Math.round(v / 10) * 10, r50 = v => Math.round(v / 50) * 50, r5 = v => Math.round(v / 5) * 5;
const area = s => s.area === 'spain' ? D.spainAll : D.areas[s.area];
const towns = s => (s.area !== 'spain' && area(s) && area(s).towns) || null;
const town = s => towns(s) && typeof s.town === 'number' ? towns(s)[s.town] : null;
const place = s => town(s) ? town(s).n : area(s) ? area(s).n : 'Spain';
const inPlace = p => (/^Costa /.test(p) ? 'on the ' : 'in ') + p;
const home = s => D.homes[s.home] || D.homes.a2;
const lc = t => t.charAt(0).toLowerCase() + t.slice(1);
const region = s => (area(s) || D.spainAll).r;
const regName = r => ((D.tax[r] || {}).n || 'Spain').replace(/^the /, '');
const prem = 1 + R.season.premium / 100;
const DEC = R.decree.on;
/* typical long-term rent for this home here: Idealista rent per m², times the home size and its rent factor */
const typLong = s => { const a = area(s) || D.spainAll, t = town(s), h = home(s); return r50(((t && t.rent) || a.rent) * h.m2 * h.rent); };
const primary = s => s.kind === 'season' || s.kind === 'holiday' ? s.kind : 'long';
/* prices: long-term and seasonal are a month; a holiday rental is a night (about a tenth of the long-term monthly rent) */
const NIGHT = R.holiday.nightShare / 100;
const toLong = (k, v) => k === 'season' ? v / prem : k === 'holiday' ? v / NIGHT : v;
const fromLong = (k, L) => k === 'season' ? r50(L * prem) : k === 'holiday' ? r5(L * NIGHT) : r50(L);
/* the visitor's own price is for the kind of rental they chose; the other kinds are derived from it */
const rentFor = (s, k) => { const own = s.rent > 0 ? s.rent : null, p = primary(s);
  if (own) return k === p ? own : fromLong(k, toLong(p, own));
  return k === 'long' ? typLong(s) : fromLong(k, typLong(s)); };
const per = k => k === 'holiday' ? ' a night' : ' a month';
const nights = s => (s.weeks || 2) * 7;
const stressed = s => { const k = s.area; return R.stressed.yes.includes(k) ? 'yes' : R.stressed.part.includes(k) ? 'part' : ''; };

/* every cost of one kind of rental at one rent */
function costs(s, k, rent) {
  const h = home(s), b = D.daily.bills, lines = [], month = [];
  const power = b.power[s.home] || b.power.a2, water = b.water[h.kind] || b.water.apt, fibre = b.fibre;
  if (k === 'long') {
    lines.push(['first', 'First month', rent, 'Paid when you sign. No more than one month in advance']);
    lines.push(['dep', 'Deposit (fianza)', rent * R.long.deposit, 'One month by law, lodged with the regional housing body. Comes back when you leave']);
    lines.push(['guar', 'Extra guarantee', rent * R.long.extraTypical, 'Usual ask is one month; the legal limit is ' + R.long.extraMax + '. Comes back when you leave']);
    lines.push(['fee', 'Agency fee', 0, 'Paid by the landlord on a long-term rental']);
    lines.push(['set', 'Insurance and connections', R.setup.insurance + R.setup.connect, 'Contents insurance for the year, and power and internet in your name']);
    month.push(['Rent', rent], ['Electricity', power], ['Water', water], ['Internet', fibre], ['Contents insurance', R.setup.insurance / 12]);
  } else if (k === 'season') {
    const agency = DEC ? 0 : rent * R.decree.off.seasonAgencyMonths * (1 + R.decree.off.agencyVat / 100);
    lines.push(['first', 'First month', rent, 'Paid when you sign']);
    lines.push(['dep', 'Deposit (fianza)', rent * (DEC ? R.decree.seasonDeposit : R.decree.off.seasonDeposit), (DEC ? 'One month' : 'Two months') + ' by law on a seasonal rental. Comes back when you leave']);
    lines.push(['guar', 'Extra guarantee', rent * R.season.extraTypical, DEC ? 'Capped at one month while the October decree stands. Comes back when you leave' : 'Agreed freely; one month is usual. Comes back when you leave']);
    lines.push(['fee', 'Agency fee', agency, DEC ? 'The tenant pays nothing while the October decree stands' : 'Often about one month plus VAT']);
    month.push(['Rent, bills included', rent]);
  } else if (k === 'holiday') {
    const n = nights(s), stay = rent * n;
    lines.push(['first', 'Your stay, ' + n + ' nights', stay, eur(rent) + ' a night, usually paid when you book']);
    lines.push(['fee', 'Cleaning and booking fees', stay * R.holiday.fees / 100, R.holiday.feesNote]);
    month.push(['A month at this nightly rate, with fees', rent * 30 * (1 + R.holiday.fees / 100)]);
  }
  const cash = lines.reduce((t, l) => t + l[2], 0), back = lines.filter(l => l[0] === 'dep' || l[0] === 'guar').reduce((t, l) => t + l[2], 0);
  const monthly = month.reduce((t, m) => t + m[1], 0);
  return { lines, month, cash, back, spent: cash - back, monthly, rent };
}

function analyse(s, ctx) {
  const p = primary(s), both = s.kind === 'both', pl = place(s), r = region(s), h = home(s), homeWord = lc(h.n) + (h.n.includes(',') ? ',' : '');
  const rent = rentFor(s, p), c = costs(s, p, rent), all = {}; KINDS.forEach(k => { all[k] = k === p ? c : costs(s, k, rentFor(s, k)); });
  const other = all[p === 'long' ? 'season' : 'long'], hol = p === 'holiday';
  const months = s.months || 6;
  const stz = stressed(s);

  const COL = { first: 'tax', dep: 'not', guar: 'reg', fee: 'law', set: 'val' };
  const shown = c.lines.filter(l => l[2] > 0 || l[0] === 'fee');
  const stack = `<div class="st-stack" role="img" aria-label="The cash to move in">${c.lines.filter(l => l[2] > 0).map(l => `<i class="${COL[l[0]]}" style="width:${Math.max(1.5, l[2] / c.cash * 100)}%"></i>`).join('')}</div>`;
  const tiles = `<div class="st-cash-tiles">${shown.map(l => `<div><span class="sw ${COL[l[0]]}"></span><div><span>${H.esc(l[1])}</span><b>${eur(l[2])}</b><em>${H.esc(l[3])}</em></div></div>`).join('')}</div>`;
  const top = hol ? `<div class="st-cash-top">
      <div><span>YOUR STAY, ${nights(s)} NIGHTS</span><b>${eur(r10(c.cash))}</b><em>${eur(rent)} a night plus cleaning and booking fees. Nothing comes back but any damage deposit</em></div>
      <div class="ok"><span>A MONTH AT THIS RATE</span><b>${eur(r10(c.monthly))}</b><em>Against ${eur(r10(all.long.monthly))} a month on a long-term rental, with bills</em></div></div>` : `<div class="st-cash-top">
      <div><span>CASH TO MOVE IN</span><b>${eur(r10(c.cash))}</b><em>${eur(r10(c.back))} of it comes back when you leave: the deposit and guarantee</em></div>
      <div class="ok"><span>EACH MONTH</span><b>${eur(r10(c.monthly))}</b><em>${p === 'season' ? 'Rent, with bills usually included on a seasonal rental' : 'Rent ' + eur(rent) + ', plus bills and insurance'}</em></div></div>`;
  const figures = { title: 'YOUR RENTAL COSTS', cls: '', rows: [], extra: top + stack + tiles + `<p class="st-src">Monthly costs: ${c.month.map(m => m[0] + ' ' + eur(m[1])).join(', ')}.</p>` };

  const keyDate = { label: hol ? 'YOUR STAY' : 'CASH TO MOVE IN', text: eur(r10(c.cash)), sub: 'A ' + KNAME[p] + ' rental of a ' + homeWord + ' ' + inPlace(pl) + ' at ' + eur(rent) + per(p) };

  /* why: the rules that shape these figures */
  const why = [];
  if (p === 'long') {
    why.push(['ok', 'A long-term rental runs for at least ' + R.long.years + ' years (' + R.long.yearsCompany + ' if the landlord is a company), and you can leave after ' + R.long.leaveAfter + ' months with ' + R.long.notice + ' days\' notice.']);
    why.push(['ok', 'The landlord cannot ask for more than ' + R.long.advanceMax + ' month in advance or more than ' + R.long.extraMax + ' months of extra guarantee, and pays the agency fee.']);
    why.push(['q', DEC ? 'Your rent can rise once a year: by at most 2% until the end of 2027 under the October decree, and by no more than the official index (IRAV, latest ' + R.irav.value + '%) after that.' : 'Your rent can rise once a year, by no more than the official index (IRAV, latest ' + R.irav.value + '%).']);
  } else if (hol) {
    why.push(['q', 'A holiday rental is tourist accommodation, not a tenancy: up to 31 nights (in Andalucía up to two months), no legal deposit and no tenancy rights.']);
    why.push(['q', 'Prices are a year-round average, about a tenth of the long-term monthly rent a night. Summer costs more, winter less.']);
    why.push(['q', R.holiday.vat + '.']);
    if (r === 'cat' || r === 'bal') why.push(['q', R.holiday.taxNote + '.']);
  } else {
    why.push(['q', 'A seasonal rental must be for a real temporary need, written into the contract: more than 31 days and, as a rule, no more than 12 months. Longer without a real reason, or more than two in a row between the same parties for the same home, and it becomes a 5-year long-term rental.']);
    if (DEC) why.push(['ok', 'You can leave after ' + R.season.leaveAfterMonths + ' month with ' + R.season.leaveNotice + ' days\' notice and no penalty. The landlord pays repairs and the IBI.']);
    why.push(['q', 'Seasonal rentals usually cost more: ' + R.season.premiumRange + ' more per m² in the big cities. We have added ' + R.season.premium + '% to the long-term rent here.']);
    why.push([DEC ? 'ok' : 'q', DEC ? 'Under the October decree the extra guarantee is capped at one month and the tenant pays no agency fee. Parliament validated the decree on ' + R.decree.vote + '.' : 'Guarantees and agency fees on seasonal rentals are agreed freely, so check them before you sign.']);
  }
  const diff = other.monthly - c.monthly;
  if (hol) why.push(['ok', 'Staying a month or more? A seasonal rental of the same home would cost about ' + eur(r10(all.season.monthly)) + ' a month, and a long-term rental about ' + eur(r10(all.long.monthly)) + ' with bills.']);
  else why.push([diff >= 0 ? 'ok' : 'q', (p === 'long' ? 'A seasonal rental' : 'A long-term rental') + ' of the same home would cost about ' + eur(r10(Math.abs(diff))) + (diff >= 0 ? ' more' : ' less') + ' a month, and ' + eur(r10(Math.abs(other.cash - c.cash))) + (other.cash >= c.cash ? ' more' : ' less') + ' to move in.']);
  if (stz) why.push(['ok', (stz === 'yes' ? pl + ' is' : 'Parts of ' + pl + ' are') + ' a declared stressed rental zone. A new contract\'s rent is generally held at the previous tenant\'s rent. Ask what it was.']);

  /* long-term against seasonal, same home */
  const cL = all.long, cS = all.season;
  const SUB = { long: 'A year or more, five-year rights', season: '1 to 12 months, for a stated reason', holiday: 'By the night, up to a month' };
  const PC = { long: 'a month, with bills', season: 'a month, bills usually included', holiday: 'a month at the nightly rate' };
  const col = (k, cc) => `<div class="col${k === p ? ' mine win' : ''}">
      <div class="hd"><span>${KNAME[k].toUpperCase()}</span>${k === p ? '<i>YOUR CHOICE</i>' : ''}</div>
      <p class="sub">${SUB[k]}</p>
      <b class="big">${eur(r10(cc.monthly))}</b><p class="pc">${PC[k]}</p>
      <div class="grp"><div class="gh"><span>${k === 'holiday' ? 'For ' + nights(s) + ' nights' : 'To move in'}</span><b>${eur(r10(cc.cash))}</b></div>${cc.lines.filter(l => l[2] > 0).map(l => `<div class="ln"><span class="sw ${COL[l[0]]}"></span><i>${H.esc(l[1].replace(/, \d+ nights$/, ''))}</i><s>${eur(l[2])}</s></div>`).join('')}</div>
    </div>`;
  const vs = `<div class="st-vs2 three">${KINDS.map(k => col(k, all[k])).join('')}</div>
    <div class="st-vsn three"><div><b>Long-term</b><span>Security for years, rises capped by law, and the agency fee is the landlord's. Most landlords want proof of income.</span></div><div><b>Seasonal</b><span>Furnished and flexible while you find the right area or home to buy. Costs more, and it must end.</span></div><div><b>Holiday</b><span>Right for a scouting trip of a week or two. Over a month it costs about three times a long-term rental.</span></div></div>`;

  /* the same home across Spain */
  const life = s.life && s.life !== 'spain' ? s.life : null;
  let list = Object.entries(D.areas).filter(e => e[1].rent && (!life || e[1].life.includes(life)));
  const mine = s.area && s.area !== 'spain' ? [s.area] : [];
  list = mine.map(k => [k, D.areas[k]]).concat(list.filter(e => !mine.includes(e[0])).sort((a, b) => a[1].rent - b[1].rent).filter((e, i, arr) => i % Math.max(1, Math.floor(arr.length / 7)) === 0).slice(0, 7));
  const tn = town(s), rentAt = (a, k) => fromLong(p, ((k === s.area && tn && tn.rent) ? tn.rent : a.rent) * h.m2 * h.rent);
  const label = (k, a) => k === s.area && tn && tn.rent ? tn.n : a.n;
  const vals = list.map(e => rentAt(e[1], e[0])), mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals) * 0.6;
  const acrossHtml = `<div class="st-bars">${list.sort((a, b) => rentAt(a[1], a[0]) - rentAt(b[1], b[0])).map(e => `<div class="row${e[0] === s.area ? ' me' : ''}"><span>${H.esc(label(e[0], e[1]))}</span><div class="track"><div class="fill ${e[0] === s.area ? '' : 'need'}" style="width:${Math.max(4, Math.round((rentAt(e[1], e[0]) - mn) / Math.max(1, mx - mn) * 100))}%"></div></div><b>${eur(rentAt(e[1], e[0]))}</b></div>`).join('')}</div><p class="st-src">Typical ${KNAME[p]} price${per(p)} for a ${homeWord.replace(/,$/, '')}. Idealista asking rents per m², ${D.asOf || 'October 2026'}${p === 'season' ? ', plus ' + R.season.premium + '%' : p === 'holiday' ? ', a night at about ' + R.holiday.nightShare + '% of the monthly rent' : ''}. Homes vary street by street.</p>`;

  const extraCards = [
    { title: 'LONG-TERM, SEASONAL OR HOLIDAY, SAME HOME', html: vs },
    { title: 'THE SAME HOME ACROSS SPAIN', html: acrossHtml }
  ];

  /* long-term: the most the rent can rise */
  if (p === 'long') {
    const yrs = [], cap1 = DEC ? R.decree.updateCap : R.irav.value; let v = rent;
    for (let y = 1; y <= 5; y++) { yrs.push([y, v]); v = v * (1 + (DEC && y === 1 ? cap1 : R.irav.value) / 100); }
    extraCards.push({ title: 'THE MOST YOUR RENT CAN RISE', html: `<div class="st-prices fit">${yrs.map(x => `<div${x[0] === 1 ? ' class="me"' : ''}><span>Year ${x[0]}</span><b>${eur(r10(x[1]))}</b><em>${x[0] === 1 ? 'Your starting rent' : 'At most, a month'}</em></div>`).join('')}</div><p class="st-src">${DEC ? 'At most 2% at the next update while the October decree holds (to 31 December 2027), then' : 'Each year'} no more than the INE reference index (IRAV), assumed to stay at ${R.irav.value}%, the latest published value. Your contract must provide for an update at all.</p>` });
  }

  /* rent or buy here */
  const a = area(s) || D.spainAll, t = town(s), price = Math.round(((t && t.sale) || a.sale) * h.m2 * h.sale / 5000) * 5000;
  const mg = D.mortgage, loan = price * mg.ltv / 100, i = mg.rate / 1200, n = mg.years * 12, pay = loan * i / (1 - Math.pow(1 + i, -n));
  const tx = D.tax[r] || D.tax.esp, itp = tx && tx.itp ? H.scale(tx.itp, price, tx.whole) : price * 0.08;
  const buyCash = price - loan + itp + price * 0.02;
  const own = price * D.running.ibiPct / 100 / 12 + h.m2 * D.running.community[h.kind] + h.m2 * D.running.insurePerM2;
  const buyMonth = pay + own;
  const rentM = rentFor(s, 'long');
  extraCards.push({ title: 'RENT OR BUY ' + inPlace(pl).toUpperCase(), html: `<div class="st-prices fit"><div class="me"><span>Renting long-term</span><b>${eur(r10(rentM))}</b><em>A month, and ${eur(r10(costs(s, 'long', rentM).cash))} to move in</em></div><div><span>Buying, ${mg.ltv}% mortgage</span><b>${eur(r10(buyMonth))}</b><em>A month with IBI, community and insurance. About ${eur(r10(buyCash / 1000) * 1000)} cash for the deposit, taxes and fees</em></div></div><p class="st-src">A typical ${homeWord} ${inPlace(pl)} at about ${eur(price)} (Idealista asking prices). Mortgage at ${mg.rate}% over ${mg.years} years. Many movers rent first, then buy once they know the area. The Buying Costs Calculator and the Mortgage Readiness Score work out your own figures.</p>` });

  const watch = [
    ['Never pay before you have seen it', 'See the home, or have someone you trust see it, and sign a contract before you send money. Rental scams target people moving from abroad.'],
    hol ? ['Check the licence number', 'Every holiday rental advert must show its regional tourist licence number. No number, no booking: it may be unlicensed or a scam. Any damage deposit should be refunded after you leave.'] : ['The deposit goes to the region', 'On a long-term rental the landlord lodges the deposit with the regional housing body. Ask for the receipt, and photograph the home and its inventory on day one.'],
    hol ? ['Staying longer?', 'For a month or more, a seasonal rental is usually far cheaper than a holiday rental, and furnished in the same way. We find both.'] : s.proof === 'spain' ? ['Proof of income', 'Payslips and your Spanish contract are what landlords ask for. Have them ready with your NIE.'] : ['Showing you can pay', 'Without Spanish income some landlords ask for more. On a long-term rental the extra guarantee, in cash or a bank guarantee, still cannot pass two months. Proof of funds and references help, and we negotiate for you.'],
    hol ? ['Use it to scout', 'A week or two in a holiday rental is a good way to try an area before you sign a longer rental or buy. We can line up viewings while you are there.'] : ['Register at the town hall', 'Your rental contract lets you register on the padrón, which you need for healthcare, schools and your residency card. Your visa application may need the contract too.']
  ];
  if (r === 'and' && p === 'season') watch.push(['Andalucía: more than two months', R.andalucia + '.']);

  const steps = [
    { title: 'Book a rental call', text: 'We check the area, the contract and what the landlord can ask, and help you find and secure the home.', url: ctx.callUrl, button: 'Book a Strategy Call', primary: true },
    { title: 'Read Spanish Rental Made Simple', text: 'Long-term, seasonal and holiday rentals, your rights, the costs and how to secure a home from abroad.', url: ctx.guideUrl, button: 'Read the guide', guide: 'Spanish Rental Made Simple' }
  ];
  steps.push({ cross: 'buying' });
  steps.push({ cross: 'cost' });
  steps.push({ title: 'Build your whole Spain plan', text: 'Your rental alongside your visa, places, costs and the move itself, in one plan.', url: ctx.planUrl, button: 'Build My Spain Plan', msp: true });

  return {
    level: 'info', verdict: { label: (both ? 'LONG-TERM, SEASONAL OR HOLIDAY, ' : KNAME[p].toUpperCase() + ' RENTAL, ') + (r === 'esp' ? 'SPAIN' : regName(r).toUpperCase()), title: hol ? 'Your stay costs ' + eur(r10(c.cash)) : 'Cash to move in of ' + eur(r10(c.cash)), colour: '#441106' },
    summary: 'A ' + KNAME[p] + ' rental of a ' + homeWord + ' ' + inPlace(pl) + ' at about ' + eur(rent) + per(p) + (p === 'season' ? ', for ' + stayS(months) + '.' : hol ? ', for ' + nights(s) + ' nights, with cleaning and booking fees.' : '.') + (both ? ' Seasonal and holiday rentals are shown alongside.' : '') + (hol ? '' : ' ' + eur(r10(c.back)) + ' of the cash to move in comes back when you leave.'),
    figures, keyDate, why, watch, extraCards, steps,
    emailExtras: [
      { title: 'YOUR RENTAL COSTS', items: c.lines.filter(l => l[2] > 0).map(l => l[1] + ': ' + eur(l[2])).concat(hol ? ['Your stay: ' + eur(r10(c.cash)), 'A month at this rate: ' + eur(r10(c.monthly))] : ['Cash to move in: ' + eur(r10(c.cash)) + ' (' + eur(r10(c.back)) + ' comes back)', 'Each month: ' + eur(r10(c.monthly))]) },
      { title: 'LONG-TERM, SEASONAL OR HOLIDAY', items: ['Long-term: ' + eur(r10(cL.monthly)) + ' a month, ' + eur(r10(cL.cash)) + ' to move in', 'Seasonal: ' + eur(r10(cS.monthly)) + ' a month, ' + eur(r10(cS.cash)) + ' to move in', 'Holiday: ' + eur(rentFor(s, 'holiday')) + ' a night, about ' + eur(r10(all.holiday.monthly)) + ' for a month'] }
    ],
    sample: hol ? [['PRICE', eur(rent) + ' a night'], ['YOUR STAY', eur(r10(c.cash)), 'o'], ['NIGHTS', String(nights(s))], ['A MONTH AT THIS RATE', eur(r10(c.monthly))]] : [['RENT', eur(rent) + ' a month'], ['CASH TO MOVE IN', eur(r10(c.cash)), 'o'], ['COMES BACK', eur(r10(c.back))], ['EACH MONTH', eur(r10(c.monthly))]],
    card: { figure: eur(r10(c.cash)), after: hol ? 'for your stay' : 'to move in', sub: KNAME[p].replace(/^./, x => x.toUpperCase()) + ' at ' + eur(rent) + per(p) + ' ' + inPlace(pl) + '.' },
    fine: 'Indicative only, not legal advice. ' + R.long.note + '. ' + R.season.note + '. ' + R.decree.note + '. ' + R.season.premiumNote + '. ' + R.holiday.note + '. ' + R.holiday.priceNote + '. ' + R.holiday.feesNote + '. ' + R.holiday.vat + '. Bills: ' + D.daily.bills.basis + '. ' + R.setup.note + '. ' + R.rents + '. Buying comparison: typical asking prices, a ' + D.mortgage.ltv + '% mortgage at ' + D.mortgage.rate + '%, transfer tax and about 2% fees. Sources: ' + R.sources + '. Version ' + R.version + '. ' + R.status + '.',
    fields: { from: s.from, kind: s.kind, area: s.area, town: town(s) ? town(s).n : '', region: r, home: s.home, rent: Math.round(rent), stay: p === 'season' ? stayS(s.months || 6) : hol ? nights(s) + ' nights' : (s.years || 1) + ' years', proof: s.proof || '', cash_in: Math.round(c.cash), refundable: Math.round(c.back), monthly: Math.round(c.monthly), stressed: stz, other_kind_monthly: Math.round(other.monthly) }
  };
}

T.define({
  id: 'rental', anchor: 'rental-costs', name: 'Renting Costs Breakdown', label: 'RENTING COSTS BREAKDOWN', resultLabel: 'YOUR RENTAL COSTS',
  category: 'RENTING', heroImg: 'RNT-01-hero.jpg', guideCover: 'MSP-guide-rental.jpg', goLine: 'Here is what renting really costs.', heroPos: '50% 55%', resultPos: '50% 55%',
  askResult: ['Can a landlord ask for six months up front?', 'Should I rent before I buy?'],
  heroTitle: 'What Will Renting Really Cost?', startCta: 'Check My Rental Costs', time: 'About 2 minutes.',
  ticks: [['The cash to move in', 'Deposit, guarantee and fees, and what comes back.'], ['Long-term, seasonal or holiday', 'All three, side by side, on the same home.'], ['Across Spain', 'The same home in other areas, and renting against buying.']],
  cardLine: 'The rent, deposit, guarantees and monthly bills for a home in Spain, long-term, seasonal or holiday, with your rights under Spanish law.', cardCta: 'Check My Rental Costs',
  defaultCall: 'https://scheduler.zoom.us/sandtons/renting-property-in-spain-made-simple-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/11/Rental-Made-Simple-November-2026-1.pdf',
  fresh: () => ({ kind: null, life: null, area: null, town: null, home: null, rent: null, months: null, years: null, weeks: null, proof: null }),
  /* a rental listing (P6, P7) can open the tool set up: ?kind=long|season|holiday, with ?rent= (a month) or ?night= (a night) */
  fromUrl(s, q) {
    const k = q.get('kind'); if (k && KIND.some(x => x[0] === k) && !s.kind) s.kind = k;
    const n = parseInt(q.get('night') || '', 10); if (n > 0 && !s.rent) { s.rent = n; if (!s.kind) s.kind = 'holiday'; }
    const v = parseInt(q.get('rent') || '', 10); if (v > 0 && !s.rent) s.rent = v;
  },
  carry(s, m) { let n = 0; if (m.life && m.life.length && !s.life) { const l = m.life.find(v => LIFE.some(x => x[0] === v)); if (l) { s.life = l; n++; } } return n; },
  onPick(s, key, v) {
    if (key === 'life') { s.area = v === 'spain' ? 'spain' : null; s.town = null; }
    if (key === 'area') s.town = null;
    if (key === 'kind') { s.months = null; s.years = null; s.weeks = null; s.rent = null; }
  },
  steps: [
    { id: 'from', ask: ['Can foreigners rent in Spain?', 'Do I need an NIE to rent?'], title: 'Where do you live now?', sub: 'Landlords ask different things of tenants from abroad.', body: (s, U) => U.from(), ok: s => !!s.from },
    { id: 'kind', ask: ['What is a seasonal rental?', 'Should I rent before I buy?'], title: 'What kind of rental?', sub: 'Long-term, seasonal and holiday rentals have different rules and costs.', body: (s, U) => U.opts('kind', KIND), ok: s => !!s.kind },
    { id: 'where', ask: ['Where are rents lowest in Spain?', 'What is a stressed rental zone?'], title: 'Where in Spain?', sub: 'Rents differ a lot from place to place.',
      body: (s, U) => {
        let h = U.opts('life', LIFE);
        if (s.life && s.life !== 'spain') {
          h += U.sub('Which area?', U.opts('area', Object.entries(D.areas).filter(e => e[1].life.includes(s.life)).sort((a, b) => a[1].n.localeCompare(b[1].n)).map(e => [e[0], e[1].n, regName(e[1].r).replace(/^./, c => c.toUpperCase())]), true));
          const t = towns(s);
          if (t) h += U.sub('Which town or district?', U.opts('town', t.map((x, i) => [i, x.n]).concat([['all', 'Anywhere in ' + area(s).n, 'The area average']]), true));
        }
        return h;
      },
      ok: s => s.life === 'spain' || (!!s.area && (!towns(s) || s.town !== null)) },
    { id: 'home', ask: ['How big is a typical Spanish apartment?', 'Are rentals furnished in Spain?'], title: 'What would you rent?', sub: s => 'We use a typical rent ' + inPlace(place(s)) + '. Change it if you have one in mind.',
      body: (s, U) => U.opts('home', Object.entries(D.homes).map(e => [e[0], e[1].n, 'About ' + e[1].m2 + ' m²'])) + (s.home ? U.sub(primary(s) === 'season' ? 'Monthly rent, seasonal' : primary(s) === 'holiday' ? 'Price a night' : 'Monthly rent', U.money('rent', 'Typical ' + eur(rentFor(Object.assign({}, s, { rent: null }), primary(s))) + (primary(s) === 'holiday' ? ' a night' : '') + '. Leave blank to use it', rentFor(Object.assign({}, s, { rent: null }), primary(s)).toLocaleString('en-GB'), [], '€')) : ''),
      ok: s => !!s.home },
    { id: 'stay', ask: ['Can I leave a long-term rental early?', 'How much can my rent go up?'], title: s => primary(s) === 'holiday' ? 'How long is your stay?' : 'How long, and how will you show you can pay?', sub: s => primary(s) === 'holiday' ? 'Holiday rentals are booked by the night, up to a month.' : 'Landlords ask for proof of income or funds.',
      body: (s, U) => { const p = primary(s), key = p === 'season' ? 'months' : p === 'holiday' ? 'weeks' : 'years';
        return U.sub(p === 'season' ? 'How long do you need it?' : p === 'holiday' ? 'How many weeks?' : 'How long do you plan to stay?', U.opts(key, p === 'season' ? STAY_S : p === 'holiday' ? STAY_H : STAY_L, true)) + (p === 'holiday' ? '' : U.sub('What will you show the landlord?', U.opts('proof', PROOF))); },
      ok: s => { const p = primary(s); return p === 'holiday' ? !!s.weeks : !!(p === 'season' ? s.months : s.years) && !!s.proof; } }
  ],
  analyse,
  examples: [
    { name: 'Tom and Claire', who: 'A year by the sea in Fuengirola before they buy', img: 'MSP-12-persona-tom-claire.jpg?v=84', st: { from: 'uk', kind: 'long', life: 'coastal', area: 'costa-del-sol', town: 'all', home: 'a2', rent: 1800, years: 1, proof: 'abroad' } },
    { name: 'Mike and Jenni', who: 'Six months in Estepona while they house-hunt', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { from: 'uk', kind: 'season', life: 'coastal', area: 'costa-del-sol', town: 1, home: 'a3', rent: 1800, months: 6, proof: 'abroad' } },
    { name: 'Paul', who: 'A city apartment in Madrid', img: 'MSP-03-persona-paul.jpg?v=84', st: { from: 'uk', kind: 'long', life: 'city', area: 'madrid-city', town: 'all', home: 'a2', rent: 1500, years: 2, proof: 'abroad' } },
    { name: 'Jason', who: 'Renting in Ruzafa, Valencia, before he buys', img: 'MSP-18-persona-jason.jpg?v=84', st: { from: 'us', kind: 'long', life: 'city', area: 'valencia-city', town: 1, home: 'a2', rent: 1600, years: 1, proof: 'abroad' } },
    { name: 'Sophie', who: 'A long-term flat in Las Palmas', img: 'MSP-16-persona-sophie.jpg?v=84', st: { from: 'eu', kind: 'long', life: 'island', area: 'gran-canaria', town: 0, home: 'a1', rent: 1300, years: 2, proof: 'abroad' } },
    { name: 'Rick and Donna', who: 'Two weeks near Marbella to scout golf homes', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', kind: 'holiday', life: 'coastal', area: 'costa-del-sol', town: 2, home: 'vl', weeks: 2 } }
  ]
});
})();
