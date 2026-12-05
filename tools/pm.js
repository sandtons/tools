/* Renting Out Your Property (S1.12): short-term, seasonal or long-term rentalting, part use, or care while away.
   Defines the three legal types of rental and what each requires, scores each strategy for the owner, and shows indicative income after fees, costs and tax.
   For owners from any country. Rules follow RDL 29/2026 as confirmed on 12 November 2026 and checked against the BOE on 15 November 2026,
   Property Management Made Simple (November 2026) and us.sandtons.com/property-management/. Everything runs in the browser. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H;
const SRC = f => (T.src ? T.src(f) : 'img/' + f);
const D = { version: '2026.1', asOf: 'November 2026', checked: '15 November 2026', election: '29 November 2026', status: 'Pending review by Sandtons property management specialists', hub: window.SANDTONS_HUB_URL,
  /* indicative gross yields (Property Management Made Simple); seasonal at about 80% of short-term income (us.sandtons.com) */
  yLong: { madrid: 4.75, barcelona: 4.75, valencia: 6.5, malaga: 5.75, balearics: 5, canaries: 5.5, other: 5.5 }, yShort: 8, seasonalShare: 0.8,
  /* management fees, % of income (us.sandtons.com) */
  fee: { long: 10, seasonal: 12.5, short: 25, platform: 3 } };
const SEL = '.st-tool[data-tool="pm"]';
const eur = n => (n < 0 ? '-' : '') + '€' + Math.abs(Math.round(n)).toLocaleString('en-GB');
const flat = s => s.type === 'apartment' || s.type === 'offplan';
const useW = s => ({ none: 0, w4: 3, w8: 6, w12: 12 })[s.use] || 0;

const OWNER = [['res', 'Resident in Spain', 'I live in Spain, or will', 'here'], ['eu', 'Living elsewhere in the EU or EEA', 'Including Norway, Iceland and Liechtenstein', 'eu'], ['world', 'Living elsewhere', 'US, UK, Canada, Australia and the rest of the world', 'world']];
const TYPE = [['apartment', 'An apartment', 'In a building with a community', 'MSP-H-beachfront.jpg'], ['house', 'A villa or house', 'Standalone, own plot', 'MSP-H-luxury-villas.jpg'], ['offplan', 'Off-plan or new build', 'Still being built, or brand new', 'MSP-H-new-build-homes.jpg']];
const REGION = [['malaga', 'Costa del Sol', 'Málaga, Marbella, Estepona', 'MSP-L-coastal.jpg'], ['valencia', 'Costa Blanca and Valencia', 'Alicante, Valencia', 'MSP-H-beachside.jpg'], ['madrid', 'Madrid', 'City and suburbs', 'MSP-L-city.jpg'], ['barcelona', 'Barcelona and Catalonia', 'And the Costa Brava', 'MSP-H-city-suburbs.jpg'], ['balearics', 'Balearic Islands', 'Mallorca, Ibiza, Menorca', 'MSP-L-island.jpg'], ['canaries', 'Canary Islands', 'Tenerife, Gran Canaria and more', 'MSP-H-islands.jpg'], ['other', 'Elsewhere in Spain', 'Inland, the north and more', 'MSP-L-interior.jpg']];
const GOAL = [['income', 'Income all year', 'Rent it out whenever we can', 'income'], ['hybrid', 'Use it and rent it out', 'Our weeks, plus renting out the rest', 'hybrid'], ['care', 'Just look after it', 'Lock up and leave, no renting out', 'care'], ['sell', 'Sell it later', 'Hold, then sell well', 'sell']];
const USE = [['none', 'Not at all', 'Pure investment', 'u0'], ['w4', 'Up to 4 weeks', 'A holiday or two', 'u4'], ['w8', '4 to 8 weeks', 'Summer, Easter, a winter break', 'u8'], ['w12', 'More than 8 weeks', 'Long stays, or the winter', 'u12']];
const WHEN = [['summer', 'In the summer', 'July and August', 'sun'], ['winter', 'In the winter', 'December to February', 'snow'], ['spring', 'Spring and autumn', 'May, October, April', 'flower'], ['spread', 'Spread through the year', 'Summer, Easter and Christmas', 'spread']];
const COMM = [['yes', 'Yes, short-term rentals allowed', 'The community has approved them', 'yes'], ['no', 'No, they are banned', 'Or the statutes forbid them', 'no'], ['unsure', 'Not sure', 'We will check the minutes', 'unsure']];
const INV = [['off', 'Completely hands-off', 'Handle everything for me'], ['some', 'Some involvement', 'I make the big decisions'], ['on', 'Hands-on', 'I like to run it myself']];

/* ---------- the three types of rental, as the law defines them ---------- */
const LETS = {
  short: { n: 'Short-term rental', es: 'Holiday, vacation or tourist rental (alquiler turístico)', c: '#B3261E', len: 'Nights to a few weeks',
    rules: ['A regional tourist licence, shown on every listing', 'Community approval in a shared building: 3/5 of owners, by headcount and by share', 'Every guest registered on SES.Hospedajes within 24 hours', 'Liability insurance for guests: a standard home policy does not cover it', '10% VAT on stays of 30 nights or fewer from 1 December 2026, filed quarterly', 'Councils can add 50%, 100% or 150% to the IBI in stressed zones'],
    load: 5 },
  seasonal: { n: 'Seasonal rental', es: 'Alquiler de temporada', c: '#E8701A', len: 'Over a month, up to 12 months',
    rules: ['A genuine temporary reason, written into the contract: work, study, treatment or a move', '12 months is the rule, and no more than two contracts in a row', 'Deposit of one month, plus at most one month’s extra guarantee', 'No agency fees or rent-default insurance charged to the tenant', 'The tenant can leave after a month with 10 days’ notice', 'You pay all repairs, small ones too, and answer within 5 working days', 'No tourist licence and no VAT'],
    load: 3 },
  long: { n: 'Long-term rental', es: 'Vivienda habitual, under the LAU', c: '#2E7D4F', len: '5 years, or 7 with a company landlord',
    rules: ['The tenant’s main home: 5 years (7 if the landlord is a company), then up to 3 more', 'Rises capped at 2% a year until 31 December 2027, and none if the rent is already above the reference index', 'Deposit of one month, extra guarantee capped at two, no more than one month in advance', 'You pay the agency fees, the contract costs and the IBI', 'The tenant can leave after 6 months with 30 days’ notice, with no penalty', 'You answer a written repair request within 15 days', 'Leases ending before 2029 may be extended by up to 2 years (3 in stressed zones)'],
    load: 2 }
};
const STRAT = {
  long: { n: 'Long-term rental', sub: 'One tenant, all year', let: 'long' },
  seasonal: { n: 'Seasonal rentals, September to June', sub: 'Seasonal tenants all winter, short-term guests in the summer peak', let: 'seasonal' },
  short: { n: 'Short-term rentals all year', sub: 'Guests by the night and week, every season', let: 'short' },
  hybrid: { n: 'Your weeks, then rent out the rest', sub: 'Your own months first, rentals around them', let: 'seasonal' },
  care: { n: 'Care while you are away', sub: 'Lock up and leave', let: null },
  sell: { n: 'Hold and sell well', sub: 'Ready for a clean sale', let: null }
};
const frozen = s => s.region === 'barcelona' || s.region === 'malaga' || s.region === 'madrid' || s.region === 'balearics';
const FROZEN = { barcelona: 'Barcelona city centre has frozen new tourist licences, and existing tourist flat licences end by November 2028.', malaga: 'Málaga city has frozen new tourist licences in 43 neighbourhoods, and new licences are hard to get in Marbella.', madrid: 'Central Madrid restricts new tourist flats under Plan Reside.', balearics: 'New tourist licences are hard to get on Ibiza, and the islands set their own rules.' };
const shortOK = s => !(flat(s) && s.comm === 'no');

function scores(s) {
  const g = s.goal, out = {};
  const keys = ['long', 'seasonal', 'short'].concat(s.use && s.use !== 'none' ? ['hybrid'] : []).concat(['care']).concat(g === 'sell' ? ['sell'] : []);
  for (const k of keys) {
    let v = 50;
    if (g === 'income') v += { long: 12, seasonal: 14, short: 12, hybrid: -12, care: -35 }[k] || 0;
    if (g === 'hybrid') v += { hybrid: 32, seasonal: 8, short: 4, long: -30, care: -5 }[k] || 0;
    if (g === 'care') v += { care: 40, long: -20, seasonal: -15, short: -20, hybrid: -10 }[k] || 0;
    if (g === 'sell') v += { sell: 40, long: -22, seasonal: 6, short: 0, hybrid: -5, care: 8 }[k] || 0;
    const w = useW(s);
    if (w >= 6) v += { long: -30, hybrid: 10, care: 6 }[k] || 0;
    if (w === 0) v += { long: 8, hybrid: -15 }[k] || 0;
    if (s.inv === 'off') v += { short: -10, long: 8, care: 4 }[k] || 0;
    if (s.inv === 'on') v += { short: 6 }[k] || 0;
    if (s.owner === 'world' && k === 'short') v -= 4;
    if (k === 'short' && frozen(s)) v -= 18;
    if ((k === 'seasonal' || k === 'hybrid') && frozen(s)) v -= 4;
    if (k === 'short' && flat(s) && s.comm === 'unsure') v -= 12;
    out[k] = Math.max(3, Math.min(98, Math.round(v)));
  }
  /* the money counts too: up to 14 points for the option that keeps the most, when income is part of the goal */
  if ((g === 'income' || g === 'hybrid') && s.value) {
    const inc = ['long', 'seasonal', 'short', 'hybrid'].filter(k => out[k] != null && !(k === 'short' && !shortOK(s)));
    const nets = Object.fromEntries(inc.map(k => [k, money(s, k).net])), mx = Math.max(...Object.values(nets)), mn = Math.min(...Object.values(nets));
    if (mx > mn) inc.forEach(k => { out[k] = Math.max(3, Math.min(98, out[k] + Math.round((nets[k] - mn) / (mx - mn) * 14))); });
  }
  if (!shortOK(s)) out.short = 3;
  return out;
}
function ranked(s) {
  const sc = scores(s), L = Object.keys(sc).map(k => ({ k, v: sc[k] })).sort((a, b) => b.v - a.v), top = L[0].v;
  L.forEach((x, i) => { x.tag = x.k === 'short' && !shortOK(s) ? ['NOT ALLOWED', '#9A8579'] : i === 0 ? ['BEST FIT', '#2E7D4F'] : x.v >= top - 12 ? ['GOOD FIT', '#E8701A'] : x.v >= 40 ? ['WORTH A LOOK', '#5B8DB8'] : ['LESS LIKELY', '#9A8579']; });
  return L;
}

