/* Cost of Living Comparison: daily life now against daily life in one Spanish area, line by line
   (food shop, eating out, bills, transport, health, schools, gym and leisure, clothes, home help),
   with one typical housing line the visitor can change. In euros and the visitor's own currency.
   Every figure comes from cost-data.json. Renting, buying and mortgages have their own tools. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const D = (C.cost || {}).data;
if (!D || !window.SandtonsTools || !D.daily) return;
const H = window.SandtonsTools.H, eur = H.eur, Y = D.daily;

const FAMILY = [['me', 'Just me'], ['partner', 'With my partner'], ['partner_kids', 'With my partner and children'], ['kids', 'With my children']];
const LIFE = [['coastal', 'Coastal living', 'Sea, sun and towns by the water'], ['city', 'City living', 'Culture, food and everything close'], ['island', 'Island living', 'The Balearics and the Canaries'], ['interior', 'Interior living', 'Space, value and village life'], ['spain', 'Spain as a whole', 'Not decided yet? See the national picture']];
const PLANS = [['rent', 'Rent', 'Most people rent for their first year'], ['mortgage', 'Buy with a mortgage', 'About a 30% deposit as a non-resident'], ['cash', 'Buy in cash', 'No mortgage, just the costs of owning']];
const MOVE = [['public', 'Public transport', 'Buses, trains, the metro and the odd taxi'], ['car', 'A car', 'Running costs, not buying it'], ['both', 'Both', 'A car, and a travel pass too']];
const ADV = { simple: 'simply', comfortable: 'comfortably', generous: 'generously' };
const STYLE = [['simple', 'Simple', 'Cooking at home, eating out now and then'], ['comfortable', 'Comfortable', 'Lunch out once a week, dinner out twice a month, a gym, some help at home'], ['generous', 'Generous', 'Eating out often, a good gym, help at home several hours a week']];
const GROUP = { us: 'the US', uk: 'the UK', eu: 'Europe', other: 'your country' };

const hasKids = s => s.family === 'partner_kids' || s.family === 'kids';
const adults = s => (s.family === 'partner' || s.family === 'partner_kids') ? 2 : 1;
const kids = s => hasKids(s) ? (s.kids || 1) : 0;
const hh = s => 1 + (adults(s) - 1) * D.household.adult2 + kids(s) * D.household.child;
const city = s => (s.city && s.city !== 'other' && D.cities[s.city]) || D.cityOther[s.from || 'other'];
const cur = s => city(s).cur;
const sym = s => D.sym[cur(s)] || '';
const toEur = (v, c) => v / D.fx[c];
const fromEur = (v, c) => v * D.fx[c];
const usd = v => toEur(v, 'USD');
const local = (s, e) => sym(s) + (Math.round(fromEur(e, cur(s)) / 10) * 10).toLocaleString('en-GB');
const homeSub = (s, e) => cur(s) === 'EUR' ? '' : 'About ' + local(s, e);
const area = s => s.area === 'spain' ? D.spainAll : D.areas[s.area];
const isSpain = s => s.area === 'spain';
const cityData = s => (Y.city && Y.city[s.area]) || {};
const towns = s => (area(s) && area(s).towns) || null;
const town = s => towns(s) && typeof s.town === 'number' ? towns(s)[s.town] : null;
const placeName = s => town(s) ? town(s).n : area(s) ? area(s).n : 'Spain';
const pmt = (loan, ratePct, years) => { const r = ratePct / 100 / 12, n = years * 12; return r ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n; };
const r10 = v => Math.round(v / 10) * 10, r1k = v => Math.round(v / 1000) * 1000;
const typNowLocal = s => { const c = city(s); return Math.round(fromEur(usd(c.rent1) * D.homeNow.scale[s.home || 'a2'], cur(s)) / 50) * 50; };
const typHealthLocal = s => Math.round(fromEur(usd(D.health.usAdult * adults(s) + D.health.usChild * kids(s)), cur(s)) / 10) * 10;
const style = s => s.style || 'comfortable';
const isCityArea = s => !!area(s) && !isSpain(s) && (s.life === 'city' || (area(s).life.length === 1 && area(s).life[0] === 'city'));
const carDefault = s => isCityArea(s) ? 'public' : 'car';
const e2 = v => '€' + v.toFixed(2);
const nb = (v, one, many) => v + ' ' + (v === 1 ? one : many);

/* the typical Spanish home for this area: rent a month and price */
function typical(s) {
  const a = area(s) || D.areas['malaga-city'], h = D.homes[s.home] || D.homes.a2, t = town(s);
  const saleM2 = (t && t.sale) || a.sale, rentM2 = (t && t.rent) || a.rent;
  return { rent: r10(rentM2 * h.m2 * h.rent), price: r1k(saleM2 * h.m2 * h.sale), saleM2, rentM2 };
}

