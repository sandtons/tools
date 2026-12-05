/* School Options (S1.11): which kind of school fits each child, what it costs, how the systems line up, and when to apply.
   For families from any country. Follows Schools Made Simple (October 2026) and us.sandtons.com/services/school-education/.
   Ideas brought in from other markets: fit tags (best fit, good fit, worth a look) as on international school finders,
   a curriculum equivalence chart for families switching systems, and a "start with the child" age-stage lens. Everything runs in the browser. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H;
const SRC = f => (T.src ? T.src(f) : 'img/' + f);
const D = { version: '2026.1', asOf: 'November 2026', status: 'Pending review by Sandtons education specialists', hub: window.SANDTONS_HUB_URL,
  /* per child, a month, from Schools Made Simple (international, state extras) and market research (concertado) */
  cost: { state: [0, 0], lunch: [100, 150], concertado: [100, 300], intl: [600, 2000], extras: [200, 400], levy: [1000, 6000], books: 400 } };
const SEL = '.st-tool[data-tool="schools"]';
const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
const has = (s, k, v) => (s[k] || []).includes(v);
const ages = s => s.ages || [];
const older = s => has(s, 'ages', 'eso') || has(s, 'ages', 'bach');
const kids = s => Math.max(+s.kids || 1, ages(s).length);

const AGES = [['nursery', 'Under 3', 'Nursery', 'Escuela infantil', 0, 3], ['infantil', '3 to 5', 'Infantil', 'Reception, Pre-K, K', 3, 6], ['primaria', '6 to 11', 'Primaria', 'Years 2 to 7, Grades 1 to 6', 6, 12], ['eso', '12 to 15', 'ESO', 'Years 8 to 11, Grades 7 to 10', 12, 16], ['bach', '16 to 18', 'Bachillerato', 'Sixth form, Grades 11 and 12', 16, 18]];
const NOW = [['british', 'British or English', 'GCSEs and A-levels ahead'], ['american', 'American or Canadian', 'Grades, AP, a high school diploma'], ['ib', 'International Baccalaureate', 'PYP, MYP or the Diploma'], ['spanish', 'Spanish-speaking', 'Spain or Latin America'], ['national', 'Another national system', 'French, German, Dutch, Nordic and more'], ['none', 'Not in school yet', 'Little ones']];
const STAY = [['short', '1 to 2 years', 'A chapter, then home'], ['mid', '3 to 5 years', 'Long enough to settle'], ['good', 'For good', 'Spain is home now'], ['move', 'We may move again', 'Another country later']];
const UNI = [['uk', 'The UK', 'Or Ireland'], ['us', 'The US or Canada', 'College applications'], ['spain', 'Spain or Europe', 'Spanish or EU universities'], ['any', 'Anywhere', 'Or too early to say']];
const PRI = [['spanish', 'Fluent Spanish', 'Truly bilingual children'], ['keep', 'Keep their curriculum', 'No break in their studies'], ['pastoral', 'Warmth and care', 'Small classes, a gentle start'], ['academic', 'Strong results', 'Exams and university places'], ['sport', 'Sport and the arts', 'Clubs, teams, music'], ['support', 'Learning support', 'Extra help or language support']];
const BUDGET = [['free', 'Free', 'State schools', 0], ['low', 'Up to €300', 'A month per child', 300], ['mid', '€600 to €1,200', 'A month per child', 1200], ['high', '€1,200 to €2,000', 'A month per child', 2000], ['any', 'Whatever it takes', 'The right school matters most', 99999]];
const REGION = [['malaga', 'Costa del Sol', 'Málaga, Marbella, Estepona', 'MSP-L-coastal.jpg', 'es'], ['valencia', 'Costa Blanca and Valencia', 'Alicante, Valencia', 'MSP-H-beachside.jpg', 'part'], ['madrid', 'Madrid', 'City and suburbs', 'MSP-L-city.jpg', 'es'], ['barcelona', 'Barcelona and Catalonia', 'And the Costa Brava', 'MSP-H-city-suburbs.jpg', 'main'], ['balearics', 'Balearic Islands', 'Mallorca, Ibiza, Menorca', 'MSP-L-island.jpg', 'part'], ['canaries', 'Canary Islands', 'Tenerife, Gran Canaria and more', 'MSP-H-islands.jpg', 'es'], ['north', 'The north', 'Basque Country, Galicia, Asturias', 'MSP-L-interior.jpg', 'part'], ['unsure', 'Not decided yet', 'Help me choose', null, 'es']];
const WHEN = [['sept', 'For September', 'The start of the school year'], ['mid', 'Mid-year', 'Arriving during the year'], ['unsure', 'Not sure yet', 'Plan it for me']];
const LANGN = { valencia: 'Valencian', barcelona: 'Catalan', balearics: 'Catalan', north: 'Basque or Galician' };

