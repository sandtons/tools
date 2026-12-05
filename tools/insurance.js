/* Insurance Planner (S1.10): the policies a move to Spain needs, which are required and which are worth it.
   Follows Insurance Made Simple (October 2026) and us.sandtons.com/services/insurance/.
   Health cover for the visa has its own tool (Health Cover Finder): this one links to it. Everything runs in the browser. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H;
const SRC = f => (T.src ? T.src(f) : 'img/' + f);
const D = { version: '2026.1', asOf: 'November 2026', status: 'Pending review by Sandtons insurance specialists', hub: window.SANDTONS_HUB_URL,
  /* indicative premiums a year, from us.sandtons.com/services/insurance/ */
  price: { building: [150, 400], contents: [200, 600], life: [600, 800] },
  /* the guide's bonified example: 2.5% against 3.0% */
  rates: { standard: 3.0, bonified: 2.5 } };
const SEL = '.st-tool[data-tool="insurance"]';
const nonEU = s => !!s.from && s.from !== 'eu';
const owns = s => s.home === 'mortgage' || s.home === 'cash' || s.home === 'own';
const mortgaged = s => s.home === 'mortgage';
const has = (s, k, v) => (s[k] || []).includes(v);
const flat = s => s.type === 'apartment';
const hasKids = s => s.who === 'family';
const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
const rng = a => eur(a[0]) + ' to ' + eur(a[1]);

const IMG = {
  from: { us: 'NIE-Q1-us.jpg', uk: 'NIE-Q1-uk.jpg', eu: 'NIE-Q1-eu.jpg', other: 'NIE-Q1-other.jpg' },
  home: { rent: 'RNT-01-hero.jpg', mortgage: 'MOR-01-hero.jpg', cash: 'BUY-01-hero.jpg', own: 'MSP-H-sea-mountain-views.jpg' },
  type: { apartment: 'MSP-H-beachfront.jpg', house: 'MSP-H-luxury-villas.jpg', finca: 'MSP-H-fincas-countryside.jpg' }
};
const G = (d, bg) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${bg || '#FBF1EA'}"/>${d}</svg>`;
const ART = {
  building: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><rect x="21" y="29" width="6" height="9" fill="#441106"/>'),
  contents: G('<rect x="10" y="24" width="28" height="9" rx="2" fill="#E8701A"/><rect x="10" y="19" width="6" height="12" rx="2" fill="#441106"/><rect x="32" y="19" width="6" height="12" rx="2" fill="#441106"/><rect x="13" y="33" width="3" height="4" fill="#441106"/><rect x="32" y="33" width="3" height="4" fill="#441106"/>'),
  community: G('<rect x="11" y="12" width="26" height="26" fill="#441106"/><g fill="#F3C9A8"><rect x="15" y="16" width="5" height="4"/><rect x="28" y="16" width="5" height="4"/><rect x="15" y="23" width="5" height="4"/><rect x="28" y="23" width="5" height="4"/></g><rect x="21" y="30" width="6" height="8" fill="#E8701A"/><rect x="9" y="10" width="30" height="3" fill="#E8701A"/>'),
  liability: G('<path d="M24 10l12 4.5v9c0 7.5-5.5 12-12 14-6.5-2-12-6.5-12-14v-9z" fill="#441106"/><path d="M18 24l4.5 4.5 8-9" stroke="#E8701A" stroke-width="3" fill="none"/>'),
  life: G('<path d="M24 37s-12-7-12-16a6.5 6.5 0 0 1 12-3.5A6.5 6.5 0 0 1 36 21c0 9-12 16-12 16z" fill="#E8701A"/><path d="M19 25h10M24 20v10" stroke="#fff" stroke-width="2.6"/>'),
  car: G('<path d="M12 27l3-8h18l3 8z" fill="#441106"/><rect x="9" y="26" width="30" height="8" rx="2" fill="#E8701A"/><circle cx="16" cy="35" r="3.5" fill="#441106"/><circle cx="32" cy="35" r="3.5" fill="#441106"/>'),
  dog: G('<ellipse cx="25" cy="29" rx="10" ry="6" fill="#B7791F"/><circle cx="14" cy="21" r="6" fill="#B7791F"/><path d="M9 17l-1 7 4-3z" fill="#441106"/><circle cx="12.5" cy="20" r="1.2" fill="#441106"/><rect x="17" y="33" width="3" height="6" fill="#B7791F"/><rect x="29" y="33" width="3" height="6" fill="#B7791F"/><path d="M35 26l4-5" stroke="#B7791F" stroke-width="3"/>'),
  cat: G('<circle cx="24" cy="25" r="10" fill="#441106"/><path d="M15 19l1-9 6 6zM33 19l-1-9-6 6z" fill="#441106"/><circle cx="20" cy="24" r="1.6" fill="#E8701A"/><circle cx="28" cy="24" r="1.6" fill="#E8701A"/>'),
  valuables: G('<path d="M14 18h20l5 6-15 15-15-15z" fill="#5B8DB8"/><path d="M14 18l4 6h12l4-6M9 24h30M18 24l6 15 6-15" stroke="#fff" stroke-width="1.4" fill="none"/>'),
  office: G('<rect x="11" y="13" width="26" height="17" fill="#441106"/><rect x="13" y="15" width="22" height="13" fill="#5B8DB8"/><rect x="8" y="31" width="32" height="3" fill="#E8701A"/>'),
  none: G('<rect x="14" y="17" width="20" height="20" rx="3" fill="#E8701A"/><rect x="19" y="12" width="10" height="6" rx="2" fill="none" stroke="#441106" stroke-width="3"/>'),
  landlord: G('<rect x="12" y="20" width="24" height="18" fill="#441106"/><path d="M9 21L24 10l15 11" fill="#E8701A"/><circle cx="24" cy="28" r="3" fill="#FFD27A"/><rect x="23" y="30" width="2" height="6" fill="#FFD27A"/>'),
  empty: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M19 29l10 6M29 29l-10 6" stroke="#B3261E" stroke-width="2"/>'),
  travel: G('<path d="M9 28l30-12-8 20-6-7-6 5 1-7z" fill="#441106"/><path d="M25 29l14-13-17 11z" fill="#E8701A"/>'),
  health: G('<rect x="20" y="11" width="8" height="26" fill="#B3261E"/><rect x="11" y="20" width="26" height="8" fill="#B3261E"/>'),
  storm: G('<path d="M14 24a8 8 0 0 1 15-4 6 6 0 1 1 3 11H15a6 6 0 0 1-1-7z" fill="#5B8DB8"/><path d="M24 30l-3 7h4l-2 6" stroke="#FFD27A" stroke-width="2.6" fill="none"/>'),
  me: G('<circle cx="24" cy="17" r="6.5" fill="#E8701A"/><path d="M12 38c0-7 5-12 12-12s12 5 12 12" fill="#E8701A"/>'),
  partner: G('<circle cx="18" cy="17" r="5.5" fill="#E8701A"/><path d="M8 37c0-6 4-11 10-11s10 5 10 11" fill="#E8701A"/><circle cx="31" cy="17" r="5.5" fill="#441106"/><path d="M21 37c0-6 4-11 10-11s10 5 10 11" fill="#441106"/>'),
  family: G('<circle cx="14" cy="15" r="5" fill="#E8701A"/><path d="M5 34c0-6 4-10 9-10s9 4 9 10" fill="#E8701A"/><circle cx="34" cy="15" r="5" fill="#441106"/><path d="M25 34c0-6 4-10 9-10s9 4 9 10" fill="#441106"/><circle cx="24" cy="27" r="3.8" fill="#2E7D4F"/><path d="M17 42c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/>'),
  main: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><path d="M24 34s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3.5-5 6.5-5 6.5z" fill="#fff"/>'),
  second: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#5B8DB8"/><circle cx="24" cy="30" r="5" fill="#fff"/><path d="M24 27v3l2 1.5" stroke="#441106" stroke-width="1.6" fill="none"/>'),
  let: ['landlord'],
  buying: G('<rect x="12" y="10" width="20" height="28" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M16 17h12M16 22h12M16 27h8" stroke="#E8701A" stroke-width="2"/><path d="M28 36l8-8 3 3-8 8h-3z" fill="#441106"/>'),
  plane: G('<path d="M9 28l30-12-8 20-6-7-6 5 1-7z" fill="#E8701A"/><path d="M25 29l14-13-17 11z" fill="#441106"/>'),
  here: G('<path d="M24 10c-6 0-10.5 4.5-10.5 10.5C13.5 28 24 38 24 38s10.5-10 10.5-17.5C34.5 14.5 30 10 24 10z" fill="#E8701A"/><circle cx="24" cy="20.5" r="4.2" fill="#fff"/>'),
  explore: G('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M28 20l-3 8-5 0 3-8z" fill="#E8701A"/><path d="M20 28l3-8 5 0" fill="#441106"/>')
};
ART.let = ART.landlord;
const HOME = [['rent', 'Renting', 'A long-term rental'], ['mortgage', 'Buying with a mortgage', 'A Spanish or home-country loan'], ['cash', 'Buying in cash', 'No mortgage'], ['own', 'I already own in Spain', 'Reviewing my cover']];
const TYPE = [['apartment', 'An apartment', 'In a building with a community'], ['house', 'A house or villa', 'Standalone or townhouse'], ['finca', 'A finca or rural home', 'Land, countryside, more exposure']];
const USE = [['main', 'My main home', 'Living there most of the year'], ['second', 'Part of the year', 'Empty for weeks or months'], ['let', 'Renting it out', 'Holiday or long-term rentals']];
const BRING = [['car', 'A car', 'Bringing or buying one'], ['dog', 'A dog', 'Any size'], ['cat', 'A cat', 'Or other pets'], ['valuables', 'Valuables', 'Jewellery, art, watches'], ['office', 'A home office', 'Laptops and equipment'], ['none', 'None of these', 'Travelling light']];
const WHO = [['me', 'Just me'], ['partner', 'With my partner'], ['family', 'With my family', 'Partner and children']];
const STAGE = [['buying', 'About to buy or sign', 'Cover needed by completion', 'buying'], ['moving', 'Moving in the next 6 months', 'Setting it all up', 'plane'], ['here', 'Already in Spain', 'Checking what I have', 'here'], ['explore', 'Just exploring', 'Working out my options', 'explore']];
const ST = { must: ['MUST HAVE', '#B3261E'], should: ['SHOULD HAVE', '#E8701A'], think: ['THINK ABOUT', '#5B8DB8'], check: ['CHECK IT', '#2E7D4F'] };

