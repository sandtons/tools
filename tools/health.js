/* Health Cover Finder (S1.9): public or private, the cover a visa needs, the age window and a cover plan year by year.
   Follows Healthcare Made Simple (October 2026) and us.sandtons.com/services/healthcare/.
   Health answers (conditions, prescriptions, pregnancy) stay on this page: they are never stored in the fields or sent. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H;
const SRC = f => (T.src ? T.src(f) : 'img/' + f);
const D = { version: '2026.1', asOf: 'November 2026', status: 'Pending review by Sandtons healthcare specialists', hub: window.SANDTONS_HUB_URL,
  premium: [700, 3000], convenio: { under65: 60, over65: 157 }, padronMonths: 12 };
const SEL = '.st-tool[data-tool="health"]';
const isEU = s => s.from === 'eu';
const nonEU = s => !!s.from && s.from !== 'eu';
const hasKids = s => s.who === 'partner_kids' || s.who === 'kids';
const adults = s => (s.who === 'partner' || s.who === 'partner_kids') ? 2 : 1;
const people = s => adults(s) + (hasKids(s) ? (s.kids || 1) : 0);
const has = (s, k, v) => (s[k] || []).includes(v);
const ag = s => s.age == null ? '' : String(s.age);
const older = s => ag(s) === '65' || ag(s) === '75';
const s1Able = s => s.work === 'retire' && (s.from === 'uk' || s.from === 'eu');

/* the route: s1, work, visa (private for the visa) or bridge (EU, private until public) */
function route(s) {
  if (!s.from || !s.work) return null;
  if (s1Able(s) && s.pension === 'yes') return 's1';
  if (s.work === 'job') return 'work';
  if (s.work === 'own') return nonEU(s) ? 'visa' : 'work';
  return nonEU(s) ? 'visa' : 'bridge';
}
const visaNeeded = s => nonEU(s);
const privateForVisa = s => nonEU(s) && s.work !== 'job' && route(s) !== 's1';
const ukS1 = s => s.from === 'uk' && route(s) === 's1';

const IMG = {
  from: { us: 'NIE-Q1-us.jpg', uk: 'NIE-Q1-uk.jpg', eu: 'NIE-Q1-eu.jpg', other: 'NIE-Q1-other.jpg' },
  work: { retire: 'MSP-02-persona-mike-jenni.jpg', remote: 'MSP-18-persona-jason.jpg', job: 'NIE-Q3-job.jpg', own: ['NIE-Q3-business.jpg', '72% 30%'] }
};
const G = (d, bg) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${bg || '#FBF1EA'}"/>${d}</svg>`;
const ART = {
  me: G('<circle cx="24" cy="17" r="6.5" fill="#E8701A"/><path d="M12 38c0-7 5-12 12-12s12 5 12 12" fill="#E8701A"/>'),
  partner: G('<circle cx="18" cy="17" r="5.5" fill="#E8701A"/><path d="M8 37c0-6 4-11 10-11s10 5 10 11" fill="#E8701A"/><circle cx="31" cy="17" r="5.5" fill="#441106"/><path d="M21 37c0-6 4-11 10-11s10 5 10 11" fill="#441106"/>'),
  partner_kids: G('<circle cx="14" cy="15" r="5" fill="#E8701A"/><path d="M5 34c0-6 4-10 9-10s9 4 9 10" fill="#E8701A"/><circle cx="34" cy="15" r="5" fill="#441106"/><path d="M25 34c0-6 4-10 9-10s9 4 9 10" fill="#441106"/><circle cx="24" cy="27" r="3.8" fill="#2E7D4F"/><path d="M17 42c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/>'),
  kids: G('<circle cx="19" cy="16" r="5.5" fill="#E8701A"/><path d="M9 37c0-6 4-11 10-11s10 5 10 11" fill="#E8701A"/><circle cx="34" cy="24" r="4.2" fill="#2E7D4F"/><path d="M27 40c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/>'),
  none: G('<path d="M14 25l7 7 13-15" stroke="#2E7D4F" stroke-width="4.5" fill="none" stroke-linecap="square"/>'),
  condition: G('<path d="M24 37s-12-7-12-16a6.5 6.5 0 0 1 12-3.5A6.5 6.5 0 0 1 36 21c0 9-12 16-12 16z" fill="#B3261E"/><path d="M15 24h6l2-4 3 8 2-4h5" stroke="#fff" stroke-width="2" fill="none"/>'),
  meds: G('<rect x="11" y="19" width="26" height="11" rx="5.5" fill="#E8701A" transform="rotate(-35 24 24)"/><path d="M24 15.5l-5.9 8.3" stroke="#fff" stroke-width="0"/><rect x="11" y="19" width="13" height="11" rx="5.5" fill="#441106" transform="rotate(-35 24 24)"/>'),
  baby: G('<circle cx="24" cy="20" r="8" fill="#F3C9A8"/><circle cx="21" cy="19" r="1.3" fill="#441106"/><circle cx="27" cy="19" r="1.3" fill="#441106"/><path d="M21 23c2 2 4 2 6 0" stroke="#441106" stroke-width="1.4" fill="none"/><path d="M14 38c0-6 4-9 10-9s10 3 10 9" fill="#5B8DB8"/><path d="M19 13c2-3 8-3 10 0" stroke="#441106" stroke-width="2" fill="none"/>'),
  dental: G('<path d="M16 13c3-2 5 0 8 0s5-2 8 0c3 2 3 7 2 11-1 5-2 12-4 12s-2-7-6-7-4 7-6 7-3-7-4-12c-1-4-1-9 2-11z" fill="#fff" stroke="#441106" stroke-width="2"/>'),
  english: G('<rect x="9" y="12" width="22" height="15" fill="#441106"/><path d="M14 27v6l6-6" fill="#441106"/><text x="20" y="23" font-size="8" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">EN</text><rect x="22" y="20" width="17" height="12" fill="#E8701A"/><path d="M34 32v5l-5-5" fill="#E8701A"/><text x="30.5" y="29" font-size="7" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">ES</text>'),
  price: G('<circle cx="24" cy="24" r="12" fill="#2E7D4F"/><text x="24" y="29" font-size="14" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">€</text>'),
  fast: G('<circle cx="24" cy="25" r="11" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M24 25V18M24 25l5 3" stroke="#E8701A" stroke-width="2.8"/><rect x="21" y="10" width="6" height="3" fill="#441106"/>'),
  family: G('<path d="M10 24L24 12l14 12" stroke="#441106" stroke-width="3" fill="none"/><rect x="14" y="23" width="20" height="13" fill="#E8701A"/><path d="M24 33s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3.5-5 6.5-5 6.5z" fill="#fff"/>'),
  travel: G('<path d="M9 28l30-12-8 20-6-7-6 5 1-7z" fill="#441106"/><path d="M25 29l14-13-17 11z" fill="#E8701A"/>'),
  public: G('<rect x="12" y="14" width="24" height="22" fill="#2E7D4F"/><rect x="21" y="18" width="6" height="14" fill="#fff"/><rect x="17" y="22" width="14" height="6" fill="#fff"/><path d="M10 15l14-6 14 6" fill="#1E5A38"/>'),
  visa: G('<rect x="14" y="10" width="20" height="28" rx="2" fill="#441106"/><circle cx="24" cy="21" r="5" fill="none" stroke="#E8701A" stroke-width="2"/><rect x="18" y="30" width="12" height="2.5" fill="#E8701A"/>'),
  plane: G('<path d="M9 28l30-12-8 20-6-7-6 5 1-7z" fill="#E8701A"/><path d="M25 29l14-13-17 11z" fill="#441106"/>'),
  here: G('<path d="M24 10c-6 0-10.5 4.5-10.5 10.5C13.5 28 24 38 24 38s10.5-10 10.5-17.5C34.5 14.5 30 10 24 10z" fill="#E8701A"/><circle cx="24" cy="20.5" r="4.2" fill="#fff"/>'),
  explore: G('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M28 20l-3 8-5 0 3-8z" fill="#E8701A"/><path d="M20 28l3-8 5 0" fill="#441106"/>'),
  card: G('<rect x="9" y="15" width="30" height="19" rx="2" fill="#2E7D4F"/><rect x="9" y="19" width="30" height="4" fill="#1E5A38"/><rect x="13" y="27" width="10" height="2.5" fill="#fff"/>'),
  shield: G('<path d="M24 10l12 4.5v9c0 7.5-5.5 12-12 14-6.5-2-12-6.5-12-14v-9z" fill="#E8701A"/><path d="M18 24l4.5 4.5 8-9" stroke="#fff" stroke-width="3" fill="none"/>'),
  clock: G('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M24 24V15M24 24l6 4" stroke="#E8701A" stroke-width="2.8"/>'),
  sos: G('<rect x="10" y="12" width="28" height="24" fill="#B3261E"/><rect x="21" y="16" width="6" height="16" fill="#fff"/><rect x="16" y="21" width="16" height="6" fill="#fff"/>')
};
const WORK = [['retire', 'Retiring', 'Living on pensions, savings or investments'], ['remote', 'Working remotely', 'For an employer or clients outside Spain'], ['job', 'A job in Spain', 'An offer from a Spanish employer'], ['own', 'My own business in Spain', 'Self-employed or a company']];
const WHO = [['me', 'Just me'], ['partner', 'With my partner'], ['partner_kids', 'With my partner and children'], ['kids', 'With my children']];
const AGE = [['u40', 'Under 40', 18, 39], ['40', '40 to 54', 40, 54], ['55', '55 to 64', 55, 64], ['65', '65 to 74', 65, 74], ['75', '75 or over', 75, 85]];
const COND = [['none', 'Nothing to declare', 'No ongoing conditions'], ['condition', 'An ongoing condition', 'Heart, diabetes, cancer history or similar'], ['meds', 'Regular prescriptions', 'Medicines you take every month'], ['baby', 'Planning a baby', 'Now or in the next year or two'], ['dental', 'Dental work ahead', 'Check-ups, crowns or implants']];
const PRI = [['english', 'English-speaking doctors', 'Appointments in my language'], ['fast', 'Seeing specialists fast', 'No long waits'], ['price', 'Keeping the cost down', 'The best value for my age'], ['family', 'Care for the children', 'Paediatricians and family cover'], ['dental', 'Dental cover', 'Included or as an add-on'], ['travel', 'Cover when I travel', 'Trips home and around Europe']];
const STAGE = [['visa', 'Applying for my visa soon', 'I need a policy certificate', 'visa'], ['moving', 'Moving in the next 6 months', 'Cover from the day I land', 'plane'], ['here', 'Already living in Spain', 'Reviewing what I have', 'here'], ['explore', 'Just exploring', 'Working out my options', 'explore']];

