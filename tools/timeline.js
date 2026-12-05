/* Move Timeline (S1.4): a countdown, the road to Spain and month-by-month lanes, built from the move date.
   Every step links to the Sandtons service or tool that handles it, and the result leads into My Spain Plan and a call.
   Timings are typical planning windows, not guarantees. Everything runs in the browser. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H;
const SRC = f => (T.src ? T.src(f) : 'img/' + f);
const D = { version: '2027.1', asOf: 'January 2027', status: '', hub: window.SANDTONS_HUB_URL };
const isEU = s => s.from === 'eu';
const hasKids = s => s.who === 'partner_kids' || s.who === 'kids';
const people = s => 1 + (s.who === 'partner' || s.who === 'partner_kids' ? 1 : 0) + (hasKids(s) ? (s.kids || 1) : 0);
const brings = (s, k) => (s.bring || []).includes(k);
const buys = s => s.home === 'buy' || s.home === 'rentbuy';

const IMG = {
  from: { us: 'NIE-Q1-us.jpg', uk: 'NIE-Q1-uk.jpg', eu: 'NIE-Q1-eu.jpg', other: 'NIE-Q1-other.jpg' },
  work: { retire: 'MSP-02-persona-mike-jenni.jpg', remote: 'MSP-18-persona-jason.jpg', job: 'NIE-Q3-job.jpg', own: 'NIE-Q3-business.jpg' },
  home: { rent: 'RNT-01-hero.jpg', buy: 'BUY-01-hero.jpg', rentbuy: 'MSP-H-beachside.jpg' }
};
const ART = {
  pets: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="11" ry="9" fill="#E8701A"/><circle cx="12" cy="18" r="4.5" fill="#E8701A"/><circle cx="20" cy="12" r="4.5" fill="#E8701A"/><circle cx="28" cy="12" r="4.5" fill="#E8701A"/><circle cx="36" cy="18" r="4.5" fill="#E8701A"/></svg>',
  furniture: '<svg viewBox="0 0 48 48"><rect x="4" y="18" width="40" height="18" fill="#441106"/><rect x="8" y="22" width="6" height="10" fill="#E8701A"/><rect x="16" y="22" width="6" height="10" fill="#E8701A"/><rect x="24" y="22" width="6" height="10" fill="#E8701A"/><rect x="32" y="22" width="6" height="10" fill="#E8701A"/><path d="M2 38h44l-4 6H6z" fill="#2E7D4F"/></svg>',
  car: '<svg viewBox="0 0 48 48"><path d="M8 28l4-10h24l4 10z" fill="#441106"/><rect x="5" y="27" width="38" height="10" rx="3" fill="#E8701A"/><circle cx="14" cy="37" r="4" fill="#441106"/><circle cx="34" cy="37" r="4" fill="#441106"/><rect x="15" y="20" width="8" height="6" fill="#FBF1EA"/><rect x="25" y="20" width="8" height="6" fill="#FBF1EA"/></svg>',
  none: '<svg viewBox="0 0 48 48"><rect x="12" y="16" width="24" height="24" rx="3" fill="#E8701A"/><rect x="19" y="10" width="10" height="7" rx="2" fill="none" stroke="#441106" stroke-width="3"/><rect x="16" y="22" width="16" height="3" fill="#441106"/></svg>',
  me: '<svg viewBox="0 0 48 48"><circle cx="24" cy="16" r="7" fill="#E8701A"/><path d="M11 40c0-8 6-13 13-13s13 5 13 13" fill="#E8701A"/></svg>',
  partner: '<svg viewBox="0 0 48 48"><circle cx="17" cy="16" r="6" fill="#E8701A"/><path d="M6 40c0-7 5-12 11-12s11 5 11 12" fill="#E8701A"/><circle cx="31" cy="16" r="6" fill="#441106"/><path d="M20 40c0-7 5-12 11-12s11 5 11 12" fill="#441106"/></svg>',
  partner_kids: '<svg viewBox="0 0 48 48"><circle cx="13" cy="14" r="5.5" fill="#E8701A"/><path d="M3 38c0-7 4-11 10-11s10 4 10 11" fill="#E8701A"/><circle cx="35" cy="14" r="5.5" fill="#441106"/><path d="M25 38c0-7 4-11 10-11s10 4 10 11" fill="#441106"/><circle cx="24" cy="26" r="4" fill="#2E7D4F"/><path d="M17 44c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/></svg>',
  kids: '<svg viewBox="0 0 48 48"><circle cx="18" cy="15" r="6" fill="#E8701A"/><path d="M7 40c0-7 5-12 11-12s11 5 11 12" fill="#E8701A"/><circle cx="34" cy="24" r="4.5" fill="#2E7D4F"/><path d="M26 42c0-5 4-9 8-9s8 4 8 9" fill="#2E7D4F"/></svg>',
  plane: '<svg viewBox="0 0 64 64"><path d="M6 36l52-20-14 34-10-12-10 8 2-12z" fill="#fff"/><path d="M34 38l24-22-30 18z" fill="#F3DDCF"/></svg>'
};
/* phase icons for the road */
const PH = {
  papers: '<svg viewBox="0 0 40 40"><rect x="9" y="5" width="22" height="30" fill="#fff"/><rect x="13" y="11" width="14" height="2.5" fill="#E8701A"/><rect x="13" y="17" width="14" height="2" fill="#D8C5B8"/><rect x="13" y="22" width="10" height="2" fill="#D8C5B8"/><circle cx="27" cy="30" r="5" fill="#2E7D4F"/></svg>',
  home: '<svg viewBox="0 0 40 40"><path d="M5 20L20 7l15 13" stroke="#fff" stroke-width="3" fill="none"/><rect x="10" y="19" width="20" height="15" fill="#fff"/><rect x="17" y="25" width="6" height="9" fill="#E8701A"/></svg>',
  pack: '<svg viewBox="0 0 40 40"><rect x="7" y="13" width="26" height="20" fill="#fff"/><path d="M7 13l5-6h16l5 6" fill="#F3DDCF"/><rect x="17" y="13" width="6" height="8" fill="#E8701A"/></svg>',
  land: '<svg viewBox="0 0 40 40"><path d="M4 26l32-12-9 21-6-7-6 5 1-8z" fill="#fff"/></svg>',
  settle: '<svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="9" fill="#FFD27A"/><path d="M4 32c6-4 10-4 16 0s10 4 16 0" stroke="#fff" stroke-width="3" fill="none"/></svg>'
};
const WORK = [['retire', 'Retiring', 'Living on pensions, savings or investments'], ['remote', 'Working remotely', 'For an employer or clients outside Spain'], ['job', 'A job in Spain', 'An offer from a Spanish employer'], ['own', 'Running my own business', 'Self-employed or a company']];
const WHO = [['me', 'Just me'], ['partner', 'With my partner'], ['partner_kids', 'With my partner and children'], ['kids', 'With my children']];
const BRING = [['pets', 'Pets', 'A dog, a cat or more'], ['furniture', 'Furniture', 'A container or removals'], ['car', 'A car', 'Bringing or buying one'], ['none', 'Just suitcases', 'Travelling light']];
const HOME = [['rent', 'Rent', 'A long-term rental'], ['buy', 'Buy', 'Buy a home straight away'], ['rentbuy', 'Rent first, then buy', 'Get to know the area first']];
const LIFE = [['coastal', 'Coastal living'], ['city', 'City living'], ['island', 'Island living'], ['interior', 'Interior living'], ['spain', 'Not decided yet', 'Show me the whole of Spain']];
const LIFEN = { coastal: 'by the coast', city: 'in a city', island: 'on an island', interior: 'inland', spain: 'in Spain' };

