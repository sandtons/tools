/* Settling-In Plan (S1.13): your first 90 days in Spain, week by week, from the day you land.
   For newcomers from any country. Follows Living in Spain Made Simple (October 2026) and us.sandtons.com/living-in-spain/.
   Ideas brought in from other countries: a week 1 / month 1 / month 3 timeline (Canada's newcomer checklists), a tickable plan saved on the device (Settli),
   a personalised task list by origin, family and home (101 Planners), and the settling-in curve with the "expat slump" in months 2 and 3. Everything runs in the browser. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H;
const SRC = f => (T.src ? T.src(f) : 'img/' + f);
const D = { version: '2026.1', asOf: 'November 2026', status: 'Pending review by Sandtons relocation specialists', hub: window.SANDTONS_HUB_URL };
const SEL = '.st-tool[data-tool="settle"]';
const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
const rng = (a, b) => a === b ? eur(a) : eur(a) + ' to ' + eur(b);
const isEU = s => s.from === 'eu';
const kids = s => s.who === 'family';
const adults = s => s.who === 'me' ? 1 : 2;
const empty = s => s.home === 'bought' || s.home === 'unfurn';
const has = (s, k, v) => (s[k] || []).includes(v);
const DAYIN = { soon: 0, m1: 15, m3: 60, long: 100 };
const dayIn = s => DAYIN[s.arr] == null ? 0 : DAYIN[s.arr];

const HOME = [['bought', 'A home we bought', 'Empty, everything to set up', 'MSP-H-new-build-homes.jpg'], ['unfurn', 'Renting, unfurnished', 'Our own furniture to find', 'MSP-H-city-suburbs.jpg'], ['furn', 'Renting, furnished', 'Move in with a suitcase', 'MSP-H-beachside.jpg'], ['temp', 'A temporary stay', 'While we look for a home', 'MSP-H-resort-style-living.jpg']];
const ARR = [['soon', 'Arriving soon', 'In the next month or two', 'plane'], ['m1', 'Just arrived', 'In the last month', 'land'], ['m3', 'Here 1 to 3 months', 'Getting there', 'cal'], ['long', 'Here longer', 'Still sorting things out', 'house']];
const WHO = [['me', 'Just me'], ['partner', 'With my partner'], ['family', 'With my family', 'Partner and children']];
const WORK = [['retire', 'Retired', 'Pensions or savings'], ['remote', 'Working remotely', 'For an employer or clients abroad'], ['job', 'A job in Spain', 'A Spanish employer'], ['own', 'Self-employed in Spain', 'Autónomo or a company']];
const CAR = [['buy', 'Buy one here', 'New or used'], ['lease', 'Lease one', 'Insurance and servicing included'], ['bring', 'Bring our own', 'Driving it or shipping it'], ['none', 'No car', 'Public transport and taxis']];
const LANG = [['none', 'None yet', 'Hola and gracias'], ['basic', 'The basics', 'Shops and cafés'], ['conv', 'Conversational', 'I can get by'], ['fluent', 'Fluent', 'No problem']];
const PRI = [['live', 'Lights, water, internet', 'A working home in week one'], ['furn', 'A furnished home', 'Beds to bookshelves'], ['papers', 'Paperwork done', 'Padrón, TIE, registrations'], ['health', 'Healthcare', 'A doctor and a health card'], ['car', 'Getting around', 'Car or transport'], ['friends', 'Friends and Spanish', 'A life, not just a house']];

/* ---------- the plan: phase 1 to 4 are weeks, 5 is month 2, 6 is month 3 ---------- */
const PH = [['Week 1', 'Get live and connected', '#B3261E'], ['Week 2', 'Turn empty into home', '#E8701A'], ['Week 3', 'Settle the family', '#B7791F'], ['Week 4', 'Get moving', '#2E7D4F'], ['Month 2', 'Paperwork done', '#5B8DB8'], ['Month 3', 'Feel at home', '#7A5A9E']];
function tasks(s) {
  const L = [], add = (ph, id, t, d, o) => L.push(Object.assign({ ph, id, t, d }, o || {}));
  if (s.home === 'furn' || s.home === 'temp') add(1, 'bills', 'Check which bills are in your name', 'Furnished rentals often include them, or leave them in the landlord’s name.', { cat: 'live' });
  else {
    add(1, 'elec', 'Electricity on', 'Choose the power (potencia): most homes need 3.45 to 4.6 kW. No installation certificate (boletín)? An electrician costs €100 to €300. Activation takes 5 to 10 working days, longer in August.', { cat: 'live', crit: 1, us: 1, cost: [80, 150], per: 'a month' });
    add(1, 'water', 'Water contract', 'Through the town hall or its water company. Transferring an existing contract is faster than a new connection.', { cat: 'live', crit: 1, us: 1, cost: [20, 40], per: 'a month' });
  }
  add(1, 'net', 'Fibre internet', 'Order before you land: installation takes 7 to 14 days.', { cat: 'live', us: 1, cost: [30, 60], per: 'a month' });
  add(1, 'sim', 'Spanish mobile number' + (adults(s) > 1 ? 's' : ''), 'Banks, doctors and delivery drivers all want a Spanish number.', { cat: 'live', cost: [20 * adults(s), 30 * adults(s)], per: 'a month' });
  add(1, 'padron', 'Padrón at the town hall', 'Register as soon as you have an address. It unlocks school places, public healthcare and most local services.', { cat: 'papers', crit: 1, us: 1 });
  if (!isEU(s)) add(1, 'tieb', 'Book your TIE fingerprint appointment', 'Appointments (cita previa) can take weeks in busy areas. Book the day you land.', { cat: 'papers', crit: 1, us: 1 });
  if (empty(s)) { add(2, 'furn', 'Furnish the home', 'Fast and affordable (€2,000 to €4,000+, in days), a curated style (€5,000 to €15,000 for 2 bedrooms, 4 to 6 weeks) or bespoke design (€25,000+, 6 to 12 weeks).', { cat: 'furn', us: 1 }); add(2, 'deliv', 'Deliveries and assembly', 'After the lights are on: never book furniture into a dark home.', { cat: 'furn', us: 1 }); }
  add(2, 'bank', 'Spanish bank account', 'With your passport and NIE. You need it for direct debits on every bill.', { cat: 'papers', crit: 1 });
  add(2, 'secure', 'Locks, alarm and home insurance', 'Contents cover from the day you move in.', { cat: 'furn', us: 1 });
  add(3, 'health', s.work === 'job' || s.work === 'own' ? 'Health card through social security' : 'Health cover and a doctor', s.work === 'job' || s.work === 'own' ? 'Register at your health centre once you are on social security.' : 'Your private policy card, or public cover with an S1. Find an English-speaking doctor near you.', { cat: 'health', crit: 1, us: 1, tool: 'health' });
  if (kids(s)) add(3, 'school', 'School start', 'Healthcare first: international schools often ask for proof of insurance. Public places need the padrón.', { cat: 'family', crit: 1, us: 1, tool: 'schools', cost: [0, 5000], per: 'deposits' });
  if (!isEU(s)) add(3, 'tie', 'TIE fingerprints', 'Within a month of arriving, at the police station, with your padrón and photos.', { cat: 'papers', crit: 1, us: 1 });
  else add(3, 'eureg', 'EU registration certificate', 'Within 3 months of arriving: proof of work, or of income and health cover.', { cat: 'papers', crit: 1, us: 1 });
  if (s.car === 'buy') add(4, 'car', 'Buy and register a car', 'Needs your NIE, padrón, passport and a Spanish bank account. Transfer tax 4% to 8%, paid within 30 days, then the DGT registration (about €55). ITV inspection if 4+ years old.', { cat: 'car', us: 1, cost: [5000, 15000], per: 'used car' });
  if (s.car === 'lease') add(4, 'car', 'Lease a car', '24 to 48 months, with insurance, servicing and roadside help. Needs your TIE or EU certificate and proof of income.', { cat: 'car', us: 1, cost: [300, 700], per: 'a month' });
  if (s.car === 'bring') add(4, 'car', 'Your own car on Spanish roads', 'Spanish insurance, and Spanish plates once you are resident.', { cat: 'car', us: 1 });
  if (s.car === 'none') add(4, 'transit', 'Transport passes', 'Monthly passes cost €30 to €55 in the big cities; long-distance trains link Madrid and Barcelona in about 2.5 hours.', { cat: 'car', cost: [30 * adults(s), 55 * adults(s)], per: 'a month' });
  if (s.car !== 'none') add(4, 'ins', 'Car insurance', 'Third party at least.', { cat: 'car', us: 1, cost: [600, 1200], per: 'a year' });
  if (s.work === 'job') add(5, 'ss', 'Social security number', 'Usually done by your employer. It brings public healthcare.', { cat: 'papers' });
  if (s.work === 'own') add(5, 'auto', 'Register as autónomo', 'Social security and tax registration before your first invoice.', { cat: 'papers', us: 1 });
  if (!isEU(s) && s.car !== 'none') add(5, 'lic', 'Driving licence plan', 'Most non-EU licences can be used for 6 months after you become resident, then must be exchanged (where Spain has an agreement) or replaced by passing the Spanish test.', { cat: 'car', crit: 1, us: 1 });
  add(5, 'gp', 'First doctor’s visit', 'Bring your records and a letter listing your medicines by generic name.', { cat: 'health' });
  add(5, 'mail', 'Mail forwarding and Correos', 'Redirect post from home and set up your Spanish address everywhere.', { cat: 'live', us: 1 });
  add(5, 'tax', 'Plan your first tax year', 'Spend more than 183 days in Spain and you become tax resident.', { cat: 'papers', tool: 'beckham' });
  if (s.lang !== 'fluent') add(5, 'class', 'Start a Spanish class', s.lang === 'none' ? 'Even 2 hours a week changes the first year.' : 'Move from getting by to chatting with the neighbours.', { cat: 'friends' });
  add(6, 'club', 'Join a club or group', 'Walking, padel, choir, volunteering: the fastest way out of the expat bubble.', { cat: 'friends' });
  add(6, 'trades', 'Your list of trusted tradespeople', 'An English-speaking plumber, electrician and handyman before you need them.', { cat: 'live', us: 1 });
  add(6, 'review', 'Review your bills', 'Check the power you contracted and your tariffs once you know your usage.', { cat: 'live', us: 1 });
  if (!isEU(s)) add(6, 'tiec', 'Collect your TIE card', 'About a month after the fingerprints.', { cat: 'papers' });
  add(6, 'embassy', 'Register with your embassy', 'So they can reach you in an emergency.', { cat: 'papers' });
  return L.map(x => Object.assign(x, { pri: (s.pri || []).includes(x.cat) }));
}

