/* Find My Spain (B1.1): where and how would I like to live?
   One tool with many doors: the page it sits on (L0 to L5, P0 to P7) sets the opening, the photo,
   the examples and what is ticked at the start; every door shares the same questions and formula.
   Places come from Sandtons Place Records (fms-data.json); prices, rents and home sizes from the
   shared Cost of Living data, so the figures agree with every other tool. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const F = (C.fms || {}).data, D = (C.cost || {}).data;
if (!F || !D || !window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H, eur = H.eur, esc = H.esc;

/* ---------- the lists ---------- */
const LIFE = [['coastal', 'Coastal living'], ['city', 'City living'], ['island', 'Island living'], ['interior', 'Interior living']];
const LNAME = { coastal: 'Coastal', city: 'City', island: 'Island', interior: 'Interior' };
const SETTING = [['town', 'A lively town', 'Shops, cafés and life on the doorstep'], ['community', 'A quiet community', 'Residential, calm, neighbours you know'], ['resort', 'A resort', 'Managed gardens, amenities, lock-up-and-leave'], ['countryside', 'Countryside or a village', 'Space, views and Spanish village life'], ['city', 'A city centre', 'Culture, restaurants, everything walkable']];
const PURPOSE = [['year', 'Living here year-round'], ['retire', 'Retiring'], ['second', 'A second home for regular visits'], ['remote', 'Working remotely from Spain'], ['income', 'Partly for rental income']];
const WHO = [['solo', 'On my own'], ['couple', 'As a couple'], ['family', 'As a family with children'], ['group', 'With friends or wider family']];
const WALK = [['walk', 'Walk to everything', 'I would rather not need a car'], ['mixed', 'Some walking, some driving'], ['drive', 'Happy to drive everywhere']];
const AIR = [[45, 'Within 45 minutes'], [75, 'Within 75 minutes'], [120, 'Within 2 hours'], [999, 'It does not matter']];
const INTL = [['important', 'Important', 'An international community and English widely spoken'], ['nice', 'Nice to have'], ['spanish', 'I prefer Spanish life']];
const DAYS = [['golf', 'Golf'], ['beach', 'The beach'], ['nature', 'Walking and nature'], ['culture', 'Culture and food'], ['social', 'A social life'], ['work', 'Work'], ['schools', 'Schools']];
const TENURE = [['rent', 'Rent', 'Many movers rent first'], ['buy', 'Buy'], ['unsure', 'Not sure yet']];
const BEDS = [[1, '1 bedroom'], [2, '2 bedrooms'], [3, '3 bedrooms'], [4, '4 or more']];
const GOLF_FREQ = [['often', 'Twice a week or more'], ['weekly', 'About once a week'], ['sometimes', 'Now and then']];
const GOLF_WHERE = [['frontline', 'On the course: frontline'], ['resort', 'Inside a golf resort'], ['near15', 'Courses within 15 minutes'], ['near30', 'Courses within 30 minutes']];
const BEACH = [['walk', 'Walk to the beach'], ['drive', 'A short drive is fine'], ['view', 'A sea view is enough']];
const SCHOOL = [['intl', 'An international school'], ['spanish', 'A Spanish school'], ['either', 'Either']];
const HOMES = F.homes;
const HN = id => (HOMES.find(h => h.id === id) || {}).n || id;
const MUSTS = s => {
  const m = [['budget', 'My budget'], ['life', 'The lifestyle: ' + (s.life || []).map(l => LNAME[l]).join(' or ')], ['walk', s.walk === 'walk' ? 'Walk to everything' : s.walk === 'drive' ? 'Fine to drive' : 'Some walking'], ['airport', 'Airport time']];
  if ((s.purpose || []).some(p => p === 'year' || p === 'retire')) m.push(['year', 'Busy all year round']);
  if (s.intl === 'important') m.push(['intl', 'An international community']);
  if (has(s, 'golf')) m.push(['golf', 'Golf as I described it']);
  if (has(s, 'beach')) m.push(['beach', 'The beach as I described it']);
  if (has(s, 'schools') || s.who === 'family') m.push(['schools', 'Schools']);
  if ((s.homes || []).length) m.push(['homes', 'The homestyles I picked']);
  return m;
};
const has = (s, k) => (s.days || []).includes(k);

/* ---------- the page the tool sits on ---------- */
const P = F.places, byId = id => P.find(p => p.id === id);
const lifeImg = l => 'MSP-L-' + l + '.jpg';
function entryOf(E) {
  const k = E.kind || '', key = E.key || '';
  if (k === 'l1' && LNAME[key]) return { title: { coastal: 'Which coastal life suits you?', city: 'Which city life suits you?', island: 'Which island life suits you?', interior: 'Is inland Spain the life for you?' }[key], img: lifeImg(key), life: key };
  if (k === 'p1' && HOMES.find(h => h.id === key)) return { title: { 'golf-homes': 'Which kind of golf living suits you?', 'resort-style-living': 'Which resort life suits you?', 'branded-residences': 'Is a branded residence right for you?', beachfront: 'Is beachfront living right for you?', beachside: 'Which beachside life suits you?', 'sea-mountain-views': 'Which view, and which life around it?', 'luxury-villas': 'Which villa life suits you?', 'city-suburbs': 'City centre or suburb: which suits you?', 'fincas-countryside': 'Is country life right for you?', islands: 'Which island suits you?', 'new-build-homes': 'Is a new build right for you?', 'land-rebuilds': 'Is building or rebuilding right for you?' }[key], img: 'MSP-H-' + key + '.jpg', home: key };
  if (/^[lp][2-5]$/.test(k)) { const pl = byId(key) || P.find(p => p.prov === key); const nm = pl ? (byId(key) ? pl.n : key) : 'this place'; return { title: k[0] === 'l' ? 'Could ' + nm + ' suit your life?' : 'Find the home that fits your life in ' + nm, img: pl ? lifeImg(pl.life[0] || 'coastal') : lifeImg('coastal'), place: byId(key) ? key : '', prov: byId(key) ? '' : key, name: nm }; }
  if (k === 'p0') return { title: 'Find the places that suit your Lifestyle &amp; Homestyle', img: 'MSP-H-luxury-villas.jpg' };
  return { title: 'Find the places that suit your Lifestyle &amp; Homestyle', img: lifeImg('coastal') };
}