/* ---------- dates ---------- */
const today = () => H.today();
const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
const fromYM = v => { const [y, m] = String(v).split('-').map(Number); return new Date(y, m - 1, 1); };
function moveDate(s) { if (s.when && s.when !== 'unsure') return fromYM(s.when); const d = H.addMonths(today(), 9); return new Date(d.getFullYear(), d.getMonth(), 1); }
const mLabel = d => H.MONTHS[d.getMonth()].slice(0, 3) + ' ' + String(d.getFullYear()).slice(2);
const mLong = d => H.MONTHS[d.getMonth()] + ' ' + d.getFullYear();
const at = (s, off) => H.addMonths(moveDate(s), off);
/* months to go, counted in whole calendar months so a verdict never changes with the day of the month (1 Dec 2026) */
const monthsTo = d => { const n = today(); return Math.max(0, (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth()); };

/* ---------- the plan ---------- */
/* lanes: papers, home, money, family, life. Offsets in months from the move (negative is before). */
const LANES = { papers: ['Visa and paperwork', '#E8701A'], home: ['Your home', '#441106'], money: ['Money and tax', '#2E7D4F'], family: ['Family and pets', '#B7791F'], life: ['Moving and settling', '#7A5A9E'] };
function tasks(s) {
  const t = [], add = (lane, name, a, b, svc, us, phase) => t.push({ lane, name, a, b, svc, us, phase });
  if (!isEU(s)) {
    add('papers', 'Gather visa documents', -6, -3, 'visa', true, 'papers');
    add('papers', s.work === 'remote' ? 'Digital Nomad Visa application' : s.work === 'job' ? 'Work permit and visa' : s.work === 'own' ? 'Self-employed or entrepreneur visa' : 'Non-Lucrative Visa application', -3, -1, 'visa', true, 'papers');
    add('papers', 'TIE card and padrón', 0, 1, 'nie', true, 'land');
  } else {
    add('papers', 'Documents and health cover proof', -3, -1, 'health', true, 'papers');
    add('papers', 'Padrón and EU registration', 0, 3, 'nie', true, 'land');
  }
  if (buys(s)) add('papers', 'NIE for your purchase', s.home === 'buy' ? -5 : 2, s.home === 'buy' ? -3 : 4, 'nie', true, s.home === 'buy' ? 'papers' : 'settle');
  if (s.home === 'rent') add('home', 'Find your long-term rental', -2, 0, 'rental', true, 'home');
  if (s.home === 'buy') { add('home', 'Search and viewings', -7, -4, 'buying', true, 'home'); add('home', 'Reserve, contracts and notary', -4, -1, 'buying', true, 'home'); add('money', 'Mortgage approval', -5, -3, 'mortgages', true, 'home'); }
  if (s.home === 'rentbuy') { add('home', 'Find your first rental', -2, 0, 'rental', true, 'home'); add('home', 'Search to buy, from Spain', 2, 7, 'buying', true, 'settle'); add('money', 'Mortgage approval', 3, 5, 'mortgages', true, 'settle'); }
  add('money', 'Transfer account and rate plan', -4, -1, 'money', true, 'home');
  add('money', 'Tax: plan your first Spanish year', -4, 0, s.work === 'job' ? 'beckham' : 'tax', true, 'papers');
  add('money', 'Spanish bank account', -1, 1, 'money', true, 'land');
  if (s.work === 'job') add('money', 'Beckham Law application', 0, 6, 'beckham', true, 'settle');
  if (hasKids(s)) { add('family', 'School places', -9, -4, 'schools', true, 'papers'); add('family', 'First school term', 0, 2, 'schools', false, 'settle'); }
  if (brings(s, 'pets')) add('family', 'Pet travel: chip, rabies, certificate', -3, 0, '', false, 'pack');
  add('life', 'Health cover', -3, -1, 'health', true, 'papers');
  if (brings(s, 'furniture')) { add('life', 'Book removals', -4, -2, '', false, 'pack'); add('life', 'Shipping and delivery', -1, 1, '', false, 'pack'); }
  else add('life', 'Pack and plan the flights', -2, 0, '', false, 'pack');
  if (brings(s, 'car')) add('life', 'Car: import or buy in Spain', 1, 4, 'insurance', true, 'settle');
  add('life', 'Home and contents insurance', -1, 1, 'insurance', true, 'land');
  add('life', 'Doctor, phone and utilities', 0, 2, 'health', false, 'settle');
  return t;
}
const SVC = { visa: 'Visa Route Finder', nie: 'NIE Route Finder', rental: 'Renting Costs', buying: 'Buying Costs', mortgages: 'Mortgage Readiness', money: 'Money Transfer', tax: 'Spanish Tax', beckham: 'Beckham Law', schools: 'School Options', health: 'Health Cover', insurance: 'Insurance' };
const SVCTOOL = { visa: 'visa', nie: 'nie', rental: 'rental', buying: 'buying', mortgages: 'mortgage', money: 'transfer', beckham: 'beckham', cost: 'cost', health: 'health', insurance: 'insurance', schools: 'schools', tax: 'tax' };

/* ---------- drawing ---------- */
function chip(key) {
  if (!key || !SVC[key]) return '';
  const tool = SVCTOOL[key] && T.tools[SVCTOOL[key]] ? SVCTOOL[key] : '';
  return tool ? `<button type="button" class="tl-chip" data-tool="${tool}" data-mode="popup">${H.esc(SVC[key])}</button>` : `<span class="tl-chip off">${H.esc(SVC[key])}</span>`;
}
function road(s, list, mLeft) {
  const phases = [['papers', 'Paperwork', 'Visa, NIE, documents'], ['home', 'Money and home', 'Rent, buy, transfers'], ['pack', 'Pack and ship', 'Removals, pets, flights'], ['land', 'Land in Spain', 'Padrón, TIE, bank'], ['settle', 'Settle in', 'Schools, doctor, car']];
  return `<div class="tl-road">${phases.map((p, i) => {
    const ts = list.filter(x => x.phase === p[0]); if (!ts.length) return '';
    const a = Math.min(...ts.map(x => x.a)), b = Math.max(...ts.map(x => x.b));
    const late = ts.some(x => x.a < -mLeft && x.b < 0);
    const when = a < 0 && b <= 0 ? mLabel(at(s, Math.max(a, -mLeft))) + ' to ' + mLabel(at(s, b)) : a >= 0 ? mLabel(at(s, a)) + ' to ' + mLabel(at(s, b)) : 'Around your move';
    return `<div class="st ${late ? 'late' : ''}" style="--c:${['#E8701A', '#441106', '#B7791F', '#2E7D4F', '#7A5A9E'][i]}"><div class="ic">${PH[p[0]]}</div><span class="n">0${i + 1}</span><b>${p[1]}</b><span class="w">${late ? 'Start now' : when}</span><ul>${ts.slice(0, 4).map(x => `<li>${H.esc(x.name)}</li>`).join('')}</ul></div>`;
  }).join('')}</div>`;
}
function lanes(s, list, mLeft) {
  const startOff = -Math.max(0, Math.floor(mLeft)), endOff = 6, n = endOff - startOff + 1;
  const cols = Array.from({ length: n }, (_, i) => at(s, startOff + i));
  const col = off => Math.max(1, Math.min(n + 1, off - startOff + 1));
  const used = Object.keys(LANES).filter(k => list.some(x => x.lane === k));
  return `<div class="tl-gw"><div class="tl-g" style="--n:${n}">
    <div class="hd"><span></span>${cols.map((d, i) => `<span class="${startOff + i === 0 ? 'mv' : ''}">${mLabel(d)}</span>`).join('')}</div>
    ${used.map(k => `<div class="ln"><span class="lb" style="--c:${LANES[k][1]}">${LANES[k][0]}</span><div class="tr">${list.filter(x => x.lane === k).map(x => {
      const late = x.a < startOff; const a = col(Math.max(x.a, startOff)), b = col(x.b + 1);
      return `<div class="tlb ${late ? 'late' : ''}" style="grid-column:${a}/${Math.max(a + 1, b)};--c:${LANES[k][1]}" title="${H.esc(x.name)}">${late ? '<i>!</i>' : ''}${H.esc(x.name)}</div>`;
    }).join('')}</div></div>`).join('')}
    <div class="now" style="--x:${(0.5) / n}"></div><div class="fly" style="--x:${(-startOff + 0.5) / n}">${ART.plane}</div>
  </div></div><p class="tl-key"><span class="k4">Swipe to see every month</span><span class="k1">Now</span><span class="k2">Your move month</span><span class="k3"><i>!</i> Should have started already</span></p>`;
}
function svcGrid(list) {
  const keys = [...new Set(list.map(x => x.svc).filter(Boolean))];
  const SV = window.SandtonsTools.services || {};
  return `<div class="tl-svc">${keys.map(k => { const v = SV[k]; if (!v) return ''; const tool = SVCTOOL[k] && T.tools[SVCTOOL[k]];
    return `<div><img src="${SRC(v.cover)}" alt=""><span class="k">${H.esc(v.n)}</span><b>${H.esc(tool ? v.title : (v.t2 || v.title))}</b>${tool ? `<button type="button" class="tl-go" data-tool="${SVCTOOL[k]}" data-mode="popup">${H.esc(v.button)}</button>` : `<a class="tl-go ghost" href="${H.esc('https://sandtons.com' + v.path)}" target="_blank" rel="noopener">See the ${H.esc(v.n)} page</a>`}</div>`; }).join('')}</div>`;
}
function first30(s) {
  const items = [['Padrón', 'Register at the town hall in week one.'], [isEU(s) ? 'EU registration' : 'TIE card', isEU(s) ? 'Within 3 months of arriving.' : 'Fingerprints within a month of landing.'], ['Bank account', 'For rent, bills and your transfers.'], ['Doctor', 'Register with your health cover.'], ['Phone and internet', 'A Spanish number makes everything easier.']];
  if (hasKids(s)) items.push(['School start', 'Uniforms, books and the first week.']);
  if (brings(s, 'car')) items.push(['Car', 'Insurance and, in time, Spanish plates.']);
  return `<div class="tl-30">${items.map((x, i) => `<div><span class="d">${i + 1}</span><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div>`).join('')}</div>`;
}
function planBanner(c, s) {
  return `<div class="tl-plan"><img src="${SRC('MSP-guide-plan.jpg')}" alt=""><div><span class="k">YOUR TIMELINE IS CHAPTER ONE</span><h3>Turn it into your whole Spain plan.</h3><p>Your timeline, visa route, places, homes and costs in one plan. About 3 minutes.</p><a class="btn msp-open" href="${H.esc(c.planUrl)}">Build My Spain Plan</a></div></div>`;
}

/* ---------- the move roadmap: one card per decision, with things to think about, a checklist and the Sandtons tool for it (21 Nov) ---------- */
const G = (d, bg) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="${bg || '#fff'}"/>${d}</svg>`;
const TI = {
  where: G('<path d="M20 8c-6 0-10 4.5-10 10 0 7 10 15 10 15s10-8 10-15c0-5.5-4-10-10-10z" fill="#E8701A"/><circle cx="20" cy="18" r="4" fill="#fff"/>'),
  visa: G('<rect x="12" y="9" width="16" height="22" rx="2" fill="#441106"/><circle cx="20" cy="18" r="4" fill="none" stroke="#E8701A" stroke-width="1.8"/><rect x="15" y="25" width="10" height="2" fill="#E8701A"/>'),
  lawyer: G('<path d="M20 9v20M12 29h16" stroke="#441106" stroke-width="2.4"/><path d="M11 14h18" stroke="#441106" stroke-width="2.4"/><path d="M11 14l-4 8h8zM29 14l-4 8h8z" fill="#E8701A"/>'),
  cost: G('<rect x="9" y="22" width="5" height="9" fill="#E8701A"/><rect x="17" y="16" width="5" height="15" fill="#441106"/><rect x="25" y="11" width="5" height="20" fill="#2E7D4F"/>'),
  home: G('<path d="M8 20L20 10l12 10" stroke="#441106" stroke-width="2.6" fill="none"/><rect x="12" y="19" width="16" height="12" fill="#E8701A"/><rect x="18" y="24" width="4" height="7" fill="#fff"/>'),
  money: G('<circle cx="16" cy="20" r="8" fill="#E8701A"/><circle cx="25" cy="20" r="8" fill="#2E7D4F" opacity=".9"/><text x="25" y="24" font-size="10" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">€</text><text x="15" y="24" font-size="10" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">$</text>'),
  tax: G('<rect x="11" y="8" width="18" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><text x="20" y="25" font-size="12" font-family="Arial" font-weight="700" fill="#E8701A" text-anchor="middle">%</text>'),
  schools: G('<path d="M6 17l14-7 14 7-14 7z" fill="#441106"/><path d="M12 20v6c4 3 12 3 16 0v-6" fill="#E8701A"/>'),
  health: G('<rect x="16" y="9" width="8" height="22" fill="#B3261E"/><rect x="9" y="16" width="22" height="8" fill="#B3261E"/>'),
  insurance: G('<path d="M20 8l11 4v8c0 7-5 11-11 13-6-2-11-6-11-13v-8z" fill="#441106"/><path d="M15 20l4 4 7-8" stroke="#E8701A" stroke-width="2.6" fill="none"/>'),
  nie: G('<rect x="9" y="12" width="22" height="16" rx="2" fill="#fff" stroke="#441106" stroke-width="2"/><text x="20" y="23.5" font-size="7.5" font-family="Arial" font-weight="700" fill="#E8701A" text-anchor="middle">NIE</text>'),
  stuff: G('<rect x="10" y="15" width="20" height="16" fill="#E8701A"/><path d="M10 15l4-5h12l4 5" fill="#441106"/><rect x="18" y="15" width="4" height="7" fill="#441106"/>'),
  settle: G('<circle cx="20" cy="17" r="6" fill="#FFB547"/><path d="M8 29c4-3 8-3 12 0s8 3 12 0" stroke="#2E7D4F" stroke-width="2.6" fill="none"/>')
};
const SORTED = [['where', 'Where to live'], ['visa', 'My visa route'], ['home', 'A home'], ['money', 'Money transfers'], ['tax', 'Tax advice'], ['schools', 'School places'], ['health', 'Health cover'], ['insurance', 'Insurance'], ['lawyer', 'A lawyer'], ['none', 'Nothing yet']];
function topics(s) {
  const nonEU = !isEU(s), L = [];
  const T2 = (id, q, sub, a, b, think, check, go, show) => { if (show !== false) L.push({ id, q, sub, a, b, think, check, go }); };
  T2('where', 'Where should I live?', 'Coast, city, island or inland', -12, -6,
    ['The life you want day to day: beach, city buzz, golf, land', 'Airport and flights home, and the drive to them', 'Summer heat, winter rain and the English-speaking community'],
    ['Shortlist three areas', 'Visit in the season you will live there', 'Check the drive to the airport and schools'],
    { tool: 'fms', label: 'Find My Spain' });
  T2('visa', nonEU ? 'When do I need my visa?' : 'Do I need a visa?', nonEU ? 'It sets the pace for everything else' : 'No visa with an EU passport', nonEU ? -6 : -3, nonEU ? -1 : 0,
    nonEU ? ['Which visa fits how you will live and earn', 'You usually apply from the country where you live, 1 to 3 months before you travel', 'Certificates and translations expire, so order them in the right sequence'] : ['You register as a resident within 3 months of arriving', 'You show a job, self-employment, or enough money plus health cover', 'Each family member registers'],
    nonEU ? ['Choose your visa route', 'Order police and medical certificates', 'Book the consulate appointment'] : ['Gather proof of income or means', 'Arrange health cover', 'Book the registration appointment'],
    { tool: 'visa', label: 'Find My Visa Route' });
  T2('lawyer', 'Do I need a lawyer?', 'Who protects you, and when', -6, -1,
    ['Buying: the notary is not your lawyer. An independent lawyer checks title, debts and licences', 'Visa: a specialist prepares and checks your file', 'A Power of Attorney lets someone sign for you while you are away'],
    [buys(s) ? 'Appoint an independent lawyer before you reserve' : 'Have your rental contract checked', nonEU ? 'Decide who prepares your visa file' : 'Decide who handles your registration', 'Power of Attorney if you will not be in Spain'],
    { call: true, label: 'Ask Us on a Call' });
  T2('cost', 'What will my life cost?', 'Your month now against Spain', -10, -6,
    ['Rent or mortgage against what you pay now', 'Health cover, school fees and flights home', 'Exchange rates: a 10% move changes your budget'],
    ['Compare your month now with Spain', 'Keep 6 months of costs in reserve', nonEU ? 'Check your income against the visa threshold' : 'Check your income covers the move'],
    { tool: 'cost', label: 'Compare My Costs' });
  T2('home', s.home === 'rent' ? 'How do I find the right rental?' : buys(s) ? 'Rent first, or buy?' : 'Rent or buy?', s.home === 'rent' ? 'Deposits, guarantees and contracts' : 'Taxes, fees and the mortgage', s.home === 'buy' ? -7 : -3, s.home === 'buy' ? -1 : 0,
    s.home === 'rent' ? ['Landlords may ask for extra guarantees from foreign incomes', 'The legal deposit is one month; extra guarantees are capped', 'Long-term and seasonal rentals follow different rules'] : ['Buying costs add about 8% to 13% on top of the price', 'A Spanish mortgage for non-residents is usually 60% to 70%', 'Renting first lets you learn the area before you commit'],
    s.home === 'rent' ? ['Set your budget and areas', 'Prepare proof of income', 'Have the contract checked'] : ['Work out your buying costs', 'Check what a bank could lend you', 'Decide: buy now, or rent first'],
    s.home === 'rent' ? { tool: 'rental', label: 'Check My Rental Costs' } : { tool: 'buying', label: 'Check My Buying Costs' });
  T2('money', 'How will I move my money?', 'Without losing 2% to 4% to your bank', -4, -1,
    ['Banks often add 2% to 4% to the exchange rate', 'A specialist can lock a rate for a purchase date', 'Pensions and salaries can transfer every month'],
    ['Open a specialist transfer account', 'Plan the big transfers: deposit and completion', 'Open a Spanish bank account'],
    { tool: 'transfer', label: 'Check My Money Transfer' });
  T2('tax', 'How will Spain tax me?', 'Residency, income and the Beckham Law', -5, 0,
    ['Spend more than 183 days in Spain and you become tax resident', 'Residents are taxed on worldwide income; Americans still file in the US', s.work === 'job' || s.work === 'remote' ? 'The Beckham Law could mean a flat 24% on your Spanish work income' : 'Pensions, savings and property income each have their own rules'],
    ['Plan your arrival date with an adviser', 'Check the tax treaty with your country', s.work === 'job' || s.work === 'remote' ? 'Check Beckham Law before you start work' : 'Plan your first Spanish tax year'],
    s.work === 'job' || s.work === 'remote' ? { tool: 'beckham', label: 'Check My Beckham Position' } : { tool: 'tax', label: 'Map My Tax' });
  T2('schools', 'Which school, and when?', 'State, concertado or international', -9, -4,
    ['State schools charge no fees; international schools often cost €800 to €1,500 a month', 'State applications are usually in spring for September', 'Language: younger children usually adapt fastest'],
    ['Shortlist schools near your areas', 'Check application dates', 'Visit or call the schools'],
    { tool: 'schools', label: 'Find Our School' }, hasKids(s));
  T2('health', 'How will we get healthcare?', 'Public, private, or both', -3, -1,
    ['Most visas need private health cover with no gaps', 'Private cover usually costs €700 to €3,000 a year per person, rising with age', 'Public healthcare comes with work, an S1, or after a year on the padrón for €60 a month (€157 from 65)'],
    ['Choose cover that meets your visa rules', 'Bring your medical records', 'Register with a doctor when you arrive'],
    { tool: 'health', label: 'Find My Health Cover' });
  T2('insurance', 'What do we need insured?', 'Home, contents, car and life', -1, 1,
    ['Home and contents from the day you get the keys', 'A car needs Spanish insurance once it is on Spanish plates', 'Life cover if you have a mortgage'],
    ['Home and contents cover', brings(s, 'car') ? 'Car insurance' : 'Travel cover for the move', 'Check your life cover still applies'],
    { tool: 'insurance', label: 'Plan My Insurance' });
  T2('nie', 'When do I need my NIE?', 'Your number for life in Spain', buys(s) && s.home === 'buy' ? -5 : nonEU ? -3 : 0, buys(s) && s.home === 'buy' ? -3 : 1,
    ['You need it to buy, open a bank account, or sign utilities', nonEU ? 'With a visa, your NIE comes with it' : 'With an EU passport it comes with your registration', 'Buying first? You can get it before your visa'],
    ['Check if you have had one before', 'Pick your route', 'Plan it before your notary or bank date'],
    { tool: 'nie', label: 'Check My NIE Route' });
  T2('stuff', 'What do we bring?', 'Pets, furniture and the car', -4, 0,
    ['Many rentals come furnished: shipping is often not worth it', 'Pets need a microchip, rabies jab and a health certificate', isEU(s) ? 'An EU driving licence stays valid in Spain' : 'A non-EU licence is valid for 6 months once you are resident'],
    [brings(s, 'pets') ? 'Book the vet visits for your pets' : 'Decide what to sell and what to keep', brings(s, 'furniture') ? 'Get removals quotes' : 'Plan your luggage and flights', brings(s, 'car') ? 'Decide: import or buy in Spain' : 'Check your licence rules'],
    { call: true, label: 'Ask Us on a Call' });
  T2('settle', 'How do we settle in?', 'The first 30 days', 0, 2,
    ['Padrón at the town hall in week one', nonEU ? 'TIE card within a month of arriving' : 'EU registration within 3 months', 'Bank, doctor, phone and a few words of Spanish'],
    ['Book the padrón', nonEU ? 'Book the TIE appointment' : 'Book the registration', 'Find a Spanish class'],
    { tool: 'settle', label: 'Plan My First 90 Days' });
  return L.sort((x, y) => x.a - y.a);
}
function roadmap(s, c, mLeft) {
  const L = topics(s), sorted = s.sorted || [], chk = s.chk || {};
  let tot = 0, done = 0;
  const cards = L.map((t, i) => {
    const isSorted = sorted.includes(t.id);
    const ticks = t.check.map((x, j) => { const on = isSorted || !!chk[t.id + ':' + j]; tot++; if (on) done++; return [x, on, j]; });
    const late = !isSorted && t.a < -mLeft;
    const st = isSorted ? ['SORTED', 'ok'] : late ? ['START NOW', 'late'] : t.a >= 0 ? ['AFTER YOU LAND', 'after'] : ['START ' + mLabel(at(s, t.a)).toUpperCase(), 'when'];
    const n = ticks.filter(x => x[1]).length;
    const go = t.go.tool && T.tools[t.go.tool] ? `<button type="button" class="tm-go" data-tool="${t.go.tool}" data-mode="popup">${H.esc(t.go.label)}</button>`
      : t.go.page && T.services && T.services[t.go.page] ? `<a class="tm-go" href="https://sandtons.com${H.esc(T.services[t.go.page].path)}" target="_blank" rel="noopener">${H.esc(t.go.label)}</a>`
      : `<a class="tm-go dark" href="${H.esc(c.callUrl)}" target="_blank" rel="noopener">${H.esc(t.go.label)}</a>`;
    return `<div class="tm ${st[1]}"><div class="tm-h"><span class="ic">${TI[t.id]}</span><span class="no">${String(i + 1).padStart(2, '0')}</span><span class="chipx">${st[0]}</span></div>
      <h3>${H.esc(t.q)}</h3><p class="sb">${H.esc(t.sub)}</p>
      <div class="th"><span>THINK ABOUT</span><ul>${t.think.map(x => `<li>${H.esc(x)}</li>`).join('')}</ul></div>
      <div class="ck"><span>YOUR CHECKLIST <em>${n}/${ticks.length}</em></span>${ticks.map(x => `<button type="button" class="cb" data-act="tlchk" data-id="${t.id}:${x[2]}" aria-pressed="${x[1]}" ${isSorted ? 'disabled' : ''}><i></i><span>${H.esc(x[0])}</span></button>`).join('')}<div class="pb"><i style="width:${Math.round(n / ticks.length * 100)}%"></i></div></div>
      ${go}</div>`;
  });
  const pct = tot ? Math.round(done / tot * 100) : 0, R = 46, C = 2 * Math.PI * R;
  const nSorted = L.filter(t => sorted.includes(t.id)).length;
  const ring = `<svg viewBox="0 0 110 110" class="ring"><circle cx="55" cy="55" r="${R}" fill="none" stroke="#F3DDCF" stroke-width="12"/><circle cx="55" cy="55" r="${R}" fill="none" stroke="#E8701A" stroke-width="12" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 55 55)" stroke-linecap="butt"/><text x="55" y="58" text-anchor="middle" font-family="Arial" font-weight="800" font-size="26" fill="#441106">${pct}%</text><text x="55" y="76" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#7a5a4e" letter-spacing="1">READY</text></svg>`;
  return { pct, html: `<div class="tm-top"><div class="tm-ready">${ring}<div><span class="k">YOUR MOVE ROADMAP</span><h2>${L.length} big decisions, in the order to make them.</h2><p>${nSorted ? nSorted + ' already sorted. ' : ''}Tick things off as you go: your readiness score climbs with you. Each card opens the Sandtons tool or specialist for it.</p></div></div>
    <div class="tm-grid">${cards.join('')}</div></div>` };
}
const TM_CSS = `
.st-tool[data-tool="timeline"] .tm-top{margin:22px 0 6px}
.st-tool[data-tool="timeline"] .tm-ready{display:grid;grid-template-columns:120px minmax(0,1fr);gap:20px;align-items:center;background:var(--cream);border-left:6px solid var(--orange);padding:16px 20px;margin-bottom:14px}
.st-tool[data-tool="timeline"] .tm-ready .ring{width:120px;height:120px}
.st-tool[data-tool="timeline"] .tm-ready .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
.st-tool[data-tool="timeline"] .tm-ready h2{margin:4px 0 6px;font-size:24px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="timeline"] .tm-ready p{margin:0;font-size:14px;color:var(--ink)}
@media (max-width:600px){.st-tool[data-tool="timeline"] .tm-ready{grid-template-columns:90px minmax(0,1fr);padding:14px}.st-tool[data-tool="timeline"] .tm-ready .ring{width:90px;height:90px}.st-tool[data-tool="timeline"] .tm-ready h2{font-size:19px}}
.st-tool[data-tool="timeline"] .tm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}
.st-tool[data-tool="timeline"] .tm{background:#fff;border:1px solid var(--rule);display:flex;flex-direction:column;--tc:var(--brown)}
.st-tool[data-tool="timeline"] .tm.late{--tc:#B3261E}.st-tool[data-tool="timeline"] .tm.ok{--tc:#2E7D4F}.st-tool[data-tool="timeline"] .tm.when{--tc:var(--orange)}.st-tool[data-tool="timeline"] .tm.after{--tc:#7A5A9E}
.st-tool[data-tool="timeline"] .tm-h{display:flex;align-items:center;gap:10px;background:var(--tc);padding:12px 14px}
.st-tool[data-tool="timeline"] .tm-h .ic{flex:0 0 44px;height:44px;display:block}
.st-tool[data-tool="timeline"] .tm-h .ic svg{width:100%;height:100%}
.st-tool[data-tool="timeline"] .tm-h .no{font-size:13px;font-weight:800;color:rgba(255,255,255,.75)}
.st-tool[data-tool="timeline"] .tm-h .chipx{margin-left:auto;background:#fff;color:var(--tc);font-size:10px;font-weight:800;letter-spacing:.08em;padding:4px 8px;white-space:nowrap}
.st-tool[data-tool="timeline"] .tm h3{margin:12px 14px 0;font-size:19px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="timeline"] .tm .sb{margin:2px 14px 0;font-size:13px;color:var(--grey)}
.st-tool[data-tool="timeline"] .tm .th{margin:10px 14px 0;background:#FBF6F2;padding:10px 12px}
.st-tool[data-tool="timeline"] .tm .th span,.st-tool[data-tool="timeline"] .tm .ck>span{display:flex;justify-content:space-between;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
.st-tool[data-tool="timeline"] .tm .ck>span em{font-style:normal;color:var(--brown);letter-spacing:0}
.st-tool[data-tool="timeline"] .tm .th ul{margin:6px 0 0;padding:0;list-style:none}
.st-tool[data-tool="timeline"] .tm .th li{font-size:12.5px;color:var(--ink);padding:3px 0 3px 18px;position:relative;line-height:1.4}
.st-tool[data-tool="timeline"] .tm .th li::before{content:"?";position:absolute;left:0;top:4px;width:13px;height:13px;border-radius:50%;background:var(--tc);color:#fff;font-size:9px;font-weight:900;display:flex;align-items:center;justify-content:center}
.st-tool[data-tool="timeline"] .tm .ck{margin:10px 14px 0}
.st-tool[data-tool="timeline"] .tm .cb{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:none;border:0;border-top:1px dashed var(--rule);padding:8px 0;font-size:13px;color:var(--ink);cursor:pointer;font-family:inherit}
.st-tool[data-tool="timeline"] .tm .cb:disabled{cursor:default}
.st-tool[data-tool="timeline"] .tm .cb i{flex:0 0 18px;height:18px;border:2px solid #C9B8AC;background:#fff;display:flex;align-items:center;justify-content:center}
.st-tool[data-tool="timeline"] .tm .cb[aria-pressed="true"] span{color:#7a5a4e;text-decoration:line-through}
.st-tool[data-tool="timeline"] .tm .cb[aria-pressed="true"] i{background:#2E7D4F;border-color:#2E7D4F}
.st-tool[data-tool="timeline"] .tm .cb[aria-pressed="true"] i::after{content:"\\2713";color:#fff;font-size:12px;font-weight:900}
.st-tool[data-tool="timeline"] .tm .pb{height:5px;background:#EFE6DF;margin:6px 0 0}
.st-tool[data-tool="timeline"] .tm .pb i{display:block;height:100%;background:#2E7D4F}
.st-tool[data-tool="timeline"] .tm-go{margin:12px 14px 14px;margin-top:auto;background:var(--orange);color:#fff;border:0;padding:11px 12px;font-weight:700;font-size:14px;text-align:center;text-decoration:none;cursor:pointer;font-family:inherit}
.st-tool[data-tool="timeline"] .tm .ck{margin-bottom:12px}
.st-tool[data-tool="timeline"] .tm-go.dark{background:var(--brown)}
.st-tool[data-tool="timeline"] .tm-go:hover{filter:brightness(.92)}
.st-tool[data-tool="timeline"] .opt.tl-ic.sm .g{width:44px;height:44px}
`;
(function () { try { if (!document.getElementById('tm-css')) { const st = document.createElement('style'); st.id = 'tm-css'; st.textContent = TM_CSS; document.head.appendChild(st); } } catch (e) {} })();

