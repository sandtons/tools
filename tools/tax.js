/* Spanish Tax Planning Check (S1.3): a tax map for anyone moving to Spain, from any country.
   Residency, what Spain taxes and what your home country still taxes, a rough Spanish income tax with every region compared,
   wealth tax and reporting exposure, the filing calendar and the moves to plan before you arrive.
   The Beckham Law has its own check. Tax scales are the ones the approved Beckham tool uses. Follows Tax Made Simple (2026)
   and sandtons.com/services/tax/. Everything runs in the browser. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H;
const SRC = f => (T.src ? T.src(f) : 'img/' + f);
const BD = ((window.SANDTONS_TOOLS_CONFIG || {}).tools || {}).beckham ? window.SANDTONS_TOOLS_CONFIG.tools.beckham.data : null;
const D = { version: '2027.1', asOf: 'January 2027', status: '', hub: window.SANDTONS_HUB_URL,
  state: BD ? BD.state : [[0, 9.5], [12450, 12], [20200, 15], [35200, 18.5], [60000, 22.5], [300000, 24.5]],
  stateMin: BD ? BD.stateMin : 5550,
  savings: BD ? BD.savings : [[0, 19], [6000, 21], [50000, 23], [200000, 27], [300000, 30]],
  regions: BD ? BD.regions : null };
const SEL = '.st-tool[data-tool="tax"]';
const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
const has = (s, k, v) => (s[k] || []).includes(v);
const isEU = s => s.from === 'eu';

const FROM = [['us', 'United States', 'US citizens file every year, wherever they live', 'NIE-Q1-us.jpg'], ['uk', 'United Kingdom', 'Pensions, ISAs and leaving HMRC', 'NIE-Q1-uk.jpg'], ['eu', 'An EU or EEA country', 'Including Norway and Switzerland', 'NIE-Q1-eu.jpg'], ['other', 'Somewhere else', 'Canada, Australia, South Africa and more', 'NIE-Q1-other.jpg']];
const LIFE = [['full', 'Spain full time', 'More than 183 days a year', 'full'], ['part', 'Part of the year', 'Under 183 days in Spain', 'part'], ['family', 'My family lives in Spain', 'I work or travel elsewhere', 'family'], ['unsure', 'Not sure yet', 'Help me work it out', 'unsure']];
const INC = [['salary', 'A Spanish salary', 'From an employer in Spain', 'salary'], ['remote', 'Remote work', 'Salary or clients abroad', 'remote'], ['self', 'Self-employed', 'Freelance or my own company', 'self'], ['state', 'A state pension', 'Social Security and the like', 'state'], ['private', 'Private pensions', '401(k), IRA, SIPP, workplace', 'private'], ['gov', 'A government pension', 'Civil service, military, police', 'gov'], ['invest', 'Investments', 'Dividends, interest, funds', 'invest'], ['rent', 'Rental income', 'From a home anywhere', 'rentinc'], ['crypto', 'Crypto', 'Held or traded', 'crypto']];
const WEALTH = [['w50', 'Under €50,000', 'Abroad, in each category', 'w1'], ['w700', '€50,000 to €700,000', 'Savings, investments, property', 'w2'], ['w3m', '€700,000 to €3 million', 'Worldwide, net', 'w3'], ['wmax', 'Over €3 million', 'Worldwide, net', 'w4']];
const PROP = [['homeKeep', 'Keep my home abroad', 'Empty or for visits', 'homeKeep'], ['homeRent', 'Rent out my home abroad', 'Rental income', 'homeRent'], ['homeSell', 'Sell my home abroad', 'Before or after the move', 'homeSell'], ['esLive', 'Buy a home in Spain', 'To live in', 'esLive'], ['esRent', 'Spanish property to rent out', 'Or a second home', 'esRent'], ['none', 'None of these', 'No property plans', 'none']];
const WHEN = [['next', 'Moving next year', 'Time to plan', 'cal'], ['this', 'Moving this year', 'Or just arrived', 'plane'], ['here', 'Already living in Spain', 'Resident now', 'here'], ['unsure', 'Not decided', 'Exploring', 'unsure']];
const REGION = [['andalucia', 'Andalucía', 'Málaga, Marbella, Seville', 'MSP-L-coastal.jpg'], ['madrid', 'Madrid', 'City and region', 'MSP-L-city.jpg'], ['cataluna', 'Catalonia', 'Barcelona, Costa Brava', 'MSP-H-city-suburbs.jpg'], ['valencia', 'Valencia region', 'Valencia, Alicante, Costa Blanca', 'MSP-H-beachside.jpg'], ['baleares', 'Balearic Islands', 'Mallorca, Ibiza, Menorca', 'MSP-L-island.jpg'], ['canarias', 'Canary Islands', 'Tenerife, Gran Canaria', 'MSP-H-islands.jpg'], ['murcia', 'Murcia', 'Costa Cálida', 'MSP-H-golf-homes.jpg'], ['other', 'Another region, or not sure', 'We compare them all', 'MSP-L-interior.jpg']];
const PPL = [['one', 'Just me', 'One person’s income', 'one'], ['two', 'Me and a partner', 'Shared between two of us', 'expert']];
const RNAME = Object.fromEntries(REGION.map(r => [r[0], r[1]]));

/* ---------- residency ---------- */
function residency(s) {
  if (s.life === 'full' || s.life === 'family') return ['res', 'SPANISH TAX RESIDENT', s.life === 'family' ? 'Your family living in Spain makes you presumed resident, even if you work elsewhere.' : 'More than 183 days in Spain makes you resident for the whole calendar year.', '#E8701A'];
  if (s.life === 'part') return ['non', 'LIKELY NON-RESIDENT', 'Under 183 days, with your work and family elsewhere: Spain taxes only your Spanish income.', '#2E7D4F'];
  return ['unsure', 'RESIDENCY TO CHECK', 'Any one of three tests makes you resident: more than 183 days, your main business or economic interests here, or your spouse and dependent children living here.', '#B7791F'];
}

/* ---------- a rough Spanish income tax: state plus regional scale, personal allowance, savings scale ---------- */
const scale = (base, sc) => { let t = 0; for (let i = 0; i < sc.length; i++) { const lo = sc[i][0], hi = i + 1 < sc.length ? sc[i + 1][0] : Infinity; if (base > lo) t += (Math.min(base, hi) - lo) * sc[i][1] / 100; } return t; };
function regionScale(r) { return (D.regions && (D.regions[r] || D.regions.other)) || { min: 5550, scale: [[0, 9.5], [12450, 12], [20200, 15], [35200, 18.5], [60000, 22.5]] }; }
function incomeTax(s, r) {
  const n = s.ppl === 'two' ? 2 : 1, g = (+s.gen || 0) / n, sv = (+s.sav || 0) / n, R = regionScale(r);
  const gen = Math.max(0, scale(g, D.state) - scale(Math.min(g, D.stateMin), D.state)) + Math.max(0, scale(g, R.scale) - scale(Math.min(g, R.min), R.scale));
  const sav = sv > 0 ? scale(sv, D.savings) : 0;
  const tot = (gen + sav) * n, inc = (g + sv) * n;
  return { gen: gen * n, sav: sav * n, tot, eff: inc ? tot / inc * 100 : 0, n };
}
function nonResTax(s) { const g = +s.gen || 0; return g * (isEU(s) ? 0.19 : 0.24); }

