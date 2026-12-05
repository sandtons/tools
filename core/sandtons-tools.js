/* Sandtons Tools core: one engine for every service tool.
   Each tool calls SandtonsTools.define({...}) with its questions, its maths and its examples.
   The core gives every tool the same front screen, questions, email step, result layout,
   three ways to appear (inline, pop-up, Tools page card), market handling and sending.
   Config: window.SANDTONS_TOOLS_CONFIG = { img, rest, privacy, planUrl, mock, market, tools: { id: { data, callUrls, guideUrl } } } */
(function () {
'use strict';
const CFG = window.SANDTONS_TOOLS_CONFIG || {};
const A = CFG.img || '';
const IMGMAP = CFG.imgMap || null;
const src = f => (IMGMAP && IMGMAP[String(f).split("?")[0]]) || (A + f);
const HASIMG = !!(A || IMGMAP);
/* My Spain Plan's lifestyle photos and lines, shared by every tool that asks where in Spain */
const LIFEIMG = { coastal: 'MSP-L-coastal.jpg', city: 'MSP-L-city.jpg', island: 'MSP-L-island.jpg', interior: 'MSP-L-interior.jpg' };
const LIFESUB = { coastal: 'Sea, sun and towns by the water.', city: 'Culture, food and everything close. Some cities have beaches too.', island: 'The Balearics and the Canaries.', interior: 'Space, value and village life.' };
const PLAN = CFG.planUrl || 'https://sandtons.com/my-spain-plan/';
const PAGE_MARKET = CFG.market || ((location.pathname.match(/^\/(us|uk|eu)(\/|$)/) || [])[1]) || '';
const TOOLS = {};

/* ---------- services: one list for every tool and My Spain Plan ----------
   A result can point to another service with { cross: 'beckham' }. The card then carries that service's guide,
   its page (in the visitor's market) and, once its tool is built, a button that opens the tool.
   tool: the id of its tool, anchor: where the tool sits on its page. Paths and guides follow Page Control. */
const SERVICES = Object.assign({
  visa: { n: 'Visas', path: '/services/visa/', g: 'Visas Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Spanish-Visas-Made-Simple.pdf', cover: 'MSP-guide-visa.jpg', tool: 'visa', anchor: 'visa-check', title: 'Find your visa route', text: 'See which visa fits you and the income your household must show.', button: 'Find My Visa Route' },
  beckham: { n: 'Beckham Law', path: '/services/tax/beckham-law/', g: 'Beckham Law Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Beckham-Law-Fact-Sheet.pdf', cover: 'MSP-guide-beckham.jpg', tool: 'beckham', anchor: 'beckham-check', title: 'Check Beckham Law', text: 'See whether the 24% tax rate could apply to you, and your deadline.', button: 'Check My Beckham Position' },
  cost: { n: 'Cost of Living', path: '/services/cost-of-living/', g: 'Cost of Living Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Cost-of-Living-Made-Simple-October-2026.pdf', cover: 'MSP-guide-cost.jpg', tool: 'cost', anchor: 'cost-check', title: 'Compare your costs', text: 'Your month now against renting or buying in Spain, line by line.', button: 'Compare My Costs' },
  nie: { n: 'NIE', path: '/services/nie/', g: 'NIE Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-NIE-Made-Made-Simple.pdf', cover: 'MSP-guide-nie.jpg', tool: 'nie', anchor: 'nie-check', title: 'Get your NIE', text: 'Your foreigner number, needed to open a bank account, rent or buy.', button: 'Check My NIE Route', t2: 'Get your NIE', x2: 'Your foreigner number, needed to open a bank account, rent or buy. The guide explains how.' },
  tax: { n: 'Tax', path: '/services/tax/', g: 'Tax Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-Spain-Tax-Made-Simple-.pdf', cover: 'MSP-guide-tax.jpg', tool: 'tax', anchor: 'tax-check', title: 'Check your Spanish tax', text: 'Residency, your income and what changes when you move.', button: 'Check My Spanish Tax', t2: 'Plan your tax', x2: 'How Spanish tax works when you move, and what to plan before you arrive.' },
  mortgages: { n: 'Mortgages', path: '/services/mortgages/', g: 'Mortgages Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Sandtons-Mortgages-Made-Simple.pdf', cover: 'MSP-guide-mortgages.jpg', tool: 'mortgage', anchor: 'mortgage-check', title: 'Check your mortgage', text: 'What a Spanish bank could lend you, and the monthly payment.', button: 'Check My Mortgage', t2: 'Arrange your mortgage', x2: 'How Spanish mortgages work for buyers from abroad, and what banks ask for.' },
  buying: { n: 'Buying Property', path: '/services/buying-property/', g: 'Buying Property Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Buying-Made-Simple-October-2026.pdf', cover: 'MSP-guide-buying.jpg', tool: 'buying', anchor: 'buying-costs', title: 'Check your buying costs', text: 'Taxes, fees and the cash you need to complete.', button: 'Check My Buying Costs', t2: 'Buy your home', x2: 'The buying process, the taxes and fees, and how we protect you.' },
  rental: { n: 'Renting Property', path: '/services/renting-property/', g: 'Spanish Rental Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/11/Rental-Made-Simple-November-2026-1.pdf', cover: 'MSP-guide-rental.jpg', tool: 'rental', anchor: 'rental-costs', title: 'Check your rental costs', text: 'The rent, the deposit and guarantees, and the cash you need to move in.', button: 'Check My Rental Costs', t2: 'Find your rental', x2: 'How we find and check long-term rentals, and what landlords ask newcomers for.' },
  money: { n: 'Money Transfer', path: '/services/money-transfer/', g: 'Money Transfer Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Money-Transfer-Made-Simple-October-2026.pdf', cover: 'MSP-guide-money.jpg', tool: 'transfer', anchor: 'transfer-check', title: 'Check your money transfer', text: 'What your bank takes on the exchange rate, and what a regulated specialist saves you.', button: 'Check My Money Transfer', t2: 'Move your money', x2: 'How to move money to Spain without losing to bank rates and fees.' },
  health: { n: 'Healthcare', path: '/services/healthcare/', g: 'Healthcare Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Healthcare-Made-Simple-October-2026.pdf', cover: 'MSP-guide-health.jpg', tool: 'health', anchor: 'health-check', title: 'Check your health cover', text: 'Public or private, and the cover your visa needs.', button: 'Check My Health Cover', t2: 'Arrange healthcare', x2: 'Public and private healthcare, and the cover your visa needs.' },
  insurance: { n: 'Insurance', path: '/services/insurance/', g: 'Insurance Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Insurance-Made-Simple-October-2026.pdf', cover: 'MSP-guide-insurance.jpg', tool: 'insurance', anchor: 'insurance-check', title: 'Check your insurance', text: 'Home, car and life cover for life in Spain.', button: 'Check My Insurance', t2: 'Get insured', x2: 'Home, car and life cover for life in Spain.' },
  schools: { n: 'Schools', path: '/services/school-education/', g: 'Schools Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Schools-Made-Simple-October-2026.pdf', cover: 'MSP-guide-schools.jpg', tool: 'schools', anchor: 'schools-check', title: 'Find school options', text: 'State, concertado and international schools near you.', button: 'See My School Options', t2: 'Find a school place', x2: 'State, concertado and international schools, and how to apply.' },
  living: { n: 'Living in Spain', path: '/living-in-spain/', g: 'Living in Spain Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Living-in-Spain-October-2026.pdf', cover: 'MSP-guide-living.jpg', tool: 'settle', anchor: 'settle-check', title: 'Plan your first 90 days', text: 'Utilities, paperwork, health, school, car and friends, week by week.', button: 'Plan My First 90 Days', t2: 'Settle in', x2: 'Your first 90 days in Spain, handled.' },
  pm: { n: 'Property Management', path: '/property-management/', g: 'Property Management Made Simple', gu: 'https://sandtons.com/wp-content/uploads/2026/10/Property-Management-Made-Simple-October-2026.pdf', cover: 'MSP-guide-pm.jpg', tool: 'pm', anchor: 'pm-check', title: 'Plan your rental', text: 'Short-term, seasonal or long-term rental: what fits, what it requires and what you keep.', button: 'Plan My Property', t2: 'Look after your property', x2: 'Lettings and care for your home while you are away.' }
}, CFG.services || {});
/* every tool links to the main service page (/services/...). The /us/, /uk/ and /eu/ versions are geo-targeted copies of it, so no market prefix is added here */
function svcUrl(key) { const v = SERVICES[key]; if (!v) return ''; return 'https://sandtons.com' + v.path; }

/* ---------- shared helpers ---------- */
const H = {
  eur: n => '€' + Math.round(n).toLocaleString('en-GB'),
  esc: v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  MONTHS: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  today() { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); },
  iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  addMonths(isoOrDate, m) {
    const d0 = typeof isoOrDate === 'string' ? (([y, mo, d]) => new Date(y, mo - 1, d))(isoOrDate.split('-').map(Number)) : isoOrDate;
    const last = new Date(d0.getFullYear(), d0.getMonth() + m + 1, 0).getDate();
    return new Date(d0.getFullYear(), d0.getMonth() + m, Math.min(d0.getDate(), last));
  },
  daysFrom(d) { return Math.round((d - H.today()) / 86400000); },
  /* bands applied by tranche; whole = true applies the band's rate to the whole value (Asturias, Valencia) */
  scale(bands, b, whole) {
    if (whole) { let r = bands[0][1]; bands.forEach(x => { if (b > x[0]) r = x[1]; }); return b * r / 100; }
    let t = 0;
    for (let i = 0; i < bands.length; i++) {
      const lo = bands[i][0], hi = i + 1 < bands.length ? bands[i + 1][0] : Infinity;
      if (b > lo) t += (Math.min(b, hi) - lo) * bands[i][1] / 100;
    }
    return t;
  },
  FROM: [['us', 'United States', ''], ['uk', 'United Kingdom', ''], ['eu', 'EU country', 'Including EEA and Switzerland'], ['other', 'Somewhere else', 'Canada, Australia, South Africa and others']],
  marketName: m => ({ us: 'the US', uk: 'the UK', eu: 'the EU', other: 'outside the EU' }[m] || '')
};
H.fmtDate = d => d.getDate() + ' ' + H.MONTHS[d.getMonth()] + ' ' + d.getFullYear();
H.fmtMonth = d => H.MONTHS[d.getMonth()] + ' ' + d.getFullYear();

function msp() { try { const j = JSON.parse(sessionStorage.getItem('msp_state_v1') || 'null'); return (j && j.s) || null; } catch (e) { return null; } }

/* ---------- one tool instance ---------- */
function Tool(def) {
  const T = this, C = (CFG.tools && CFG.tools[def.id]) || {};
  const D = C.data || def.data;
  const SKEY = 'st_' + def.id + '_v1';
  const STEPS = ['start'].concat(def.steps.map(x => x.id), ['email', 'result']);
  /* result first, email for a copy (21 Nov test on Find My Spain and Buying Costs) */
  const RF = def.resultFirst != null ? !!def.resultFirst : ['fms', 'buying'].includes(def.id);
    const DEFAULT_CALL = def.defaultCall || 'https://scheduler.zoom.us/sandtons/spain-made-simple';
  const CALLS = Object.assign({ us: DEFAULT_CALL, uk: DEFAULT_CALL, eu: DEFAULT_CALL, global: DEFAULT_CALL }, def.callUrls || {}, C.callUrls || {});
  const GUIDE = C.guideUrl || def.guideUrl || 'https://sandtons.com/media';
  let s, exIdx = 0, openedAt = Date.now();

  /* where the tool lives: inline slot if the page has one, otherwise a pop-up */
  let root = document.getElementById(def.anchor);
  const hasInline = !!root;
  if (!root) { root = document.createElement('div'); root.id = def.anchor; }
  root.classList.add('st-tool', 'msp-scope'); root.dataset.tool = def.id;
  /* the page the tool sits on (Find My Spain and later tools): data-entry="l1" data-entry-key="coastal" on the slot, or the page config */
  let ENTRY = { kind: root.dataset.entry || CFG.entry || '', key: root.dataset.entryKey || CFG.entryKey || '' };
  const V = v => typeof v === 'function' ? v(s, ENTRY) : v;
  const EXS = () => V(def.examples) || [];
  const homeMark = document.createComment(def.anchor);
  if (hasInline) root.parentNode.insertBefore(homeMark, root);
  let modal = null;
  function buildModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'st-modal'; modal.hidden = true;
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', def.name);
    modal.innerHTML = '<div class="st-mbox"><button type="button" class="st-x" aria-label="Close">&times;</button><div class="st-mhold"></div></div>';
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.st-x')) closePopup(); });
    document.body.appendChild(modal);
    return modal;
  }
  function openPopup() {
    Object.values(TOOLS).forEach(t => t !== T && t.closePopup());
    buildModal().querySelector('.st-mhold').appendChild(root);
    modal.hidden = false; document.documentElement.classList.add('st-lock');
    modal.querySelector('.st-mbox').scrollTop = 0; modal.querySelector('.st-x').focus();
  }
  function closePopup() {
    if (!modal || modal.hidden) return;
    modal.hidden = true; document.documentElement.classList.remove('st-lock');
    if (hasInline) homeMark.parentNode.insertBefore(root, homeMark.nextSibling);
  }
  const inPopup = () => !!modal && !modal.hidden;
  function toTop() { if (inPopup()) modal.querySelector('.st-mbox').scrollTop = 0; else root.scrollIntoView({ block: 'start', behavior: 'smooth' }); }

  /* state */
  function fresh() { return Object.assign({ step: 0, from: null, first: '', email: '', updates: false, err: '', sent: '', carried: false }, def.fresh ? def.fresh() : {}); }
  function save() { try { sessionStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) {} }
  function load() { try { const j = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); if (j && typeof j.step === 'number') { s = Object.assign(fresh(), j); return true; } } catch (e) {} return false; }
  function carry() {
    if (PAGE_MARKET && !s.from) s.from = PAGE_MARKET;
    /* a tool can read its own link parameters, e.g. ?price=450000 from a property listing */
    if (def.fromUrl) { try { def.fromUrl(s, new URLSearchParams(location.search)); } catch (e) {} }
    if (def.applyEntry) def.applyEntry(s, ENTRY);
    const m = msp(); if (!m) return;
    let n = 0;
    if (m.from && !s.from) { s.from = m.from; n++; }
    if (def.carry) n += def.carry(s, m) || 0;
    if (m.first && !s.first) s.first = m.first;
    if (m.email && !s.email) s.email = m.email;
    if (m.updates) s.updates = true;
    s.carried = n > 0;
  }
  function market() { return s && s.from && s.from !== 'other' ? s.from : (PAGE_MARKET || 'global'); }
  const ctx = () => ({ D, H, entry: ENTRY, market: market(), callUrl: CALLS[market()] || CALLS.global, guideUrl: GUIDE, planUrl: PLAN });
  function analyse(st) { return def.analyse(st || s, ctx()); }
  function exState(ex) {
    const x = Object.assign(fresh(), JSON.parse(JSON.stringify(ex.st)), { first: ex.name.split(/,| and /)[0] });
    if (def.exampleFix) def.exampleFix(x, ex, H);
    return x;
  }

  /* ---------- shared graphics (21 Nov): icons and thumbnails on every answer, in every tool ---------- */
  const GG = (d, bg) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${bg || '#FBF1EA'}"/>${d}</svg>`;
  const GX = window.SandtonsIcons = window.SandtonsIcons || {
    me: GG('<circle cx="24" cy="17" r="6.5" fill="#E8701A"/><path d="M12 38c0-7 5-12 12-12s12 5 12 12" fill="#E8701A"/>'),
    two: GG('<circle cx="18" cy="17" r="5.5" fill="#E8701A"/><path d="M8 37c0-6 4-11 10-11s10 5 10 11" fill="#E8701A"/><circle cx="31" cy="17" r="5.5" fill="#441106"/><path d="M21 37c0-6 4-11 10-11s10 5 10 11" fill="#441106"/>'),
    fam: GG('<circle cx="14" cy="15" r="5" fill="#E8701A"/><path d="M5 34c0-6 4-10 9-10s9 4 9 10" fill="#E8701A"/><circle cx="34" cy="15" r="5" fill="#441106"/><path d="M25 34c0-6 4-10 9-10s9 4 9 10" fill="#441106"/><circle cx="24" cy="27" r="3.8" fill="#2E7D4F"/><path d="M17 42c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/>'),
    kid: GG('<circle cx="19" cy="16" r="5.5" fill="#E8701A"/><path d="M9 37c0-6 4-11 10-11s10 5 10 11" fill="#E8701A"/><circle cx="34" cy="24" r="4.2" fill="#2E7D4F"/><path d="M27 40c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/>'),
    group: GG('<circle cx="12" cy="18" r="4.5" fill="#E8701A"/><circle cx="24" cy="15" r="5" fill="#441106"/><circle cx="36" cy="18" r="4.5" fill="#2E7D4F"/><path d="M4 36c0-5 3-9 8-9s8 4 8 9M16 36c0-6 3-10 8-10s8 4 8 10M28 36c0-5 3-9 8-9s8 4 8 9" fill="#B7791F"/>'),
    retire: GG('<circle cx="24" cy="18" r="7" fill="#FFB547"/><path d="M8 32c5-4 11-4 16 0s11 4 16 0" stroke="#5B8DB8" stroke-width="3" fill="none"/>'),
    remote: GG('<rect x="11" y="14" width="26" height="16" fill="#441106"/><rect x="13" y="16" width="22" height="12" fill="#5B8DB8"/><rect x="8" y="31" width="32" height="3" fill="#E8701A"/>'),
    job: GG('<rect x="10" y="18" width="28" height="18" fill="#441106"/><rect x="19" y="13" width="10" height="6" fill="none" stroke="#441106" stroke-width="2.5"/><rect x="10" y="24" width="28" height="3" fill="#E8701A"/>'),
    biz: GG('<rect x="10" y="20" width="28" height="16" fill="#E8701A"/><path d="M8 21l4-8h24l4 8z" fill="#441106"/><rect x="21" y="27" width="6" height="9" fill="#441106"/>'),
    study: GG('<path d="M6 19l18-9 18 9-18 9z" fill="#441106"/><path d="M13 23v7c6 4 16 4 22 0v-7" fill="#E8701A"/>'),
    rent: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#5B8DB8"/><circle cx="24" cy="29" r="3" fill="#FFD27A"/><rect x="23" y="30" width="2" height="6" fill="#FFD27A"/>'),
    buy: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><path d="M24 34s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3.5-5 6.5-5 6.5z" fill="#fff"/>'),
    mortgage: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><text x="24" y="35" font-size="9" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">%</text>'),
    cash: GG('<rect x="9" y="16" width="30" height="17" fill="#2E7D4F"/><circle cx="24" cy="24.5" r="5" fill="#fff"/><text x="24" y="27.5" font-size="7.5" font-family="Arial" font-weight="800" fill="#2E7D4F" text-anchor="middle">€</text>'),
    second: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#5B8DB8"/><circle cx="24" cy="30" r="5" fill="#fff"/><path d="M24 27v3l2 1.5" stroke="#441106" stroke-width="1.6" fill="none"/>'),
    invest: GG('<rect x="10" y="26" width="6" height="10" fill="#E8701A"/><rect x="19" y="20" width="6" height="16" fill="#E8701A"/><rect x="28" y="13" width="6" height="23" fill="#2E7D4F"/><path d="M10 22l9-6 8 4 9-9" stroke="#441106" stroke-width="2.4" fill="none"/>'),
    year: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#2E7D4F"/><text x="24" y="34" font-size="7" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">365</text>'),
    resale: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#B7791F"/><rect x="17" y="27" width="5" height="5" fill="#FFD27A"/><rect x="26" y="27" width="5" height="5" fill="#FFD27A"/>'),
    newb: GG('<rect x="13" y="16" width="16" height="22" fill="#E8701A"/><g fill="#fff"><rect x="16" y="20" width="4" height="3"/><rect x="22" y="20" width="4" height="3"/><rect x="16" y="26" width="4" height="3"/><rect x="22" y="26" width="4" height="3"/></g><path d="M32 38V10h2M32 12h8" stroke="#441106" stroke-width="2"/><path d="M38 12v6" stroke="#441106" stroke-width="1.5"/>'),
    long: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#2E7D4F"/><text x="24" y="34" font-size="8" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">5 yrs</text>'),
    season: GG('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><text x="24" y="33" font-size="8" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">1-12m</text>'),
    holiday: GG('<rect x="12" y="16" width="24" height="20" rx="2" fill="#B3261E"/><rect x="19" y="11" width="10" height="6" rx="2" fill="none" stroke="#441106" stroke-width="3"/><circle cx="17" cy="38" r="2" fill="#441106"/><circle cx="31" cy="38" r="2" fill="#441106"/>'),
    unsure: GG('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><text x="24" y="29" font-size="14" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">?</text>'),
    no: GG('<path d="M14 25l7 7 13-15" stroke="#2E7D4F" stroke-width="4.5" fill="none"/>'),
    yes: GG('<circle cx="24" cy="24" r="11" fill="none" stroke="#B3261E" stroke-width="4"/><path d="M16 32l16-16" stroke="#B3261E" stroke-width="4"/>'),
    c1: GG('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#B3261E"/><text x="24" y="33" font-size="9" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">1m</text>'),
    c3: GG('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#E8701A"/><text x="24" y="33" font-size="9" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">3m</text>'),
    c6: GG('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#B7791F"/><text x="24" y="33" font-size="9" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">6m</text>'),
    c12: GG('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#2E7D4F"/><text x="24" y="33" font-size="8" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">12m</text>'),
    c24: GG('<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#5B8DB8"/><text x="24" y="33" font-size="8" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">1yr+</text>'),
    explore: GG('<circle cx="24" cy="24" r="12" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M28 20l-3 8-5 0 3-8z" fill="#E8701A"/><path d="M20 28l3-8 5 0" fill="#441106"/>'),
    simple: GG('<rect x="17" y="22" width="14" height="12" fill="#5B8DB8"/><path d="M15 22l9-7 9 7" fill="#441106"/>'),
    comfortable: GG('<rect x="10" y="24" width="28" height="9" rx="2" fill="#E8701A"/><rect x="10" y="19" width="6" height="12" rx="2" fill="#441106"/><rect x="32" y="19" width="6" height="12" rx="2" fill="#441106"/>'),
    generous: GG('<path d="M24 10l4 9 10 1-7.5 7 2 10-8.5-5-8.5 5 2-10L10 20l10-1z" fill="#E8701A"/>'),
    transit: GG('<rect x="12" y="11" width="24" height="24" rx="3" fill="#2E7D4F"/><rect x="15" y="15" width="18" height="9" fill="#fff"/><circle cx="17" cy="30" r="2" fill="#fff"/><circle cx="31" cy="30" r="2" fill="#fff"/><path d="M15 38l3-3M33 38l-3-3" stroke="#441106" stroke-width="2"/>'),
    car: GG('<path d="M12 27l3-8h18l3 8z" fill="#441106"/><rect x="9" y="26" width="30" height="8" rx="2" fill="#E8701A"/><circle cx="16" cy="35" r="3.5" fill="#441106"/><circle cx="32" cy="35" r="3.5" fill="#441106"/>'),
    both: GG('<rect x="7" y="16" width="16" height="16" rx="2" fill="#2E7D4F"/><rect x="9" y="19" width="12" height="6" fill="#fff"/><path d="M26 27l2-6h11l2 6z" fill="#441106"/><rect x="25" y="26" width="17" height="6" rx="2" fill="#E8701A"/>'),
    bank: GG('<path d="M24 10l14 7H10z" fill="#441106"/><rect x="12" y="19" width="4" height="13" fill="#E8701A"/><rect x="22" y="19" width="4" height="13" fill="#E8701A"/><rect x="32" y="19" width="4" height="13" fill="#E8701A"/><rect x="9" y="33" width="30" height="4" fill="#441106"/>'),
    app: GG('<rect x="16" y="9" width="16" height="30" rx="3" fill="#441106"/><rect x="18" y="13" width="12" height="20" fill="#5B8DB8"/><text x="24" y="27" font-size="9" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">€</text>'),
    now: GG('<circle cx="24" cy="25" r="11" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M24 25V17M24 25l5 3" stroke="#B3261E" stroke-width="2.8"/><rect x="21" y="10" width="6" height="3" fill="#441106"/>'),
    home: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><rect x="21" y="29" width="6" height="9" fill="#441106"/>'),
    living: GG('<rect x="9" y="16" width="30" height="18" fill="#2E7D4F"/><circle cx="24" cy="25" r="5" fill="#fff"/><path d="M15 36h18" stroke="#441106" stroke-width="2.5"/>'),
    plane: GG('<path d="M9 28l30-12-8 20-6-7-6 5 1-7z" fill="#E8701A"/><path d="M25 29l14-13-17 11z" fill="#441106"/>'),
    trading: GG('<rect x="10" y="20" width="28" height="16" fill="#E8701A"/><path d="M8 21l4-8h24l4 8z" fill="#441106"/><rect x="21" y="27" width="6" height="9" fill="#441106"/>'),
    holding: GG('<rect x="12" y="13" width="24" height="24" fill="#441106"/><g fill="#FFD27A"><rect x="16" y="17" width="5" height="4"/><rect x="27" y="17" width="5" height="4"/><rect x="16" y="24" width="5" height="4"/><rect x="27" y="24" width="5" height="4"/></g><rect x="21" y="30" width="6" height="7" fill="#E8701A"/>'),
    f0: GG('<path d="M14 25l7 7 13-15" stroke="#2E7D4F" stroke-width="4.5" fill="none"/>'),
    f1: GG('<rect x="16" y="26" width="16" height="8" fill="#2E7D4F"/>'),
    f2: GG('<rect x="16" y="26" width="16" height="8" fill="#E8701A"/><rect x="16" y="17" width="16" height="8" fill="#E8701A"/>'),
    f3: GG('<rect x="16" y="28" width="16" height="7" fill="#B3261E"/><rect x="16" y="20" width="16" height="7" fill="#B3261E"/><rect x="16" y="12" width="16" height="7" fill="#B3261E"/>'),
    walk: GG('<circle cx="25" cy="11" r="4" fill="#E8701A"/><path d="M24 16l-5 9 6 4-3 10M24 16l5 9 6 2M19 25l-6 3" stroke="#441106" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    mixed: GG('<circle cx="14" cy="13" r="3.5" fill="#E8701A"/><path d="M14 17l-3 7 4 3-2 7" stroke="#441106" stroke-width="2.5" fill="none"/><path d="M22 29l2-6h12l3 6z" fill="#441106"/><rect x="21" y="28" width="19" height="6" rx="2" fill="#E8701A"/>'),
    drive: GG('<path d="M12 27l3-8h18l3 8z" fill="#441106"/><rect x="9" y="26" width="30" height="8" rx="2" fill="#5B8DB8"/><circle cx="16" cy="35" r="3.5" fill="#441106"/><circle cx="32" cy="35" r="3.5" fill="#441106"/>'),
    globe: GG('<circle cx="24" cy="24" r="12" fill="#2E7D4F"/><path d="M12 24h24M24 12c-5 5-5 19 0 24M24 12c5 5 5 19 0 24" stroke="#fff" stroke-width="1.5" fill="none"/>'),
    nice: GG('<path d="M24 37s-12-7-12-16a6.5 6.5 0 0 1 12-3.5A6.5 6.5 0 0 1 36 21c0 9-12 16-12 16z" fill="#E8701A"/>'),
    spanish: GG('<rect x="9" y="14" width="30" height="20" fill="#B3261E"/><rect x="9" y="19" width="30" height="10" fill="#FFD27A"/>'),
    golf: GG('<path d="M22 10v26" stroke="#441106" stroke-width="2"/><path d="M22 10l12 5-12 5z" fill="#B3261E"/><ellipse cx="24" cy="37" rx="12" ry="3" fill="#2E7D4F"/><circle cx="30" cy="34" r="2" fill="#fff" stroke="#441106"/>'),
    flag: GG('<ellipse cx="24" cy="36" rx="14" ry="4" fill="#2E7D4F"/><path d="M22 12v24" stroke="#441106" stroke-width="2"/><path d="M22 12l10 4-10 4z" fill="#E8701A"/>'),
    view: GG('<path d="M6 30c6-4 12-4 18 0s12 4 18 0v8H6z" fill="#5B8DB8"/><circle cx="31" cy="16" r="5" fill="#FFB547"/>'),
    intl: GG('<path d="M6 19l18-9 18 9-18 9z" fill="#441106"/><path d="M13 23v7c6 4 16 4 22 0v-7" fill="#E8701A"/><circle cx="38" cy="12" r="5" fill="#2E7D4F"/>'),
    either: GG('<path d="M6 19l18-9 18 9-18 9z" fill="#441106"/><path d="M13 23v7c6 4 16 4 22 0v-7" fill="#5B8DB8"/>'),
    work: GG('<rect x="11" y="14" width="26" height="16" fill="#441106"/><rect x="13" y="16" width="22" height="12" fill="#5B8DB8"/><rect x="8" y="31" width="32" height="3" fill="#E8701A"/>'),
    income: GG('<path d="M9 24L24 11l15 13" stroke="#441106" stroke-width="3.2" fill="none"/><rect x="13" y="23" width="22" height="15" fill="#2E7D4F"/><text x="24" y="34" font-size="9" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">€</text>'),
    a1: GG('<rect x="17" y="18" width="14" height="20" fill="#E8701A"/><rect x="21" y="22" width="6" height="4" fill="#fff"/>'),
    a2: GG('<rect x="13" y="14" width="22" height="24" fill="#E8701A"/><g fill="#fff"><rect x="16" y="18" width="6" height="4"/><rect x="26" y="18" width="6" height="4"/><rect x="16" y="26" width="6" height="4"/><rect x="26" y="26" width="6" height="4"/></g>'),
    a3: GG('<rect x="10" y="11" width="28" height="27" fill="#441106"/><g fill="#FFD27A"><rect x="13" y="15" width="6" height="4"/><rect x="21" y="15" width="6" height="4"/><rect x="29" y="15" width="6" height="4"/><rect x="13" y="23" width="6" height="4"/><rect x="21" y="23" width="6" height="4"/><rect x="29" y="23" width="6" height="4"/></g>'),
    villa: GG('<path d="M7 25L24 12l17 13" fill="#B3261E"/><rect x="11" y="24" width="26" height="14" fill="#E8701A"/><rect x="21" y="29" width="6" height="9" fill="#441106"/><rect x="31" y="34" width="12" height="4" fill="#5B8DB8"/>'),
    house: GG('<path d="M9 24L24 11l15 13" fill="#441106"/><rect x="13" y="23" width="22" height="15" fill="#E8701A"/><rect x="21" y="29" width="6" height="9" fill="#441106"/>'),
    applicants1: GG('<circle cx="24" cy="17" r="6.5" fill="#E8701A"/><path d="M12 38c0-7 5-12 12-12s12 5 12 12" fill="#E8701A"/>'),
    cur: c => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#FBF1EA"/><circle cx="24" cy="24" r="14" fill="${{ USD: '#2E7D4F', GBP: '#441106', EUR: '#2F5F8A', CAD: '#B3261E', AUD: '#B7791F', CHF: '#B3261E' }[c] || '#E8701A'}"/><text x="24" y="29" font-size="13" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">${{ USD: '$', GBP: '£', EUR: '€', CAD: 'C$', AUD: 'A$', CHF: 'Fr' }[c] || c}</text></svg>`
  };
  /* which picture goes with which answer: value first, then key:value */
  const GMAP = {
    me: 'me', solo: 'me', partner: 'two', couple: 'two', partner_kids: 'fam', family: 'fam', kids: 'kid', group: 'group',
    retire: 'retire', retired: 'retire', remote: 'remote', remote_emp: 'remote', remote_self: 'biz', employed: 'job', job: 'job', business: 'biz', own: 'biz', self: 'biz', student: 'study', study: 'study', nomad: 'remote', director: 'biz', investor: 'invest', golden: 'invest', nonlucrative: 'retire', nlv: 'retire', dnv: 'remote',
    rent: 'rent', mortgage: 'mortgage', cash: 'cash', buy: 'buy', second: 'second', invest: 'invest', main: 'buy', year: 'year', income: 'income',
    resale: 'resale', new: 'newb', long: 'long', season: 'season', holiday: 'holiday',
    unsure: 'unsure', exploring: 'explore', later: 'c24', both: 'both',
    m1: 'c1', m3: 'c3', m6: 'c6', m12: 'c12', m24: 'c24', '6m': 'c6', '12m': 'c12', '24m': 'c24', now: 'now', soon: 'c3',
    simple: 'simple', comfortable: 'comfortable', generous: 'generous', public: 'transit', car: 'car',
    bank: 'bank', app: 'app', trading: 'trading', hold_small: 'holding', hold_big: 'holding',
    none: 'f0', f1: 'f1', f2: 'f2', f3: 'f3',
    walk: 'walk', mixed: 'mixed', drive: 'drive', important: 'globe', nice: 'nice', spanish: 'spanish',
    often: 'golf', weekly: 'golf', sometimes: 'golf', frontline: 'flag', near15: 'car', near30: 'drive', view: 'view', intl: 'intl', either: 'either',
    work: 'work', home: 'home', living: 'living', moving: 'plane'
  };
  const GKEY = { 'taxres:no': 'no', 'taxres:yes': 'yes', 'young:yes': 'me', 'young:no': 'two', 'beach:walk': 'walk', 'beach:drive': 'drive', 'golfWhere:resort': 'golf', 'school:spanish': 'either', 'what:home': 'home', 'what:living': 'living', 'what:both': 'both', 'how:unsure': 'unsure', 'when:later': 'c24', 'intl:spanish': 'spanish', 'applicants:1': 'me', 'applicants:2': 'two', 'purpose:income': 'income' };
  /* answers that read best as photos */
  const GPHOTO = { setting: { town: 'MSP-08-spare-nerja-aerial.jpg', community: 'MSP-H-new-build-homes.jpg', resort: 'MSP-H-resort-style-living.jpg', countryside: 'MSP-H-fincas-countryside.jpg', city: 'MSP-L-city.jpg' },
    days: { golf: 'MSP-H-golf-homes.jpg', beach: 'MSP-H-beachfront.jpg', nature: 'MSP-L-interior.jpg', culture: 'MSP-L-city.jpg', social: 'MSP-H-resort-style-living.jpg', work: 'NIE-Q3-job.jpg', schools: 'SCH-01-hero.jpg' },
    from: { us: 'NIE-Q1-us.jpg', uk: 'NIE-Q1-uk.jpg', eu: 'NIE-Q1-eu.jpg', other: 'NIE-Q1-other.jpg' } };
  const NOGFX = { area: 1, town: 1, kids: 1, ltv: 1, beds: 1, air: 1, buyBand: 1, rentBand: 1, budget: 1, golfRole: 1, foreign: 0 };
  let gfx = function (key, val) {
    if (NOGFX[key]) return null;
    if (key === 'cur') return GX.cur(String(val));
    const g = GKEY[key + ':' + val] || GMAP[val];
    return g && GX[g] ? GX[g] : null;
  }
  const gphoto = (key, val) => HASIMG && GPHOTO[key] && GPHOTO[key][val] ? GPHOTO[key][val] : null;
  /* more answer icons (21 Nov) */
  Object.assign(GX, {
    rocket: GG('<path d="M24 8c6 5 8 12 6 20h-12c-2-8 0-15 6-20z" fill="#E8701A"/><circle cx="24" cy="18" r="3" fill="#fff"/><path d="M18 28l-5 6 6-1M30 28l5 6-6-1" fill="#441106"/><path d="M21 32l3 8 3-8z" fill="#FFB547"/>'),
    star: GG('<path d="M24 9l4.5 9.5 10.5 1.3-7.7 7.2 2 10.4L24 32.3l-9.3 5.1 2-10.4L9 19.8l10.5-1.3z" fill="#E8701A"/>'),
    free: GG('<rect x="9" y="16" width="20" height="13" fill="#441106"/><rect x="11" y="18" width="16" height="9" fill="#5B8DB8"/><rect x="7" y="30" width="24" height="3" fill="#E8701A"/><circle cx="35" cy="18" r="4" fill="#E8701A"/><path d="M29 34c0-5 3-8 6-8s6 3 6 8" fill="#E8701A"/>'),
    passport: GG('<rect x="14" y="10" width="20" height="28" fill="#441106"/><circle cx="24" cy="22" r="5" fill="none" stroke="#FFD27A" stroke-width="1.8"/><path d="M19 22h10M24 17c-2 3-2 7 0 10M24 17c2 3 2 7 0 10" stroke="#FFD27A" stroke-width="1.2" fill="none"/><rect x="19" y="31" width="10" height="2" fill="#FFD27A"/>'),
    idcard: GG('<rect x="8" y="14" width="32" height="21" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="8" y="14" width="32" height="5" fill="#E8701A"/><circle cx="16" cy="26" r="3.5" fill="#441106"/><rect x="23" y="23" width="13" height="2.2" fill="#441106"/><rect x="23" y="28" width="9" height="2.2" fill="#9A8579"/>'),
    taxdoc: GG('<path d="M14 9h15l6 6v24H14z" fill="#fff" stroke="#441106" stroke-width="2"/><text x="24" y="31" font-size="13" font-family="Arial" font-weight="800" fill="#E8701A" text-anchor="middle">%</text>'),
    swap: GG('<path d="M11 19h22l-5-5M37 29H15l5 5" stroke="#E8701A" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    health: GG('<rect x="19" y="10" width="10" height="28" fill="#B3261E"/><rect x="10" y="19" width="28" height="10" fill="#B3261E"/>'),
    shield: GG('<path d="M24 9l13 5v9c0 8-6 14-13 16-7-2-13-8-13-16v-9z" fill="#441106"/><path d="M18 24l4 4 8-9" stroke="#fff" stroke-width="3" fill="none"/>'),
    keys: GG('<circle cx="17" cy="20" r="7" fill="none" stroke="#E8701A" stroke-width="3.5"/><path d="M22 25l13 13M30 33l4-4M33 36l3-3" stroke="#441106" stroke-width="3.2" stroke-linecap="round"/>'),
    suitcase: GG('<rect x="11" y="17" width="26" height="19" fill="#E8701A"/><rect x="19" y="12" width="10" height="6" fill="none" stroke="#441106" stroke-width="2.5"/><path d="M17 17v19M31 17v19" stroke="#441106" stroke-width="2"/>'),
    docs: GG('<rect x="12" y="12" width="18" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="17" y="8" width="18" height="24" fill="#fff" stroke="#E8701A" stroke-width="2"/><path d="M21 15h10M21 20h10M21 25h6" stroke="#441106" stroke-width="2"/>'),
    savings: GG('<ellipse cx="24" cy="33" rx="11" ry="4" fill="#B7791F"/><rect x="13" y="25" width="22" height="8" fill="#B7791F"/><ellipse cx="24" cy="25" rx="11" ry="4" fill="#FFD27A"/><ellipse cx="24" cy="19" rx="9" ry="3.5" fill="#E8701A"/>'),
    calY: t => GG(`<rect x="11" y="13" width="26" height="24" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="11" y="13" width="26" height="6" fill="#2E7D4F"/><text x="24" y="33" font-size="${String(t).length > 3 ? 7.5 : 9}" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">${t}</text>`),
    clock: t => GG(`<circle cx="24" cy="24" r="13" fill="#fff" stroke="#441106" stroke-width="2.5"/><path d="M24 24V15" stroke="#E8701A" stroke-width="2.8"/><text x="24" y="33" font-size="7.5" font-family="Arial" font-weight="800" fill="#441106" text-anchor="middle">${t}</text>`),
    bed: n => GG(`<rect x="8" y="24" width="32" height="9" fill="#441106"/><rect x="8" y="17" width="4" height="20" fill="#441106"/><rect x="13" y="19" width="9" height="5" fill="#F3DDCF"/><rect x="36" y="33" width="4" height="4" fill="#441106"/><circle cx="33" cy="15" r="7" fill="#E8701A"/><text x="33" y="18.5" font-size="9" font-family="Arial" font-weight="800" fill="#fff" text-anchor="middle">${n}</text>`),
    stack: n => GG(Array.from({ length: n }, (_, i) => `<ellipse cx="24" cy="${36 - i * 5}" rx="10" ry="3.2" fill="${i === n - 1 ? '#FFD27A' : '#B7791F'}" stroke="#441106" stroke-width="1"/>`).join('')),
    /* Spain, with a dot on the region (or the whole map for "another region") */
    region: k => { const P = { andalucia: [19, 34], madrid: [24, 22], cataluna: [37, 16], valencia: [32, 26], baleares: [42, 24], canarias: [9, 41], murcia: [30, 32] }[k];
      return `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#FBF1EA"/><path d="M8 15l6-4 10 1 8 1 8 3-1 4-5 3-3 5-2 5-6 3-8 1-4-2-2-5 1-6-2-4z" fill="${P ? '#E8C9B4' : '#E8701A'}" stroke="#441106" stroke-width="1.2"/><circle cx="42" cy="24" r="1.8" fill="${P ? '#E8C9B4' : '#E8701A'}" stroke="#441106" stroke-width=".8"/><circle cx="7" cy="40" r="1.5" fill="${P ? '#E8C9B4' : '#E8701A'}" stroke="#441106" stroke-width=".8"/><circle cx="11" cy="41" r="1.5" fill="${P ? '#E8C9B4' : '#E8701A'}" stroke="#441106" stroke-width=".8"/>${P ? `<circle cx="${P[0]}" cy="${P[1]}" r="4.2" fill="#E8701A" stroke="#fff" stroke-width="1.5"/>` : ''}</svg>`; }
  });
  Object.assign(GMAP, { a1: 'a1', a2: 'a2', a3: 'a3', nb: 'newb', th: 'house', vl: 'villa', employee: 'job', director: 'biz', founder: 'rocket', hqp: 'star', freelance: 'free', remote_free: 'free', job_spain: 'job', clean: 'no', serious: 'yes', tenure: 'c3', company: 'holding', skills: 'study', elsewhere: 'globe', moving: 'plane', savings: 'savings', abroad: 'globe', airport: 'plane', budget: 'cash', rentbuy: 'both', pets: 'nice', furniture: 'home', visit: 'suitcase' });
  Object.assign(GKEY, { 'from:us': 'passport', 'from:uk': 'passport', 'from:eu': 'passport', 'from:other': 'passport', 'us:yes': 'passport', 'us:no': 'globe', 'where:home': 'home', 'where:spain': 'spanish', 'res:yes': 'spanish', 'res:moving': 'plane', 'res:no': 'globe', 'proof:spain': 'job', 'had:no': 'idcard', 'had:yes': 'no', 'reason:buy': 'buy', 'reason:money': 'bank', 'reason:live': 'plane', 'reason:job': 'job', 'reason:business': 'biz', 'moving:yes': 'plane', 'moving:later': 'c24', 'moving:no': 'suitcase', 'golfRole:reason': 'flag', 'golfRole:setting': 'golf', 'golfRole:occasional': 'sometimes', 'must:life': 'view', 'must:year': 'year', 'must:intl': 'globe', 'must:homes': 'home', 'must:schools': 'intl', 'must:beach': 'view', 'must:golf': 'golf', 'plan:family': 'fam', 'crime:unsure': 'unsure', 'checks:tenure': 'c3', 'purpose:remote': 'remote', 'what:moving': 'plane',
    'help:visa': 'passport', 'help:nie': 'idcard', 'help:tax': 'taxdoc', 'help:buying': 'buy', 'help:mortgages': 'mortgage', 'help:money': 'swap', 'help:health': 'health', 'help:insurance': 'shield', 'help:schools': 'study', 'help:rental': 'rent', 'help:pm': 'keys', 'live:employed': 'job', 'live:business': 'biz', 'live:remote': 'remote', 'live:retired': 'retire', 'when:exploring': 'explore', 'tenure:rent': 'rent', 'tenure:buy': 'buy' });
  GMAP.sometimes = 'golf';
  const gfx0 = gfx;
  gfx = (key, val) => {
    if (key === 'region') return GX.region(String(val));
    if (key === 'years') return GX.calY(val + (+val >= 5 ? '+ yrs' : val > 1 ? ' yrs' : ' yr'));
    if (key === 'air') return +val >= 999 ? GX.unsure : GX.clock(val + 'm');
    if (key === 'beds') return GX.bed(val);
    if (key === 'rentBand' || key === 'buyBand') return GX.stack(Math.min(5, (+String(val).replace(/\D/g, '') || 0) + 1));
    if (key === 'income' && /^i\d$/.test(val)) return GX.stack(+val[1]);
    if (key === 'budget' && /^(r|b)\d$/.test(val)) return GX.stack(Math.min(5, +val[1] + 1));
    return gfx0(key, val);
  };
  delete NOGFX.beds; delete NOGFX.air; delete NOGFX.buyBand; delete NOGFX.rentBand; delete NOGFX.golfRole;

  /* ---------- live "taking shape" panel and glance table for the earlier tools (21 Nov) ----------
     The same pattern as the newer tools: a brown panel beside every question that fills in as you answer,
     and a four-box table under the answers that says what the tool weighs. */
  const OR = '#E8701A', GR = '#2E7D4F', RD = '#B3261E', AM = '#B7791F', GY = '#9A8579', BL = '#2F5F8A';
  const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
  const LIVECFG = {
    beckham: { k: 'YOUR BECKHAM CHECK IS TAKING SHAPE', foot: 'Your result shows the tax you would pay under Beckham Law and under the standard rules, side by side.',
      glance: (s, D) => { const B = D.beckham || {}; return { t: 'Beckham Law in four numbers', sub: 'The rules every applicant meets. Your answers check them.', boxes: [
        [(B.rate || 24) + '% flat rate', s.income ? 'On your ' + eur(s.income) + ' salary, up to ' + eur(B.cap || 600000) : 'On Spanish work income up to ' + eur(B.cap || 600000), OR],
        [(B.years || 6) + ' tax years', 'The year you arrive and the next five', BL],
        [(B.windowMonths || 6) + ' months to apply', s.dateUnknown ? 'From your start date. You do not know it yet, so we confirm it with you' : 'From your start date, usually your Spanish Social Security registration', s.dateUnknown ? AM : s.date ? GR : GY],
        ['5 years away', s.taxres === 'no' ? 'You meet this: not tax resident in Spain in the last five years' : s.taxres === 'yes' ? 'This may rule you out. We check the dates' : 'Not tax resident in Spain in the last five years', s.taxres === 'no' ? GR : s.taxres === 'yes' ? RD : GY]] }; } },
    visa: { k: 'YOUR VISA ROUTE IS TAKING SHAPE', foot: 'Your result names your route, the income it asks for and the papers, in order.',
      glance: (s, D) => { const p = s.plan, on = k => p ? (k ? OR : GY) : BL, eu = s.from === 'eu';
        return { t: eu ? 'EU citizens register, no visa needed' : 'Four routes most people use', sub: eu ? 'You register as a resident within three months. Your family may need visas.' : 'Your answers pick the one that fits.', boxes: [
          ['Digital Nomad Visa', 'Remote work for clients or an employer abroad. ' + eurExact((D.dnv || {}).main || 3000.67) + ' a month', on(/remote/.test(p))],
          ['Non-Lucrative Visa', 'No work in Spain. ' + eur((D.nlv || {}).mainYear || 28800) + ' a year in income or savings', on(p === 'retired')],
          ['Work permit', 'A job offer from a Spanish employer, or a business plan', on(p === 'job_spain' || p === 'business')],
          ['Student or family', 'A recognised course (' + eur((D.student || {}).month || 600) + ' a month), or joining family', on(p === 'study' || p === 'family')]] }; } },
    cost: { k: 'YOUR COST COMPARISON IS TAKING SHAPE', foot: 'Your result compares a month now with a month in Spain, line by line.',
      glance: (s, D) => { const h = D.health || {}, sc = D.schools || {}, lv = (D.spainLiving || {}).band || {}; return { t: 'What usually changes when you move', sub: 'The four lines that move a budget most. Your answers price them.', boxes: [
        ['Your home', s.home ? 'Priced for the home you picked, from local asking prices' : 'Rent or buy, priced by area from local asking prices', s.home ? OR : GY],
        ['Health cover', 'Private cover in Spain from about ' + eur(h.spainAdult || 80) + ' a month per adult', GR],
        ['Daily living', 'About ' + eur(lv['2'] || 1000) + ' a month per adult, outside housing', s.style ? OR : GY],
        ['Schools', 'International schools from about ' + eur(sc.spainIntl || 900) + ' a month per child', /kids/.test(s.family || '') ? OR : GY]] }; } },
    mortgage: { k: 'YOUR MORTGAGE CHECK IS TAKING SHAPE', foot: 'Your result scores your readiness out of 100 and shows what a bank would lend.',
      glance: (s, D) => { const res = s.res === 'yes', L = D.ltv || {}, T = D.term || {}, I = D.dti || {}; return { t: 'How a Spanish bank sees you', sub: 'Four tests every lender runs. Your answers fill them in.', boxes: [
        ['Up to ' + ((res ? L.resMain : L.main) || [60, 70])[1] + '% of the price', res ? 'For residents buying a main home' : 'For buyers from abroad. Residents can reach ' + ((L.resMain || [70, 80])[1]) + '%', s.res ? OR : GY],
        [(I.max || 35) + '% of your income', 'The most banks let all your loan payments take each month', s.inc ? OR : GY],
        ['Repaid by ' + (T.ageEnd || 75), 'Terms up to ' + (T.other || 25) + ' years from abroad, ' + (T.resMain || 30) + ' for residents', s.age ? OR : GY],
        ['Cash for the rest', 'Your deposit plus about 10% in taxes and fees. Banks do not lend these', s.sav ? OR : GY]] }; } },
    buying: { k: 'YOUR BUYING COSTS ARE TAKING SHAPE', foot: 'Your result adds every tax and fee to the price, and when each is paid.',
      glance: (s, D) => { const n = s.kind === 'new', r = s.kind === 'resale'; return { t: 'What you pay on top of the price', sub: 'Set by law and by your region. Your answers price them.', boxes: [
        ['Transfer tax', 'On a resale home: about 4% to 10%, set by the region, more on dearer homes in some. Andalucía 7%', r ? OR : n ? GY : BL],
        ['VAT and stamp duty', 'On a new build: 10% VAT plus stamp duty, instead of transfer tax', n ? OR : r ? GY : BL],
        ['Notary and registry', 'Official fee scales, usually well under 1% of the price', BL],
        ['Your lawyer', 'About ' + (((D.lawyer || {}).pct) || 1) + '% plus VAT, working only for you', BL]] }; } },
    transfer: { k: 'YOUR TRANSFER PLAN IS TAKING SHAPE', foot: 'Your result shows what the transfer could cost each way, and when to fix your rate.',
      glance: (s, D) => { const b = (D.bank || {})[s.cur] || (D.bank || {}).USD || {}, sp = D.specialist || {}, f = D.forward || {}; return { t: 'Four ways to move your money', sub: 'The rate you get matters more than the fee. Your answers compare them.', boxes: [
        ['Your bank', (b.range || '3% to 5%') + ' hidden in the exchange rate, plus fees', s.how === 'bank' ? RD : GY],
        ['A specialist', (sp.range || '0.1% to 1%') + ', usually with no transfer fee', s.how === 'app' ? GR : BL],
        ['A forward contract', 'Fix today’s rate for up to ' + (f.months || 12) + ' months, with about a ' + (f.deposit || 10) + '% deposit', s.what === 'home' || s.what === 'both' ? OR : GY],
        ['A rate alert', 'We email you once when your target rate arrives', BL]] }; } },
    rental: { k: 'YOUR RENTAL COSTS ARE TAKING SHAPE', foot: 'Your result shows the monthly rent, what you pay to move in and your rights.',
      glance: (s, D) => { const L = D.long || {}, k = s.kind; return { t: 'Three ways to rent a home in Spain', sub: 'Each has its own contract and rights. Your answers pick yours.', boxes: [
        ['Long-term rental', 'Your main home. Up to ' + (L.years || 5) + ' years of security (' + (L.yearsCompany || 7) + ' with a company landlord) and a one-month deposit', k === 'long' ? OR : k ? GY : BL],
        ['Seasonal rental', 'One to twelve months, for a real temporary reason such as work or study', k === 'season' ? OR : k ? GY : BL],
        ['Holiday rental', 'By the night or week, up to ' + (((D.holiday || {}).maxNights) || 31) + ' nights. A tourist stay, not a tenancy', k === 'holiday' ? OR : k ? GY : BL]] }; } },
    nie: { k: 'YOUR NIE ROUTE IS TAKING SHAPE', foot: 'Your result shows where to apply, the forms and the papers, in order.',
      glance: s => ({ t: 'The NIE in four facts', sub: 'Your answers decide which route is yours.', boxes: [
        ['One number for life', 'Your foreigner’s identity number. If you had one before, you use it again', s.had === 'yes' ? GR : BL],
        ['Needed for nearly everything', 'Buying a home, a bank account, a car, a job and your taxes', s.reason ? OR : GY],
        ['From abroad or in Spain', 'At a Spanish consulate, or at a police office in Spain with an appointment', BL],
        ['A TIE card if you live here', 'Residents get a card that carries the same number', s.moving === 'yes' ? OR : GY]] }) },
    fms: { k: 'YOUR PLACES ARE TAKING SHAPE', foot: 'Your result shows three places to explore, the homes that suit you, and why.',
      glance: s => ({ t: 'What we weigh for every place', sub: 'Every place is scored on all four. Your answers set the weights.', boxes: [
        ['Your lifestyle', (s.life || []).length ? 'Coast, city, island or interior: you have chosen' : 'Coast, city, island or interior, and the setting', (s.life || []).length ? GR : GY],
        ['Everyday life', s.walk ? 'Walking, the airport and the community: set' : 'Walking, the airport and the community', s.walk ? GR : GY],
        ['Your days', (s.days || []).length ? 'Golf, the beach, schools and culture: set' : 'Golf, the beach, schools and culture', (s.days || []).length ? GR : GY],
        ['The home', s.tenure ? 'Budget, bedrooms and homestyles: set' : 'Budget, bedrooms and homestyles', s.tenure ? GR : GY]] }) }
  };

  /* building blocks the tools use to draw their questions.
     The markup is My Spain Plan's own (msp.css), so every tool looks exactly like the plan. */
  const UI = {
    head(n, title, sub) {
      const vis = def.steps.filter(x => !(x.skip && x.skip(s))), tot = vis.length;
      const pct = Math.round(n / tot * 100);
      return `<div class="prog"><div class="t"><span>${def.label}</span><span>Question ${n} of ${tot}</span></div><div class="bar"><i style="width:${pct}%"></i></div></div><h2>${title}</h2>${sub ? `<p class="help">${sub}</p>` : ''}`;
    },
    opt(key, val, label, sub, cls, pre) {
      const on = String(s[key]) === String(val);
      return `<button type="button" class="opt ${cls || ''}" data-k="${key}" data-v="${H.esc(val)}" aria-pressed="${on}">${pre || ''}<b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;
    },
    opts(key, list, short) {
      /* the lifestyle question shows the same four photos as My Spain Plan, wherever a tool asks it */
      if (key === 'life' && HASIMG) return `<div class="opts">${list.map(o => LIFEIMG[o[0]] ? UI.opt(key, o[0], o[1], o[2] || LIFESUB[o[0]], 'photo pic', `<i class="ph" style="background-image:url(${src(LIFEIMG[o[0]])})"></i>`) : UI.opt(key, o[0], o[1], o[2] || '', 'unsure')).join('')}</div>`;
      /* photos where the answer is a place or a setting, icons where an icon says it (21 Nov) */
      if (list.every(o => gphoto(key, o[0]))) return `<div class="opts g-pics">${list.map(o => UI.opt(key, o[0], o[1], o[2] || '', 'photo pic', `<i class="ph" style="background-image:url(${src(gphoto(key, o[0]))})"></i>`)).join('')}</div>`;
      const nG = list.filter(o => gfx(key, o[0])).length;
      if (nG >= Math.max(2, list.length - 1)) return `<div class="opts g-icons n${list.length}">${list.map(o => UI.opt(key, o[0], o[1], o[2] || '', 'g-ic' + (o[0] === 'unsure' ? ' unsure' : ''), `<em class="g">${gfx(key, o[0]) || GX.unsure}</em>`)).join('')}</div>`;
      return `<div class="opts ${short ? 'short' : ''}">${list.map(o => UI.opt(key, o[0], o[1], o[2] || '', o[0] === 'unsure' ? 'unsure' : '')).join('')}</div>`; },
    multi(key, list, pics) {
      const arr = s[key] || [];
      /* pics: photo tiles (My Spain Plan's lifestyle photos for 'life', or an image file as the fourth item) */
      const img = o => key === 'life' && LIFEIMG[o[0]] ? LIFEIMG[o[0]] : o[3] || gphoto(key, o[0]);
      if (!pics && list.every(o => gphoto(key, o[0]))) pics = true;
      if (!pics && list.filter(o => gfx(key, o[0])).length >= Math.max(2, list.length - 1)) return `<div class="opts g-icons n${list.length}">${list.map(o => `<button type="button" class="opt g-ic" data-m="${key}" data-v="${o[0]}" aria-pressed="${arr.includes(o[0])}"><em class="g">${gfx(key, o[0]) || GX.unsure}</em><b>${o[1]}</b>${o[2] ? `<span>${o[2]}</span>` : ''}</button>`).join('')}</div>`;
      return `<div class="opts${pics ? '' : ''}">${list.map(o => { const on = arr.includes(o[0]), im = pics && HASIMG && img(o); return `<button type="button" class="opt${im ? ' photo pic' : ''}" data-m="${key}" data-v="${o[0]}" aria-pressed="${on}">${im ? `<i class="ph" style="background-image:url(${src(im)})"></i>` : ''}<b>${o[1]}</b>${o[2] || (key === 'life' && LIFESUB[o[0]]) ? `<span>${o[2] || LIFESUB[o[0]]}</span>` : ''}</button>`; }).join('')}</div>`;
    },
    sub(title, html) { return `<div class="sub"><h3>${title}</h3>${html}</div>`; },
    count(key, max) { return `<div class="opts short">${Array.from({ length: max }, (_, i) => i + 1).map(n => UI.opt(key, n, n === max ? n + ' or more' : String(n))).join('')}</div>`; },
    /* cur: the currency symbol shown in the box and on the chips (euros unless a tool passes another) */
    money(key, label, placeholder, chips, cur) {
      const v = s[key], st = stepDef(), note = st && st.note ? () => st.note(s) : null, sym = cur == null ? '€' : cur;
      return `<div class="st-field money${sym.trim() ? '' : ' nocur'}"><label for="st-${def.id}-${key}">${label}</label>${sym.trim() ? `<span class="cur">${H.esc(sym.trim())}</span>` : ''}<input id="st-${def.id}-${key}" data-num="${key}" inputmode="numeric" autocomplete="off" value="${v != null && v !== '' ? Number(v).toLocaleString('en-GB') : ''}" placeholder="${placeholder}" style="${sym.trim().length > 1 ? 'padding-left:' + (16 + sym.trim().length * 13) + 'px' : ''}"></div>
        ${note ? `<p class="st-note-s" data-note="${key}">${note()}</p>` : ''}
        ${(chips || []).length ? `<div class="st-chips">${chips.map(c => `<button type="button" class="st-chip ${v === c ? 'on' : ''}" data-chip="${key}" data-val="${c}">${H.esc(sym) + Math.round(c).toLocaleString('en-GB')}</button>`).join('')}</div>` : ''}`;
    },
    flag(key, label) { return `<label class="check"><input type="checkbox" data-flag="${key}" ${s[key] ? 'checked' : ''}> ${label}</label>`; },
    date(key, unknownKey, label, unknownLabel) {
      return `<div class="st-field"><label for="st-${def.id}-${key}">${label}</label><input type="date" id="st-${def.id}-${key}" data-date="${key}" value="${H.esc(s[key] || '')}" ${s[unknownKey] ? 'disabled' : ''}></div>
        <label class="check"><input type="checkbox" data-flag="${unknownKey}" ${s[unknownKey] ? 'checked' : ''}> ${unknownLabel}</label>`;
    },
    from() { return HASIMG ? `<div class="opts g-pics">${H.FROM.map(o => UI.opt('from', o[0], o[1], o[2] || '', 'photo pic', `<i class="ph" style="background-image:url(${src(GPHOTO.from[o[0]])})"></i>`)).join('')}</div>` : UI.opts('from', H.FROM, true); }
  };
  const LOGO = HASIMG ? `<img class="mlogo" src="${src('SAN-logo-white.png')}" alt="Sandtons">` : '';
  const bg = (img, pos) => HASIMG && img ? `background-image:url(${src(img)});background-position:${pos || 'center'}` : '';
  const DOT = { ok: 'good', no: 'bad', q: 'warn' };
  let jasOpen = null;
  /* Ask Jasmine: the same row as My Spain Plan, under every question and the result */
  function jasmine(key, qs) {
    if (!qs || !qs.length) return '';
    return `<div class="jas"><span class="jas-l">Ask Jasmine</span>${qs.map((q, i) => `<button type="button" class="jas-q" data-jas="${key}:${i}">${H.esc(q)}</button>`).join('')}${jasOpen && jasOpen.startsWith(key + ':') ? `<div class="jas-panel" role="status"><b>Jasmine</b><span>Jasmine will answer questions like this very soon. For now, read the guide linked in your result or book a call with us.</span></div>` : ''}</div>`;
  }
  function nav(ok, key, qs) {
    return `${s.err ? `<div class="err" role="alert">${H.esc(s.err)}</div>` : ''}<div class="nav2"><button type="button" class="linkbtn" data-act="back">Back</button><button type="button" class="btn" data-act="next" ${ok ? '' : 'disabled'}>${RF && (() => { let i = s.step + 1; while (i < STEPS.length - 1 && skipped(i)) i++; return STEPS[i] === 'result'; })() ? 'Show My Result' : 'Next'}</button></div>${jasmine(key, qs)}`;
  }
  function screen() {
    const id = STEPS[s.step];
    if (id === 'start') return startScreen();
    if (id === 'email') return emailScreen();
    if (id === 'result') return resultScreen();
    const st = def.steps.find(x => x.id === id), n = def.steps.filter(x => !(x.skip && x.skip(s))).indexOf(st) + 1;
    const LV = def.live || LIVECFG[def.id], body = st.body(s, UI, H, D);
    return `<div class="screen q">${UI.head(n, typeof st.title === 'function' ? st.title(s) : st.title, typeof st.sub === 'function' ? st.sub(s) : (st.sub || ''))}${LV ? `<div class="g-q2"><div class="mn">${body}${glanceBox(LV)}</div>${livePanel(LV, st)}</div>` : body}${nav(st.ok(s), st.id, st.ask)}</div>`;
  }
  /* what the visitor chose on a step, read from the step's own tiles */
  function chosen(st) {
    try {
      const t = document.createElement('div'); t.innerHTML = st.body(s, UI, H, D);
      const out = [], vals = [];
      t.querySelectorAll('.opt[aria-pressed="true"]').forEach(b => { const x = b.querySelector('b'); if (x) out.push(x.textContent.trim()); vals.push([b.dataset.k || b.dataset.m, b.dataset.v]); });
      t.querySelectorAll('input[data-num]').forEach(i => { if (i.value) { const c = i.parentNode.querySelector('.cur'); out.push((c ? c.textContent.trim() : '') + i.value); } });
      t.querySelectorAll('input[data-flag]').forEach(i => { if (s[i.dataset.flag] && !out.length) out.push(i.parentNode.textContent.trim()); });
      t.querySelectorAll('input[data-date]').forEach(i => { if (i.value) out.push(new Date(i.value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })); });
      return { text: out, val: vals[0] };
    } catch (e) { return { text: [], val: null }; }
  }
  function glanceBox(LV) {
    if (!LV.glance) return '';
    const g = LV.glance(s, D);
    return `<div class="g-gl-h"><b>${g.t}</b><span>${g.sub}</span></div><div class="g-gl${g.boxes.length === 3 ? ' three' : ''}">${g.boxes.map(x => `<div style="--c:${x[2]}"><b>${x[0]}</b><span>${H.esc(x[1])}</span></div>`).join('')}</div>`;
  }
  function livePanel(LV, cur) {
    const vis = def.steps.filter(x => !(x.skip && x.skip(s)));
    const rows = vis.map((st, i) => { const done = st.ok(s) && (st !== cur || chosen(st).text.length), c = done ? chosen(st) : { text: [] };
      const ic = c.val ? gfx(c.val[0], c.val[1]) : null;
      return { i, done: done && c.text.length, title: LV.lab && LV.lab[st.id] || String(typeof st.title === 'function' ? st.title(s) : st.title).replace(/\?$/, ''), text: c.text.join(', '), ic, here: st === cur }; });
    const nd = rows.filter(r => r.done).length, pct = Math.round(nd / rows.length * 100), R = 40, C = 2 * Math.PI * R;
    const ring = `<svg viewBox="0 0 100 100" style="width:58px;height:58px;flex:0 0 58px"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#E8701A" stroke-width="11" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-family="Arial" font-weight="800" font-size="22" fill="#fff">${pct}%</text></svg>`;
    let badge = '<span class="pv-v">ANSWER TO SEE YOUR RESULT</span>';
    if (vis.every(x => x.ok(s))) { try { const a = analyse(); if (a && a.verdict && a.verdict.label) badge = `<span class="pv-v" style="background:${a.verdict.colour}">${H.esc(a.verdict.label)}</span>`; } catch (e) {} }
    return `<aside class="g-prev"><div class="pv-h"><span class="k">${LV.k}</span>${ring}</div>${badge}
      <div class="pv-g">${rows.map(r => `<div class="${r.done ? 'ok' : 'wt'}${r.here ? ' here' : ''}"><i>${r.done && r.ic ? r.ic : `<b class="n">${r.i + 1}</b>`}</i><span><b>${H.esc(r.title)}</b>${r.done ? `<em>${H.esc(r.text.length > 70 ? r.text.slice(0, 68) + '…' : r.text)}</em>` : r.here ? '<em>Your answer goes here</em>' : ''}</span></div>`).join('')}</div>
      <p class="pv-f">${LV.foot}</p></aside>`;
  }
  function startScreen() {
    const exs = EXS(); if (exIdx >= exs.length) exIdx = 0;
    const ex = exs[exIdx], a = analyse(exState(ex)), last = exs.length - 1;
    const dots = exs.map((e, k) => `<button type="button" data-ex="${k}" aria-label="Show ${H.esc(e.name)}" class="${k === exIdx ? 'on' : ''}"></button>`).join('');
    const rows = [['VERDICT', `<span class="st-badge" style="background:${a.verdict.colour}">${a.verdict.label}</span>`]].concat(a.sample.map(r => [r[0], r[2] === 'o' ? `<b class="o">${r[1]}</b>` : r[1]]));
    return `<div class="cover-wrap">
      <div class="screen hero" style="${bg(V(def.heroImg), def.heroPos)}">${LOGO}<div class="eyebrow">${def.label}</div><h1>${V(def.heroTitle)}</h1>
        ${def.heroBox ? def.heroBox(s, H) : `<ul>${V(def.ticks).map(t => `<li><span>${t[0]} <b>${t[1]}</b></span></li>`).join('')}</ul>`}
        ${s.carried ? '<p class="st-carried">We have filled in what you told us in My Spain Plan. Check each answer as you go.</p>' : ''}
        <div class="row"><button type="button" class="btn" data-act="next">${def.startCta || 'Start My Check'}</button><span class="free">No account needed. ${def.time || 'About 2 minutes.'}</span></div></div>
      <div class="pcard"><div class="pc-head" style="${HASIMG ? `background-image:url(${src(ex.img)})${ex.pos ? `;background-position:${ex.pos}` : ''}` : ''}"><span class="eyebrow">EXAMPLE RESULT</span><div><div class="pc-name">${H.esc(ex.name)}</div><div class="pc-line">${H.esc(ex.who)}</div></div></div>
        <table class="pc-rows">${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
        <div class="pc-nav"><div class="pc-dots">${dots}</div><button type="button" class="st-link" data-act="exfull">See this result in full</button><div class="pc-arrows"><button type="button" data-act="exprev" aria-label="Previous example" ${exIdx === 0 ? 'disabled' : ''}>&#8249;</button><button type="button" data-act="exnext" aria-label="Next example" class="dk" ${exIdx === last ? 'disabled' : ''}>&#8250;</button></div></div>
      </div></div>`;
  }
  function emailScreen() {
    const p = 'st-' + def.id;
    return `<div class="screen q"><div class="eyebrow">ALL DONE</div><h2>Where should we send your result?</h2><p class="help" style="margin:0">You will see it on the next screen, and a copy arrives in your inbox. You can reply to it with any questions.</p>
      <form class="form st-form" novalidate>
        <label class="field" for="${p}-first">First name<input id="${p}-first" data-f="first" autocomplete="given-name" maxlength="60" value="${H.esc(s.first)}"></label>
        <label class="field" for="${p}-email">Email<input id="${p}-email" data-f="email" type="email" autocomplete="email" maxlength="120" value="${H.esc(s.email)}"></label>
        <label class="check"><input type="checkbox" data-f="updates" ${s.updates ? 'checked' : ''}> I would also like Sandtons' Spain updates and practical guidance. Optional, and I can unsubscribe at any time.</label>
        <input type="text" data-f="hp" tabindex="-1" autocomplete="off" aria-hidden="true" class="st-hp">
        ${s.err ? `<div class="err" role="alert">${H.esc(s.err)}</div>` : ''}
        <div class="nav2"><button type="button" class="linkbtn" data-act="back">Back</button><button type="button" class="btn" data-act="send">Show My Result</button></div>
        <p class="small" style="margin:0">We use your email to send your result${s.updates ? ' and Spain updates' : ''}. See our <a href="${H.esc(CFG.privacy || '/privacy-policy/')}" target="_blank" rel="noopener">Privacy Policy</a>.</p>
      </form></div>`;
  }
  /* turn { cross: key } steps into full cards; at most two crossovers per result */
  function expand(steps) {
    const mk = market(); let n = 0;
    return steps.map(x => {
      /* the My Spain Plan step carries the plan's own cover, so every card in the row has a thumbnail */
      if (x.msp && !x.cover) return Object.assign({ guide: 'My Spain Plan', guideUrl: x.url, cover: CFG.planCover || 'MSP-guide-plan.jpg' }, x);
      if (!x.cross) return x;
      const v = SERVICES[x.cross]; if (!v || ++n > 2) return null;
      const built = v.tool && v.tool !== def.id && TOOLS[v.tool];
      const page = svcUrl(x.cross, mk);
      return { title: x.title || (built || !v.t2 ? v.title : v.t2), text: x.text || (built || !v.x2 ? v.text : v.x2), guide: v.g, guideUrl: v.gu, cover: v.cover, page: built ? page : '', pageName: v.n,
        tool: built ? v.tool : '', url: page, button: built ? (x.button || v.button) : 'Visit the ' + v.n + ' page', emailUrl: page + (built ? '#' + v.anchor : '') };
    }).filter(Boolean);
  }
  function lead(list) { return list.filter(x => x.primary).concat(list.filter(x => !x.primary)); }
  /* the shared My Hub block (30 Nov): one address, wording read from the one Hub switch */
  function hubBlock() {
    const live = !!window.SANDTONS_HUB_LIVE, url = window.SANDTONS_HUB_URL || 'https://sandtons.com/my-hub/';
    return `<div class="st-hubb"><div><span class="k">MY HUB</span><b>Your whole move in one place</b><p>${live ? 'Your plan, your next actions and your Sandtons contact, together in My Hub.' : 'My Hub is opening by invitation: your plan, your next actions and your Sandtons contact in one place.'}</p></div><a class="btn" href="${url}" target="_blank" rel="noopener">${live ? 'Go to My Hub' : 'Request Early Access to My Hub'}</a></div>`;
  }
  function resultScreen() {
    const a = analyse(), f = a.figures, k = a.keyDate, c = ctx();
    const exNote = s.example ? `<div class="notice st-exbar"><span>This is an example result for ${H.esc(s.exName)}. Nothing has been sent.</span><button type="button" class="btn" data-act="restart">Start My Own Check</button></div>` : '';
    const pk = 'st-' + def.id + '-k';
    const keepCard = RF && !s.example && !s.sent ? `<div class="st-keep"><div><span class="k">KEEP A COPY</span><b>Email me my results</b><p>A copy to keep and come back to, with every link. Reply to it with any questions.</p></div>
      <div class="st-form st-keepf"><label class="field" for="${pk}-first">First name<input id="${pk}-first" data-f="first" autocomplete="given-name" maxlength="60" value="${H.esc(s.first || '')}"></label>
        <label class="field" for="${pk}-email">Email<input id="${pk}-email" data-f="email" type="email" autocomplete="email" maxlength="120" value="${H.esc(s.email || '')}"></label>
        <input type="text" data-f="hp" tabindex="-1" autocomplete="off" aria-hidden="true" class="st-hp">
        <label class="check"><input type="checkbox" data-f="updates" ${s.updates ? 'checked' : ''}> Also send me Sandtons' Spain updates. Optional, unsubscribe any time.</label>
        ${s.err ? `<div class="err" role="alert">${H.esc(s.err)}</div>` : ''}
        <button type="button" class="btn" data-act="send">Email Me My Results</button>
        <p class="small" style="margin:0">We use your email to send this result${s.updates ? ' and Spain updates' : ''}. See our <a href="${H.esc(CFG.privacy || '/privacy-policy/')}" target="_blank" rel="noopener">Privacy Policy</a>.</p></div></div>` : RF && s.sent === 'sending' ? `<p class="notice" style="margin:0">Sending your copy…</p>` : '';
    const sentNote = s.sent === 'ok' ? `<p class="notice" style="margin:0">Your result is on its way to ${H.esc(s.email)}. Check your inbox in a minute.</p>` : s.sent === 'fail' ? `<p class="notice" style="margin:0">We could not send the email just now. Your result is below. Reply to hello@sandtons.com and we will send you a copy.</p>` : '';
    const call = a.steps.find(x => x.primary);
    /* the call leads when there is something specific to review; explorers see their next places and tools first (21 Nov) */
    const focus = a.callFocus !== false;
    const listSteps = (() => { let r = lead(expand(a.steps)).filter(x => !x.primary); if (call && !focus) { r = r.filter(x => x.msp).concat(r.filter(x => !x.msp)); r.splice(Math.min(2, r.length), 0, call); } return r; })();
    /* the strategy call always leads the next steps (Brian, 24 Oct) */
    const rest = lead(expand(a.steps));
    /* a step can carry its own guide (x.guide, x.guideUrl, x.cover), e.g. the Beckham guide on the Visa result */
    const cover = def.guideCover && HASIMG ? `<img class="cover" src="${src(def.guideCover)}" alt="">` : '';
    const stepLi = (x, i) => `<li><span class="n">${String(i + 1).padStart(2, '0')}</span><b>${H.esc(x.title)}</b><span class="small">${x.text}${x.page ? `<a class="st-page" href="${H.esc(x.page)}" target="_blank" rel="noopener">Visit the ${H.esc(x.pageName)} page</a>` : ''}</span>${x.guide && (x.cover ? HASIMG : cover) ? `<a class="guide ${x.msp ? 'msp-open' : ''}" href="${H.esc(x.guideUrl || x.url)}" ${x.msp ? '' : 'target="_blank" rel="noopener"'}>${x.cover ? `<img class="cover" src="${src(x.cover)}" alt="">` : cover}${x.msp ? '' : `<span>${H.esc(x.verb || 'Read')}: <b>${H.esc(x.guide)}</b></span>`}</a>` : ''}${x.tool ? `<button type="button" class="book" data-tool="${x.tool}" data-mode="popup">${H.esc(x.button)}</button>` : x.url ? `<a class="book ${x.msp ? 'msp-open' : ''}" href="${H.esc(x.url)}" ${x.msp ? '' : 'target="_blank" rel="noopener"'}>${H.esc(x.button)}</a>` : ''}</li>`;
    return `<div class="screen st-res">
      <div class="res-hero" style="${bg(V(def.heroImg), def.resultPos)}">${LOGO}<div class="eyebrow">${def.resultLabel}</div>
        <p class="st-badge" data-lo="badge" style="background:${a.verdict.colour}">${a.verdict.label}</p>
        <h1 data-lo="title">${a.verdict.title}${s.first ? ', ' + H.esc(s.first) : ''}.</h1>
        <p data-lo="sum">${H.esc(a.summary)}</p><p class="go">${def.goLine || 'Here is your result.'}</p><p class="fine">${def.heroFine || 'An indicative result based on your answers, not confirmed eligibility or professional advice.'}</p></div>
      ${exNote}${sentNote}
      <div class="res-body">
        ${a.topHtml || ''}
        <div class="answer ${k.state || ''}" data-lo="key"><div class="k">${k.label}</div><h3>${k.text}</h3>${k.sub ? `<div class="status"><span class="dot ${k.state ? 'bad' : 'good'}"></span><span>${k.sub}</span></div>` : ''}</div>
        ${keepCard}
        <div class="blocks">
          <div class="blk" data-lo="fig"><div class="k">${f.title}</div>
            <div class="st-cmp big ${f.cls || ''}">${f.rows.map(r => `<div class="${r.hi ? 'hi' : ''}"><span>${r.label}</span><b>${r.value}</b>${r.sub ? `<em>${r.sub}</em>` : ''}</div>`).join('')}</div>
            ${f.line ? `<p>${f.line}</p>` : ''}
            ${f.highlight ? `<div class="cost st-save ${f.neg ? 'neg' : ''}">${f.highlight}</div>` : ''}
            ${f.highlightSub ? `<p class="small" style="margin:0">${f.highlightSub}</p>` : ''}
            ${f.extra || ''}</div>
          <div class="blk" data-lo="why"><div class="k">WHY</div>${a.why.map(w => `<div class="status"><span class="dot ${DOT[w[0]]}"></span><span>${H.esc(w[1])}</span></div>`).join('')}</div>
          ${a.extraCards ? a.extraCards.map(x => `<div class="blk wide"><div class="k">${x.title}</div>${x.html}</div>`).join('') : ''}
          ${a.watchHtml === '' ? '' : a.watchHtml ? `<div class="blk wide" data-lo="watch"><div class="k">WHAT TO WATCH</div>${a.watchHtml}</div>` : ''}${a.watchHtml != null ? '' : `<div class="blk wide" data-lo="watch"><div class="k">WHAT TO WATCH</div><div class="st-watch">${a.watch.map(w => `<div><h3>${H.esc(w[0])}</h3><p>${H.esc(w[1])}</p></div>`).join('')}</div></div>`}
        </div>
        <div><h2 style="margin:0 0 6px;font-size:30px;color:var(--brown)">Your next steps.</h2><p class="small" style="margin:0 0 14px">Each step opens its guide, tool or page.</p>
          ${call && focus ? `<div class="st-callban"><div class="st-callph" style="${HASIMG ? `background-image:url(${src(CFG.callImg || 'SAN-call.jpg')})` : ''}"><span class="st-callcap"><b>${H.esc(CFG.callName || 'Brian Stevendale')}</b>${H.esc(CFG.callRole || 'Founder, Sandtons')}</span></div><div class="st-callt"><span class="n">01</span><h3>${H.esc(call.title)}</h3><p>${call.text}</p><a class="btn" href="${H.esc(call.url)}" target="_blank" rel="noopener">${H.esc(call.button)}</a></div></div>` : ''}
          <ol class="steps" ${call && focus ? 'start="2"' : ''}>${listSteps.map((x, i) => stepLi(x, call && focus ? i + 1 : i)).join('')}</ol></div>
        ${a.steps.some(x => x.guide === 'My Hub') ? '' : hubBlock()}
        ${jasmine('result', def.askResult)}
        ${call ? `<div class="cta"><div><h3>${focus ? H.esc(def.ctaTitle || 'Talk it through with us.') : 'Something specific to check?'}</h3><p>${focus ? 'Not sure where to start? A specialist goes through your result with you and sets out what to do next.' : 'When you have a place, a property or a question to settle, a specialist goes through it with you.'}</p></div><div class="row"><a class="btn" href="${H.esc(call.url)}" target="_blank" rel="noopener">${H.esc(call.button)}</a><a class="btn ghost-light" href="https://sandtons.com/media" target="_blank" rel="noopener">See all guides</a></div></div>` : ''}
        <p class="small" style="margin:0">${a.fine}</p>
        <div class="nav2"><button type="button" class="linkbtn" data-act="restart">Start again</button></div>
      </div></div>`;
  }

  /* render and events */
  function render() { root.innerHTML = `<div class="st-in">${screen()}</div>`; save(); }
  /* live sliders on a result: only the parts marked data-lo are redrawn, so the slider being dragged keeps its place */
  function live() {
    const t = document.createElement('div'); t.innerHTML = screen();
    root.querySelectorAll('[data-lo]').forEach(n => { const m = t.querySelector(`[data-lo="${n.dataset.lo}"]`); if (!m) return; if (m.innerHTML !== n.innerHTML) n.innerHTML = m.innerHTML; n.className = m.className; const st = m.getAttribute('style'); if (st !== n.getAttribute('style')) n.setAttribute('style', st || ''); });
    save();
  }
  /* questions that do not apply to this visitor are skipped, forwards and backwards */
  function skipped(i) { if (RF && STEPS[i] === 'email') return true; const st = def.steps.find(x => x.id === STEPS[i]); return !!(st && st.skip && st.skip(s)); }
  function go(d) {
    s.err = ''; jasOpen = null; let i = s.step + d;
    while (i > 0 && i < STEPS.length - 1 && skipped(i)) i += d;
    s.step = Math.max(0, Math.min(STEPS.length - 1, i)); render(); toTop();
  }
  function readNum(el) { const v = parseInt(el.value.replace(/[^0-9]/g, ''), 10); return isNaN(v) ? null : v; }
  function stepDef() { return def.steps.find(x => x.id === STEPS[s.step]); }
  root.addEventListener('click', e => {
    const o = e.target.closest('[data-k]');
    if (o && root.contains(o)) {
      const k = o.dataset.k, raw = o.dataset.v, v = /^\d+$/.test(raw) && k !== 'from' ? +raw : raw;
      s[k] = v; if (def.onPick) def.onPick(s, k, v); render(); return;
    }
    const m = e.target.closest('[data-m]');
    if (m) { const k = m.dataset.m, v = m.dataset.v, arr = s[k] || []; s[k] = arr.includes(v) ? arr.filter(x => x !== v) : arr.concat(v); if (def.onPick) def.onPick(s, k, s[k]); render(); return; }
    const ch = e.target.closest('[data-chip]');
    if (ch) { s[ch.dataset.chip] = +ch.dataset.val; render(); return; }
    const jq = e.target.closest('[data-jas]');
    if (jq && root.contains(jq)) { jasOpen = jasOpen === jq.dataset.jas ? null : jq.dataset.jas; render(); return; }
    const ed = e.target.closest('[data-ex]');
    if (ed && root.contains(ed)) { exIdx = +ed.dataset.ex; render(); return; }
    const b = e.target.closest('[data-act]');
    if (!b || !root.contains(b)) return;
    const act = b.dataset.act;
    if (def.onAct && def.onAct(act, s, root, b, CFG, render)) return;
    if (act === 'back') go(-1);
    if (act === 'send') { submitEmail(); return; }
    if (act === 'restart') { s = fresh(); carry(); render(); toTop(); }
    if (act === 'exnext' || act === 'exprev') { exIdx = Math.max(0, Math.min(EXS().length - 1, exIdx + (act === 'exnext' ? 1 : -1))); render(); }
    if (act === 'exfull') { T.showExample(exIdx); toTop(); }
    if (act === 'next') {
      const st = stepDef();
      if (st && st.check) { const msg = st.check(s); if (msg) { s.err = msg; return render(); } }
      go(1);
    }
  });
  root.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.live) { s[el.dataset.live] = parseFloat(el.value); live(); return; }
    if (el.dataset.qc && def.quick) { def.quick(s, el, root, H); save(); return; }
    if (el.dataset.num) {
      s[el.dataset.num] = readNum(el);
      el.value = s[el.dataset.num] != null ? s[el.dataset.num].toLocaleString('en-GB') : '';
      const st = stepDef(), btn = root.querySelector('[data-act="next"]'); if (btn && st) btn.disabled = !st.ok(s);
      root.querySelectorAll(`[data-chip="${el.dataset.num}"]`).forEach(c => c.classList.toggle('on', +c.dataset.val === s[el.dataset.num]));
      const note = root.querySelector(`[data-note="${el.dataset.num}"]`);
      if (note && st && st.note) note.innerHTML = st.note(s);
      save();
    }
  });
  root.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.qc && def.quick) { def.quick(s, el, root, H); save(); return; }
    if (el.dataset.date) { s[el.dataset.date] = el.value; render(); }
    if (el.dataset.flag) { s[el.dataset.flag] = el.checked; render(); }
    if (el.dataset.f === 'updates') s.updates = el.checked;
  });
  /* The email step never relies on a form submitting: some viewers and site setups block that. */
  function field(n) { const el = root.querySelector(`[data-f="${n}"]`); return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; }
  function submitEmail() {
    s.first = field('first'); s.email = field('email'); s.updates = field('updates');
    if (!s.first) { s.err = 'Please add your first name.'; return render(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.email)) { s.err = 'Please check your email address, for example name@example.com.'; return render(); }
    const hp = field('hp');
    s.sent = 'sending'; if (STEPS[s.step] === 'result') render(); else go(1);
    send(hp).then(ok => { s.sent = ok ? 'ok' : 'fail'; render(); });
  }
  root.addEventListener('submit', e => { e.preventDefault(); submitEmail(); });
  root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.st-form') && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); submitEmail(); } });

  /* sending: the same shape for every tool, so one email template serves them all */
  function payload(hp) {
    const a = analyse(), c = ctx(), f = a.figures;
    const params = {
      tool_name: def.name, result_label: def.resultLabel,
      verdict_label: a.verdict.label, verdict_colour: a.verdict.colour, verdict_title: a.verdict.title, summary: a.summary,
      fig_title: f.title, fig_rows: f.rows.map(r => ({ label: r.label, value: strip(r.value), sub: strip(r.sub || '') })),
      fig_line: strip(f.line || ''), fig_highlight: strip(f.highlight || ''), fig_sub: strip(f.highlightSub || ''),
      date_label: a.keyDate.label, date_text: strip(a.keyDate.text), date_sub: strip(a.keyDate.sub || ''),
      why: a.why.map(w => ({ mark: w[0] === 'ok' ? 'Yes' : w[0] === 'no' ? 'No' : 'Check', text: w[1] })),
      watch: a.watch.map(w => ({ title: w[0], text: w[1] })),
      steps: lead(expand(a.steps)).map((x, i) => ({ number: String(i + 1), title: x.title, text: strip(x.text), url: x.emailUrl || x.url || (x.tool ? c.planUrl.replace(/my-spain-plan\/?$/, 'tools/') : ''), button: x.button || '', guide: x.pageName ? x.guide || '' : '', guide_url: x.pageName && x.guide ? x.guideUrl || '' : '', page_url: x.page || '', page_name: x.pageName || '' })),
      extras: (a.emailExtras || []).map(x => ({ title: x.title, items: x.items.map(strip) })),
      call_url: c.callUrl, plan_url: c.planUrl, fine: strip(a.fine), market: c.market
    };
    return { tool: def.id, first: s.first, email: s.email, updates: !!s.updates, hp: hp || '', t: Date.now() - openedAt, fields: a.fields, params };
  }
  function strip(h) { const d = document.createElement('div'); d.innerHTML = String(h); return d.textContent.replace(/\s+/g, ' ').trim(); }
  function send(hp) {
    const body = payload(hp);
    if (CFG.mock) { window.__stLast = body; return new Promise(r => setTimeout(() => r(true), 300)); }
    return fetch((CFG.rest || '/wp-json/msp/v1/') + 'tool', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
      .then(r => r.json().catch(() => ({}))).then(d => !!(d && d.ok)).catch(() => false);
  }

  /* public */
  T.def = def; T.expand = expand; T.root = root; T.openPopup = openPopup; T.closePopup = closePopup;
  T.analyse = st => analyse(st); T.state = () => s; T.data = D; T.H = H; T.payload = payload;
  T.showExample = (i, days) => {
    const ex = typeof i === 'number' ? EXS()[i] : i;
    const x = exState(ex);
    if (typeof days === 'number' && def.exampleDays) def.exampleDays(x, days, H);
    s = Object.assign(x, { step: STEPS.indexOf('result'), example: true, exName: ex.name }); render();
  };
  T.restart = () => { s = fresh(); carry(); render(); };
  /* the Showroom (and a page) can move the tool to another entrance: the opening, photo, examples and pre-ticked answers follow */
  T.setEntry = (kind, key) => { ENTRY = { kind: kind || '', key: key || '' }; exIdx = 0; s = fresh(); carry(); render(); };
  T.entry = () => ENTRY;
  T.card = () => {
    const ex = EXS()[0], a = analyse(exState(ex));
    return `<article class="st-card-t"><div class="st-card-ph" style="${HASIMG ? `background-image:linear-gradient(90deg,rgba(68,17,6,.9),rgba(68,17,6,.35)),url(${src(V(def.heroImg))})` : ''}">
      <p class="st-k">${def.category}</p><h3>${def.name}</h3><p>${def.cardLine}</p></div>
      <div class="st-card-b"><p class="st-k">EXAMPLE: ${H.esc(ex.name.toUpperCase())}</p>
      <p class="st-card-fig"><b>${a.card.figure}</b> ${a.card.after || ''}</p><p class="st-sm">${a.card.sub}</p>
      <button type="button" class="st-btn" data-tool="${def.id}" data-mode="popup">${def.cardCta || 'Open The Check'}</button><p class="st-sm">${def.time || 'About 2 minutes.'}</p></div></article>`;
  };

  /* start */
  s = fresh();
  if (!load()) carry(); else if (s.step === 0) carry();
  if (s.example || (!RF && s.step >= STEPS.indexOf('result') && !s.email)) { s = fresh(); carry(); }
  render();
}