/* ---------- the money, month by month (indicative) ----------
   L  the long-term monthly rent: value x the region's gross long-term yield / 12 (Property Management Made Simple)
   M  a seasonal month (September to June): L plus 20% (OCU with Idealista, March 2026, as in Renting Costs)
   Short-term nights: low season (November to March) 3x the daily long-term rent, shoulder (April to June, September and October) 3.5x,
   and in July and August a week costs about 2x a winter month (Brian, from the expat coast), the winter month taken as L. Occupancy by season below. */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SEASON = m => m === 6 || m === 7 ? 'peak' : [3, 4, 5, 8, 9].includes(m) ? 'shoulder' : 'low';
const OCC = { low: 0.30, shoulder: 0.55, peak: 0.85, seasonal: 0.9, long: 0.95 };
const NIGHTX = { low: 3, shoulder: 3.5 };
const STAY = { low: 5, shoulder: 4, peak: 7 }, CLEAN = 80;
const OWNERM = { summer: [7, 6, 8], winter: [0, 1, 11], spring: [4, 9, 3], spread: [7, 3, 11] };
const CELL = { long: ['Long-term', '#2E7D4F'], seasonal: ['Seasonal', '#E8701A'], short: ['Short-term', '#B3261E'], owner: ['You', '#441106'], empty: ['Empty', '#D8CBC2'] };
function ownerMonths(s) { const n = { w4: 1, w8: 2, w12: 3 }[s.use] || 0; return (OWNERM[s.when] || OWNERM.summer).slice(0, n); }
function calendar(s, k) {
  const cal = Array(12).fill('empty'), own = ownerMonths(s), sh = shortOK(s);
  if (k === 'long') return Array(12).fill('long');
  if (k === 'short') return Array(12).fill(sh ? 'short' : 'empty');
  if (k === 'care') { own.forEach(m => cal[m] = 'owner'); return cal; }
  if (k === 'sell') return cal;
  if (k === 'hybrid') own.forEach(m => cal[m] = 'owner');
  for (let m = 0; m < 12; m++) {
    if (cal[m] === 'owner') continue;
    if (m === 6 || m === 7) { cal[m] = sh ? 'short' : 'empty'; continue; }
    cal[m] = 'seasonal';
  }
  /* a seasonal tenant needs a run of at least two months; single months left between your weeks go to short-term guests */
  for (let m = 0; m < 12; m++) if (cal[m] === 'seasonal') { const prev = cal[(m + 11) % 12] === 'seasonal', next = cal[(m + 1) % 12] === 'seasonal'; if (!prev && !next) cal[m] = sh ? 'short' : 'empty'; }
  return cal;
}
function holding(s, k) {
  const V = +s.value || 400000;
  const ibi = Math.max(300, Math.min(2000, V * 0.0015)), comm = flat(s) ? 3600 : 0, ins = 650 + (k === 'short' || (calendar(s, k) || []).includes('short') ? 900 : 0), maint = V * 0.01;
  return { ibi, comm, ins, maint, total: ibi + comm + ins + maint };
}
function rates(s) {
  /* dearer homes earn a lower yield: 75% of the regional yield from €600,000, 60% from €1,000,000 */
  const V = +s.value || 400000, f = V >= 1000000 ? 0.6 : V >= 600000 ? 0.75 : 1, yl = Math.round((D.yLong[s.region] || 5.5) * f * 100) / 100, L = V * yl / 100 / 12, M = L * 1.2, pk = +s.pk || 2;
  /* a winter month is taken as the long-term rent; a summer week is pk times that */
  return { L, M, night: { low: L / 30 * NIGHTX.low, shoulder: L / 30 * NIGHTX.shoulder, peak: pk * L / 7 }, pk, yl, f };
}
function money(s, k) {
  const V = +s.value || 400000, r = rates(s), cal = calendar(s, k);
  let gross = 0, shortGross = 0, fees = 0, clean = 0;
  const per = cal.map((t, m) => {
    let g = 0;
    if (t === 'long') { g = r.L * OCC.long; fees += g * D.fee.long / 100; }
    if (t === 'seasonal') { g = r.M * OCC.seasonal; fees += g * D.fee.seasonal / 100; }
    if (t === 'short') { const se = SEASON(m), nights = DAYS[m] * OCC[se]; g = nights * r.night[se]; shortGross += g; clean += nights / STAY[se] * CLEAN; }
    gross += g; return g;
  });
  const vat = shortGross - shortGross / 1.1, shortRev = shortGross / 1.1;
  fees += shortRev * (D.fee.short + D.fee.platform) / 100;
  const rev = gross - vat, h = holding(s, k), mgmt = fees + clean;
  let tax = null;
  if (gross > 0) { if (s.owner === 'eu') tax = Math.max(0, rev - mgmt - h.total) * 0.19; if (s.owner === 'world') tax = rev * 0.24; }
  const net = gross > 0 ? rev - mgmt - h.total - (tax || 0) : -h.total;
  return { gross, vat, rev, mgmt, clean, h, tax, net, yield: V ? net / V * 100 : 0, cal, per };
}
function calStrip(cal, per) {
  const mx = Math.max(1, ...(per || [0]));
  return `<div class="pm-cal">${cal.map((t, m) => `<div class="mo" style="--c:${CELL[t][1]}" title="${MON[m]}: ${CELL[t][0]}${per && per[m] ? ', ' + eur(per[m]) : ''}"><i style="height:${per ? Math.max(8, Math.round(per[m] / mx * 100)) : 100}%"></i><span>${MON[m].charAt(0)}</span></div>`).join('')}</div>`;
}
function calLegend(list) { return `<p class="pm-cl">${list.map(t => `<span style="--c:${CELL[t][1]}">${CELL[t][0]}</span>`).join('')}</p>`; }
function describe(s, k) {
  const cal = calendar(s, k), runs = [];
  cal.forEach((t, m) => { if (runs.length && runs[runs.length - 1].t === t) runs[runs.length - 1].e = m; else runs.push({ t, s: m, e: m }); });
  if (runs.length > 1 && runs[0].t === runs[runs.length - 1].t) { const f = runs.shift(); runs[runs.length - 1].e = f.e + 12; }
  const nm = { long: 'one long-term tenant', seasonal: 'seasonal tenants', short: 'short-term guests', owner: 'your own time there', empty: 'empty' };
  const rng = x => x.s === x.e ? MON[x.s] : MON[x.s] + ' to ' + MON[x.e % 12];
  if (runs.length === 1) return runs[0].t === 'long' ? 'One long-term tenant, all year.' : runs[0].t === 'short' ? 'Short-term guests all year, priced by season.' : 'Nobody in it: we look after it.';
  return runs.map(x => `${rng(x)}: ${nm[x.t]}`).join('. ') + '.';
}