/* ---------- the formula ---------- */
const W = F.weights;
const band = (s, kind) => (F.bands[kind].find(b => b[0] === s[kind === 'buy' ? 'buyBand' : 'rentBand']) || [])[2];
/* the bottom of the band: the band below's top (0 for the first band) */
const bandLow = (s, kind) => { const L = F.bands[kind], i = L.findIndex(b => b[0] === s[kind === 'buy' ? 'buyBand' : 'rentBand']); return i > 0 ? L[i - 1][2] : 0; };
/* the homestyle that fits this place: the visitor's first choice that the place offers (21 Nov) */
const styleAt = (pl, s) => { const S = (s.homes || []).filter(x => x !== 'unsure'), P = pl && pl.homes || []; return S.find(x => P.includes(x)) || S[0] || null; };
const homeKey = (s, pl) => { const st = styleAt(pl, s);
  if (st === 'luxury-villas' || st === 'fincas-countryside' || st === 'land-rebuilds') return 'vl';
  if (st === 'new-build-homes' && (s.beds || 2) <= 3) return 'nb';
  if ((st === 'golf-homes' || st === 'resort-style-living') && (s.beds || 2) >= 3) return 'th';
  return F.beds[String(Math.min(4, s.beds || 2))] || 'a2'; };
function priceAt(pl, s) {
  const h = D.homes[homeKey(s, pl)], st = styleAt(pl, s);
  return { buy: pl.sale ? Math.round(pl.sale * h.m2 * h.sale / 5000) * 5000 : null, rent: pl.rent ? Math.round(pl.rent * h.m2 * h.rent / 50) * 50 : null, home: h.n, land: st === 'land-rebuilds' };
}
/* each factor: [score 0 to 1 or null if unknown, a reason when it fits, the compromise when it does not] */
function factors(pl, s) {
  const f = {}, pr = priceAt(pl, s), t = s.tenure || 'unsure';
  { const parts = []; let low = false;
    /* within the band = 1; up to 20% over = 0.5; far below the band (under half its bottom) = fewer homes at their level */
    const fit = (v, m, lo) => { if (v > m * 1.2) return 0; if (v > m) return 0.5; if (lo && v < lo * 0.5) { low = true; return 0.55; } return 1; };
    if (t !== 'rent' && s.buyBand && pr.buy) parts.push(fit(pr.buy, band(s, 'buy'), bandLow(s, 'buy')));
    if (t !== 'buy' && s.rentBand && pr.rent) parts.push(fit(pr.rent, band(s, 'rent'), bandLow(s, 'rent')));
    const sc = parts.length ? Math.max.apply(null, parts) : null, hm = pr.home.toLowerCase().replace(/,.*/, '');
    const both = t === 'unsure' && s.buyBand && s.rentBand && pr.buy && pr.rent;
    const val = both ? eur(pr.buy) + ' to buy or ' + eur(pr.rent) + ' a month to rent' : t === 'rent' ? eur(pr.rent) + ' a month' : eur(pr.buy);
    const okWhich = both ? (fit(pr.buy, band(s, 'buy'), bandLow(s, 'buy')) >= 1 && fit(pr.rent, band(s, 'rent'), bandLow(s, 'rent')) >= 1 ? 'both budgets' : fit(pr.buy, band(s, 'buy'), bandLow(s, 'buy')) >= 1 ? 'your purchase budget' : 'your rent budget') : 'your budget';
    const landNote = pr.land ? '. Plots and ruins vary widely, so the land price is still to verify' : '';
    f.budget = [sc, 'A typical ' + hm + ' here is about ' + val + ', within ' + okWhich + landNote, (low ? 'Homes here are mostly well below your budget (about ' + val + ' for a ' + hm + '): fewer homes at your level' : 'Typical prices here are ' + (sc === 0.5 ? 'just above' : 'above') + ' your budget (about ' + val + ' for a ' + hm + ')') + landNote]; }
  { const L = s.life || [], S = s.setting || [];
    const l = L.length ? (pl.life.some(x => L.includes(x)) ? 1 : 0) : null, st = S.length ? (pl.setting.some(x => S.includes(x)) ? 1 : 0.3) : null;
    const sc = l == null && st == null ? null : l == null ? st : st == null ? l : (l * 0.6 + st * 0.4);
    f.life = [sc, (pl.life.filter(x => L.includes(x)).map(x => LNAME[x]).join(' and ') || 'The') + ' life you want, as ' + pl.setting.slice(0, 2).join(' or ') + ' living', l === 0 ? 'Not the lifestyle you picked' : 'The setting is ' + pl.setting.slice(0, 2).join(' or ') + ', not quite what you described']; }
  if (s.walk) { const m = { walk: { walkable: 1, mixed: 0.5, car: 0 }, mixed: { walkable: 1, mixed: 1, car: 0.5 }, drive: { walkable: 0.8, mixed: 1, car: 1 } }[s.walk][pl.walk];
    f.walk = [m, pl.walk === 'walkable' ? 'Everyday life on foot' : pl.walk === 'mixed' ? 'Partly walkable, a car helps' : 'A car-based life, as you are happy with', pl.walk === 'car' ? 'You will need a car for most things' : 'Some walking, but a car helps']; }
  if (s.air && s.air < 999) { const m = pl.air <= s.air ? 1 : pl.air <= s.air + 30 ? 0.5 : 0;
    f.airport = [m, 'About ' + pl.air + ' minutes to ' + pl.ap + ' airport', 'About ' + pl.air + ' minutes to ' + pl.ap + ' airport, more than you would like']; }
  if ((s.purpose || []).some(p => p === 'year' || p === 'retire')) { const m = { 'year-round': 1, mostly: 0.6, seasonal: 0.1 }[pl.year];
    f.year = [m, pl.year === 'year-round' ? 'Open and busy all year' : 'Mostly busy all year', pl.year === 'seasonal' ? 'Quiet in winter: many places close outside the season' : 'Quieter in winter']; }
  if (s.intl) { const m = { important: { strong: 1, some: 0.5, little: 0 }, nice: { strong: 1, some: 0.8, little: 0.5 }, spanish: { strong: 0.4, some: 0.8, little: 1 } }[s.intl][pl.intl];
    f.intl = [m, s.intl === 'spanish' ? 'Spanish life, with fewer foreign residents' : 'An international community', s.intl === 'spanish' ? 'A large international community, less Spanish day to day' : 'A smaller international community']; }
  if (has(s, 'golf')) { let m; const g15 = pl.golf15 != null ? pl.golf15 : pl.golf - 1, gh = pl.homes.includes('golf-homes');
    if (s.golfWhere === 'frontline') m = gh && pl.golf >= 2 ? 0.9 : gh ? 0.6 : pl.golf >= 2 ? 0.3 : 0;
    else if (s.golfWhere === 'resort') m = gh ? 1 : pl.golf >= 2 ? 0.4 : 0;
    else if (s.golfWhere === 'near15') m = g15 >= 2 ? 1 : g15 >= 1 ? 0.6 : 0.2;
    else m = pl.golf >= 2 ? 1 : pl.golf >= 1 ? 0.6 : 0;
    if (s.golfFreq === 'often' && m > 0.6 && pl.golf < 3) m = 0.7;
    f.golf = [m, ['No', 'One or two', 'Several', 'Ten or more'][pl.golf] + ' golf courses within 30 minutes' + (gh && s.golfWhere === 'resort' ? ', with golf-resort homes' : gh && s.golfWhere === 'frontline' ? ', with golf homes' : ''), pl.golf ? 'Fewer courses or golf homes than you want' : 'No golf nearby']; }
  if (has(s, 'beach')) { const want = s.beach || 'drive', m = want === 'walk' ? { walk: 1, drive: 0.4, none: 0 }[pl.beach] : want === 'drive' ? { walk: 1, drive: 1, none: 0 }[pl.beach] : { walk: 1, drive: 0.8, none: 0.2 }[pl.beach];
    f.beach = [m, pl.beach === 'walk' ? 'Walk to the beach' : 'The beach a short drive away', pl.beach === 'none' ? 'No beach nearby' : 'The beach is a drive, not a walk']; }
  if (has(s, 'schools') || s.who === 'family') { const rural = (pl.setting || []).every(x => x === 'village' || x === 'countryside'), m = s.school === 'spanish' ? (rural ? 0.6 : 0.9) : pl.schools ? 1 : 0;
    f.schools = [m, s.school === 'spanish' ? 'Spanish state schools in town. Places and catchment are still to verify' : 'International schools within reach', s.school === 'spanish' ? 'Spanish schools, but a village may mean a daily school run. Still to verify' : 'No international school within easy reach']; }
  if ((s.homes || []).length) { const hit = pl.homes.filter(h => s.homes.includes(h)); const m = hit.length ? 1 : 0;
    f.homes = [m, hit.map(HN).join(' and ') + ' homes found here', 'Few ' + s.homes.map(HN).join(' or ') + ' homes here']; }
  if (has(s, 'nature')) f.nature = [pl.setting.includes('countryside') || pl.setting.includes('village') || pl.life.includes('island') || pl.life.includes('interior') ? 1 : 0.5, 'Countryside and walking on the doorstep', 'Nature is a drive away'];
  if (has(s, 'culture')) f.culture = [pl.setting.includes('city') || pl.setting.includes('town') ? 1 : 0.4, 'Culture, food and restaurants close by', 'Fewer restaurants and culture nearby'];
  return f;
}
function assess(pl, s) {
  const f = factors(pl, s), must = s.must || [];
  let num = 0, den = 0; const good = [], weak = [], fails = [], unknown = [];
  Object.entries(f).forEach(([k, v]) => {
    if (v[0] == null) { if (must.includes(k)) unknown.push(k); return; }
    num += v[0] * (W[k] || 1); den += W[k] || 1;
    /* a must-have counts as met only when it fits well */
    if (must.includes(k) && v[0] < 0.75) fails.push([k, v[2]]);
    else if (v[0] >= 0.75) good.push([k, v[1], (W[k] || 1) * v[0]]); else weak.push([k, v[2], v[0]]);
  });
  const score = den ? num / den : 0;
  weak.sort((a, b) => a[2] - b[2]); good.sort((a, b) => b[2] - a[2]);
  must.forEach(k => { if (!(k in f)) unknown.push(k); });
  /* unknown is never a pass: a must-have we cannot check keeps the place off the top picks */
  /* 21 Nov: a place that misses the chosen lifestyle is never a top pick, and a must-have the data cannot
     fully confirm (frontline golf, Spanish school places, land prices) caps the label at "Fits, with checks" */
  const L = s.life || [], lifeMiss = L.length && !pl.life.some(x => L.includes(x));
  const checks = [], pr0 = priceAt(pl, s);
  if (must.includes('golf') && s.golfWhere === 'frontline' && f.golf && f.golf[0] >= 0.75) checks.push('Frontline homes');
  if ((must.includes('schools') || s.who === 'family') && s.school === 'spanish' && f.schools && f.schools[0] >= 0.75) checks.push('School places');
  if (pr0.land && must.includes('budget')) checks.push('Land prices');
  const verdict = fails.length ? 'no' : unknown.length ? 'check' : lifeMiss ? 'flex' : score >= 0.78 && weak.length <= 1 ? (checks.length ? 'verify' : 'strong') : score >= 0.55 ? (checks.length ? 'verify' : 'fair') : 'weak';
  return { pl, score, verdict, good, weak, fails, unknown, checks, lifeMiss, price: pr0 };
}
const VW = { strong: ['Strong fit', 'good'], verify: ['Fits, with checks to make', 'warn'], flex: ['Worth exploring if you are flexible', 'warn'], fair: ['Fits with compromises', 'warn'], weak: ['A weaker fit', 'warn'], check: ['Must-have still to check', 'warn'], no: ["Doesn't meet a must-have", 'bad'] };
const areaOf = pl => pl.area;
function shortlist(s, E) {
  /* towns and neighbourhoods first; an area only when it has no towns in the records */
  const pool = P.filter(p => p.lv !== 'L3' || !P.some(q => q.area === p.id && q.lv !== 'L3'));
  const rank = { strong: 0, verify: 1, fair: 2, flex: 3, weak: 4, check: 5, no: 6 };
  const all = pool.map(p => assess(p, s)).sort((a, b) => rank[a.verdict] - rank[b.verdict] || b.score - a.score);
  const picks = [], used = new Set();
  const ok = a => a.verdict === 'strong' || a.verdict === 'verify' || a.verdict === 'fair';
  for (const a of all) { if (!ok(a) || used.has(areaOf(a.pl))) continue; picks.push(a); used.add(areaOf(a.pl)); if (picks.length === 3) break; }
  /* fewer than three areas fit: fill from the same areas, so a strong area shows its other towns */
  if (picks.length < 3) for (const a of all) { if (!ok(a) || picks.includes(a)) continue; picks.push(a); if (picks.length === 3) break; }
  return { picks, all };
}