/* ---------- the school types ---------- */
const TYPES = {
  state: { n: 'Spanish state school', s: 'Público', lang: 'Spanish', cur: 'The Spanish system: ESO, then Bachillerato and the PAU', c: '#2E7D4F' },
  concertado: { n: 'Concertado school', s: 'State-funded, privately run', lang: 'Spanish, often bilingual', cur: 'The Spanish system, often with a religious or bilingual ethos', c: '#5B8DB8' },
  british: { n: 'British international school', s: 'The most common in Spain', lang: 'English', cur: 'GCSEs and A-levels', c: '#B3261E' },
  american: { n: 'American international school', s: 'US curriculum', lang: 'English', cur: 'A US high school diploma, often with AP', c: '#441106' },
  ib: { n: 'IB international school', s: 'International Baccalaureate', lang: 'English, often bilingual', cur: 'The IB Diploma, accepted by universities worldwide', c: '#7A5A9E' },
  national: { n: 'Your own national school', s: 'French, German, Dutch, Nordic and others', lang: 'Your home language', cur: 'Your home country’s system, in Spain', c: '#B7791F' }
};
const intl = k => k === 'british' || k === 'american' || k === 'ib' || k === 'national';
function scores(s) {
  const out = {}, now = s.now, st = s.stay, uni = s.uni, p = s.pri || [], b = s.budget, reg = REGION.find(r => r[0] === s.region), lang = reg ? reg[4] : 'es';
  const young = ages(s).length && ages(s).every(a => a === 'nursery' || a === 'infantil' || a === 'primaria');
  for (const k of Object.keys(TYPES)) {
    if (k === 'national' && now !== 'national') continue;
    let v = 50;
    if (now === k) v += 25;
    if (now === 'spanish' && (k === 'state' || k === 'concertado')) v += 22;
    if (now === 'national' && k === 'ib') v += 10;
    if (now === 'none' && (k === 'state' || k === 'concertado')) v += 12;
    if (older(s) && (now === 'british' || now === 'american' || now === 'ib' || now === 'national') && !intl(k)) v -= 25;
    if (young && !intl(k)) v += 12;
    if (st === 'short') v += intl(k) ? 15 : -12;
    if (st === 'good' && !intl(k)) v += 15;
    if (st === 'move') v += k === 'ib' ? 22 : intl(k) ? 10 : -12;
    if (uni === 'uk') v += k === 'british' ? 15 : k === 'ib' ? 10 : 0;
    if (uni === 'us') v += k === 'american' ? 15 : k === 'ib' ? 10 : 0;
    if (uni === 'spain') v += !intl(k) ? 10 : k === 'ib' ? 8 : 0;
    if (uni === 'any') v += k === 'ib' ? 15 : 0;
    if (p.includes('spanish')) v += k === 'state' ? 15 : k === 'concertado' ? 13 : -6;
    if (p.includes('keep') && now === k) v += 10;
    if (p.includes('pastoral')) v += k === 'concertado' ? 6 : intl(k) ? 8 : 0;
    if (p.includes('academic')) v += k === 'ib' ? 8 : k === 'british' ? 6 : 0;
    if (p.includes('sport')) v += k === 'american' || k === 'british' ? 5 : 0;
    if (p.includes('support')) v += intl(k) ? 8 : 2;
    if (b === 'free') v += k === 'state' ? 30 : k === 'concertado' ? -12 : -40;
    if (b === 'low') v += k === 'concertado' ? 22 : k === 'state' ? 6 : -30;
    if (b === 'mid') v += intl(k) ? 4 : 0;
    if (b === 'high' || b === 'any') v += intl(k) ? 8 : 0;
    if (k === 'state' && (lang === 'main' || lang === 'part')) v -= lang === 'main' ? 14 : 7;
    if (k === 'national' && (s.region === 'unsure' || s.region === 'canaries' || s.region === 'north')) v -= 5;
    out[k] = Math.max(5, Math.min(98, Math.round(v)));
  }
  return out;
}
/* child by child (21 Nov): the best fit for each age group, then the household view below */
function perChild(s) {
  const G = (s.ages || []).map(g => AGES.find(a => a[0] === g)).filter(Boolean);
  if (G.length < 2) return '';
  return `<h2 class="sc-h">Child by child</h2><p class="sc-lead">The best fit for each age, before the option that works for the whole family. Places, entry year and language support are confirmed school by school.</p>
    <div class="sc-kids">${G.map(a => { const r = ranked(Object.assign({}, s, { ages: [a[0]] })), b = r[0], t = TYPES[b.k], c = costOf(b.k);
      return `<div style="--c:${t.c}"><span class="k">AGED ${H.esc(a[1].toUpperCase())}</span><b>${H.esc(t.n)}</b><em>${H.esc(a[2])} in Spain (${H.esc(a[3])})</em><p>Taught in ${H.esc(t.lang)}. ${c.m[1] ? 'About €' + c.m[0].toLocaleString('en-GB') + ' to €' + c.m[1].toLocaleString('en-GB') + ' a month.' : 'Free, plus lunch and books.'}${a[4] >= 12 && b.k !== 'state' && b.k !== 'concertado' ? ' Joining at this age, a matching curriculum matters most.' : a[4] < 6 && (b.k === 'state' || b.k === 'concertado') ? ' The easiest age to become fluent in Spanish.' : ''}</p></div>`; }).join('')}</div>`;
}
function ranked(s) {
  const sc = scores(s), L = Object.keys(sc).map(k => ({ k, v: sc[k] })).sort((a, b) => b.v - a.v), top = L.length ? L[0].v : 0;
  L.forEach((x, i) => { x.tag = i === 0 ? ['BEST FIT', '#2E7D4F'] : x.v >= top - 12 ? ['GOOD FIT', '#E8701A'] : x.v >= 40 ? ['WORTH A LOOK', '#5B8DB8'] : ['LESS LIKELY', '#9A8579']; });
  return L;
}
function costOf(k) {
  const C = D.cost;
  if (k === 'state') return { m: [C.lunch[0], C.lunch[1]], note: 'Free. Lunch about €100 to €150 a month; books up to €400 a year where not lent free.', levy: null };
  if (k === 'concertado') return { m: [C.concertado[0] + C.lunch[0], C.concertado[1] + C.lunch[1]], note: 'Monthly contributions, plus lunch and uniform.', levy: null };
  return { m: [C.intl[0] + C.extras[0], C.intl[1] + C.extras[1]], note: 'Tuition €600 to €2,000 a month, plus bus and lunch €200 to €400.', levy: C.levy };
}
function why(s, k) {
  const out = [], reg = REGION.find(r => r[0] === s.region);
  if (s.now === k) out.push('The curriculum they know already');
  if (k === 'state') { out.push('Free from age 3, and children grow up bilingual'); if (reg && LANGN[s.region]) out.push('Taught ' + (reg[4] === 'main' ? 'mainly' : 'partly') + ' in ' + LANGN[s.region]); else out.push('Places by points: living in the zone counts most'); }
  if (k === 'concertado') out.push('Low fees, Spanish friends, often bilingual');
  if (k === 'british') out.push('GCSEs and A-levels, in English from day one');
  if (k === 'american') out.push('A US diploma, often with AP for college');
  if (k === 'ib') out.push('Moves with you: recognised worldwide');
  if (k === 'national') out.push('No break in their home system');
  if (intl(k)) out.push('Mid-year entry is standard');
  if (intl(k) && has(s, 'pri', 'spanish')) out.push('Add Spanish clubs: classmates often speak English');
  if (!intl(k) && older(s) && s.now !== 'spanish') out.push('A big switch for a teenager: ask about language support');
  return out.slice(0, 3);
}