/* ---------- art ---------- */
const G = (d, bg) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${bg || '#FBF1EA'}"/>${d}</svg>`;
const ART = {
  here: G('<path d="M24 10c-6 0-10.5 4.5-10.5 10.5C13.5 28 24 38 24 38s10.5-10 10.5-17.5C34.5 14.5 30 10 24 10z" fill="#E8701A"/><circle cx="24" cy="20.5" r="4.2" fill="#fff"/>'),
  eu: G('<circle cx="24" cy="24" r="13" fill="#2F5F8A"/>' + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(24 + 8 * Math.cos(a)).toFixed(1)}" cy="${(24 + 8 * Math.sin(a)).toFixed(1)}" r="1.4" fill="#FFD27A"/>`; }).join('')),
  world: G('<circle cx="24" cy="24" r="13" fill="#2E7D4F"/><path d="M11 24h26M24 11c-5 5-5 21 0 26M24 11c5 5 5 21 0 26" stroke="#fff" stroke-width="1.5" fill="none"/>'),
  income: G('<rect x="10" y="26" width="6" height="10" fill="#E8701A"/><rect x="19" y="20" width="6" height="16" fill="#E8701A"/><rect x="28" y="13" width="6" height="23" fill="#2E7D4F"/><path d="M10 22l9-6 8 4 9-9" stroke="#441106" stroke-width="2.4" fill="none"/>'),
  hybrid: G('<path d="M24 9v30" stroke="#441106" stroke-width="2"/><path d="M10 22l14-11v26H12z" fill="#E8701A"/><path d="M38 22L24 11v26h12z" fill="#2E7D4F"/><circle cx="17" cy="25" r="3" fill="#fff"/><text x="31" y="29" font-size="8" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">€</text>'),
  care: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><circle cx="24" cy="29" r="3" fill="#441106"/><rect x="23" y="30" width="2" height="5" fill="#441106"/>'),
  sell: G('<rect x="22" y="12" width="3" height="26" fill="#441106"/><rect x="25" y="14" width="15" height="10" fill="#E8701A"/><text x="32.5" y="21.5" font-size="6" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">SOLD</text><path d="M10 38h28" stroke="#441106" stroke-width="2.5"/>'),
  u0: G('<text x="24" y="30" font-size="16" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">0</text>'),
  u4: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><rect x="15" y="23" width="5" height="4" fill="#E8701A"/>'),
  u8: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><rect x="15" y="23" width="5" height="4" fill="#E8701A"/><rect x="22" y="23" width="5" height="4" fill="#E8701A"/><rect x="29" y="29" width="5" height="4" fill="#E8701A"/>'),
  u12: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><rect x="15" y="23" width="19" height="4" fill="#E8701A"/><rect x="15" y="29" width="12" height="4" fill="#E8701A"/>'),
  yes: G('<path d="M14 25l7 7 13-15" stroke="#2E7D4F" stroke-width="4.5" fill="none"/>'),
  no: G('<circle cx="24" cy="24" r="11" fill="none" stroke="#B3261E" stroke-width="4"/><path d="M16 32l16-16" stroke="#B3261E" stroke-width="4"/>'),
  unsure: G('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><text x="24" y="29" font-size="14" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">?</text>'),
  off: G('<path d="M12 30c4-2 8-2 12 0s8 2 12 0" stroke="#5B8DB8" stroke-width="3" fill="none"/><circle cx="24" cy="18" r="6" fill="#FFB547"/>'),
  some: G('<circle cx="18" cy="20" r="5" fill="#E8701A"/><path d="M9 36c0-6 4-10 9-10s9 4 9 10" fill="#E8701A"/><circle cx="31" cy="20" r="5" fill="#441106"/><path d="M22 36c0-6 4-10 9-10s9 4 9 10" fill="#441106"/>'),
  on: G('<rect x="12" y="20" width="18" height="6" rx="2" fill="#441106" transform="rotate(-40 21 23)"/><circle cx="31" cy="15" r="6" fill="none" stroke="#E8701A" stroke-width="3.5"/><rect x="18" y="30" width="16" height="5" fill="#E8701A"/>'),
  short: G('<rect x="12" y="16" width="24" height="20" rx="2" fill="#B3261E"/><rect x="19" y="11" width="10" height="6" rx="2" fill="none" stroke="#441106" stroke-width="3"/><circle cx="17" cy="38" r="2" fill="#441106"/><circle cx="31" cy="38" r="2" fill="#441106"/>'),
  seasonal: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><text x="24" y="33" font-size="8" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">1-12m</text>'),
  long: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#2E7D4F"/><text x="24" y="34" font-size="8" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">5 yrs</text>'),
  sun: G('<circle cx="24" cy="24" r="8" fill="#FFB547"/>' + Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return `<path d="M${(24 + 11 * Math.cos(a)).toFixed(1)} ${(24 + 11 * Math.sin(a)).toFixed(1)}L${(24 + 15 * Math.cos(a)).toFixed(1)} ${(24 + 15 * Math.sin(a)).toFixed(1)}" stroke="#E8701A" stroke-width="2.5"/>`; }).join('')),
  snow: G('<path d="M24 10v28M12 17l24 14M12 31l24-14" stroke="#5B8DB8" stroke-width="3"/>'),
  flower: G('<circle cx="24" cy="18" r="5" fill="#E8701A"/><circle cx="18" cy="23" r="5" fill="#E8701A"/><circle cx="30" cy="23" r="5" fill="#E8701A"/><circle cx="24" cy="23" r="3.5" fill="#FFD27A"/><path d="M24 28v11" stroke="#2E7D4F" stroke-width="2.5"/>'),
  spread: G('<rect x="10" y="14" width="28" height="22" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="13" y="20" width="5" height="4" fill="#E8701A"/><rect x="26" y="26" width="5" height="4" fill="#E8701A"/><rect x="19" y="31" width="5" height="3" fill="#E8701A"/>'),
  vote: G('<rect x="12" y="20" width="24" height="16" fill="#441106"/><rect x="20" y="17" width="8" height="2" fill="#441106"/><rect x="18" y="9" width="12" height="12" fill="#fff" stroke="#E8701A" stroke-width="2"/><path d="M21 15l2 2 4-5" stroke="#2E7D4F" stroke-width="2" fill="none"/>')
};