/* all the sums, in euros a month */
function calc(s) {
  const c = city(s), a = area(s) || D.areas['malaga-city'], h = D.homes[s.home] || D.homes.a2, cu = c.cur, st = style(s);
  const tx = D.tax[a.r], plan = s.plan || 'rent', ad = adults(s), ki = kids(s), typ = typical(s);
  const move = s.move || carDefault(s), cars = (move === 'car' || move === 'both') ? Math.min(s.cars || 1, ad) : 0;

  /* Spain, line by line */
  const sp = {};
  const cd = cityData(s);
  sp.shop = (Y.food.adult1 + (ad - 1) * Y.food.adult2 + ki * Y.food.child) * Y.food.life[st] * (cd.food || Y.food.region[a.r] || 1);
  const menu = (Y.menu.region[a.r] || Y.menu.default) * (Y.menu.band[String(a.band)] || 1), pa = Y.menu.perAdult[st];
  const outAdult = pa.menus * menu + pa.dinners * menu * Y.menu.dinner + pa.coffees * Y.menu.coffee;
  sp.out = outAdult * (ad + ki * Y.menu.child);
  sp.bills = (Y.bills.power[s.home] || Y.bills.power.a2) + (Y.bills.water[h.kind] || 35) * (cd.water ? cd.water / 400 : 1) + Y.bills.fibre + Y.bills.mobile * ad;
  const carEach = a.r === 'can' ? Y.car.perCarCan : Y.car.perCar;
  const passAdult = typeof cd.pass === 'number' ? cd.pass : Y.pass[s.area] || (isCityArea(s) ? Y.pass.city : Y.pass.other);
  sp.car = cars * carEach + (cars && isCityArea(s) ? Y.car.cityParking : 0);
  sp.pass = (move === 'public' || move === 'both') ? passAdult * ad + Y.pass.child * ki : 0;
  sp.transport = sp.car + sp.pass;
  sp.health = s.from === 'eu' ? 0 : D.health.spainAdult * ad + D.health.spainChild * ki;
  sp.schools = ki ? (s.schools === 'intl' ? Y.schools.intl : Y.schools.state) * ki : 0;
  sp.leisure = ((Y.leisure.gym[st] + Y.leisure.out[st]) * ad + Y.leisure.child[st] * ki) * (Y.menu.band[String(a.band)] || 1);
  sp.clothes = Y.clothes.adult[st] * ad + Y.clothes.child[st] * ki;
  sp.help = Y.help.hours[st] * 52 / 12 * Y.help.rate + (h.kind === 'villa' ? Y.help.garden : 0);
  /* Spain home: the visitor's own figure, or typical */
  const own = s.spainHome > 0;
  const price = plan === 'rent' ? typ.price : (own ? s.spainHome : typ.price);
  const rent = plan === 'rent' ? (own ? s.spainHome : typ.rent) : typ.rent;
  const loan = price * D.mortgage.ltv / 100, deposit = price - loan;
  const payment = pmt(loan, D.mortgage.rate, D.mortgage.years);
  const owning = price * D.running.ibiPct / 100 / 12 + h.m2 * D.running.community[h.kind] + h.m2 * D.running.insurePerM2;
  const taxRate = h.kind === 'new' ? (tx.vat + tx.ajd) / 100 : H.scale(tx.itp, price, tx.whole) / price;
  const buyCosts = price * taxRate + Math.max(D.fees.notaryMin, price * D.fees.notaryPct / 100) + Math.max(D.fees.lawyerMin, price * D.fees.lawyerPct / 100) * (1 + D.fees.lawyerVat / 100) + (plan === 'mortgage' ? D.fees.valuation : 0);
  sp.home = plan === 'rent' ? rent : plan === 'mortgage' ? payment : 0;
  sp.owning = plan === 'rent' ? 0 : owning;
  sp.homeOwn = own;
  const cash = plan === 'rent' ? rent * D.rentIn.months : plan === 'mortgage' ? deposit + buyCosts : price + buyCosts;

  /* now, line by line: the city's living total split by national spending weights */
  const sh = D.shares[s.from] || D.shares.other, live = usd(c.live1) * hh(s) * Y.lifeNow[st];
  const now = {};
  ['shop', 'out', 'bills', 'transport', 'leisure', 'clothes'].forEach(k => { now[k] = live * sh[k]; });
  const pk = { USD: 'USD', GBP: 'GBP', EUR: 'EUR' }[cu] || 'other';
  const rateNow = pk === 'other' ? usd(Y.help.rateNow.other) : toEur(Y.help.rateNow[pk], pk);
  now.help = Y.help.hours[st] * 52 / 12 * rateNow;
  now.home = (s.typHousing || !s.nowHousing) ? usd(c.rent1) * D.homeNow.scale[s.home || 'a2'] : toEur(s.nowHousing, cu);
  now.homeTyp = !!(s.typHousing || !s.nowHousing);
  now.owning = 0;
  now.health = s.from === 'us' ? ((s.typHealth || !s.nowHealth) ? usd(D.health.usAdult * ad + D.health.usChild * ki) : toEur(s.nowHealth, cu)) : 0;
  now.schools = ki && s.schools === 'intl' ? (pk === 'other' ? usd(D.schools.nowPrivate.other) : toEur(D.schools.nowPrivate[pk], pk)) * ki : 0;

  const KEYS = ['home', 'owning', 'shop', 'out', 'bills', 'transport', 'health', 'schools', 'leisure', 'clothes', 'help'];
  const sum = o => KEYS.reduce((t, k) => t + (o[k] || 0), 0);
  now.total = sum(now); sp.total = sum(sp);
  now.daily = now.total - now.home - now.owning; sp.daily = sp.total - sp.home - sp.owning;
  return { c, a, h, tx, plan, typ, move, cars, menu, passAdult, carEach, cd, now, sp, price, rent, loan, deposit, payment, owning, buyCosts, cash, saving: now.total - sp.total, KEYS };
}