/* ---------- the mortgage maths ---------- */
function interest(P, rate, years) { const i = rate / 100 / 12, n = years * 12; const pay = P * i / (1 - Math.pow(1 + i, -n)); return { pay, total: pay * n - P }; }
function bonified(s) {
  const P = +s.loan || 300000, y = +s.term || 20, a = interest(P, D.rates.standard, y), b = interest(P, D.rates.bonified, y);
  const save = a.total - b.total, cost = [D.price.life[0] * y, D.price.life[1] * y];
  const net = [save - cost[1], save - cost[0]];
  const lvl = net[0] > 0 ? ['LIKELY WORTH IT', '#2E7D4F'] : net[1] < 0 ? ['LIKELY NOT WORTH IT', '#B3261E'] : ['TOO CLOSE TO CALL', '#B7791F'];
  return { P, y, a, b, save, cost, net, lvl };
}

/* ---------- the policies ---------- */
function policies(s) {
  const L = [], add = (id, name, st, why, covers, price, go) => L.push({ id, name, st, why, covers, price, go });
  if (owns(s)) add('building', 'Buildings cover (continente)', mortgaged(s) ? 'must' : 'should',
    mortgaged(s) ? 'Required by your lender with a mortgage (seguro de daños).' : 'Not required by law without a mortgage, but strongly recommended.',
    ['Walls, floors, pipes and windows', 'Insure the rebuild value, not the price paid', flat(s) ? 'Your share inside the flat; the community covers the shell' : 'The whole structure, plus outbuildings and pool'], D.price.building, 'call');
  add('contents', 'Contents cover (contenido)', 'should', s.home === 'rent' ? 'Your landlord insures the building, not your belongings.' : 'Your belongings are a separate policy line from the building.',
    ['Furniture, electronics, clothing', has(s, 'bring', 'valuables') ? 'List your valuables by name, with values' : 'Jewellery above the policy limit needs listing', has(s, 'bring', 'office') ? 'Check work equipment is included' : 'Accidental damage, if you want it'], D.price.contents, 'call');
  if (flat(s) && owns(s)) add('community', 'The community policy', 'check', 'Your community insures the shared structure, paid through your community fees.',
    ['Covers the roof and the façade', 'Often not your private pipes or interior walls', 'Ask for a copy before you complete'], null, 'call');
  add('liability', 'Third-party liability', s.use === 'let' ? 'must' : 'should', s.use === 'let' ? 'Holiday rental licences in many regions ask for liability cover.' : 'Damage you cause to others, such as a leak into the flat below.',
    ['Usually included in a home policy: check the limit', s.use === 'let' ? 'Guests and their belongings' : 'Leaks, falls and accidents at home', has(s, 'bring', 'dog') ? 'Your dog, if it injures someone' : 'Family members in the household'], null, 'call');
  if (mortgaged(s)) add('life', 'Life cover and the bank', 'think', 'Banks may offer a lower "bonified" rate if you buy their life insurance. Compare the premium with the interest saved.',
    ['Pays off the loan if a borrower dies', 'Your own policy can sometimes be assigned instead', 'Check the bonification terms in your escritura'], D.price.life, 'mortgage');
  else if (s.who === 'family' || s.who === 'partner') add('life', 'Life cover', 'think', 'A payout can help your family pay Spanish inheritance tax without selling the home.',
    ['Cover sized to the inheritance tax bill', 'Who the beneficiaries are, and in which country', 'Whether an existing policy still applies in Spain'], D.price.life, 'call');
  if (has(s, 'bring', 'car')) add('car', 'Car insurance', 'must', 'Third-party cover is compulsory for every car on Spanish roads.',
    ['Third party at least; comprehensive is optional', 'Spanish plates need a Spanish policy', 'Bring your no-claims history from home'], null, 'call');
  if (has(s, 'bring', 'dog')) add('pet', 'Dog liability cover', 'must', 'Spain’s Animal Welfare Law requires third-party liability cover for dogs.',
    ['Injury or damage your dog causes', 'Some home policies include it: check', 'Vet cover is a separate, optional policy'], null, 'call');
  else if (has(s, 'bring', 'cat')) add('pet', 'Pet cover', 'think', 'Optional vet cover for accidents and illness.', ['Vet bills for accidents and illness', 'Age limits for older pets', 'Excess per claim'], null, 'call');
  if (s.use === 'second') add('empty', 'An empty home', 'check', 'Many policies limit cover when a home is empty for long periods.',
    ['How many days empty the policy allows', 'Alarm, locks and a key holder', 'Water damage while you are away'], null, 'call');
  if (s.use === 'let') add('landlord', 'Landlord cover', 'should', 'Protects the income and the home when it is rented out.',
    ['Unpaid rent and legal costs (long-term rentals)', 'Guest damage and liability (holiday rentals)', 'Tell your insurer it is rented out, or a claim can fail'], null, 'call');
  add('health', nonEU(s) ? 'Health cover for your visa' : 'Health cover', nonEU(s) ? 'must' : 'think', nonEU(s) ? 'Your visa needs private health cover with no co-payments and no waiting periods.' : 'Public or private: it depends on work, pension and age.',
    nonEU(s) ? ['No co-payments, no waiting periods, repatriation included', 'Paid annually: some consulates reject monthly plans', 'Apply 8 to 10 weeks before your consulate appointment'] : ['Paid annually: some consulates reject monthly plans', 'Travel insurance never meets visa rules', 'Declare every condition'], null, 'health');
  add('travel', 'Travel cover', 'think', 'For trips home and around Europe. It covers emergencies only.', ['Emergency medical abroad', 'Cancellations and luggage', 'Never a substitute for visa health cover'], null, 'call');
  const rank = { must: 0, should: 1, check: 2, think: 3 };
  return L.sort((a, b) => rank[a.st] - rank[b.st]);
}