/* ---------- art ---------- */
const G = (d, bg) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${bg || '#FBF1EA'}"/>${d}</svg>`;
const kid = (h, c) => { const y = 40 - h; return `<circle cx="24" cy="${y + 4}" r="${3 + h / 9}" fill="${c}"/><path d="M${24 - 3 - h / 8} 40c0-${h / 2.4} 2-${h / 1.9} ${3 + h / 8}-${h / 1.9}s${3 + h / 8} ${h / 4.8} ${3 + h / 8} ${h / 1.9}" fill="${c}"/>`; };
const ART = {
  nursery: G(kid(14, '#F3A86B') + '<rect x="12" y="36" width="24" height="4" fill="#441106"/>'),
  infantil: G(kid(20, '#E8701A')),
  primaria: G(kid(25, '#E8701A') + '<rect x="30" y="24" width="7" height="9" fill="#441106"/>'),
  eso: G(kid(29, '#441106') + '<rect x="31" y="22" width="7" height="10" fill="#E8701A"/>'),
  bach: G(kid(31, '#441106') + '<path d="M14 11l10-5 10 5-10 5z" fill="#E8701A"/><path d="M33 11v6" stroke="#E8701A" stroke-width="1.5"/>'),
  british: G('<rect x="10" y="12" width="28" height="24" fill="#fff" stroke="#B3261E" stroke-width="2"/><text x="24" y="23" font-size="7" font-family="Arial" font-weight="700" fill="#B3261E" text-anchor="middle">GCSE</text><text x="24" y="32" font-size="7" font-family="Arial" font-weight="700" fill="#441106" text-anchor="middle">A-LEVEL</text>'),
  american: G('<rect x="10" y="12" width="28" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><text x="24" y="23" font-size="7" font-family="Arial" font-weight="700" fill="#441106" text-anchor="middle">K-12</text><text x="24" y="32" font-size="7" font-family="Arial" font-weight="700" fill="#E8701A" text-anchor="middle">AP</text>'),
  ib: G('<circle cx="24" cy="24" r="13" fill="#7A5A9E"/><path d="M11 24h26M24 11c-5 5-5 21 0 26M24 11c5 5 5 21 0 26" stroke="#fff" stroke-width="1.4" fill="none"/><text x="24" y="28" font-size="10" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">IB</text>'),
  spanish: G('<rect x="10" y="12" width="28" height="24" fill="#fff" stroke="#2E7D4F" stroke-width="2"/><text x="24" y="23" font-size="7" font-family="Arial" font-weight="700" fill="#2E7D4F" text-anchor="middle">ESO</text><text x="24" y="32" font-size="6" font-family="Arial" font-weight="700" fill="#441106" text-anchor="middle">BACH</text>'),
  national: G('<rect x="10" y="12" width="28" height="24" fill="#fff" stroke="#B7791F" stroke-width="2"/><rect x="14" y="17" width="6" height="14" fill="#5B8DB8"/><rect x="21" y="17" width="6" height="14" fill="#fff" stroke="#ddd"/><rect x="28" y="17" width="6" height="14" fill="#B3261E"/>'),
  none: G('<rect x="13" y="22" width="22" height="14" rx="3" fill="#E8701A"/><circle cx="18" cy="39" r="3" fill="#441106"/><circle cx="30" cy="39" r="3" fill="#441106"/><path d="M35 22c0-6-4-10-11-10" stroke="#441106" stroke-width="3" fill="none"/>'),
  short: G('<rect x="12" y="16" width="24" height="20" rx="2" fill="#E8701A"/><rect x="19" y="11" width="10" height="6" rx="2" fill="none" stroke="#441106" stroke-width="3"/><text x="24" y="30" font-size="9" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">1-2</text>'),
  mid: G('<rect x="11" y="14" width="26" height="22" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="14" width="26" height="6" fill="#E8701A"/><text x="24" y="32" font-size="9" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">3-5</text>'),
  good: G('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><path d="M24 34s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3.5-5 6.5-5 6.5z" fill="#fff"/>'),
  move: G('<circle cx="24" cy="24" r="12" fill="#5B8DB8"/><path d="M12 24h24M24 12c-5 5-5 19 0 24M24 12c5 5 5 19 0 24" stroke="#fff" stroke-width="1.5" fill="none"/><path d="M30 10l8 2-3 7" stroke="#E8701A" stroke-width="2.6" fill="none"/>'),
  uk: G('<rect x="11" y="16" width="26" height="18" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M15 34V22l9-5 9 5v12" fill="#B3261E"/><rect x="21" y="27" width="6" height="7" fill="#fff"/>'),
  us: G('<rect x="11" y="16" width="26" height="18" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M15 34V22l9-5 9 5v12" fill="#441106"/><rect x="21" y="27" width="6" height="7" fill="#E8701A"/>'),
  spain: G('<rect x="11" y="16" width="26" height="18" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M15 34V22l9-5 9 5v12" fill="#E8701A"/><rect x="21" y="27" width="6" height="7" fill="#FFD27A"/>'),
  any: G('<circle cx="24" cy="24" r="12" fill="#2E7D4F"/><path d="M12 24h24M24 12c-5 5-5 19 0 24M24 12c5 5 5 19 0 24" stroke="#fff" stroke-width="1.5" fill="none"/>'),
  spanishp: G('<rect x="8" y="12" width="20" height="14" fill="#441106"/><text x="18" y="22.5" font-size="8" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">hola</text><rect x="20" y="22" width="20" height="14" fill="#E8701A"/><text x="30" y="32" font-size="8" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">hi</text>'),
  keep: G('<path d="M10 30c6-12 22-12 28 0" stroke="#441106" stroke-width="3" fill="none"/><circle cx="10" cy="30" r="4" fill="#E8701A"/><circle cx="38" cy="30" r="4" fill="#2E7D4F"/>'),
  pastoral: G('<path d="M24 37s-12-7-12-16a6.5 6.5 0 0 1 12-3.5A6.5 6.5 0 0 1 36 21c0 9-12 16-12 16z" fill="#E8701A"/>'),
  academic: G('<path d="M8 20l16-8 16 8-16 8z" fill="#441106"/><path d="M15 23v7c5 4 13 4 18 0v-7" fill="#E8701A"/><path d="M38 20v9" stroke="#441106" stroke-width="2"/>'),
  sport: G('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M24 12c4 4 4 20 0 24M12 24c4-4 20-4 24 0" stroke="#E8701A" stroke-width="2.2" fill="none"/>'),
  support: G('<circle cx="18" cy="18" r="5" fill="#E8701A"/><circle cx="31" cy="21" r="4" fill="#441106"/><path d="M9 37c0-6 4-10 9-10s9 4 9 10M24 37c0-5 3-8 7-8s7 3 7 8" fill="#E8701A"/><path d="M21 31l4-3" stroke="#441106" stroke-width="2"/>'),
  free: G('<text x="24" y="29" font-size="12" font-family="Arial" font-weight="800" fill="#2E7D4F" text-anchor="middle">€0</text>'),
  low: G('<circle cx="24" cy="24" r="10" fill="#5B8DB8"/><text x="24" y="28.5" font-size="12" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">€</text>'),
  midb: G('<circle cx="19" cy="24" r="9" fill="#E8701A"/><circle cx="29" cy="24" r="9" fill="#E8701A" opacity=".8"/><text x="24" y="28.5" font-size="12" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">€€</text>'),
  high: G('<circle cx="24" cy="24" r="13" fill="#B3261E"/><text x="24" y="28.5" font-size="11" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">€€€</text>'),
  anyb: G('<path d="M24 10l4 9 10 1-7.5 7 2 10-8.5-5-8.5 5 2-10L10 20l10-1z" fill="#E8701A"/>'),
  sept: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="7" fill="#E8701A"/><text x="24" y="33" font-size="9" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">SEP</text>'),
  midy: G('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="7" fill="#5B8DB8"/><text x="24" y="33" font-size="9" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">JAN</text>'),
  unsure: G('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><text x="24" y="29" font-size="14" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">?</text>'),
  school: G('<rect x="10" y="20" width="28" height="17" fill="#E8701A"/><path d="M7 21L24 10l17 11z" fill="#441106"/><rect x="21" y="27" width="6" height="10" fill="#441106"/><rect x="23" y="5" width="1.6" height="7" fill="#441106"/><path d="M24.6 5h6l-2 2 2 2h-6z" fill="#E8701A"/>')
};
const PICON = { spanish: 'spanishp' }, BICON = { mid: 'midb', any: 'anyb' }, WICON = { mid: 'midy' };

/* ---------- the systems side by side, ages 2 to 18 ---------- */
function ladder(s) {
  const X = a => ((a - 2) / 16 * 100).toFixed(2) + '%', W = (a, b) => ((b - a) / 16 * 100).toFixed(2) + '%';
  const rows = [
    ['Spain', '#2E7D4F', [['Infantil', 3, 6], ['Primaria', 6, 12], ['ESO', 12, 16], ['Bachillerato', 16, 18]], [[16, 'ESO title'], [18, 'PAU']]],
    ['British', '#B3261E', [['EYFS', 3, 5], ['Primary, Years 1 to 6', 5, 11], ['Years 7 to 11', 11, 16], ['Sixth form', 16, 18]], [[16, 'GCSE'], [18, 'A-level']]],
    ['American', '#441106', [['Pre-K, K', 3, 6], ['Elementary', 6, 11], ['Middle', 11, 14], ['High school', 14, 18]], [[18, 'Diploma, AP']]],
    ['IB', '#7A5A9E', [['PYP', 3, 11], ['MYP', 11, 16], ['Diploma', 16, 18]], [[18, 'IB Diploma']]]
  ];
  const marks = ages(s).filter(a => a !== 'nursery').map(a => { const x = AGES.find(y => y[0] === a); return (x[4] + x[5]) / 2; });
  return `<div class="sc-lad"><div class="ax">${[3, 6, 9, 12, 15, 18].map(a => `<span style="left:${X(a)}">${a}</span>`).join('')}</div>
    ${rows.map(r => `<div class="rw"><b style="background:${r[1]}">${r[0]}</b><div class="tr">${r[2].map((x, i) => `<i style="left:${X(x[1])};width:${W(x[1], x[2])};background:${r[1]};opacity:${0.55 + i * 0.15}">${H.esc(x[0])}</i>`).join('')}${r[3].map(e => `<em style="left:${X(e[0])}" title="${H.esc(e[1])}">${H.esc(e[1])}</em>`).join('')}</div></div>`).join('')}
    ${marks.map((m, i) => `<div class="mk" style="left:calc(110px + (100% - 110px) * ${((m - 2) / 16).toFixed(3)})"><span>Child ${i + 1}</span></div>`).join('')}</div>
    <p class="sc-nt">Children are placed by year of birth, not by language level. In Spain, school is compulsory from 6 to 16 and free in state schools from 3.</p>`;
}