/* ---------- money for the first 90 days ---------- */
function budget(s) {
  const out = [];
  out.push(['Deposits and connection fees', 300, 450]);
  if (s.home === 'bought' || s.home === 'unfurn') out.push(['Furniture, fast and affordable', 2000, 4000]);
  else out.push(['Bits for the home', 200, 600]);
  if (s.car === 'buy') out.push(['A used car, with transfer tax', 5400, 16200]);
  if (s.car === 'lease') out.push(['Car lease, first 3 months', 900, 2100]);
  if (s.car !== 'none') out.push(['Car insurance, a year', 600, 1200]);
  if (s.car === 'none') out.push(['Transport passes, 3 months', 90 * adults(s), 165 * adults(s)]);
  if (kids(s)) out.push(['School deposits', 0, 5000]);
  const monthly = [[s.home === 'furn' || s.home === 'temp' ? 0 : 100, s.home === 'furn' || s.home === 'temp' ? 0 : 190], [30, 60], [20 * adults(s), 30 * adults(s)]];
  const mo = [monthly.reduce((a, x) => a + x[0], 0), monthly.reduce((a, x) => a + x[1], 0)];
  out.push(['Bills, 3 months', mo[0] * 3, mo[1] * 3]);
  return { lines: out, total: [out.reduce((a, x) => a + x[1], 0), out.reduce((a, x) => a + x[2], 0)], mo };
}