/* ---------- results pieces ---------- */
function letCards(s) {
  return `<div class="pm-lets">${['short', 'seasonal', 'long'].map(k => { const L = LETS[k], blocked = k === 'short' && flat(s) && s.comm === 'no';
    return `<div class="${blocked ? 'blk' : ''}" style="--c:${L.c}"><div class="h"><i>${ART[k]}</i><div><b>${L.n}</b><small>${H.esc(L.es)}</small></div></div>
      <div class="len"><span>HOW LONG</span><b>${H.esc(L.len)}</b></div>
      <div class="ld"><span>RULES TO FOLLOW</span><em>${[1, 2, 3, 4, 5].map(i => `<i class="${i <= L.load ? 'on' : ''}"></i>`).join('')}</em></div>
      <ul>${L.rules.map(r => `<li>${H.esc(r)}</li>`).join('')}</ul>${blocked ? '<p class="bx">Your community does not allow short-term rentals.</p>' : ''}</div>`; }).join('')}</div>`;
}
function stratCards(s, L, c) {
  return `<div class="pm-grid">${L.map((x, i) => { const st = STRAT[x.k], inc = !!st.let && !(x.k === 'short' && !shortOK(s)), m = inc ? money(s, x.k) : null, cal = x.k === 'sell' ? null : calendar(s, x.k);
    return `<div class="pm-c ${i === 0 ? 'top' : ''}" style="--tc:${x.tag[1]}"><div class="h"><i>${ART[x.k === 'hybrid' ? 'hybrid' : x.k === 'care' ? 'care' : x.k === 'sell' ? 'sell' : x.k]}</i><div><b>${H.esc(st.n)}</b><small>${H.esc(st.sub)}</small></div><span class="tg">${x.tag[0]}</span></div>
      <div class="fit"><span>FIT</span><div><i style="width:${x.v}%"></i></div><em>${x.v}%</em></div>
      ${cal ? `<div class="yr"><span>YOUR YEAR</span>${calStrip(cal, m && m.per)}<p>${H.esc(describe(s, x.k))}</p></div>` : ''}
      ${m ? `<div class="nt"><span>INDICATIVE NET A YEAR</span><b>${eur(m.net)}</b><em>${eur(m.gross)} in, ${m.yield.toFixed(1)}% net on the value${m.tax == null && s.owner === 'res' ? ', before your income tax' : ''}</em></div>` : `<div class="nt"><span>${x.k === 'sell' ? 'WHEN YOU SELL' : x.k === 'short' ? 'NOT POSSIBLE' : 'HOLDING COSTS A YEAR'}</span><b>${x.k === 'sell' ? '3% held back' : x.k === 'short' ? 'Banned here' : eur(holding(s, 'care').total)}</b><em>${x.k === 'sell' ? 'by the buyer, if you are non-resident' : x.k === 'short' ? 'Your community does not allow short-term rentals' : 'IBI, community, insurance, upkeep'}</em></div>`}</div>`; }).join('')}</div>
    ${calLegend(['long', 'seasonal', 'short', 'owner', 'empty'])}`;
}
function waterfall(s, L) {
  const keys = L.filter(x => STRAT[x.k].let).map(x => x.k).filter(k => !(k === 'short' && !shortOK(s))).slice(0, 4);
  const rows = keys.map(k => ({ k, m: money(s, k) })), max = Math.max(...rows.map(r => r.m.gross), 1);
  const seg = (v, c, t) => v > 0 ? `<i style="width:${(v / max * 100).toFixed(2)}%;background:${c}" title="${H.esc(t)}: ${eur(v)}"></i>` : '';
  return `<div class="pm-wf">${rows.map(r => { const m = r.m, net = Math.max(0, m.net);
    return `<div class="rw"><b>${H.esc(STRAT[r.k].n)}</b><div class="br">${seg(net, '#2E7D4F', 'You keep')}${seg(m.tax || 0, '#7A5A9E', 'Tax')}${seg(m.h.total, '#B7791F', 'Holding costs')}${seg(m.mgmt, '#E8701A', 'Management and cleaning')}${seg(m.vat, '#B3261E', 'VAT')}</div><span class="v">${eur(m.gross)} <em>in</em> &rarr; <strong>${eur(m.net)}</strong> <em>kept</em></span></div>`; }).join('')}
    <p class="lg"><span style="--c:#2E7D4F">You keep</span><span style="--c:#7A5A9E">Tax</span><span style="--c:#B7791F">IBI, community, insurance, upkeep</span><span style="--c:#E8701A">Management and cleaning</span><span style="--c:#B3261E">VAT</span></p></div>
    ${how(s)}`;
}
/* how the numbers are worked out, with the summer peak the owner can change */
function how(s) {
  const r = rates(s), V = +s.value || 400000;
  const row = (a, b, c) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`;
  return `<div class="pm-how"><div class="hd"><b>How we worked it out</b><span>On a ${eur(V)} home ${s.region ? 'in ' + H.esc((REGION.find(x => x[0] === s.region) || ['', '', ''])[1]) : ''}</span></div>
    <table><thead><tr><th>Type</th><th>Rate</th><th>Occupied</th></tr></thead><tbody>
    ${row('<i style="--c:#2E7D4F"></i>Long-term, all year', eur(r.L) + ' a month <small>(' + r.yl + '% gross yield' + (r.f < 1 ? ', lower for a home at this price' : '') + ')</small>', '95%')}
    ${row('<i style="--c:#E8701A"></i>Seasonal, Sep to Jun', eur(r.M) + ' a month <small>(long-term plus 20%)</small>', '90%')}
    ${row('<i style="--c:#B3261E"></i>Short-term, Nov to Mar', eur(r.night.low) + ' a night <small>(3x the daily long-term rent)</small>', '30%')}
    ${row('<i style="--c:#B3261E"></i>Short-term, Apr to Jun, Sep, Oct', eur(r.night.shoulder) + ' a night <small>(3.5x)</small>', '55%')}
    ${row('<i style="--c:#B3261E"></i>Short-term, Jul and Aug', eur(r.night.peak * 7) + ' a week <small>(' + r.pk + 'x a winter month, taken as the long-term rent)</small>', '85%')}
    </tbody></table>
    <div class="pk"><span>A summer week is worth</span>${[1.5, 2, 2.5, 3].map(v => `<button type="button" data-act="pmpk" data-v="${v}" aria-pressed="${r.pk === v}">${v}x a winter month</button>`).join('')}</div>
    <p class="pm-nt">Fees: ${D.fee.long}% long-term, ${D.fee.seasonal}% seasonal, ${D.fee.short}% plus ${D.fee.platform}% platform fees on short-term, and €${CLEAN} a clean between guests. 10% VAT on short stays. Upkeep at 1% of the value a year, plus IBI, community fees and insurance. ${s.owner === 'res' ? 'Residents pay income tax at their own rate, with new reductions of 15% to 100% on long-term rentals signed from 1 December 2026.' : s.owner === 'eu' ? 'Tax at 19% on net rent, for EU and EEA residents.' : 'Tax at 24% on gross rent, for owners outside the EU and EEA.'} Your own home, season and guests decide the real numbers.</p></div>`;
}
function licence(s) {
  const out = [];
  if (flat(s)) out.push([s.comm === 'yes' ? 'ok' : s.comm === 'no' ? 'no' : 'q', 'Community approval', s.comm === 'yes' ? 'Approved. Keep a copy of the minutes with your licence file.' : s.comm === 'no' ? 'Short-term rentals are banned in your building. Seasonal and long-term rentals are still open to you.' : 'New short-term rentals in shared buildings need 3/5 of owners, by headcount and by share. Check the statutes and minutes first.']);
  out.push([FROZEN[s.region] ? 'no' : 'q', 'Your regional licence', FROZEN[s.region] || 'Every region runs its own tourist licence, and the number must appear on every listing. Platforms remove listings without one.']);
  out.push(['q', 'Guest registration', 'Every guest is registered on SES.Hospedajes within 24 hours, and the records are kept for three years.']);
  out.push(['q', 'VAT and IBI', '10% VAT on stays of 30 nights or fewer from 1 December 2026, filed quarterly on Modelo 303. In stressed zones councils can raise the IBI by 50% to 150%.']);
  out.push(['q', 'Fines', 'From €600 for minor breaches to €60,000 for serious ones, and up to €600,000 in some regions.']);
  return `<div class="pm-lic">${out.map(x => `<div class="l${x[0]}"><span class="ic">${x[0] === 'ok' ? '&#10003;' : x[0] === 'no' ? '&#10005;' : '!'}</span><div><b>${H.esc(x[1])}</b><p>${H.esc(x[2])}</p></div></div>`).join('')}</div>`;
}
function taxCard(s) {
  const rows = s.owner === 'res'
    ? [['Rental income', 'Taxed with your other income (IRPF)'], ['New from 1 December 2026', 'Reductions of 15% to 100% on long-term contracts signed from that date; large holders excluded'], ['Tacit renewals', 'A new 80% reduction during certain tacit renewals']]
    : [['Rental income', s.owner === 'eu' ? '19% on net rent, after costs' : '24% on gross rent, with no costs deducted'], ['Filing', 'Modelo 210, for each property'], ['The new reductions', 'Do not apply to non-residents']];
  if (s.goal === 'care' || s.goal === 'hybrid' || useW(s) > 0) rows.push(['Weeks it stands empty', s.owner === 'res' ? 'A second home not rented out is taxed on imputed income: 1.1% of the cadastral value in 2026, on a sliding scale from 1.1% to 3% from 2027' : 'Non-residents pay tax on imputed income: 1.1% of the cadastral value in 2026, on a sliding scale from 1.1% to 3% from 2027']);
  if (s.goal === 'sell') rows.push(['When you sell', (s.owner === 'res' ? 'Gains taxed at 19% to 26%.' : 'The buyer holds back 3% of the price (Modelo 211); you pay 19% on the gain and reclaim any excess on Modelo 210.') + ' Plusvalía has new coefficients from 1 December 2026.']);
  return `<div class="pm-tax">${rows.map(r => `<div><b>${H.esc(r[0])}</b><span>${H.esc(r[1])}</span></div>`).join('')}</div>`;
}
function services(s, best) {
  const k = best.k, L = { long: ['Pricing and listing', 'Tenant checks: income, references, NIE', 'Contract, deposit and inventory', 'Rent collected monthly', 'Repairs answered within 15 days', 'Quarterly inspections'],
    seasonal: ['A written temporary reason in every contract', 'Tenant checks and contracts', 'Deposit and one-month guarantee handled', 'Repairs answered within 5 working days', 'Check-in, check-out and a signed inventory', 'Changeovers between stays'],
    short: ['Licence and community file', 'Listings with your licence number', 'Guest registration within 24 hours', 'Cleaning and linen between stays', 'Dynamic pricing and guest messages', 'Quarterly VAT returns'],
    hybrid: ['Your weeks blocked out first', 'Seasonal tenants for the rest', 'Changeovers and deep cleans', 'Repairs within 5 working days', 'Bills and community fees paid', 'Ready for your arrival'],
    care: ['Key holding', 'Visits every week or fortnight', 'Storm, leak and alarm checks', 'Bills, IBI and community fees paid', 'Pool and garden care arranged', 'Ready for your arrival'],
    sell: ['Upkeep while you hold', 'Valuation and timing', 'Staging and photos', 'Buyer checks and notary', 'The 3% withholding and Modelo 210', 'Proceeds paid to you'] }[k];
  const fee = { long: '8% to 12% of the rent', seasonal: '10% to 15% of the rent', short: '20% to 30% of income', hybrid: '10% to 15% of the rent', care: 'A fixed monthly fee', sell: 'Agent 3% to 5% plus VAT' }[k];
  return `<div class="pm-svc"><div class="hd"><b>What we run for you</b><span>${H.esc(fee)}</span></div><div class="g">${L.map(x => `<div><i>&#10003;</i>${H.esc(x)}</div>`).join('')}</div></div>`;
}
function electionBanner() {
  return `<div class="pm-vote"><i>${ART.vote}</i><div><b>Rules checked against the BOE on ${D.checked}</b><p>The housing decree (RDL 29/2026) was confirmed on 12 November. Spain votes on ${D.election}, and the measures could be revisited afterwards. We update this tool when they change.</p></div></div>`;
}
function planBanner(c) {
  return `<div class="pm-plan"><img src="${SRC('MSP-guide-plan.jpg')}" alt=""><div><span class="k">YOUR PROPERTY IS ONE CHAPTER</span><h3>Put it in your whole Spain plan.</h3><p>Your rental plan alongside your visa, places, homes and costs, in one plan. About 3 minutes.</p><a class="btn msp-open" href="${H.esc(c.planUrl)}">Build My Spain Plan</a></div></div>`;
}

/* ---------- live preview ---------- */
/* the three types of rental, at the top of every question: the same cards as the result, with a live status for this home */
function letStatus(s, k) {
  if (k === 'short') {
    if (!shortOK(s)) return ['NOT ALLOWED HERE', '#9A8579'];
    if (FROZEN[s.region]) return ['RESTRICTED IN PARTS', '#B7791F'];
    if (flat(s) && s.comm === 'unsure') return ['NEEDS COMMUNITY OK', '#B7791F'];
  }
  if (k === 'long' && useW(s) >= 3) return ['NO OWN WEEKS', '#B7791F'];
  return ['OPEN TO YOU', '#2E7D4F'];
}
function letStrip(s) {
  return `<div class="pm-strip">${['short', 'seasonal', 'long'].map(k => { const L = LETS[k], st = letStatus(s, k);
    return `<div class="${st[0] === 'NOT ALLOWED HERE' ? 'x' : ''}" style="--c:${L.c}"><div class="t"><i>${ART[k]}</i><b>${L.n}</b></div>
      <span class="ln">${H.esc(L.len)}</span>
      <div class="ld"><em>${[1, 2, 3, 4, 5].map(i => `<i class="${i <= L.load ? 'on' : ''}"></i>`).join('')}</em><small>rules</small></div>
      <ul>${L.rules.slice(0, 2).map(r => `<li>${H.esc(r)}</li>`).join('')}</ul>
      <u style="background:${st[1]}">${st[0]}</u></div>`; }).join('')}</div>`;
}
function preview(s) {
  const keys = ['owner', 'type', 'region', 'goal', 'use', 'when', 'comm', 'value', 'inv'].filter(k => (k !== 'comm' || flat(s)) && (k !== 'use' || s.goal !== 'sell') && (k !== 'when' || (s.goal !== 'sell' && s.use && s.use !== 'none')));
  const done = keys.filter(k => !!s[k]).length, pct = Math.round(done / keys.length * 100), R = 40, C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 100 100" style="width:62px;height:62px"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#fff">${pct}%</text></svg>`;
  const L = s.goal ? ranked(s) : [], best = L[0];
  return `<aside class="pm-prev"><div class="pv-h"><span class="k">YOUR RENTAL PLAN IS TAKING SHAPE</span>${ring}</div>
    ${best && best.k !== 'sell' ? `<div class="pv-y"><span>BEST FIT SO FAR</span><b>${H.esc(STRAT[best.k].n)}</b>${calStrip(calendar(s, best.k))}<p>${H.esc(describe(s, best.k))}</p></div>` : ''}
    ${L.length ? `<div class="pv-g">${L.slice(0, 4).map(x => `<div><b>${H.esc(STRAT[x.k].n)}</b><div class="br"><i style="width:${x.v}%;background:${x.tag[1]}"></i></div><em>${x.tag[0]}</em></div>`).join('')}</div>` : '<p class="pv-f">Tell us about the home and what you want from it, and your best fit appears here, month by month.</p>'}
    <p class="pv-f">Your result shows each option month by month, and what you would keep.</p></aside>`;
}
const wrapQ = (s, html) => `<div class="pm-q2"><div class="mn">${html}<div class="pm-sh"><b>Three ways to rent out your home in Spain</b><span>Each has its own rules. The labels update with your answers.</span></div>${letStrip(s)}</div>${preview(s)}</div>`;
function icons(U, key, list) { return `<div class="opts pm-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'pm-ic', `<em class="g">${ART[o[3] || o[0]] || ''}</em>`)).join('')}</div>`; }
function pics(U, key, list) { return `<div class="opts pm-pics">${list.map(o => U.opt(key, o[0], o[1], o[2], 'photo pic', `<i class="ph" style="background-image:url(${SRC(o[3])})"></i>`)).join('')}</div>`; }
function trail(s, upto) {
  const N = { owner: Object.fromEntries(OWNER.map(x => [x[0], x[0] === 'res' ? 'Spanish resident' : x[0] === 'eu' ? 'EU or EEA owner' : 'Non-EU owner'])), type: { apartment: 'Apartment', house: 'Villa or house', offplan: 'Off-plan' }, region: Object.fromEntries(REGION.map(x => [x[0], x[1]])), goal: Object.fromEntries(GOAL.map(x => [x[0], x[1]])) };
  const out = []; for (const k of ['owner', 'type', 'region', 'goal']) { if (k === upto) break; if (s[k] && N[k][s[k]]) out.push(N[k][s[k]]); }
  return out.length ? `<div class="pm-trail"><span>Your answers so far</span>${out.map(x => `<i>${H.esc(x)}</i>`).join('')}</div>` : '';
}

