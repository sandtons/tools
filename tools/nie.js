/* NIE Route Finder (S1.2): which document gives this visitor their NIE, and how Sandtons handles it.
   Seven routes: NIE certificate (non-resident), visa first, TIE after the visa, EU registration,
   work permit through an employer, business set-up, and an NIE they already have.
   Service-led: every result shows what Sandtons handles, doing it yourself against Sandtons, and what we need from you.
   Government fees are not shown; they are part of the fixed quote. D.from holds the Sandtons prices agreed 30 Nov 2026 (per person, IVA included).
   Everything runs in the browser. Nothing is asked about passports, dates of birth or documents. */
(function () {
'use strict';
if (!window.SandtonsTools) return;
const H = window.SandtonsTools.H;
const D = {
  version: '2026.2', asOf: 'November 2026', status: 'Pending approval by a named Spanish immigration specialist',
  /* Sandtons service prices per person, in euros. null shows "Fixed quote on your call". */
  from: { nie: 249, tie: 195, eu: 195, check: 149 },
  hub: window.SANDTONS_HUB_URL,
  pilot: ['Madrid', 'Barcelona', 'Valencia', 'Alicante', 'Málaga', 'Murcia'],
  consulate: { us: 'the Spanish consulate that covers your US state', uk: 'the Spanish consulate in London or Edinburgh', other: 'the Spanish consulate for the country where you live', eu: 'the Spanish consulate in your country' }
};
const isEU = s => s.from === 'eu';
const REASONS = [
  ['buy', 'Buying a home in Spain', 'Or selling one'],
  ['money', 'A bank account, a car, an inheritance or tax', 'Paperwork without moving'],
  ['live', 'Moving to live in Spain', 'Retiring, remote work or family life'],
  ['job', 'A job with a Spanish employer', 'An offer or a contract'],
  ['business', 'Setting up a business in Spain', 'A company or self-employment']
];
const VISA = [
  ['none', 'I still need to apply for my visa', 'Not started yet'],
  ['applying', 'My application is in', 'Waiting for a decision'],
  ['approved', 'My visa is approved', 'I have not arrived yet'],
  ['arrived', 'I am in Spain on my visa', 'Or my residence was approved in Spain']
];
const FAMILY = [['me', 'Just me'], ['partner', 'With my partner'], ['partner_kids', 'With my partner and children'], ['kids', 'With my children']];
const TIMING = [['m1', 'Within a month', 'A notary or bank date is close'], ['m3', 'In 1 to 3 months'], ['m6', 'In 3 to 6 months'], ['later', 'Later, or not sure yet']];
const hasKids = s => s.family === 'partner_kids' || s.family === 'kids';
const people = s => 1 + (s.family === 'partner' || s.family === 'partner_kids' ? 1 : 0) + (hasKids(s) ? (s.kids || 1) : 0);
const moves = s => s.reason === 'live' || s.reason === 'job' || s.moving === 'yes';
const nonEUmove = s => !isEU(s) && moves(s) && s.reason !== 'job' && s.reason !== 'business';

function route(s) {
  if (s.had === 'yes') return 'existing';
  if (s.had === 'unsure') return 'records';
  if (isEU(s)) return moves(s) ? 'euReg' : 'euNie';
  if (s.reason === 'job') return 'work';
  if (s.reason === 'business') return 'business';
  if (moves(s)) return (s.visa === 'approved' || s.visa === 'arrived') ? 'tie' : 'visaFirst';
  return 'nie';
}
const priceLine = (k, n) => {
  const p = D.from[k];
  return p ? { big: 'From €' + p.toLocaleString('en-GB') + (n > 1 ? ' a person' : ''), sub: 'IVA included. Fixed quote agreed on your call, before any work starts.' }
           : { big: 'Fixed quote on your call', sub: 'Agreed before any work starts, for ' + (n === 2 ? 'both of you' : n > 2 ? 'all ' + n + ' of you' : 'you') + '.' };
};
const vs = (diy, us) => `<div class="st-vs"><div><h4>DOING IT YOURSELF</h4><ul>${diy.map(x => `<li>${H.esc(x)}</li>`).join('')}</ul></div><div class="us"><h4>WITH SANDTONS</h4><ul>${us.map(x => `<li>${H.esc(x)}</li>`).join('')}</ul></div></div>`;
const list = a => `<ul class="st-list">${a.map(x => `<li>${H.esc(x)}</li>`).join('')}</ul>`;
/* ---------- visual layer (21 Nov): photo tiles, icon tiles, the visa track, the answer trail, the three channels ---------- */
const SRC = f => (window.SandtonsTools.src ? window.SandtonsTools.src(f) : 'img/' + f);
/* Image slots. Each value is a placeholder from the existing library; Brian's chosen photos replace them file for file. */
const IMG = {
  from: { us: 'NIE-Q1-us.jpg', uk: 'NIE-Q1-uk.jpg', eu: 'NIE-Q1-eu.jpg', other: 'NIE-Q1-other.jpg' },
  reason: { buy: 'BUY-01-hero.jpg', money: 'TRF-01-hero.jpg', live: 'MSP-L-coastal.jpg', job: 'NIE-Q3-job.jpg', business: ['NIE-Q3-business.jpg', '72% 30%'] },
  moving: { yes: 'MSP-H-beachside.jpg', later: 'MSP-L-interior.jpg', no: 'MSP-L-island.jpg' },
  where: { home: 'VRF-01-hero.jpg', spain: 'MSP-01-hero.jpg', elsewhere: 'MOR-01-hero.jpg' },
  hero: { nie: 'BUY-01-hero.jpg', euNie: 'BUY-01-hero.jpg', visaFirst: 'VRF-01-hero.jpg', tie: 'MSP-L-city.jpg', euReg: 'MSP-L-coastal.jpg', work: 'MSP-L-city.jpg', business: 'BLM-01-hero.jpg', existing: 'MOR-01-hero.jpg', records: 'MOR-01-hero.jpg' }
};
/* small flat illustrations, drawn in the brand colours: no image files needed */
const ART = {
  visa: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="#FBF1EA"/><rect x="34" y="10" width="44" height="60" fill="#441106"/><circle cx="56" cy="32" r="9" fill="none" stroke="#E8701A" stroke-width="2.5"/><path d="M47 32h18M56 23c-4 5-4 13 0 18M56 23c4 5 4 13 0 18" stroke="#E8701A" stroke-width="1.6" fill="none"/><rect x="44" y="50" width="24" height="3" fill="#E8701A"/><g transform="rotate(-14 86 52)"><rect x="70" y="40" width="34" height="22" fill="none" stroke="#2E7D4F" stroke-width="2.5"/><text x="87" y="55" font-size="9" font-family="Arial" font-weight="700" fill="#2E7D4F" text-anchor="middle">VISA</text></g></svg>',
  nie: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="#FBF1EA"/><rect x="30" y="8" width="56" height="66" fill="#fff" stroke="#D8C5B8"/><rect x="36" y="16" width="30" height="4" fill="#441106"/><rect x="36" y="26" width="44" height="2.5" fill="#D8C5B8"/><rect x="36" y="32" width="38" height="2.5" fill="#D8C5B8"/><rect x="36" y="42" width="44" height="12" fill="#FBEFE7" stroke="#E8701A"/><text x="58" y="51" font-size="7.5" font-family="Arial" font-weight="700" fill="#E8701A" text-anchor="middle">NIE X1234567L</text><circle cx="78" cy="64" r="9" fill="#E8701A"/><path d="M74 64l3 3 5-6" stroke="#fff" stroke-width="2" fill="none"/></svg>',
  tie: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="#FBF1EA"/><rect x="20" y="16" width="80" height="50" rx="5" fill="#fff" stroke="#441106" stroke-width="2"/><rect x="20" y="16" width="80" height="11" rx="5" fill="#441106"/><text x="60" y="24.5" font-size="7" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">TIE · RESIDENCE</text><rect x="27" y="33" width="20" height="25" fill="#F3DDCF"/><circle cx="37" cy="42" r="5" fill="#C85A0C"/><rect x="31" y="50" width="12" height="8" fill="#C85A0C"/><rect x="53" y="35" width="38" height="3" fill="#441106"/><rect x="53" y="43" width="30" height="2.5" fill="#D8C5B8"/><rect x="53" y="49" width="34" height="2.5" fill="#D8C5B8"/><rect x="78" y="54" width="14" height="9" rx="1.5" fill="#E8701A"/></svg>',
  green: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="#EEF6F0"/><rect x="30" y="8" width="56" height="66" fill="#fff" stroke="#9CC9A9"/><rect x="30" y="8" width="56" height="10" fill="#2E7D4F"/><text x="58" y="15.5" font-size="6.5" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">EU REGISTRATION</text><rect x="36" y="26" width="44" height="2.5" fill="#D8E9DC"/><rect x="36" y="32" width="36" height="2.5" fill="#D8E9DC"/><rect x="36" y="42" width="44" height="12" fill="#EEF6F0" stroke="#2E7D4F"/><text x="58" y="51" font-size="7.5" font-family="Arial" font-weight="700" fill="#2E7D4F" text-anchor="middle">NIE Y7654321B</text><circle cx="40" cy="64" r="6" fill="none" stroke="#2E7D4F" stroke-width="2"/></svg>',
  poa: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="#FBF1EA"/><rect x="30" y="8" width="56" height="66" fill="#fff" stroke="#D8C5B8"/><rect x="36" y="16" width="34" height="4" fill="#441106"/><rect x="36" y="26" width="44" height="2.5" fill="#D8C5B8"/><rect x="36" y="32" width="44" height="2.5" fill="#D8C5B8"/><rect x="36" y="38" width="30" height="2.5" fill="#D8C5B8"/><path d="M38 58c5-9 8 6 12-2s6 4 11-1" stroke="#441106" stroke-width="1.8" fill="none"/><circle cx="78" cy="58" r="9" fill="#E8701A"/><path d="M73 66l-3 9 8-4 8 4-3-9" fill="#C85A0C"/></svg>'
};
/* icon glyphs for the icon tiles */
const ICON = {
  yes: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#EEF6F0"/><path d="M15 24l6 6 12-13" stroke="#2E7D4F" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  no: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#FBEFE7"/><path d="M24 14v20M14 24h20" stroke="#E8701A" stroke-width="4" stroke-linecap="round"/></svg>',
  unsure: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#F3DDCF"/><path d="M18 19c0-4 3-6 6-6s6 2 6 6c0 5-6 5-6 10" stroke="#441106" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="24" cy="35" r="2.4" fill="#441106"/></svg>',
  me: '<svg viewBox="0 0 48 48"><circle cx="24" cy="16" r="7" fill="#E8701A"/><path d="M11 40c0-8 6-13 13-13s13 5 13 13" fill="#E8701A"/></svg>',
  partner: '<svg viewBox="0 0 48 48"><circle cx="17" cy="16" r="6" fill="#E8701A"/><path d="M6 40c0-7 5-12 11-12s11 5 11 12" fill="#E8701A"/><circle cx="31" cy="16" r="6" fill="#441106"/><path d="M20 40c0-7 5-12 11-12s11 5 11 12" fill="#441106"/></svg>',
  partner_kids: '<svg viewBox="0 0 48 48"><circle cx="13" cy="14" r="5.5" fill="#E8701A"/><path d="M3 38c0-7 4-11 10-11s10 4 10 11" fill="#E8701A"/><circle cx="35" cy="14" r="5.5" fill="#441106"/><path d="M25 38c0-7 4-11 10-11s10 4 10 11" fill="#441106"/><circle cx="24" cy="26" r="4" fill="#2E7D4F"/><path d="M17 44c0-5 3-8 7-8s7 3 7 8" fill="#2E7D4F"/></svg>',
  kids: '<svg viewBox="0 0 48 48"><circle cx="18" cy="15" r="6" fill="#E8701A"/><path d="M7 40c0-7 5-12 11-12s11 5 11 12" fill="#E8701A"/><circle cx="34" cy="24" r="4.5" fill="#2E7D4F"/><path d="M26 42c0-5 4-9 8-9s8 4 8 9" fill="#2E7D4F"/></svg>',
  m1: '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="30" fill="#fff" stroke="#B3261E" stroke-width="3"/><rect x="8" y="10" width="32" height="8" fill="#B3261E"/><text x="24" y="35" font-size="13" font-family="Arial" font-weight="700" fill="#B3261E" text-anchor="middle">!</text></svg>',
  m3: '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="30" fill="#fff" stroke="#E8701A" stroke-width="3"/><rect x="8" y="10" width="32" height="8" fill="#E8701A"/><text x="24" y="35" font-size="12" font-family="Arial" font-weight="700" fill="#E8701A" text-anchor="middle">1-3</text></svg>',
  m6: '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="30" fill="#fff" stroke="#441106" stroke-width="3"/><rect x="8" y="10" width="32" height="8" fill="#441106"/><text x="24" y="35" font-size="12" font-family="Arial" font-weight="700" fill="#441106" text-anchor="middle">3-6</text></svg>',
  later: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#fff" stroke="#2E7D4F" stroke-width="3"/><path d="M24 14v11l7 4" stroke="#2E7D4F" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
};
const NAME = {
  from: { us: 'US passport', uk: 'UK passport', eu: 'EU passport', other: 'Other passport' },
  had: { no: 'First NIE', yes: 'Has an NIE', unsure: 'May have an NIE' },
  reason: { buy: 'Buying', money: 'Banking or paperwork', live: 'Moving to Spain', job: 'Job offer', business: 'Business' },
  moving: { yes: 'Moving too', later: 'Moving later', no: 'Visiting only' },
  visa: { none: 'Visa not started', applying: 'Visa applied', approved: 'Visa approved', arrived: 'In Spain on a visa' },
  where: { home: 'At home', spain: 'In Spain', elsewhere: 'Elsewhere' }
};
/* the answers so far, as a row of pills above each question */
function trail(s, upto) {
  const keys = ['from', 'had', 'reason', 'moving', 'visa', 'where'], out = [];
  for (const k of keys) { if (k === upto) break; if (s[k] && NAME[k] && NAME[k][s[k]]) out.push(NAME[k][s[k]]); }
  return out.length ? `<div class="nie-trail"><span>Your route so far</span>${out.map(x => `<i>${H.esc(x)}</i>`).join('')}</div>` : '';
}
/* photo tiles, the My Spain Plan lifestyle style */
function pics(U, key, list, map) {
  return `<div class="opts nie-pics">${list.map(o => map[o[0]] ? U.opt(key, o[0], o[1], o[2] || '', 'photo pic', `<i class="ph" style="background-image:url(${SRC([].concat(map[o[0]])[0])});background-position:${[].concat(map[o[0]])[1] || 'center'}"></i>`) : U.opt(key, o[0], o[1], o[2] || '', 'unsure')).join('')}</div>`;
}
/* icon tiles */
function icons(U, key, list) {
  return `<div class="opts nie-icons">${list.map(o => U.opt(key, o[0], o[1], o[2] || '', 'nie-ic', ICON[o[0]] ? `<em class="g">${ICON[o[0]]}</em>` : '')).join('')}</div>`;
}
/* the visa channel: four stops on one track */
function track(U, s) {
  return `<div class="nie-track">${VISA.map((o, i) => U.opt('visa', o[0], o[1], o[2], 'stop', `<em class="n">${i + 1}</em>`)).join('')}</div>`;
}
/* the three channels at the top of the result: Visa, NIE, Residence */
const ST = { now: ['NOW', 'now'], next: ['NEXT', 'next'], later: ['LATER', 'next'], done: ['DONE', 'done'], have: ['YOU HAVE IT', 'done'], with: ['COMES WITH IT', 'next'], arrive: ['ON ARRIVAL', 'next'], check: ['CHECK FIRST', 'now'], na: ['NOT NEEDED', 'na'], emp: ['EMPLOYER FIRST', 'next'] };
function channels(list) {
  return `<div class="nie-ch">${list.map(c => `<div class="c ${ST[c.st][1]}"><div class="art">${ART[c.art]}</div><div class="t"><span class="k">${c.lane}</span><span class="chip">${ST[c.st][0]}</span></div><b>${H.esc(c.name)}</b><p>${H.esc(c.line)}</p>${c.us ? '<span class="us">Sandtons handles it</span>' : ''}</div>`).join('<span class="arr" aria-hidden="true">›</span>')}</div>`;
}
function stats(list) {
  return `<div class="nie-stats">${list.map(x => `<div><span>${x[0]}</span><b>${H.esc(x[1])}</b><em>${H.esc(x[2] || '')}</em></div>`).join('')}</div>`;
}
const NIE_CSS = `
.st-tool[data-tool="nie"] .nie-trail{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
.st-tool[data-tool="nie"] .nie-trail span{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--orange);margin-right:4px;text-transform:uppercase}
.st-tool[data-tool="nie"] .nie-trail i{font-style:normal;background:var(--brown);color:#fff;font-size:12px;font-weight:700;padding:5px 10px}
.st-tool[data-tool="nie"] .nie-pics .opt.pic{min-height:170px}
.st-tool[data-tool="nie"] .nie-pics .opt.pic::before{background:linear-gradient(180deg,rgba(68,17,6,0) 20%,rgba(68,17,6,.55) 50%,rgba(68,17,6,.95) 100%)}
.st-tool[data-tool="nie"] .nie-pics .opt.pic b,.st-tool[data-tool="nie"] .nie-pics .opt.pic span{text-shadow:0 1px 6px rgba(0,0,0,.55)}
.st-tool[data-tool="nie"] .nie-pics:has(.pic:nth-child(5)){grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.st-tool[data-tool="nie"] .nie-track .opt.stop::after,.st-tool[data-tool="nie"] .nie-track .opt.stop::before{display:none}
@media (min-width:900px){.st-tool[data-tool="nie"] .nie-pics:has(.pic:nth-child(3)):not(:has(.pic:nth-child(4))){grid-template-columns:repeat(3,minmax(0,1fr))}}
.st-tool[data-tool="nie"] .nie-icons{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
.st-tool[data-tool="nie"] .opt.nie-ic{align-items:center;text-align:center;padding:20px 14px 16px;gap:6px;transition:transform .15s,box-shadow .15s}
.st-tool[data-tool="nie"] .opt.nie-ic .g{display:block;width:56px;height:56px;margin-bottom:4px}
.st-tool[data-tool="nie"] .opt.nie-ic .g svg{width:100%;height:100%}
.st-tool[data-tool="nie"] .opt.nie-ic:hover,.st-tool[data-tool="nie"] .opt.pic:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(68,17,6,.12)}
.st-tool[data-tool="nie"] .opt.nie-ic[aria-pressed="true"]{border:2px solid var(--orange);padding:19px 13px 15px;background:#FFF7F0}
.st-tool[data-tool="nie"] .nie-track{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;position:relative;margin:8px 0 6px}
.st-tool[data-tool="nie"] .nie-track::before{content:"";position:absolute;left:12%;right:12%;top:34px;height:4px;background:linear-gradient(90deg,var(--orange),#2E7D4F)}
.st-tool[data-tool="nie"] .nie-track .opt.stop{background:transparent;border:0;align-items:center;text-align:center;padding:12px 8px;position:relative;min-height:0}
.st-tool[data-tool="nie"] .nie-track .stop .n{width:46px;height:46px;border-radius:50%;background:#fff;border:3px solid var(--orange);color:var(--orange);font-style:normal;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;margin-bottom:8px;position:relative;z-index:1}
.st-tool[data-tool="nie"] .nie-track .stop[aria-pressed="true"] .n{background:var(--orange);color:#fff;box-shadow:0 0 0 6px rgba(232,112,26,.2)}
.st-tool[data-tool="nie"] .nie-track .stop[aria-pressed="true"] b{color:var(--orange)}
.st-tool[data-tool="nie"] .nie-track .stop b{font-size:15px}
@media (max-width:600px){.st-tool[data-tool="nie"] .nie-track{grid-template-columns:minmax(0,1fr)}.st-tool[data-tool="nie"] .nie-track::before{left:31px;right:auto;top:30px;bottom:30px;width:4px;height:auto;background:linear-gradient(180deg,var(--orange),#2E7D4F)}.st-tool[data-tool="nie"] .nie-track .opt.stop{display:grid;grid-template-columns:52px 1fr;text-align:left;align-items:center;column-gap:12px}.st-tool[data-tool="nie"] .nie-track .stop .n{grid-row:span 2;margin:0}}
.st-tool[data-tool="nie"] .nie-top{margin:0 0 18px}
.st-tool[data-tool="nie"] .nie-top h2{margin:0 0 4px;font-size:26px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="nie"] .nie-top .lead{margin:0 0 14px;font-size:14px;color:var(--grey)}
.st-tool[data-tool="nie"] .nie-ch{display:grid;grid-template-columns:minmax(0,1fr) 22px minmax(0,1fr) 22px minmax(0,1fr);align-items:stretch}
.st-tool[data-tool="nie"] .nie-ch .arr{display:flex;align-items:center;justify-content:center;font-size:30px;color:var(--orange);font-weight:800}
.st-tool[data-tool="nie"] .nie-ch .c{background:#fff;border:1px solid var(--rule);border-top:5px solid #C9B8AC;display:flex;flex-direction:column;min-width:0}
.st-tool[data-tool="nie"] .nie-ch .c.now{border-top-color:var(--orange);box-shadow:0 10px 24px rgba(232,112,26,.16)}
.st-tool[data-tool="nie"] .nie-ch .c.next{border-top-color:var(--brown)}
.st-tool[data-tool="nie"] .nie-ch .c.done{border-top-color:#2E7D4F}
.st-tool[data-tool="nie"] .nie-ch .c.na{opacity:.55}
.st-tool[data-tool="nie"] .nie-ch .art{background:#FBF1EA;display:flex;justify-content:center;align-items:center;height:150px;overflow:hidden}.st-tool[data-tool="nie"] .nie-ch .art svg{display:block;height:100%;width:auto}
.st-tool[data-tool="nie"] .nie-ch .t{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px 0}
.st-tool[data-tool="nie"] .nie-ch .k{font-size:10.5px;letter-spacing:.14em;font-weight:700;color:var(--grey)}
.st-tool[data-tool="nie"] .nie-ch .chip{font-size:10px;font-weight:800;letter-spacing:.08em;padding:4px 8px;background:#EDE5DF;color:var(--brown);white-space:nowrap}
.st-tool[data-tool="nie"] .nie-ch .now .chip{background:var(--orange);color:#fff}
.st-tool[data-tool="nie"] .nie-ch .done .chip{background:#2E7D4F;color:#fff}
.st-tool[data-tool="nie"] .nie-ch .next .chip{background:var(--brown);color:#fff}
.st-tool[data-tool="nie"] .nie-ch b{display:block;padding:8px 14px 0;font-size:18px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="nie"] .nie-ch p{margin:4px 14px 12px;font-size:13px;color:var(--ink);line-height:1.45}
.st-tool[data-tool="nie"] .nie-ch .us{margin:auto 14px 14px;align-self:flex-start;font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--orange);border:1.5px solid var(--orange);padding:4px 8px}
@media (max-width:760px){.st-tool[data-tool="nie"] .nie-ch{grid-template-columns:minmax(0,1fr)}.st-tool[data-tool="nie"] .nie-ch .arr{transform:rotate(90deg);height:26px}.st-tool[data-tool="nie"] .nie-ch .c{display:grid;grid-template-columns:110px minmax(0,1fr);grid-template-areas:"a t" "a b" "a p" "a u"}.st-tool[data-tool="nie"] .nie-ch .art{grid-area:a}.st-tool[data-tool="nie"] .nie-ch .art{height:auto;min-height:100%}.st-tool[data-tool="nie"] .nie-ch .art svg{width:100%;height:auto}.st-tool[data-tool="nie"] .nie-ch .t{grid-area:t}.st-tool[data-tool="nie"] .nie-ch b{grid-area:b}.st-tool[data-tool="nie"] .nie-ch p{grid-area:p}.st-tool[data-tool="nie"] .nie-ch .us{grid-area:u;margin:0 14px 12px}}
.st-tool[data-tool="nie"] .nie-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px}
.st-tool[data-tool="nie"] .nie-stats div{background:var(--brown);color:#fff;padding:14px 16px}
.st-tool[data-tool="nie"] .nie-stats div:last-child{background:var(--orange)}
.st-tool[data-tool="nie"] .nie-stats span{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;opacity:.85}
.st-tool[data-tool="nie"] .nie-stats b{display:block;font-size:20px;margin:4px 0 2px;font-family:var(--display)}
.st-tool[data-tool="nie"] .nie-stats em{font-style:normal;font-size:12px;opacity:.9;line-height:1.35;display:block}
@media (max-width:760px){.st-tool[data-tool="nie"] .nie-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
.st-tool[data-tool="nie"] .nie-handle{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin:10px 0 12px;padding:0;list-style:none}
.st-tool[data-tool="nie"] .nie-handle li{display:flex;gap:10px;align-items:flex-start;background:#FFF7F0;border-left:4px solid var(--orange);padding:10px 12px;font-size:13.5px;color:var(--ink)}
.st-tool[data-tool="nie"] .nie-handle li::before{content:"\\2713";flex:0 0 20px;height:20px;border-radius:50%;background:var(--orange);color:#fff;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center}
`;
(function () { try { if (!document.getElementById('nie-css')) { const st = document.createElement('style'); st.id = 'nie-css'; st.textContent = NIE_CSS; document.head.appendChild(st); } } catch (e) {} })();
/* ---------- lower result sections, drawn not listed (21 Nov) ---------- */
const NEEDICON = t => /passport/i.test(t) ? ['passport', '<svg viewBox="0 0 40 40"><rect x="9" y="5" width="22" height="30" rx="2" fill="#441106"/><circle cx="20" cy="17" r="5" fill="none" stroke="#E8701A" stroke-width="2"/><rect x="14" y="27" width="12" height="2" fill="#E8701A"/></svg>']
  : /sign|Power of Attorney/i.test(t) ? ['sign', '<svg viewBox="0 0 40 40"><rect x="8" y="5" width="24" height="30" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M12 27c3-5 5 3 8-1s4 2 7-1" stroke="#E8701A" stroke-width="2.2" fill="none"/><rect x="12" y="11" width="14" height="2" fill="#D8C5B8"/><rect x="12" y="16" width="16" height="2" fill="#D8C5B8"/></svg>']
  : /address|padr/i.test(t) ? ['home', '<svg viewBox="0 0 40 40"><path d="M6 20L20 8l14 12" stroke="#441106" stroke-width="2.6" fill="none"/><rect x="11" y="19" width="18" height="15" fill="#E8701A"/><rect x="17" y="25" width="6" height="9" fill="#fff"/></svg>']
  : /job|contract|offer|employ/i.test(t) && !/reservation/i.test(t) ? ['work', '<svg viewBox="0 0 40 40"><rect x="6" y="13" width="28" height="20" rx="2" fill="#441106"/><rect x="15" y="8" width="10" height="6" fill="none" stroke="#441106" stroke-width="2.4"/><rect x="6" y="20" width="28" height="3" fill="#E8701A"/></svg>']
  : /health|statements|proof|means/i.test(t) ? ['money', '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#EEF6F0" stroke="#2E7D4F" stroke-width="2.4"/><text x="20" y="26" font-size="16" font-family="Arial" font-weight="700" fill="#2E7D4F" text-anchor="middle">€</text></svg>']
  : ['doc', '<svg viewBox="0 0 40 40"><path d="M10 5h14l7 7v23H10z" fill="#fff" stroke="#441106" stroke-width="2"/><path d="M24 5v7h7" fill="#F3DDCF" stroke="#441106" stroke-width="2"/><rect x="14" y="18" width="13" height="2" fill="#E8701A"/><rect x="14" y="23" width="13" height="2" fill="#D8C5B8"/><rect x="14" y="28" width="9" height="2" fill="#D8C5B8"/></svg>'];
function vs2(diy, us, part) {
  return `<div class="nie-vs">
    <div class="side diy"><div class="hd"><span class="ico">${ICON.unsure}</span><div><span class="k">DOING IT YOURSELF</span><b>${diy.length} jobs for you</b></div></div>
      <ul>${diy.map(x => `<li><i>✕</i><span>${H.esc(x)}</span></li>`).join('')}</ul></div>
    <div class="vs-mid" aria-hidden="true">VS</div>
    <div class="side us"><div class="hd"><span class="ico">${ICON.yes}</span><div><span class="k">WITH SANDTONS</span><b>${H.esc(part)}</b></div></div>
      <ul>${us.map(x => `<li><i>✓</i><span>${H.esc(x)}</span></li>`).join('')}</ul></div></div>`;
}
function need2(need) {
  return `<div class="nie-need">${need.map(x => { const ic = NEEDICON(x); return `<div><span class="ic">${ic[1]}</span><p>${H.esc(x)}</p></div>`; }).join('')}</div>`;
}
function tl2(tl) {
  return `<ol class="nie-tl" style="--n:${tl.length}">${tl.map((x, i) => `<li><span class="dot">${i + 1}</span><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></li>`).join('')}</ol>`;
}
function docs2(r) {
  const on = { nie: ['nie', 'euNie', 'business', 'existing', 'records'].includes(r), tie: ['tie', 'visaFirst', 'work'].includes(r), green: r === 'euReg' };
  const d = [['nie', 'nie', 'NIE certificate', 'A number', 'For buying, banking and tax. No residence.'], ['tie', 'tie', 'TIE card', 'Non-EU residents', 'Your residence card, with your NIE.'], ['green', 'green', 'Green certificate', 'EU residents', 'Your EU registration, with your NIE.']];
  return `<div class="nie-docs">${d.map(x => `<div class="${on[x[0]] ? 'on' : ''}"><div class="art">${ART[x[1]]}</div>${on[x[0]] ? '<span class="yours">YOUR ROUTE</span>' : ''}<span class="k">${x[2]}</span><b>${x[3]}</b><p>${x[4]}</p></div>`).join('')}</div>`;
}
function watch2(w) {
  return `<div class="nie-watch">${w.map(x => `<div><span class="ic">!</span><div><b>${H.esc(x[0])}</b><p>${H.esc(x[1])}</p></div></div>`).join('')}</div>`;
}
const NIE_CSS2 = `
.st-tool[data-tool="nie"] .nie-vs{display:grid;grid-template-columns:minmax(0,1fr) 44px minmax(0,1fr);align-items:stretch}
.st-tool[data-tool="nie"] .nie-vs .vs-mid{display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px;color:#fff}
.st-tool[data-tool="nie"] .nie-vs .vs-mid::before{content:"VS";width:40px;height:40px;border-radius:50%;background:var(--brown);display:flex;align-items:center;justify-content:center}
.st-tool[data-tool="nie"] .nie-vs .vs-mid{font-size:0}
.st-tool[data-tool="nie"] .nie-vs .vs-mid::before{font-size:13px}
.st-tool[data-tool="nie"] .nie-vs .side{border:1px solid var(--rule);background:#F7F4F2;display:flex;flex-direction:column}
.st-tool[data-tool="nie"] .nie-vs .side.us{background:#fff;border:2px solid var(--orange);box-shadow:0 12px 28px rgba(232,112,26,.16)}
.st-tool[data-tool="nie"] .nie-vs .hd{display:flex;gap:12px;align-items:center;padding:14px 16px;background:#E9E2DD}
.st-tool[data-tool="nie"] .nie-vs .us .hd{background:var(--orange);color:#fff}
.st-tool[data-tool="nie"] .nie-vs .hd .ico{flex:0 0 40px;height:40px;display:block}
.st-tool[data-tool="nie"] .nie-vs .hd .ico svg{width:100%;height:100%}
.st-tool[data-tool="nie"] .nie-vs .hd .k{display:block;font-size:10.5px;letter-spacing:.14em;font-weight:700;color:#7a5a4e}
.st-tool[data-tool="nie"] .nie-vs .us .hd .k{color:#fff;opacity:.9}
.st-tool[data-tool="nie"] .nie-vs .hd b{display:block;font-size:19px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="nie"] .nie-vs .us .hd b{color:#fff}
.st-tool[data-tool="nie"] .nie-vs ul{list-style:none;margin:0;padding:6px 16px 14px}
.st-tool[data-tool="nie"] .nie-vs li{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--rule);font-size:13.5px;color:var(--ink)}
.st-tool[data-tool="nie"] .nie-vs li:first-child{border-top:0}
.st-tool[data-tool="nie"] .nie-vs li i{flex:0 0 22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:12px;background:#D9CFC8;color:#7a5a4e}
.st-tool[data-tool="nie"] .nie-vs .us li i{background:#2E7D4F;color:#fff}
.st-tool[data-tool="nie"] .nie-vs .diy li span{color:#6b5a52}
.st-tool[data-tool="nie"] .nie-vs .us li span{font-weight:700;color:var(--brown)}
@media (max-width:700px){.st-tool[data-tool="nie"] .nie-vs{grid-template-columns:minmax(0,1fr)}.st-tool[data-tool="nie"] .nie-vs .vs-mid{height:44px}}
.st-tool[data-tool="nie"] .nie-need{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.st-tool[data-tool="nie"] .nie-need>div{display:flex;gap:12px;align-items:center;background:var(--cream);border-top:4px solid var(--orange);padding:14px}
.st-tool[data-tool="nie"] .nie-need .ic{flex:0 0 48px;height:48px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center}
.st-tool[data-tool="nie"] .nie-need .ic svg{width:34px;height:34px}
.st-tool[data-tool="nie"] .nie-need p{margin:0;font-size:13.5px;color:var(--ink);font-weight:700;line-height:1.4}
.st-tool[data-tool="nie"] .nie-tl{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);position:relative}
.st-tool[data-tool="nie"] .nie-tl::before{content:"";position:absolute;top:21px;left:calc(100% / var(--n,3) / 2);right:calc(100% / var(--n,3) / 2);height:4px;background:linear-gradient(90deg,var(--orange),#2E7D4F)}
.st-tool[data-tool="nie"] .nie-tl li{text-align:center;padding:0 10px;position:relative}
.st-tool[data-tool="nie"] .nie-tl .dot{width:46px;height:46px;border-radius:50%;background:var(--orange);color:#fff;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;margin:0 auto 10px;border:4px solid #fff;box-shadow:0 0 0 2px var(--orange);position:relative;z-index:1}
.st-tool[data-tool="nie"] .nie-tl li:last-child .dot{background:#2E7D4F;box-shadow:0 0 0 2px #2E7D4F}
.st-tool[data-tool="nie"] .nie-tl b{display:block;font-size:15px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="nie"] .nie-tl p{margin:4px 0 0;font-size:13px;color:var(--ink)}
@media (max-width:700px){.st-tool[data-tool="nie"] .nie-tl{grid-auto-flow:row}.st-tool[data-tool="nie"] .nie-tl::before{top:20px;bottom:20px;left:21px;right:auto;width:4px;height:auto;background:linear-gradient(180deg,var(--orange),#2E7D4F)}.st-tool[data-tool="nie"] .nie-tl li{text-align:left;display:grid;grid-template-columns:46px 1fr;column-gap:14px;padding:0 0 16px}.st-tool[data-tool="nie"] .nie-tl .dot{grid-row:span 2;margin:0}}
.st-tool[data-tool="nie"] .nie-docs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.st-tool[data-tool="nie"] .nie-docs>div{border:1px solid var(--rule);background:#fff;position:relative;opacity:.6}
.st-tool[data-tool="nie"] .nie-docs>div.on{opacity:1;border:2px solid var(--orange);box-shadow:0 10px 24px rgba(232,112,26,.16)}
.st-tool[data-tool="nie"] .nie-docs .art{height:110px;background:#FBF1EA;display:flex;justify-content:center}
.st-tool[data-tool="nie"] .nie-docs .art svg{height:100%;width:auto}
.st-tool[data-tool="nie"] .nie-docs .yours{position:absolute;top:8px;left:8px;background:var(--orange);color:#fff;font-size:10px;font-weight:800;letter-spacing:.08em;padding:4px 8px}
.st-tool[data-tool="nie"] .nie-docs .k{display:block;padding:10px 14px 0;font-size:12px;color:var(--grey)}
.st-tool[data-tool="nie"] .nie-docs b{display:block;padding:0 14px;font-size:20px;color:var(--brown);font-family:var(--display)}
.st-tool[data-tool="nie"] .nie-docs p{margin:2px 14px 12px;font-size:12.5px;color:var(--ink)}
@media (max-width:700px){.st-tool[data-tool="nie"] .nie-docs{grid-template-columns:minmax(0,1fr)}.st-tool[data-tool="nie"] .nie-docs>div{display:grid;grid-template-columns:100px 1fr}.st-tool[data-tool="nie"] .nie-docs .art{grid-row:span 4;height:auto}.st-tool[data-tool="nie"] .nie-docs .art svg{width:100%;height:auto}}
.st-tool[data-tool="nie"] .nie-watch{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.st-tool[data-tool="nie"] .nie-watch>div{display:flex;gap:12px;align-items:flex-start;background:#FFF8EC;border:1px solid #F2D9A6;border-left:5px solid #B7791F;padding:14px}
.st-tool[data-tool="nie"] .nie-watch .ic{flex:0 0 32px;height:32px;border-radius:50%;background:#B7791F;color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center}
.st-tool[data-tool="nie"] .nie-watch b{display:block;font-size:15px;color:var(--brown)}
.st-tool[data-tool="nie"] .nie-watch p{margin:3px 0 0;font-size:13px;color:var(--ink)}
`;
(function () { try { if (!document.getElementById('nie-css2')) { const st = document.createElement('style'); st.id = 'nie-css2'; st.textContent = NIE_CSS2; document.head.appendChild(st); } } catch (e) {} })();

function analyse(s, c) {
  const r = route(s), n = people(s), mk = s.from || 'other', why = [], watch = [], need = [], tl = [];
  let handle = [], diy = [], usv = [];
  const inSpain = s.where === 'spain';
  const abroad = !inSpain;
  const fromName = { us: 'the US', uk: 'the UK', eu: 'the EU', other: 'outside the EU' }[s.from] || '';
  const urgent = s.timing === 'm1';
  const buyer = s.reason === 'buy';
  const cons = D.consulate[mk] || D.consulate.other;
  const apps = n > 1 ? n + ' applications' : 'One application';
  const appsSub = n > 1 ? 'Each person needs their own NIE, children included. We prepare them together.' : 'Just you';
  let title, label, colour, doc, yourPart, priceKey = 'nie', key;

  /* the NIE certificate, handled for someone abroad or in Spain */
  const certService = () => {
    if (abroad) {
      handle = ['Confirm your route and the reason the office will accept', 'Draft your Power of Attorney for this purpose, so it is not refused as too narrow', 'Check it before you sign, then guide you through the apostille', 'Arrange the sworn Spanish translation', 'Book the appointment in Spain and attend with your file', 'Send you the certificate, ready for the notary or bank'];
      yourPart = ['One signature', 'Sign one Power of Attorney at a notary near you'];
      diy = ['Find a consulate appointment, take time off and travel to it', 'Wait several weeks for the certificate, with no way to speed it up', 'Or draft your own Power of Attorney, then find an apostille, a sworn translator and someone in Spain to attend', 'If anything is wrong, start again and lose your place'];
      usv = ['One call to confirm the route', 'One signature at a notary near you', 'We prepare, translate, book and attend', 'Your file is checked before it goes in'];
      need.push('A copy of every page of your passport', 'Your reason: a reservation, an offer, a bank or notary letter, or an inheritance document', 'Your signature on the Power of Attorney we draft');
    } else {
      handle = ['Confirm your route and the reason the office will accept', 'Prepare your EX-15 file and the government fee form', 'Find and book the appointment', 'Check every document with you before the day', 'Follow up until the certificate is issued'];
      yourPart = ['One appointment', 'You attend once, with your file ready'];
      diy = ['Search for a police appointment, often for weeks', 'Work out which form, fee and evidence this office wants', 'Pay the fee at a bank in advance', 'Turned away for a missing paper? Book again'];
      usv = ['We find and book the appointment', 'Your file is prepared and checked', 'You attend once, ready', 'We follow up until it is issued'];
      need.push('Your passport and a copy', 'Your reason: a reservation, an offer, a bank or notary letter, or an inheritance document');
    }
    tl.push(['Your call', 'We confirm your route and agree your fixed quote.'], [abroad ? 'This week' : 'Next', abroad ? 'You sign the Power of Attorney; we handle the rest.' : 'We prepare your file and book the appointment.'], ['Before you sign', 'Your certificate is ready for the notary and bank.']);
  };

  if (r === 'existing') {
    label = 'USE YOUR NUMBER'; colour = '#2E7D4F'; title = 'You already have your NIE. We make it work'; doc = 'Your existing NIE'; priceKey = 'check';
    why.push(['ok', 'You keep the same number for life. You never apply for a second one.']);
    why.push(['q', 'Notaries and banks often ask for a recent certificate, and an old number may need activating with the tax office (Hacienda) as your tax number.']);
    handle = ['Find your number from your old records', 'Check it is active as your tax number with Hacienda, and fix it if not', 'Get a new certificate if your notary or bank wants a recent one', 'Make sure your number and name match across bank, notary and tax records'];
    yourPart = ['One document', 'Send us any old document that shows your number'];
    diy = ['Dig out old deeds, tax returns or bank letters', 'Find out why a bank or notary says it is "not active"', 'Book an appointment for a new certificate', 'Risk a second number if you apply again by mistake'];
    usv = ['We find and check your number', 'We activate it with Hacienda if needed', 'We get a fresh certificate for your notary', 'No risk of a second number'];
    need.push('Any old document with your NIE: deeds, tax returns, bank letters or an old card', 'A copy of your passport');
    watch.push(['Two numbers cause real problems', 'Applying again can create a second record. Notaries, banks and the tax office then cannot match your history.']);
    tl.push(['Your call', 'We check what you have and what your notary or bank needs.'], ['Next', 'We activate the number or get a new certificate.']);
    key = { label: 'BEFORE YOU SIGN', text: 'Check your number is active', sub: 'Banks and notaries check it' };
  } else if (r === 'records') {
    label = 'CHECK FIRST'; colour = '#B7791F'; title = 'You may already have an NIE. We check first'; doc = 'Possibly your existing NIE'; priceKey = 'check';
    why.push(['q', 'If you ever bought, sold, worked or banked in Spain, you were probably given an NIE.']);
    why.push(['ok', 'An NIE is for life. Using the one you have avoids a second record.']);
    handle = ['Search your old documents with you for a number starting X, Y or Z', 'Check the records if nothing turns up', 'Then either activate your existing number or apply for a new one, whichever is right'];
    yourPart = ['One call', 'Tell us when and where you dealt with Spain before'];
    diy = ['Search old papers and emails yourself', 'Guess whether to apply again', 'Risk a second number that blocks your purchase or bank account'];
    usv = ['We check before anything is filed', 'One route, the right one', 'No second number'];
    need.push('Any old Spanish deeds, contracts, payslips or bank letters', 'Any old passport you used in Spain');
    watch.push(['Do not apply twice', 'A second number causes problems with notaries, banks and the tax office.']);
    tl.push(['Your call', 'We go through your history with you.'], ['Next', 'We confirm your number, or start a new application.']);
    key = { label: 'BEFORE YOU APPLY', text: 'Check your old records', sub: 'We do this with you' };
  } else if (r === 'euReg') {
    label = 'EU REGISTRATION'; colour = '#2E7D4F'; title = 'Your NIE comes with your EU registration'; doc = 'EU registration certificate (green certificate)'; priceKey = 'eu';
    why.push(['ok', 'As an EU, EEA or Swiss citizen moving to Spain, you register as a resident and your NIE is printed on the certificate.']);
    why.push(['q', 'You show how you will live: a job, self-employment, or enough money plus full health cover. This is where most applications stall.']);
    if (n > 1) why.push(['q', 'Each family member registers. A family member without an EU passport needs their own family card.']);
    handle = ['Register you on the padrón at the town hall', 'Prepare your EX-18 file and proof of how you will live', 'Check your health cover meets the rules', 'Book the appointment and go through the file with you', n > 1 ? 'Register the whole family together' : 'Follow up until your certificate is issued'];
    yourPart = ['One appointment', 'You attend once, with your file ready'];
    diy = ['Get the padrón first, then hunt for an appointment', 'Work out what proof of means this office accepts', 'Find out your health card does not count', 'Repeat for each family member'];
    usv = ['Padrón, file and appointment handled', 'Proof of means checked before you go', 'The whole family done together', 'Your NIE on the certificate'];
    need.push('Passport or national ID card', 'Your Spanish address', 'Proof of a job, self-employment, or bank statements and health cover');
    watch.push(['Health cover', 'If you will not work in Spain, a European Health Insurance Card is not enough. You need an S1 form or private cover with no gaps.']);
    watch.push(['Register within 3 months', 'After 3 months in Spain you must be registered.']);
    tl.push(['Before you move', 'We check your health cover and proof of means.'], ['When you arrive', 'We register you on the padrón and book the appointment.'], ['Within 3 months', 'Your green certificate, with your NIE.']);
    key = { label: 'REGISTER WITHIN', text: '3 months of arriving', sub: 'We book it as soon as you have an address' };
  } else if (r === 'euNie' || r === 'nie') {
    label = 'NIE CERTIFICATE'; colour = '#2E7D4F'; doc = 'NIE certificate'; priceKey = 'nie';
    title = abroad ? 'Your NIE, without flying to Spain' : 'Your NIE, with the appointment found for you';
    why.push(['ok', 'You are not moving, so you need the number on its own. It is your number for life.']);
    why.push(['q', abroad ? 'You can apply at ' + cons + ', or we apply for you in Spain with your Power of Attorney.' : 'Appointments in Spain are scarce in 2026, so finding one is the hard part.']);
    if (buyer) why.push(['q', 'Your notary will not sign without it, and neither will a bank for a mortgage. Start before you make an offer.']);
    certService();
    if (mk === 'us' && abroad) watch.push(['US consulates', 'Each consulate sets its own documents and takes several weeks, by appointment only. A representative in Spain avoids the trip.']);
    watch.push(['Power of Attorney refusals', 'A Power of Attorney that is too narrow, not apostilled or not translated is the most common reason for delay.']);
    key = urgent ? { label: 'START', text: 'Now', sub: 'Your date is close. We prioritise it on your call', state: 'soon' } : { label: 'START', text: buyer ? 'Before you make an offer' : 'Before you need it', sub: 'Delays at this stage can cost you the property' };
  } else if (r === 'visaFirst') {
    label = (buyer || urgent) ? 'NIE NOW, VISA NEXT' : 'VISA FIRST'; colour = '#B7791F'; doc = (buyer || urgent) ? 'NIE certificate now, the same number on your visa and TIE' : 'NIE with your visa, then your TIE card'; priceKey = 'tie';
    title = buyer ? 'Your NIE now, your visa next' : 'Your NIE comes with your visa';
    why.push(['ok', 'When your visa is approved you are given an NIE. There is no separate application to move.']);
    why.push(['q', s.visa === 'applying' ? 'Your application is in. Next comes your TIE card, within a month of arriving.' : 'You still need to apply for your visa. We handle the visa and the NIE as one file.']);
    if (buyer || urgent) why.push(['q', 'Buying before the visa? We get your NIE certificate now and carry the same number into your visa, so you never have two.']);
    handle = [];
    if (buyer || urgent) handle.push('NIE certificate now, by Power of Attorney, so you can reserve and buy');
    handle.push(s.visa === 'applying' ? 'Track your visa decision with you' : 'Prepare your visa application with your NIE in it', 'Book your TIE fingerprint appointment for when you arrive, or watch for the automatic one', 'Register you on the padrón and prepare your TIE file', 'Go through everything with you before the appointment');
    yourPart = (buyer || urgent) ? ['One signature now', 'Sign a Power of Attorney now, then attend your TIE appointment'] : ['One appointment', 'Attend your TIE appointment, with the file ready'];
    diy = ['Apply for the visa and an NIE separately, and risk two numbers', 'Arrive and find a TIE appointment within a month', 'Get the padrón, photos, forms and fee right on the day', 'Miss the month and fall out of status'];
    usv = ['Visa, NIE and TIE as one plan', 'The same number from purchase to residence', 'TIE appointment booked before you land', 'Padrón and file ready'];
    need.push('Your passport and a copy', buyer ? 'Your reservation or offer, for the NIE now' : 'Your visa paperwork, as we list it on your call', 'Your Spanish address when you have one');
    watch.push(['The 90-day rule', 'Without a visa you can stay up to 90 days in any 180. An NIE does not change this.']);
    watch.push(['One number only', 'Applying for an NIE and a visa separately can create two records. We keep them as one.']);
    if (buyer || urgent) tl.push(['Now', 'NIE certificate by Power of Attorney, ready for your purchase.']);
    tl.push([s.visa === 'applying' ? 'Visa decision' : 'Next', s.visa === 'applying' ? 'Your NIE is on the decision.' : 'Your visa application, with your NIE in it.'], ['Within a month of arriving', 'Your TIE fingerprint appointment, booked and prepared.']);
    key = (buyer || urgent) ? { label: 'START', text: 'Your NIE now', sub: 'Your visa follows', state: urgent ? 'soon' : '' } : { label: 'START', text: s.visa === 'applying' ? 'Plan your TIE' : 'Your visa route', sub: 'Your NIE comes with it' };
  } else if (r === 'tie') {
    label = 'TIE CARD'; colour = '#2E7D4F'; doc = 'TIE residence card, with your NIE'; priceKey = 'tie';
    title = s.visa === 'arrived' ? 'Your TIE card is due, and we handle it' : 'Your TIE card is next, and we handle it';
    why.push(['ok', 'Your visa gave you your NIE. The TIE is your residence card, with the same number.']);
    why.push([s.visa === 'arrived' ? 'q' : 'ok', s.visa === 'arrived' ? 'You have a month from arriving, or from your residence approval. The clock is running.' : 'Within a month of arriving you give your fingerprints at a police office.']);
    why.push(['q', 'The police are trialling automatic TIE appointments in ' + D.pilot.join(', ') + ' and three Catalan cities. If none arrives within about 20 days, we book in the usual way.']);
    handle = ['Book your fingerprint appointment, or watch for the automatic one', 'Register you on the padrón at the town hall', 'Prepare your EX-17 file, fee form and photo', 'Check the file with you before the day', 'Tell you when your card is ready to collect'];
    yourPart = ['One appointment', 'Your fingerprint appointment, then collect the card'];
    diy = ['Hunt for a fingerprint appointment inside a month', 'Get the padrón first, often with its own wait', 'Bring the right form, fee, photo and decision', 'Turned away? The month keeps running'];
    usv = ['Appointment booked or tracked for you', 'Padrón done', 'File checked before the day', 'You attend once, ready'];
    need.push('Your passport with the entry stamp', 'Your visa or residence decision', 'Your Spanish address');
    watch.push(['The month matters', 'Missing the month can put your status at risk. Book as soon as you land.']);
    tl.push(['First week', 'We register you on the padrón.'], ['Within a month', 'Your fingerprint appointment, prepared.'], ['A few weeks later', 'You collect your card.']);
    key = s.visa === 'arrived' ? { label: 'BOOK BY', text: 'A month after you arrived', sub: 'We book it for you', state: 'soon' } : { label: 'BOOK WITHIN', text: '1 month of arriving', sub: 'We book it before you land' };
  } else if (r === 'work') {
    label = 'WORK PERMIT FIRST'; colour = '#B7791F'; doc = 'Work authorisation and visa, then your TIE'; priceKey = 'tie';
    title = 'Your employer starts it, and we handle the rest';
    why.push(['q', 'Your Spanish employer applies for your work authorisation, and your NIE is given with it.']);
    why.push(['no', 'An NIE on its own never gives you the right to work in Spain.']);
    handle = ['Check your employer\'s route with you, including the faster highly qualified route', 'Prepare your visa application once the authorisation is approved', 'Register you on the padrón and book your TIE appointment', 'Check whether the Beckham Law tax regime suits you'];
    yourPart = ['One appointment', 'Your TIE appointment, with the file ready'];
    diy = ['Chase your employer, the consulate and the police separately', 'Find a TIE appointment inside a month of arriving', 'Miss the Beckham Law deadline'];
    usv = ['One plan from offer to TIE card', 'TIE booked and prepared', 'Beckham Law checked in time'];
    need.push('Your signed job offer or contract', 'Your passport and a copy');
    watch.push(['Beckham Law', 'A job with a Spanish employer is the classic Beckham Law route, with a strict deadline after you register.']);
    tl.push(['Now', 'Your employer applies for your work authorisation.'], ['Once approved', 'Your visa.'], ['Within a month of arriving', 'Your TIE card.']);
    key = { label: 'YOUR NEXT STEP', text: 'Talk to your employer', sub: 'Then we take it from there' };
  } else {
    label = 'NIE FIRST'; colour = '#B7791F'; doc = 'NIE certificate now, permit next'; priceKey = 'nie';
    title = 'Your NIE to set up, then the right permit';
    why.push(['ok', 'Setting up a company, signing with a notary or opening a business account needs an NIE first.']);
    why.push(['no', isEU(s) ? 'As an EU citizen you can then register as self-employed. The NIE alone is not the registration.' : 'The NIE does not give you the right to work. Running the business from Spain needs the entrepreneur visa or a self-employed permit.']);
    certService();
    handle.push(isEU(s) ? 'Then register you as self-employed and as an EU resident' : 'Then set out the entrepreneur visa or self-employed permit route');
    watch.push(['Two steps, not one', 'The NIE lets you set up. Working in the business is a separate permission.']);
    key = { label: 'YOUR NEXT STEP', text: 'Your NIE certificate', sub: 'Then the permit' };
  }

  if (urgent && r !== 'existing' && r !== 'records' && r !== 'tie') watch.push(['Your timing', 'Within a month is tight. Appointments are scarce in 2026, so book your call now and we look at the fastest route.']);
  const pl = priceLine(priceKey, n);
  /* the three channels: Visa, NIE, Residence */
  const res = isEU(s) ? { art: 'green', name: 'Green certificate' } : { art: 'tie', name: 'TIE card' };
  const C = (lane, art, name, st, line, us) => ({ lane, art, name, st, line, us });
  let ch;
  if (r === 'existing') ch = [C('VISA', 'visa', 'Visa', moves(s) && !isEU(s) ? 'next' : 'na', moves(s) && !isEU(s) ? 'If you move, your visa keeps the same NIE.' : 'Not needed for your plans.'), C('NIE', 'nie', 'Your NIE', 'have', 'For life. We check it is active and get a fresh certificate.', true), C('RESIDENCE', res.art, res.name, moves(s) ? 'later' : 'na', moves(s) ? 'When you move, it carries the same number.' : 'Only if you move to Spain.')];
  else if (r === 'records') ch = [C('VISA', 'visa', 'Visa', 'na', 'Depends on your plans. We look at it on your call.'), C('NIE', 'nie', 'Your old NIE?', 'check', 'We check your records before anyone applies.', true), C('RESIDENCE', res.art, res.name, 'na', 'Depends on your plans.')];
  else if (r === 'euReg') ch = [C('VISA', 'visa', 'Visa', 'na', 'Not needed with an EU, EEA or Swiss passport.'), C('NIE', 'nie', 'NIE', 'with', 'Printed on your green certificate.'), C('RESIDENCE', 'green', 'Green certificate', 'now', 'Register within 3 months of arriving.', true)];
  else if (r === 'euNie' || r === 'nie') ch = [C('VISA', 'visa', 'Visa', s.moving === 'later' && !isEU(s) ? 'later' : 'na', s.moving === 'later' && !isEU(s) ? 'When you move, the same NIE goes on your visa.' : 'Not needed: you are not moving.'), C('NIE', abroad ? 'poa' : 'nie', abroad ? 'NIE by Power of Attorney' : 'NIE certificate', 'now', abroad ? 'One signature at home. We do the rest in Spain.' : 'We find and book the appointment.', true), C('RESIDENCE', res.art, res.name, s.moving === 'later' ? 'later' : 'na', s.moving === 'later' ? 'Only once you move.' : 'Not needed for your plans.')];
  else if (r === 'visaFirst') ch = (buyer || urgent) ? [C('NIE', 'poa', 'NIE now', 'now', 'By Power of Attorney, so you can reserve and buy.', true), C('VISA', 'visa', 'Your visa', 'next', 'The same NIE goes on your application.', true), C('RESIDENCE', 'tie', 'TIE card', 'arrive', 'Fingerprints within a month of landing.', true)]
    : [C('VISA', 'visa', 'Your visa', s.visa === 'applying' ? 'next' : 'now', s.visa === 'applying' ? 'Application in. Your NIE is on the decision.' : 'Your NIE is given with it.', true), C('NIE', 'nie', 'NIE', 'with', 'No separate application.'), C('RESIDENCE', 'tie', 'TIE card', 'arrive', 'Fingerprints within a month of landing.', true)];
  else if (r === 'tie') ch = [C('VISA', 'visa', 'Your visa', 'done', s.visa === 'arrived' ? 'You are in Spain on it.' : 'Approved.'), C('NIE', 'nie', 'NIE', 'done', 'Already on your visa decision.'), C('RESIDENCE', 'tie', 'TIE card', 'now', s.visa === 'arrived' ? 'Due within a month of arriving.' : 'Booked for when you land.', true)];
  else if (r === 'work') ch = [C('VISA', 'visa', 'Work permit and visa', 'emp', 'Your employer applies first.'), C('NIE', 'nie', 'NIE', 'with', 'Given with your work authorisation.'), C('RESIDENCE', 'tie', 'TIE card', 'arrive', 'Within a month of arriving.', true)];
  else ch = [C('NIE', abroad ? 'poa' : 'nie', 'NIE to set up', 'now', 'For the notary, company and bank.', true), C('VISA', 'visa', isEU(s) ? 'Self-employed registration' : 'Visa or permit', 'next', isEU(s) ? 'Register as self-employed.' : 'To work in the business.', true), C('RESIDENCE', res.art, res.name, isEU(s) ? 'next' : 'arrive', isEU(s) ? 'Your EU registration.' : 'After your permit.', true)];
  const firstNow = ch.find(x => x.st === 'now' || x.st === 'check') || ch[1];
  const topHtml = `<div class="nie-top"><h2>Your three channels</h2><p class="lead">Visa, NIE and residence: where each one stands for ${n > 1 ? 'your family' : 'you'}, and which ones Sandtons handles.</p>${channels(ch)}${stats([['YOUR TIMING', (TIMING.find(x => x[0] === s.timing) || ['', 'Not set'])[1], urgent ? 'Tight. We prioritise it' : 'We plan around it'], ['YOUR PART', yourPart[0], yourPart[1]], ['APPLICATIONS', String(n), n > 1 ? 'One each, prepared together' : 'Just you'], ['SANDTONS', D.from[priceKey] ? 'From €' + D.from[priceKey] : 'Fixed quote', 'Agreed on your call'] ])}</div>`;
  const fig = { title: 'SANDTONS HANDLES IT', rows: [], extra: `<ul class="nie-handle">${handle.map(x => `<li>${H.esc(x)}</li>`).join('')}</ul>`, highlight: pl.big, highlightSub: pl.sub };
  const steps = [
    { title: 'Book your NIE consultation', text: 'A specialist confirms your route, checks what you have and agrees a fixed quote, then we handle the application.', url: c.callUrl, button: 'Get My NIE Handled', primary: true },
    { title: 'Read NIE Made Simple', text: 'NIE, TIE and the green certificate, explained in plain English.', url: c.guideUrl, button: 'Read the guide', guide: 'NIE Made Simple' }
  ];
  if (r === 'visaFirst' || r === 'tie' || r === 'work') steps.push({ cross: 'visa' });
  if (buyer) steps.push({ cross: 'buying' });
  if (r === 'work' && steps.filter(x => x.cross).length < 2) steps.push({ cross: 'beckham' });
  steps.push({ title: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'My Hub'), text: (window.SANDTONS_HUB_LIVE ? 'Your NIE route sits in My Hub with your other results, and your application progress once we start.' : 'My Hub is opening by invitation. Request early access to keep your NIE route there with your other results.'), url: D.hub, button: (window.SANDTONS_HUB_LIVE ? 'View in My Hub' : 'Request Early Access to My Hub'), guide: 'My Hub', verb: (window.SANDTONS_HUB_LIVE ? 'Open' : 'Request early access'), cover: 'MSP-guide-hub.jpg', guideUrl: D.hub });
  steps.push({ title: 'Build your whole Spain plan', text: 'Your NIE alongside your visa, places, homes and costs, in one plan.', url: c.planUrl, button: 'Build My Spain Plan', msp: true });
  const reasonName = (REASONS.find(x => x[0] === s.reason) || ['', ''])[1];
  return {
    route: r, verdict: { label, title, colour },
    summary: (fromName ? 'From ' + fromName : 'Your answers') + (reasonName ? ', ' + reasonName.charAt(0).toLowerCase() + reasonName.slice(1) : '') + (n > 1 ? ', ' + n + ' people' : '') + '.',
    figures: fig, keyDate: key, why, watch, topHtml, watchHtml: watch.length ? watch2(watch) : '',
    extraCards: [
      { title: 'TWO WAYS TO GET IT', html: vs2(diy, usv, yourPart[0] + ' for you') },
      { title: 'WHAT WE NEED FROM YOU', html: need2(need) },
      { title: 'YOUR TIMELINE', html: tl2(tl) },
      { title: 'NIE, TIE AND THE GREEN CERTIFICATE', html: docs2(r) }],
    emailExtras: [{ title: 'WHAT SANDTONS HANDLES FOR YOU', items: handle }, { title: 'WHAT WE NEED FROM YOU', items: need }, { title: 'YOUR TIMELINE', items: tl.map(x => x[0] + ': ' + x[1]) }],
    steps,
    sample: [['ROUTE', doc], ['YOUR PART', yourPart[1]], ['APPLICATIONS', String(n)], ['SANDTONS', pl.big, 'o']],
    card: { figure: doc.split(',')[0], after: '', sub: 'Handled by Sandtons' },
    fine: 'This finder gives an indicative route based on your answers. It is not legal advice, and no timing is guaranteed: it depends on appointment availability at the office handling your application. Government fees, and any notary, apostille or translation costs, are set out in your fixed quote. Version ' + D.version + ', ' + D.asOf + '. ' + D.status + '.',
    fields: { from: s.from, had: s.had, reason: s.reason || '', moving: moves(s) ? 'yes' : (s.moving || ''), visa: s.visa || '', where: s.where || '', people: n, timing: s.timing || '', route: r }
  };
}

window.SandtonsTools.define({
  id: 'nie', anchor: 'nie-check', name: 'NIE Route Finder', label: 'NIE ROUTE FINDER', resultLabel: 'YOUR NIE ROUTE',
  category: 'NIE', heroImg: s => (s && s.from && s.had) ? IMG.hero[route(s)] : 'VRF-01-hero.jpg', guideCover: 'MSP-guide-nie.jpg', goLine: 'Here is your NIE route, and how we handle it.', heroPos: 'center 30%', resultPos: 'center 22%',
  heroTitle: 'Your NIE, Handled.', startCta: 'Find My NIE Route', time: 'About 1 minute.',
  askResult: ['What does Sandtons do for me?', 'What is the difference between an NIE and a TIE?'],
  ticks: [['Buying, banking or moving?', 'See exactly what you need.'], ['Still at home?', 'Get it without flying to Spain.'], ['Short on time?', 'See how we handle it for you.']],
  cardLine: 'Find your NIE route, then let us handle the application, from wherever you are.', cardCta: 'Find My NIE Route',
  defaultCall: 'https://scheduler.zoom.us/sandtons/nie-made-simple-spain-',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/09/Sandtons-NIE-Made-Made-Simple.pdf',
  data: D,
  fresh: () => ({ had: null, reason: null, moving: null, visa: null, where: null, family: null, kids: 1, timing: null }),
  carry(s, m) {
    let n = 0;
    if ((m.live === 'remote' || m.live === 'retired') && !s.reason) { s.reason = 'live'; n++; }
    if (m.live === 'employed' && !s.reason) { s.reason = 'job'; n++; }
    if (m.who && !s.family) { s.family = m.who === 'solo' ? 'me' : m.who === 'couple' ? 'partner' : 'partner_kids'; if (m.kids) s.kids = m.kids; n++; }
    return n;
  },
  onPick(s, k, v) {
    if (k === 'family' && !hasKids(s)) s.kids = 1;
    if (k === 'from' || k === 'reason') { s.visa = null; if (k === 'reason' && (v === 'live' || v === 'job')) s.moving = null; }
  },
  steps: [
    { id: 'from', ask: ['Do EU citizens need an NIE?', 'What if I have two passports?'], title: 'Which passport will you use?', sub: 'If you hold an EU, EEA or Swiss passport, choose EU.', body: (s, U) => pics(U, 'from', H.FROM, IMG.from), ok: s => !!s.from },
    { id: 'had', ask: ['How do I find an old NIE?', 'Can I have two NIE numbers?'], title: 'Have you ever had an NIE?', sub: 'An NIE is for life. If you had one, you use it again.',
      body: (s, U) => trail(s, 'had') + icons(U, 'had', [['no', 'No, never', 'This is my first'], ['yes', 'Yes, I have one', 'An old certificate or card'], ['unsure', 'Not sure', 'I bought, worked or banked in Spain before']]), ok: s => !!s.had },
    { id: 'reason', ask: ['Why do I need an NIE?', 'Does buying a home give me residency?'], title: 'What do you need it for?', sub: 'Your main reason decides the route.', skip: s => s.had !== 'no',
      body: (s, U) => trail(s, 'reason') + pics(U, 'reason', REASONS, IMG.reason), ok: s => !!s.reason },
    { id: 'moving', ask: ['Can I live in Spain with just an NIE?', 'How long can I stay without a visa?'], title: 'Are you also moving to live in Spain?', sub: 'Living in Spain changes the document you need.', skip: s => s.had !== 'no' || s.reason === 'live' || s.reason === 'job',
      body: (s, U) => trail(s, 'moving') + pics(U, 'moving', [['yes', 'Yes, within a year or so', 'Living in Spain'], ['later', 'Maybe later', 'Not planned yet'], ['no', 'No, I will visit', 'Holidays and stays']], IMG.moving), ok: s => !!s.moving },
    { id: 'visa', ask: ['Does my visa give me an NIE?', 'When do I apply for my TIE?'], title: 'Where are you with your visa?', sub: 'Your visa gives you your NIE, then your TIE card follows.', skip: s => s.had !== 'no' || !nonEUmove(s),
      body: (s, U) => trail(s, 'visa') + track(U, s), ok: s => !!s.visa },
    { id: 'where', ask: ['Can I apply from abroad?', 'Can someone apply for me?'], title: 'Where are you now?', sub: 'This decides where you can apply.', skip: s => s.had !== 'no' || (nonEUmove(s) && !!s.visa && s.visa !== 'none'),
      body: (s, U) => trail(s, 'where') + pics(U, 'where', [['home', 'In my home country', 'Apply without flying out'], ['spain', 'In Spain', 'On a visit or living here'], ['elsewhere', 'In another country', 'Working or travelling']], IMG.where), ok: s => !!s.where },
    { id: 'family', ask: ['Do children need an NIE?', 'Can my partner use my NIE?'], title: 'Who needs a number?', sub: 'Each person needs their own NIE, children included.',
      body: (s, U) => trail(s, 'family') + icons(U, 'family', FAMILY) + (hasKids(s) ? U.sub('How many children?', U.count('kids', 4)) : ''), ok: s => !!s.family },
    { id: 'timing', ask: ['How long does an NIE take?', 'What if my notary date is close?'], title: 'When do you need it?', sub: 'No timing can be guaranteed, but we plan around yours.',
      body: (s, U) => trail(s, 'timing') + icons(U, 'timing', TIMING), ok: s => !!s.timing }
  ],
  analyse,
  examples: [
    { name: 'Gary and Siobhan', who: 'A lock-up-and-leave island home', img: 'MSP-14-persona-gary-siobhan.jpg', st: { from: 'eu', had: 'no', reason: 'buy', moving: 'no', where: 'home', family: 'partner', timing: 'm1' } },
    { name: 'Rick and Donna', who: 'Buying in Benahavís before their visa', img: 'MSP-10-persona-rick-donna.jpg', st: { from: 'us', had: 'no', reason: 'buy', moving: 'yes', visa: 'none', where: 'home', family: 'partner', timing: 'm3' } },
    { name: 'Jason', who: 'In Valencia on his Digital Nomad Visa', img: 'MSP-18-persona-jason.jpg', st: { from: 'us', had: 'no', reason: 'live', visa: 'arrived', where: 'spain', family: 'me', timing: 'm1' } },
    { name: 'Kevin and Laura', who: 'From Calgary to Málaga, visa application in', img: 'MSP-19-persona-kevin-laura.jpg', st: { from: 'other', had: 'no', reason: 'live', visa: 'applying', where: 'home', family: 'partner_kids', kids: 1, timing: 'm6' } },
    { name: 'Marek and Ania', who: 'From Kraków to El Campello, as a family', img: 'MSP-11-persona-marek-ania.jpg', st: { from: 'eu', had: 'no', reason: 'live', where: 'home', family: 'partner_kids', kids: 2, timing: 'm3' } },
    { name: 'Alistair and Fiona', who: 'Buying a ruin to rebuild, moving later', img: 'MSP-21-persona-alistair-fiona.jpg', st: { from: 'uk', had: 'no', reason: 'buy', moving: 'later', where: 'home', family: 'partner', timing: 'm3' } }
  ]
});
})();