/* ---------- art ---------- */
const G = (d, bg) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${bg || '#FBF1EA'}"/>${d}</svg>`;
const ART = {
  plane: G('<path d="M9 28l30-12-8 20-6-7-6 5 1-7z" fill="#E8701A"/><path d="M25 29l14-13-17 11z" fill="#441106"/>'),
  land: G('<path d="M8 32h32" stroke="#441106" stroke-width="2.5"/><path d="M10 26l24-6 6 2-24 7z" fill="#E8701A"/><circle cx="24" cy="14" r="4" fill="#FFB547"/>'),
  cal: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><text x="24" y="33" font-size="9" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">90</text>'),
  house: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><path d="M24 34s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3.5-5 6.5-5 6.5z" fill="#fff"/>'),
  me: G('<circle cx="24" cy="17" r="6.5" fill="#E8701A"/><path d="M12 38c0-7 5-12 12-12s12 5 12 12" fill="#E8701A"/>'),
  partner: G('<circle cx="18" cy="17" r="5.5" fill="#E8701A"/><path d="M8 37c0-6 4-11 10-11s10 5 10 11" fill="#E8701A"/><circle cx="31" cy="17" r="5.5" fill="#441106"/><path d="M21 37c0-6 4-11 10-11s10 5 10 11" fill="#441106"/>'),
  family: G('<circle cx="14" cy="15" r="5" fill="#E8701A"/><path d="M5 34c0-6 4-10 9-10s9 4 9 10" fill="#E8701A"/><circle cx="34" cy="15" r="5" fill="#441106"/><path d="M25 34c0-6 4-10 9-10s9 4 9 10" fill="#441106"/><circle cx="24" cy="27" r="3.8" fill="#2E7D4F"/><path d="M17 42c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/>'),
  retire: G('<circle cx="24" cy="18" r="7" fill="#FFB547"/><path d="M8 32c5-4 11-4 16 0s11 4 16 0" stroke="#5B8DB8" stroke-width="3" fill="none"/>'),
  remote: G('<rect x="11" y="14" width="26" height="16" fill="#441106"/><rect x="13" y="16" width="22" height="12" fill="#5B8DB8"/><rect x="8" y="31" width="32" height="3" fill="#E8701A"/>'),
  job: G('<rect x="10" y="18" width="28" height="18" fill="#441106"/><rect x="19" y="13" width="10" height="6" fill="none" stroke="#441106" stroke-width="2.5"/><rect x="10" y="24" width="28" height="3" fill="#E8701A"/>'),
  own: G('<rect x="10" y="20" width="28" height="16" fill="#E8701A"/><path d="M8 21l4-8h24l4 8z" fill="#441106"/><rect x="21" y="27" width="6" height="9" fill="#441106"/>'),
  buy: G('<path d="M12 27l3-8h18l3 8z" fill="#441106"/><rect x="9" y="26" width="30" height="8" rx="2" fill="#E8701A"/><circle cx="16" cy="35" r="3.5" fill="#441106"/><circle cx="32" cy="35" r="3.5" fill="#441106"/>'),
  lease: G('<path d="M12 27l3-8h18l3 8z" fill="#441106"/><rect x="9" y="26" width="30" height="8" rx="2" fill="#5B8DB8"/><circle cx="16" cy="35" r="3.5" fill="#441106"/><circle cx="32" cy="35" r="3.5" fill="#441106"/><text x="24" y="16" font-size="7" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">/ MONTH</text>'),
  bring: G('<rect x="6" y="22" width="36" height="12" fill="#441106"/><path d="M14 22l3-6h12l3 6z" fill="#E8701A"/><circle cx="14" cy="36" r="3" fill="#441106"/><circle cx="34" cy="36" r="3" fill="#441106"/>'),
  none: G('<rect x="12" y="11" width="24" height="24" rx="3" fill="#2E7D4F"/><rect x="15" y="15" width="18" height="9" fill="#fff"/><circle cx="17" cy="30" r="2" fill="#fff"/><circle cx="31" cy="30" r="2" fill="#fff"/><path d="M15 38l3-3M33 38l-3-3" stroke="#441106" stroke-width="2"/>'),
  l0: G('<rect x="9" y="14" width="22" height="14" fill="#441106"/><text x="20" y="24.5" font-size="8" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">hola</text>'),
  l1: G('<rect x="9" y="12" width="22" height="14" fill="#441106"/><text x="20" y="22.5" font-size="8" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">hola</text><rect x="18" y="24" width="22" height="12" fill="#E8701A"/><text x="29" y="33" font-size="7" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">un café</text>'),
  l2: G('<path d="M9 14h20v12H17l-5 5v-5H9z" fill="#441106"/><path d="M39 20H21v12h11l5 5v-5h2z" fill="#E8701A"/>'),
  l3: G('<path d="M24 10l4 9 10 1-7.5 7 2 10-8.5-5-8.5 5 2-10L10 20l10-1z" fill="#E8701A"/>'),
  live: G('<path d="M24 9l-8 16h7l-3 14 12-18h-7l4-12z" fill="#FFB547" stroke="#441106" stroke-width="1.5"/>'),
  furn: G('<rect x="10" y="24" width="28" height="9" rx="2" fill="#E8701A"/><rect x="10" y="19" width="6" height="12" rx="2" fill="#441106"/><rect x="32" y="19" width="6" height="12" rx="2" fill="#441106"/>'),
  papers: G('<rect x="12" y="9" width="20" height="28" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M16 16h12M16 21h12M16 26h8" stroke="#E8701A" stroke-width="2"/><circle cx="31" cy="33" r="6" fill="#2E7D4F"/><path d="M28 33l2 2 4-4" stroke="#fff" stroke-width="1.8" fill="none"/>'),
  health: G('<rect x="20" y="11" width="8" height="26" fill="#B3261E"/><rect x="11" y="20" width="26" height="8" fill="#B3261E"/>'),
  car: G('<path d="M12 27l3-8h18l3 8z" fill="#441106"/><rect x="9" y="26" width="30" height="8" rx="2" fill="#2E7D4F"/><circle cx="16" cy="35" r="3.5" fill="#441106"/><circle cx="32" cy="35" r="3.5" fill="#441106"/>'),
  friends: G('<circle cx="17" cy="19" r="5" fill="#E8701A"/><circle cx="31" cy="19" r="5" fill="#7A5A9E"/><path d="M8 36c0-6 4-10 9-10s9 4 9 10M22 36c0-6 4-10 9-10s9 4 9 10" fill="#441106"/>')
};
const LICON = { none: 'l0', basic: 'l1', conv: 'l2', fluent: 'l3' };