const CSS = `
§ .pm-q2{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}
@media (max-width:900px){§ .pm-q2{grid-template-columns:minmax(0,1fr)}}
§ .pm-prev{background:var(--brown);color:#fff;padding:14px;position:sticky;top:12px}
@media (max-width:900px){§ .pm-prev{position:static}}
§ .pm-prev .pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
§ .pm-prev .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);max-width:150px}
§ .pm-prev .pv-l{display:grid;gap:5px;margin:10px 0}
§ .pm-prev .lt{display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.08);border-left:4px solid var(--c);padding:5px 8px}
§ .pm-prev .lt.x{opacity:.5}§ .pm-prev .lt.x em{color:#FFB4A8}
§ .pm-prev .lt i{flex:0 0 26px;height:26px;display:block}§ .pm-prev .lt i svg{width:100%;height:100%}
§ .pm-prev .lt b{display:block;font-size:12px}§ .pm-prev .lt em{display:block;font-style:normal;font-size:11px;color:#F3DDCF}
§ .pm-prev .pv-g{display:grid;gap:7px}
§ .pm-prev .pv-g b{display:block;font-size:12px}
§ .pm-prev .pv-g .br{height:7px;background:rgba(255,255,255,.12);margin:3px 0}§ .pm-prev .pv-g .br i{display:block;height:100%;transition:width .3s}
§ .pm-prev .pv-g em{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.08em}
§ .pm-prev .pv-f{margin:10px 0 0;font-size:12px;color:#F3DDCF;line-height:1.45}
§ .pm-trail{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
§ .pm-trail span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);margin-right:4px;text-transform:uppercase}
§ .pm-trail i{font-style:normal;background:var(--brown);color:#fff;font-size:12px;font-weight:700;padding:5px 10px}
§ .pm-pics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
§ .pm-pics .opt.pic{min-height:150px}
§ .pm-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
§ .pm-pics .opt.pic b,§ .pm-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
§ .pm-icons{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
§ .opt.pm-ic{align-items:center;text-align:center;padding:20px 12px 16px;gap:6px;transition:transform .15s,box-shadow .15s}
§ .opt.pm-ic .g{display:block;width:60px;height:60px;margin-bottom:4px}§ .opt.pm-ic .g svg{width:100%;height:100%}
§ .opt.pm-ic:hover,§ .opt.pic:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
§ .opt.pm-ic[aria-pressed="true"]{border:2px solid var(--orange);padding:19px 11px 15px;background:#FFF7F0}
§ .pm-top{margin:0 0 18px}
§ .pm-hero{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:22px;align-items:center;background:linear-gradient(120deg,var(--brown) 0%,#6A2A12 65%,var(--c) 160%);color:#fff;padding:22px 26px}
§ .pm-hero .vb{display:inline-block;color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 10px;margin-bottom:8px;background:var(--c)}
§ .pm-hero h2{margin:0 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .pm-hero p{margin:0;color:#F3DDCF;font-size:14px}
§ .pm-hero .card{background:#fff;color:var(--brown);padding:14px 16px;border-bottom:6px solid var(--c);box-shadow:0 12px 28px rgba(0,0,0,.3);transform:rotate(2deg)}
§ .pm-hero .card span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .pm-hero .card b{display:block;font-size:34px;font-family:var(--display);color:var(--c);line-height:1.1}
§ .pm-hero .card em{font-style:normal;font-size:12.5px}
@media (max-width:700px){§ .pm-hero{grid-template-columns:minmax(0,1fr);padding:18px}§ .pm-hero .card{transform:none}}
§ .pm-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 0}
§ .pm-stats div{background:#fff;border:1px solid var(--rule);border-top:4px solid var(--orange);padding:12px 14px}
§ .pm-stats div:last-child{background:var(--orange);border-color:var(--orange)}
§ .pm-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .pm-stats b{display:block;font-size:22px;color:var(--brown);font-family:var(--display);margin:2px 0}
§ .pm-stats em{font-style:normal;font-size:12px;color:var(--grey)}
§ .pm-stats div:last-child span,§ .pm-stats div:last-child b,§ .pm-stats div:last-child em{color:#fff}
@media (max-width:700px){§ .pm-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .pm-h{margin:26px 0 4px;font-size:24px;color:var(--brown);font-family:var(--display)}
§ .pm-lead{margin:0 0 12px;font-size:13.5px;color:var(--grey)}
§ .pm-nt{margin:10px 0 0;font-size:12.5px;color:var(--grey)}
§ .pm-lets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media (max-width:900px){§ .pm-lets{grid-template-columns:minmax(0,1fr)}}
§ .pm-lets>div{background:#fff;border:1px solid var(--rule);border-top:8px solid var(--c);padding:0 0 12px;position:relative}
§ .pm-lets>div.blk{opacity:.6}
§ .pm-lets .h{display:flex;gap:10px;align-items:center;padding:12px 14px;background:#FBF6F2}
§ .pm-lets .h i{flex:0 0 48px;height:48px;display:block}§ .pm-lets .h i svg{width:100%;height:100%}
§ .pm-lets .h b{display:block;font-size:19px;font-family:var(--display);color:var(--c)}§ .pm-lets .h small{font-size:12px;color:var(--grey)}
§ .pm-lets .len,§ .pm-lets .ld{display:flex;justify-content:space-between;align-items:center;margin:10px 14px 0;gap:8px}
§ .pm-lets .len span,§ .pm-lets .ld span{font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--grey)}
§ .pm-lets .len b{font-size:13.5px;color:var(--brown);text-align:right}
§ .pm-lets .ld em{display:flex;gap:3px}§ .pm-lets .ld em i{width:16px;height:8px;background:#EFE6DF}§ .pm-lets .ld em i.on{background:var(--c)}
§ .pm-lets ul{list-style:none;margin:10px 14px 0;padding:0}
§ .pm-lets li{font-size:12.5px;color:var(--ink);padding:6px 0 6px 18px;border-top:1px dashed var(--rule);position:relative;line-height:1.4}
§ .pm-lets li::before{content:"";position:absolute;left:0;top:11px;width:8px;height:8px;background:var(--c)}
§ .pm-lets .bx{margin:8px 14px 0;background:#FDECEA;color:#B3261E;font-weight:800;font-size:12.5px;padding:8px 10px}
§ .pm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
§ .pm-c{background:#fff;border:1px solid var(--rule);border-top:6px solid var(--tc);padding-bottom:12px}
§ .pm-c.top{box-shadow:0 0 0 2px #2E7D4F,0 10px 24px rgba(68,17,6,.12)}
§ .pm-c .h{display:flex;gap:10px;align-items:center;padding:12px 14px 6px}
§ .pm-c .h i{flex:0 0 44px;height:44px;display:block}§ .pm-c .h i svg{width:100%;height:100%}
§ .pm-c .h b{display:block;font-size:16.5px;color:var(--brown);font-family:var(--display);line-height:1.2}§ .pm-c .h small{font-size:12px;color:var(--grey)}
§ .pm-c .tg{margin-left:auto;background:var(--tc);color:#fff;font-size:10px;font-weight:800;letter-spacing:.08em;padding:4px 7px;white-space:nowrap;align-self:flex-start}
§ .pm-c .fit{display:flex;gap:8px;align-items:center;padding:4px 14px 8px}
§ .pm-c .fit span{font-size:10px;font-weight:800;letter-spacing:.1em;color:var(--grey)}
§ .pm-c .fit>div{flex:1;height:10px;background:#F3EBE5}§ .pm-c .fit i{display:block;height:100%;background:var(--tc)}
§ .pm-c .fit em{font-style:normal;font-weight:800;color:var(--brown);font-size:14px}
§ .pm-c .nt{margin:4px 14px 0;background:#FBF6F2;padding:10px 12px}
§ .pm-c .nt span{display:block;font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--grey)}
§ .pm-c .nt b{display:block;font-size:24px;font-family:var(--display);color:var(--brown)}§ .pm-c .nt em{font-style:normal;font-size:12px;color:var(--grey)}
§ .pm-wf{background:#fff;border:1px solid var(--rule);padding:16px}
§ .pm-wf .rw{display:grid;grid-template-columns:190px minmax(0,1fr) 210px;gap:12px;align-items:center;padding:8px 0;border-bottom:1px dashed var(--rule)}
§ .pm-wf .rw>b{font-size:14px;color:var(--brown)}
§ .pm-wf .br{display:flex;height:26px;background:#F7F2EE}§ .pm-wf .br i{display:block;height:100%}
§ .pm-wf .v{font-size:13px;color:var(--ink);text-align:right}§ .pm-wf .v em{font-style:normal;color:var(--grey);font-size:11.5px}§ .pm-wf .v strong{color:#2E7D4F;font-size:15px}
@media (max-width:760px){§ .pm-wf .rw{grid-template-columns:minmax(0,1fr)}§ .pm-wf .v{text-align:left}}
§ .pm-wf .lg{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 0;font-size:12px;color:var(--grey)}
§ .pm-wf .lg span::before{content:"";display:inline-block;width:12px;height:12px;background:var(--c);margin-right:5px;vertical-align:-2px}
§ .pm-lic{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
§ .pm-lic>div{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--rule);border-left:5px solid #B7791F;padding:12px 14px}
§ .pm-lic>div.lok{border-left-color:#2E7D4F}§ .pm-lic>div.lno{border-left-color:#B3261E;background:#FDF3F1}
§ .pm-lic .ic{flex:0 0 28px;height:28px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center}
§ .pm-lic .lok .ic{background:#2E7D4F}§ .pm-lic .lno .ic{background:#B3261E}
§ .pm-lic b{display:block;font-size:14.5px;color:var(--brown)}§ .pm-lic p{margin:3px 0 0;font-size:12.5px;color:var(--ink)}
§ .pm-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start}
@media (max-width:760px){§ .pm-two{grid-template-columns:minmax(0,1fr)}}
§ .pm-tax{background:var(--cream);border-left:6px solid #7A5A9E;padding:6px 16px}
§ .pm-tax>div{padding:9px 0;border-bottom:1px dashed #E2D2C7}§ .pm-tax>div:last-child{border-bottom:0}
§ .pm-tax b{display:block;font-size:14px;color:var(--brown)}§ .pm-tax span{font-size:13px;color:var(--ink)}
§ .pm-svc{background:var(--brown);color:#fff;padding:14px 16px}
§ .pm-svc .hd{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:8px}
§ .pm-svc .hd b{font-size:18px;font-family:var(--display)}§ .pm-svc .hd span{background:var(--orange);font-size:12px;font-weight:800;padding:4px 8px;white-space:nowrap}
§ .pm-svc .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}
§ .pm-svc .g>div{background:rgba(255,255,255,.08);padding:8px 10px;font-size:12.5px;display:flex;gap:8px}
§ .pm-svc .g i{font-style:normal;color:#7FD19B;font-weight:900}
§ .pm-vote{display:flex;gap:14px;align-items:center;background:#FFF8EC;border:2px solid #B7791F;padding:12px 16px;margin:12px 0 0}
§ .pm-vote i{flex:0 0 48px;height:48px;display:block}§ .pm-vote i svg{width:100%;height:100%}
§ .pm-vote b{display:block;color:var(--brown);font-size:15px}§ .pm-vote p{margin:3px 0 0;font-size:13px;color:var(--ink)}
§ .pm-plan{display:grid;grid-template-columns:140px minmax(0,1fr);gap:22px;align-items:center;background:var(--brown);color:#fff;padding:20px 24px}
§ .pm-plan img{width:140px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-3deg)}
§ .pm-plan .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
§ .pm-plan h3{margin:4px 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .pm-plan p{color:#F3DDCF;margin:0 0 14px;font-size:14px}§ .pm-plan .btn{color:#fff;text-decoration:none}
@media (max-width:600px){§ .pm-plan{grid-template-columns:90px minmax(0,1fr);padding:16px}§ .pm-plan img{width:90px}§ .pm-plan h3{font-size:20px}}
§ .pm-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
§ .pm-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .pm-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
§ .pm-watch b{display:block;font-size:15px;color:var(--brown)}§ .pm-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}

§ .pm-cal{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:2px;align-items:end;height:46px}
§ .pm-cal .mo{display:flex;flex-direction:column;justify-content:flex-end;height:100%;text-align:center}
§ .pm-cal .mo i{display:block;background:var(--c);min-height:6px}
§ .pm-cal .mo span{font-size:9.5px;font-weight:800;color:var(--grey);margin-top:2px}
§ .pm-cl{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 0;font-size:12px;color:var(--grey)}
§ .pm-cl span::before{content:"";display:inline-block;width:12px;height:12px;background:var(--c);margin-right:5px;vertical-align:-2px}
§ .pm-c .yr{margin:6px 14px 0;border-top:1px dashed var(--rule);padding-top:8px}
§ .pm-c .yr>span{display:block;font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--grey);margin-bottom:4px}
§ .pm-c .yr p{margin:6px 0 0;font-size:12.5px;color:var(--ink);line-height:1.4}
§ .pm-c .nt{margin-top:10px}
§ .pm-hero .hy{margin-top:14px;background:rgba(255,255,255,.08);padding:10px 12px}
§ .pm-hero .hy>span{display:block;font-size:10px;font-weight:800;letter-spacing:.12em;color:#F3C9A8;margin-bottom:4px}
§ .pm-hero .hy .pm-cal .mo span{color:#F3DDCF}
§ .pm-hero .hy p{margin:6px 0 0;font-size:13px;color:#fff}
§ .pm-how{background:var(--cream);border-left:6px solid var(--orange);padding:14px 16px;margin-top:12px}
§ .pm-how .hd{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline}
§ .pm-how .hd b{font-size:18px;font-family:var(--display);color:var(--brown)}§ .pm-how .hd span{font-size:12.5px;color:var(--grey)}
§ .pm-how table{width:100%;border-collapse:collapse;margin-top:8px;background:#fff}
§ .pm-how th{text-align:left;font-size:10.5px;letter-spacing:.12em;color:var(--grey);padding:8px 10px;border-bottom:1px solid var(--rule)}
§ .pm-how td{font-size:13px;color:var(--ink);padding:8px 10px;border-bottom:1px dashed var(--rule)}
§ .pm-how td i{display:inline-block;width:10px;height:10px;background:var(--c);margin-right:7px}
§ .pm-how td small{color:var(--grey)}
§ .pm-how .pk{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:12px}
§ .pm-how .pk span{font-size:13px;font-weight:800;color:var(--brown);margin-right:4px}
§ .pm-how .pk button{border:2px solid var(--brown);background:#fff;color:var(--brown);font-weight:800;font-size:12.5px;padding:7px 10px;cursor:pointer;font-family:inherit}
§ .pm-how .pk button[aria-pressed="true"]{background:var(--brown);color:#fff}
@media (max-width:600px){§ .pm-how td{font-size:12px;padding:6px}}
§ .pm-sh{margin:22px 0 8px;padding-top:14px;border-top:1px solid var(--rule)}
§ .pm-sh b{display:block;font-size:17px;font-family:var(--display);color:var(--brown)}
§ .pm-sh span{font-size:12.5px;color:var(--grey)}
§ .pm-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0}
§ .pm-strip>div{background:#fff;border:1px solid var(--rule);border-top:6px solid var(--c);padding:10px 12px;display:flex;flex-direction:column;gap:5px}
§ .pm-strip>div.x{opacity:.55}
§ .pm-strip .t{display:flex;gap:8px;align-items:center}
§ .pm-strip .t i{flex:0 0 34px;height:34px;display:block}§ .pm-strip .t i svg{width:100%;height:100%}
§ .pm-strip .t b{font-size:15px;font-family:var(--display);color:var(--c);line-height:1.15}
§ .pm-strip .ln{font-size:12px;font-weight:700;color:var(--brown)}
§ .pm-strip .ld{display:flex;gap:6px;align-items:center}§ .pm-strip .ld em{display:flex;gap:2px}§ .pm-strip .ld em i{width:12px;height:6px;background:#EFE6DF}§ .pm-strip .ld em i.on{background:var(--c)}§ .pm-strip .ld small{font-size:10.5px;color:var(--grey);font-weight:700;letter-spacing:.06em;text-transform:uppercase}
§ .pm-strip ul{list-style:none;margin:0;padding:0}§ .pm-strip li{font-size:11.5px;color:var(--ink);padding:3px 0 3px 12px;position:relative;line-height:1.35}§ .pm-strip li::before{content:"";position:absolute;left:0;top:8px;width:6px;height:6px;background:var(--c)}
§ .pm-strip u{text-decoration:none;color:#fff;font-size:10px;font-weight:800;letter-spacing:.08em;padding:3px 7px;align-self:flex-start;margin-top:auto}
@media (max-width:700px){§ .pm-strip{grid-template-columns:repeat(3,minmax(150px,1fr));overflow-x:auto;padding-bottom:4px}§ .pm-strip ul{display:none}}
§ .pm-prev .pv-y{background:rgba(255,255,255,.08);padding:10px;margin:10px 0}
§ .pm-prev .pv-y>span{display:block;font-size:10px;font-weight:800;letter-spacing:.12em;color:#F3C9A8}
§ .pm-prev .pv-y>b{display:block;font-size:14px;margin:3px 0 6px}
§ .pm-prev .pv-y .pm-cal{height:30px}§ .pm-prev .pv-y .pm-cal .mo span{color:#F3DDCF;font-size:8.5px}
§ .pm-prev .pv-y p{margin:6px 0 0;font-size:11.5px;color:#F3DDCF;line-height:1.4}
`.split('§').join(SEL);
(function () { try { if (!document.getElementById('pm-css')) { const st = document.createElement('style'); st.id = 'pm-css'; st.textContent = CSS; document.head.appendChild(st); } } catch (e) {} })();