function analyse(s, ctx) {
  const x = calc(s), c = x.c, p = placeName(s), cu = cur(s), plan = x.plan, st = style(s), now = x.now, sp = x.sp;
  const why = [], watch = [];
  const pctSave = now.total ? x.saving / now.total : 0;
  const level = pctSave >= 0.05 ? 'less' : pctSave <= -0.05 ? 'more' : 'same';
  /* a range, not a single figure: plus or minus 5% of the Spain month, to the nearest €50 (21 Nov) */
  const sw = Math.max(100, Math.round(sp.total * 0.05 / 50) * 50), r50 = v => Math.round(v / 50) * 50;
  const rng = v => eur(Math.max(50, r50(Math.abs(v) - sw))) + ' to ' + eur(r50(Math.abs(v) + sw));
  const V = {
    less: ['LOWER COSTS', 'Spain costs you about ' + rng(x.saving) + ' a month less', '#2E7D4F'],
    same: ['ABOUT THE SAME', 'Spain costs about the same as now', '#B7791F'],
    more: ['HIGHER COSTS', 'Spain costs you about ' + rng(x.saving) + ' a month more', '#B3261E']
  }[level];
  const planWord = plan === 'mortgage' ? 'buying with a mortgage' : plan === 'cash' ? 'buying in cash' : 'renting';
  const homeWord = x.h.n.charAt(0).toLowerCase() + x.h.n.slice(1);
  const who = nb(adults(s), 'adult', 'adults') + (kids(s) ? ' and ' + nb(kids(s), 'child', 'children') : '');
  const styleWord = ADV[st];
  const carNeeded = !isCityArea(s) && !isSpain(s);

  /* now against Spain */
  const am = v => cu === 'EUR' ? 'a month' : 'a month, ' + homeSub(s, v).replace('About', 'about');
  const rows = [
    { label: 'Now, in ' + c.n, value: eur(now.total), sub: am(now.total) },
    { label: 'In ' + p + ', ' + planWord, value: eur(sp.total), sub: am(sp.total), hi: true }
  ];
  const bars = (() => {
    const list = [['Daily life now', now.daily, 'need'], ['Daily life in Spain', sp.daily, ''], ['Your home now', now.home + now.owning, 'need'], ['Your home in Spain', sp.home + sp.owning, '']];
    const max = Math.max.apply(null, list.map(r => r[1]).concat(1));
    return `<div class="st-bars">${list.map(r => `<div class="row"><span>${r[0]}</span><div class="track"><div class="fill ${r[2]}" style="width:${Math.max(2, Math.round(r[1] / max * 100))}%"></div></div><b>${eur(r[1])}</b></div>`).join('')}</div>`;
  })();
  const figures = {
    title: 'YOUR MONTH, SIDE BY SIDE', cls: '', rows,
    highlight: eur(Math.abs(x.saving)) + ' a month ' + (x.saving >= 0 ? 'less' : 'more') + ' in Spain',
    neg: x.saving < 0,
    highlightSub: 'That is ' + eur(r10(Math.abs(x.saving * 12))) + ' a year' + (cu !== 'EUR' ? ', about ' + local(s, Math.abs(x.saving * 12)) : '') + '. For ' + who + ', living ' + styleWord + ', ' + planWord + ' a ' + homeWord + '.',
    extra: ''
  };

  /* key box: the cash you need on day one */
  const keyDate = plan === 'rent'
    ? { label: 'CASH TO MOVE IN', text: eur(x.cash), sub: 'First month, deposit and one month of guarantee' }
    : plan === 'cash'
      ? { label: 'CASH NEEDED TO BUY', text: eur(r1k(x.cash)), sub: 'Price ' + eur(x.price) + ' plus about ' + eur(r1k(x.buyCosts)) + ' in taxes and fees' }
      : { label: 'CASH NEEDED TO BUY', text: eur(r1k(x.cash)), sub: (100 - D.mortgage.ltv) + '% deposit plus about ' + eur(r1k(x.buyCosts)) + ' in taxes and fees' };

  /* line by line, as cards: each line shows Spain and now side by side, with the difference */
  const nowName = c.n.replace(/^./, ch => ch.toUpperCase());
  const homeNote = plan === 'rent' ? (sp.homeOwn ? 'Your own rent figure' : 'Typical rent for a ' + homeWord) : plan === 'mortgage' ? 'Mortgage on ' + (sp.homeOwn ? 'your price' : 'a typical ' + homeWord) : 'Bought in cash, so no rent or mortgage';
  const transNote = x.move === 'public' ? (x.passAdult ? 'Travel pass ' + e2(x.passAdult) + ' a month per adult' : 'Buses free for residents with the resident pass') : (x.cars > 1 ? 'Two cars' : 'A car') + ' to run' + (x.move === 'both' ? ', plus travel passes' : '') + ', not buying it';
  const L = [
    { g: 'home', k: 'home', t: 'Your home', ic: 'home', note: homeNote, nowNote: now.homeTyp ? 'Typical for ' + c.n : 'Your figure' },
    plan !== 'rent' ? { g: 'home', k: 'owning', t: 'Owning costs', ic: 'key', note: 'IBI (council tax), community fees and insurance' } : null,
    { g: 'day', k: 'shop', t: 'Food shop', ic: 'cart', week: true, note: 'Mid-range supermarket, for ' + who },
    { g: 'day', k: 'out', t: 'Eating out', ic: 'fork', week: true, note: 'Menú del día about ' + e2(x.menu) + ', dinner for two about ' + eur(r10(x.menu * Y.menu.dinner * 2)) },
    { g: 'day', k: 'leisure', t: 'Gym and leisure', ic: 'gym', note: 'Gym about ' + eur(Y.leisure.gym[st]) + ' a month, plus going out' },
    { g: 'day', k: 'clothes', t: 'Clothes and personal care', ic: 'shirt', note: '' },
    sp.help ? { g: 'day', k: 'help', t: 'Help at home', ic: 'help', note: Y.help.hours[st] ? Y.help.hours[st] + ' hours a week at about ' + eur(Y.help.rate) + ' an hour' + (x.h.kind === 'villa' ? ', plus garden and pool' : '') : 'Garden and pool' } : null,
    { g: 'run', k: 'bills', t: 'Bills', ic: 'bolt', note: 'Electricity, water, fibre and a mobile each' },
    { g: 'run', k: 'transport', t: 'Getting around', ic: x.move === 'public' ? 'bus' : 'car', note: transNote },
    { g: 'fam', k: 'health', t: 'Health cover', ic: 'heart', note: s.from === 'eu' ? 'Public healthcare' : 'Private cover, needed for most non-EU visas', nowNote: s.from === 'us' ? (s.typHealth || !s.nowHealth ? 'Typical premiums' : 'Your premiums') : 'Public healthcare' },
    kids(s) ? { g: 'fam', k: 'schools', t: 'Schools', ic: 'school', note: s.schools === 'intl' ? 'International school fees' : 'State school, with books and extras' } : null
  ].filter(Boolean);
  const ICON = {
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
    cart: '<path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L19.5 8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
    fork: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 3c-2.2 1.8-2.2 7 0 8.5V21"/>',
    gym: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    shirt: '<path d="M9 3 4 6l2 4 2-1v11h8V9l2 1 2-4-5-3a3 3 0 0 1-6 0z"/>',
    help: '<path d="M15 3 9.5 13.5M6 21l2.5-7.5 4 1.8L9.8 21z"/><path d="M17 15v5M14.5 17.5h5"/>',
    bolt: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    bus: '<rect x="5" y="3" width="14" height="14" rx="2"/><path d="M5 11h14M8.5 20.5V17M15.5 20.5V17"/>',
    car: '<path d="M4 16v-4l2-5h12l2 5v4z"/><path d="M4 12h16"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4 4 0 0 1 12 7.2a4 4 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
    school: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3.5 2.4 8.5 2.4 12 0v-5"/>'
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ''}</svg>`;
  const unit = (l, v) => l.week ? eur(r10(v * 12 / 52)) : eur(v);
  const diffPill = (l) => {
    const d = (now[l.k] || 0) - (sp[l.k] || 0);
    if (Math.abs(d) < 10) return `<span class="st-pill same">About the same</span>`;
    return `<span class="st-pill ${d > 0 ? 'less' : 'more'}">${eur(Math.abs(d))} a month ${d > 0 ? 'less' : 'more'}</span>`;
  };
  const card = l => {
    const a1 = sp[l.k] || 0, a0 = now[l.k] || 0, mx = Math.max(a1, a0, 1);
    const bar = (v, cls, name, n) => `<div class="st-lr ${cls}"><span>${H.esc(name)}</span><i><s style="width:${v ? Math.max(3, Math.round(v / mx * 100)) : 0}%"></s></i><b>${v ? unit(l, v) : (l.k === 'health' ? 'Public' : '&ndash;')}</b>${n ? `<em>${H.esc(n)}</em>` : ''}</div>`;
    return `<div class="st-lc"><div class="st-lch"><span class="st-ic">${icon(l.ic)}</span><h4>${l.t}<small>${l.week ? 'a week' : 'a month'}</small></h4>${diffPill(l)}</div>
      ${bar(a1, 'sp', p, '')}${bar(a0, 'now', nowName, l.nowNote || '')}
      ${l.note ? `<p>${H.esc(l.note)}</p>` : ''}</div>`;
  };
  /* the three lines that move the most lead */
  const top = L.slice().sort((a, b) => Math.abs((now[b.k] || 0) - (sp[b.k] || 0)) - Math.abs((now[a.k] || 0) - (sp[a.k] || 0))).slice(0, 3);
  const topHtml = `<div class="st-top">${top.map(l => { const d = (now[l.k] || 0) - (sp[l.k] || 0); return `<div class="${d >= 0 ? 'less' : 'more'}"><span class="st-ic">${icon(l.ic)}</span><span class="t">${l.t}</span><b>${eur(Math.abs(d))}</b><span class="u">a month ${d >= 0 ? 'less' : 'more'} in ${H.esc(p)}</span></div>`; }).join('')}</div>`;
  const ORDER = ['home', 'owning', 'shop', 'out', 'bills', 'transport', 'health', 'schools', 'leisure', 'clothes', 'help'];
  const cardsHtml = `<h5 class="st-lg">EVERY LINE, SPAIN AGAINST NOW</h5><div class="st-lcg">${ORDER.map(k => L.find(l => l.k === k)).filter(Boolean).map(card).join('')}</div>`;
  const cell = v => `<td>${v ? eur(v) : '&ndash;'}</td>`;
  const table = `<details class="st-more"><summary>See every line as a table</summary><div class="st-tblw"><table class="st-tbl"><thead><tr><th></th><th>${H.esc(nowName.toUpperCase())}</th><th>${H.esc(p.toUpperCase())}</th></tr></thead><tbody>${L.map(l => `<tr><td>${l.t}</td>${cell(now[l.k])}${cell(sp[l.k])}</tr>`).join('')}<tr class="tot"><td>Each month</td><td>${eur(now.total)}${cu !== 'EUR' ? `<em>${local(s, now.total)}</em>` : ''}</td><td>${eur(sp.total)}${cu !== 'EUR' ? `<em>${local(s, sp.total)}</em>` : ''}</td></tr></tbody></table></div></details>`;
  const prices = [
    ['Weekly food shop', eur(r10(sp.shop * 12 / 52)), 'For ' + who],
    ['Menú del día', e2(x.menu), 'Three courses and a drink'],
    ['Dinner for two', eur(r10(x.menu * Y.menu.dinner * 2)), 'Good local restaurant, with wine'],
    ['Coffee', e2(Y.menu.coffee), 'Café con leche at a bar'],
    ['Petrol', e2(Y.car.petrol), 'A litre. Diesel ' + e2(Y.car.diesel)],
    ['Travel pass', x.passAdult ? e2(x.passAdult) : 'Free', x.cd.passNote || (isCityArea(s) ? 'A month, per adult' : 'A month, buses between towns')],
    ['Electricity', eur(Y.bills.power[s.home] || 70), 'A month, more with winter heating'],
    ['Gym', eur(Y.leisure.gym[st]), 'A month. Low-cost from €10'],
    ['Help at home', eur(Y.help.rate), 'An hour, cleaning']
  ];
  const typLine = plan === 'rent'
    ? 'Typical rent for a ' + homeWord + ' in ' + p + ' is about ' + eur(x.typ.rent) + ' a month' + (sp.homeOwn ? '. You used ' + eur(s.spainHome) + '.' : '.')
    : 'A typical ' + homeWord + ' in ' + p + ' costs about ' + eur(x.typ.price) + (sp.homeOwn ? '. You used ' + eur(s.spainHome) + '.' : '.');
  const cityLine = x.cd.town ? ' Daily costs use ' + x.cd.town + "'s own figures where it has them." : isSpain(s) ? ' Spain as a whole uses national averages.' : '';
  const extraCards = [
    { title: 'WHERE THE DIFFERENCE IS', html: topHtml + cardsHtml + table + `<p class="st-src">${typLine}${cityLine} Figures in euros${cu !== 'EUR' ? ', with ' + cu + ' at ' + D.fx[cu] + ' to the euro (' + D.fx.date + ')' : ''}.</p>` },
    { title: 'WHAT THINGS COST IN ' + p.toUpperCase(), html: `<div class="st-prices">${prices.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b><em>${H.esc(r[2])}</em></div>`).join('')}</div>` }
  ];

  /* why */
  const dDaily = now.daily - sp.daily, dHome = (now.home + now.owning) - (sp.home + sp.owning);
  why.push([dDaily >= 0 ? 'ok' : 'no', 'Daily life for ' + who + ': about ' + eur(sp.daily) + ' a month in ' + p + ', against ' + eur(now.daily) + ' in ' + c.n + (Math.abs(dDaily) > 20 ? ', ' + eur(Math.abs(dDaily)) + (dDaily >= 0 ? ' less.' : ' more.') : '.')]);
  const shopOut = (now.shop + now.out) - (sp.shop + sp.out);
  why.push([shopOut >= 0 ? 'ok' : 'q', 'Food: about ' + eur(r10(sp.shop * 12 / 52)) + ' a week at the supermarket, and a menú del día for about ' + eur(Math.round(x.menu)) + '. Eating out is where Spain feels most different.']);
  why.push([dHome >= 0 ? 'ok' : 'no', 'Your home: ' + eur(now.home) + ' a month now' + (now.homeTyp ? ' (typical for ' + c.n + ')' : '') + ', against ' + eur(sp.home + sp.owning) + (plan === 'cash' ? ' in owning costs, bought in cash.' : plan === 'mortgage' ? ' with a mortgage and owning costs.' : ' in rent.')]);
  if (x.move === 'public' && carNeeded) why.push(['no', 'Most people in ' + p + ' need a car. Buses run between towns but not often, so we have included passes only. A car adds about ' + eur(x.carEach) + ' a month.']);
  else if (x.cars) why.push(['q', 'A car costs about ' + eur(x.carEach) + ' a month to run in Spain' + (isCityArea(s) ? ', plus parking in the city' : '') + ', before you buy it.']);
  if (s.from === 'us') why.push([sp.health < now.health ? 'ok' : 'q', 'Health cover: ' + eur(now.health) + ' a month now, about ' + eur(sp.health) + ' for private cover in Spain.']);
  else if (s.from === 'eu') why.push(['ok', 'EU citizens working in Spain, or with an S1 form, use public healthcare, so no private cover is included.']);
  else why.push(['q', 'Private health cover of about ' + eur(sp.health) + ' a month is included. Most non-EU visas require it.' + (s.from === 'uk' ? ' UK state pensioners can often use an S1 form instead.' : '')]);
  if (kids(s) && s.schools === 'intl') why.push(['q', 'International school fees of about ' + eur(Y.schools.intl) + ' per child a month are included, before extras.']);
  const tw = town(s);
  if (tw && (!tw.sale || !tw.rent)) why.push(['q', tw.n + ' has no published ' + (!tw.sale && !tw.rent ? 'prices' : !tw.sale ? 'sale price' : 'rent') + ', so the typical home uses the ' + x.a.n + ' average.']);

  /* watch */
  if (cu !== 'EUR') watch.push(['Exchange rates', 'Your Spanish costs are in euros. A 10% move in the ' + cu + ' changes them by about ' + local(s, sp.total * 0.1) + ' a month. Moving money through a specialist, not your bank, saves on every transfer.']);
  if (s.from !== 'eu') watch.push(['Your visa income', 'To live in Spain on a visa you show income: ' + eurExact(D.visa.dnv) + ' a month for the Digital Nomad Visa, or ' + eur(D.visa.nlv) + ' a year for the Non-Lucrative Visa, more with family.']);
  if (carNeeded && x.move !== 'car') watch.push(['Getting around', 'Outside the cities, life in Spain is built around the car. Check bus times from the home you choose before you rely on them.']);
  watch.push(['Your home', plan === 'rent' ? 'Without Spanish payslips, landlords often ask for several months in advance, and good long-term rentals in ' + p + ' go quickly.' : 'Buying adds taxes and fees of about ' + eur(r1k(x.buyCosts)) + ' you do not get back, so buying suits a long stay.']);
  watch.push(['Winter bills', 'Many Spanish homes are poorly insulated, so winter electricity surprises people. Ask for the energy certificate and look for heat pumps (aerotermia).']);
  watch.push(['Tax', 'Living in Spain more than 183 days a year usually makes you tax resident here, on your worldwide income.' + (s.from === 'us' ? ' US citizens still file US returns.' : '')]);

  const steps = [
    { title: 'Read Cost of Living Made Simple', text: 'Budgets, regions and the costs people forget, in plain English.', url: ctx.guideUrl, button: 'Read the guide', guide: 'Cost of Living Made Simple' },
    { title: 'Book a strategy call', text: 'We go through your budget for ' + p + ' line by line, and plan the money side of your move.', url: ctx.callUrl, button: 'Book a Strategy Call', primary: true }
  ];
  if (s.from !== 'eu') steps.push({ cross: 'visa' });
  steps.push({ cross: plan === 'rent' ? 'rental' : plan === 'cash' ? 'buying' : 'mortgages' });
  steps.push({ title: 'Build your whole Spain plan', text: 'Your costs alongside your visa, places and homes, in one plan.', url: ctx.planUrl, button: 'Build My Spain Plan', msp: true });

  const emailExtras = [
    { title: 'LINE BY LINE, EACH MONTH', items: L.map(l => l.t + ': now ' + eur(now[l.k] || 0) + ', in ' + p + ' ' + eur(sp[l.k] || 0)).concat(['Each month: now ' + eur(now.total) + ', in ' + p + ' ' + eur(sp.total)]) },
    { title: 'WHAT THINGS COST IN ' + p.toUpperCase(), items: prices.map(r => r[0] + ': ' + r[1] + ' (' + r[2] + ')') }
  ];

  return {
    level, verdict: { label: V[0], title: V[1], colour: V[2] }, callFocus: s.spainHome > 0,
    summary: 'From ' + c.n.replace(/^the /, 'the ') + ' to ' + p + (town(s) ? (/^Costa /.test(x.a.n) ? ' on the ' : ', ') + x.a.n : '') + ', ' + who + ', living ' + styleWord + ', ' + planWord + '.',
    figures, keyDate, why, watch, extraCards, emailExtras, steps,
    sample: [['NOW, ' + c.n.toUpperCase(), eur(now.total) + ' a month'], [p.toUpperCase(), eur(sp.total) + ' a month'], [x.saving >= 0 ? 'YOU SAVE' : 'IT COSTS MORE', 'About ' + rng(x.saving) + ' a month', 'o'], ['WEEKLY FOOD SHOP', eur(r10(sp.shop * 12 / 52))]],
    card: { figure: eur(r50(Math.abs(x.saving))), after: x.saving >= 0 ? 'a month less, roughly' : 'a month more, roughly', sub: c.n + ' to ' + p + ', daily life and your home.' },
    fine: 'This comparison is indicative, not financial advice. Spanish daily costs are built from ' + D.sources.daily + '. Your current city lines split the ' + D.sources.cities + ' by ' + (D.shares[s.from] || D.shares.other).basis + ', so they are estimates. The typical home uses ' + D.sources.property + '; your area uses ' + x.a.basis + '. Mortgages use ' + D.mortgage.rate + '% fixed over ' + D.mortgage.years + ' years with ' + D.mortgage.ltv + '% borrowed. Currency conversions use ' + D.sources.fx + '. Version ' + D.version + '. ' + D.status + '.',
    fields: { from: s.from, city: s.city, household: adults(s) + kids(s), kids: kids(s), schools: s.schools || '', area: s.area, town: town(s) ? town(s).n : '', home: s.home, plan, transport: x.move, lifestyle: st, now_total: Math.round(now.total), spain_total: Math.round(sp.total), saving: Math.round(x.saving), spain_home: Math.round(sp.home), food_week: r10(sp.shop * 12 / 52), cash_needed: Math.round(x.cash), verdict: level }
  };
}