/* ---------- results pieces ---------- */
function roadmap(s) {
  const L = tasks(s), chk = s.chk || {}, d = dayIn(s), curPh = d < 7 ? 1 : d < 14 ? 2 : d < 21 ? 3 : d < 30 ? 4 : d < 60 ? 5 : 6;
  return `<div class="se-road">${PH.map((p, i) => { const n = i + 1, list = L.filter(x => x.ph === n), done = list.filter(x => chk[x.id]).length;
    return `<div class="col ${n === curPh && d > 0 ? 'now' : ''}" style="--c:${p[2]}"><div class="hd"><span>${p[0]}</span><b>${p[1]}</b><em>${done}/${list.length}</em>${n === curPh && d > 0 ? '<u>YOU ARE HERE</u>' : ''}</div>
      ${list.map(x => `<button type="button" class="tk ${x.pri ? 'pri' : ''}" data-act="sechk" data-id="${x.id}" aria-pressed="${!!chk[x.id]}"><i></i><span><b>${H.esc(x.t)}</b><small>${H.esc(x.d)}</small><span class="tg">${x.crit ? '<em class="c">MUST DO</em>' : ''}${x.pri ? '<em class="p">YOUR PRIORITY</em>' : ''}${x.us ? '<em class="u">WE CAN DO IT</em>' : ''}${x.cost ? `<em class="m">${rng(x.cost[0], x.cost[1])} ${H.esc(x.per)}</em>` : ''}</span></span></button>`).join('')}</div>`; }).join('')}</div>`;
}
function unlocks(s) {
  const N = [['NIE', isEU(s) ? 'Comes with EU registration' : 'Comes with your visa'], ['Padrón', 'Your address, at the town hall'], ['Bank account', 'Direct debits for every bill'], [isEU(s) ? 'EU certificate' : 'TIE card', isEU(s) ? 'Within 3 months' : 'Fingerprints within a month'], ['Health card', 'Doctor and prescriptions'], [kids(s) ? 'School place' : 'Car and lease', kids(s) ? 'Needs the padrón' : 'Needs residency and a bank']];
  return `<div class="se-unl">${N.map((x, i) => `<div><span class="n">${i + 1}</span><b>${H.esc(x[0])}</b><small>${H.esc(x[1])}</small></div>${i < N.length - 1 ? '<i>&rarr;</i>' : ''}`).join('')}</div>
    <p class="se-nt">Each one opens the next: the padrón before the TIE and the school place, the bank before the bills. ${isEU(s) ? '' : 'Book the TIE appointment the day you land.'}</p>`;
}
function curve(s) {
  const d = dayIn(s), x = Math.min(96, 6 + d / 365 * 90 * 2.2);
  const st = d < 30 ? 0 : d < 90 ? 1 : d < 180 ? 2 : 3;
  const S = [['Honeymoon', 'Everything is new and exciting.', 'Enjoy it, and get the paperwork moving while the energy is high.'], ['The slump', 'Paperwork, queues and missing home.', 'Most people feel it in months 2 and 3. A Spanish class and one regular club make the biggest difference.'], ['Adjusting', 'Routines form and Spanish clicks.', 'Say yes to every invitation, and find your café.'], ['At home', 'It feels like your life.', 'Help the next newcomer: it cements it.']];
  return `<div class="se-curve"><svg viewBox="0 0 400 130" preserveAspectRatio="none"><path d="M0 70 C40 20 70 20 100 40 S150 120 190 110 S260 60 300 45 S370 30 400 28" fill="none" stroke="#E8701A" stroke-width="4"/><path d="M0 70 C40 20 70 20 100 40 S150 120 190 110 S260 60 300 45 S370 30 400 28 L400 130 L0 130z" fill="#E8701A" opacity=".08"/></svg>
    <div class="mk" style="left:${x}%"><span>${d === 0 ? 'Landing' : 'You, day ' + d}</span></div>
    <div class="st">${S.map((y, i) => `<div class="${i === st ? 'on' : ''}"><b>${y[0]}</b><small>${i === 0 ? 'Weeks 1 to 4' : i === 1 ? 'Months 2 and 3' : i === 2 ? 'Months 3 to 6' : 'Month 6 on'}</small><p>${H.esc(y[1])}</p><em>${H.esc(y[2])}</em></div>`).join('')}</div></div>`;
}
function budgetHtml(s) {
  const b = budget(s);
  return `<div class="se-bud"><div class="l">${b.lines.map(x => `<div><span>${H.esc(x[0])}</span><b>${rng(x[1], x[2])}</b></div>`).join('')}<div class="t"><span>First 90 days</span><b>${rng(b.total[0], b.total[1])}</b></div></div>
    <div class="r"><span>BILLS, EVERY MONTH</span><b>${rng(b.mo[0], b.mo[1])}</b><p>${s.home === 'furn' || s.home === 'temp' ? 'Fibre and mobiles; check what your rent includes.' : 'Electricity €80 to €150, water €20 to €40, fibre €30 to €60 and mobiles €20 to €30 each. Mains gas adds €40 to €80; a butane bottle is about €16 and lasts 1 to 2 months.'}</p></div></div>`;
}
function deadlines(s) {
  const L = [];
  if (!isEU(s)) L.push(['1 month', 'TIE fingerprints', 'From arrival']);
  else L.push(['3 months', 'EU registration certificate', 'From arrival']);
  L.push(['As soon as you have an address', 'Padrón', 'Unlocks schools and healthcare']);
  if (!isEU(s) && s.car !== 'none') L.push(['6 months', 'Driving licence', 'After you become resident']);
  if (s.car === 'buy') L.push(['30 days', 'Car transfer tax', 'From the purchase']);
  L.push(['183 days', 'Tax residence', 'In a calendar year']);
  return `<div class="se-dl">${L.map(x => `<div><b>${H.esc(x[0])}</b><span>${H.esc(x[1])}</span><small>${H.esc(x[2])}</small></div>`).join('')}</div>`;
}
function concierge() {
  const L = ['English-speaking tradespeople', 'Internet and mobile set up', 'Mail forwarding through Correos', 'Local clubs and activities', 'Utilities connected before you land', 'Support for 12 months after arrival'];
  return `<div class="se-con"><div class="hd"><b>Our lifestyle concierge</b><span>With a power of attorney, much of it starts before you land</span></div><div class="g">${L.map(x => `<div><i>&#10003;</i>${H.esc(x)}</div>`).join('')}</div></div>`;
}
function planBanner(c) {
  return `<div class="se-plan"><img src="${SRC('MSP-guide-plan.jpg')}" alt=""><div><span class="k">SETTLING IN IS THE LAST CHAPTER</span><h3>Put it in your whole Spain plan.</h3><p>Your first 90 days alongside your visa, places, homes and costs, in one plan. About 3 minutes.</p><a class="btn msp-open" href="${H.esc(c.planUrl)}">Build My Spain Plan</a></div></div>`;
}