/* ---------- live roadmap preview beside every question (21 Nov) ---------- */
const SHORT = { where: 'Where to live', visa: 'Visa', lawyer: 'Lawyer', cost: 'Living costs', home: 'Rent or buy', money: 'Money transfer', tax: 'Tax', schools: 'Schools', health: 'Healthcare', insurance: 'Insurance', nie: 'NIE', stuff: 'What to bring', settle: 'Settling in' };
function readyPct(s) { const L = topics(s), so = s.sorted || []; const n = L.filter(t => so.includes(t.id)).length; return { L, n, pct: L.length ? Math.round(n / L.length * 100) : 0 }; }
function miniRing(pct, size) {
  const R = 40, C = 2 * Math.PI * R;
  return `<svg viewBox="0 0 100 100" style="width:${size}px;height:${size}px"><circle cx="50" cy="50" r="${R}" fill="none" stroke="#F3DDCF" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#441106">${pct}%</text></svg>`;
}
function preview(s) {
  const r = readyPct(s), so = s.sorted || [];
  const days = s.when && s.when !== 'unsure' ? Math.max(0, H.daysFrom(fromYM(s.when))) : null;
  return `<aside class="tl-prev"><div class="pv-h"><span class="k">YOUR ROADMAP IS TAKING SHAPE</span>${miniRing(r.pct, 64)}</div>
    <b class="pv-t">${r.L.length} decisions${days != null ? `, ${days} days to Spain` : ''}</b>
    <div class="pv-g">${r.L.map((t, i) => `<span class="${so.includes(t.id) ? 'ok' : ''}"><i>${TI[t.id]}</i>${H.esc(SHORT[t.id])}</span>`).join('')}</div>
    <p class="pv-f">Each one becomes a card with things to think about, a checklist and the tool that answers it.</p></aside>`;
}
const wrapQ = (s, html) => `<div class="tl-q2"><div class="mn">${html}</div>${preview(s)}</div>`;
function sortedCards(s) {
  const r = readyPct(s), so = s.sorted || [];
  return `<div class="tl-srt-h">${miniRing(r.pct, 84)}<div><b>Your move readiness</b><p>Tap every decision you have already made. We build your roadmap around the rest.</p></div></div>
  <div class="tl-srt">${r.L.map((t, i) => { const on = so.includes(t.id); return `<button type="button" class="srt ${on ? 'on' : ''}" data-m="sorted" data-v="${t.id}" aria-pressed="${on}"><span class="hd"><i>${TI[t.id]}</i><em>${String(i + 1).padStart(2, '0')}</em><u>${on ? 'SORTED' : 'TO DO'}</u></span><b>${H.esc(t.q)}</b><small>${H.esc(t.sub)}</small></button>`; }).join('')}
  <button type="button" class="srt none ${so.includes('none') ? 'on' : ''}" data-m="sorted" data-v="none" aria-pressed="${so.includes('none')}"><span class="hd"><i>${ART.none}</i><em></em><u>${so.includes('none') ? 'CHOSEN' : 'START FRESH'}</u></span><b>Nothing yet</b><small>Show me every decision from the start</small></button></div>`;
}
const PV_CSS = `
.st-tool[data-tool="timeline"] .tl-q2{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:18px;align-items:start}
@media (max-width:900px){.st-tool[data-tool="timeline"] .tl-q2{grid-template-columns:minmax(0,1fr)}}
.st-tool[data-tool="timeline"] .tl-prev{background:var(--brown);color:#fff;padding:14px;position:sticky;top:12px}
.st-tool[data-tool="timeline"] .tl-prev .pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
.st-tool[data-tool="timeline"] .tl-prev .pv-h svg circle:first-child{stroke:rgba(255,255,255,.18)}
.st-tool[data-tool="timeline"] .tl-prev .pv-h svg text{fill:#fff}
.st-tool[data-tool="timeline"] .tl-prev .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);max-width:150px}
.st-tool[data-tool="timeline"] .tl-prev .pv-t{display:block;font-size:17px;margin:6px 0 10px;font-family:var(--display)}
.st-tool[data-tool="timeline"] .tl-prev .pv-g{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.st-tool[data-tool="timeline"] .tl-prev .pv-g span{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.08);padding:5px 6px;font-size:11.5px;font-weight:700}
.st-tool[data-tool="timeline"] .tl-prev .pv-g span.ok{background:#2E7D4F}
.st-tool[data-tool="timeline"] .tl-prev .pv-g i{flex:0 0 22px;height:22px;display:block}.st-tool[data-tool="timeline"] .tl-prev .pv-g i svg{width:100%;height:100%}
.st-tool[data-tool="timeline"] .tl-prev .pv-f{margin:10px 0 0;font-size:12px;color:#F3DDCF;line-height:1.45}
@keyframes pvIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (max-width:900px){.st-tool[data-tool="timeline"] .tl-prev{position:static}.st-tool[data-tool="timeline"] .tl-prev .pv-g{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}}
.st-tool[data-tool="timeline"] .tl-srt-h{display:flex;gap:16px;align-items:center;background:#fff;border-left:6px solid var(--orange);padding:12px 16px;margin:0 0 12px}
.st-tool[data-tool="timeline"] .tl-srt-h b{display:block;font-size:18px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="timeline"] .tl-srt-h p{margin:2px 0 0;font-size:13.5px;color:var(--ink)}
.st-tool[data-tool="timeline"] .tl-srt{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.st-tool[data-tool="timeline"] .srt{display:flex;flex-direction:column;text-align:left;background:#fff;border:1px solid var(--rule);padding:0;cursor:pointer;font-family:inherit;transition:transform .15s,box-shadow .15s;--tc:var(--orange)}
.st-tool[data-tool="timeline"] .srt:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.14)}
.st-tool[data-tool="timeline"] .srt.on{--tc:#2E7D4F;border-color:#2E7D4F;box-shadow:0 0 0 2px #2E7D4F}
.st-tool[data-tool="timeline"] .srt.none{--tc:var(--brown)}
.st-tool[data-tool="timeline"] .srt .hd{display:flex;align-items:center;gap:8px;background:var(--tc);padding:9px 10px}
.st-tool[data-tool="timeline"] .srt .hd i{flex:0 0 34px;height:34px;display:block}.st-tool[data-tool="timeline"] .srt .hd i svg{width:100%;height:100%}
.st-tool[data-tool="timeline"] .srt .hd em{font-style:normal;font-size:12px;font-weight:800;color:rgba(255,255,255,.75)}
.st-tool[data-tool="timeline"] .srt .hd u{margin-left:auto;text-decoration:none;background:#fff;color:var(--tc);font-size:9.5px;font-weight:800;letter-spacing:.08em;padding:3px 7px}
.st-tool[data-tool="timeline"] .srt b{display:block;padding:10px 12px 0;font-size:15.5px;color:var(--brown);font-family:var(--display);line-height:1.25}
.st-tool[data-tool="timeline"] .srt small{display:block;padding:3px 12px 12px;font-size:12.5px;color:var(--grey)}
`;
(function () { try { if (!document.getElementById('pv-css')) { const st = document.createElement('style'); st.id = 'pv-css'; st.textContent = PV_CSS; document.head.appendChild(st); } } catch (e) {} })();
/* ---------- analyse ---------- */
function analyse(s, c) {
  const md = moveDate(s), days = Math.max(0, H.daysFrom(md)), mLeft = monthsTo(md);
  const list = tasks(s), n = people(s);
  const need = Math.max(isEU(s) ? 3 : 6, s.home === 'buy' ? 7 : 0, hasKids(s) ? 9 : 0);
  const late = list.filter(x => x.a < -mLeft && x.b < 0);
  const lvl = mLeft >= need ? 0 : mLeft >= need - 2 ? 1 : 2;
  const V = [['ON TRACK', 'You have time, if you start in the right order', '#2E7D4F'], ['TIGHT', 'Your date works, with no time to waste', '#B7791F'], ['VERY TIGHT', 'Some steps should already have started', '#B3261E']][lvl];
  const undated = !s.when || s.when === 'unsure';
  if (undated) V.splice(0, 3, 'NO DATE YET', 'Your steps in order, ready for a date', '#2F5F8A');
  const handled = list.filter(x => x.us);
  const why = [], watch = [];
  why.push(['ok', `Your move readiness is ${roadmap(s, c, mLeft).pct}%. Each decision card shows what to think about and the tool that answers it.`]);
  why.push(['ok', undated ? `${list.length} steps across ${new Set(list.map(x => x.lane)).size} lanes, in order. With no date yet, we show them against ${mLong(md)} as an example. Pick a month and every date updates.` : `${list.length} steps across ${new Set(list.map(x => x.lane)).size} lanes, timed back from ${mLong(md)}.`]);
  why.push([isEU(s) ? 'ok' : 'q', isEU(s) ? 'With an EU passport there is no visa. You register within 3 months of arriving.' : 'Your visa sets the pace. Documents first, then the application, usually in the 3 months before you travel.']);
  if (s.home === 'buy') why.push(['q', 'Buying before you move adds the NIE, a mortgage and the notary to the same months.']);
  if (s.home === 'rentbuy') why.push(['ok', 'Renting first takes the purchase out of your moving months. You buy once you know the area.']);
  if (hasKids(s)) why.push(['q', 'School places are the earliest step. Spanish state schools take applications in spring for September.']);
  if (late.length) watch.push(['Already behind', `${late.length} step${late.length > 1 ? 's' : ''} should have started: ${late.slice(0, 3).map(x => x.name.toLowerCase()).join(', ')}. A call now protects your date.`]);
  if (!isEU(s)) watch.push(['Document validity', 'Police certificates, medical certificates and translations expire. Getting the order right avoids paying twice.']);
  if (brings(s, 'pets')) watch.push(['Pet travel', 'An ISO microchip first, then a rabies vaccination at least 21 days before travel, then a health certificate issued in the last 10 days before you travel.']);
  if (brings(s, 'furniture')) watch.push(['Shipping furniture', 'A container is often not worth it: many rentals come furnished. We help you decide what to ship and what to buy in Spain.']);
  if (brings(s, 'car')) watch.push(['Your car and licence', (isEU(s) ? 'Your EU licence stays valid in Spain. ' : s.from === 'uk' ? 'Your UK licence is valid for 6 months after you become resident, then exchanged without a test. ' : 'Your licence is valid for 6 months after you become resident and cannot be exchanged, so you sit the Spanish theory and driving tests. ') + (isEU(s) ? 'Your car must go on Spanish plates; buying in Spain is often simpler.' : 'A car you have owned for 6 months can come in without duty or VAT within 12 months of moving, on Spanish plates; buying in Spain is often simpler.')]);
  if (s.work === 'job') watch.push(['Beckham Law deadline', 'You apply within 6 months of registering with Spanish social security. Miss it and the 24% rate is gone.']);
  if (!watch.length) watch.push(['Appointments', 'Padrón and residence appointments can take weeks to find in busy areas. Book them as soon as you have an address.']);
  const key = lvl === 2 ? { label: 'START', text: 'This week', sub: 'Book a call and we put the steps in order', state: 'soon' } : { label: 'START BY', text: at(s, -need) <= today() ? 'This month' : mLong(at(s, -need)), sub: list.slice().sort((a, b) => a.a - b.a)[0].name };
  const stats = [['DAYS TO SPAIN', String(days), mLong(md)], ['STEPS', String(list.length), new Set(list.map(x => x.lane)).size + ' lanes'], [late.length ? 'RUNNING LATE' : 'TIME IN HAND', late.length ? String(late.length) : Math.max(0, Math.floor(mLeft - need)) + ' months', late.length ? 'Steps to catch up' : 'Before the first step is due'], ['SANDTONS HANDLES', String(handled.length), 'of your ' + list.length + ' steps']];
  const rm = roadmap(s, c, mLeft);
  const topHtml = `<div class="tl-top"><div class="tl-count" style="--c:${V[2]}"><div class="big"><b>${days}</b><span>days to Spain</span></div><div class="mid"><span class="vb" style="background:${V[2]}">${V[0]}</span><h2>Landing ${H.esc(LIFEN[s.life] || 'in Spain')} in ${mLong(md)}.</h2><p>${n > 1 ? n + ' of you' : 'Just you'}. ${list.length} steps, ${handled.length} of them handled by Sandtons.${s.when === 'unsure' ? ' We picked the date for you; change it any time.' : ''}</p></div><div class="plane">${ART.plane}</div></div>
    <div class="tl-stats">${stats.map(x => `<div><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2])}</em></div>`).join('')}</div>
    ${rm.html}
    <h2 class="tl-h">Your road to Spain</h2>${road(s, list, mLeft)}
    <h2 class="tl-h">Month by month</h2><p class="tl-lead">Five lanes, from today to six months after you land. Each bar is a step, coloured by lane. Most of them Sandtons can run for you.</p>${lanes(s, list, mLeft)}</div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul class="tl-handle">${handled.slice(0, 8).map(x => `<li><span>${H.esc(x.name)}</span>${chip(x.svc)}</li>`).join('')}</ul>`, highlight: 'One team, every step', highlightSub: 'Visa, NIE, home, money, schools and insurance, timed together. Fixed quotes agreed on your call.' };
  const steps = [
    { title: 'Book a Moving Call', text: 'A relocation specialist goes through your timeline with you, puts the steps in the right order and says what we handle.', url: c.callUrl, button: 'Book a Moving Call', primary: true },
    { title: 'Read Moving to Spain Made Simple', text: 'Visas, healthcare, housing, money, schools and pets, in one guide.', url: c.guideUrl, button: 'Read the guide', guide: 'Moving to Spain Made Simple' },
    { cross: isEU(s) ? 'nie' : 'visa' }, { cross: s.home === 'rent' ? 'rental' : 'buying' },
    { title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your timeline sits in My Hub with your other results, and your progress once we start.' : 'My Hub is opening by invitation. Request early access to keep your timeline there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub },
    { title: 'Build your whole Spain plan', text: 'Your timeline alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
  ];
  return {
    verdict: { label: V[0], title: V[1], colour: V[2] },
    summary: `Landing ${LIFEN[s.life] || 'in Spain'} in ${mLong(md)}, ${list.length} steps to plan.`,
    figures: fig, keyDate: key, why, watch, topHtml,
    watchHtml: `<div class="tl-watch">${watch.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`,
    extraCards: [
      { title: 'YOUR FIRST 30 DAYS IN SPAIN', html: first30(s) },
      { title: 'THE TOOLS FOR EACH STEP', html: svcGrid(list) },
      { title: 'MY SPAIN PLAN', html: planBanner(c, s) }],
    emailExtras: [{ title: 'YOUR STEPS', items: list.slice().sort((a, b) => a.a - b.a).map(x => mLabel(at(s, x.a)) + ' to ' + mLabel(at(s, x.b)) + ': ' + x.name) }],
    steps,
    sample: [['MOVE', mLong(md)], ['DAYS TO SPAIN', String(days)], ['STEPS', list.length + ', ' + handled.length + ' by Sandtons', 'o'], ['READINESS', rm.pct + '%']],
    card: { figure: days + ' days', after: '', sub: 'to ' + mLong(md) },
    fine: 'Your timeline uses typical planning windows for each step, not guarantees: consulates, offices and schools set their own dates. Not legal or tax advice. Version ' + D.version + ', ' + D.asOf + '.' + (D.status ? ' ' + D.status + '.' : ''),
    fields: { from: s.from, work: s.work || '', who: s.who || '', people: n, bring: (s.bring || []).join(','), sorted: (s.sorted || []).join(','), readiness: rm.pct, home: s.home || '', life: s.life || '', move: ym(md), days, level: V[0] }
  };
}