/* ---------- the tax map: each kind of income, Spain against home ---------- */
function rows(s) {
  const res = residency(s)[0] !== 'non', out = [], add = (id, n, es, home, watch, form) => out.push({ id, n, es, home, watch, form });
  const us = s.from === 'us', uk = s.from === 'uk';
  if (has(s, 'inc', 'salary')) add('salary', 'Spanish salary', ['yes', 'Taxed in Spain, through your payslip'], us ? ['also', 'Reported in the US: the exclusion or a foreign tax credit stops double tax'] : ['no', 'Not usually taxed at home once you have left'], 'The Beckham Law could mean a flat 24%.', 'Modelo 100');
  if (has(s, 'inc', 'remote')) add('remote', 'Remote work', [res ? 'yes' : 'no', res ? 'Taxed in Spain on your worldwide income' : 'Not taxed in Spain while you are non-resident'], us ? ['also', 'Reported in the US every year'] : ['dep', 'Your home country may tax it too until you formally leave'], 'Where the work is done, and who employs you, decides social security.', 'Modelo 100');
  if (has(s, 'inc', 'self')) add('self', 'Self-employed income', [res ? 'yes' : 'dep', res ? 'Taxed in Spain, with social security as autónomo' : 'Taxed in Spain only on Spanish work'], us ? ['also', 'Reported in the US, with self-employment tax to check'] : ['dep', 'Depends on where your company is based'], 'A company abroad can be taxed as if it were Spanish.', 'Modelo 100, 130, 303');
  if (has(s, 'inc', 'state')) add('state', 'State pension', us ? ['no', 'US Social Security is usually taxed only in the US under the treaty'] : [res ? 'yes' : 'no', res ? 'Taxed in Spain as income' : 'Not taxed in Spain'], us ? ['yes', 'Taxed in the US'] : ['dep', 'Usually paid gross to Spanish residents, once the paperwork is done'], uk ? 'Tell HMRC you have left so the pension is paid without UK tax.' : us ? 'It can still count when Spain sets the rate on your other income: a specialist checks.' : 'Check how your country treats pensions paid abroad.', 'Modelo 100');
  if (has(s, 'inc', 'private')) add('private', 'Private pensions', [res ? 'yes' : 'no', res ? 'Taxed in Spain; lump sums can be taxed in full' : 'Not taxed in Spain'], us ? ['also', 'Reported in the US; IRAs and 401(k)s are not tax-free in Spain'] : ['dep', 'Depends on the treaty and the type of plan'], 'Take advice before drawing a lump sum once resident.', 'Modelo 100');
  if (has(s, 'inc', 'gov')) add('gov', 'Government pension', ['no', 'Usually taxed only in the country that pays it, under most treaties'], ['yes', 'Taxed at home'], 'It still counts towards your Spanish tax rate on other income.', 'Modelo 100');
  if (has(s, 'inc', 'invest')) add('invest', 'Investments', [res ? 'yes' : 'no', res ? 'Taxed in Spain at 19% to 30%' : 'Not taxed in Spain'], us ? ['also', 'Reported in the US; foreign funds can be penalised'] : uk ? ['no', 'Not taxed in the UK once you have left'] : ['dep', 'Withholding at source can be credited'], us ? 'US funds and Spanish rules clash: get this reviewed before you move.' : uk ? 'ISAs lose their protection in Spain: gains and income inside them are taxed here.' : 'Wrappers that are sheltered at home are usually taxable in Spain.', 'Modelo 100, 720');
  if (has(s, 'inc', 'rent') || has(s, 'prop', 'homeRent')) add('rentAbroad', 'Rent from a home abroad', [res ? 'yes' : 'no', res ? 'Declared in Spain, with the home-country tax credited' : 'Not taxed in Spain'], ['yes', 'Taxed where the home is'], 'Both countries see it: the treaty decides who goes first.', 'Modelo 100, 720');
  if (has(s, 'prop', 'esRent')) add('rentSpain', 'Rent from Spanish property', ['yes', res ? 'Taxed with your income, after expenses' : (isEU(s) ? '19% of net rent' : '24% of gross rent') + ', on Modelo 210'], us ? ['also', 'Reported in the US'] : ['dep', 'May be reported at home'], 'Holiday rentals of 30 nights or fewer carry 10% VAT from 1 December 2026.', res ? 'Modelo 100, 303' : 'Modelo 210, 303');
  if (has(s, 'prop', 'esRent') || (has(s, 'prop', 'homeKeep') && res)) add('imputed', 'A second home not rented out', ['yes', 'Imputed income: 1.1% of the cadastral value in 2026, on a sliding scale from 1.1% to 3% from 2027'], ['no', 'Not usually taxed at home'], 'Applies to second homes in Spain, and to non-residents’ Spanish homes.', res ? 'Modelo 100' : 'Modelo 210');
  if (has(s, 'prop', 'homeSell')) add('sale', 'Selling your home abroad', [res ? 'yes' : 'no', res ? 'Taxed in Spain at 19% to 30%: home-country exemptions do not apply' : 'Not taxed in Spain if you sell before you become resident'], us ? ['dep', 'The US main-home exclusion may still apply'] : ['dep', 'Your home-country exemption usually applies until you leave'], 'Selling before you become resident can save the whole Spanish tax.', 'Modelo 100');
  if (has(s, 'inc', 'crypto')) add('crypto', 'Crypto', [res ? 'yes' : 'no', res ? 'Gains taxed at 19% to 30%' : 'Not taxed in Spain'], us ? ['also', 'Reported in the US'] : ['dep', 'May still be taxed at home'], res ? 'Crypto held abroad over €50,000 is declared on Modelo 721.' : 'Keep records of what you paid.', 'Modelo 100, 721');
  return out;
}
/* ---------- the filing calendar ---------- */
function calendar(s) {
  const res = residency(s)[0] !== 'non', w = s.wealth, us = s.from === 'us', L = [];
  if (res && w !== 'w50') L.push([0, 2, 'Modelo 720', 'Foreign assets over €50,000 in a category', '#B3261E']);
  if (res && has(s, 'inc', 'crypto')) L.push([0, 2, 'Modelo 721', 'Crypto abroad over €50,000', '#B3261E']);
  if (res) L.push([3, 5, 'Modelo 100', 'Your Spanish income tax return', '#E8701A']);
  if (res && (w === 'w3m' || w === 'wmax')) L.push([3, 5, 'Modelo 714', 'Wealth tax, where it applies', '#7A5A9E']);
  if (us) L.push([3, 3, 'Form 1040 and FBAR', '15 April, with extensions for Americans abroad', '#441106']);
  if (!res || has(s, 'prop', 'esRent') || has(s, 'prop', 'homeKeep')) L.push([3, 11, 'Modelo 210', 'Rent each April; imputed income from April to December', '#2E7D4F']);
  if (has(s, 'prop', 'esRent')) L.push([0, 11, 'Modelo 303', 'Quarterly VAT on holiday rentals of 30 nights or fewer', '#5B8DB8']);
  return L;
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ---------- art ---------- */
const G = (d, bg) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${bg || '#FBF1EA'}"/>${d}</svg>`;
const ART = {
  full: G('<circle cx="24" cy="24" r="12" fill="#E8701A"/><text x="24" y="28" font-size="10" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">183+</text>'),
  part: G('<circle cx="24" cy="24" r="12" fill="none" stroke="#2E7D4F" stroke-width="4" stroke-dasharray="38 80"/><text x="24" y="28" font-size="9" font-family="Arial" font-weight="800" fill="#2E7D4F" text-anchor="middle">&lt;183</text>'),
  family: G('<circle cx="14" cy="15" r="5" fill="#E8701A"/><path d="M5 34c0-6 4-10 9-10s9 4 9 10" fill="#E8701A"/><circle cx="34" cy="15" r="5" fill="#441106"/><path d="M25 34c0-6 4-10 9-10s9 4 9 10" fill="#441106"/><circle cx="24" cy="27" r="3.8" fill="#2E7D4F"/><path d="M17 42c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/>'),
  unsure: G('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><text x="24" y="29" font-size="14" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">?</text>'),
  salary: G('<rect x="10" y="16" width="28" height="18" fill="#2E7D4F"/><circle cx="24" cy="25" r="5" fill="#fff"/><text x="24" y="28" font-size="7" font-family="Arial" font-weight="800" fill="#2E7D4F" text-anchor="middle">€</text>'),
  remote: G('<rect x="11" y="14" width="26" height="16" fill="#441106"/><rect x="13" y="16" width="22" height="12" fill="#5B8DB8"/><rect x="8" y="31" width="32" height="3" fill="#E8701A"/>'),
  self: G('<rect x="10" y="20" width="28" height="16" fill="#E8701A"/><path d="M8 21l4-8h24l4 8z" fill="#441106"/><rect x="21" y="27" width="6" height="9" fill="#441106"/>'),
  state: G('<path d="M24 10l14 7H10z" fill="#441106"/><rect x="12" y="19" width="4" height="13" fill="#E8701A"/><rect x="22" y="19" width="4" height="13" fill="#E8701A"/><rect x="32" y="19" width="4" height="13" fill="#E8701A"/><rect x="9" y="33" width="30" height="4" fill="#441106"/>'),
  private: G('<path d="M12 22c0-7 5-11 12-11s12 4 12 11v4H12z" fill="#E8701A"/><rect x="11" y="25" width="26" height="12" fill="#441106"/><circle cx="24" cy="31" r="3" fill="#FFD27A"/>'),
  gov: G('<path d="M24 9l12 5v8c0 8-5 13-12 16-7-3-12-8-12-16v-8z" fill="#5B8DB8"/><path d="M24 15l2 5h5l-4 3 1.5 5-4.5-3-4.5 3 1.5-5-4-3h5z" fill="#fff"/>'),
  invest: G('<rect x="10" y="26" width="6" height="10" fill="#E8701A"/><rect x="19" y="20" width="6" height="16" fill="#E8701A"/><rect x="28" y="13" width="6" height="23" fill="#2E7D4F"/><path d="M10 22l9-6 8 4 9-9" stroke="#441106" stroke-width="2.4" fill="none"/>'),
  rentinc: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><text x="24" y="34" font-size="9" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">€</text>'),
  crypto: G('<circle cx="24" cy="24" r="12" fill="#B7791F"/><text x="24" y="29" font-size="14" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">₿</text>'),
  w1: G('<rect x="16" y="26" width="16" height="8" fill="#2E7D4F"/>'),
  w2: G('<rect x="16" y="26" width="16" height="8" fill="#E8701A"/><rect x="16" y="17" width="16" height="8" fill="#E8701A"/>'),
  w3: G('<rect x="16" y="28" width="16" height="7" fill="#B3261E"/><rect x="16" y="20" width="16" height="7" fill="#B3261E"/><rect x="16" y="12" width="16" height="7" fill="#B3261E"/>'),
  w4: G('<path d="M14 18h20l5 6-15 15-15-15z" fill="#7A5A9E"/><path d="M14 18l4 6h12l4-6M9 24h30M18 24l6 15 6-15" stroke="#fff" stroke-width="1.4" fill="none"/>'),
  homeKeep: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#5B8DB8"/><circle cx="24" cy="30" r="3" fill="#fff"/>'),
  homeRent: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><circle cx="24" cy="29" r="3" fill="#FFD27A"/><rect x="23" y="30" width="2" height="6" fill="#FFD27A"/>'),
  homeSell: G('<rect x="22" y="12" width="3" height="26" fill="#441106"/><rect x="25" y="14" width="15" height="10" fill="#E8701A"/><text x="32.5" y="21.5" font-size="6" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">SOLD</text><path d="M10 38h28" stroke="#441106" stroke-width="2.5"/>'),
  esLive: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><path d="M24 34s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3.5-5 6.5-5 6.5z" fill="#fff"/>'),
  esRent: G('<rect x="12" y="13" width="24" height="24" fill="#441106"/><g fill="#FFD27A"><rect x="16" y="17" width="5" height="4"/><rect x="27" y="17" width="5" height="4"/><rect x="16" y="24" width="5" height="4"/><rect x="27" y="24" width="5" height="4"/></g><rect x="21" y="30" width="6" height="7" fill="#E8701A"/>'),
  one: G('<circle cx="24" cy="18" r="6" fill="#E8701A"/><path d="M13 38c0-7 5-12 11-12s11 5 11 12" fill="#E8701A"/>'),
  none: G('<path d="M14 25l7 7 13-15" stroke="#2E7D4F" stroke-width="4.5" fill="none"/>'),
  cal: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><text x="24" y="33" font-size="8" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">1 JAN</text>'),
  plane: G('<path d="M9 28l30-12-8 20-6-7-6 5 1-7z" fill="#E8701A"/><path d="M25 29l14-13-17 11z" fill="#441106"/>'),
  here: G('<path d="M24 10c-6 0-10.5 4.5-10.5 10.5C13.5 28 24 38 24 38s10.5-10 10.5-17.5C34.5 14.5 30 10 24 10z" fill="#E8701A"/><circle cx="24" cy="20.5" r="4.2" fill="#fff"/>'),
  expert: G('<circle cx="17" cy="18" r="5.5" fill="#E8701A"/><path d="M7 37c0-6 4-11 10-11s10 5 10 11" fill="#E8701A"/><circle cx="32" cy="18" r="5.5" fill="#441106"/><path d="M22 37c0-6 4-11 10-11s10 5 10 11" fill="#441106"/><path d="M21 30h6" stroke="#fff" stroke-width="2"/>')
};
const ST = { yes: ['TAXED', '#B3261E'], also: ['ALSO REPORTED', '#B7791F'], dep: ['IT DEPENDS', '#5B8DB8'], no: ['NOT TAXED', '#2E7D4F'] };
const HOMEN = { us: 'the US', uk: 'the UK', eu: 'your EU country', other: 'your home country' };

/* ---------- results pieces ---------- */
function mapHtml(s) {
  const R = rows(s);
  if (!R.length) return '<p class="tx-nt">Tell us your income sources to see your map.</p>';
  return `<div class="tx-map"><div class="hd"><span>YOUR INCOME</span><span>IN SPAIN</span><span>IN ${H.esc(HOMEN[s.from] || 'your home country').toUpperCase()}</span><span>WHAT TO WATCH</span></div>
    ${R.map(r => `<div class="rw"><div class="n"><i>${ART[r.id === 'rentAbroad' || r.id === 'rentSpain' ? 'rentinc' : r.id === 'imputed' ? 'homeKeep' : r.id === 'sale' ? 'homeSell' : r.id] || ''}</i><b>${H.esc(r.n)}</b><small>${H.esc(r.form)}</small></div>
      <div class="c" style="--c:${ST[r.es[0]][1]}"><u>${ST[r.es[0]][0]}</u><p>${H.esc(r.es[1])}</p></div>
      <div class="c" style="--c:${ST[r.home[0]][1]}"><u>${ST[r.home[0]][0]}</u><p>${H.esc(r.home[1])}</p></div>
      <div class="w"><p>${H.esc(r.watch)}</p></div></div>`).join('')}</div>`;
}
function regionsHtml(s) {
  const L = REGION.filter(r => r[0] !== 'other').map(r => ({ k: r[0], n: r[1], t: incomeTax(s, r[0]) })).sort((a, b) => a.t.tot - b.t.tot), mx = Math.max(...L.map(x => x.t.tot), 1);
  return `<div class="tx-reg">${L.map(x => `<div class="${x.k === s.region ? 'on' : ''}"><b>${H.esc(x.n)}</b><div class="br"><i style="width:${(x.t.tot / mx * 100).toFixed(1)}%"></i></div><span>${eur(x.t.tot)} <em>${x.t.eff.toFixed(1)}%</em></span></div>`).join('')}</div>
    <p class="tx-nt">A rough guide on ${eur(+s.gen || 0)} of work and pension income${+s.sav ? ' and ' + eur(+s.sav) + ' of investment income' : ''}: state and regional scales, the personal allowance and the savings scale. Before social security, deductions, family allowances and treaty credits, which our specialists add.</p>`;
}
function wealthHtml(s) {
  const w = s.wealth, res = residency(s)[0] !== 'non';
  const L = [
    ['Modelo 720', w === 'w50' ? 'ok' : res ? 'act' : 'no', 'Foreign assets over €50,000 in any of three categories (bank accounts; shares, funds and insurance; property) are declared between 1 January and 31 March. Late filing is still penalised.'],
    ['Wealth tax', (w === 'w3m' || w === 'wmax') && res ? (s.region === 'andalucia' || s.region === 'madrid' ? 'relief' : 'act') : 'ok', 'Net wealth over €700,000, with €300,000 of your main home exempt, at rates up to 3.5%. Andalucía and Madrid give 100% relief; Catalonia and Valencia apply it with smaller reliefs.'],
    ['Solidarity tax', w === 'wmax' && res ? 'act' : 'ok', 'A national tax on large fortunes that can apply in every region, including Andalucía and Madrid.'],
    ['Inheritance and gifts', 'info', 'Andalucía and Madrid give 99% relief between close family, subject to conditions. Catalonia and Valencia charge more.']
  ];
  const lab = { ok: ['NOT LIKELY', '#2E7D4F'], act: ['APPLIES TO YOU', '#B3261E'], relief: ['RELIEF IN YOUR REGION', '#E8701A'], no: ['NOT WHILE NON-RESIDENT', '#2E7D4F'], info: ['PLAN AHEAD', '#5B8DB8'] };
  return `<div class="tx-wl">${L.map(x => `<div style="--c:${lab[x[1]][1]}"><u>${lab[x[1]][0]}</u><b>${x[0]}</b><p>${H.esc(x[2])}</p></div>`).join('')}</div>`;
}
function calHtml(s) {
  const L = calendar(s);
  return `<div class="tx-cal"><div class="hd"><span></span>${MON.map(m => `<span>${m}</span>`).join('')}</div>${L.map(x => `<div class="rw"><b>${H.esc(x[2])}<small>${H.esc(x[3])}</small></b>${MON.map((m, i) => `<span class="${i >= x[0] && i <= x[1] ? 'on' : ''}" style="--c:${x[4]}"></span>`).join('')}</div>`).join('')}</div>`;
}
function levers(s) {
  const res = residency(s)[0] !== 'non', L = [];
  if (s.when !== 'here') L.push(['Your arrival date', 'Spain has no split year: more than 183 days and you are resident for the whole calendar year. The month you land can move a whole year of tax.']);
  if (has(s, 'prop', 'homeSell')) L.push(['Sell before you move?', 'Once resident, Spain taxes the gain at 19% to 30%, and your home-country exemption does not apply.']);
  if (has(s, 'inc', 'invest') || has(s, 'inc', 'crypto')) L.push(['Your investments', 'Tax-free wrappers at home are usually taxable in Spain. Realise gains, or restructure, before you become resident.']);
  if (has(s, 'inc', 'private')) L.push(['Your pension lump sums', 'Take them before you are resident, or plan how and when to draw them.']);
  if (has(s, 'inc', 'salary') || has(s, 'inc', 'remote')) L.push(['The Beckham Law', 'Moving to work for a Spanish employer, or as a remote employee? A flat 24% may apply for six years. Apply within six months.']);
  L.push(['Your region', 'Income tax, wealth tax and inheritance tax all change with the region you choose.']);
  if (res) L.push(['Keep proof of days', 'Flights, bills and leases: the evidence of where you were, for both countries.']);
  return `<div class="tx-lev">${L.map((x, i) => `<div><span>${i + 1}</span><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div>`).join('')}</div>`;
}
function expert(s) {
  const pair = { us: 'US and Spanish tax', uk: 'UK and Spanish tax', eu: 'EU and Spanish tax', other: 'Your country’s tax and Spain’s' }[s.from] || 'Your country’s tax and Spain’s';
  return `<div class="tx-exp"><i>${ART.expert}</i><div><span class="k">SPECIALISTS ON BOTH SIDES</span><b>${H.esc(pair)}, in one conversation.</b><p>Our cross-border tax specialists know your home country’s rules and Spain’s, and the treaty between them. They plan your arrival, your income and your assets before you move, then file in both countries so nothing is taxed twice.</p></div></div>`;
}
function planBanner(c) {
  return `<div class="tx-plan"><img src="${SRC('MSP-guide-plan.jpg')}" alt=""><div><span class="k">TAX IS ONE CHAPTER</span><h3>Put it in your whole Spain plan.</h3><p>Your tax alongside your visa, places, homes and costs, in one plan. About 3 minutes.</p><a class="btn msp-open" href="${H.esc(c.planUrl)}">Build My Spain Plan</a></div></div>`;
}

/* ---------- live preview ---------- */
function preview(s) {
  const keys = ['from', 'life', 'inc', 'gen', 'wealth', 'prop', 'region', 'when'];
  const done = keys.filter(k => Array.isArray(s[k]) ? s[k].length : !!s[k]).length, pct = Math.round(done / keys.length * 100), C = 2 * Math.PI * 40;
  const ring = `<svg viewBox="0 0 100 100" style="width:62px;height:62px"><circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="50" cy="50" r="40" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#fff">${pct}%</text></svg>`;
  const r = residency(s), R = rows(s);
  return `<aside class="tx-prev"><div class="pv-h"><span class="k">YOUR TAX MAP IS TAKING SHAPE</span>${ring}</div>
    ${s.life ? `<span class="pv-v" style="background:${r[3]}">${r[1]}</span>` : '<span class="pv-v">RESIDENCY: ANSWER TO SEE</span>'}
    <div class="pv-g">${R.length ? R.map(x => `<div><b>${H.esc(x.n)}</b><span><em style="background:${ST[x.es[0]][1]}">ES</em><em style="background:${ST[x.home[0]][1]}">HOME</em></span></div>`).join('') : '<p class="pv-f">Your income sources appear here, each marked for Spain and for home.</p>'}</div>
    <p class="pv-f">Red: taxed. Amber: also reported. Blue: it depends. Green: not taxed.</p></aside>`;
}
/* the four big questions, under the answers on every step */
function glance(s) {
  const r = residency(s), w = s.wealth, R = rows(s);
  const box = [['Am I resident?', s.life ? r[1] : 'The 183-day, interests and family tests', s.life ? r[3] : '#9A8579'],
    ['What does Spain tax?', R.length ? R.filter(x => x.es[0] === 'yes').length + ' of your ' + R.length + ' income types' : 'Each income, mapped', R.length ? '#B3261E' : '#9A8579'],
    ['What does home still tax?', s.from === 'us' ? 'The US taxes citizens wherever they live' : s.from ? 'Until you formally leave, and some pensions after' : 'Your home country’s rules', s.from ? '#B7791F' : '#9A8579'],
    ['What must I report?', w ? (w === 'w50' ? 'Little beyond your return' : 'Modelo 720' + (w === 'w3m' || w === 'wmax' ? ' and wealth tax' : '')) : 'Foreign assets, wealth, crypto', w ? '#7A5A9E' : '#9A8579']];
  return `<div class="tx-gl-h"><b>Four questions every newcomer faces</b><span>Our specialists answer them for your country and Spain. Your answers fill them in.</span></div>
    <div class="tx-gl">${box.map(x => `<div style="--c:${x[2]}"><b>${x[0]}</b><span>${H.esc(x[1])}</span></div>`).join('')}</div>`;
}
const wrapQ = (s, html) => `<div class="tx-q2"><div class="mn">${html}${glance(s)}</div>${preview(s)}</div>`;
function icons(U, key, list) { return `<div class="opts tx-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'tx-ic', `<em class="g">${ART[o[3] || o[0]] || ''}</em>`)).join('')}</div>`; }
function pics(U, key, list) { return `<div class="opts tx-pics">${list.map(o => U.opt(key, o[0], o[1], o[2], 'photo pic', `<i class="ph" style="background-image:url(${SRC(o[3])})"></i>`)).join('')}</div>`; }
function multi(s, key, list) { const arr = s[key] || []; return `<div class="opts tx-icons ${list.length % 3 === 0 ? 'three' : ''}">${list.map(o => `<button type="button" class="opt tx-ic" data-m="${key}" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${ART[o[3] || o[0]]}</em><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>`; }

const CSS = `
§ .tx-q2{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}
@media (max-width:900px){§ .tx-q2{grid-template-columns:minmax(0,1fr)}}
§ .tx-prev{background:var(--brown);color:#fff;padding:14px;position:sticky;top:12px}
@media (max-width:900px){§ .tx-prev{position:static}}
§ .tx-prev .pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
§ .tx-prev .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);max-width:150px}
§ .tx-prev .pv-v{display:inline-block;margin:8px 0 10px;background:rgba(255,255,255,.12);font-size:11px;font-weight:800;letter-spacing:.08em;padding:5px 9px}
§ .tx-prev .pv-g{display:grid;gap:5px}
§ .tx-prev .pv-g>div{display:flex;justify-content:space-between;align-items:center;gap:6px;background:rgba(255,255,255,.08);padding:6px 8px}
§ .tx-prev .pv-g b{font-size:12px}§ .tx-prev .pv-g span{display:flex;gap:3px}
§ .tx-prev .pv-g em{font-style:normal;font-size:9.5px;font-weight:800;padding:2px 5px}
§ .tx-prev .pv-f{margin:10px 0 0;font-size:12px;color:#F3DDCF;line-height:1.45}
§ .tx-pics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
§ .tx-pics .opt.pic{min-height:150px}
§ .tx-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
§ .tx-pics .opt.pic b,§ .tx-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
§ .tx-icons{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
§ .tx-icons.three{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:600px){§ .tx-icons.three{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .opt.tx-ic{align-items:center;text-align:center;padding:18px 10px 14px;gap:6px;transition:transform .15s,box-shadow .15s}
§ .opt.tx-ic .g{display:block;width:56px;height:56px;margin-bottom:4px}§ .opt.tx-ic .g svg{width:100%;height:100%}
§ .opt.tx-ic:hover,§ .opt.pic:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
§ .opt.tx-ic[aria-pressed="true"]{border:2px solid var(--orange);padding:17px 9px 13px;background:#FFF7F0}
§ .tx-gl-h{margin:22px 0 8px;padding-top:14px;border-top:1px solid var(--rule)}
§ .tx-gl-h b{display:block;font-size:17px;font-family:var(--display);color:var(--brown)}§ .tx-gl-h span{font-size:12.5px;color:var(--grey)}
§ .tx-gl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
@media (max-width:700px){§ .tx-gl{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
§ .tx-gl>div{background:#fff;border:1px solid var(--rule);border-top:5px solid var(--c);padding:10px 12px}
§ .tx-gl b{display:block;font-size:14px;font-family:var(--display);color:var(--brown)}§ .tx-gl span{display:block;font-size:12px;color:var(--c);font-weight:700;margin-top:3px}
§ .tx-top{margin:0 0 18px}
§ .tx-hero{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:22px;align-items:center;background:linear-gradient(120deg,var(--brown) 0%,#6A2A12 65%,var(--c) 160%);color:#fff;padding:22px 26px}
§ .tx-hero .vb{display:inline-block;color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 10px;margin-bottom:8px;background:var(--c)}
§ .tx-hero h2{margin:0 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .tx-hero p{margin:0;color:#F3DDCF;font-size:14px}
§ .tx-hero .card{background:#fff;color:var(--brown);padding:14px 16px;border-bottom:6px solid var(--c);box-shadow:0 12px 28px rgba(0,0,0,.3);transform:rotate(2deg)}
§ .tx-hero .card span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .tx-hero .card b{display:block;font-size:34px;font-family:var(--display);color:var(--c);line-height:1.1}
§ .tx-hero .card em{font-style:normal;font-size:12.5px}
@media (max-width:700px){§ .tx-hero{grid-template-columns:minmax(0,1fr);padding:18px}§ .tx-hero .card{transform:none}}
§ .tx-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 0}
§ .tx-stats div{background:#fff;border:1px solid var(--rule);border-top:4px solid var(--orange);padding:12px 14px}
§ .tx-stats div:last-child{background:var(--orange);border-color:var(--orange)}
§ .tx-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .tx-stats b{display:block;font-size:22px;color:var(--brown);font-family:var(--display);margin:2px 0}
§ .tx-stats em{font-style:normal;font-size:12px;color:var(--grey)}
§ .tx-stats div:last-child span,§ .tx-stats div:last-child b,§ .tx-stats div:last-child em{color:#fff}
@media (max-width:700px){§ .tx-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .tx-h{margin:26px 0 4px;font-size:24px;color:var(--brown);font-family:var(--display)}
§ .tx-lead{margin:0 0 12px;font-size:13.5px;color:var(--grey)}
§ .tx-nt{margin:8px 0 0;font-size:12.5px;color:var(--grey)}
§ .tx-map{background:#fff;border:1px solid var(--rule)}
§ .tx-map .hd,§ .tx-map .rw{display:grid;grid-template-columns:200px minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:10px;padding:10px 14px}
§ .tx-map .hd{background:var(--brown);color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.12em}
§ .tx-map .rw{border-top:1px solid var(--rule);align-items:start}
§ .tx-map .n{display:grid;grid-template-columns:40px 1fr;column-gap:8px;align-items:center}
§ .tx-map .n i{grid-row:span 2;width:40px;height:40px;display:block}§ .tx-map .n i svg{width:100%;height:100%}
§ .tx-map .n b{font-size:14px;color:var(--brown)}§ .tx-map .n small{font-size:11px;color:var(--grey)}
§ .tx-map .c{border-left:4px solid var(--c);padding-left:8px}
§ .tx-map .c u{text-decoration:none;display:inline-block;background:var(--c);color:#fff;font-size:9.5px;font-weight:800;letter-spacing:.06em;padding:2px 6px}
§ .tx-map .c p,§ .tx-map .w p{margin:4px 0 0;font-size:12.5px;color:var(--ink);line-height:1.4}
§ .tx-map .w p{margin:0;background:#FFF8EC;padding:6px 8px}
@media (max-width:800px){§ .tx-map .hd{display:none}§ .tx-map .rw{grid-template-columns:minmax(0,1fr)}§ .tx-map .c::before{content:attr(data-l)}}
§ .tx-reg{display:grid;gap:6px;background:#fff;border:1px solid var(--rule);padding:12px 14px}
§ .tx-reg>div{display:grid;grid-template-columns:170px minmax(0,1fr) 140px;gap:10px;align-items:center}
§ .tx-reg>div.on b{color:var(--orange)}§ .tx-reg>div.on .br i{background:var(--orange)}
§ .tx-reg b{font-size:13.5px;color:var(--brown)}
§ .tx-reg .br{height:16px;background:#F3EBE5}§ .tx-reg .br i{display:block;height:100%;background:#9A8579}
§ .tx-reg span{font-size:13.5px;font-weight:800;color:var(--brown);text-align:right}§ .tx-reg em{font-style:normal;color:var(--grey);font-weight:700;font-size:12px}
@media (max-width:600px){§ .tx-reg>div{grid-template-columns:110px minmax(0,1fr) 92px}§ .tx-reg b,§ .tx-reg span{font-size:12px}}
§ .tx-wl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
@media (max-width:900px){§ .tx-wl{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
§ .tx-wl>div{background:#fff;border:1px solid var(--rule);border-top:6px solid var(--c);padding:12px 14px}
§ .tx-wl u{text-decoration:none;display:inline-block;background:var(--c);color:#fff;font-size:9.5px;font-weight:800;letter-spacing:.06em;padding:2px 6px}
§ .tx-wl b{display:block;font-size:17px;font-family:var(--display);color:var(--brown);margin:6px 0 2px}§ .tx-wl p{margin:0;font-size:12.5px;color:var(--ink)}
§ .tx-cal{background:#fff;border:1px solid var(--rule);padding:12px 14px;overflow-x:auto}
§ .tx-cal .hd,§ .tx-cal .rw{display:grid;grid-template-columns:220px repeat(12,minmax(26px,1fr));gap:3px;min-width:560px;align-items:center}
§ .tx-cal .hd span{font-size:10.5px;font-weight:800;color:var(--grey);text-align:center}
§ .tx-cal .rw{padding:5px 0;border-top:1px dashed var(--rule)}
§ .tx-cal .rw b{font-size:13px;color:var(--brown)}§ .tx-cal .rw b small{display:block;font-size:11px;color:var(--grey);font-weight:400}
§ .tx-cal .rw span{height:22px;background:#F7F2EE}§ .tx-cal .rw span.on{background:var(--c)}
§ .tx-lev{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
§ .tx-lev>div{background:var(--cream);border-left:5px solid var(--orange);padding:12px 14px;position:relative}
§ .tx-lev span{position:absolute;top:10px;right:10px;width:24px;height:24px;border-radius:50%;background:var(--orange);color:#fff;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center}
§ .tx-lev b{display:block;font-size:15px;color:var(--brown);padding-right:30px}§ .tx-lev p{margin:4px 0 0;font-size:12.5px;color:var(--ink)}
§ .tx-exp{display:flex;gap:16px;align-items:center;background:var(--brown);color:#fff;padding:16px 18px;margin-top:12px}
§ .tx-exp i{flex:0 0 60px;height:60px;display:block}§ .tx-exp i svg{width:100%;height:100%}
§ .tx-exp .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
§ .tx-exp b{display:block;font-size:19px;font-family:var(--display);margin:3px 0}§ .tx-exp p{margin:0;font-size:13px;color:#F3DDCF}
§ .tx-plan{display:grid;grid-template-columns:140px minmax(0,1fr);gap:22px;align-items:center;background:var(--brown);color:#fff;padding:20px 24px}
§ .tx-plan img{width:140px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-3deg)}
§ .tx-plan .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
§ .tx-plan h3{margin:4px 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .tx-plan p{color:#F3DDCF;margin:0 0 14px;font-size:14px}§ .tx-plan .btn{color:#fff;text-decoration:none}
@media (max-width:600px){§ .tx-plan{grid-template-columns:90px minmax(0,1fr);padding:16px}§ .tx-plan img{width:90px}§ .tx-plan h3{font-size:20px}}
§ .tx-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
§ .tx-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .tx-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
§ .tx-watch b{display:block;font-size:15px;color:var(--brown)}§ .tx-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}
`.split('§').join(SEL);
(function () { try { if (!document.getElementById('tx-css')) { const st = document.createElement('style'); st.id = 'tx-css'; st.textContent = CSS; document.head.appendChild(st); } } catch (e) {} })();

/* ---------- analyse ---------- */
function analyse(s, c) {
  const r = residency(s), R = rows(s), res = r[0] !== 'non', it = incomeTax(s, s.region || 'other'), cal = calendar(s);
  const taxed = R.filter(x => x.es[0] === 'yes').length, both = R.filter(x => x.es[0] === 'yes' && (x.home[0] === 'yes' || x.home[0] === 'also')).length;
  const why = [], W = [];
  why.push(['ok', r[2]]);
  if (res) why.push(['ok', 'Residents are taxed on worldwide income, at progressive rates; savings and gains at 19% to 30%.']);
  else why.push(['ok', 'Non-residents pay only on Spanish income: 24% on gross, or 19% after costs for EU and EEA residents.']);
  if (s.from === 'us') why.push(['q', 'As an American you keep filing in the US every year, with FBAR for foreign accounts over $10,000. The treaty, the income exclusion and the foreign tax credit stop most double tax.']);
  if (both) why.push(['q', `${both} of your income types are seen by both countries. The treaty decides who taxes first; a specialist makes sure you claim the credit.`]);
  W.push(['Decisions before you move', 'Region, arrival date and how your income and assets are held are best settled before you arrive, with an adviser.']);
  if (res && s.wealth !== 'w50') W.push(['Your first Modelo 720', 'The first one is the most important: everything over €50,000 abroad, in each category, by 31 March.']);
  if (has(s, 'inc', 'salary') || has(s, 'inc', 'remote')) W.push(['The Beckham window', 'Six months from your social security registration. Miss it and the regime is gone.']);
  if (has(s, 'prop', 'homeSell')) W.push(['Selling after you arrive', 'Spain taxes the gain once you are resident, with no home-country exemption.']);
  W.push(['Rules change', 'Rates, thresholds and dates were checked in January 2027. Confirm them with the AEAT, and the IRS or your home tax office.']);
  const key = s.when === 'here' ? { label: 'NEXT DEADLINE', text: res && s.wealth !== 'w50' ? '31 March' : '30 June', sub: res && s.wealth !== 'w50' ? 'Modelo 720, your foreign assets' : 'Your Spanish income tax return' } : { label: 'PLAN BY', text: 'Before you move', sub: 'Region, arrival date, investments and pensions' };
  const stats = [['RESIDENCY', r[0] === 'res' ? 'Resident' : r[0] === 'non' ? 'Non-resident' : 'To check', r[0] === 'res' ? 'Worldwide income' : r[0] === 'non' ? 'Spanish income only' : 'Three tests to look at'], ['INCOME TYPES', String(R.length), taxed + ' taxed in Spain'], [res ? 'ROUGH SPANISH TAX' : 'IF YOU BECAME RESIDENT', eur(it.tot), it.eff.toFixed(1) + '% of income, ' + (it.n === 2 ? 'two people, ' : '') + (RNAME[s.region] || 'your region')], ['FILINGS', String(cal.length), 'In your year']];
  const topHtml = `<div class="tx-top"><div class="tx-hero" style="--c:${r[3]}"><div><span class="vb">${r[1]}</span><h2>${H.esc(R.length ? `${R.length} kinds of income, ${taxed} taxed in Spain, ${both} seen by both countries.` : 'Your Spanish tax map.')}</h2><p>${H.esc(r[2])}</p></div>
    <div class="card"><span>${res ? 'ROUGH SPANISH INCOME TAX' : 'IF YOU BECAME RESIDENT'}</span><b>${eur(it.tot)}</b><em>${res ? 'A year, ' + it.eff.toFixed(1) + '% effective' : 'A year, ' + it.eff.toFixed(1) + '%. Today Spain taxes only your Spanish income'}</em></div></div>
    <div class="tx-stats">${stats.map(x => `<div><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2])}</em></div>`).join('')}</div>
    ${expert(s)}
    <h2 class="tx-h">Your tax map</h2><p class="tx-lead">Each kind of income: what Spain does, what ${H.esc(HOMEN[s.from] || 'your home country')} does, and what to watch.</p>${mapHtml(s)}
    ${(+s.gen || +s.sav) ? `<h2 class="tx-h">${res ? 'Your region changes the bill' : 'If you became resident: your region changes the bill'}</h2><p class="tx-lead">The same income, in every region. Yours is highlighted.</p>${regionsHtml(s)}` : ''}
    <h2 class="tx-h">Wealth, assets and what you report</h2>${wealthHtml(s)}
    ${cal.length ? `<h2 class="tx-h">Your filing year</h2>${calHtml(s)}` : ''}
    <h2 class="tx-h">Decide before you move</h2>${levers(s)}</div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul style="list-style:none;margin:10px 0 12px;padding:0;display:grid;gap:6px">${['A specialist who knows ' + ({ us: 'US', uk: 'UK', eu: 'your EU country’s', other: 'your country’s' }[s.from] || 'your country’s') + ' tax and Spain’s', 'Your arrival, region and assets planned before you move', 'Every return filed in both countries', 'Treaty credits claimed, so nothing is taxed twice'].map(x => `<li style="background:#FFF7F0;border-left:4px solid var(--orange);padding:8px 10px;font-size:13.5px">${H.esc(x)}</li>`).join('')}</ul>`, highlight: 'Both countries, one plan', highlightSub: 'Tax Made Simple: fixed quote agreed on your call.' };
  const steps = [
    { title: 'Book a Tax Call', text: 'A cross-border tax specialist goes through your residency, income, assets and timing, for your country and Spain.', url: c.callUrl, button: 'Book a Tax Call', primary: true },
    { title: 'Read Tax Made Simple', text: 'Residency, income, Modelo 720, wealth tax, regions and the filing calendar, in one guide.', url: c.guideUrl, button: 'Read the guide', guide: 'Tax Made Simple' },
    { cross: 'beckham' }, { cross: 'cost' },
    { title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your tax map sits in My Hub with your other results.' : 'My Hub is opening by invitation. Request early access to keep your tax map there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub },
    { title: 'Build your whole Spain plan', text: 'Your tax alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
  ];
  return {
    verdict: { label: r[1], title: R.length ? `${R.length} kinds of income to plan` : 'Your Spanish tax map', colour: r[3] },
    summary: r[2],
    figures: fig, keyDate: key, why, watch: W, topHtml,
    watchHtml: `<div class="tx-watch">${W.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`,
    extraCards: [{ title: 'MY SPAIN PLAN', html: planBanner(c) }],
    emailExtras: [{ title: 'YOUR TAX MAP', items: R.map(x => x.n + ': Spain ' + ST[x.es[0]][0].toLowerCase() + ', home ' + ST[x.home[0]][0].toLowerCase()) }],
    steps,
    sample: [['RESIDENCY', stats[0][1] + ': ' + (/^Spanish/.test(stats[0][2]) ? stats[0][2] : stats[0][2].charAt(0).toLowerCase() + stats[0][2].slice(1))], ['INCOME TYPES', R.length + ', ' + stats[1][2]], [stats[2][0], stats[2][1] + ', ' + stats[2][2]], ['STATUS', r[1], 'o']],
    card: { figure: String(R.length), after: ' income types', sub: 'mapped for Spain and home' },
    fine: 'A rough guide, not tax advice. Spanish tax uses the latest state and regional scales and the savings scale, before social security, deductions, family allowances and treaty credits. Treaty and home-country notes are general: your specialist confirms them for your case. Tax Made Simple and sandtons.com, checked January 2027. Version ' + D.version + ', ' + D.asOf + '.',
    fields: { from: s.from || '', life: s.life || '', income: (s.inc || []).join(','), people: s.ppl || '', work_pensions: +s.gen || '', investments: +s.sav || '', wealth: s.wealth || '', property: (s.prop || []).join(','), region: s.region || '', when: s.when || '', residency: r[0], spanishTax: Math.round(it.tot) }
  };
}

T.define({
  id: 'tax', anchor: 'tax-check', name: 'Spanish Tax Planning Check', label: 'SPANISH TAX PLANNING CHECK', resultLabel: 'YOUR SPANISH TAX MAP',
  category: 'Tax', heroImg: 'TAX-01-hero.jpg', guideCover: 'MSP-guide-tax.jpg', goLine: 'Here is your tax map, for Spain and for home.', heroPos: '60% 55%', resultPos: '60% 50%',
  heroTitle: 'What Spain Will Tax, and What Home Still Will.', startCta: 'Map My Tax', time: 'About 2 minutes.',
  askResult: ['How do I avoid paying tax twice?', 'Do you have a specialist for my country?'],
  ticks: [['Resident or not', 'The three tests, for your life.'], ['Your tax map', 'Every income, Spain against home.'], ['Your region compared', 'And what you must report.']],
  cardLine: 'Residency, every income mapped for Spain and home, your region compared, and what you must report.', cardCta: 'Map My Tax',
  defaultCall: 'https://scheduler.zoom.us/sandtons/taxes-made-simple-spain-us-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Spain-Tax-Made-Simple-.pdf',
  data: D,
  fresh: () => ({ life: null, inc: [], ppl: null, gen: null, sav: null, wealth: null, prop: [], region: null, when: null }),
  carry(s, m) {
    let n = 0;
    if (m.live === 'remote' && !(s.inc || []).length) { s.inc = ['remote']; n++; }
    if (m.live === 'retired' && !(s.inc || []).length) { s.inc = ['state', 'private']; n++; }
    if (m.live === 'employed' && !(s.inc || []).length) { s.inc = ['salary']; n++; }
    return n;
  },
  onPick(s, k) { if (k === 'prop') { const a = s.prop || []; if (a.includes('none') && a.length > 1) s.prop = a[a.length - 1] === 'none' ? ['none'] : a.filter(x => x !== 'none'); } },
  steps: [
    { id: 'from', ask: ['Do I still pay tax at home after I move?', 'Does Spain have a tax treaty with my country?'], title: 'Where are you moving from?', sub: 'Your home country’s rules travel with you, some for longer than others.', body: (s, U) => wrapQ(s, pics(U, 'from', FROM)), ok: s => !!s.from },
    { id: 'life', ask: ['What makes me tax resident in Spain?', 'Can I be resident in two countries?'], title: 'How much of your life will be in Spain?', sub: 'Any one of three tests makes you resident for the whole year.', body: (s, U) => wrapQ(s, icons(U, 'life', LIFE)), ok: s => !!s.life },
    { id: 'inc', ask: ['Is my pension taxed in Spain?', 'Are ISAs or Roth IRAs tax-free in Spain?'], title: 'Where will your income come from?', sub: 'Choose all that apply.', body: (s, U) => wrapQ(s, multi(s, 'inc', INC)), ok: s => (s.inc || []).length > 0 },
    { id: 'gen', ask: ['What are the income tax rates in Spain?', 'How are dividends taxed?'], title: 'Roughly how much a year?', sub: 'In euros, for everyone moving together. Spain taxes each person separately, so we split it for couples.', body: (s, U) => wrapQ(s, icons(U, 'ppl', PPL) + U.money('gen', 'Work and pensions, a year', '60,000', [30000, 60000, 100000, 150000, 250000]) + U.money('sav', 'Investment income, a year', '0', [0, 5000, 20000, 50000])), ok: s => s.gen != null && s.gen !== '' && !!s.ppl },
    { id: 'wealth', ask: ['What is Modelo 720?', 'Will I pay wealth tax?'], title: 'What do you own outside Spain?', sub: 'Savings, investments and property, roughly. It decides what you must report.', body: (s, U) => wrapQ(s, icons(U, 'wealth', WEALTH)), ok: s => !!s.wealth },
    { id: 'prop', ask: ['Should I sell my home before I move?', 'How is rent from my home abroad taxed?'], title: 'Any property plans?', sub: 'Choose all that apply.', body: (s, U) => wrapQ(s, multi(s, 'prop', PROP)), ok: s => (s.prop || []).length > 0 },
    { id: 'region', ask: ['Which region has the lowest income tax?', 'Is there wealth tax in Andalucía?'], title: 'Which region?', sub: 'Income, wealth and inheritance tax all change by region.', body: (s, U) => wrapQ(s, pics(U, 'region', REGION)), ok: s => !!s.region },
    { id: 'when', ask: ['Does my arrival date matter for tax?', 'When is the Spanish tax return due?'], title: 'When are you moving?', sub: 'Spain has no split year, so timing matters.', body: (s, U) => wrapQ(s, icons(U, 'when', WHEN)), ok: s => !!s.when }
  ],
  analyse,
  examples: [
    { name: 'Paul', who: 'From Edinburgh, working remotely in Madrid', img: 'MSP-03-persona-paul.jpg?v=84', st: { from: 'uk', ppl: 'one', life: 'full', inc: ['remote', 'invest'], gen: 120000, sav: 8000, wealth: 'w700', prop: ['homeRent'], region: 'madrid', when: 'this' } },
    { name: 'Rick and Donna', who: 'Retiring from Scottsdale to Benahavís', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', ppl: 'two', life: 'full', inc: ['state', 'private', 'invest'], gen: 90000, sav: 25000, wealth: 'w3m', prop: ['homeSell', 'esLive'], region: 'andalucia', when: 'next' } },
    { name: 'Lars and Kari', who: 'From Bergen, winters in Altea', img: 'MSP-13-persona-lars-kari.jpg?v=84', st: { from: 'eu', ppl: 'two', life: 'part', inc: ['state', 'invest'], gen: 70000, sav: 15000, wealth: 'w3m', prop: ['esRent'], region: 'valencia', when: 'here' } },
    { name: 'Henrik and Ingrid', who: 'From Stockholm to Salamanca, Madrid', img: 'MSP-17-persona-henrik-ingrid.jpg?v=84', st: { from: 'eu', ppl: 'two', life: 'full', inc: ['state', 'private', 'invest'], gen: 110000, sav: 60000, wealth: 'wmax', prop: ['homeKeep', 'esLive'], region: 'madrid', when: 'here' } },
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, a family of three', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', ppl: 'two', life: 'full', inc: ['remote'], gen: 140000, sav: 0, wealth: 'w700', prop: ['homeRent', 'esLive'], region: 'andalucia', when: 'next' } }
  ]
});
})();