/* ---------- the results pieces ---------- */
function typeCards(s, L) {
  return `<div class="sc-grid">${L.map((x, i) => { const t = TYPES[x.k], c = costOf(x.k), w = why(s, x.k);
    return `<div class="sc-c ${i === 0 ? 'top' : ''}" style="--tc:${t.c}"><div class="h"><span class="ic">${ART[x.k === 'state' || x.k === 'concertado' ? 'spanish' : x.k]}</span><div><b>${H.esc(t.n)}</b><small>${H.esc(t.s)}</small></div><span class="tg" style="background:${x.tag[1]}">${x.tag[0]}</span></div>
      <div class="fit"><span>FIT</span><div><i style="width:${x.v}%;background:${x.tag[1]}"></i></div><em>${x.v}%</em></div>
      <dl><div><dt>Taught in</dt><dd>${H.esc(t.lang)}</dd></div><div><dt>Leads to</dt><dd>${H.esc(t.cur)}</dd></div><div><dt>A month, per child</dt><dd>${x.k === 'state' ? 'Free, plus lunch' : eur(c.m[0]) + ' to ' + eur(c.m[1])}</dd></div></dl>
      <ul>${w.map(y => `<li>${H.esc(y)}</li>`).join('')}</ul></div>`; }).join('')}</div>`;
}
function costHtml(s, L) {
  const n = kids(s), top = L.slice(0, 3);
  return `<div class="sc-cost">${top.map(x => { const c = costOf(x.k), t = TYPES[x.k];
    return `<div style="--tc:${t.c}"><span>${H.esc(t.n.toUpperCase())}</span><b>${x.k === 'state' ? eur(c.m[0] * n) + ' to ' + eur(c.m[1] * n) : eur(c.m[0] * n) + ' to ' + eur(c.m[1] * n)}</b><em>a month for ${n > 1 ? 'your ' + n + ' children' : 'your child'}, all in</em>${c.levy ? `<p>Plus a one-off capital levy of ${eur(c.levy[0])} to ${eur(c.levy[1])} per child at many schools.</p>` : `<p>${H.esc(c.note)}</p>`}</div>`; }).join('')}</div>
    <p class="sc-nt">Ask every school for the full fee sheet: enrolment, uniform, books, trips and sibling discounts.</p>`;
}
function admissions(s) {
  const L = [], add = (t, d, c) => L.push([t, d, c]);
  const anyState = true;
  if (s.when === 'mid') {
    add('Now', 'International schools: most accept mid-year entry. Ask for a place and an assessment.', '#E8701A');
    add('On arrival', 'State schools: apply to the local Comisión de Escolarización. It assigns a school with free places; you can ask to transfer later.', '#2E7D4F');
    add('Within weeks', 'Start, with Spanish support where the region offers it.', '#441106');
  } else {
    add('9 to 6 months before', 'International schools: apply early. Reception, Year 7 and Year 12 fill first.', '#B3261E');
    add('March to May', 'State and concertado applications for September, with points for living in the zone, siblings and income. Dates vary by region.', '#2E7D4F');
    add('June and July', 'Places confirmed. Buy books from the list where they are not lent free.', '#5B8DB8');
    add('September', 'First day. Primary usually runs 9:00 to 16:30, secondary 8:00 to 14:30.', '#E8701A');
  }
  return `<div class="sc-adm">${L.map((x, i) => `<div style="--c:${x[2]}"><span class="n">${i + 1}</span><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div>`).join('')}</div>`;
}
function docs(s) {
  const L = [['Padrón', 'Proof you live in the zone, from the town hall'], ['Passports', 'For every child'], ['NIE', 'Each child’s foreigner number'], ['Vaccination record', 'Translated if needed'], ['School reports', 'May need translation and an apostille']];
  if (older(s)) L.push(['Homologación', 'Official equivalence for secondary pupils']);
  return `<div class="sc-docs">${L.map(x => `<div><i>&#10003;</i><b>${H.esc(x[0])}</b><span>${H.esc(x[1])}</span></div>`).join('')}</div>`;
}
function stageAdvice(s) {
  const out = [];
  if (has(s, 'ages', 'nursery') || has(s, 'ages', 'infantil')) out.push(['infantil', 'Little ones, 0 to 5', 'Look for warmth and a gentle start more than the curriculum. Young children pick up Spanish fastest.']);
  if (has(s, 'ages', 'primaria')) out.push(['primaria', 'Primary, 6 to 11', 'The years to decide the path: GCSEs and A-levels, a US diploma, the IB, or deep bilingualism in the Spanish system.']);
  if (older(s)) out.push(['eso', 'Teenagers, 12 and up', 'Exam continuity matters most. Ask what qualifications the school offers at 16 and 18, and where its students go next.']);
  return `<div class="sc-stage">${out.map(x => `<div><i>${ART[x[0]]}</i><div><b>${H.esc(x[1])}</b><p>${H.esc(x[2])}</p></div></div>`).join('')}</div>`;
}
function langCard(s) {
  const reg = REGION.find(r => r[0] === s.region); if (!reg || !LANGN[s.region]) return '';
  return `<div class="sc-lang"><b>${H.esc(reg[1])}: ${H.esc(LANGN[s.region])} in the classroom</b><p>State schools here teach ${reg[4] === 'main' ? 'mainly' : 'partly'} in ${H.esc(LANGN[s.region])}. Many families love it; others choose concertado or international schools to keep Spanish or English first. Ask each school how lessons are split.</p></div>`;
}
function visitCheck(s) {
  const L = [['v1', 'Meet the head, not only admissions'], ['v2', 'Watch a break time: are the children relaxed?'], ['v3', 'Ask how new pupils who speak no Spanish are supported'], ['v4', 'Ask for the full fee sheet, line by line'], ['v5', 'Ask what happens when a child struggles'], ['v6', older(s) ? 'Ask where last year’s leavers went' : 'Ask how the first term is handled']];
  const chk = s.chk || {}, n = L.filter(x => chk[x[0]]).length;
  return `<div class="sc-visit"><div class="hd"><b>Your school visit checklist</b><span>${n}/${L.length}</span></div>${L.map(x => `<button type="button" class="cb" data-act="schchk" data-id="${x[0]}" aria-pressed="${!!chk[x[0]]}"><i></i><span>${H.esc(x[1])}</span></button>`).join('')}
    <p class="rf"><b>Walk away if</b> a school will not meet you before enrolment, the fees are unclear, or you are choosing on reputation alone.</p></div>`;
}
function uniCard(s) {
  return `<div class="sc-uni"><div><b>From an international school</b><p>British, American and IB graduates can enter Spanish universities through UNED’s accreditation (UNEDasiss), without the PAU, and may take subject tests to raise their score.</p></div><div><b>From the Spanish system</b><p>Students sit the PAU (formerly Selectividad), in Spanish or the regional language.</p></div></div>`;
}
function fmsCard() {
  return `<div class="sc-fms"><i>${ART.school}</i><div><b>School choice decides where you live</b><p>State places go by points, and living in the zone counts most. Pick the school area first, then the home.</p></div>${T.tools.fms ? `<button type="button" class="sc-go" data-tool="fms" data-mode="popup">Find My Spain</button>` : ''}</div>`;
}
function planBanner(c) {
  return `<div class="sc-plan"><img src="${SRC('MSP-guide-plan.jpg')}" alt=""><div><span class="k">SCHOOLS ARE ONE CHAPTER</span><h3>Put them in your whole Spain plan.</h3><p>Schools alongside your visa, places, homes and costs, in one plan. About 3 minutes.</p><a class="btn msp-open" href="${H.esc(c.planUrl)}">Build My Spain Plan</a></div></div>`;
}