/* ---------- question helpers ---------- */
function pics(U, key, list, map) {
  return `<div class="opts tl-pics">${list.map(o => map[o[0]] ? U.opt(key, o[0], o[1], o[2] || '', 'photo pic', `<i class="ph" style="background-image:url(${SRC(map[o[0]])})"></i>`) : U.opt(key, o[0], o[1], o[2] || '', 'unsure')).join('')}</div>`;
}
function icons(U, key, list) { return `<div class="opts tl-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'tl-ic', `<em class="g">${ART[o[0]] || ''}</em>`)).join('')}</div>`; }
function multi(s, key, list) {
  const arr = s[key] || [];
  return `<div class="opts tl-icons">${list.map(o => `<button type="button" class="opt tl-ic" data-m="${key}" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${ART[o[0]]}</em><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>`;
}
function months(U, s) {
  const t = today(), out = [];
  for (let i = 2; i <= 19; i++) { const d = new Date(t.getFullYear(), t.getMonth() + i, 1); out.push(d); }
  const season = m => [11, 0, 1].includes(m) ? 'w' : [2, 3, 4].includes(m) ? 'sp' : [5, 6, 7].includes(m) ? 'su' : 'au';
  return `<div class="tl-cal">${out.map(d => `<button type="button" class="opt tl-m ${season(d.getMonth())}" data-k="when" data-v="${ym(d)}" aria-pressed="${s.when === ym(d)}"><span>${d.getFullYear()}</span><b>${H.MONTHS[d.getMonth()].slice(0, 3)}</b></button>`).join('')}<button type="button" class="opt tl-m unsure" data-k="when" data-v="unsure" aria-pressed="${s.when === 'unsure'}"><b>Not sure yet</b><span>Plan it for me</span></button></div>`;
}
function sortedTiles(s) {
  const arr = s.sorted || [], list = SORTED.filter(o => o[0] !== 'schools' || hasKids(s));
  return `<div class="opts tl-icons">${list.map(o => `<button type="button" class="opt tl-ic sm" data-m="sorted" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${o[0] === 'none' ? ART.none : TI[o[0]]}</em><b>${o[1]}</b></button>`).join('')}</div>`;
}
function trail(s, upto) {
  const N = { from: { us: 'US passport', uk: 'UK passport', eu: 'EU passport', other: 'Other passport' }, work: { retire: 'Retiring', remote: 'Remote work', job: 'Job in Spain', own: 'Own business' }, who: { me: 'Just me', partner: 'Couple', partner_kids: 'Family', kids: 'With children' }, home: { rent: 'Renting', buy: 'Buying', rentbuy: 'Rent then buy' } };
  const out = []; for (const k of ['from', 'work', 'who', 'home']) { if (k === upto) break; if (s[k] && N[k][s[k]]) out.push(N[k][s[k]]); }
  if (upto === 'when' || upto === 'life' || upto === 'sorted') (s.bring || []).filter(x => x !== 'none').forEach(x => out.push({ pets: 'Pets', furniture: 'Furniture', car: 'Car' }[x]));
  return out.length ? `<div class="tl-trail"><span>Your move so far</span>${out.map(x => `<i>${H.esc(x)}</i>`).join('')}</div>` : '';
}

const CSS = `
.st-tool[data-tool="timeline"] .tl-trail{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
.st-tool[data-tool="timeline"] .tl-trail span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);margin-right:4px;text-transform:uppercase}
.st-tool[data-tool="timeline"] .tl-trail i{font-style:normal;background:var(--brown);color:#fff;font-size:12px;font-weight:700;padding:5px 10px}
.st-tool[data-tool="timeline"] .tl-pics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.st-tool[data-tool="timeline"] .tl-pics .opt.pic{min-height:170px}
.st-tool[data-tool="timeline"] .tl-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
.st-tool[data-tool="timeline"] .tl-pics .opt.pic b,.st-tool[data-tool="timeline"] .tl-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
.st-tool[data-tool="timeline"] .tl-icons{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.st-tool[data-tool="timeline"] .opt.tl-ic{align-items:center;text-align:center;padding:20px 12px 16px;gap:6px;transition:transform .15s,box-shadow .15s}
.st-tool[data-tool="timeline"] .opt.tl-ic .g{display:block;width:56px;height:56px;margin-bottom:4px}
.st-tool[data-tool="timeline"] .opt.tl-ic .g svg{width:100%;height:100%}
.st-tool[data-tool="timeline"] .opt.tl-ic:hover,.st-tool[data-tool="timeline"] .opt.pic:hover,.st-tool[data-tool="timeline"] .opt.tl-m:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
.st-tool[data-tool="timeline"] .opt.tl-ic[aria-pressed="true"]{border:2px solid var(--orange);padding:19px 11px 15px;background:#FFF7F0}
.st-tool[data-tool="timeline"] .tl-cal{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.st-tool[data-tool="timeline"] .opt.tl-m{align-items:center;text-align:center;padding:12px 6px;min-height:0;border-top:5px solid var(--sc,#E8701A);gap:0}
.st-tool[data-tool="timeline"] .opt.tl-m b{font-size:20px;font-family:var(--display)}
.st-tool[data-tool="timeline"] .opt.tl-m span{font-size:11px;letter-spacing:.08em}
.st-tool[data-tool="timeline"] .opt.tl-m.w{--sc:#5B8DB8}.st-tool[data-tool="timeline"] .opt.tl-m.sp{--sc:#2E7D4F}.st-tool[data-tool="timeline"] .opt.tl-m.su{--sc:#E8701A}.st-tool[data-tool="timeline"] .opt.tl-m.au{--sc:#B7791F}
.st-tool[data-tool="timeline"] .opt.tl-m.unsure{grid-column:span 2;--sc:#441106}
.st-tool[data-tool="timeline"] .opt.tl-m[aria-pressed="true"]{background:var(--orange);border-color:var(--orange)}
.st-tool[data-tool="timeline"] .opt.tl-m[aria-pressed="true"] b,.st-tool[data-tool="timeline"] .opt.tl-m[aria-pressed="true"] span{color:#fff}
@media (max-width:700px){.st-tool[data-tool="timeline"] .tl-cal{grid-template-columns:repeat(3,minmax(0,1fr))}.st-tool[data-tool="timeline"] .opt.tl-m.unsure{grid-column:span 3}}
.st-tool[data-tool="timeline"] .tl-top{margin:0 0 18px}
.st-tool[data-tool="timeline"] .tl-count{display:grid;grid-template-columns:auto minmax(0,1fr) 120px;gap:22px;align-items:center;background:linear-gradient(120deg,var(--brown) 0%,#6A2A12 60%,var(--orange) 140%);color:#fff;padding:22px 26px;position:relative;overflow:hidden}
.st-tool[data-tool="timeline"] .tl-count .big{background:#fff;color:var(--brown);padding:14px 20px;text-align:center;min-width:150px;border-bottom:6px solid var(--c)}
.st-tool[data-tool="timeline"] .tl-count .big b{display:block;font-size:56px;line-height:1;font-family:var(--display);color:var(--orange)}
.st-tool[data-tool="timeline"] .tl-count .big span{font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
.st-tool[data-tool="timeline"] .tl-count .vb{display:inline-block;color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 10px;margin-bottom:8px}
.st-tool[data-tool="timeline"] .tl-count h2{margin:0 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
.st-tool[data-tool="timeline"] .tl-count p{margin:0;color:#F3DDCF;font-size:14px}
.st-tool[data-tool="timeline"] .tl-count .plane svg{width:110px;height:110px;transform:rotate(-8deg);opacity:.9}
@media (max-width:700px){.st-tool[data-tool="timeline"] .tl-count{grid-template-columns:minmax(0,1fr);padding:18px}.st-tool[data-tool="timeline"] .tl-count .plane{position:absolute;right:8px;top:8px;opacity:.35}.st-tool[data-tool="timeline"] .tl-count .plane svg{width:70px;height:70px}}
.st-tool[data-tool="timeline"] .tl-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 0}
.st-tool[data-tool="timeline"] .tl-stats div{background:#fff;border:1px solid var(--rule);border-top:4px solid var(--orange);padding:12px 14px}
.st-tool[data-tool="timeline"] .tl-stats div:last-child{background:var(--orange);border-color:var(--orange);color:#fff}
.st-tool[data-tool="timeline"] .tl-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
.st-tool[data-tool="timeline"] .tl-stats div:last-child span,.st-tool[data-tool="timeline"] .tl-stats div:last-child em,.st-tool[data-tool="timeline"] .tl-stats div:last-child b{color:#fff}
.st-tool[data-tool="timeline"] .tl-stats b{display:block;font-size:26px;color:var(--brown);font-family:var(--display);margin:2px 0}
.st-tool[data-tool="timeline"] .tl-stats em{font-style:normal;font-size:12px;color:var(--grey)}
@media (max-width:700px){.st-tool[data-tool="timeline"] .tl-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
.st-tool[data-tool="timeline"] .tl-h{margin:26px 0 4px;font-size:24px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="timeline"] .tl-lead{margin:0 0 12px;font-size:13.5px;color:var(--grey)}
.st-tool[data-tool="timeline"] .tl-road{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px;position:relative;margin-top:12px;padding-top:6px}
.st-tool[data-tool="timeline"] .tl-road::before{content:"";position:absolute;left:4%;right:4%;top:38px;height:10px;background:repeating-linear-gradient(90deg,#fff 0 14px,transparent 14px 26px),#3A2A22;border-radius:6px}
.st-tool[data-tool="timeline"] .tl-road .st{position:relative;background:#fff;border:1px solid var(--rule);border-top:5px solid var(--c);padding:52px 12px 12px;margin-top:36px}
.st-tool[data-tool="timeline"] .tl-road .ic{position:absolute;top:-34px;left:50%;transform:translateX(-50%);width:62px;height:62px;border-radius:50%;background:var(--c);display:flex;align-items:center;justify-content:center;border:4px solid #fff;box-shadow:0 6px 16px rgba(68,17,6,.18)}
.st-tool[data-tool="timeline"] .tl-road .ic svg{width:34px;height:34px}
.st-tool[data-tool="timeline"] .tl-road .n{position:absolute;top:8px;right:10px;font-size:12px;font-weight:800;color:var(--c)}
.st-tool[data-tool="timeline"] .tl-road b{display:block;text-align:center;font-size:16px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="timeline"] .tl-road .w{display:block;text-align:center;font-size:11.5px;font-weight:800;letter-spacing:.06em;color:var(--c);margin:2px 0 8px;text-transform:uppercase}
.st-tool[data-tool="timeline"] .tl-road .late .w{color:#B3261E}
.st-tool[data-tool="timeline"] .tl-road .late{box-shadow:0 0 0 2px #B3261E inset}
.st-tool[data-tool="timeline"] .tl-road ul{list-style:none;margin:0;padding:0}
.st-tool[data-tool="timeline"] .tl-road li{font-size:12.5px;color:var(--ink);padding:5px 0 5px 14px;border-top:1px dashed var(--rule);position:relative}
.st-tool[data-tool="timeline"] .tl-road li::before{content:"";position:absolute;left:0;top:11px;width:7px;height:7px;border-radius:50%;background:var(--c)}
@media (max-width:760px){.st-tool[data-tool="timeline"] .tl-road{grid-auto-flow:row;padding-left:30px}.st-tool[data-tool="timeline"] .tl-road::before{left:8px;right:auto;top:0;bottom:0;width:10px;height:auto;background:repeating-linear-gradient(180deg,#fff 0 14px,transparent 14px 26px),#3A2A22}.st-tool[data-tool="timeline"] .tl-road .st{margin-top:0;padding:14px 12px 12px 54px}.st-tool[data-tool="timeline"] .tl-road .ic{left:-6px;top:12px;transform:none;width:50px;height:50px}.st-tool[data-tool="timeline"] .tl-road b,.st-tool[data-tool="timeline"] .tl-road .w{text-align:left}}
.st-tool[data-tool="timeline"] .tl-gw{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--rule);background:#fff}
.st-tool[data-tool="timeline"] .tl-g{min-width:760px;position:relative;padding:30px 10px 12px}
.st-tool[data-tool="timeline"] .tl-g .hd,.st-tool[data-tool="timeline"] .tl-g .ln{display:grid;grid-template-columns:150px minmax(0,1fr)}
.st-tool[data-tool="timeline"] .tl-g .hd{grid-template-columns:150px repeat(var(--n),minmax(0,1fr));font-size:10.5px;font-weight:800;letter-spacing:.04em;color:var(--grey);padding-bottom:6px;border-bottom:1px solid var(--rule)}
.st-tool[data-tool="timeline"] .tl-g .hd span{text-align:center}
.st-tool[data-tool="timeline"] .tl-g .hd span.mv{background:var(--orange);color:#fff}
.st-tool[data-tool="timeline"] .tl-g .ln{align-items:start;border-bottom:1px dashed var(--rule);padding:6px 0}
.st-tool[data-tool="timeline"] .tl-g .lb{font-size:12px;font-weight:800;color:var(--brown);display:flex;gap:8px;align-items:center;padding-top:4px}
.st-tool[data-tool="timeline"] .tl-g .lb::before{content:"";width:12px;height:12px;background:var(--c);flex:0 0 12px}
.st-tool[data-tool="timeline"] .tl-g .tr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px 0;grid-auto-flow:row dense}
.st-tool[data-tool="timeline"] .tl-g .tlb{background:var(--c);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;margin:0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 6px rgba(68,17,6,.15)}
.st-tool[data-tool="timeline"] .tl-g .tlb.late{background:repeating-linear-gradient(135deg,var(--c) 0 8px,#B3261E 8px 12px)}
.st-tool[data-tool="timeline"] .tl-g .tlb i{font-style:normal;background:#fff;color:#B3261E;border-radius:50%;display:inline-flex;width:14px;height:14px;align-items:center;justify-content:center;margin-right:5px;font-size:10px}
.st-tool[data-tool="timeline"] .tl-g .now{position:absolute;top:30px;bottom:0;left:calc(160px + (100% - 170px) * var(--x));width:0;border-left:2px dashed var(--brown);pointer-events:none}
.st-tool[data-tool="timeline"] .tl-g .fly{position:absolute;top:2px;left:calc(160px + (100% - 170px) * var(--x) - 14px);width:28px;height:28px;background:var(--orange);border-radius:50%;padding:4px;pointer-events:none}
.st-tool[data-tool="timeline"] .tl-g .fly svg{width:100%;height:100%}
.st-tool[data-tool="timeline"] .tl-key{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--grey);margin:8px 0 0}
.st-tool[data-tool="timeline"] .tl-key span::before{content:"";display:inline-block;width:14px;height:10px;margin-right:6px;vertical-align:middle}
.st-tool[data-tool="timeline"] .tl-key .k1::before{border-left:2px dashed var(--brown);width:0;height:12px}
.st-tool[data-tool="timeline"] .tl-key .k2::before{background:var(--orange)}
.st-tool[data-tool="timeline"] .tl-key .k3::before{display:none}.st-tool[data-tool="timeline"] .tl-key .k4{display:none;font-weight:700;color:var(--orange)}.st-tool[data-tool="timeline"] .tl-key .k4::before{display:none}@media (max-width:800px){.st-tool[data-tool="timeline"] .tl-key .k4{display:inline}}
.st-tool[data-tool="timeline"] .tl-key i{font-style:normal;background:#B3261E;color:#fff;border-radius:50%;display:inline-flex;width:14px;height:14px;align-items:center;justify-content:center;font-size:10px;margin-right:4px}
.st-tool[data-tool="timeline"] .tl-handle{list-style:none;margin:10px 0 12px;padding:0;display:grid;gap:6px}
.st-tool[data-tool="timeline"] .tl-handle li{display:flex;justify-content:space-between;gap:10px;align-items:center;background:#FFF7F0;border-left:4px solid var(--orange);padding:8px 10px;font-size:13.5px;color:var(--ink)}
.st-tool[data-tool="timeline"] .tl-chip{border:1.5px solid var(--orange);background:#fff;color:var(--orange);font-size:11px;font-weight:800;padding:4px 8px;cursor:pointer;white-space:nowrap}
.st-tool[data-tool="timeline"] .tl-chip:hover{background:var(--orange);color:#fff}
.st-tool[data-tool="timeline"] .tl-chip.off{border-color:#D8C5B8;color:#7a5a4e;cursor:default}
.st-tool[data-tool="timeline"] .tl-30{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.st-tool[data-tool="timeline"] .tl-30>div{background:var(--cream);padding:14px;border-top:4px solid #2E7D4F;position:relative}
.st-tool[data-tool="timeline"] .tl-30 .d{position:absolute;top:10px;right:10px;width:26px;height:26px;border-radius:50%;background:#2E7D4F;color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}
.st-tool[data-tool="timeline"] .tl-30 b{display:block;font-size:15px;color:var(--brown);padding-right:30px}
.st-tool[data-tool="timeline"] .tl-30 p{margin:4px 0 0;font-size:12.5px;color:var(--ink)}
.st-tool[data-tool="timeline"] .tl-svc{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
.st-tool[data-tool="timeline"] .tl-svc>div{border:1px solid var(--rule);padding:12px;display:flex;flex-direction:column;gap:6px;background:#fff}
.st-tool[data-tool="timeline"] .tl-svc img{width:64px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 4px 10px rgba(68,17,6,.15)}
.st-tool[data-tool="timeline"] .tl-svc .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);text-transform:uppercase}
.st-tool[data-tool="timeline"] .tl-svc b{font-size:14.5px;color:var(--brown);flex:1}
.st-tool[data-tool="timeline"] .tl-go{background:var(--orange);color:#fff;border:0;padding:9px 10px;font-weight:700;font-size:13px;cursor:pointer;text-align:center;text-decoration:none}
.st-tool[data-tool="timeline"] .tl-go.ghost{background:#fff;color:var(--brown);border:1.5px solid var(--brown)}
.st-tool[data-tool="timeline"] .tl-plan{display:grid;grid-template-columns:140px minmax(0,1fr);gap:22px;align-items:center;background:var(--brown);color:#fff;padding:20px 24px}
.st-tool[data-tool="timeline"] .tl-plan img{width:140px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-3deg)}
.st-tool[data-tool="timeline"] .tl-plan .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
.st-tool[data-tool="timeline"] .tl-plan h3{margin:4px 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
.st-tool[data-tool="timeline"] .tl-plan p{color:#F3DDCF;margin:0 0 14px;font-size:14px}
.st-tool[data-tool="timeline"] .tl-plan .btn{color:#fff;text-decoration:none}
@media (max-width:600px){.st-tool[data-tool="timeline"] .tl-plan{grid-template-columns:90px minmax(0,1fr);padding:16px}.st-tool[data-tool="timeline"] .tl-plan img{width:90px}.st-tool[data-tool="timeline"] .tl-plan h3{font-size:20px}}
.st-tool[data-tool="timeline"] .tl-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.st-tool[data-tool="timeline"] .tl-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
.st-tool[data-tool="timeline"] .tl-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
.st-tool[data-tool="timeline"] .tl-watch b{display:block;font-size:15px;color:var(--brown)}
.st-tool[data-tool="timeline"] .tl-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}
`;
(function () { try { if (!document.getElementById('tl-css')) { const st = document.createElement('style'); st.id = 'tl-css'; st.textContent = CSS; document.head.appendChild(st); } } catch (e) {} })();

T.define({
  id: 'timeline', anchor: 'timeline-check', name: 'Move Timeline', label: 'MOVE TIMELINE', resultLabel: 'YOUR MOVE TIMELINE',
  category: 'Moving to Spain', heroImg: 'MTL-01-hero.jpg', guideCover: 'MSP-guide-moving.jpg', goLine: 'Here is your road to Spain, month by month.', heroPos: '60% 55%', resultPos: '60% 60%',
  heroTitle: 'Your Move to Spain, Mapped.', startCta: 'Map My Move', time: 'About 1 minute.',
  askResult: ['What should I do first?', 'Can Sandtons run all of this for me?'],
  ticks: [['Pick your month', 'See the countdown and every step.'], ['Visa, home, money, schools, pets', 'All in one timeline.'], ['Running late?', 'See what to start this week.']],
  cardLine: 'Your countdown to Spain, with every step in the right month.', cardCta: 'Map My Move',
  defaultCall: 'https://scheduler.zoom.us/sandtons/moving-made-simple-spain-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Sandtons-Moving-Made-to-Spain-Made-Simple.pdf',
  data: D,
  fresh: () => ({ work: null, who: null, kids: 1, bring: [], home: null, life: null, sorted: [], chk: {}, when: null }),
  carry(s, m) {
    let n = 0;
    if (m.live === 'remote' && !s.work) { s.work = 'remote'; n++; }
    if (m.live === 'retired' && !s.work) { s.work = 'retire'; n++; }
    if (m.live === 'employed' && !s.work) { s.work = 'job'; n++; }
    if (m.who && !s.who) { s.who = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'partner_kids'; if (m.kids) s.kids = m.kids; n++; }
    if (m.life && !s.life && LIFEN[m.life]) { s.life = m.life; n++; }
    if (m.when && !s.when) { const k = { '6m': 6, '12m': 12, '24m': 18 }[m.when]; if (k) { const d = H.addMonths(today(), k); s.when = ym(new Date(d.getFullYear(), d.getMonth(), 1)); n++; } }
    return n;
  },
  onPick(s, k, v) {
    if (k === 'who' && !hasKids(s)) s.kids = 1;
    if (k === 'sorted') { const a = s.sorted || []; if (a.includes('none') && a.length > 1) s.sorted = a[a.length - 1] === 'none' ? ['none'] : a.filter(x => x !== 'none'); }
    if (k === 'bring') { const a = s.bring || []; if (a.includes('none') && a.length > 1) s.bring = a[a.length - 1] === 'none' ? ['none'] : a.filter(x => x !== 'none'); }
  },
  onAct(act, s, root, b, CFG, render) { if (act !== 'tlchk') return false; s.chk = Object.assign({}, s.chk || {}); const id = b.dataset.id; s.chk[id] = !s.chk[id]; const y = window.scrollY; render(); window.scrollTo(0, y); return true; },
  exampleFix(x, ex) { if (ex.inM) { const d = H.addMonths(today(), ex.inM); x.when = ym(new Date(d.getFullYear(), d.getMonth(), 1)); } },
  steps: [
    { id: 'from', ask: ['Do I need a visa to live in Spain?', 'What if I have two passports?'], title: 'Which passport will you move on?', sub: 'It decides whether a visa sets the pace.', body: (s, U) => wrapQ(s, pics(U, 'from', H.FROM, IMG.from)), ok: s => !!s.from },
    { id: 'work', ask: ['Which visa fits retirement?', 'Can I work remotely from Spain?'], title: 'How will you live in Spain?', sub: 'Your income shapes the paperwork.', body: (s, U) => wrapQ(s, trail(s, 'work') + pics(U, 'work', WORK, IMG.work)), ok: s => !!s.work },
    { id: 'who', ask: ['When should I apply for school places?', 'Does each person need their own visa?'], title: 'Who is moving?', sub: 'Families have more steps, and earlier ones.', body: (s, U) => wrapQ(s, trail(s, 'who') + icons(U, 'who', WHO) + (hasKids(s) ? U.sub('How many children?', U.count('kids', 4)) : '')), ok: s => !!s.who },
    { id: 'bring', ask: ['How do pets travel to Spain?', 'Should I ship my furniture?'], title: 'What are you bringing?', sub: 'Choose any that apply.', body: (s, U) => wrapQ(s, trail(s, 'bring') + multi(s, 'bring', BRING)), ok: s => (s.bring || []).length > 0 },
    { id: 'home', ask: ['Should I rent before I buy?', 'Can I buy before I move?'], title: 'Where will you live at first?', sub: 'Buying before you move fills the busiest months.', body: (s, U) => wrapQ(s, trail(s, 'home') + pics(U, 'home', HOME, IMG.home)), ok: s => !!s.home },
    { id: 'life', ask: ['Which lifestyle suits me?', 'Can I decide later?'], title: 'What kind of life are you heading for?', sub: 'It shapes your home search and the first month.', body: (s, U) => wrapQ(s, trail(s, 'life') + U.opts('life', LIFE)), ok: s => !!s.life },
    { id: 'sorted', ask: ['Do I need a lawyer to move to Spain?', 'What should I sort out first?'], title: 'Which decisions have you already made?', sub: 'These are the decision cards on your roadmap.', body: (s, U) => trail(s, 'sorted') + sortedCards(s), ok: s => (s.sorted || []).length > 0 },
    { id: 'when', ask: ['How long does the whole move take?', 'What if my date changes?'], title: 'When would you like to land?', sub: 'Pick a month. We time every step back from it.', body: (s, U) => wrapQ(s, trail(s, 'when') + months(U, s)), ok: s => !!s.when }
  ],
  analyse,
  examples: [
    { name: 'Tom and Claire', who: 'From the UK, renting by the sea in Fuengirola first', img: 'MSP-12-persona-tom-claire.jpg?v=84', inM: 12, st: { from: 'uk', work: 'retire', who: 'partner', bring: ['pets', 'car'], home: 'rentbuy', life: 'coastal', sorted: ['none'] } },
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, a family of three', img: 'MSP-19-persona-kevin-laura.jpg?v=84', inM: 8, st: { from: 'other', work: 'remote', who: 'partner_kids', kids: 1, bring: ['pets'], home: 'rentbuy', life: 'city', sorted: ['where'] } },
    { name: 'Jason', who: 'From the US to Valencia, on a remote salary', img: 'MSP-18-persona-jason.jpg?v=84', inM: 3, st: { from: 'us', work: 'remote', who: 'me', bring: ['none'], home: 'rentbuy', life: 'city', sorted: ['where'] } },
    { name: 'Rick and Donna', who: 'Golf every week, landing in Benahavís', img: 'MSP-10-persona-rick-donna.jpg?v=84', inM: 10, st: { from: 'us', work: 'retire', who: 'partner', bring: ['furniture'], home: 'buy', life: 'coastal', sorted: ['where'] } },
    { name: 'Marek and Ania', who: 'From Kraków to the beach at El Campello', img: 'MSP-11-persona-marek-ania.jpg?v=84', inM: 7, st: { from: 'eu', work: 'job', who: 'partner_kids', kids: 2, bring: ['furniture', 'car'], home: 'buy', life: 'coastal', sorted: ['where', 'schools'] } },
    { name: 'Ryan and Megan', who: 'Olive trees and horses near Ronda', img: 'MSP-20-persona-ryan-megan.jpg?v=84', inM: 14, st: { from: 'other', work: 'retire', who: 'partner', bring: ['pets', 'furniture'], home: 'buy', life: 'interior', sorted: ['where', 'lawyer'] } }
  ]
});
})();