/* ---------- the plan ---------- */
function verdict(s) {
  const r = route(s);
  if (r === 's1') return ['PUBLIC THROUGH YOUR S1', 'Public healthcare once your S1 is registered, paid for by your pension country', '#2E7D4F'];
  if (r === 'work') return ['PUBLIC THROUGH WORK', s.work === 'job' ? 'Public healthcare from your first payslip' : 'Public healthcare once you register as self-employed', '#2E7D4F'];
  if (r === 'bridge') return ['PRIVATE NOW, PUBLIC LATER', 'Private cover now, with a road into public healthcare', '#B7791F'];
  return ['VISA-READY PRIVATE COVER', 'Private cover comes first, because your visa depends on it', '#E8701A'];
}
function publicFrom(s) {
  const r = route(s);
  if (r === 's1') return ['On arrival', 'Once your S1 is registered'];
  if (r === 'work') return s.work === 'job' ? ['First payslip', 'Social security registration'] : ['Registration', 'As self-employed (autónomo)'];
  return ['Month ' + (D.padronMonths + 1), 'Convenio Especial, after 12 months on the padrón'];
}
function headline(s) {
  const r = route(s);
  if (r === 's1') return ukS1(s) ? 'Your S1 opens public healthcare. A private policy may still help your visa.' : 'Your S1 opens public healthcare. Private cover is your choice.';
  if (r === 'work') return hasKids(s) ? 'Social security covers the whole family. Private cover is a top-up.' : 'Social security covers you. Private cover is a top-up.';
  if (r === 'bridge') return 'Private cover for your registration, then public from month 13.';
  return 'A visa-ready private policy first, then public from month 13 if you want it.';
}
/* three stages, a public lane and a private lane */
function lanes(s) {
  const r = route(s), uk = s.from === 'uk', remote = s.work === 'remote';
  const cv = older(s) ? D.convenio.over65 : D.convenio.under65;
  const P = {
    s1: [['wait', 'Ask your pension office for your S1'], ['on', 'Register the S1, get your health card'], ['on', 'Public cover carries on, prescriptions subsidised']],
    work: [['off', s.work === 'job' ? 'Starts with your contract' : 'Starts when you register'], ['on', 'Social security number, then your health card'], ['on', hasKids(s) ? 'The whole family covered' : 'Public cover carries on']],
    visa: [['off', 'Not available yet'], ['wait', (remote ? 'Or public now as self-employed. ' : '') + 'Your 12 months on the padrón start'], ['opt', 'Convenio Especial: €' + cv + ' a month in most regions']],
    bridge: [['off', 'Not available yet'], ['wait', 'Your 12 months on the padrón start'], ['opt', 'Convenio Especial: €' + cv + ' a month in most regions']]
  }[r];
  const V = {
    s1: [[uk ? 'wait' : 'opt', uk ? 'Ask your consulate: some still want private cover' : 'Optional'], ['opt', 'Optional top-up: speed, specialists, English'], ['opt', 'Keep it, or rely on public']],
    work: [[nonEU(s) && s.work === 'own' ? 'on' : 'opt', nonEU(s) && s.work === 'own' ? 'A visa-ready policy until you register' : 'Optional'], ['opt', 'Optional top-up: speed, specialists, English'], ['opt', 'Keep it alongside public']],
    visa: [['on', 'A visa-ready policy and its certificate'], ['on', 'Card, app and an English-speaking doctor'], ['on', 'Renew it for your residence renewal']],
    bridge: [['on', 'Comprehensive cover for your EU registration'], ['on', 'Card, app and an English-speaking doctor'], ['opt', 'Keep it, or move to public']]
  }[r];
  return { P, V };
}
const LBL = { on: 'YES', wait: 'TO DO', off: 'NOT YET', opt: 'OPTIONAL' };
function lanesHtml(s) {
  const L = lanes(s), st = ['Your application', 'On arrival', 'Once settled'];
  const row = (name, icon, cls, arr) => `<div class="hc-ln ${cls}"><div class="lb"><i>${ART[icon]}</i><b>${name}</b></div>${arr.map((x, i) => `<div class="cl ${x[0]}" data-s="${st[i]}"><span>${LBL[x[0]]}</span><p>${H.esc(x[1])}</p></div>`).join('')}</div>`;
  return `<div class="hc-lanes"><div class="hc-ln hd"><div></div>${st.map((x, i) => `<div><em>0${i + 1}</em>${x}</div>`).join('')}</div>
    ${row('Public healthcare', 'public', 'pub', L.P)}${row('Private cover', 'shield', 'pri', L.V)}</div>`;
}
/* the visa certificate */
function cert(s) {
  if (!privateForVisa(s)) return '';
  const n = people(s);
  const rows = [['Insurer authorised in Spain', 'Not a travel or home-country policy'], ['Full cover', 'The same care as the public system, or more'], ['No co-payments', 'Nothing to pay per visit'], ['No waiting periods', 'Cover from the first day'], [n > 1 ? 'Every family member named' : 'For your full visa period', n > 1 ? 'One certificate for all ' + n + ' of you' : 'Usually at least a year']];
  return `<div class="hc-cert"><div class="hc-cert-h"><i>${ART.visa}</i><div><span class="k">YOUR VISA HEALTH CERTIFICATE</span><b>Five things the consulate checks</b></div><div class="stamp">VISA<br>READY</div></div>
    <ol>${rows.map((x, i) => `<li><span class="n">${i + 1}</span><div><b>${H.esc(x[0])}</b><small>${H.esc(x[1])}</small></div><span class="t">&#10003;</span></li>`).join('')}</ol>
    <p class="nt">Check the exact wording your consulate uses. A policy that misses one of these can delay the visa.</p></div>`;
}
/* the age window */
function ageGauge(s) {
  const a = AGE.find(x => x[0] === ag(s)) || AGE[0], mid = (a[2] + a[3]) / 2, x = Math.max(2, Math.min(98, (mid - 18) / (85 - 18) * 100));
  const z = (v) => ((v - 18) / (85 - 18) * 100).toFixed(1);
  const lvl = ag(s) === '75' ? ['CLOSING', '#B3261E', 'Many insurers stop taking new members between 65 and 75. Some still will: this is where a broker matters most.'] : ag(s) === '65' ? ['NARROWING', '#B7791F', 'Many insurers stop taking new members between 65 and 75. Secure a policy now and keep it.'] : ag(s) === '55' ? ['OPEN, FOR NOW', '#E8701A', 'You have every insurer to choose from. Premiums rise with age, so locking in a policy earlier pays.'] : ['WIDE OPEN', '#2E7D4F', 'Every insurer is open to you, at the lower end of the price range.'];
  return `<div class="hc-age"><div class="hd"><i>${ART.clock}</i><div><span class="k">YOUR AGE WINDOW</span><b style="color:${lvl[1]}">${lvl[0]}</b></div></div>
    <div class="gauge"><div class="z g" style="left:0;width:${z(65)}%"></div><div class="z a" style="left:${z(65)}%;width:${(z(75) - z(65)).toFixed(1)}%"></div><div class="z r" style="left:${z(75)}%;right:0"></div>
    <div class="mk" style="left:${x}%"><span>${H.esc(a[1])}</span></div></div>
    <div class="sc"><span>18</span><span style="left:${z(65)}%">65</span><span style="left:${z(75)}%">75</span><span style="right:0;left:auto">85</span></div>
    <p>${H.esc(lvl[2])}</p></div>`;
}
/* where the premium sits in the guide's range */
function premium(s) {
  const pos = { u40: 12, 40: 32, 55: 55, 65: 78, 75: 94 }[s.age] || 32;
  const word = { u40: 'The lower end', 40: 'Lower to middle', 55: 'The middle', 65: 'The upper end', 75: 'The top, if accepted' }[s.age] || 'The middle';
  const r = route(s), opt = r === 's1' || r === 'work';
  return `<div class="hc-prem"><div class="hd"><i>${ART.price}</i><div><span class="k">PRIVATE COVER, PER PERSON A YEAR</span><b>${word}</b></div></div>
    <div class="bar"><i style="left:${pos}%"></i></div><div class="sc"><span>€${D.premium[0].toLocaleString('en-GB')}</span><span>€${D.premium[1].toLocaleString('en-GB')}</span></div>
    <p>${opt ? 'Optional for you: public cover is your base. A private top-up buys speed, specialists and English.' : 'For ' + (people(s) > 1 ? 'each of the ' + people(s) + ' of you' : 'you') + ', with no co-payments on a visa-ready policy. Premiums rise with age; your exact price comes with your quotes.'}</p></div>`;
}
/* the insurers named in Healthcare Made Simple, matched to the priorities */
function insurers(s) {
  const p = s.pri || [];
  const L = [['Sanitas', 'Premium cover with strong English-language support.', ['english', 'family', 'travel'], '#0B6FB8'], ['DKV', 'High reimbursement limits, good for specialists.', ['fast', 'dental'], '#2E7D4F'], ['Adeslas', 'The largest network, often partnered with banks.', ['price', 'family', 'dental'], '#E8701A']];
  const sc = L.map(x => x[2].filter(k => p.includes(k)).length), best = Math.max(...sc);
  const nm = k => (PRI.find(x => x[0] === k) || [k, k])[1];
  return `<div class="hc-ins">${L.map((x, i) => `<div class="${best > 0 && sc[i] === best ? 'top' : ''}" style="--c:${x[3]}"><span class="bd">${best > 0 && sc[i] === best ? 'STARTING POINT FOR YOU' : 'ALSO WORTH A QUOTE'}</span><b>${x[0]}</b><p>${x[1]}</p><div class="tg">${x[2].map(k => `<i class="${p.includes(k) ? 'on' : ''}">${H.esc(nm(k))}</i>`).join('')}</div></div>`).join('')}</div>
    <p class="hc-nt">These are the three names in Healthcare Made Simple. On your call we compare the wider market and check each policy against your visa rules.</p>`;
}
/* answers that change the policy: never stored or sent */
function flags(s) {
  const out = [], c = s.cond || [];
  if (c.includes('condition')) out.push(['condition', 'Your ongoing condition', 'Private insurers often exclude, surcharge or delay cover for pre-existing conditions, and an undeclared condition can void a policy. A broker finds the insurer that accepts it, with an extra premium or a stated exclusion. Public cover, through ' + (route(s) === 's1' ? 'your S1' : route(s) === 'work' ? 'work' : 'the Convenio Especial') + ', includes pre-existing conditions.']);
  if (c.includes('meds')) out.push(['meds', 'Your prescriptions', 'A Spanish doctor must reissue them. Bring a letter from your current doctor listing the generic names, as brand names often differ. Private prescriptions are paid in full; on public cover pensioners usually pay 10%.']);
  if (c.includes('baby')) out.push(['baby', 'Planning a baby', 'Ask about maternity cover before you buy: it is where policies differ most. Public cover through work or an S1 includes maternity care.']);
  if (c.includes('dental') || has(s, 'pri', 'dental')) out.push(['dental', 'Dental', 'Not covered by the public system. Usually a separate add-on, often priced well below US or UK private rates. Check-ups and cleanings are often included.']);
  return out.length ? `<div class="hc-flags">${out.map(x => `<div><i>${ART[x[0]]}</i><div><b>${H.esc(x[1])}</b><p>${H.esc(x[2])}</p></div></div>`).join('')}</div><p class="hc-nt">Your health answers stay on this page. They are never saved or sent.</p>` : '';
}
/* the checklist, ticked off as they go */
function checklist(s) {
  const r = route(s), L = [];
  const add = (ph, id, t) => L.push({ ph, id, t });
  if (privateForVisa(s) || r === 'bridge') { add(0, 'quotes', 'Compare visa-ready quotes'); add(0, 'cert', r === 'bridge' ? 'Get the certificate for your EU registration' : 'Get the certificate for your consulate'); }
  if (r === 's1') add(0, 's1', 'Request your S1 from your pension office');
  if (ag(s) === '65' || ag(s) === '75') add(0, 'early', 'Secure a policy before the age window closes');
  add(0, 'records', 'Bring your medical records' + (has(s, 'cond', 'meds') ? ' and a generic-names prescription letter' : ''));
  add(1, 'padron', 'Register on the padrón at the town hall');
  if (r === 's1' || r === 'work') { add(1, 'ss', 'Get your social security number'); add(1, 'card', 'Register at your health centre and get your health card'); }
  add(1, 'gp', r === 's1' || r === 'work' ? 'Meet your GP at the health centre' : 'Find an English-speaking doctor in your insurer’s app');
  if (hasKids(s)) add(1, 'kids', 'Register the children with a paediatrician');
  if (r === 'visa' || r === 'bridge') { add(2, 'convenio', 'Decide: keep private, or join the Convenio Especial'); add(2, 'renew', 'Renew your policy for your residence renewal'); }
  else add(2, 'review', 'Review your private top-up each year');
  return L;
}
function checkHtml(s) {
  const L = checklist(s), chk = s.chk || {}, done = L.filter(x => chk[x.id]).length, pct = L.length ? Math.round(done / L.length * 100) : 0;
  const R = 40, C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 100 100" class="ring"><circle cx="50" cy="50" r="${R}" fill="none" stroke="#F3DDCF" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#2E7D4F" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#441106">${pct}%</text></svg>`;
  const ph = [['Before you go', '#E8701A'], ['Your first month', '#441106'], ['From month 12', '#2E7D4F']];
  return { pct, html: `<div class="hc-chk"><div class="top">${ring}<div><span class="k">YOUR HEALTH CHECKLIST</span><b>${L.length} steps to being covered</b><p>Tick them off as you go.</p></div></div>
    <div class="cols">${ph.map((p, i) => `<div style="--c:${p[1]}"><h4>${p[0]}</h4>${L.filter(x => x.ph === i).map(x => `<button type="button" class="cb" data-act="hcchk" data-id="${x.id}" aria-pressed="${!!chk[x.id]}"><i></i><span>${H.esc(x.t)}</span></button>`).join('')}</div>`).join('')}</div></div>` };
}
function glossary() {
  const G2 = [['Urgencias', 'A&E, the emergency department'], ['Tarjeta Sanitaria', 'Your public health card'], ['Cita Previa', 'An appointment'], ['Cuadro Médico', 'Your insurer’s list of doctors']];
  return `<div class="hc-glo">${G2.map((x, i) => `<div style="--c:${['#B3261E', '#2E7D4F', '#E8701A', '#441106'][i]}"><b>${H.esc(x[0])}</b><span>${H.esc(x[1])}</span></div>`).join('')}</div>`;
}
function emergency() {
  return `<div class="hc-sos"><i>${ART.sos}</i><div><b>In an emergency</b><p>Call 112 or go to Urgencias at the nearest public hospital: it handles major trauma and cardiac care. For a sprain or a fever, private urgencias are usually faster. Always carry your insurance card.</p></div></div>`;
}
function planBanner(c) {
  return `<div class="hc-plan"><img src="${SRC('MSP-guide-plan.jpg')}" alt=""><div><span class="k">YOUR HEALTH COVER IS ONE CHAPTER</span><h3>Put it in your whole Spain plan.</h3><p>Health cover alongside your visa, places, homes and costs, in one plan. About 3 minutes.</p><a class="btn msp-open" href="${H.esc(c.planUrl)}">Build My Spain Plan</a></div></div>`;
}