/* ---------- analyse ---------- */
function analyse(s, c) {
  const L = ranked(s), best = L[0], st = STRAT[best.k], tagc = '#2E7D4F';
  const m = st.let || best.k === 'hybrid' ? money(s, best.k) : null, reg = REGION.find(r => r[0] === s.region);
  const why = [], W = [];
  why.push(['ok', `${st.n} fits best at ${best.v}%, weighed on your goal, your weeks there, the building, the region, how involved you want to be and where you pay tax.`]);
  if (flat(s) && s.comm === 'no') why.push(['q', 'Your community does not allow short-term rentals, so seasonal and long-term rentals are your rental options.']);
  if (FROZEN[s.region]) why.push(['q', FROZEN[s.region]]);
  if (best.k === 'hybrid' || best.k === 'seasonal') why.push(['ok', 'Seasonal rentals need no tourist licence and carry no VAT, but every contract needs a genuine, written temporary reason.']);
  if (best.k === 'long') why.push(['ok', 'A long-term rental is the lightest to run: one tenant, rent rises capped at 2% until the end of 2027, and you pay the agency fees and the IBI.']);
  if (s.owner !== 'res') why.push(['q', s.owner === 'eu' ? 'As an EU or EEA resident you pay 19% on net rent, after costs, filed on Modelo 210.' : 'Living outside the EU and EEA, you pay 24% on gross rent, with no costs deducted.']);
  W.push(['The rules can change', `Spain votes on ${D.election}. The housing decree could be revisited afterwards.`]);
  if (best.k === 'seasonal' || best.k === 'hybrid') W.push(['A seasonal rental that runs too long', 'Past 12 months, or a third contract in a row, it can be treated as a long-term rental of 5 years.']);
  if (FROZEN[s.region] && (best.k === 'short' || best.k === 'hybrid')) W.unshift(['Check the address first', FROZEN[s.region] + ' The short-term weeks in your income only count if your address can hold a tourist licence. We check that before anything else.']);
  if (STRAT[best.k] && STRAT[best.k].let) W.push(['These are planning figures', 'The income assumes your address, your community and the rental type allow the use shown. We confirm all three before you rely on the numbers.']);
  if (best.k === 'short' || L.some(x => x.k === 'short' && x.tag[0] !== 'NOT ALLOWED' && x.tag[0] !== 'LESS LIKELY')) W.push(['Renting without a licence', 'Platforms remove unlicensed listings, and fines run from €600 to €60,000, and up to €600,000 in some regions.']);
  if (best.k === 'long') W.push(['Extensions and evictions', 'Leases ending before 2029 may be extended by up to 2 years, and evictions of vulnerable households stay suspended until 2030.']);
  if (s.type === 'offplan') W.push(['Off-plan', 'Licences and community rules apply from completion. Plan the strategy before the keys, not after.']);
  W.push(['Insurance', 'A standard home policy does not cover short-term guests. Tell your insurer how the home is rented out.']);
  const key = { label: 'START WITH', text: best.k === 'short' ? 'The licence file' : best.k === 'care' ? 'Keys and a visit plan' : best.k === 'sell' ? 'A valuation' : 'The contract', sub: best.k === 'short' ? (flat(s) ? 'Community approval, then the regional licence' : 'The regional licence and insurance') : best.k === 'care' ? 'Before you next leave' : best.k === 'sell' ? 'And the timing for the 3% withholding' : best.k === 'long' ? 'Under the new rules from 8 October 2026' : 'With a genuine, written temporary reason' };
  const stats = [['BEST FIT', st.n.replace('Your weeks plus seasonal rentals', 'Your weeks plus seasonal'), best.v + '% fit'], ['INDICATIVE NET', m ? eur(m.net) : eur(holding(s, 'care').total), m ? 'A year, after fees, costs' + (m.tax != null ? ' and tax' : '') : 'Holding costs a year'], ['TYPE OF RENTAL', st.let ? LETS[st.let].n : 'None', st.let ? LETS[st.let].len : 'Not rented out'], ['RULES TO FOLLOW', st.let ? ['', 'Light', 'Light', 'Moderate', 'Heavy', 'The most'][LETS[st.let].load] : 'Light', st.let ? LETS[st.let].rules.length + ' to keep to' : 'Care and bills only']];
  const topHtml = `<div class="pm-top"><div class="pm-hero" style="--c:${tagc}"><div><span class="vb">BEST FIT: ${H.esc(st.n.toUpperCase())}</span><h2>${H.esc(st.n)}${L[1] ? '. Next: ' + H.esc(STRAT[L[1].k].n) : ''}.</h2><p>${H.esc((TYPE.find(t => t[0] === s.type) || ['', 'Your home'])[1])}${reg ? ' in ' + H.esc(reg[1]) : ''}, ${eur(+s.value || 400000)}.</p>${best.k !== 'sell' ? `<div class="hy"><span>YOUR YEAR</span>${calStrip(calendar(s, best.k), m && m.per)}<p>${H.esc(describe(s, best.k))}</p></div>` : ''}</div>
    <div class="card"><span>${m ? 'INDICATIVE NET A YEAR' : 'HOLDING COSTS A YEAR'}</span><b>${m ? eur(m.net) : eur(holding(s, 'care').total)}</b><em>${m ? m.yield.toFixed(1) + '% on the value' : 'IBI, community, insurance, upkeep'}</em></div></div>
    <div class="pm-stats">${stats.map(x => `<div><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2])}</em></div>`).join('')}</div>
    ${electionBanner()}
    <h2 class="pm-h">The three types of rental</h2><p class="pm-lead">Spanish law treats each one differently. This is what each requires of you.</p>${letCards(s)}
    <h2 class="pm-h">Every option, scored for you</h2><p class="pm-lead">Best fit first.</p>${stratCards(s, L, c)}
    ${L.some(x => STRAT[x.k].let || x.k === 'hybrid') && s.goal !== 'care' ? `<h2 class="pm-h">What you would keep</h2><p class="pm-lead">From the rent in to the money you keep, for each way of renting out.</p>${waterfall(s, L)}` : ''}
    ${(best.k === 'short' || (s.goal === 'income' && !(flat(s) && s.comm === 'no'))) ? `<h2 class="pm-h">Short-term rentals: your licence check</h2>${licence(s)}` : ''}
    <h2 class="pm-h">Your tax and what we run</h2><div class="pm-two">${taxCard(s)}${services(s, best)}</div></div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul style="list-style:none;margin:10px 0 12px;padding:0;display:grid;gap:6px">${['The right contract for each type of rental', best.k === 'short' ? 'Licence, guest registration and VAT returns' : 'Tenants checked, rent collected', 'Repairs answered within the legal deadlines', s.owner === 'res' ? 'Your rental income in your tax return' : 'Your Modelo 210 filed'].map(x => `<li style="background:#FFF7F0;border-left:4px solid var(--orange);padding:8px 10px;font-size:13.5px">${H.esc(x)}</li>`).join('')}</ul>`, highlight: 'Rented out, looked after, compliant', highlightSub: 'Property Management Made Simple: fixed quote agreed on your call.' };
  const steps = [
    { title: 'Book a Property Management Call', text: 'A specialist goes through your home, the right type of rental, the rules and the numbers, and what we would run for you.', url: c.callUrl, button: 'Book a Property Call', primary: true },
    { title: 'Read Property Management Made Simple', text: 'Long-term, seasonal and short-term rentals, tax and selling, in one guide.', url: c.guideUrl, button: 'Read the guide', guide: 'Property Management Made Simple' },
    { cross: 'insurance' }, { cross: 'tax' },
    { title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your rental plan sits in My Hub with your other results, and your statements once we start.' : 'My Hub is opening by invitation. Request early access to keep your rental plan there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub },
    { title: 'Build your whole Spain plan', text: 'Your property alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
  ];
  return {
    verdict: { label: 'BEST FIT: ' + st.n.toUpperCase(), title: `${st.n} is your best fit`, colour: tagc },
    summary: `${st.n}, ${best.v}% fit.`,
    figures: fig, keyDate: key, why, watch: W, topHtml,
    watchHtml: `<div class="pm-watch">${W.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`,
    extraCards: [{ title: 'MY SPAIN PLAN', html: planBanner(c) }],
    emailExtras: [{ title: 'YOUR RENTAL OPTIONS', items: L.map(x => x.tag[0] + ': ' + STRAT[x.k].n + ' (' + x.v + '%)' + (STRAT[x.k].let || x.k === 'hybrid' ? ', indicative net ' + eur(money(s, x.k).net) + ' a year' : '')) }],
    steps,
    sample: [['BEST FIT', st.n], ['FIT', best.v + '% match for your answers'], [m ? 'NET A YEAR' : 'COSTS A YEAR', m ? eur(m.net) : eur(holding(s, 'care').total)], ['STATUS', 'BEST FIT', 'o']],
    card: { figure: best.v + '%', after: '', sub: st.n.toLowerCase() },
    fine: 'Rules from RDL 29/2026, confirmed 12 November 2026 and checked against the BOE on ' + D.checked + '; they could change after the ' + D.election + ' election. Income figures are indicative: gross yields from Property Management Made Simple and fees from sandtons.com; your home, season and tenants decide the real numbers. A general summary, not legal or tax advice. Version ' + D.version + ', ' + D.asOf + '. ' + D.status + '.',
    fields: { owner: s.owner || '', type: s.type || '', region: s.region || '', goal: s.goal || '', use: s.use || '', community: s.comm || '', value: +s.value || '', involvement: s.inv || '', best: best.k, fit: best.v, net: m ? Math.round(m.net) : '', ranking: L.map(x => x.k + ':' + x.v).join(',') }
  };
}