/* ---------- the result ---------- */
function analyse(s, ctx) {
  const E = entryOf(ctx.entry || {}), { picks, all } = shortlist(s, ctx.entry || {});
  const t = s.tenure || 'unsure', who = (WHO.find(w => w[0] === s.who) || [, 'You'])[1];
  const top = picks[0];
  /* handoff to My Spain Plan (21 Nov): the shortlist, budget and preferences travel with the visitor */
  try {
    const mn = k => ((MUSTS(s).find(m => m[0] === k) || [, k])[1]);
    window.SandtonsFmsHandoff = { from: s.from || null, who: s.who || null, life: (s.life || []).slice(), homes: (s.homes || []).slice(), tenure: s.tenure || null, buyBand: s.buyBand || null, rentBand: s.rentBand || null, beds: s.beds || null,
      places: picks.map(a => ({ n: a.pl.n, url: a.pl.url, v: VW[a.verdict][0], cls: VW[a.verdict][1], check: a.unknown.map(mn) })) };
    try { sessionStorage.setItem('sandtons_fms_handoff', JSON.stringify(window.SandtonsFmsHandoff)); } catch (e) {}
  } catch (e) {}
  /* the page the visitor came from: assessed the same way, never boosted */
  let here = null;
  if (E.place) here = all.find(a => a.pl.id === E.place) || assess(byId(E.place), s);
  else if (E.prov) here = all.filter(a => a.pl.prov === E.prov).sort((a, b) => b.score - a.score)[0] || null;
  const brief = [
    who + (s.purpose && s.purpose.length ? ', ' + s.purpose.map(p => PURPOSE.find(x => x[0] === p)[1].toLowerCase()).join(' and ') : ''),
    (s.life || []).map(l => LNAME[l]).join(' or ') + ' life' + (s.setting && s.setting.length ? ', ' + s.setting.map(x => SETTING.find(y => y[0] === x)[1].toLowerCase()).join(' or ') : ''),
    (t === 'rent' ? 'Renting' : t === 'buy' ? 'Buying' : 'Renting or buying') + ' ' + (s.beds ? (s.beds >= 4 ? 'a home with 4 or more bedrooms' : 'a ' + s.beds + '-bedroom home') : 'a home') + (s.homes && s.homes.length ? ', ' + s.homes.map(HN).join(' or ') : '') + (t !== 'rent' && s.buyBand ? ', ' + F.bands.buy.find(b => b[0] === s.buyBand)[1] : '') + (t !== 'buy' && s.rentBand ? ', ' + F.bands.rent.find(b => b[0] === s.rentBand)[1] : ''),
    (s.must && s.must.length ? 'Must-haves: ' + s.must.map(m => { const t = (MUSTS(s).find(x => x[0] === m) || [, m])[1]; return t.charAt(0).toLowerCase() + t.slice(1); }).join(', ') : 'No must-haves set')
  ];
  /* each must-have first, with how this place meets it (21 Nov) */
  const MN = k => ((MUSTS(s).find(m => m[0] === k) || [, k])[1]);
  const mustLines = a => (s.must || []).map(k => { const g = a.good.find(x => x[0] === k), n = a.fails.find(x => x[0] === k);
    return g ? `<li class="ok"><b>${esc(MN(k))}:</b> ${esc(g[1])}</li>` : n ? `<li class="no"><b>${esc(MN(k))}:</b> ${esc(n[1])}</li>` : `<li class="q"><b>${esc(MN(k))}:</b> still to verify</li>`; }).join('');
  const card = (a, i, tag) => { const v = VW[a.verdict], pr = a.price, link = a.pl.url;
    const p7 = (styleAt(a.pl, s) && HOMES.find(h => h.id === styleAt(a.pl, s)) ? HOMES.find(h => h.id === styleAt(a.pl, s)).u : 'https://sandtons.com/property/') + '?area=' + encodeURIComponent(a.pl.area) + (t !== 'unsure' ? '&tenure=' + t : '') + (s.beds ? '&beds=' + s.beds : '');
    return `<div class="fm-card${i === 0 ? ' top' : ''}">
      <div class="fm-ph" style="background-image:url(${T.src ? T.src(lifeImg(a.pl.life[0] || 'coastal')) : ''})"><span>${tag || (i + 1)}</span></div>
      <div class="fm-b"><span class="st-badge sm" style="background:${v[1] === 'good' ? '#2E7D4F' : v[1] === 'bad' ? '#B3261E' : '#B7791F'}">${v[0].toUpperCase()}</span>
        <h4>${esc(a.pl.n)}</h4><p class="fm-where">${esc(a.pl.lv === 'L3' ? a.pl.prov : a.pl.parent + ', ' + a.pl.prov)}</p>
        ${a.pl.suits ? `<p class="fm-suits">${esc(a.pl.suits)}</p>` : ''}
        <ul class="fm-why">${mustLines(a)}${a.good.filter(g => !(s.must || []).includes(g[0])).slice(0, Math.max(1, 3 - (s.must || []).length)).map(g => `<li class="ok">${esc(g[1])}</li>`).join('')}${a.fails.filter(g => !(s.must || []).includes(g[0])).map(g => `<li class="no">${esc(g[1])}</li>`).join('')}${a.weak.slice(0, 2).map(g => `<li class="q">${esc(g[1])}</li>`).join('')}${(a.checks || []).length ? `<li class="q">Still to verify: ${esc(a.checks.join(', ').toLowerCase())}</li>` : ''}${a.pl.compromise && !a.weak.length ? `<li class="q">${esc(a.pl.compromise)}</li>` : ''}</ul>
        <p class="fm-price">${t === 'rent' ? (pr.rent ? 'About ' + eur(pr.rent) + ' a month to rent' : '') : (pr.buy ? 'About ' + eur(pr.buy) + ' to buy' : '')}${t === 'unsure' && pr.rent ? ', or ' + eur(pr.rent) + ' a month to rent' : ''} <em>${esc(pr.home.toLowerCase().replace(/,.*/, ''))}, typical${a.pl.priceFrom ? ' for ' + esc(a.pl.priceFrom) : ''}</em></p>
        <p class="fm-conf">Place facts: estimated, to check on a call</p>
        <p class="fm-links"><a href="${esc(link)}" target="_blank" rel="noopener">See ${esc(a.pl.n)}</a><a href="${esc(p7)}" target="_blank" rel="noopener">Homes here</a></p></div></div>`; };
  const flexL = all.filter(a => (a.verdict === 'flex' || a.verdict === 'weak') && !picks.includes(a) && !picks.some(p => areaOf(p.pl) === areaOf(a.pl))).slice(0, picks.length >= 3 ? 0 : 2);
  const cards = (picks.length ? `<div class="fm-cards">${picks.map((a, i) => card(a, i)).join('')}</div>${picks.length < 3 ? `<p class="small" style="margin:8px 0 0">${picks.length === 1 ? 'Only one place' : 'Only ' + picks.length + ' places'} meet${picks.length === 1 ? 's' : ''} everything you said was essential. We would rather show you fewer, honest matches.</p>` : ''}` : `<div class="notice">Nothing meets all your must-haves. ${conflict(s, all)}</div>`)
    + (flexL.length ? `<h3 class="fm-flex">Worth exploring if you are flexible</h3><p class="small">These miss something you asked for. Each card says what.</p><div class="fm-cards">${flexL.map((a, i) => card(a, i, '?')).join('')}</div>` : '');

  /* homes that suit the brief, including ones they did not pick */
  const hs = {}; picks.forEach(a => a.pl.homes.forEach(h => { hs[h] = (hs[h] || 0) + 1; }));
  const extraHomes = Object.entries(hs).filter(e => !(s.homes || []).includes(e[0])).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]);
  const lockup = (s.purpose || []).includes('second') && !(s.homes || []).includes('resort-style-living') && hs['resort-style-living'];
  const homesHtml = `<div class="fm-homes">${(s.homes || []).concat(extraHomes).slice(0, 6).map(h => { const hm = HOMES.find(x => x.id === h); return `<a class="fm-home" href="${esc(hm.u)}" target="_blank" rel="noopener"><i style="background-image:url(${T.src ? T.src(hm.img) : ''})"></i><b>${esc(hm.n)}</b><span>${(s.homes || []).includes(h) ? 'You picked this' : 'Also suits your answers'}</span></a>`; }).join('')}</div>${lockup ? '<p class="st-src">For a second home, Resort Style Living also suits: managed gardens and lock-up-and-leave.</p>' : ''}`;

  const budgetRows = picks.map(a => `<div${a === top ? ' class="me"' : ''}><span>${esc(a.pl.n)}</span><b>${t === 'rent' ? eur(a.price.rent || 0) : eur(a.price.buy || 0)}</b><em>${t === 'rent' ? 'a month, ' : ''}${esc(a.price.home.toLowerCase().replace(/,.*/, ''))}</em></div>`).join('');
  const budgetHtml = `<div class="st-prices fit">${budgetRows}</div><p class="st-src">Typical ${t === 'rent' ? 'rents' : 'asking prices'} from Idealista per m², ${esc(D.asOf || 'October 2026')}, for the home you described. ${t !== 'rent' ? 'Buying also needs taxes and fees of about 10% to 14% on top: the Buying Costs Calculator works out your figure.' : 'Moving in needs a deposit and guarantee: the Renting Costs Breakdown works out your figure.'}</p>`;

  const extraCards = [];
  if (here && !picks.some(p => p.pl.id === (here.pl || {}).id)) extraCards.push({ title: 'THE PLACE YOU WERE LOOKING AT', html: `<div class="fm-cards one">${card(here, 9, 'HERE')}</div><p class="st-src">We assess the page you came from in the same way as everywhere else. It is not in your three because others fit your answers better.</p>` });
  extraCards.push({ title: 'HOMES THAT SUIT YOU', html: homesHtml });
  if (picks.length) extraCards.push({ title: 'YOUR BUDGET IN EACH PLACE', html: budgetHtml });

  const why = [];
  if (top) top.good.slice(0, 3).forEach(g => why.push(['ok', g[1] + ' in ' + top.pl.n + '.']));
  if (top) top.weak.slice(0, 2).forEach(g => why.push(['q', g[1] + ' in ' + top.pl.n + '.']));
  if (has(s, 'golf') && s.golfWhere && s.golfWhere.startsWith('near')) why.push(['ok', 'You want golf nearby, not a golf-resort home, so towns near several courses rank as well as resorts.']);
  if (has(s, 'golf') && s.golfRole === 'occasional') why.push(['ok', 'Golf is an occasional pleasure for you, so it counts for less than everyday life.']);

  const watch = [
    ['Place facts still to check', 'Walkability, year-round life, airport time and golf nearby are Sandtons estimates for most places until we have filmed or visited them. We confirm them on a call.'],
    ['Homes for sale are a separate question', 'A place can suit you while the right home is not on the market today. The homes links show what is listed now.'],
    ['Facilities are not rights', 'Golf courses, beach clubs and resort amenities near a place are not included with every home. Membership and access are checked home by home.']
  ];

  const steps = [{ title: 'Book a call about where to live', text: 'We go through your three places, what we know on the ground and the homes that fit.', url: ctx.callUrl, button: 'Book a Strategy Call', primary: true }];
  if (t === 'rent' || t === 'unsure') steps.push({ cross: 'rental' });
  if (t === 'buy' || t === 'unsure') steps.push({ cross: 'buying' });
  steps.push({ cross: 'cost' });
  steps.push({ title: 'Add this to My Spain Plan', text: 'Your brief and your three places go into your plan, alongside your visa, costs and next steps.', url: ctx.planUrl, button: 'Add to My Spain Plan', msp: true });

  const v = top ? VW[top.verdict] : VW.no;
  return {
    level: 'info',
    verdict: { label: picks.length ? picks.length + (picks.length === 1 ? ' PLACE' : ' PLACES') + ' TO EXPLORE' : 'NOTHING MEETS EVERY MUST-HAVE', title: top ? top.pl.n + ' leads your shortlist' : 'Let us look at the trade-offs', colour: '#441106' },
    summary: brief.slice(0, 3).join('. ') + '.',
    figures: { title: 'YOUR PLACES TO EXPLORE', cls: '', rows: [], extra: `<div class="fm-brief"><span>YOUR BRIEF</span>${brief.map(b => `<p>${esc(b)}</p>`).join('')}<button type="button" class="st-link" data-act="editans">Change an answer</button></div>` + cards },
    keyDate: top ? { label: 'TOP OF YOUR SHORTLIST', text: top.pl.n, sub: v[0] + (top.pl.lv !== 'L3' ? ', ' + top.pl.parent : '') } : { label: 'YOUR SHORTLIST', text: 'No match yet', sub: 'Loosen one must-have to see places', state: 'bad' },
    why, watch, extraCards, steps,
    emailExtras: [{ title: 'YOUR BRIEF', items: brief }, { title: 'YOUR PLACES TO EXPLORE', items: picks.map(a => a.pl.n + ': ' + VW[a.verdict][0] + '. ' + a.good.slice(0, 2).map(g => g[1]).join('; ') + (a.weak[0] ? '. To weigh: ' + a.weak[0][1] : '')) }],
    sample: [['TOP PICK', top ? top.pl.n : 'None yet', 'o'], ['ALSO', picks.slice(1).map(a => a.pl.n).join(', ') || 'None'], ['HOMES', (s.homes || []).concat(extraHomes).slice(0, 2).map(HN).join(', ') || 'Open']],
    card: { figure: top ? top.pl.n : 'Find My Spain', after: '', sub: picks.length + (picks.length === 1 ? ' place' : ' places') + ' to explore, with reasons and compromises.' },
    fine: 'Indicative only. Place facts are Sandtons estimates from our Place Records, to be verified place by place, and are confirmed on a call. ' + F.sources + '. Version ' + F.version + '.',
    callFocus: !picks.length || picks.some(a => (a.checks || []).length || a.unknown.length || a.fails.length),
    fields: { entry: ((ctx.entry || {}).kind || '') + ':' + ((ctx.entry || {}).key || ''), who: s.who || '', purpose: (s.purpose || []).join(','), life: (s.life || []).join(','), setting: (s.setting || []).join(','), tenure: t, buy_band: s.buyBand || '', rent_band: s.rentBand || '', beds: s.beds || '', homes: (s.homes || []).join(','), musts: (s.must || []).join(','), place1: picks[0] ? picks[0].pl.id : '', place2: picks[1] ? picks[1].pl.id : '', place3: picks[2] ? picks[2].pl.id : '', verdict1: picks[0] ? picks[0].verdict : '', here: here ? here.pl.id : '' }
  };
}
function conflict(s, all) {
  const must = s.must || [], counts = {};
  all.forEach(a => a.fails.forEach(f => { counts[f[0]] = (counts[f[0]] || 0) + 1; }));
  const worst = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const name = worst ? (MUSTS(s).find(x => x[0] === worst[0]) || [, worst[0]])[1].toLowerCase() : 'one of them';
  return 'The must-have that rules out most places is ' + esc(name) + '. Change it to a preference, or book a call and we will look at the trade-offs with you.';
}