/* ---------- live preview beside every question ---------- */
function preview(s) {
  const keys = ['ages', 'now', 'stay', 'uni', 'pri', 'budget', 'region', 'when'];
  const done = keys.filter(k => Array.isArray(s[k]) ? s[k].length : !!s[k]).length, pct = Math.round(done / keys.length * 100), R = 40, C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 100 100" style="width:62px;height:62px"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#fff">${pct}%</text></svg>`;
  const L = done ? ranked(s) : [];
  return `<aside class="sc-prev"><div class="pv-h"><span class="k">YOUR SCHOOL SHORTLIST IS TAKING SHAPE</span>${ring}</div>
    ${ages(s).length ? `<div class="pv-k">${ages(s).map(a => `<span>${ART[a]}<em>${H.esc(AGES.find(x => x[0] === a)[2])}</em></span>`).join('')}</div>` : ''}
    <div class="pv-g">${L.length ? L.map(x => `<div><b>${H.esc(TYPES[x.k].n)}</b><div class="br"><i style="width:${x.v}%;background:${x.tag[1]}"></i></div><em style="color:${x.tag[1] === '#9A8579' ? '#C9B8AC' : '#fff'}">${x.tag[0]}</em></div>`).join('') : Object.keys(TYPES).filter(k => k !== 'national').map(k => `<div class="q"><b>${H.esc(TYPES[k].n)}</b><div class="br"><i style="width:20%"></i></div><em>Waiting for your answers</em></div>`).join('')}</div>
    <p class="pv-f">Every answer moves the fit. Your result adds costs, the systems side by side and when to apply.</p></aside>`;
}
const wrapQ = (s, html) => `<div class="sc-q2"><div class="mn">${html}</div>${preview(s)}</div>`;

/* ---------- question helpers ---------- */
function icons(U, key, list, map) { return `<div class="opts sc-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'sc-ic', `<em class="g">${ART[(map && map[o[0]]) || o[0]] || ''}</em>`)).join('')}</div>`; }
function multi(s, key, list, map) {
  const arr = s[key] || [];
  return `<div class="opts sc-icons${list.length === 6 ? ' six' : ''}">${list.map(o => `<button type="button" class="opt sc-ic" data-m="${key}" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${ART[(map && map[o[0]]) || o[0]]}</em><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>`;
}
function ageTiles(s) {
  const arr = s.ages || [];
  return `<div class="opts sc-ages">${AGES.map(a => `<button type="button" class="opt sc-age" data-m="ages" data-v="${a[0]}" aria-pressed="${arr.includes(a[0])}"><em class="g">${ART[a[0]]}</em><b>${a[1]}</b><span class="es">${a[2]}</span><span>${a[3]}</span></button>`).join('')}</div>`;
}
function regions(U) {
  return `<div class="opts sc-pics">${REGION.map(r => r[3] ? U.opt('region', r[0], r[1], r[2], 'photo pic', `<i class="ph" style="background-image:url(${SRC(r[3])})"></i>`) : U.opt('region', r[0], r[1], r[2], 'unsure')).join('')}</div>`;
}
function trail(s, upto) {
  const out = [];
  if (upto !== 'ages' && ages(s).length) out.push(ages(s).map(a => AGES.find(x => x[0] === a)[2]).join(' + '));
  const N = { now: Object.fromEntries(NOW.map(x => [x[0], x[1]])), stay: Object.fromEntries(STAY.map(x => [x[0], x[1]])), uni: Object.fromEntries(UNI.map(x => [x[0], 'University: ' + x[1]])) };
  for (const k of ['now', 'stay', 'uni']) { if (k === upto) break; if (s[k] && N[k][s[k]]) out.push(N[k][s[k]]); }
  return out.length ? `<div class="sc-trail"><span>Your answers so far</span>${out.map(x => `<i>${H.esc(x)}</i>`).join('')}</div>` : '';
}

const CSS = `
§ .sc-q2{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}
@media (max-width:900px){§ .sc-q2{grid-template-columns:minmax(0,1fr)}}
§ .sc-prev{background:var(--brown);color:#fff;padding:14px;position:sticky;top:12px}
@media (max-width:900px){§ .sc-prev{position:static}}
§ .sc-prev .pv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
§ .sc-prev .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);max-width:150px}
§ .sc-prev .pv-k{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
§ .sc-prev .pv-k span{display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.1);padding:3px 7px 3px 3px}
§ .sc-prev .pv-k svg{width:24px;height:24px}§ .sc-prev .pv-k em{font-style:normal;font-size:11px;font-weight:800}
§ .sc-prev .pv-g{display:grid;gap:7px;margin-top:8px}
§ .sc-prev .pv-g b{display:block;font-size:12px}
§ .sc-prev .pv-g .br{height:7px;background:rgba(255,255,255,.12);margin:3px 0}
§ .sc-prev .pv-g .br i{display:block;height:100%;background:#9A8579;transition:width .3s}
§ .sc-prev .pv-g em{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.08em}
§ .sc-prev .pv-g .q{opacity:.55}
§ .sc-prev .pv-f{margin:10px 0 0;font-size:12px;color:#F3DDCF;line-height:1.45}
§ .sc-trail{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
§ .sc-trail span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);margin-right:4px;text-transform:uppercase}
§ .sc-trail i{font-style:normal;background:var(--brown);color:#fff;font-size:12px;font-weight:700;padding:5px 10px}
§ .sc-pics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
§ .sc-pics .opt.pic{min-height:150px}
§ .sc-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
§ .sc-pics .opt.pic b,§ .sc-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
§ .sc-icons{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
§ .sc-icons.six{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:600px){§ .sc-icons.six{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .opt.sc-ic,§ .opt.sc-age{align-items:center;text-align:center;padding:20px 12px 16px;gap:6px;transition:transform .15s,box-shadow .15s}
§ .opt.sc-ic .g,§ .opt.sc-age .g{display:block;width:60px;height:60px;margin-bottom:4px}§ .opt.sc-ic .g svg,§ .opt.sc-age .g svg{width:100%;height:100%}
§ .opt.sc-ic:hover,§ .opt.sc-age:hover,§ .opt.pic:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
§ .opt.sc-ic[aria-pressed="true"],§ .opt.sc-age[aria-pressed="true"]{border:2px solid var(--orange);padding:19px 11px 15px;background:#FFF7F0}
§ .sc-ages{grid-template-columns:repeat(5,minmax(0,1fr))}
@media (max-width:700px){§ .sc-ages{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .opt.sc-age .es{display:inline-block;background:var(--orange);color:#fff !important;font-size:11px !important;font-weight:800;letter-spacing:.06em;padding:2px 7px;margin:2px 0}
§ .sc-top{margin:0 0 18px}
§ .sc-hero{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:22px;align-items:center;background:linear-gradient(120deg,var(--brown) 0%,#6A2A12 65%,var(--c) 160%);color:#fff;padding:22px 26px}
§ .sc-hero .vb{display:inline-block;color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;padding:5px 10px;margin-bottom:8px;background:var(--c)}
§ .sc-hero h2{margin:0 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .sc-hero p{margin:0;color:#F3DDCF;font-size:14px}
§ .sc-hero .card{background:#fff;color:var(--brown);padding:14px 16px;border-bottom:6px solid var(--c);box-shadow:0 12px 28px rgba(0,0,0,.3);transform:rotate(2deg)}
§ .sc-hero .card span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .sc-hero .card b{display:block;font-size:42px;font-family:var(--display);color:var(--c);line-height:1.05}
§ .sc-hero .card em{font-style:normal;font-size:12.5px}
@media (max-width:700px){§ .sc-hero{grid-template-columns:minmax(0,1fr);padding:18px}§ .sc-hero .card{transform:none}}
§ .sc-kids{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:8px 0 6px}
§ .sc-kids>div{background:#fff;border:1px solid var(--rule);border-top:5px solid var(--c);padding:12px 14px}
§ .sc-kids .k{display:block;font-size:10.5px;letter-spacing:.12em;font-weight:800;color:var(--c)}
§ .sc-kids b{display:block;font-size:17px;font-family:var(--display);color:var(--brown);margin:4px 0 2px}
§ .sc-kids em{display:block;font-style:normal;font-size:12px;color:var(--grey)}
§ .sc-kids p{margin:6px 0 0;font-size:13px;line-height:1.45;color:#5A4038}
§ .sc-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 0}
§ .sc-stats div{background:#fff;border:1px solid var(--rule);border-top:4px solid var(--orange);padding:12px 14px}
§ .sc-stats div:last-child{background:var(--orange);border-color:var(--orange)}
§ .sc-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
§ .sc-stats b{display:block;font-size:21px;color:var(--brown);font-family:var(--display);margin:2px 0}
§ .sc-stats em{font-style:normal;font-size:12px;color:var(--grey)}
§ .sc-stats div:last-child span,§ .sc-stats div:last-child b,§ .sc-stats div:last-child em{color:#fff}
@media (max-width:700px){§ .sc-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
§ .sc-h{margin:26px 0 4px;font-size:24px;color:var(--brown);font-family:var(--display)}
§ .sc-lead{margin:0 0 12px;font-size:13.5px;color:var(--grey)}
§ .sc-nt{margin:8px 0 0;font-size:12.5px;color:var(--grey)}
§ .sc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
§ .sc-c{background:#fff;border:1px solid var(--rule);border-top:6px solid var(--tc);display:flex;flex-direction:column}
§ .sc-c.top{box-shadow:0 0 0 2px #2E7D4F,0 10px 24px rgba(68,17,6,.12)}
§ .sc-c .h{display:flex;gap:10px;align-items:center;padding:12px 14px 6px}
§ .sc-c .h .ic{flex:0 0 46px;height:46px;display:block}§ .sc-c .h .ic svg{width:100%;height:100%}
§ .sc-c .h b{display:block;font-size:17px;color:var(--brown);font-family:var(--display);line-height:1.2}§ .sc-c .h small{font-size:12px;color:var(--grey)}
§ .sc-c .h .tg{margin-left:auto;color:#fff;font-size:10px;font-weight:800;letter-spacing:.08em;padding:4px 7px;white-space:nowrap;align-self:flex-start}
§ .sc-c .fit{display:flex;gap:8px;align-items:center;padding:4px 14px 8px}
§ .sc-c .fit span{font-size:10px;font-weight:800;letter-spacing:.1em;color:var(--grey)}
§ .sc-c .fit>div{flex:1;height:10px;background:#F3EBE5}§ .sc-c .fit i{display:block;height:100%}
§ .sc-c .fit em{font-style:normal;font-weight:800;color:var(--brown);font-size:14px}
§ .sc-c dl{margin:0 14px;border-top:1px dashed var(--rule)}
§ .sc-c dl>div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dashed var(--rule)}
§ .sc-c dt{font-size:12px;color:var(--grey)}§ .sc-c dd{margin:0;font-size:12.5px;font-weight:700;color:var(--brown);text-align:right}
§ .sc-c ul{list-style:none;margin:10px 14px 14px;padding:10px 12px;background:#FBF6F2}
§ .sc-c li{font-size:12.5px;color:var(--ink);padding:3px 0 3px 18px;position:relative;line-height:1.4}
§ .sc-c li::before{content:"\\2713";position:absolute;left:0;top:3px;color:var(--tc);font-weight:900;font-size:12px}
§ .sc-lad{position:relative;background:#fff;border:1px solid var(--rule);padding:30px 14px 14px;overflow:hidden}
§ .sc-lad .ax{position:relative;margin-left:96px;height:16px;font-size:11px;font-weight:800;color:var(--grey)}
§ .sc-lad .ax span{position:absolute;transform:translateX(-50%)}
§ .sc-lad .rw{display:grid;grid-template-columns:90px minmax(0,1fr);gap:6px;align-items:center;margin-top:8px}
§ .sc-lad .rw b{color:#fff;font-size:12px;padding:8px 8px}
§ .sc-lad .tr{position:relative;height:34px;background:#F7F2EE}
§ .sc-lad .tr i{position:absolute;top:0;bottom:0;color:#fff;font-style:normal;font-size:11px;font-weight:700;display:flex;align-items:center;padding:0 6px;overflow:hidden;white-space:nowrap;border-right:2px solid #fff}
§ .sc-lad .tr em{position:absolute;top:-9px;transform:translateX(-100%);background:#FFD27A;color:var(--brown);font-style:normal;font-size:9.5px;font-weight:800;padding:1px 5px;white-space:nowrap}
§ .sc-lad .mk{position:absolute;top:22px;bottom:8px;width:0;border-left:3px dashed var(--orange)}
§ .sc-lad .mk span{position:absolute;top:-20px;left:50%;transform:translateX(-50%);background:var(--orange);color:#fff;font-size:10.5px;font-weight:800;padding:2px 6px;white-space:nowrap}
@media (max-width:700px){§ .sc-lad{overflow-x:auto}§ .sc-lad>*{min-width:560px}}
§ .sc-cost{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
§ .sc-cost>div{background:#fff;border:1px solid var(--rule);border-left:6px solid var(--tc);padding:14px}
§ .sc-cost span{display:block;font-size:10.5px;letter-spacing:.12em;font-weight:800;color:var(--tc)}
§ .sc-cost b{display:block;font-size:24px;font-family:var(--display);color:var(--brown);margin:4px 0 0}
§ .sc-cost em{font-style:normal;font-size:12.5px;color:var(--grey)}§ .sc-cost p{margin:8px 0 0;font-size:12.5px;color:var(--ink)}
§ .sc-adm{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;position:relative}
§ .sc-adm>div{background:#fff;border:1px solid var(--rule);border-top:6px solid var(--c);padding:14px;position:relative}
§ .sc-adm .n{position:absolute;top:10px;right:10px;width:26px;height:26px;border-radius:50%;background:var(--c);color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}
§ .sc-adm b{display:block;font-size:16px;color:var(--brown);font-family:var(--display);padding-right:30px}§ .sc-adm p{margin:4px 0 0;font-size:13px;color:var(--ink)}
§ .sc-docs{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px}
§ .sc-docs>div{background:var(--cream);padding:10px 12px;display:grid;grid-template-columns:22px 1fr;column-gap:8px}
§ .sc-docs i{grid-row:span 2;width:22px;height:22px;background:#2E7D4F;color:#fff;font-style:normal;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:12px}
§ .sc-docs b{font-size:13.5px;color:var(--brown)}§ .sc-docs span{font-size:12px;color:var(--grey)}
§ .sc-stage{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
§ .sc-stage>div{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--rule);padding:14px}
§ .sc-stage i{flex:0 0 52px;height:52px;display:block}§ .sc-stage i svg{width:100%;height:100%}
§ .sc-stage b{display:block;font-size:15px;color:var(--brown)}§ .sc-stage p{margin:3px 0 0;font-size:13px;color:var(--ink)}
§ .sc-lang{margin-top:10px;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .sc-lang b{display:block;color:var(--brown);font-size:15px}§ .sc-lang p{margin:3px 0 0;font-size:13px}
§ .sc-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
@media (max-width:760px){§ .sc-two{grid-template-columns:minmax(0,1fr)}}
§ .sc-visit{background:#fff;border:2px solid var(--brown);padding:14px}
§ .sc-visit .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
§ .sc-visit .hd b{font-size:18px;font-family:var(--display);color:var(--brown)}§ .sc-visit .hd span{background:#2E7D4F;color:#fff;font-size:12px;font-weight:800;padding:3px 8px}
§ .sc-visit .cb{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:none;border:0;border-top:1px dashed var(--rule);padding:8px 0;font-size:13px;color:var(--ink);cursor:pointer;font-family:inherit}
§ .sc-visit .cb i{flex:0 0 18px;height:18px;border:2px solid #C9B8AC;background:#fff;display:flex;align-items:center;justify-content:center}
§ .sc-visit .cb[aria-pressed="true"] span{color:#7a5a4e;text-decoration:line-through}
§ .sc-visit .cb[aria-pressed="true"] i{background:#2E7D4F;border-color:#2E7D4F}
§ .sc-visit .cb[aria-pressed="true"] i::after{content:"\\2713";color:#fff;font-size:12px;font-weight:900}
§ .sc-visit .rf{margin:8px 0 0;background:#FDECEA;padding:10px 12px;font-size:12.5px;color:var(--ink)}§ .sc-visit .rf b{color:#B3261E}
§ .sc-uni{display:grid;gap:10px}
§ .sc-uni>div{background:var(--cream);border-left:5px solid #7A5A9E;padding:12px 14px}
§ .sc-uni>div:last-child{border-left-color:#2E7D4F}
§ .sc-uni b{display:block;color:var(--brown);font-size:15px}§ .sc-uni p{margin:3px 0 0;font-size:13px}
§ .sc-fms{display:flex;gap:14px;align-items:center;background:var(--brown);color:#fff;padding:14px 16px;margin-top:12px}
§ .sc-fms i{flex:0 0 52px;height:52px;display:block}§ .sc-fms i svg{width:100%;height:100%}
§ .sc-fms b{display:block;font-size:16px}§ .sc-fms p{margin:3px 0 0;font-size:13px;color:#F3DDCF}
§ .sc-go{margin-left:auto;background:var(--orange);color:#fff;border:0;padding:11px 14px;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit;white-space:nowrap}
@media (max-width:600px){§ .sc-fms{flex-wrap:wrap}§ .sc-go{margin-left:0;width:100%}}
§ .sc-plan{display:grid;grid-template-columns:140px minmax(0,1fr);gap:22px;align-items:center;background:var(--brown);color:#fff;padding:20px 24px}
§ .sc-plan img{width:140px;aspect-ratio:300/424;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-3deg)}
§ .sc-plan .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange)}
§ .sc-plan h3{margin:4px 0 6px;color:#fff;font-size:26px;font-family:var(--display)}
§ .sc-plan p{color:#F3DDCF;margin:0 0 14px;font-size:14px}§ .sc-plan .btn{color:#fff;text-decoration:none}
@media (max-width:600px){§ .sc-plan{grid-template-columns:90px minmax(0,1fr);padding:16px}§ .sc-plan img{width:90px}§ .sc-plan h3{font-size:20px}}
§ .sc-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
§ .sc-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
§ .sc-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
§ .sc-watch b{display:block;font-size:15px;color:var(--brown)}§ .sc-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}
`.split('§').join(SEL);
(function () { try { if (!document.getElementById('sc-css')) { const st = document.createElement('style'); st.id = 'sc-css'; st.textContent = CSS; document.head.appendChild(st); } } catch (e) {} })();

/* ---------- analyse ---------- */
function analyse(s, c) {
  const L = ranked(s), best = L[0], t = TYPES[best.k], n = kids(s), bc = costOf(best.k);
  const reg = REGION.find(r => r[0] === s.region);
  const W = [], why2 = [];
  why2.push(['ok', `${t.n} fits best at ${best.v}%, from ${L.length} school types weighed on age, curriculum, time in Spain, university plans, priorities and budget.`]);
  if (older(s) && s.now !== 'spanish' && s.now !== 'none') why2.push(['q', 'With a teenager, keeping the same exam path matters more than anything else.']);
  if (s.stay === 'move') why2.push(['ok', 'If you may move again, the IB travels best: it is recognised worldwide.']);
  if (has(s, 'pri', 'spanish') && intl(best.k)) why2.push(['q', 'International school classmates often speak English together. Spanish clubs, football or dance build fluency.']);
  if (!intl(best.k)) why2.push(['ok', 'Extra Spanish support is offered in many regions, so repeating a year is uncommon.']);
  if (s.when === 'mid') W.push(['Arriving mid-year', 'State places are assigned by the Comisión de Escolarización: you cannot choose the school, but you can ask to transfer later.']);
  else W.push(['Application windows', 'State and concertado applications usually open March to May for September. Miss them and you take the places left.']);
  if (L.some(x => intl(x.k) && x.tag[0] !== 'LESS LIKELY')) W.push(['Top international schools fill first', 'Apply 6 to 9 months ahead. Reception, Year 7 and Year 12 go first.']);
  if (reg && LANGN[s.region]) W.push(['Regional language', `State schools in ${reg[1]} teach ${reg[4] === 'main' ? 'mainly' : 'partly'} in ${LANGN[s.region]}.`]);
  if (older(s)) W.push(['Homologación', 'Secondary pupils entering the Spanish system may need official equivalence of their past studies. It takes time: start early.']);
  W.push(['Real costs', 'Capital levies, uniforms, books, buses and lunch can add a lot to the headline fee.']);
  const key = s.when === 'mid' ? { label: 'APPLY', text: 'Now', sub: 'Mid-year places are given as they come', state: 'soon' } : { label: intl(best.k) ? 'APPLY FROM' : 'APPLICATIONS', text: intl(best.k) ? '6 to 9 months ahead' : 'March to May', sub: intl(best.k) ? 'Before the popular year groups fill' : 'For a September start; dates vary by region' };
  const stats = [['BEST FIT', t.n.replace(' school', '').replace('Your own national', 'National'), best.v + '% fit'], ['CHILDREN', String(n), ages(s).map(a => AGES.find(x => x[0] === a)[2]).join(', ')], ['A MONTH, ALL IN', best.k === 'state' ? eur(bc.m[0] * n) + '+' : eur(bc.m[0] * n) + '+', 'Up to ' + eur(bc.m[1] * n)], ['APPLY', key.text, key.sub]];
  const topHtml = `<div class="sc-top"><div class="sc-hero" style="--c:${t.c}"><div><span class="vb">BEST FIT: ${H.esc(t.n.toUpperCase())}</span><h2>${H.esc(L.length > 1 ? `${t.n}, with the ${TYPES[L[1].k].n.replace(/^Your own/, 'your own').replace(/^Spanish/, 'Spanish').replace(/^(British|American|IB|Concertado)/, x => x === 'Concertado' ? 'concertado' : x)} close behind.` : t.n + '.')}</h2><p>${n > 1 ? n + ' children' : 'One child'}, ${H.esc(STAY.find(x => x[0] === s.stay) ? STAY.find(x => x[0] === s.stay)[1].toLowerCase() : 'in Spain')}${reg && s.region !== 'unsure' ? ', ' + H.esc(reg[1]) : ''}. Every school type, scored for your family.</p></div>
    <div class="card"><span>FIT FOR YOUR FAMILY</span><b>${best.v}%</b><em>Taught in ${H.esc(t.lang)}</em></div></div>
    <div class="sc-stats">${stats.map(x => `<div><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2])}</em></div>`).join('')}</div>
    ${perChild(s)}
    <h2 class="sc-h">Every school type, scored for you</h2><p class="sc-lead">Best fit first. Each card shows the language, where it leads and the monthly cost per child.</p>${typeCards(s, L)}
    <h2 class="sc-h">The systems side by side</h2><p class="sc-lead">Where your children sit in each system, and when the big exams come.</p>${ladder(s)}
    <h2 class="sc-h">What each stage needs</h2>${stageAdvice(s)}${langCard(s)}
    <h2 class="sc-h">What it costs your family</h2><p class="sc-lead">Your top three, for ${n > 1 ? 'all ' + n + ' children' : 'your child'}, a month.</p>${costHtml(s, L)}
    <h2 class="sc-h">When to apply</h2>${admissions(s)}<h3 class="sc-h" style="font-size:18px">Documents for a Spanish school</h3>${docs(s)}${fmsCard()}
    <h2 class="sc-h">Visit, and look past the brochure</h2><div class="sc-two">${visitCheck(s)}${uniCard(s)}</div></div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul style="list-style:none;margin:10px 0 12px;padding:0;display:grid;gap:6px">${['A shortlist of named schools near your areas', 'Visits and interviews arranged', 'Applications, documents and translations', older(s) ? 'Homologación for your teenager' : 'The first term, settled in'].map(x => `<li style="background:#FFF7F0;border-left:4px solid var(--orange);padding:8px 10px;font-size:13.5px">${H.esc(x)}</li>`).join('')}</ul>`, highlight: 'From shortlist to first day', highlightSub: 'Education Made Simple: fixed quote agreed on your call.' };
  const steps = [
    { title: 'Book a Schools Call', text: 'A specialist goes through your children’s ages, languages and goals, and builds a shortlist of named schools near your areas.', url: c.callUrl, button: 'Book a Schools Call', primary: true },
    { title: 'Read Schools Made Simple', text: 'State, concertado and international schools, admissions, costs and the school day, in one guide.', url: c.guideUrl, button: 'Read the guide', guide: 'Schools Made Simple' },
    { cross: 'cost' }, { cross: 'rental' },
    { title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your school shortlist sits in My Hub with your other results.' : 'My Hub is opening by invitation. Request early access to keep your school shortlist there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub },
    { title: 'Build your whole Spain plan', text: 'Schools alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true }
  ];
  return {
    verdict: { label: 'BEST FIT: ' + t.n.toUpperCase(), title: `${t.n} is your best fit`, colour: t.c },
    summary: `${t.n}, ${best.v}% fit.`,
    figures: fig, keyDate: key, why: why2, watch: W, topHtml,
    watchHtml: `<div class="sc-watch">${W.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`,
    extraCards: [{ title: 'MY SPAIN PLAN', html: planBanner(c) }],
    emailExtras: [{ title: 'YOUR SCHOOL FIT', items: L.map(x => x.tag[0] + ': ' + TYPES[x.k].n + ' (' + x.v + '%)') }],
    steps,
    sample: [['BEST FIT', t.n + ', ' + best.v + '% match'], ['CHILDREN', n === 1 ? 'One child' : n + ' children'], ['FEES', bc.m[1] ? '€' + bc.m[0].toLocaleString('en-GB') + ' to €' + bc.m[1].toLocaleString('en-GB') + ' a month per child' : 'Free'], ['STATUS', 'BEST FIT', 'o']],
    card: { figure: best.v + '%', after: '', sub: t.n.toLowerCase() },
    fine: 'Fit scores weigh your answers against each school type, not individual schools. Fees are typical ranges from Schools Made Simple (October 2026) and market research; every school sets its own. Admission dates vary by region. Not educational or legal advice. Version ' + D.version + ', ' + D.asOf + '. ' + D.status + '.',
    fields: { ages: ages(s).join(','), kids: n, now: s.now || '', stay: s.stay || '', uni: s.uni || '', priorities: (s.pri || []).join(','), budget: s.budget || '', region: s.region || '', when: s.when || '', best: best.k, fit: best.v, ranking: L.map(x => x.k + ':' + x.v).join(',') }
  };
}

T.define({
  id: 'schools', anchor: 'schools-check', name: 'School Options', label: 'SCHOOL OPTIONS', resultLabel: 'YOUR SCHOOL OPTIONS',
  category: 'Schools', heroImg: 'SCH-01-hero.jpg', guideCover: 'MSP-guide-schools.jpg', goLine: 'Here is every school type, scored for your family.', heroPos: '30% 60%', resultPos: '50% 45%',
  heroTitle: 'The Right School in Spain, for Each Child.', startCta: 'Find Our School', time: 'About 1 minute.',
  askResult: ['Which schools near us would you recommend?', 'Can Sandtons handle the applications?'],
  ticks: [['State, concertado or international', 'Every school type, scored for your family.'], ['The systems side by side', 'GCSEs, AP, IB or the Spanish path.'], ['Costs and dates', 'What it costs, and when to apply.']],
  cardLine: 'State, concertado or international: the right school for each child, from any country.', cardCta: 'Find Our School',
  defaultCall: 'https://scheduler.zoom.us/sandtons/schools-and-education-made-simple-spain-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Schools-Made-Simple-October-2026.pdf',
  data: D,
  fresh: () => ({ kids: 1, ages: [], now: null, stay: null, uni: null, pri: [], budget: null, region: null, when: null, chk: {} }),
  carry(s, m) {
    let n = 0;
    if (m.kids && (!s.kids || s.kids === 1)) { s.kids = m.kids; n++; }
    if (m.life && !s.region) { const map = { island: 'balearics', city: 'madrid' }; if (map[m.life]) { s.region = map[m.life]; n++; } }
    return n;
  },
  onPick(s, k) { if (k === 'pri' && (s.pri || []).length > 3) s.pri = s.pri.slice(-3); if (k === 'ages' && (s.ages || []).length > (+s.kids || 1)) s.kids = s.ages.length; },
  onAct(act, s, root, b, CFG, render) { if (act !== 'schchk') return false; s.chk = Object.assign({}, s.chk || {}); const id = b.dataset.id; s.chk[id] = !s.chk[id]; const y = window.scrollY; render(); window.scrollTo(0, y); return true; },
  steps: [
    { id: 'ages', ask: ['What year group would my child join?', 'Is school compulsory at 5 in Spain?'], title: 'How old are your children?', sub: 'Tap every age group in your family. Each shows its Spanish stage and the UK and US equivalents.', body: (s, U) => wrapQ(s, ageTiles(s) + U.sub('How many children are moving?', U.count('kids', 4))), ok: s => (s.ages || []).length > 0 },
    { id: 'now', ask: ['Can my child switch from GCSEs to the Spanish system?', 'Is there a French or German school in Spain?'], title: 'What are they learning now?', sub: 'The system they come from shapes the easiest path.', body: (s, U) => wrapQ(s, trail(s, 'now') + icons(U, 'now', NOW)), ok: s => !!s.now },
    { id: 'stay', ask: ['Should we choose an international school for a short stay?', 'Which curriculum moves best between countries?'], title: 'How long will you stay in Spain?', sub: 'A short stay and a lifelong move point to different schools.', body: (s, U) => wrapQ(s, trail(s, 'stay') + icons(U, 'stay', STAY)), ok: s => !!s.stay },
    { id: 'uni', ask: ['Can my child go to a UK university from Spain?', 'How do international students enter Spanish universities?'], title: 'Where might they go to university?', sub: 'Even for little ones, it sets the path.', body: (s, U) => wrapQ(s, trail(s, 'uni') + icons(U, 'uni', UNI)), ok: s => !!s.uni },
    { id: 'pri', ask: ['Will my child become fluent in Spanish?', 'Do international schools offer learning support?'], title: 'What matters most to you?', sub: 'Choose up to three.', body: (s, U) => wrapQ(s, multi(s, 'pri', PRI, PICON)), ok: s => (s.pri || []).length > 0 },
    { id: 'budget', ask: ['How much do international schools cost?', 'What is a concertado school?'], title: 'Your budget, per child, a month?', sub: 'State schools are free from age 3. Fees vary widely by school.', body: (s, U) => wrapQ(s, icons(U, 'budget', BUDGET, BICON)), ok: s => !!s.budget },
    { id: 'region', ask: ['Which regions teach in Catalan?', 'Where are the international schools?'], title: 'Where in Spain?', sub: 'Some regions teach state schools partly or mainly in their own language.', body: (s, U) => wrapQ(s, regions(U)), ok: s => !!s.region },
    { id: 'when', ask: ['When do school applications open?', 'Can we start mid-year?'], title: 'When should they start?', sub: 'It decides how admissions work.', body: (s, U) => wrapQ(s, icons(U, 'when', WHEN, WICON)), ok: s => !!s.when }
  ],
  analyse,
  examples: [
    { name: 'Sara and Axel', who: 'From London to Madrid, with their daughter', img: 'MSP-04-persona-sara-axel-poppy.jpg?v=84', st: { kids: 1, ages: ['primaria'], now: 'british', stay: 'good', uni: 'uk', pri: ['spanish', 'keep'], budget: 'mid', region: 'madrid', when: 'sept' } },
    { name: 'Marek and Ania', who: 'From Kraków to El Campello, two children', img: 'MSP-11-persona-marek-ania.jpg?v=84', st: { kids: 2, ages: ['primaria', 'eso'], now: 'national', stay: 'good', uni: 'spain', pri: ['spanish', 'support'], budget: 'low', region: 'valencia', when: 'sept' } },
    { name: 'Pieter and Sanne', who: 'A family villa in Santa Ponsa, Mallorca', img: 'MSP-15-persona-pieter-sanne.jpg?v=84', st: { kids: 2, ages: ['infantil', 'primaria'], now: 'national', stay: 'mid', uni: 'any', pri: ['academic', 'sport'], budget: 'any', region: 'balearics', when: 'mid' } },
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, with their toddler', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { kids: 1, ages: ['nursery'], now: 'none', stay: 'good', uni: 'any', pri: ['spanish', 'pastoral'], budget: 'free', region: 'malaga', when: 'sept' } }
  ]
});
})();