/* ---------- drawing ---------- */
/* the house, with each policy coloured on it */
function house(s, L) {
  const c = id => { const p = L.find(x => x.id === id); return p ? ST[p.st][1] : null; };
  const n = id => { const i = L.findIndex(x => x.id === id); return i < 0 ? '' : i + 1; };
  const badge = (id, x, y) => n(id) ? `<g><circle cx="${x}" cy="${y}" r="13" fill="${c(id)}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Arial" font-weight="800" font-size="13" fill="#fff">${n(id)}</text></g>` : '';
  const bc = c('building') || '#CDB9AC', cc = c('contents');
  const body = flat(s)
    ? `<rect x="120" y="40" width="200" height="220" fill="${c('community') || '#8A6A5C'}"/><rect x="112" y="32" width="216" height="12" fill="#441106"/>${[0, 1, 2, 3].map(r => [0, 1, 2].map(k => `<rect x="${138 + k * 60}" y="${58 + r * 48}" width="44" height="30" fill="${r === 2 && k === 1 ? bc : '#F3DDCF'}"/>`).join('')).join('')}<rect x="195" y="218" width="50" height="42" fill="#441106"/>`
    : `<path d="M90 130L220 40l130 90z" fill="#441106"/><rect x="110" y="128" width="220" height="132" fill="${bc}"/><rect x="200" y="196" width="40" height="64" fill="#441106"/><rect x="130" y="150" width="50" height="36" fill="#F3DDCF"/><rect x="260" y="150" width="50" height="36" fill="#F3DDCF"/>${s.type === 'finca' ? '<g fill="#2E7D4F"><circle cx="40" cy="200" r="22"/><circle cx="400" cy="190" r="26"/></g><rect x="37" y="215" width="6" height="45" fill="#7A5A3A"/><rect x="397" y="210" width="6" height="50" fill="#7A5A3A"/>' : ''}`;
  const sofa = cc ? (flat(s) ? `<rect x="204" y="166" width="32" height="12" fill="${cc}"/>` : `<rect x="136" y="168" width="38" height="14" fill="${cc}"/><rect x="132" y="162" width="8" height="20" fill="${cc}"/><rect x="170" y="162" width="8" height="20" fill="${cc}"/>`) : '';
  const car = c('car') ? `<g transform="translate(350 220)"><path d="M6 14l8-14h44l10 14z" fill="#441106"/><rect x="0" y="13" width="78" height="20" rx="4" fill="${c('car')}"/><circle cx="16" cy="34" r="8" fill="#441106"/><circle cx="62" cy="34" r="8" fill="#441106"/></g>` : '';
  const dog = c('pet') ? `<g transform="translate(40 228)" fill="${c('pet')}"><ellipse cx="26" cy="14" rx="20" ry="11"/><circle cx="4" cy="2" r="10"/><rect x="12" y="20" width="5" height="12"/><rect x="34" y="20" width="5" height="12"/></g>` : '';
  const shield = `<g transform="translate(20 40)"><path d="M28 0l26 10v20c0 16-12 26-26 30C14 56 2 46 2 30V10z" fill="${c('liability') || '#CDB9AC'}"/><path d="M16 30l9 9 16-18" stroke="#fff" stroke-width="5" fill="none"/></g>`;
  const heart = c('life') ? `<g transform="translate(372 40)"><path d="M28 54S2 38 2 18A13 13 0 0 1 28 10a13 13 0 0 1 26 8c0 20-26 36-26 36z" fill="${c('life')}"/><path d="M18 26h20M28 16v20" stroke="#fff" stroke-width="5"/></g>` : '';
  const empty = c('empty') ? `<g transform="translate(230 92)"><circle cx="0" cy="0" r="16" fill="#fff" stroke="${c('empty')}" stroke-width="3"/><path d="M0-9v9l6 5" stroke="${c('empty')}" stroke-width="3" fill="none"/></g>` : '';
  const key = c('landlord') ? `<g transform="translate(300 90)"><circle cx="10" cy="10" r="9" fill="none" stroke="${c('landlord')}" stroke-width="5"/><path d="M18 14l24 14M34 24l-4 7M40 27l-4 7" stroke="${c('landlord')}" stroke-width="5"/></g>` : '';
  const badges = [flat(s) ? badge('community', 120, 40) : '', badge('building', flat(s) ? 258 : 330, flat(s) ? 160 : 130), badge('contents', flat(s) ? 204 : 136, flat(s) ? 160 : 160), badge('liability', 48, 40), badge('life', 400, 40), badge('car', 428, 222), badge('pet', 46, 222), badge('empty', 246, 78), badge('landlord', 340, 96)].join('');
  return `<svg viewBox="0 0 470 290" class="ip-house"><rect x="0" y="258" width="470" height="32" fill="#E9DCD2"/>${body}${sofa}${car}${dog}${shield}${heart}${empty}${key}${badges}</svg>`;
}
function cardsHtml(s, L, c) {
  return `<div class="ip-grid">${L.map((p, i) => {
    const go = p.go === 'health' ? `<button type="button" class="ip-go" data-tool="health" data-mode="popup">Find My Health Cover</button>`
      : p.go === 'mortgage' && T.tools.mortgage ? `<button type="button" class="ip-go" data-tool="mortgage" data-mode="popup">Check My Mortgage</button>`
      : `<a class="ip-go dark" href="${H.esc(c.callUrl)}" target="_blank" rel="noopener">Ask Us on a Call</a>`;
    return `<div class="ip-c" style="--tc:${ST[p.st][1]}"><div class="h"><span class="ic">${ART[p.id === 'pet' ? (has(s, 'bring', 'dog') ? 'dog' : 'cat') : p.id]}</span><span class="no">${String(i + 1).padStart(2, '0')}</span><span class="chipx">${ST[p.st][0]}</span></div>
      <h3>${H.esc(p.name)}</h3><p class="wy">${H.esc(p.why)}</p>
      <ul>${p.covers.map(x => `<li>${H.esc(x)}</li>`).join('')}</ul>
      ${p.price ? `<p class="pr"><span>INDICATIVE, A YEAR</span><b>${rng(p.price)}</b></p>` : ''}${go}</div>`;
  }).join('')}</div>`;
}
/* the proportionality rule, with buttons */
function rule(s) {
  if (!owns(s)) return '';
  const pct = +s.rp || 50, claim = 10000, pay = claim * pct / 100, val = 300000;
  return `<div class="ip-rule"><div class="l"><span class="k">THE PROPORTIONALITY RULE</span><h3>Insure for half, get paid half.</h3><p>Spanish insurers apply the regla proporcional: under-insure your home and every claim is cut by the same share. Tap to see a €${(claim).toLocaleString('en-GB')} claim on a €${val.toLocaleString('en-GB')} home.</p>
    <div class="bt">${[100, 80, 60, 50].map(v => `<button type="button" data-act="insrp" data-v="${v}" aria-pressed="${pct === v}">Insured for ${v}%</button>`).join('')}</div></div>
    <div class="r"><div class="bars"><div><span>YOUR CLAIM</span><i style="height:120px"></i><b>${eur(claim)}</b></div><div class="p"><span>THE PAYOUT</span><i style="height:${Math.round(120 * pct / 100)}px"></i><b>${eur(pay)}</b></div></div>
    <p class="${pct < 100 ? 'bad' : 'ok'}">${pct < 100 ? 'You lose ' + eur(claim - pay) + ' of every ' + eur(claim) + '.' : 'Fully insured: the claim is paid in full.'}</p></div></div>`;
}
/* bonified rate against the bank's policy */
function bonHtml(s) {
  if (!mortgaged(s)) return '';
  const b = bonified(s);
  return `<div class="ip-bon"><div class="hd"><span class="k">THE BANK'S OFFER, ON YOUR LOAN</span><h3>Is the bank's life insurance worth the lower rate?</h3><p>On ${eur(b.P)} over ${b.y} years, with the guide's example rates.</p></div>
    <div class="cols"><div><span>STANDARD RATE</span><b>${D.rates.standard.toFixed(1)}%</b><em>${eur(b.a.pay)} a month</em><em>${eur(b.a.total)} interest</em></div>
    <div class="mid"><span>BONIFIED RATE</span><b>${D.rates.bonified.toFixed(1)}%</b><em>${eur(b.b.pay)} a month</em><em>${eur(b.b.total)} interest</em></div>
    <div class="sv"><span>INTEREST SAVED</span><b>${eur(b.save)}</b><em>minus the bank's policy: ${eur(b.cost[0])} to ${eur(b.cost[1])} over ${b.y} years</em></div></div>
    <div class="vd" style="--c:${b.lvl[1]}"><span>${b.lvl[0]}</span><p>${b.net[1] < 0 ? 'The policy costs more than the rate saves.' : b.net[0] > 0 ? 'Even at the top of the premium range, you come out ahead.' : 'It depends on your premium: between ' + eur(b.net[0]) + ' and ' + eur(b.net[1]) + ' overall.'} Your own age and health set the premium, so we compare it with the bank's quote on your call.</p></div></div>`;
}
function checklist(s) {
  const L = [], add = (ph, id, t) => L.push({ ph, id, t });
  if (owns(s)) { add(0, 'value', 'Get the rebuild value, not the sale price'); if (flat(s)) add(0, 'comm', 'Ask for the community policy'); }
  if (mortgaged(s)) { add(0, 'bon', 'Compare the bank’s policy with the rate it saves'); add(0, 'escr', 'Read the bonification terms before the notary'); }
  if (nonEU(s)) add(0, 'visa', 'Visa health cover, paid annually, 8 to 10 weeks before the consulate');
  if (owns(s)) add(1, 'start', mortgaged(s) ? 'Cover starts on completion day' : 'Cover starts on completion day; the invoice goes to the notary');
  else add(1, 'cont', 'Contents cover from the day you move in');
  if (has(s, 'bring', 'car')) add(1, 'car', 'Car insurance before you drive');
  if (has(s, 'bring', 'dog')) add(1, 'dog', 'Dog liability cover');
  if (has(s, 'bring', 'valuables')) add(1, 'val', 'List valuables by name');
  add(2, 'review', 'Review values and limits each year');
  if (s.use === 'second') add(2, 'empty', 'Check the empty-home clause before you leave');
  if (s.use === 'let') add(2, 'let', 'Tell your insurer the home is rented out');
  add(2, 'renew', 'Diary every renewal date');
  return L;
}
function checkHtml(s) {
  const L = checklist(s), chk = s.chk || {}, done = L.filter(x => chk[x.id]).length, pct = L.length ? Math.round(done / L.length * 100) : 0, R = 40, C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 100 100" class="ring"><circle cx="50" cy="50" r="${R}" fill="none" stroke="#F3DDCF" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#2E7D4F" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#441106">${pct}%</text></svg>`;
  const ph = [[owns(s) ? 'Before you sign' : 'Before you move', '#E8701A'], [owns(s) ? 'Completion and moving in' : 'Moving in', '#441106'], ['Every year', '#2E7D4F']];
  return { pct, html: `<div class="ip-chk"><div class="top">${ring}<div><span class="k">YOUR INSURANCE CHECKLIST</span><b>${L.length} steps to being covered</b><p>Tick them off as you go.</p></div></div>
    <div class="cols">${ph.map((p, i) => `<div style="--c:${p[1]}"><h4>${p[0]}</h4>${L.filter(x => x.ph === i).map(x => `<button type="button" class="cb" data-act="inschk" data-id="${x.id}" aria-pressed="${!!chk[x.id]}"><i></i><span>${H.esc(x.t)}</span></button>`).join('')}</div>`).join('')}</div></div>` };
}
function glossary() {
  const G2 = [['Continente', 'The building itself'], ['Contenido', 'Your belongings'], ['Regla proporcional', 'Under-insured, under-paid'], ['Consorcio', 'Covers earthquakes and floods'], ['Carencia', 'A waiting period'], ['Escritura', 'The deed, with the bank’s terms']];
  return `<div class="ip-glo">${G2.map((x, i) => `<div style="--c:${['#E8701A', '#441106', '#B3261E', '#5B8DB8', '#B7791F', '#2E7D4F'][i]}"><b>${H.esc(x[0])}</b><span>${H.esc(x[1])}</span></div>`).join('')}</div>`;
}
function consorcio() {
  return `<div class="ip-cons"><i>${ART.storm}</i><div><b>Earthquakes and floods</b><p>Catastrophic risks are typically covered by the Consorcio de Compensación de Seguros, a government body funded by a small surcharge on every policy. Your home policy is how you are covered by it.</p></div></div>`;
}
function planBanner(c) {
  return `<div class="ip-plan"><img src="${SRC('MSP-guide-plan.jpg')}" alt=""><div><span class="k">YOUR INSURANCE IS ONE CHAPTER</span><h3>Put it in your whole Spain plan.</h3><p>Your cover alongside your visa, places, homes and costs, in one plan. About 3 minutes.</p><a class="btn msp-open" href="${H.esc(c.planUrl)}">Build My Spain Plan</a></div></div>`;
}