/* ---------- the tool ---------- */
const EX = [
  { name: 'Alistair and Fiona', who: 'Buy a ruin, build the dream', img: 'MSP-21-persona-alistair-fiona.jpg?v=84', st: { from: 'uk', who: 'couple', purpose: ['retire', 'year'], life: ['interior'], setting: ['countryside'], walk: 'drive', air: 75, intl: 'nice', days: ['nature', 'beach'], beach: 'drive', tenure: 'buy', buyBand: 'b0', beds: 3, homes: ['land-rebuilds'], must: ['budget', 'airport'] } },
  { name: 'Rick and Donna', who: 'Golf every week, sun all year', img: 'MSP-10-persona-rick-donna.jpg?v=84', golf: 1, st: { from: 'us', who: 'couple', purpose: ['retire', 'year'], life: ['coastal'], setting: ['resort', 'community'], walk: 'drive', air: 75, intl: 'important', days: ['golf', 'social'], golfFreq: 'often', golfRole: 'reason', golfWhere: 'frontline', tenure: 'buy', buyBand: 'b3', beds: 3, homes: ['golf-homes'], must: ['golf', 'airport', 'year'] } },
  { name: 'Mike and Jenni', who: 'Retiring to the coast, renting first', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { from: 'uk', who: 'couple', purpose: ['retire', 'year'], life: ['coastal'], setting: ['town'], walk: 'walk', air: 75, intl: 'important', days: ['beach', 'social', 'culture'], beach: 'walk', tenure: 'unsure', buyBand: 'b1', rentBand: 'r1', beds: 3, homes: ['beachside'], must: ['walk', 'year'] } },
  { name: 'Marek and Ania', who: 'A family by the beach, with a good school', img: 'MSP-11-persona-marek-ania.jpg?v=84', st: { from: 'eu', who: 'family', purpose: ['year'], life: ['coastal'], setting: ['town'], walk: 'mixed', air: 45, intl: 'nice', days: ['beach', 'schools'], beach: 'walk', school: 'intl', tenure: 'buy', buyBand: 'b2', beds: 3, homes: ['beachfront'], must: ['beach', 'schools'] } },
  { name: 'Gary and Siobhan', who: 'A lock-up-and-leave island home', img: 'MSP-14-persona-gary-siobhan.jpg?v=84', st: { from: 'eu', who: 'couple', purpose: ['second'], life: ['island'], setting: ['resort'], walk: 'mixed', air: 45, intl: 'important', days: ['beach', 'social'], beach: 'walk', tenure: 'buy', buyBand: 'b1', beds: 2, homes: ['resort-style-living'], must: ['airport', 'budget'] } },
  { name: 'Sophie', who: 'Remote work by the ocean, renting', img: 'MSP-16-persona-sophie.jpg?v=84', st: { from: 'eu', who: 'solo', purpose: ['remote', 'year'], life: ['island'], setting: ['city', 'town'], walk: 'walk', air: 45, intl: 'nice', days: ['beach', 'work', 'social'], beach: 'walk', tenure: 'rent', rentBand: 'r0', beds: 1, homes: ['islands'], must: ['budget', 'walk'] } },
  { name: 'Henrik and Ingrid', who: 'Five-star service, city on the doorstep', img: 'MSP-17-persona-henrik-ingrid.jpg?v=84', st: { from: 'eu', who: 'couple', purpose: ['year'], life: ['city'], setting: ['city'], walk: 'walk', air: 45, intl: 'nice', days: ['culture', 'social'], tenure: 'buy', buyBand: 'b4', beds: 3, homes: ['branded-residences'], must: ['walk', 'life'] } },
  { name: 'Ryan and Megan', who: 'Olive trees, horses, quiet', img: 'MSP-20-persona-ryan-megan.jpg?v=84', st: { from: 'other', who: 'couple', purpose: ['year'], life: ['interior'], setting: ['countryside'], walk: 'drive', air: 120, intl: 'spanish', days: ['nature', 'culture'], tenure: 'buy', buyBand: 'b2', beds: 4, homes: ['fincas-countryside'], must: ['life', 'budget'] } },
  { name: 'Lars and Kari', who: 'Winters in the sun, with sea and mountain views', img: 'MSP-13-persona-lars-kari.jpg?v=84', st: { from: 'eu', who: 'couple', purpose: ['retire'], life: ['coastal'], setting: ['community', 'town'], walk: 'mixed', air: 75, intl: 'important', days: ['nature', 'social', 'beach'], beach: 'view', tenure: 'buy', buyBand: 'b3', beds: 3, homes: ['sea-mountain-views'], must: ['airport', 'intl'] } },
  { name: 'Pieter and Sanne', who: 'Space, sea and a great school', img: 'MSP-15-persona-pieter-sanne.jpg?v=84', st: { from: 'eu', who: 'family', purpose: ['year'], life: ['island'], setting: ['community'], walk: 'drive', air: 45, intl: 'important', days: ['beach', 'schools', 'social'], beach: 'drive', school: 'intl', tenure: 'buy', buyBand: 'b4', beds: 4, homes: ['luxury-villas'], must: ['schools', 'airport'] } },
  { name: 'Jason', who: 'Big-city life on a remote salary', img: 'MSP-18-persona-jason.jpg?v=84', st: { from: 'us', who: 'solo', purpose: ['remote', 'year'], life: ['city'], setting: ['city'], walk: 'walk', air: 45, intl: 'nice', days: ['work', 'culture', 'social'], tenure: 'rent', rentBand: 'r1', beds: 2, homes: ['city-suburbs'], must: ['walk', 'budget'] } },
  { name: 'Kevin and Laura', who: 'Brand new, room to grow', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', who: 'family', purpose: ['remote', 'year'], life: ['city', 'coastal'], setting: ['community', 'city'], walk: 'mixed', air: 45, intl: 'nice', days: ['schools', 'beach', 'work'], beach: 'drive', school: 'either', tenure: 'buy', buyBand: 'b2', beds: 3, homes: ['new-build-homes'], must: ['schools', 'budget'] } }
];


const lim3 = (s, k) => { if ((s[k] || []).length > 3) s[k] = s[k].slice(-3); };
T.define({
  id: 'fms', anchor: 'find-my-spain', name: 'Find My Spain', label: 'FIND MY SPAIN', resultLabel: 'YOUR SPAIN SHORTLIST',
  category: 'PLACES AND HOMES', heroImg: (s, E) => entryOf(E).img, heroPos: '50% 50%', resultPos: '50% 50%', goLine: 'Here are the places worth a closer look.',
  heroTitle: (s, E) => entryOf(E).title,
  heroFine: 'Indicative, from your answers and Sandtons place records. Place facts are confirmed on a call.',
  askResult: ['Why is this place my top pick?', 'Can I rent in one of these first?'],
  startCta: 'Find My Spain', time: 'About 3 minutes.',
  ticks: (s, E) => { const e = entryOf(E); return [[e.place || e.prov ? 'Check it against your life:' : 'Explore towns and neighbourhoods, not just regions,', e.place || e.prov ? 'your priorities, budget and everyday needs.' : 'that suit your Lifestyle.'], ['Find the homes, budgets and checks', 'that suit your Homestyle.'], ['See why each one fits,', 'and the compromises, in plain words.']]; },
  cardLine: 'Where and how would you like to live? Three places to explore, the homes that suit you, and why.', cardCta: 'Find My Spain',
  defaultCall: 'https://scheduler.zoom.us/sandtons/spain-made-simple',
  guideUrl: '',
  fresh: () => ({ who: null, kids: null, purpose: [], life: [], setting: [], walk: null, air: null, intl: null, days: [], golfFreq: null, golfRole: null, golfWhere: null, beach: null, school: null, tenure: null, buyBand: null, rentBand: null, beds: null, homes: [], must: [] }),
  applyEntry(s, E) { const e = entryOf(E);
    if (e.life && !s.life.length) s.life = [e.life];
    if (e.home && !s.homes.length) { s.homes = [e.home]; if (e.home === 'golf-homes' && !s.days.includes('golf')) s.days = s.days.concat('golf'); if ((e.home === 'beachfront' || e.home === 'beachside') && !s.days.includes('beach')) s.days = s.days.concat('beach'); if (e.home === 'islands' && !s.life.length) s.life = ['island']; if ((e.home === 'fincas-countryside' || e.home === 'land-rebuilds') && !s.life.length) s.life = ['interior']; if (e.home === 'city-suburbs' && !s.life.length) s.life = ['city']; }
    if ((e.place || e.prov) && !s.life.length) { const pl = e.place ? byId(e.place) : P.find(p => p.prov === e.prov); if (pl) s.life = pl.life.slice(0, 1); } },
  carry(s, m) { let n = 0; if (m.life && m.life.length && !s.life.length) { s.life = m.life.filter(l => LNAME[l]); n++; } if (m.homes && m.homes.length && !s.homes.length) { s.homes = m.homes.slice(0, 3); n++; } return n; },
  onPick(s, k) { if (k === 'must') lim3(s, 'must'); if (k === 'tenure') { if (s.tenure === 'rent') s.buyBand = null; if (s.tenure === 'buy') s.rentBand = null; } },
  steps: [
    { id: 'who', ask: ['Can I move to Spain with my family?', 'Do I need to speak Spanish?'], title: 'Where are you coming from?', sub: 'It shapes the places that suit you.',
      body: (s, U) => U.from() + `<h2 class="g-h2">Who is coming?</h2>` + U.opts('who', WHO, true), ok: s => !!s.from && !!s.who },
    { id: 'purpose', ask: ['Can I keep a second home in Spain?', 'Where do retirees live in Spain?'], title: 'What kind of move is it?', sub: 'Pick all that apply.',
      body: (s, U) => U.multi('purpose', PURPOSE), ok: s => s.purpose.length > 0 },
    { id: 'life', ask: ['What is the difference between the coasts?', 'Which towns are busy all year?'], title: 'What life do you want?', sub: 'Pick one or more. We will show places you might not have thought of.',
      body: (s, U) => U.multi('life', LIFE, true) + U.sub('And the setting? Pick any that appeal.', U.multi('setting', SETTING)), ok: s => s.life.length > 0 && s.setting.length > 0 },
    { id: 'everyday', ask: ['Can I live in Spain without a car?', 'Which airports have flights to the US?'], title: 'What does everyday life look like?', sub: 'The small things decide whether a place works.',
      body: (s, U) => U.sub('Getting around', U.opts('walk', WALK)) + U.sub('The nearest international airport', U.opts('air', AIR, true)) + U.sub('An international community', U.opts('intl', INTL)), ok: s => !!s.walk && !!s.air && !!s.intl },
    { id: 'days', ask: ['Where is the best golf in Spain?', 'Where are the international schools?'], title: 'What fills your days?', sub: 'Pick all that matter. Some open a short follow-up.',
      body: (s, U) => U.multi('days', DAYS), ok: s => s.days.length > 0 },
    { id: 'more', skip: s => !has(s, 'golf') && !has(s, 'beach') && !has(s, 'schools') && s.who !== 'family', ask: ['Is it better to live on a golf resort or in town?', 'Which beaches are good for families?'], title: 'A little more on what you picked', sub: 'So golf, the beach or schools count the way you mean them.',
      body: (s, U) => (has(s, 'golf') ? U.sub('How often do you play golf?', U.opts('golfFreq', GOLF_FREQ, true)) + U.sub('What is golf to you?', U.opts('golfRole', [['reason', 'The reason for the move'], ['setting', 'I like living near a course'], ['occasional', 'An occasional pleasure']])) + U.sub('Where should the home be?', U.opts('golfWhere', GOLF_WHERE)) : '') +
        (has(s, 'beach') ? U.sub('The beach', U.opts('beach', BEACH, true)) : '') +
        (has(s, 'schools') || s.who === 'family' ? U.sub('Schools', U.opts('school', SCHOOL, true)) : ''),
      ok: s => (!has(s, 'golf') || (s.golfFreq && s.golfRole && s.golfWhere)) && (!has(s, 'beach') || s.beach) && (!(has(s, 'schools') || s.who === 'family') || s.school) },
    { id: 'home', ask: ['Should I rent before I buy?', 'What does a villa cost on the coast?'], title: 'The home', sub: 'Rent, buy or not sure: all are fine answers.',
      body: (s, U) => U.opts('tenure', TENURE, true) +
        (s.tenure && s.tenure !== 'rent' ? U.sub('Your budget to buy (the price, not counting taxes)', U.opts('buyBand', F.bands.buy.map(b => [b[0], b[1]]))) : '') +
        (s.tenure && s.tenure !== 'buy' ? U.sub('Your budget to rent', U.opts('rentBand', F.bands.rent.map(b => [b[0], b[1]]))) : '') +
        U.sub('Bedrooms', U.opts('beds', BEDS, true)) + U.sub('Homestyles that appeal (optional)', U.multi('homes', HOMES.map(h => [h.id, h.n, '', h.img]), true)),
      ok: s => !!s.tenure && !!s.beds && (s.tenure === 'rent' || !!s.buyBand) && (s.tenure === 'buy' || !!s.rentBand) },
    { id: 'must', ask: ['What if nothing fits?', 'Can you check a place for me?'], title: 'What is a must-have?', sub: 'Pick up to three. Everything else counts as a preference.',
      body: (s, U) => U.multi('must', MUSTS(s)) + `<p class="small">${(s.must || []).length}/3 chosen. A place that misses a must-have will not be a top pick.</p>`, ok: () => true }
  ],
  onAct(act, s, root, b, CFG, render) { if (act === 'editans') { s.step = 1; s.example = false; render(); root.scrollIntoView({ block: 'start' }); return true; } return false; },
  analyse,
  examples: (s, E) => { const e = entryOf(E || {}); const all = EX.slice(); const golfy = e.home === 'golf-homes'; const hm = x => (e.home && (x.st.homes || []).includes(e.home)) ? 1 : 0; return all.sort((a, b) => (hm(b) - hm(a)) || (golfy ? (b.golf ? 1 : 0) - (a.golf ? 1 : 0) : 0) || (e.life ? (b.st.life.includes(e.life) ? 1 : 0) - (a.st.life.includes(e.life) ? 1 : 0) : 0)); }
});
})();