window.SandtonsTools.define({
  id: 'cost', anchor: 'cost-check', name: 'Cost of Living Comparison', label: 'COST OF LIVING COMPARISON', resultLabel: 'YOUR COST OF LIVING',
  category: 'COST OF LIVING', heroImg: 'COL-01-hero.jpg', guideCover: 'MSP-guide-cost.jpg', goLine: 'Here is your cost of living.', askResult: ['Is eating out really cheaper in Spain?', 'What happens on a strategy call?'], heroPos: 'center 40%', resultPos: 'center 40%',
  heroTitle: 'What Will Daily Life in Spain Cost You?', startCta: 'Compare My Costs', time: 'About 2 minutes.',
  ticks: [['Your month, line by line', 'Food shop, eating out, bills, transport, schools and more.'], ['Your city against a Spanish town', 'In euros and your own currency.'], ['Your home included', 'A typical rent or price, or your own figure.']],
  cardLine: 'Daily life now against daily life in Spain, line by line: food, bills, transport, schools and your home.', cardCta: 'Compare My Costs',
  defaultCall: 'https://scheduler.zoom.us/sandtons/cost-of-living-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Cost-of-Living-Made-Simple-October-2026.pdf',
  fresh: () => ({ city: null, family: null, kids: 1, schools: null, life: null, area: null, town: null, home: null, plan: null, spainHome: null, move: null, cars: 1, style: null, nowHousing: null, typHousing: false, nowHealth: null, typHealth: false }),
  carry(s, m) {
    let n = 0;
    if (m.who && !s.family) { s.family = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'partner_kids'; if (m.kids) s.kids = m.kids; n++; }
    if (m.life && m.life.length && !s.life) { const l = m.life.find(v => LIFE.some(x => x[0] === v)); if (l) { s.life = l; n++; } }
    if (m.tenure && !s.plan) { s.plan = m.tenure === 'rent' ? 'rent' : m.mortgage ? 'mortgage' : 'cash'; n++; }
    return n;
  },
  onPick(s, k, v) {
    if (k === 'from') s.city = null;
    if (k === 'family' && !hasKids(s)) { s.kids = 1; s.schools = null; }
    if (k === 'family' && adults(s) < 2) s.cars = 1;
    if (k === 'life') { s.area = v === 'spain' ? 'spain' : null; s.town = null; s.move = v === 'spain' ? 'car' : null; }
    if (k === 'area') { s.town = null; s.move = carDefault(s); }
    if (k === 'home' || k === 'plan' || k === 'area' || k === 'town') s.spainHome = null;
  },
  steps: [
    { id: 'from', ask: ['Is Spain really cheaper than where I live?', 'How do exchange rates affect my budget?'], title: 'Where do you live now?', sub: 'We compare what you spend now with Spain, in your own currency.', body: (s, U) => U.from(), ok: s => !!s.from },
    { id: 'city', ask: ['What if my city is not listed?', 'How are the city costs worked out?'], title: 'Which city are you closest to?', sub: 'Pick the nearest. Costs vary a lot from city to city.',
      body: (s, U) => U.opts('city', Object.entries(D.cities).filter(e => e[1].g === s.from).map(e => [e[0], e[1].n]).concat([['other', s.from === 'other' ? 'Somewhere else' : GROUP[s.from].replace(/^./, c => c.toUpperCase()) + ' as a whole', 'A typical city, if yours is not listed']]), true), ok: s => !!s.city },
    { id: 'family', ask: ['How much are international schools?', 'How does healthcare work for families?'], title: 'Who is moving?', sub: 'Food, health cover, schools and the rest follow your household.',
      body: (s, U) => U.opts('family', FAMILY, true) + (hasKids(s) ? U.sub('How many children?', U.count('kids', 4)) + U.sub('Which schools?', U.opts('schools', [['state', 'State schools', 'Free, in Spanish'], ['intl', 'Private or international', 'We include the fees, now and in Spain']], true)) : ''),
      ok: s => !!s.family && (!hasKids(s) || !!s.schools) },
    { id: 'life', ask: ['Can I live in a city and be near the beach?', 'What is Interior living like?'], title: 'What kind of life in Spain?', sub: 'This narrows the places to compare.', body: (s, U) => U.opts('life', LIFE), ok: s => !!s.life },
    { id: 'area', ask: ['Which areas are best value?', 'Where do most people from abroad live?'], title: 'Where in Spain?', sub: 'Pick one area. You can run the comparison again for another.',
      body: (s, U) => {
        const list = Object.entries(D.areas).filter(e => e[1].life.includes(s.life)).sort((a, b) => a[1].n.localeCompare(b[1].n)).map(e => [e[0], e[1].n, D.tax[e[1].r].n.replace(/^the /, '').replace(/^./, c => c.toUpperCase())]);
        const t = towns(s);
        return U.opts('area', list) + (t ? U.sub('Which town or district?', U.opts('town', t.map((x, i) => [i, x.n]).concat([['all', 'Anywhere in ' + area(s).n, 'The area average']]), true)) : '');
      },
      skip: s => s.life === 'spain',
      ok: s => !!s.area && (!towns(s) || s.town !== null) },
    { id: 'style', ask: ['How much is a menú del día?', 'Is help at home common in Spain?'], title: 'How do you like to live?', sub: 'We use the same way of living now and in Spain, so the comparison is fair.', body: (s, U) => U.opts('style', STYLE), ok: s => !!s.style },
    { id: 'move', ask: ['Do I need a car in Spain?', 'Can I drive on my licence from home?'], title: 'How will you get around?',
      sub: s => isSpain(s) ? 'Across Spain, most people outside the big cities have a car.' : isCityArea(s) ? 'In ' + placeName(s) + ' most people manage without a car.' : 'Outside the cities, most people in ' + placeName(s) + ' have a car.',
      body: (s, U) => U.opts('move', MOVE) + ((s.move === 'car' || s.move === 'both') && adults(s) > 1 ? U.sub('How many cars?', U.opts('cars', [[1, 'One car'], [2, 'Two cars']], true)) : ''),
      ok: s => !!s.move },
    { id: 'home', ask: ['How big is a typical Spanish apartment?', 'New build or resale: which is better?'], title: 'What home are you looking for?', sub: 'We include a typical home of this size in Spain, and the same size where you are now.',
      body: (s, U) => U.opts('home', Object.entries(D.homes).map(e => [e[0], e[1].n, 'About ' + e[1].m2 + ' m²'])), ok: s => !!s.home },
    { id: 'plan', ask: ['Should I rent before I buy?', 'Can I get a Spanish mortgage?'], title: 'Rent or buy?', sub: s => 'We use a typical figure for ' + placeName(s) + '. Change it if you have one in mind.',
      body: (s, U) => {
        if (!s.plan) return U.opts('plan', PLANS);
        const typ = typical(s), rent = s.plan === 'rent';
        return U.opts('plan', PLANS) + U.sub(rent ? 'Rent each month' : 'Price of the home', U.money('spainHome', rent ? 'Typical ' + eur(typ.rent) + ' a month. Leave blank to use it' : 'Typical ' + eur(typ.price) + '. Leave blank to use it', (rent ? typ.rent : typ.price).toLocaleString('en-GB'), [], '€'));
      },
      ok: s => !!s.plan },
    { id: 'housing', ask: ['What does renting cost to move in?', 'Are bills included in Spanish rents?'], title: 'What do you pay for your home now?', sub: s => 'Rent or mortgage each month' + (cur(s) !== 'EUR' ? ', in ' + cur(s) : '') + '. Or use a typical figure for ' + city(s).n + '.',
      body: (s, U) => U.money('nowHousing', 'Each month' + (cur(s) !== 'EUR' ? ', in ' + cur(s) : ', in euros'), typNowLocal(s).toLocaleString('en-GB'), [], sym(s)) + U.flag('typHousing', 'Not sure: use a typical ' + sym(s).trim() + typNowLocal(s).toLocaleString('en-GB') + ' for a home this size in ' + city(s).n),
      note: s => s.nowHousing && cur(s) !== 'EUR' ? 'About ' + eur(toEur(s.nowHousing, cur(s))) + ' a month.' : '',
      ok: s => !!s.typHousing || s.nowHousing > 0 },
    { id: 'health', ask: ['Is private health insurance required for a visa?', 'Can I use public healthcare?'], title: 'What does health cover cost you now?', sub: 'Premiums each month for your household, before deductibles.', skip: s => s.from !== 'us',
      body: (s, U) => U.money('nowHealth', 'Each month, in USD', typHealthLocal(s).toLocaleString('en-GB'), [], '$') + U.flag('typHealth', 'Not sure: use a typical $' + typHealthLocal(s).toLocaleString('en-GB') + ' for your household'),
      ok: s => !!s.typHealth || s.nowHealth > 0 }
  ],
  analyse,
  examples: [
    { name: 'Henrik and Ingrid', who: 'From Stockholm to a serviced residence in Salamanca, Madrid', img: 'MSP-17-persona-henrik-ingrid.jpg?v=84', st: { from: 'eu', city: 'stockholm', family: 'partner', life: 'city', area: 'madrid-city', town: 2, style: 'generous', move: 'public', home: 'a3', plan: 'cash', spainHome: 3200000, typHousing: true } },
    { name: 'Mike and Jenni', who: 'Retiring from Bristol to Estepona, renting first', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { from: 'uk', city: 'bristol', family: 'partner', life: 'coastal', area: 'costa-del-sol', town: 1, style: 'comfortable', move: 'car', cars: 1, home: 'a3', plan: 'rent', spainHome: 1800, nowHousing: 1350 } },
    { name: 'Paul', who: 'From Edinburgh, renting in Madrid', img: 'MSP-03-persona-paul.jpg?v=84', st: { from: 'uk', city: 'edinburgh', family: 'me', life: 'city', area: 'madrid-city', town: 'all', style: 'comfortable', move: 'public', home: 'a2', plan: 'rent', spainHome: 1500, typHousing: true } },
    { name: 'Sara and Axel', who: 'From London, buying in Madrid', img: 'MSP-04-persona-sara-axel-poppy.jpg?v=84', st: { from: 'uk', city: 'london', family: 'partner_kids', kids: 1, schools: 'intl', life: 'city', area: 'madrid-city', town: 'all', style: 'comfortable', move: 'public', home: 'a3', plan: 'mortgage', spainHome: 650000, typHousing: true } },
    { name: 'Rick and Donna', who: 'From Scottsdale to a golf villa near Marbella', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', city: 'phoenix', family: 'partner', life: 'coastal', area: 'costa-del-sol', town: 2, style: 'generous', move: 'car', cars: 2, home: 'vl', plan: 'cash', spainHome: 950000, typHousing: true, typHealth: true } },
    { name: 'Grace', who: 'From Cork to a finca in Andalucía', img: 'MSP-06-persona-grace.jpg?v=84', st: { from: 'eu', city: 'dublin', family: 'me', life: 'interior', area: 'alpujarras', style: 'comfortable', move: 'car', home: 'vl', plan: 'cash', spainHome: 350000, typHousing: true } },
    { name: 'Sophie', who: 'From Ghent, renting in Las Palmas', img: 'MSP-16-persona-sophie.jpg?v=84', st: { from: 'eu', city: 'brussels', family: 'me', life: 'island', area: 'gran-canaria', town: 0, style: 'comfortable', move: 'public', home: 'a1', plan: 'rent', spainHome: 1300, typHousing: true } },
  ]
});
})();