/* ---------- live preview beside every question ---------- */
function preview(s) {
  const keys = ['from', 'home', 'type', 'use', 'loan', 'bring', 'who', 'stage'].filter(k => (k !== 'use' || owns(s)) && (k !== 'loan' || mortgaged(s)) && (k !== 'type' || !!s.home));
  const done = keys.filter(k => Array.isArray(s[k]) ? s[k].length : !!s[k]).length, pct = Math.round(done / keys.length * 100), R = 40, C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 100 100" style="width:62px;height:62px"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#fff">${pct}%</text></svg>`;
  const L = s.home ? policies(s) : [], cnt = k => L.filter(x => x.st === k).length;
  return `<aside class="ip-prev"><div class="pv-h"><span class="k">YOUR INSURANCE STACK IS TAKING SHAPE</span>${ring}</div>
    ${L.length ? `<div class="pv-n"><span style="background:#B3261E">${cnt('must')} must</span><span style="background:#E8701A">${cnt('should')} should</span><span style="background:#5B8DB8">${cnt('think') + cnt('check')} to check</span></div>` : '<span class="pv-v">ANSWER TO BUILD YOUR STACK</span>'}
    <div class="pv-g">${L.map(p => `<div><i>${ART[p.id === 'pet' ? (has(s, 'bring', 'dog') ? 'dog' : 'cat') : p.id]}</i><span><b>${H.esc(p.name.replace(/ \(.*\)/, ''))}</b><em style="color:${ST[p.st][1] === '#441106' ? '#fff' : ''}">${ST[p.st][0]}</em></span></div>`).join('') || `<div class="q"><i>${ART.building}</i><span><b>Your home</b><em>Waiting for your answer</em></span></div><div class="q"><i>${ART.life}</i><span><b>You and your family</b><em>Waiting for your answer</em></span></div>`}</div>
    <p class="pv-f">Your result colours each policy on your home, with what it covers, what it costs and what to check.</p></aside>`;
}
const wrapQ = (s, html) => `<div class="ip-q2"><div class="mn">${html}</div>${preview(s)}</div>`;

/* ---------- question helpers ---------- */
function pics(U, key, list, map) {
  return `<div class="opts ip-pics">${list.map(o => map[o[0]] ? U.opt(key, o[0], o[1], o[2] || '', 'photo pic', `<i class="ph" style="background-image:url(${SRC(map[o[0]])})"></i>`) : U.opt(key, o[0], o[1], o[2] || '')).join('')}</div>`;
}
function icons(U, key, list, art) { return `<div class="opts ip-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'ip-ic', `<em class="g">${ART[art ? o[3] : o[0]] || ''}</em>`)).join('')}</div>`; }
function multi(s, key, list) {
  const arr = s[key] || [];
  return `<div class="opts ip-icons${list.length === 6 ? ' six' : ''}">${list.map(o => `<button type="button" class="opt ip-ic" data-m="${key}" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${ART[o[0]]}</em><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>`;
}
function trail(s, upto) {
  const N = { from: { us: 'US passport', uk: 'UK passport', eu: 'EU passport', other: 'Other passport' }, home: { rent: 'Renting', mortgage: 'Mortgage', cash: 'Cash buyer', own: 'Already own' }, type: { apartment: 'Apartment', house: 'House or villa', finca: 'Finca' }, use: { main: 'Main home', second: 'Part of the year', let: 'Rented out' } };
  const out = []; for (const k of ['from', 'home', 'type', 'use']) { if (k === upto) break; if (s[k] && N[k][s[k]]) out.push(N[k][s[k]]); }
  if (s.loan && upto !== 'loan' && ['bring', 'who', 'stage'].includes(upto)) out.push(eur(s.loan) + ' loan');
  return out.length ? `<div class="ip-trail"><span>Your answers so far</span>${out.map(x => `<i>${H.esc(x)}</i>`).join('')}</div>` : '';
}

const CSS = `
§ .ip-q2{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}
@media (max-width:900px){§ .ip-q2{grid-template-columns:minmax(0,1fr)}}
§ .ip-prev{background:var(--brown);color:#fff;padding:14px;position:sticky;top:12px}
@media (max-width:900px){§ .ip-prev{position:static}}
§ .ip-prev .pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
§ .ip-prev .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);max-width:150px}
§ .ip-prev .pv-v{display:inline-block;margin:8px 0 10px;background:rgba(255,255,255,.12);font-size:11px;font-weight:800;letter-spacing:.08em;padding:5px 9px}
§ .ip-prev .pv-n{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0 10px}§ .ip-prev .pv-n span{font-size:11px;font-weight:800;padding:4px 7px;letter-spacing:.04em}
§ .ip-prev .pv-g{display:grid;gap:5px}
§ .ip-prev .pv-g>div{display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.08);padding:5px 8px}
§ .ip-prev .pv-g>div.q{opacity:.6}
§ .ip-prev .pv-g i{flex:0 0 26px;height:26px;display:block}§ .ip-prev .pv-g i svg{width:100%;height:100%}
§ .ip-prev .pv-g b{display:block;font-size:12px}§ .ip-prev .pv-g em{display:block;font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.06em;color:#F3DDCF}
§ .ip-prev .pv-f{margin:10px 0 0;font-size:12px;color:#F3DDCF;line-height:1.45}
§ .ip-trail{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
§ .ip-trail span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);margin-right:4px;text-transform:uppercase}
§ .ip-trail i{font-style:normal;background:var(--brown);color:#fff;font-size:12px;font-weight:700;padding:5px 10px}
§ .ip-pics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
§ .ip-pics .opt.pic{min-height:170px}
§ .ip-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
§ .ip-pics .opt.pic b,§ .ip-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
§ .ip-icons{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
§ .ip-icons.six{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:600px){§ .ip-icons.six{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .opt.ip-ic{align-items:center;text-align:center;padding:20px 12px 16px;gap:6px;transition:transform .15s,box-shadow .15s}
§ .opt.ip-ic .g{display:block;width:60px;height:60px;margin-bottom:4px}§ .opt.ip-ic .g svg{width:100%;height:100%}
§ .opt.ip-ic:hover,§ .opt.pic:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
§ .opt.ip-ic[aria-pressed="true"]{border:2px solid var(--orange);padding:19px 11px 15px;background:#FFF7F0}
§ .ip-top{margin:0 0 18px}
§ .ip-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:22px;align-items:center;background:linear-gradient(120deg,var(--brown) 0%,#6A2A12 70%,#8E3D16 100%);color:#fff;padding:22px 26px}
§ .ip-hero .vb{display:inline-block;color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 10px;margin-bottom:8px;background:var(--c)}
§ .ip-hero h2{margin:0 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .ip-hero p{margin:0;color:#F3DDCF;font-size:14px}
§ .ip-hero .lg{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}§ .ip-hero .lg span{font-size:11px;font-weight:800;letter-spacing:.06em;padding:4px 8px;background:var(--c)}
§ .ip-house{width:100%;height:auto;background:#FBF6F2;display:block}
@media (max-width:760px){§ .ip-hero{grid-template-columns:minmax(0,1fr);padding:18px}}
§ .ip-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 0}
§ .ip-stats div{background:#fff;border:1px solid var(--rule);border-top:4px solid var(--c);padding:12px 14px}
§ .ip-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .ip-stats b{display:block;font-size:26px;color:var(--brown);font-family:var(--display);margin:2px 0}
§ .ip-stats em{font-style:normal;font-size:12px;color:var(--grey)}
@media (max-width:700px){§ .ip-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .ip-h{margin:26px 0 4px;font-size:24px;color:var(--brown);font-family:var(--display)}
§ .ip-lead{margin:0 0 12px;font-size:13.5px;color:var(--grey)}
§ .ip-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
§ .ip-c{background:#fff;border:1px solid var(--rule);display:flex;flex-direction:column}
§ .ip-c .h{display:flex;align-items:center;gap:10px;background:var(--tc);padding:12px 14px}
§ .ip-c .h .ic{flex:0 0 44px;height:44px;display:block}§ .ip-c .h .ic svg{width:100%;height:100%}
§ .ip-c .h .no{font-size:13px;font-weight:800;color:rgba(255,255,255,.8)}
§ .ip-c .h .chipx{margin-left:auto;background:#fff;color:var(--tc);font-size:10px;font-weight:800;letter-spacing:.08em;padding:4px 8px;white-space:nowrap}
§ .ip-c h3{margin:12px 14px 0;font-size:18px;color:var(--brown);font-family:var(--display)}
§ .ip-c .wy{margin:4px 14px 0;font-size:13px;color:var(--ink)}
§ .ip-c ul{list-style:none;margin:10px 14px 0;padding:10px 12px;background:#FBF6F2}
§ .ip-c li{font-size:12.5px;color:var(--ink);padding:3px 0 3px 18px;position:relative;line-height:1.4}
§ .ip-c li::before{content:"\\2713";position:absolute;left:0;top:3px;color:var(--tc);font-weight:900;font-size:12px}
§ .ip-c .pr{display:flex;justify-content:space-between;align-items:baseline;margin:10px 14px 0;border-top:1px dashed var(--rule);padding-top:8px}
§ .ip-c .pr span{font-size:10px;letter-spacing:.12em;font-weight:700;color:var(--grey)}§ .ip-c .pr b{font-size:15px;color:var(--brown)}
§ .ip-go{margin:12px 14px 14px;margin-top:auto;background:var(--orange);color:#fff;border:0;padding:11px 12px;font-weight:700;font-size:14px;text-align:center;text-decoration:none;cursor:pointer;font-family:inherit}
§ .ip-c ul+.ip-go,§ .ip-c .pr+.ip-go{margin-top:12px}
§ .ip-go.dark{background:var(--brown)}§ .ip-go:hover{filter:brightness(.92)}
§ .ip-rule{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:20px;background:#fff;border:2px solid var(--brown);padding:18px 20px;margin-top:12px}
@media (max-width:760px){§ .ip-rule{grid-template-columns:minmax(0,1fr)}}
§ .ip-rule .k,§ .ip-bon .k,§ .ip-chk .k,§ .ip-plan .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
§ .ip-rule h3,§ .ip-bon h3{margin:4px 0 6px;font-size:22px;color:var(--brown);font-family:var(--display)}
§ .ip-rule p{font-size:13.5px;color:var(--ink);margin:0}
§ .ip-rule .bt{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
§ .ip-rule .bt button{border:2px solid var(--brown);background:#fff;color:var(--brown);font-weight:800;font-size:13px;padding:8px 10px;cursor:pointer;font-family:inherit}
§ .ip-rule .bt button[aria-pressed="true"]{background:var(--brown);color:#fff}
§ .ip-rule .bars{display:grid;grid-template-columns:1fr 1fr;gap:12px;height:170px;align-items:end}
§ .ip-rule .bars>div{display:flex;flex-direction:column;justify-content:flex-end;height:100%;text-align:center}
§ .ip-rule .bars span{font-size:10px;letter-spacing:.12em;font-weight:800;color:var(--grey);order:3;margin-top:4px}
§ .ip-rule .bars i{display:block;background:#441106;transition:height .3s}§ .ip-rule .bars .p i{background:#2E7D4F}
§ .ip-rule .bars b{font-size:18px;color:var(--brown);order:-1;margin-bottom:4px}
§ .ip-rule .r p{margin:10px 0 0;font-weight:800;font-size:14px}§ .ip-rule .r p.bad{color:#B3261E}§ .ip-rule .r p.ok{color:#2E7D4F}
§ .ip-bon{background:var(--cream);border-left:6px solid var(--orange);padding:18px 20px;margin-top:12px}
§ .ip-bon .hd p{margin:0;font-size:13.5px;color:var(--grey)}
§ .ip-bon .cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
@media (max-width:700px){§ .ip-bon .cols{grid-template-columns:minmax(0,1fr)}}
§ .ip-bon .cols>div{background:#fff;padding:12px 14px;border-top:4px solid #9A8579}
§ .ip-bon .cols>div.mid{border-top-color:var(--orange)}§ .ip-bon .cols>div.sv{background:var(--brown);border-top-color:var(--brown);color:#fff}
§ .ip-bon .cols span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .ip-bon .cols b{display:block;font-size:28px;font-family:var(--display);color:var(--brown);margin:2px 0}
§ .ip-bon .cols em{display:block;font-style:normal;font-size:12.5px;color:var(--ink)}
§ .ip-bon .cols .sv span,§ .ip-bon .cols .sv b,§ .ip-bon .cols .sv em{color:#fff}
§ .ip-bon .vd{display:flex;gap:12px;align-items:center;margin-top:12px;background:#fff;padding:12px 14px;border:2px solid var(--c)}
§ .ip-bon .vd span{background:var(--c);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;padding:5px 9px;white-space:nowrap}
§ .ip-bon .vd p{margin:0;font-size:13px;color:var(--ink)}
@media (max-width:600px){§ .ip-bon .vd{flex-direction:column;align-items:flex-start}}
§ .ip-chk .top{display:flex;gap:16px;align-items:center;background:var(--cream);border-left:6px solid #2E7D4F;padding:12px 16px;margin-bottom:12px}
§ .ip-chk .ring{width:84px;height:84px;flex:0 0 84px}
§ .ip-chk .top b{display:block;font-size:20px;color:var(--brown);font-family:var(--display)}§ .ip-chk .top p{margin:2px 0 0;font-size:13px}
§ .ip-chk .cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
@media (max-width:760px){§ .ip-chk .cols{grid-template-columns:minmax(0,1fr)}}
§ .ip-chk .cols>div{background:#fff;border:1px solid var(--rule);border-top:5px solid var(--c);padding:10px 12px}
§ .ip-chk h4{margin:0 0 4px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--c)}
§ .ip-chk .cb{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:none;border:0;border-top:1px dashed var(--rule);padding:8px 0;font-size:13px;color:var(--ink);cursor:pointer;font-family:inherit}
§ .ip-chk .cb i{flex:0 0 18px;height:18px;border:2px solid #C9B8AC;background:#fff;display:flex;align-items:center;justify-content:center}
§ .ip-chk .cb[aria-pressed="true"] span{color:#7a5a4e;text-decoration:line-through}
§ .ip-chk .cb[aria-pressed="true"] i{background:#2E7D4F;border-color:#2E7D4F}
§ .ip-chk .cb[aria-pressed="true"] i::after{content:"\\2713";color:#fff;font-size:12px;font-weight:900}
§ .ip-glo{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
§ .ip-glo>div{background:var(--c);color:#fff;padding:14px}
§ .ip-glo b{display:block;font-size:17px;font-family:var(--display);font-style:italic}§ .ip-glo span{font-size:12.5px;color:rgba(255,255,255,.9)}
§ .ip-cons{display:flex;gap:14px;align-items:center;background:#fff;border:2px solid #5B8DB8;padding:14px;margin-top:10px}
§ .ip-cons i{flex:0 0 52px;height:52px;display:block}§ .ip-cons i svg{width:100%;height:100%}
§ .ip-cons b{display:block;color:#2F5F8A;font-size:16px}§ .ip-cons p{margin:3px 0 0;font-size:13px;color:var(--ink)}
§ .ip-plan{display:grid;grid-template-columns:140px minmax(0,1fr);gap:22px;align-items:center;background:var(--brown);color:#fff;padding:20px 24px}
§ .ip-plan img{width:140px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-3deg)}
§ .ip-plan h3{margin:4px 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .ip-plan p{color:#F3DDCF;margin:0 0 14px;font-size:14px}§ .ip-plan .btn{color:#fff;text-decoration:none}
@media (max-width:600px){§ .ip-plan{grid-template-columns:90px minmax(0,1fr);padding:16px}§ .ip-plan img{width:90px}§ .ip-plan h3{font-size:20px}}
§ .ip-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
§ .ip-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .ip-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
§ .ip-watch b{display:block;font-size:15px;color:var(--brown)}§ .ip-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}
`.split('§').join(SEL);
(function () { try { if (!document.getElementById('ip-css')) { const st = document.createElement('style'); st.id = 'ip-css'; st.textContent = CSS; document.head.appendChild(st); } } catch (e) {} })();

/* ---------- analyse ---------- */
function analyse(s, c) {
  const L = policies(s), cnt = k => L.filter(x => x.st === k).length, must = cnt('must'), should = cnt('should'), chk = cnt('check') + cnt('think');
  const ck = checkHtml(s);
  const W = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const V = must >= 1 ? [must + (must > 1 ? ' MUST-HAVE POLICIES' : ' MUST-HAVE POLICY'), must >= 3 ? '#B3261E' : '#E8701A'] : ['NOTHING COMPULSORY', '#2E7D4F'];
  const cap = x => String(x).replace(/^./, y => y.toUpperCase());
  const short = p => p.name.replace(/\s*\(.*\)$/, '').replace(/^./, y => y.toLowerCase()), andJoin = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
  const mustL = L.filter(x => x.st === 'must'), rest = L.length - mustL.length;
  const vt = must ? cap(`start with ${andJoin(mustL.map(short))}${rest ? `, then ${W[rest] || rest} more to look at` : ''}`) : `Nothing compulsory, but ${W[should + chk] || should + chk} policies worth a look`;
  const title = must ? `${must} you must have, ${should} you should, ${chk} to check` : `${should} you should have and ${chk} to check`;
  const lowAnnual = L.reduce((a, p) => a + (p.price && p.st !== 'think' ? p.price[0] : 0), 0), highAnnual = L.reduce((a, p) => a + (p.price && p.st !== 'think' ? p.price[1] : 0), 0);
  const why = [], watch = [];
  if (mortgaged(s)) why.push(['q', 'With a mortgage, buildings cover is required. The bank will also offer its own life insurance for a lower rate: compare the two.']);
  if (owns(s) && !mortgaged(s)) why.push(['ok', 'Without a mortgage, home insurance is not compulsory by law, but it is strongly recommended.']);
  if (s.home === 'rent') why.push(['ok', 'Renting, your landlord insures the building. Your belongings and your liability are yours to cover.']);
  if (owns(s)) why.push(['q', 'Spanish policies split the building (continente) from your belongings (contenido). Insure the rebuild value, or the proportionality rule cuts every claim.']);
  if (nonEU(s)) why.push(['q', 'Your visa needs private health cover with no co-payments and no waiting periods. The Health Cover Finder checks it.']);
  why.push(['ok', 'Earthquakes and floods are covered through the Consorcio de Compensación de Seguros, via a surcharge on every policy.']);
  if (owns(s)) watch.push(['Under-insurance', 'Insure for half the rebuild value and a claim pays about half. Get the value checked before you sign.']);
  if (mortgaged(s)) watch.push(['The bonification terms', 'If your rate discount depends on the bank’s policy, cancelling it later can raise your rate. Read the escritura first.']);
  if (s.use === 'second') watch.push(['Empty for months', 'Many policies limit cover when a home is empty for long periods. Check before you leave.']);
  if (s.use === 'let') watch.push(['Tell your insurer', 'A home insured as your own and let to guests can leave a claim unpaid.']);
  if (s.from === 'us' || s.from === 'other') watch.push(['Your home-country policies', 'US and other home policies rarely cover a home in Spain. Life policies can sometimes be assigned to a Spanish loan, but banks often refuse.']);
  watch.push(['Travel insurance', 'It covers emergencies only. It never meets visa rules.']);
  const stats = [['MUST HAVE', String(must), must ? 'Required by law, lender or visa' : 'Nothing compulsory', '#B3261E'], ['SHOULD HAVE', String(should), 'Strongly recommended', '#E8701A'], ['TO CHECK', String(chk), 'Worth a look', '#5B8DB8'], [lowAnnual ? 'HOME COVER, A YEAR' : 'POLICIES', lowAnnual ? eur(lowAnnual) + '+' : String(L.length), lowAnnual ? 'Indicative, up to ' + eur(highAnnual) : 'On your plan', '#441106']];
  const key = s.stage === 'buying' && owns(s) ? { label: 'COVER FROM', text: 'Completion day', sub: 'Your lender or notary will ask for it', state: 'soon' } : { label: 'START WITH', text: L[0].name.replace(/ \(.*\)/, ''), sub: ST[L[0].st][0].toLowerCase().replace(/^./, x => x.toUpperCase()) };
  const topHtml = `<div class="ip-top"><div class="ip-hero" style="--c:${V[1]}"><div><span class="vb">${V[0]}</span><h2>${H.esc(title)}.</h2><p>${owns(s) ? (flat(s) ? 'Your apartment' : s.type === 'finca' ? 'Your finca' : 'Your home') + (mortgaged(s) ? ', your mortgage' : '') : 'Your rental'}${has(s, 'bring', 'car') ? ', your car' : ''}${has(s, 'bring', 'dog') ? ', your dog' : ''} and you, each policy numbered on the picture.</p>
    <div class="lg">${Object.keys(ST).filter(k => cnt(k)).map(k => `<span style="--c:${ST[k][1]}">${ST[k][0]}</span>`).join('')}</div></div>${house(s, L)}</div>
    <div class="ip-stats">${stats.map(x => `<div style="--c:${x[3]}"><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2])}</em></div>`).join('')}</div>
    <h2 class="ip-h">Your insurance stack</h2><p class="ip-lead">Most important first. Each card says why, what it covers, and who sorts it.</p>${cardsHtml(s, L, c)}
    ${owns(s) ? `<h2 class="ip-h">Insure the right value</h2>${rule(s)}` : ''}
    ${mortgaged(s) ? `<h2 class="ip-h">The bank's life insurance</h2>${bonHtml(s)}` : ''}
    <h2 class="ip-h">Your steps</h2>${ck.html}</div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul style="list-style:none;margin:10px 0 12px;padding:0;display:grid;gap:6px">${[owns(s) ? 'The rebuild value checked, so claims pay in full' : 'Contents and liability cover in English', mortgaged(s) ? 'The bank’s policy compared with the rate it saves' : 'Quotes from Spanish insurers, side by side', nonEU(s) ? 'Visa health cover that the consulate accepts' : 'Health cover for your situation', 'Every renewal date in one place'].map(x => `<li style="background:#FFF7F0;border-left:4px solid var(--orange);padding:8px 10px;font-size:13.5px">${H.esc(x)}</li>`).join('')}</ul>`, highlight: 'One review, every policy', highlightSub: 'Insurance Made Simple: fixed quote agreed on your call.' };
  const steps = [
    { title: 'Book an Insurance Call', text: 'A specialist reviews the cover you need for your visa, home and mortgage, and compares the market for you.', url: c.callUrl, button: 'Book an Insurance Call', primary: true },
    { title: 'Read Insurance Made Simple', text: 'Visa health cover, home cover and bank insurance, in one guide.', url: c.guideUrl, button: 'Read the guide', guide: 'Insurance Made Simple' },
    { cross: 'health' }, mortgaged(s) ? { cross: 'mortgages' } : owns(s) ? { cross: 'buying' } : { cross: 'rental' },
    { title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your insurance plan sits in My Hub with your other results, and every renewal date once we start.' : 'My Hub is opening by invitation. Request early access to keep your insurance plan there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub },
    { title: 'Build your whole Spain plan', text: 'Your cover alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
  ];
  return {
    verdict: { label: V[0], title: vt, colour: V[1] },
    summary: title + '.',
    figures: fig, keyDate: key, why, watch, topHtml,
    watchHtml: `<div class="ip-watch">${watch.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`,
    extraCards: [
      { title: 'WORDS YOU WILL MEET', html: glossary() + consorcio() },
      { title: 'MY SPAIN PLAN', html: planBanner(c) }],
    emailExtras: [{ title: 'YOUR INSURANCE STACK', items: L.map(p => ST[p.st][0] + ': ' + p.name) }],
    steps,
    sample: [['MUST HAVE', must ? L.filter(x => x.st === 'must').map(x => x.name).join(', ') : 'None for now'], ['SHOULD HAVE', should ? L.filter(x => x.st === 'should').map(x => x.name).join(', ') : 'None for now'], ['TO CHECK', chk ? chk + ' more worth a look' : 'Nothing else'], ['STATUS', V[0], 'o']],
    card: { figure: String(L.length), after: ' policies', sub: must + ' required' },
    fine: 'Premiums are indicative ranges from us.sandtons.com and depend on the property, its value, your age and your health. The bonified-rate example uses the guide’s 2.5% and 3.0% rates. Rules from Insurance Made Simple, October 2026. Not legal or financial advice. Version ' + D.version + ', ' + D.asOf + '. ' + D.status + '.',
    fields: { from: s.from, home: s.home || '', type: s.type || '', use: s.use || '', loan: s.loan || '', term: s.term || '', bring: (s.bring || []).join(','), who: s.who || '', stage: s.stage || '', must, should, check: chk, policies: L.map(p => p.id).join(','), checklist: ck.pct }
  };
}

T.define({
  id: 'insurance', anchor: 'insurance-check', name: 'Insurance Planner', label: 'INSURANCE PLANNER', resultLabel: 'YOUR INSURANCE PLAN',
  category: 'Insurance', heroImg: 'INS-01-hero.jpg', guideCover: 'MSP-guide-insurance.jpg', goLine: 'Here is every policy, in the order that matters.', heroPos: '55% 30%', resultPos: '55% 30%',
  heroTitle: 'Every Policy You Need in Spain, Sorted.', startCta: 'Plan My Insurance', time: 'About 1 minute.',
  askResult: ['Do I have to take the bank’s life insurance?', 'Can Sandtons review my policies?'],
  ticks: [['Must have, should have', 'Every policy, colour coded on your home.'], ['The bank’s offer', 'Is the lower rate worth the policy?'], ['Under-insured?', 'See what a claim would really pay.']],
  cardLine: 'Home, contents, mortgage, car and pets: what you must have and what is worth it.', cardCta: 'Plan My Insurance',
  defaultCall: 'https://scheduler.zoom.us/sandtons/insurance-made-simple-spain-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Insurance-Made-Simple-October-2026.pdf',
  data: D,
  fresh: () => ({ home: null, type: null, use: null, loan: null, term: 20, bring: [], who: null, stage: null, rp: 50, chk: {} }),
  carry(s, m) {
    let n = 0;
    if (m.who && !s.who) { s.who = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'family'; n++; }
    return n;
  },
  onPick(s, k, v) {
    if (k === 'home' && !owns(s)) { s.use = null; }
    if (k === 'bring') { const a = s.bring || []; if (a.includes('none') && a.length > 1) s.bring = a[a.length - 1] === 'none' ? ['none'] : a.filter(x => x !== 'none'); }
  },
  onAct(act, s, root, b, CFG, render) {
    if (act !== 'inschk' && act !== 'insrp') return false;
    if (act === 'insrp') s.rp = +b.dataset.v;
    else { s.chk = Object.assign({}, s.chk || {}); const id = b.dataset.id; s.chk[id] = !s.chk[id]; }
    const y = window.scrollY; render(); window.scrollTo(0, y); return true;
  },
  steps: [
    { id: 'from', ask: ['Does my home insurance work in Spain?', 'Do I need insurance for my visa?'], title: 'Which passport will you move on?', sub: 'It decides whether your visa needs its own policy.', body: (s, U) => wrapQ(s, pics(U, 'from', H.FROM, IMG.from)), ok: s => !!s.from },
    { id: 'home', ask: ['Is home insurance compulsory in Spain?', 'Does my landlord insure my things?'], title: 'Where will you live?', sub: 'Owners, buyers with a mortgage and tenants each need different cover.', body: (s, U) => wrapQ(s, trail(s, 'home') + pics(U, 'home', HOME, IMG.home)), ok: s => !!s.home },
    { id: 'type', ask: ['What does community insurance cover?', 'Do fincas cost more to insure?'], title: 'What kind of home?', sub: 'Apartments share a community policy. Rural homes carry more risk.', body: (s, U) => wrapQ(s, trail(s, 'type') + pics(U, 'type', TYPE, IMG.type)), ok: s => !!s.type },
    { id: 'use', ask: ['Is my home covered when I am away?', 'Do I need insurance for a holiday rental?'], title: 'How will you use it?', sub: 'Empty homes and let homes need the right wording.', skip: s => !owns(s), body: (s, U) => wrapQ(s, trail(s, 'use') + icons(U, 'use', USE)), ok: s => !!s.use },
    { id: 'loan', ask: ['Do I have to take the bank’s life insurance?', 'Can I use my own life policy?'], title: 'How big is the mortgage?', sub: 'We weigh the bank’s lower rate against the cost of its life insurance.', skip: s => !mortgaged(s),
      body: (s, U) => wrapQ(s, trail(s, 'loan') + U.money('loan', 'Mortgage amount', '300,000', [150000, 250000, 300000, 400000, 600000]) + U.sub('Over how many years?', U.opts('term', [[15, '15 years'], [20, '20 years'], [25, '25 years'], [30, '30 years']], true))), ok: s => +s.loan > 0 },
    { id: 'bring', ask: ['Is car insurance compulsory?', 'Do dogs need insurance in Spain?'], title: 'What else needs cover?', sub: 'Choose any that apply.', body: (s, U) => wrapQ(s, trail(s, 'bring') + multi(s, 'bring', BRING)), ok: s => (s.bring || []).length > 0 },
    { id: 'who', ask: ['Do I need life insurance in Spain?', 'Can life cover pay inheritance tax?'], title: 'Who depends on you?', sub: 'It decides whether life cover is worth a look.', body: (s, U) => wrapQ(s, icons(U, 'who', WHO)), ok: s => !!s.who },
    { id: 'stage', ask: ['When does my cover need to start?', 'Can I switch insurer later?'], title: 'Where are you with your move?', sub: 'It sets what to do first.', body: (s, U) => wrapQ(s, icons(U, 'stage', STAGE, true)), ok: s => !!s.stage }
  ],
  analyse,
  examples: [
    { name: 'Lars and Kari', who: 'From Bergen, a villa in Altea let when they are away', img: 'MSP-13-persona-lars-kari.jpg?v=84', st: { from: 'eu', home: 'cash', type: 'house', use: 'let', bring: ['car'], who: 'partner', stage: 'here' } },
    { name: 'Rick and Donna', who: 'A golf villa in Benahavís, with a mortgage', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', home: 'mortgage', type: 'house', use: 'main', loan: 500000, term: 20, bring: ['car', 'valuables'], who: 'partner', stage: 'buying' } },
    { name: 'Gary and Siobhan', who: 'From Cork, a lock-up-and-leave apartment in Lanzarote', img: 'MSP-14-persona-gary-siobhan.jpg?v=84', st: { from: 'eu', home: 'mortgage', type: 'apartment', use: 'second', loan: 180000, term: 25, bring: ['none'], who: 'partner', stage: 'buying' } },
    { name: 'Ryan and Megan', who: 'From Vancouver, a finca near Ronda', img: 'MSP-20-persona-ryan-megan.jpg?v=84', st: { from: 'other', home: 'cash', type: 'finca', use: 'main', bring: ['dog', 'car'], who: 'partner', stage: 'moving' } },
    { name: 'Kevin and Laura', who: 'From Calgary, an off-plan apartment in Málaga', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', home: 'mortgage', type: 'apartment', use: 'main', loan: 280000, term: 30, bring: ['cat', 'office'], who: 'family', stage: 'buying' } },
    { name: 'Tom and Claire', who: 'Renting by the sea in Fuengirola first', img: 'MSP-12-persona-tom-claire.jpg?v=84', st: { from: 'uk', home: 'rent', type: 'apartment', bring: ['dog', 'car'], who: 'partner', stage: 'moving' } },
    { name: 'Sophie', who: 'From Ghent, renting in Las Palmas', img: 'MSP-16-persona-sophie.jpg?v=84', st: { from: 'eu', home: 'rent', type: 'apartment', bring: ['office'], who: 'me', stage: 'here' } }
  ]
});
})();