/* any button or link can open a tool: href ending #<anchor>, or data-tool="<id>" */
document.addEventListener('click', e => {
  const b = e.target.closest('a[href*="#"], [data-tool]');
  if (!b) return;
  let t = null;
  if (b.dataset.tool && b.dataset.mode) t = TOOLS[b.dataset.tool];
  else if (b.dataset.tool && !b.classList.contains('st-tool')) t = TOOLS[b.dataset.tool];
  else if (b.tagName === 'A') { const h = (b.getAttribute('href') || '').split('#')[1]; t = Object.values(TOOLS).find(x => x.def.anchor === h); }
  if (!t || (t.root.contains(b) && !b.dataset.mode)) return;
  e.preventDefault();
  if (document.getElementById(t.def.anchor) && document.body.contains(t.root) && !t.root.closest('.st-modal') && b.dataset.mode !== 'popup') t.root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else t.openPopup();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') Object.values(TOOLS).forEach(t => t.closePopup()); });

/* the Tools page: every finished tool fills its own card */
function fillCards() { document.querySelectorAll('[data-st-cards]').forEach(el => { el.innerHTML = Object.values(TOOLS).map(t => t.card()).join(''); }); }
window.SandtonsTools = {
  src,
  H, tools: TOOLS, services: SERVICES, svcUrl,
  define(def) { if (TOOLS[def.id]) return TOOLS[def.id]; const go = () => { TOOLS[def.id] = new Tool(def); fillCards(); try { window.dispatchEvent(new CustomEvent('sandtons:tool', { detail: def.id })); } catch (e) {} }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); },
  cards() { return Object.values(TOOLS).map(t => t.card()).join(''); }
};
})();