T.define({
  id: 'pm', anchor: 'pm-check', name: 'Renting Out Your Property', label: 'RENTING OUT YOUR PROPERTY', resultLabel: 'YOUR RENTAL PLAN',
  category: 'Property Management', heroImg: 'PM-01-hero.jpg', guideCover: 'MSP-guide-pm.jpg', goLine: 'Here is every option, scored for your home.', heroPos: '60% 40%', resultPos: '60% 40%',
  heroTitle: 'Rent It Out, Use It or Leave It: Your Home in Spain, Managed.', startCta: 'Plan My Property', time: 'About 1 minute.',
  askResult: ['Do I need a licence to rent out my home?', 'Can Sandtons manage it for me?'],
  ticks: [['Short-term, seasonal or long-term', 'What each type of rental requires.'], ['Your best fit', 'Every option scored for your home.'], ['What you would keep', 'After fees, costs and tax.']],
  cardLine: 'Holiday, seasonal or long-term rentalting, or care while you are away: what fits, what it requires and what you keep.', cardCta: 'Plan My Property',
  defaultCall: 'https://scheduler.zoom.us/sandtons/property-management-made-simple',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Property-Management-Made-Simple-October-2026.pdf',
  data: D,
  fresh: () => ({ owner: null, type: null, region: null, goal: null, use: null, when: null, comm: null, value: null, inv: null, pk: 2 }),
  carry(s, m) { let n = 0; if (m.from === 'eu' && !s.owner) { s.owner = 'eu'; n++; } return n; },
  onPick(s, k) { if (k === 'type' && !flat(s)) s.comm = null; },
  onAct(act, s, root, b, CFG, render) { if (act !== 'pmpk') return false; s.pk = +b.dataset.v; const y = window.scrollY; render(); window.scrollTo(0, y); return true; },
  steps: [
    { id: 'owner', ask: ['How are non-residents taxed on rent?', 'Do I need to be resident to rent out my home?'], title: 'Where do you pay tax?', sub: 'It sets how your rental income is taxed.', body: (s, U) => wrapQ(s, icons(U, 'owner', OWNER)), ok: s => !!s.owner },
    { id: 'type', ask: ['Can I rent out an apartment to short-term guests?', 'Can I rent out an off-plan home?'], title: 'What kind of home?', sub: 'Apartments answer to a community. Off-plan homes are planned before the keys.', body: (s, U) => wrapQ(s, trail(s, 'type') + pics(U, 'type', TYPE)), ok: s => !!s.type },
    { id: 'region', ask: ['Where are tourist licences frozen?', 'Which areas earn the best yields?'], title: 'Where is it?', sub: 'Licences and yields vary a lot by region.', body: (s, U) => wrapQ(s, trail(s, 'region') + pics(U, 'region', REGION)), ok: s => !!s.region },
    { id: 'goal', ask: ['Holiday, seasonal or long-term: which earns most?', 'Can I use my home and rent it out too?'], title: 'What do you want from it?', sub: 'Income, your own weeks, peace of mind or a sale.', body: (s, U) => wrapQ(s, trail(s, 'goal') + icons(U, 'goal', GOAL)), ok: s => !!s.goal },
    { id: 'use', ask: ['How many weeks can I use it and still rent it out?', 'What is a seasonal rental?'], title: 'How many weeks a year will you use it?', sub: 'Your own weeks decide which rentals can fit around you.', skip: s => s.goal === 'sell', body: (s, U) => wrapQ(s, trail(s, 'use') + icons(U, 'use', USE)), ok: s => !!s.use },
    { id: 'when', ask: ['When is the best time to rent out my home?', 'Can I rent it out in the summer?'], title: 'When do you use it?', sub: 'Summer weeks earn the most from guests. Winter months suit seasonal tenants.', skip: s => s.goal === 'sell' || !s.use || s.use === 'none', body: (s, U) => wrapQ(s, icons(U, 'when', WHEN)), ok: s => !!s.when },
    { id: 'comm', ask: ['How does a community approve short-term rentals?', 'Can my community ban seasonal rentals?'], title: 'Does your community allow short-term rentals?', sub: 'New short-term rentals in shared buildings need 3/5 of owners to agree.', skip: s => !flat(s), body: (s, U) => wrapQ(s, icons(U, 'comm', COMM)), ok: s => !!s.comm },
    { id: 'value', ask: ['What yield can I expect?', 'What does management cost?'], title: 'Roughly what is it worth?', sub: 'We use it to show indicative income and costs.', body: (s, U) => wrapQ(s, U.money('value', 'Value of the home', '400,000', [250000, 400000, 600000, 1000000, 2000000])), ok: s => +s.value > 0 },
    { id: 'inv', ask: ['What does a manager do for a short-term rental?', 'Can I manage a long-term rental myself?'], title: 'How involved do you want to be?', sub: 'Short-term rentals need someone on hand every week.', body: (s, U) => wrapQ(s, icons(U, 'inv', INV)), ok: s => !!s.inv }
  ],
  analyse,
  examples: [
    { name: 'Dan and Lisa', who: 'From Amsterdam, a villa in Palma they use and rent out', img: 'MSP-05-persona-dan-lisa.jpg?v=84', st: { owner: 'eu', type: 'house', region: 'balearics', goal: 'hybrid', use: 'w8', when: 'summer', value: 1200000, inv: 'off' } },
    { name: 'Lars and Kari', who: 'From Bergen, winters in Altea, rent out the rest of the year', img: 'MSP-13-persona-lars-kari.jpg?v=84', st: { owner: 'eu', type: 'house', region: 'valencia', goal: 'hybrid', use: 'w12', when: 'winter', value: 850000, inv: 'some' } },
    { name: 'Gary and Siobhan', who: 'From Cork, a lock-up-and-leave apartment in Lanzarote', img: 'MSP-14-persona-gary-siobhan.jpg?v=84', st: { owner: 'eu', type: 'apartment', region: 'canaries', goal: 'care', use: 'w8', when: 'spread', comm: 'unsure', value: 280000, inv: 'off' } }
  ]
});
})();