/* ---------- live preview ---------- */
function preview(s) {
  const keys = ['arr', 'from', 'home', 'who', 'work', 'car', 'lang', 'pri'];
  const done = keys.filter(k => Array.isArray(s[k]) ? s[k].length : !!s[k]).length, pct = Math.round(done / keys.length * 100), R = 40, C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 100 100" style="width:62px;height:62px"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#fff">${pct}%</text></svg>`;
  const L = tasks(s), mx = Math.max(...PH.map((p, i) => L.filter(x => x.ph === i + 1).length), 1);
  return `<aside class="se-prev"><div class="pv-h"><span class="k">YOUR FIRST 90 DAYS ARE TAKING SHAPE</span>${ring}</div>
    <b class="pv-t">${L.length} steps${s.arr ? ', from day ' + dayIn(s) : ''}</b>
    <div class="pv-w">${PH.map((p, i) => { const n = L.filter(x => x.ph === i + 1).length; return `<div><span>${p[0]}</span><div class="br"><i style="width:${n / mx * 100}%;background:${p[2]}"></i></div><em>${n}</em></div>`; }).join('')}</div>
    <p class="pv-f">Your result is a tick-off plan, week by week, with what unlocks what, the costs and your deadlines.</p></aside>`;
}
/* the first 90 days at a glance, under the answers on every question: what is coming, and what we can do */
function glance(s) {
  const L = tasks(s), us = L.filter(x => x.us).length;
  return `<div class="se-gl-h"><b>Your first 90 days, at a glance</b><span>${L.length} steps so far, and we can do <em>${us}</em> of them for you. It updates with every answer.</span></div>
    <div class="se-gl">${PH.map((p, i) => { const list = L.filter(x => x.ph === i + 1), show = list.slice().sort((a, b) => (b.crit || 0) - (a.crit || 0)).slice(0, 3);
      return `<div style="--c:${p[2]}"><span class="w">${p[0]}</span><b>${p[1]}</b><ul>${show.map(x => `<li class="${x.us ? 'us' : ''}">${H.esc(x.t)}</li>`).join('')}</ul>${list.length > 3 ? `<small>+${list.length - 3} more</small>` : ''}<u>${list.filter(x => x.us).length}/${list.length} WE CAN DO</u></div>`; }).join('')}</div>`;
}
const wrapQ = (s, html) => `<div class="se-q2"><div class="mn">${html}${glance(s)}</div>${preview(s)}</div>`;
function icons(U, key, list, map) { return `<div class="opts se-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'se-ic', `<em class="g">${ART[(map && map[o[0]]) || o[3] || o[0]] || ''}</em>`)).join('')}</div>`; }
function pics(U, key, list) { return `<div class="opts se-pics">${list.map(o => U.opt(key, o[0], o[1], o[2], 'photo pic', `<i class="ph" style="background-image:url(${SRC(o[3])})"></i>`)).join('')}</div>`; }
function multi(s, key, list) { const arr = s[key] || []; return `<div class="opts se-icons six">${list.map(o => `<button type="button" class="opt se-ic" data-m="${key}" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${ART[o[0]]}</em><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>`; }
function trail(s, upto) {
  const N = { arr: Object.fromEntries(ARR.map(x => [x[0], x[1]])), from: { us: 'US passport', uk: 'UK passport', eu: 'EU passport', other: 'Other passport' }, home: Object.fromEntries(HOME.map(x => [x[0], x[1]])), who: { me: 'Just me', partner: 'Couple', family: 'Family' } };
  const out = []; for (const k of ['arr', 'from', 'home', 'who']) { if (k === upto) break; if (s[k] && N[k][s[k]]) out.push(N[k][s[k]]); }
  return out.length ? `<div class="se-trail"><span>Your answers so far</span>${out.map(x => `<i>${H.esc(x)}</i>`).join('')}</div>` : '';
}

const CSS = `
§ .se-q2{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}
@media (max-width:900px){§ .se-q2{grid-template-columns:minmax(0,1fr)}}
§ .se-prev{background:var(--brown);color:#fff;padding:14px;position:sticky;top:12px}
@media (max-width:900px){§ .se-prev{position:static}}
§ .se-prev .pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
§ .se-prev .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);max-width:150px}
§ .se-prev .pv-t{display:block;font-size:17px;margin:8px 0 10px;font-family:var(--display)}
§ .se-prev .pv-w{display:grid;gap:6px}
§ .se-prev .pv-w>div{display:grid;grid-template-columns:62px minmax(0,1fr) 22px;gap:6px;align-items:center;font-size:11.5px;font-weight:700}
§ .se-prev .pv-w .br{height:9px;background:rgba(255,255,255,.12)}§ .se-prev .pv-w .br i{display:block;height:100%;transition:width .3s}
§ .se-prev .pv-w em{font-style:normal;text-align:right}
§ .se-prev .pv-f{margin:10px 0 0;font-size:12px;color:#F3DDCF;line-height:1.45}
§ .se-trail{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
§ .se-trail span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);margin-right:4px;text-transform:uppercase}
§ .se-trail i{font-style:normal;background:var(--brown);color:#fff;font-size:12px;font-weight:700;padding:5px 10px}
§ .se-pics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
§ .se-pics .opt.pic{min-height:160px}
§ .se-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
§ .se-pics .opt.pic b,§ .se-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
§ .se-icons{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
§ .se-icons.six{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:600px){§ .se-icons.six{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .opt.se-ic{align-items:center;text-align:center;padding:20px 12px 16px;gap:6px;transition:transform .15s,box-shadow .15s}
§ .opt.se-ic .g{display:block;width:60px;height:60px;margin-bottom:4px}§ .opt.se-ic .g svg{width:100%;height:100%}
§ .opt.se-ic:hover,§ .opt.pic:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
§ .opt.se-ic[aria-pressed="true"]{border:2px solid var(--orange);padding:19px 11px 15px;background:#FFF7F0}
§ .se-top{margin:0 0 18px}
§ .se-hero{display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:22px;align-items:center;background:linear-gradient(120deg,var(--brown) 0%,#6A2A12 65%,var(--orange) 160%);color:#fff;padding:22px 26px}
§ .se-hero .vb{display:inline-block;color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 10px;margin-bottom:8px;background:var(--orange)}
§ .se-hero h2{margin:0 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .se-hero p{margin:0;color:#F3DDCF;font-size:14px}
§ .se-hero .dial{background:#fff;color:var(--brown);padding:14px;text-align:center;border-bottom:6px solid var(--orange);box-shadow:0 12px 28px rgba(0,0,0,.3);transform:rotate(2deg)}
§ .se-hero .dial svg{width:120px;height:120px}
§ .se-hero .dial span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
@media (max-width:700px){§ .se-hero{grid-template-columns:minmax(0,1fr);padding:18px}§ .se-hero .dial{transform:none}}
§ .se-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 0}
§ .se-stats div{background:#fff;border:1px solid var(--rule);border-top:4px solid var(--orange);padding:12px 14px}
§ .se-stats div:last-child{background:var(--orange);border-color:var(--orange)}
§ .se-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .se-stats b{display:block;font-size:22px;color:var(--brown);font-family:var(--display);margin:2px 0}
§ .se-stats em{font-style:normal;font-size:12px;color:var(--grey)}
§ .se-stats div:last-child span,§ .se-stats div:last-child b,§ .se-stats div:last-child em{color:#fff}
@media (max-width:700px){§ .se-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .se-h{margin:26px 0 4px;font-size:24px;color:var(--brown);font-family:var(--display)}
§ .se-lead{margin:0 0 12px;font-size:13.5px;color:var(--grey)}
§ .se-nt{margin:8px 0 0;font-size:12.5px;color:var(--grey)}
§ .se-road{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media (max-width:900px){§ .se-road{grid-template-columns:minmax(0,1fr)}}
§ .se-road .col{background:#fff;border:1px solid var(--rule);border-top:6px solid var(--c)}
§ .se-road .col.now{box-shadow:0 0 0 2px var(--c),0 10px 24px rgba(68,17,6,.12)}
§ .se-road .hd{display:grid;grid-template-columns:1fr auto;gap:2px 8px;padding:10px 12px;background:#FBF6F2;position:relative}
§ .se-road .hd span{font-size:10.5px;letter-spacing:.14em;font-weight:800;color:var(--c);text-transform:uppercase}
§ .se-road .hd b{grid-column:1;font-size:16px;font-family:var(--display);color:var(--brown)}
§ .se-road .hd em{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;background:var(--c);color:#fff;font-size:12px;font-weight:800;padding:3px 8px}
§ .se-road .hd u{grid-column:1/3;text-decoration:none;justify-self:start;background:var(--brown);color:#fff;font-size:10px;font-weight:800;letter-spacing:.08em;padding:3px 7px;margin-top:4px}
§ .se-road .tk{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:none;border:0;border-top:1px dashed var(--rule);padding:10px 12px;cursor:pointer;font-family:inherit}
§ .se-road .tk.pri{background:#FFF7F0}
§ .se-road .tk>i{flex:0 0 20px;height:20px;border:2px solid #C9B8AC;background:#fff;display:flex;align-items:center;justify-content:center;margin-top:1px}
§ .se-road .tk[aria-pressed="true"]>i{background:#2E7D4F;border-color:#2E7D4F}
§ .se-road .tk[aria-pressed="true"]>i::after{content:"\\2713";color:#fff;font-size:12px;font-weight:900}
§ .se-road .tk b{display:block;font-size:13.5px;color:var(--brown)}
§ .se-road .tk[aria-pressed="true"] b{text-decoration:line-through;color:#7a5a4e}
§ .se-road .tk small{display:block;font-size:12px;color:var(--ink);line-height:1.4;margin-top:2px}
§ .se-road .tg{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
§ .se-road .tg em{font-style:normal;font-size:9.5px;font-weight:800;letter-spacing:.06em;padding:2px 6px;color:#fff}
§ .se-road .tg em.c{background:#B3261E}§ .se-road .tg em.p{background:var(--orange)}§ .se-road .tg em.u{background:#2E7D4F}§ .se-road .tg em.m{background:#F3EBE5;color:var(--brown)}
§ .se-unl{display:flex;flex-wrap:wrap;align-items:stretch;gap:6px}
§ .se-unl>div{flex:1 1 120px;background:var(--brown);color:#fff;padding:10px 12px;position:relative}
§ .se-unl .n{display:inline-flex;width:22px;height:22px;border-radius:50%;background:var(--orange);font-size:12px;font-weight:800;align-items:center;justify-content:center;margin-bottom:4px}
§ .se-unl b{display:block;font-size:14px}§ .se-unl small{font-size:11.5px;color:#F3DDCF}
§ .se-unl>i{font-style:normal;align-self:center;color:var(--orange);font-weight:900;font-size:20px}
@media (max-width:700px){§ .se-unl>i{display:none}}
§ .se-curve{background:#fff;border:1px solid var(--rule);padding:14px 16px;position:relative}
§ .se-curve svg{width:100%;height:110px;display:block}
§ .se-curve .mk{position:absolute;top:14px;height:110px;border-left:3px dashed var(--brown)}
§ .se-curve .mk span{position:absolute;top:-2px;left:6px;background:var(--brown);color:#fff;font-size:10.5px;font-weight:800;padding:2px 6px;white-space:nowrap}
§ .se-curve .st{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:8px}
@media (max-width:700px){§ .se-curve .st{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
§ .se-curve .st>div{background:#FBF6F2;padding:10px;border-top:4px solid #D8C5B8}
§ .se-curve .st>div.on{border-top-color:var(--orange);background:#FFF7F0;box-shadow:0 0 0 2px var(--orange)}
§ .se-curve .st b{display:block;font-size:14.5px;color:var(--brown)}§ .se-curve .st small{font-size:11px;color:var(--grey);font-weight:700}
§ .se-curve .st p{margin:4px 0;font-size:12.5px;color:var(--ink)}§ .se-curve .st em{display:block;font-style:normal;font-size:12px;color:#2E7D4F;font-weight:700}
§ .se-bud{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:12px}
@media (max-width:760px){§ .se-bud{grid-template-columns:minmax(0,1fr)}}
§ .se-bud .l{background:#fff;border:1px solid var(--rule);padding:6px 14px}
§ .se-bud .l>div{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed var(--rule);font-size:13.5px}
§ .se-bud .l b{color:var(--brown)}§ .se-bud .l .t{border-bottom:0;border-top:2px solid var(--brown);font-weight:800}§ .se-bud .l .t b{font-size:18px;color:var(--orange)}
§ .se-bud .r{background:var(--brown);color:#fff;padding:14px 16px}
§ .se-bud .r span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}§ .se-bud .r b{display:block;font-size:28px;font-family:var(--display);margin:4px 0}§ .se-bud .r p{margin:0;font-size:12.5px;color:#F3DDCF}
§ .se-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
§ .se-dl>div{background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:10px 12px}
§ .se-dl b{display:block;font-size:17px;font-family:var(--display);color:#B7791F}§ .se-dl span{display:block;font-size:13.5px;color:var(--brown);font-weight:700}§ .se-dl small{font-size:12px;color:var(--grey)}
§ .se-con{background:var(--brown);color:#fff;padding:14px 16px;margin-top:12px}
§ .se-con .hd{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline;margin-bottom:8px}
§ .se-con .hd b{font-size:18px;font-family:var(--display)}§ .se-con .hd span{font-size:12.5px;color:#F3DDCF}
§ .se-con .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
@media (max-width:700px){§ .se-con .g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
§ .se-con .g>div{background:rgba(255,255,255,.08);padding:8px 10px;font-size:12.5px;display:flex;gap:8px}§ .se-con .g i{font-style:normal;color:#7FD19B;font-weight:900}
§ .se-plan{display:grid;grid-template-columns:140px minmax(0,1fr);gap:22px;align-items:center;background:var(--brown);color:#fff;padding:20px 24px}
§ .se-plan img{width:140px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-3deg)}
§ .se-plan .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
§ .se-plan h3{margin:4px 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .se-plan p{color:#F3DDCF;margin:0 0 14px;font-size:14px}§ .se-plan .btn{color:#fff;text-decoration:none}
@media (max-width:600px){§ .se-plan{grid-template-columns:90px minmax(0,1fr);padding:16px}§ .se-plan img{width:90px}§ .se-plan h3{font-size:20px}}
§ .se-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
§ .se-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .se-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
§ .se-watch b{display:block;font-size:15px;color:var(--brown)}§ .se-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}

§ .se-gl-h{margin:22px 0 8px;padding-top:14px;border-top:1px solid var(--rule)}
§ .se-gl-h b{display:block;font-size:17px;font-family:var(--display);color:var(--brown)}
§ .se-gl-h span{font-size:12.5px;color:var(--grey)}§ .se-gl-h em{font-style:normal;font-weight:800;color:#2E7D4F}
§ .se-gl{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
§ .se-gl>div{background:#fff;border:1px solid var(--rule);border-top:5px solid var(--c);padding:8px 9px;display:flex;flex-direction:column;gap:4px}
§ .se-gl .w{font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--c);text-transform:uppercase}
§ .se-gl b{font-size:13px;font-family:var(--display);color:var(--brown);line-height:1.2}
§ .se-gl ul{list-style:none;margin:2px 0 0;padding:0}
§ .se-gl li{font-size:11.5px;color:var(--ink);padding:3px 0 3px 14px;position:relative;line-height:1.3;border-top:1px dashed var(--rule)}
§ .se-gl li::before{content:"";position:absolute;left:0;top:7px;width:8px;height:8px;border:1.5px solid #C9B8AC}
§ .se-gl li.us::before{background:#2E7D4F;border-color:#2E7D4F}
§ .se-gl small{font-size:11px;color:var(--grey)}
§ .se-gl u{text-decoration:none;margin-top:auto;align-self:flex-start;background:#2E7D4F;color:#fff;font-size:9.5px;font-weight:800;letter-spacing:.06em;padding:3px 6px}
@media (max-width:1100px){§ .se-gl{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:600px){§ .se-gl{grid-template-columns:repeat(6,minmax(150px,1fr));overflow-x:auto;padding-bottom:4px}}
`.split('§').join(SEL);
(function () { try { if (!document.getElementById('se-css')) { const st = document.createElement('style'); st.id = 'se-css'; st.textContent = CSS; document.head.appendChild(st); } } catch (e) {} })();

/* ---------- analyse ---------- */
function analyse(s, c) {
  const L = tasks(s), chk = s.chk || {}, done = L.filter(x => chk[x.id]).length, pct = L.length ? Math.round(done / L.length * 100) : 0, d = dayIn(s);
  const must = L.filter(x => x.crit).length, us = L.filter(x => x.us).length, w1 = L.filter(x => x.ph === 1).length, b = budget(s);
  const R = 50, C = 2 * Math.PI * R, dayPct = Math.min(100, Math.round(d / 90 * 100));
  const dial = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" fill="none" stroke="#F3DDCF" stroke-width="12"/><circle cx="60" cy="60" r="${R}" fill="none" stroke="#E8701A" stroke-width="12" stroke-dasharray="${(C * dayPct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-family="Arial" font-weight="800" font-size="28" fill="#441106">${d}</text><text x="60" y="76" text-anchor="middle" font-family="Arial" font-weight="700" font-size="10" fill="#7a5a4e">OF 90 DAYS</text></svg>`;
  const why = [], W = [];
  why.push(['ok', `${L.length} steps in the right order, built from where you are: ${isEU(s) ? 'an EU passport, so EU registration within 3 months' : 'a non-EU passport, so the TIE within a month'}${kids(s) ? ', with school' : ''}${s.car && s.car !== 'none' ? ', and a car' : ''}.`]);
  why.push(['ok', 'Utilities come first, so furniture is never delivered to a dark home. Healthcare comes before school, as international schools often ask for proof of insurance.']);
  if (s.lang === 'none' || s.lang === 'basic') why.push(['q', 'Most newcomers hit a slump in months 2 and 3. A Spanish class and one regular club make the biggest difference.']);
  if (!isEU(s)) W.push(['TIE appointments', 'Fingerprint appointments can take weeks to find in busy areas. Book the day you land.']);
  if (empty(s)) W.push(['The boletín trap', 'A home without a valid electrical certificate cannot be connected. An electrician costs €100 to €300 and takes 1 to 2 weeks.']);
  W.push(['August', 'Utility connections and many offices slow down in August. Plan around it.']);
  if (!isEU(s) && s.car !== 'none') W.push(['Your licence', 'Most non-EU licences work for 6 months after you become resident. Start the exchange or the test early.']);
  if (s.arr === 'soon') W.push(['Before you land', 'With a power of attorney, utilities, insurance and many registrations can be set up before you arrive.']);
  const key = { label: d === 0 ? 'FIRST THING' : 'NEXT', text: L.find(x => !chk[x.id] && x.crit) ? L.find(x => !chk[x.id] && x.crit).t : L[0].t, sub: d === 0 ? 'In your first week' : d > 90 ? 'Day ' + d + ': past your first 90 days, so these come first' : 'Day ' + d + ' of 90' };
  const stats = [['STEPS', String(L.length), w1 + ' in week one'], ['MUST DO', String(must), 'Legal or essential'], ['FIRST 90 DAYS', eur(b.total[0]) + '+', 'Up to ' + eur(b.total[1])], ['WE CAN DO', String(us), 'of your ' + L.length + ' steps']];
  const topHtml = `<div class="se-top"><div class="se-hero"><div><span class="vb">${d === 0 ? 'YOUR FIRST 90 DAYS' : d > 90 ? 'DAY ' + d + ': CATCHING UP' : 'DAY ' + d + ' OF YOUR FIRST 90'}</span><h2>${L.length} steps from landing to at home.</h2><p>${H.esc({ me: 'Just you', partner: 'The two of you', family: 'Your family' }[s.who] || 'You')}, ${H.esc({ bought: 'moving into a home you bought', unfurn: 'renting unfurnished', furn: 'renting furnished', temp: 'in a temporary stay' }[s.home] || 'in a new home')}. Week by week, in the order that works, with what we can do for you.</p></div><div class="dial">${dial}<span>${pct}% DONE</span></div></div>
    <div class="se-stats">${stats.map(x => `<div><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2])}</em></div>`).join('')}</div>
    <h2 class="se-h">Your first 90 days</h2><p class="se-lead">Tick off each step as you go. Your priorities are shaded.</p>${roadmap(s)}
    <h2 class="se-h">What unlocks what</h2>${unlocks(s)}
    <h2 class="se-h">Your deadlines</h2>${deadlines(s)}
    <h2 class="se-h">What it costs</h2>${budgetHtml(s)}
    <h2 class="se-h">How it will feel</h2><p class="se-lead">Almost everyone follows this curve. Knowing it helps.</p>${curve(s)}${concierge()}</div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul style="list-style:none;margin:10px 0 12px;padding:0;display:grid;gap:6px">${['Utilities connected, before you land if you like', isEU(s) ? 'Padrón and EU registration' : 'Padrón and your TIE appointment', empty(s) ? 'Furniture, delivery and assembly' : 'Internet, mobile and mail forwarding', 'Support for 12 months after you arrive'].map(x => `<li style="background:#FFF7F0;border-left:4px solid var(--orange);padding:8px 10px;font-size:13.5px">${H.esc(x)}</li>`).join('')}</ul>`, highlight: 'Your first 90 days, handled', highlightSub: 'Living in Spain Made Simple: fixed quote agreed on your call.' };
  const steps = [
    { title: 'Book a Living in Spain Call', text: 'A relocation specialist goes through your first 90 days with you, in the right order, and says what we can do before and after you land.', url: c.callUrl, button: 'Book a Settling-In Call', primary: true },
    { title: 'Read Living in Spain Made Simple', text: 'Utilities, furnishing, cars, schools and healthcare: your first 90 days in one guide.', url: c.guideUrl, button: 'Read the guide', guide: 'Living in Spain Made Simple' },
    { cross: 'health' }, kids(s) ? { cross: 'schools' } : { cross: 'insurance' },
    { title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your plan sits in My Hub, and your ticks are kept as you go.' : 'My Hub is opening by invitation. Request early access to keep your plan there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub },
    { title: 'Build your whole Spain plan', text: 'Settling in alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
  ];
  return {
    verdict: { label: d === 0 ? 'YOUR FIRST 90 DAYS' : d > 90 ? 'DAY ' + d + ', CATCHING UP' : 'DAY ' + d + ' OF 90', title: `${L.length} steps to feeling at home`, colour: '#E8701A' },
    summary: `${L.length} steps, ${w1} in week one.`,
    figures: fig, keyDate: key, why, watch: W, topHtml,
    watchHtml: `<div class="se-watch">${W.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`,
    extraCards: [{ title: 'MY SPAIN PLAN', html: planBanner(c) }],
    emailExtras: [{ title: 'YOUR FIRST 90 DAYS', items: L.map(x => PH[x.ph - 1][0] + ': ' + x.t) }],
    steps,
    sample: [['STEPS', L.length + ' in your first 90 days'], ['WEEK ONE', w1 + ' to do first'], ['SET-UP COSTS', 'From ' + eur(b.total[0]) + ' in the first 90 days'], ['WE HANDLE', us + ' of the ' + L.length + ' for you'], ['STATUS', d === 0 ? 'PLANNED' : d > 90 ? 'CATCHING UP' : 'DAY ' + d, 'o']],
    card: { figure: String(L.length), after: ' steps', sub: 'to feeling at home' },
    fine: 'Costs are typical ranges from Living in Spain Made Simple (October 2026) and sandtons.com; your town, home and providers set the real figures. Deadlines are general rules; your visa and region may differ. Not legal advice. Version ' + D.version + ', ' + D.asOf + '. ' + D.status + '.',
    fields: { arrival: s.arr || '', from: s.from || '', home: s.home || '', who: s.who || '', work: s.work || '', car: s.car || '', spanish: s.lang || '', priorities: (s.pri || []).join(','), steps: L.length, done: pct }
  };
}

T.define({
  id: 'settle', anchor: 'settle-check', name: 'Settling-In Plan', label: 'SETTLING-IN PLAN', resultLabel: 'YOUR FIRST 90 DAYS',
  category: 'Living in Spain', heroImg: 'SET-01-hero.jpg', guideCover: 'MSP-guide-living.jpg', goLine: 'Here are your first 90 days, week by week.', heroPos: '62% 40%', resultPos: '55% 35%',
  heroTitle: 'Your First 90 Days in Spain, Week by Week.', startCta: 'Plan My First 90 Days', time: 'About 1 minute.',
  askResult: ['What should I do in my first week?', 'Can Sandtons set things up before I land?'],
  ticks: [['Week by week', 'Every step in the order that works.'], ['What unlocks what', 'Padrón, TIE, bank, health card.'], ['Costs and deadlines', 'And how the first months will feel.']],
  cardLine: 'Your first 90 days in Spain, week by week: utilities, paperwork, health, school, car and friends.', cardCta: 'Plan My First 90 Days',
  defaultCall: 'https://scheduler.zoom.us/sandtons/spain-made-simple',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Living-in-Spain-October-2026.pdf',
  data: D,
  fresh: () => ({ arr: null, home: null, who: null, work: null, car: null, lang: null, pri: [], chk: {} }),
  carry(s, m) {
    let n = 0;
    if (m.live === 'remote' && !s.work) { s.work = 'remote'; n++; }
    if (m.live === 'retired' && !s.work) { s.work = 'retire'; n++; }
    if (m.live === 'employed' && !s.work) { s.work = 'job'; n++; }
    if (m.who && !s.who) { s.who = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'family'; n++; }
    return n;
  },
  onPick(s, k) { if (k === 'pri' && (s.pri || []).length > 3) s.pri = s.pri.slice(-3); },
  onAct(act, s, root, b, CFG, render) { if (act !== 'sechk') return false; s.chk = Object.assign({}, s.chk || {}); const id = b.dataset.id; s.chk[id] = !s.chk[id]; const y = window.scrollY; render(); window.scrollTo(0, y); return true; },
  steps: [
    { id: 'arr', ask: ['What should I do before I land?', 'Is it too late to get organised?'], title: 'Where are you with the move?', sub: 'Your plan starts from today.', body: (s, U) => wrapQ(s, icons(U, 'arr', ARR)), ok: s => !!s.arr },
    { id: 'from', ask: ['Do I need a TIE card?', 'How does EU registration work?'], title: 'Which passport are you living on?', sub: 'It decides your residence card and its deadline.', body: (s, U) => wrapQ(s, trail(s, 'from') + `<div class="opts se-pics">${H.FROM.map(o => U.opt('from', o[0], o[1], o[2] || '', 'photo pic', `<i class="ph" style="background-image:url(${SRC({ us: 'NIE-Q1-us.jpg', uk: 'NIE-Q1-uk.jpg', eu: 'NIE-Q1-eu.jpg', other: 'NIE-Q1-other.jpg' }[o[0]])})"></i>`)).join('')}</div>`), ok: s => !!s.from },
    { id: 'home', ask: ['What is a boletín?', 'How long does furnishing take?'], title: 'What are you moving into?', sub: 'An empty home and a furnished rental start very differently.', body: (s, U) => wrapQ(s, trail(s, 'home') + pics(U, 'home', HOME)), ok: s => !!s.home },
    { id: 'who', ask: ['When should the children start school?', 'Does my partner need their own TIE?'], title: 'Who is settling in?', sub: 'Families add schools and more paperwork.', body: (s, U) => wrapQ(s, trail(s, 'who') + icons(U, 'who', WHO)), ok: s => !!s.who },
    { id: 'work', ask: ['Do I need a social security number?', 'When do I become tax resident?'], title: 'How will you live?', sub: 'Work brings social security; savings and pensions bring other steps.', body: (s, U) => wrapQ(s, icons(U, 'work', WORK)), ok: s => !!s.work },
    { id: 'car', ask: ['Should I buy or lease a car?', 'Can I drive on my licence in Spain?'], title: 'How will you get around?', sub: 'Buying needs your paperwork in place first.', body: (s, U) => wrapQ(s, icons(U, 'car', CAR)), ok: s => !!s.car },
    { id: 'lang', ask: ['Where can I learn Spanish?', 'How do I make friends in Spain?'], title: 'How is your Spanish?', sub: 'It changes how the first months feel.', body: (s, U) => wrapQ(s, icons(U, 'lang', LANG, LICON)), ok: s => !!s.lang },
    { id: 'pri', ask: ['What matters most in the first week?', 'Can you set up the utilities for me?'], title: 'What matters most to you?', sub: 'Choose up to three. We shade them in your plan.', body: (s, U) => wrapQ(s, multi(s, 'pri', PRI)), ok: s => (s.pri || []).length > 0 }
  ],
  analyse,
  examples: [
    { name: 'Sophie', who: 'From Ghent, renting furnished in Las Palmas', img: 'MSP-16-persona-sophie.jpg?v=84', st: { arr: 'm1', from: 'eu', home: 'furn', who: 'me', work: 'remote', car: 'none', lang: 'basic', pri: ['friends', 'papers'] } },
    { name: 'Mike and Jenni', who: 'Retiring from Bristol to Estepona, renting first', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { arr: 'soon', from: 'uk', home: 'unfurn', who: 'partner', work: 'retire', car: 'buy', lang: 'none', pri: ['live', 'health', 'friends'] } },
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, with their toddler', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { arr: 'soon', from: 'other', home: 'bought', who: 'family', work: 'remote', car: 'lease', lang: 'basic', pri: ['live', 'furn', 'health'] } },
    { name: 'Paul', who: 'From Edinburgh, a furnished flat in Madrid', img: 'MSP-03-persona-paul.jpg?v=84', st: { arr: 'm3', from: 'uk', home: 'furn', who: 'me', work: 'remote', car: 'none', lang: 'conv', pri: ['papers', 'friends'] } },
    { name: 'Grace', who: 'From Cork to a finca in Andalucía', img: 'MSP-06-persona-grace.jpg?v=84', st: { arr: 'm1', from: 'eu', home: 'bought', who: 'me', work: 'own', car: 'buy', lang: 'basic', pri: ['live', 'car', 'friends'] } }
  ]
});
})();