/* ---------- live preview beside every question ---------- */
function preview(s) {
  const r = route(s), steps = ['from', 'work', 'pension', 'who', 'age', 'cond', 'pri', 'stage'].filter(k => k !== 'pension' || s1Able(s));
  const done = steps.filter(k => Array.isArray(s[k]) ? s[k].length : !!s[k]).length, pct = Math.round(done / steps.length * 100);
  const R = 40, C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 100 100" style="width:62px;height:62px"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#fff">${pct}%</text></svg>`;
  const pub = !r ? '?' : r === 's1' ? 'Through your S1' : r === 'work' ? (s.work === 'job' ? 'Through your job' : 'When you register') : 'After 12 months';
  const pri = !r ? '?' : privateForVisa(s) ? 'Needed for your visa' : r === 'bridge' ? 'Needed to register' : ukS1(s) ? 'Your consulate decides' : 'Optional top-up';
  const age = !s.age ? '?' : ag(s) === '75' ? 'Closing' : ag(s) === '65' ? 'Narrowing' : 'Open';
  const vis = !s.from ? '?' : visaNeeded(s) ? (privateForVisa(s) ? '5 checks' : ukS1(s) ? 'S1 may count' : s.work ? 'Work permit' : 'Visa needed') : 'No visa';
  const rows = [['public', 'Public healthcare', pub, r === 's1' || r === 'work'], ['shield', 'Private cover', pri, false], ['visa', 'Visa health check', vis, s.from && !visaNeeded(s)], ['clock', 'Age window', age, s.age && !older(s)]];
  if (hasKids(s)) rows.push(['family', 'The children', r === 'work' ? 'On your public cover' : 'On a family policy', r === 'work']);
  if ((s.cond || []).some(x => x !== 'none')) rows.push(['condition', 'Your health needs', 'Matched by a broker', false]);
  return `<aside class="hc-prev"><div class="pv-h"><span class="k">YOUR COVER PLAN IS TAKING SHAPE</span>${ring}</div>
    ${r ? `<span class="pv-v" style="background:${verdict(s)[2]}">${verdict(s)[0]}</span>` : '<span class="pv-v">ANSWER TO SEE YOUR ROUTE</span>'}
    <div class="pv-g">${rows.map(x => `<div class="${x[2] === '?' ? 'q' : x[3] ? 'ok' : ''}"><i>${ART[x[0]]}</i><span><b>${x[1]}</b><em>${H.esc(x[2] === '?' ? 'Waiting for your answer' : x[2])}</em></span></div>`).join('')}</div>
    <p class="pv-f">Your result shows the cover plan year by year, the visa checklist and where your premium sits.</p></aside>`;
}
const wrapQ = (s, html) => `<div class="hc-q2"><div class="mn">${html}</div>${preview(s)}</div>`;

/* ---------- question helpers ---------- */
function pics(U, key, list, map) {
  return `<div class="opts hc-pics">${list.map(o => { const im = map[o[0]], f = Array.isArray(im) ? im[0] : im, pos = Array.isArray(im) ? im[1] : 'center';
    return f ? U.opt(key, o[0], o[1], o[2] || '', 'photo pic', `<i class="ph" style="background-image:url(${SRC(f)});background-position:${pos}"></i>`) : U.opt(key, o[0], o[1], o[2] || ''); }).join('')}</div>`;
}
function icons(U, key, list, art) { return `<div class="opts hc-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'hc-ic', `<em class="g">${ART[art ? o[3] : o[0]] || ''}</em>`)).join('')}</div>`; }
function multi(s, key, list) {
  const arr = s[key] || [];
  return `<div class="opts hc-icons">${list.map(o => `<button type="button" class="opt hc-ic" data-m="${key}" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${ART[o[0]]}</em><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>`;
}
function ages(U, s) {
  return `<div class="opts hc-ages">${AGE.map((a, i) => { const col = ['#2E7D4F', '#2E7D4F', '#E8701A', '#B7791F', '#B3261E'][i];
    return `<button type="button" class="opt hc-agt" data-k="age" data-v="${a[0]}" aria-pressed="${ag(s) === a[0]}" style="--c:${col}"><span class="dial"><i style="height:${20 + i * 18}%"></i></span><b>${a[1]}</b><span>${['Every insurer open', 'Every insurer open', 'Premiums climbing', 'Fewer insurers', 'A few insurers'][i]}</span></button>`; }).join('')}</div>`;
}
function trail(s, upto) {
  const N = { from: { us: 'US passport', uk: 'UK passport', eu: 'EU passport', other: 'Other passport' }, work: { retire: 'Retiring', remote: 'Remote work', job: 'Job in Spain', own: 'Own business' }, pension: { yes: 'State pension', no: 'Pension later', unsure: 'Pension unsure' }, who: { me: 'Just me', partner: 'Couple', partner_kids: 'Family', kids: 'With children' }, age: { u40: 'Under 40', 40: '40 to 54', 55: '55 to 64', 65: '65 to 74', 75: '75 or over' } };
  const out = []; for (const k of ['from', 'work', 'pension', 'who', 'age']) { if (k === upto) break; if (s[k] && N[k][s[k]]) out.push(N[k][s[k]]); }
  return out.length ? `<div class="hc-trail"><span>Your answers so far</span>${out.map(x => `<i>${H.esc(x)}</i>`).join('')}</div>` : '';
}

const CSS = `
§ .hc-q2{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}
@media (max-width:900px){§ .hc-q2{grid-template-columns:minmax(0,1fr)}}
§ .hc-prev{background:var(--brown);color:#fff;padding:14px;position:sticky;top:12px}
@media (max-width:900px){§ .hc-prev{position:static}}
§ .hc-prev .pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
§ .hc-prev .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);max-width:150px}
§ .hc-prev .pv-v{display:inline-block;margin:8px 0 10px;background:rgba(255,255,255,.12);font-size:11px;font-weight:800;letter-spacing:.08em;padding:5px 9px}
§ .hc-prev .pv-g{display:grid;gap:5px}
§ .hc-prev .pv-g>div{display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.08);padding:6px 8px}
§ .hc-prev .pv-g>div.ok{background:#2E7D4F}
§ .hc-prev .pv-g>div.q{opacity:.6}
§ .hc-prev .pv-g i{flex:0 0 28px;height:28px;display:block}§ .hc-prev .pv-g i svg{width:100%;height:100%}
§ .hc-prev .pv-g b{display:block;font-size:12px}§ .hc-prev .pv-g em{display:block;font-style:normal;font-size:11.5px;color:#F3DDCF}
§ .hc-prev .pv-g .ok em{color:#fff}
§ .hc-prev .pv-f{margin:10px 0 0;font-size:12px;color:#F3DDCF;line-height:1.45}
§ .hc-trail{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
§ .hc-trail span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);margin-right:4px;text-transform:uppercase}
§ .hc-trail i{font-style:normal;background:var(--brown);color:#fff;font-size:12px;font-weight:700;padding:5px 10px}
§ .hc-pics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
§ .hc-pics .opt.pic{min-height:170px}
§ .hc-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
§ .hc-pics .opt.pic b,§ .hc-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
§ .hc-icons{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
§ .opt.hc-ic{align-items:center;text-align:center;padding:20px 12px 16px;gap:6px;transition:transform .15s,box-shadow .15s}
§ .opt.hc-ic .g{display:block;width:60px;height:60px;margin-bottom:4px}§ .opt.hc-ic .g svg{width:100%;height:100%}
§ .opt.hc-ic:hover,§ .opt.pic:hover,§ .opt.hc-agt:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
§ .opt.hc-ic[aria-pressed="true"]{border:2px solid var(--orange);padding:19px 11px 15px;background:#FFF7F0}
§ .hc-ages{grid-template-columns:repeat(5,minmax(0,1fr))}
@media (max-width:700px){§ .hc-ages{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .opt.hc-agt{align-items:center;text-align:center;padding:14px 8px;border-top:6px solid var(--c);transition:transform .15s,box-shadow .15s}
§ .opt.hc-agt .dial{display:flex;align-items:flex-end;width:26px;height:56px;background:#F3EBE5;margin:0 auto 6px}
§ .opt.hc-agt .dial i{display:block;width:100%;background:var(--c)}
§ .opt.hc-agt b{font-family:var(--display);font-size:17px}
§ .opt.hc-agt span:last-child{font-size:12px}
§ .opt.hc-agt[aria-pressed="true"]{background:var(--c);border-color:var(--c)}
§ .opt.hc-agt[aria-pressed="true"] b,§ .opt.hc-agt[aria-pressed="true"] span:last-child{color:#fff}
§ .opt.hc-agt[aria-pressed="true"] .dial{background:rgba(255,255,255,.3)}§ .opt.hc-agt[aria-pressed="true"] .dial i{background:#fff}
§ .hc-top{margin:0 0 18px}
§ .hc-hero{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:22px;align-items:center;background:linear-gradient(120deg,var(--brown) 0%,#6A2A12 60%,var(--c) 150%);color:#fff;padding:22px 26px}
§ .hc-hero .vb{display:inline-block;color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 10px;margin-bottom:8px;background:var(--c)}
§ .hc-hero h2{margin:0 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .hc-hero p{margin:0;color:#F3DDCF;font-size:14px}
§ .hc-hero .card{background:#fff;color:var(--brown);padding:14px 16px;border-bottom:6px solid var(--c);box-shadow:0 12px 28px rgba(0,0,0,.3);transform:rotate(2deg)}
§ .hc-hero .card span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .hc-hero .card b{display:block;font-size:30px;font-family:var(--display);color:var(--c);line-height:1.1;margin:4px 0}
§ .hc-hero .card em{font-style:normal;font-size:12.5px}
@media (max-width:700px){§ .hc-hero{grid-template-columns:minmax(0,1fr);padding:18px}§ .hc-hero .card{transform:none}}
§ .hc-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 0}
§ .hc-stats div{background:#fff;border:1px solid var(--rule);border-top:4px solid var(--orange);padding:12px 14px}
§ .hc-stats div:last-child{background:var(--orange);border-color:var(--orange)}
§ .hc-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .hc-stats b{display:block;font-size:22px;color:var(--brown);font-family:var(--display);margin:2px 0}
§ .hc-stats em{font-style:normal;font-size:12px;color:var(--grey)}
§ .hc-stats div:last-child span,§ .hc-stats div:last-child b,§ .hc-stats div:last-child em{color:#fff}
@media (max-width:700px){§ .hc-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .hc-h{margin:26px 0 4px;font-size:24px;color:var(--brown);font-family:var(--display)}
§ .hc-lead{margin:0 0 12px;font-size:13.5px;color:var(--grey)}
§ .hc-lanes{display:grid;gap:8px}
§ .hc-ln{display:grid;grid-template-columns:170px repeat(3,minmax(0,1fr));gap:8px}
§ .hc-ln.hd>div{font-size:12px;font-weight:800;color:var(--brown);letter-spacing:.04em;text-transform:uppercase;display:flex;gap:8px;align-items:center}
§ .hc-ln.hd em{font-style:normal;background:var(--orange);color:#fff;width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px}
§ .hc-ln .lb{display:flex;gap:10px;align-items:center;padding:10px;color:#fff}
§ .hc-ln.pub .lb{background:#2E7D4F}§ .hc-ln.pri .lb{background:var(--orange)}
§ .hc-ln .lb i{flex:0 0 40px;height:40px;display:block}§ .hc-ln .lb i svg{width:100%;height:100%}
§ .hc-ln .lb b{font-size:15px;font-family:var(--display)}
§ .hc-ln .cl{background:#fff;border:1px solid var(--rule);padding:10px 12px;position:relative}
§ .hc-ln .cl span{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.08em;padding:3px 7px;color:#fff;background:#9A8579}
§ .hc-ln .cl.on span{background:#2E7D4F}§ .hc-ln .cl.wait span{background:var(--orange)}§ .hc-ln .cl.opt span{background:#5B8DB8}
§ .hc-ln .cl.on{border-left:4px solid #2E7D4F}§ .hc-ln .cl.wait{border-left:4px solid var(--orange)}§ .hc-ln .cl.opt{border-left:4px solid #5B8DB8}§ .hc-ln .cl.off{background:#F7F2EE;color:#7a5a4e}
§ .hc-ln .cl p{margin:6px 0 0;font-size:13px;color:var(--ink);line-height:1.4}
@media (max-width:760px){§ .hc-ln{grid-template-columns:minmax(0,1fr)}§ .hc-ln.hd{display:none}§ .hc-ln .cl::before{content:attr(data-s);display:block;font-size:10.5px;font-weight:800;letter-spacing:.08em;color:var(--grey);text-transform:uppercase;margin-bottom:5px}}
§ .hc-duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:12px;align-items:start}
§ .hc-duo.nc .hc-stack{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr}
§ .hc-stack{display:grid;gap:12px}
@media (max-width:760px){§ .hc-duo,§ .hc-duo.nc .hc-stack{grid-template-columns:minmax(0,1fr)}}
§ .hc-cert{background:#fff;border:2px solid var(--brown);padding:0;position:relative}
§ .hc-cert-h{display:flex;gap:12px;align-items:center;background:var(--brown);color:#fff;padding:12px 14px}
§ .hc-cert-h i{flex:0 0 44px;height:44px;display:block}§ .hc-cert-h i svg{width:100%;height:100%}
§ .hc-cert-h .k,§ .hc-age .k,§ .hc-prem .k,§ .hc-chk .k,§ .hc-plan .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
§ .hc-cert-h b{font-size:17px;font-family:var(--display)}
§ .hc-cert .stamp{margin-left:auto;border:3px solid #7FD19B;color:#7FD19B;font-weight:900;font-size:12px;letter-spacing:.1em;text-align:center;padding:4px 8px;transform:rotate(-10deg);line-height:1.15}
§ .hc-cert ol{list-style:none;margin:0;padding:6px 14px}
§ .hc-cert li{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px dashed var(--rule)}
§ .hc-cert li .n{flex:0 0 26px;height:26px;border-radius:50%;background:var(--orange);color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}
§ .hc-cert li b{display:block;font-size:14px;color:var(--brown)}§ .hc-cert li small{font-size:12px;color:var(--grey)}
§ .hc-cert li .t{margin-left:auto;color:#2E7D4F;font-weight:900;font-size:18px}
§ .hc-cert .nt{margin:0;padding:10px 14px 14px;font-size:12.5px;color:var(--ink);background:#FFF8EC}
§ .hc-age,§ .hc-prem{background:#fff;border:1px solid var(--rule);padding:14px 16px}
§ .hc-age .hd,§ .hc-prem .hd{display:flex;gap:12px;align-items:center;margin-bottom:12px}
§ .hc-age .hd i,§ .hc-prem .hd i{flex:0 0 44px;height:44px;display:block}§ .hc-age .hd i svg,§ .hc-prem .hd i svg{width:100%;height:100%}
§ .hc-age .hd b,§ .hc-prem .hd b{font-size:20px;font-family:var(--display);color:var(--brown)}
§ .hc-age .gauge{position:relative;height:18px;margin:34px 0 4px;background:#eee}
§ .hc-age .z{position:absolute;top:0;bottom:0}§ .hc-age .z.g{background:#2E7D4F}§ .hc-age .z.a{background:#E0A43A}§ .hc-age .z.r{background:#B3261E}
§ .hc-age .mk{position:absolute;top:-6px;bottom:-6px;width:4px;margin-left:-2px;background:var(--brown)}
§ .hc-age .mk span{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:4px;background:var(--brown);color:#fff;font-size:11px;font-weight:800;padding:3px 7px;white-space:nowrap}
§ .hc-age .sc,§ .hc-prem .sc{position:relative;height:16px;font-size:11px;font-weight:700;color:var(--grey)}
§ .hc-age .sc span{position:absolute;transform:translateX(-50%)}§ .hc-age .sc span:first-child{transform:none;left:0}§ .hc-age .sc span:last-child{transform:none}
§ .hc-age p,§ .hc-prem p{margin:8px 0 0;font-size:13px;color:var(--ink)}
§ .hc-prem .bar{position:relative;height:18px;background:linear-gradient(90deg,#2E7D4F,#E0A43A 55%,#B3261E)}
§ .hc-prem .bar i{position:absolute;top:-7px;bottom:-7px;width:16px;margin-left:-8px;background:#fff;border:4px solid var(--brown)}
§ .hc-prem .sc{display:flex;justify-content:space-between;margin-top:6px}
§ .hc-ins{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
§ .hc-ins>div{background:#fff;border:1px solid var(--rule);border-top:6px solid var(--c);padding:14px}
§ .hc-ins>div.top{box-shadow:0 0 0 2px var(--c),0 10px 24px rgba(68,17,6,.12)}
§ .hc-ins .bd{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.08em;padding:3px 7px;background:#F3EBE5;color:var(--grey)}
§ .hc-ins .top .bd{background:var(--c);color:#fff}
§ .hc-ins b{display:block;font-size:22px;font-family:var(--display);color:var(--brown);margin:8px 0 2px}
§ .hc-ins p{margin:0 0 10px;font-size:13px;color:var(--ink)}
§ .hc-ins .tg{display:flex;flex-wrap:wrap;gap:5px}
§ .hc-ins .tg i{font-style:normal;font-size:11.5px;font-weight:700;border:1.5px solid #D8C5B8;color:#7a5a4e;padding:3px 7px}
§ .hc-ins .tg i.on{border-color:var(--c);background:var(--c);color:#fff}
§ .hc-nt{margin:8px 0 0;font-size:12.5px;color:var(--grey)}
§ .hc-flags{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
§ .hc-flags>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .hc-flags i{flex:0 0 46px;height:46px;display:block}§ .hc-flags i svg{width:100%;height:100%}
§ .hc-flags b{display:block;font-size:15px;color:var(--brown)}§ .hc-flags p{margin:3px 0 0;font-size:13px;color:var(--ink)}
§ .hc-chk .top{display:flex;gap:16px;align-items:center;background:var(--cream);border-left:6px solid #2E7D4F;padding:12px 16px;margin-bottom:12px}
§ .hc-chk .ring{width:84px;height:84px;flex:0 0 84px}
§ .hc-chk .top b{display:block;font-size:20px;color:var(--brown);font-family:var(--display)}§ .hc-chk .top p{margin:2px 0 0;font-size:13px}
§ .hc-chk .cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
@media (max-width:760px){§ .hc-chk .cols{grid-template-columns:minmax(0,1fr)}}
§ .hc-chk .cols>div{background:#fff;border:1px solid var(--rule);border-top:5px solid var(--c);padding:10px 12px}
§ .hc-chk h4{margin:0 0 4px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--c)}
§ .hc-chk .cb{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:none;border:0;border-top:1px dashed var(--rule);padding:8px 0;font-size:13px;color:var(--ink);cursor:pointer;font-family:inherit}
§ .hc-chk .cb i{flex:0 0 18px;height:18px;border:2px solid #C9B8AC;background:#fff;display:flex;align-items:center;justify-content:center}
§ .hc-chk .cb[aria-pressed="true"] span{color:#7a5a4e;text-decoration:line-through}
§ .hc-chk .cb[aria-pressed="true"] i{background:#2E7D4F;border-color:#2E7D4F}
§ .hc-chk .cb[aria-pressed="true"] i::after{content:"\\2713";color:#fff;font-size:12px;font-weight:900}
§ .hc-glo{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
§ .hc-glo>div{background:var(--c);color:#fff;padding:14px}
§ .hc-glo b{display:block;font-size:18px;font-family:var(--display);font-style:italic}§ .hc-glo span{font-size:12.5px;color:rgba(255,255,255,.9)}
§ .hc-sos{display:flex;gap:14px;align-items:center;background:#fff;border:2px solid #B3261E;padding:14px;margin-top:10px}
§ .hc-sos i{flex:0 0 52px;height:52px;display:block}§ .hc-sos i svg{width:100%;height:100%}
§ .hc-sos b{display:block;color:#B3261E;font-size:16px}§ .hc-sos p{margin:3px 0 0;font-size:13px;color:var(--ink)}
§ .hc-plan{display:grid;grid-template-columns:140px minmax(0,1fr);gap:22px;align-items:center;background:var(--brown);color:#fff;padding:20px 24px}
§ .hc-plan img{width:140px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-3deg)}
§ .hc-plan h3{margin:4px 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .hc-plan p{color:#F3DDCF;margin:0 0 14px;font-size:14px}§ .hc-plan .btn{color:#fff;text-decoration:none}
@media (max-width:600px){§ .hc-plan{grid-template-columns:90px minmax(0,1fr);padding:16px}§ .hc-plan img{width:90px}§ .hc-plan h3{font-size:20px}}
§ .hc-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
§ .hc-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .hc-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
§ .hc-watch b{display:block;font-size:15px;color:var(--brown)}§ .hc-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}
`.split('§').join(SEL);
(function () { try { if (!document.getElementById('hc-css')) { const st = document.createElement('style'); st.id = 'hc-css'; st.textContent = CSS; document.head.appendChild(st); } } catch (e) {} })();

/* ---------- analyse ---------- */
function analyse(s, c) {
  const r = route(s), V = verdict(s), pf = publicFrom(s), n = people(s), ck = checkHtml(s);
  const why = [], watch = [];
  if (r === 's1') why.push(['ok', 'With a state pension from ' + (s.from === 'uk' ? 'the UK' : 'an EU country') + ', an S1 gives you Spanish public healthcare, paid for by your pension country. Pensioners usually pay 10% of prescriptions.']);
  if (r === 'work') why.push(['ok', s.work === 'job' ? 'Your Spanish job puts you on social security, and your family is covered once you are registered.' : 'Registering as self-employed (autónomo) puts you on social security, with public cover for you and your family.']);
  if (r === 'visa') why.push(['q', 'Non-Lucrative and most Digital Nomad visa applicants must show Spanish private health insurance: full cover, no co-payments, no waiting periods.']);
  if (r === 'bridge') why.push(['q', 'To register as an EU resident without a job, you show comprehensive health cover. Private cover does that until you have a public route.']);
  if (r === 'visa' || r === 'bridge') why.push(['ok', 'After 12 months on the padrón, the Convenio Especial opens public healthcare, including pre-existing conditions: about €' + D.convenio.under65 + ' a month under 65 and €' + D.convenio.over65 + ' over 65 in most regions. You pay 100% of prescriptions.']);
  if (s.work === 'remote' && nonEU(s)) why.push(['ok', 'If you register as self-employed in Spain on your Digital Nomad Visa, social security brings public cover too.']);
  if (s1Able(s) && s.pension !== 'yes') why.push(['q', 'Once you draw your state pension, an S1 can move you onto public cover.']);
  why.push(['ok', 'Spain runs two systems that do not share records: a private doctor cannot see your public file, and the reverse.']);
  if (ag(s) === '75' || ag(s) === '65') watch.push(['The age window', 'Many insurers stop taking new members between 65 and 75, and premiums rise with age. Secure a policy early and keep it.']);
  if (s.from === 'us' || s.from === 'other') watch.push(['Your home-country policy', 'Usually not accepted for the visa. Some international policies qualify, if the insurer is authorised in Spain.']);
  if (s.from === 'uk' && r === 's1') watch.push(['S1 and the visa', 'Many consulates accept the S1 for the visa. Some still ask for private cover. We check your consulate’s wording.']);
  if ((s.cond || []).includes('condition')) watch.push(['Declare everything', 'An undeclared condition can void a policy. A broker finds the insurer that accepts it.']);
  watch.push(['Out-of-network bills', 'On a private policy there is no paperwork inside the network. Go outside it and you may pay and claim.']);
  if (s.stage === 'visa') watch.push(['Timing', 'Most consulates want the certificate with your application. Start the quotes now.']);
  const key = s.stage === 'visa' && privateForVisa(s) ? { label: 'START', text: 'This week', sub: 'Your consulate wants the certificate with the application', state: 'soon' } : { label: 'PUBLIC FROM', text: pf[0], sub: pf[1] };
  const stats = [['YOUR ROUTE', r === 's1' ? 'S1' : r === 'work' ? 'Social security' : r === 'bridge' ? 'Private, then public' : 'Private', r === 'visa' ? 'Visa-ready policy' : r === 'bridge' ? 'For your registration' : 'Public healthcare'], ['PUBLIC FROM', pf[0], pf[1]], ['PRIVATE COVER', privateForVisa(s) || r === 'bridge' ? 'Needed' : ukS1(s) ? 'Check' : 'Optional', privateForVisa(s) ? 'For your visa' : r === 'bridge' ? 'To register' : ukS1(s) ? 'Your consulate decides' : 'A top-up for speed'], ['COVERED', String(n), n > 1 ? 'People on one plan' : 'Just you']];
  const topHtml = `<div class="hc-top"><div class="hc-hero" style="--c:${V[2]}"><div><span class="vb">${V[0]}</span><h2>${H.esc(headline(s))}</h2><p>${n > 1 ? n + ' of you' : 'Just you'}, ${H.esc((AGE.find(a => a[0] === ag(s)) || ['', 'any age'])[1].toLowerCase())}. Here is the cover plan, the checks and the steps.</p></div>
    <div class="card"><span>PUBLIC HEALTHCARE FROM</span><b>${H.esc(pf[0])}</b><em>${H.esc(pf[1])}</em></div></div>
    <div class="hc-stats">${stats.map(x => `<div><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2])}</em></div>`).join('')}</div>
    <h2 class="hc-h">Your cover plan, stage by stage</h2><p class="hc-lead">Two systems run side by side in Spain. This is what each one does for your visa application, when you arrive and once you are settled.</p>${lanesHtml(s)}
    <div class="hc-duo ${privateForVisa(s) ? '' : 'nc'}">${cert(s)}<div class="hc-stack">${ageGauge(s)}${premium(s)}</div></div>
    ${flags(s) ? `<h2 class="hc-h">What your answers change</h2>${flags(s)}` : ''}
    <h2 class="hc-h">Insurers to compare</h2><p class="hc-lead">Matched to what matters most to you.</p>${insurers(s)}
    <h2 class="hc-h">Your steps</h2>${ck.html}</div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul class="hc-handle" style="list-style:none;margin:10px 0 12px;padding:0;display:grid;gap:6px">${['Independent quotes from Spanish insurers', privateForVisa(s) ? 'A policy checked against your visa rules' : 'Your public registration, step by step', 'Your policy explained in English', (s.cond || []).includes('condition') ? 'An insurer that accepts your condition' : 'The right cover for your age and region'].map(x => `<li style="background:#FFF7F0;border-left:4px solid var(--orange);padding:8px 10px;font-size:13.5px">${H.esc(x)}</li>`).join('')}</ul>`, highlight: 'Matched, checked, explained', highlightSub: 'Insurance Made Simple: fixed quote agreed on your call.' };
  const steps = [
    { title: 'Book a Healthcare Call', text: 'A specialist goes through the right healthcare set-up for your visa, age and region, and matches you to a policy.', url: c.callUrl, button: 'Book a Healthcare Call', primary: true },
    { title: 'Read Healthcare Made Simple', text: 'Private and public cover, pre-existing conditions, prescriptions and budgeting, in one guide.', url: c.guideUrl, button: 'Read the guide', guide: 'Healthcare Made Simple' },
    nonEU(s) ? { cross: 'visa' } : { cross: 'nie' }, { cross: 'cost' },
    { title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your health cover plan sits in My Hub with your other results.' : 'My Hub is opening by invitation. Request early access to keep your health cover plan there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub },
    { title: 'Build your whole Spain plan', text: 'Health cover alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
  ];
  return {
    verdict: { label: V[0], title: V[1], colour: V[2] },
    summary: headline(s),
    figures: fig, keyDate: key, why, watch, topHtml,
    watchHtml: `<div class="hc-watch">${watch.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`,
    extraCards: [
      { title: 'WORDS YOU WILL MEET', html: glossary() + emergency() },
      { title: 'MY SPAIN PLAN', html: planBanner(c) }],
    emailExtras: [{ title: 'YOUR COVER PLAN', items: [V[0] + ': ' + V[1], 'Public healthcare from: ' + pf[0] + ' (' + pf[1] + ')', 'Private cover: ' + (privateForVisa(s) ? 'needed for your visa' : r === 'bridge' ? 'needed to register' : 'optional top-up')] }],
    steps,
    sample: [['ROUTE', stats[0][1] + ', ' + stats[0][2].toLowerCase()], ['PUBLIC FROM', pf[0] + ' (' + pf[1].charAt(0).toLowerCase() + pf[1].slice(1) + ')'], ['PRIVATE COVER', stats[2][1] + ': ' + stats[2][2].charAt(0).toLowerCase() + stats[2][2].slice(1)], ['STATUS', V[0], 'o']],
    card: { figure: pf[0], after: '', sub: 'public healthcare from' },
    fine: 'Healthcare rules and premiums from Healthcare Made Simple, October 2026. Convenio Especial prices are set by each region. Premiums are indicative and depend on age, health and cover. Not medical or legal advice. Version ' + D.version + ', ' + D.asOf + '. ' + D.status + '.',
    /* health answers (cond) are deliberately left out */
    fields: { from: s.from, work: s.work || '', pension: s.pension || '', who: s.who || '', people: n, age: s.age || '', priorities: (s.pri || []).join(','), stage: s.stage || '', route: r || '', level: V[0], checklist: ck.pct }
  };
}

T.define({
  id: 'health', anchor: 'health-check', name: 'Health Cover Finder', label: 'HEALTH COVER FINDER', resultLabel: 'YOUR HEALTH COVER PLAN',
  category: 'Healthcare', heroImg: 'HLT-01-hero.jpg', guideCover: 'MSP-guide-health.jpg', goLine: 'Here is your cover plan, year by year.', heroPos: '62% 35%', resultPos: '62% 35%',
  heroTitle: 'Your Health Cover in Spain, Sorted.', startCta: 'Find My Cover', time: 'About 1 minute.',
  askResult: ['Will my policy meet the visa rules?', 'Can Sandtons find me a policy?'],
  ticks: [['Public or private', 'See when each one opens for you.'], ['The visa health check', 'The five things your consulate looks for.'], ['Your age window', 'And where your premium sits.']],
  cardLine: 'Public or private, the cover your visa needs, and when.', cardCta: 'Find My Cover',
  defaultCall: 'https://scheduler.zoom.us/sandtons/healthcare-made-simple-spain',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Healthcare-Made-Simple-October-2026.pdf',
  data: D,
  fresh: () => ({ work: null, pension: null, who: null, kids: 1, age: null, cond: [], pri: [], stage: null, chk: {} }),
  carry(s, m) {
    let n = 0;
    if (m.live === 'remote' && !s.work) { s.work = 'remote'; n++; }
    if (m.live === 'retired' && !s.work) { s.work = 'retire'; n++; }
    if (m.live === 'employed' && !s.work) { s.work = 'job'; n++; }
    if (m.who && !s.who) { s.who = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'partner_kids'; if (m.kids) s.kids = m.kids; n++; }
    return n;
  },
  onPick(s, k, v) {
    if (k === 'who' && !hasKids(s)) s.kids = 1;
    if (k === 'pri' && (s.pri || []).length > 3) s.pri = s.pri.slice(-3);
    if (k === 'cond') { const a = s.cond || []; if (a.includes('none') && a.length > 1) s.cond = a[a.length - 1] === 'none' ? ['none'] : a.filter(x => x !== 'none'); }
  },
  onAct(act, s, root, b, CFG, render) { if (act !== 'hcchk') return false; s.chk = Object.assign({}, s.chk || {}); const id = b.dataset.id; s.chk[id] = !s.chk[id]; const y = window.scrollY; render(); window.scrollTo(0, y); return true; },
  steps: [
    { id: 'from', ask: ['Can I use public healthcare when I arrive?', 'Will my home insurance work in Spain?'], title: 'Which passport will you move on?', sub: 'It decides whether a visa sets your health cover.', body: (s, U) => wrapQ(s, pics(U, 'from', H.FROM, IMG.from)), ok: s => !!s.from },
    { id: 'work', ask: ['Do retirees get public healthcare?', 'Does a Spanish job include healthcare?'], title: 'How will you live in Spain?', sub: 'Work, a pension or savings: each opens a different door.', body: (s, U) => wrapQ(s, trail(s, 'work') + pics(U, 'work', WORK, IMG.work)), ok: s => !!s.work },
    { id: 'pension', ask: ['What is an S1?', 'Can I get an S1 before pension age?'], title: 'Do you draw a state pension?', sub: 'A UK or EU state pension can bring Spanish public healthcare with an S1.', skip: s => !s1Able(s),
      body: (s, U) => wrapQ(s, trail(s, 'pension') + icons(U, 'pension', [['yes', 'Yes, I draw it', 'Or will before I move', 'card'], ['no', 'Not yet', 'It starts in a few years', 'clock'], ['unsure', 'Not sure', 'We can check it with you', 'explore']], true)), ok: s => !!s.pension },
    { id: 'who', ask: ['Are children covered on my policy?', 'Does my partner need their own policy?'], title: 'Who needs cover?', sub: 'One policy can cover the whole family.', body: (s, U) => wrapQ(s, trail(s, 'who') + icons(U, 'who', WHO) + (hasKids(s) ? U.sub('How many children?', U.count('kids', 4)) : '')), ok: s => !!s.who },
    { id: 'age', ask: ['Is there an age limit for private insurance?', 'Do premiums rise every year?'], title: 'How old is the oldest person moving?', sub: 'Many insurers stop taking new members between 65 and 75.', body: (s, U) => wrapQ(s, trail(s, 'age') + ages(U, s)), ok: s => !!s.age },
    { id: 'cond', ask: ['Will my condition be covered?', 'How do I get my prescriptions in Spain?'], title: 'Anything an insurer should know?', sub: 'Choose any that apply. These answers stay on this page and are never saved or sent.', body: (s, U) => wrapQ(s, multi(s, 'cond', COND)), ok: s => (s.cond || []).length > 0 },
    { id: 'pri', ask: ['Which insurer has English-speaking doctors?', 'Is dental included?'], title: 'What matters most to you?', sub: 'Choose up to three. We match the insurers to them.', body: (s, U) => wrapQ(s, multi(s, 'pri', PRI)), ok: s => (s.pri || []).length > 0 },
    { id: 'stage', ask: ['When do I need the certificate?', 'Can I switch insurer later?'], title: 'Where are you with your move?', sub: 'It sets what to do first.', body: (s, U) => wrapQ(s, icons(U, 'stage', STAGE, true)), ok: s => !!s.stage }
  ],
  analyse,
  examples: [
    { name: 'Mike and Jenni', who: 'Retiring from Bristol to Estepona, with an S1', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { from: 'uk', work: 'retire', pension: 'yes', who: 'partner', age: '65', cond: ['none'], pri: ['english', 'dental'], stage: 'moving' } },
    { name: 'Rick and Donna', who: 'Retiring from Scottsdale to Benahavís', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', work: 'retire', who: 'partner', age: '55', cond: ['meds'], pri: ['english', 'fast'], stage: 'visa' } },
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, a family of three', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', work: 'remote', who: 'partner_kids', kids: 1, age: '40', cond: ['baby'], pri: ['family', 'english', 'price'], stage: 'visa' } },
    { name: 'Jason', who: 'From Seattle to Valencia on the Digital Nomad Visa', img: 'MSP-18-persona-jason.jpg?v=84', st: { from: 'us', work: 'remote', who: 'me', age: 'u40', cond: ['none'], pri: ['price', 'travel'], stage: 'visa' } },
    { name: 'Marek and Ania', who: 'From Kraków to El Campello, as a family', img: 'MSP-11-persona-marek-ania.jpg?v=84', st: { from: 'eu', work: 'job', who: 'partner_kids', kids: 2, age: '40', cond: ['dental'], pri: ['family', 'fast'], stage: 'moving' } },
    { name: 'Henrik and Ingrid', who: 'From Stockholm to Salamanca, Madrid', img: 'MSP-17-persona-henrik-ingrid.jpg?v=84', st: { from: 'eu', work: 'retire', pension: 'yes', who: 'partner', age: '75', cond: ['condition', 'meds'], pri: ['fast', 'english'], stage: 'moving' } },
    { name: 'Alistair and Fiona', who: 'Buying a ruin to rebuild, moving later', img: 'MSP-21-persona-alistair-fiona.jpg?v=84', st: { from: 'uk', work: 'retire', pension: 'no', who: 'partner', age: '55', cond: ['condition'], pri: ['price', 'english'], stage: 'explore' } }
  ]
});
})();
