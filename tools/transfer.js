/* Money Transfer Savings Finder: what moving money to Spain costs through a bank against a regulated specialist,
   for a home purchase, living money each month, or another large purchase, from any currency.
   Shows the saving, what a 5% move in the rate would do, how to lock a rate, and how to send safely.
   Bank and specialist costs come from transfer-data.json; exchange rates from cost-data.json. */
(function () {
'use strict';
const C = (window.SANDTONS_TOOLS_CONFIG || {}).tools || {};
const X = (C.transfer || {}).data, D = (C.cost || {}).data;
if (!X || !D || !window.SandtonsTools) return;
const T = window.SandtonsTools, H = T.H, eur = H.eur;

const CURS = [['USD', 'US dollars'], ['GBP', 'Pounds'], ['EUR', 'Euros'], ['CAD', 'Canadian dollars'], ['AUD', 'Australian dollars'], ['CHF', 'Swiss francs']];
const CUR0 = { us: 'USD', uk: 'GBP', eu: 'EUR', other: 'CAD' };
const WHAT = [['home', 'Buying a home', 'The deposit, the balance and the taxes'], ['living', 'Living in Spain', 'Money each month'], ['both', 'Both', 'A home, and money to live on'], ['other', 'A large purchase', 'A car, a renovation, furniture']];
const WHEN = [['now', 'Within a month', ''], ['soon', 'In 1 to 3 months', ''], ['later', 'In 3 to 12 months', ''], ['unsure', 'Not sure yet', '']];
const HOW = [['bank', 'Through my bank', ''], ['app', 'An app or a specialist', ''], ['unsure', 'Not decided', '']];

const cur = s => s.cur || CUR0[s.from] || 'USD';
const sym = c => (D.sym[c] || '').trim();
const money = (c, v) => { const sy = sym(c); return (/[A-Z]$/.test(sy) ? sy + ' ' : sy) + Math.round(v).toLocaleString('en-GB'); };
const curName = c => ({ USD: 'US dollars', GBP: 'pounds', EUR: 'euros', CAD: 'Canadian dollars', AUD: 'Australian dollars', CHF: 'Swiss francs' })[c] || c;
const FX = c => (X.live && X.live[c]) || D.fx[c] || 1;
const FXDATE = (X.live && X.live.date) || D.fx.date;
/* what one unit of the sender's money buys in euros, as the apps show it */
const one = c => (sym(c) && !/[A-Z]$/.test(sym(c)) ? sym(c) + '1' : '1 ' + (sym(c) || c));
const per = c => H.esc(one(c) + ' = €' + (1 / FX(c)).toFixed(4));
const r10 = v => Math.round(v / 10) * 10, r100 = v => Math.round(v / 100) * 100;
const tier = (tiers, eurAmt) => { let m = tiers[0][1]; tiers.forEach(t => { if (eurAmt >= t[0]) m = t[1]; }); return m; };

/* the cost of one transfer of `e` euros, in the sender's currency */
function send(c, e, who) {
  const fx = FX(c), mid = e * fx;
  if (!e) return { mid: 0, total: 0, margin: 0, fees: 0, pct: 0 };
  if (c === 'EUR') return { mid, total: mid, margin: 0, fees: 0, pct: 0 };
  const b = X.bank[c] || X.bank.other;
  const m = who === 'bank' ? tier(b.tiers, e) : tier(X.specialist.tiers, e);
  const fees = who === 'bank' ? b.fee + b.inter : X.specialist.fee; /* in the sender's own currency */
  const total = mid / (1 - m / 100) + fees;
  return { mid, total, margin: total - fees - mid, fees, pct: m };
}

function calc(s) {
  const c = cur(s), what = s.what || 'home';
  const lump = (what === 'home' || what === 'both') ? (s.home || 0) : what === 'other' ? (s.other || 0) : 0;
  const monthly = (what === 'living' || what === 'both') ? (s.monthly || 0) : 0;
  const lb = send(c, lump, 'bank'), ls = send(c, lump, 'spec');
  const mb = send(c, monthly, 'bank'), ms = send(c, monthly, 'spec');
  const yearB = mb.total * 12, yearS = ms.total * 12;
  const saveLump = lb.total - ls.total, saveYear = yearB - yearS;
  const save = saveLump + saveYear, totalB = lb.total + yearB, totalS = ls.total + yearS;
  const moveLocal = (lump + monthly * 12) * FX(c) * X.move / 100;
  return { c, what, lump, monthly, lb, ls, mb, ms, yearB, yearS, saveLump, saveYear, save, totalB, totalS, moveLocal };
}

function analyse(s, ctx) {
  const x = calc(s), c = x.c, isEur = c === 'EUR', saveEur = x.save / FX(c);
  const pctSave = x.totalB ? x.save / x.totalB * 100 : 0;
  const what = x.what, homeIn = what === 'home' || what === 'both', liveIn = what === 'living' || what === 'both';
  const V = isEur
    ? ['NO EXCHANGE NEEDED', 'Your euros can go straight to Spain', '#2E7D4F']
    : s.how === 'app' ? ['ALREADY ON THE RIGHT TRACK', 'Against a typical bank, you already keep about ' + money(c, r10(x.save)), '#2E7D4F']
      : ['YOU COULD SAVE', 'You could save about ' + money(c, r10(x.save)), '#2E7D4F'];
  const parts = [x.lump ? eur(x.lump) + (what === 'other' ? ' for your purchase' : ' for your home') : '', x.monthly ? eur(x.monthly) + ' a month to live on' : ''].filter(Boolean).join(' and ');

  /* bank against specialist, in the sender's own currency */
  const pcard = (k, o) => `<div class="col${k === 'spec' ? ' win' : ''}"><div class="hd"><span>${k === 'spec' ? 'A REGULATED SPECIALIST' : 'YOUR BANK'}</span>${k === 'spec' ? '<i>SAVES ' + money(c, r10(x.save)) + '</i>' : ''}</div>
    <p class="sub">${k === 'spec' ? 'Margin ' + X.specialist.range + ', usually no fee' : 'Exchange-rate markup of ' + (X.bank[c] || X.bank.other).range + ', plus fees'}</p>
    <b class="big">${money(c, o.t)}</b><p class="pc">${x.monthly && x.lump ? 'The purchase plus a year of living money' : x.monthly ? 'A year of living money' : 'To deliver ' + eur(x.lump)}</p>
    <div class="grp"><div class="gh"><span>Hidden in the rate</span><b>${money(c, o.m)}</b></div><div class="gh"><span>Fees</span><b>${money(c, o.f)}</b></div></div></div>`;
  const vs = isEur ? '' : `<div class="st-vs2">${pcard('bank', { t: x.totalB, m: x.lb.margin + x.mb.margin * 12, f: x.lb.fees + x.mb.fees * 12 })}<div class="mid"><b>${money(c, r10(x.save))}</b><span>kept in your pocket</span></div>${pcard('spec', { t: x.totalS, m: x.ls.margin + x.ms.margin * 12, f: x.ls.fees + x.ms.fees * 12 })}</div>`;
  const figures = isEur
    ? { title: 'MOVING EUROS TO SPAIN', cls: '', rows: [], extra: `<div class="st-cash-top"><div><span>YOU SEND</span><b>${eur(x.lump + x.monthly * 12)}</b><em>${parts}${x.monthly ? ', over a year' : ''}</em></div><div class="ok"><span>EXCHANGE COST</span><b>€0</b><em>SEPA transfers in euros are usually free</em></div></div>` }
    : { title: 'WHAT IT COSTS TO SEND', cls: '', rows: [], extra: `<div class="st-cash-top"><div><span>YOUR BANK KEEPS</span><b>${money(c, r10(x.totalB - (x.lb.mid + x.mb.mid * 12)))}</b><em>In the exchange rate and fees${x.monthly ? ', over a year' : ''}</em></div><div class="ok"><span>A SPECIALIST SAVES YOU</span><b>${money(c, r10(x.save))}</b><em>About ${eur(r10(saveEur))}, on the same amount</em></div></div>` };

  const keyDate = isEur
    ? { label: 'TO MOVE ' + eur(x.lump + x.monthly * 12), text: 'Free', sub: 'Within the euro payments area (SEPA), usually same or next day' }
    : { label: 'THROUGH YOUR BANK, THE EXCHANGE COSTS YOU', text: money(c, r10(x.totalB - (x.lb.mid + x.mb.mid * 12))), sub: 'About ' + (Math.round((x.totalB / (x.lb.mid + x.mb.mid * 12) - 1) * 1000) / 10) + '%, against about ' + money(c, r10(x.totalS - (x.ls.mid + x.ms.mid * 12))) + ' through a specialist. Today\'s rate: ' + per(c) + ' (ECB, ' + FXDATE + ')' };

  const why = [];
  if (!isEur && s.how === 'app') why.push(['ok', 'You already use a specialist, so the bank figures here are a benchmark, not your cost. On your call we compare your current provider’s quote with another, on the same day, after fees.']);
  if (!isEur) {
    why.push(['no', 'Banks rarely show it as a fee: most of the cost is a worse exchange rate than the real one. On ' + eur(x.lump || x.monthly) + ' that is about ' + money(c, r10(x.lump ? x.lb.margin : x.mb.margin)) + '.']);
    if (x.lump) why.push(['ok', 'On the ' + (what === 'other' ? 'purchase' : 'home') + ', a specialist saves about ' + money(c, r10(x.saveLump)) + ' (' + eur(r10(x.saveLump / FX(c))) + ').']);
    if (x.monthly) why.push(['ok', 'On ' + eur(x.monthly) + ' a month, a specialist saves about ' + money(c, r10(x.saveYear)) + ' a year, every year you live in Spain.']);
    why.push(['q', 'A ' + X.move + '% move in the ' + c + ' against the euro changes what you need by about ' + money(c, r100(x.moveLocal)) + '. That is often more than the fees, which is why the timing matters.']);
  } else {
    why.push(['ok', 'You are already in euros, so there is no exchange margin to lose.']);
    why.push(['q', 'Check your own bank\'s charges for large transfers, and that your Spanish bank does not charge to receive.']);
  }
  if (homeIn) why.push(['q', 'For the purchase, the notary needs to see where the money came from. Send it from your own account, in your own name.']);

  /* if the rate moves: three outcomes on the same amount */
  const base = x.lump + x.monthly * 12, mid = base * FX(c);
  const rows = [['If the ' + c + ' falls ' + X.move + '%', mid / (1 - X.move / 100), 'bad'], ['At today\'s rate', mid, ''], ['If the ' + c + ' rises ' + X.move + '%', mid / (1 + X.move / 100), 'good']];
  const mxv = Math.max.apply(null, rows.map(r => r[1])), mnv = Math.min.apply(null, rows.map(r => r[1])) * 0.85;
  const moveHtml = isEur ? '' : `<div class="st-bars">${rows.map(r => `<div class="row"><span>${r[0]}</span><div class="track"><div class="fill ${r[2] === 'bad' ? 'need' : ''}" style="width:${Math.max(4, Math.round((r[1] - mnv) / (mxv - mnv) * 100))}%"></div></div><b>${money(c, r100(r[1]))}</b></div>`).join('')}</div>
    <div class="st-opts">
      <div><b>Fix the rate now</b><span>A forward contract locks today's rate for up to ${X.forward.months} months, usually with a ${X.forward.deposit}% deposit. Best once you have a signed contract and a completion date.</span></div>
      <div><b>Set a target rate</b><span>A limit order buys automatically if the rate reaches the level you want, with a stop to protect you if it falls.</span></div>
      <div><b>Spread it</b><span>${x.monthly ? 'Regular monthly transfers at a fixed rate, set for up to a year, so your living money does not move with the markets.' : 'Send in stages to average the rate, for example the deposit now and the balance at completion.'}</span></div>
    </div>`;

  /* a plan for the timing they gave */
  const plan = [];
  if (x.lump && what !== 'other') {
    const p = X.purchase, dep = x.lump * p.contract / 100;
    plan.push(['Reservation', eur(p.reservation), 'To take the home off the market. A spot transfer is fine.']);
    plan.push(['Private contract (arras)', eur(dep - p.reservation), 'About ' + p.contract + '% of the price. ' + (s.when === 'later' || s.when === 'soon' ? 'Consider fixing the rate for the balance at this point.' : 'Fix the rate for the balance now if completion is weeks away.')]);
    plan.push(['Completion at the notary', eur(x.lump - dep), 'The balance, plus taxes and fees. Paid by bank transfer or banker\'s draft, traceable to you.']);
  }
  if (x.monthly) plan.push(['Every month', eur(x.monthly), 'A regular transfer from your home account to your Spanish account, at a rate fixed for up to a year if you want certainty.']);
  if (what === 'other' && x.lump) plan.push(['The purchase', eur(x.lump), 'One transfer at a good moment, or a target rate if you are not in a hurry.']);
  const planHtml = `<ol class="st-tl">${plan.map((r, i) => `<li><span class="n">${i + 1}</span><div><b>${r[0]}: ${r[1]}</b><em>${r[2]}</em></div></li>`).join('')}</ol>`;

  const safe = `<div class="st-safe">
    <div><b>Regulated, and your money kept apart</b><span>Use a firm authorised by the FCA in the UK, registered with FinCEN and licensed by your state in the US, or authorised in the EU. Check they hold client money in safeguarded accounts, separate from their own.</span></div>
    <div><b>Only to accounts in your name, or the lawyer's client account</b><span>Never pay a seller or agent directly before completion, and never change bank details because of an email. Call your lawyer on a number you already have.</span></div>
    <div><b>Proof of where the money came from</b><span>The notary and the bank check the origin of the funds. Keep the transfer confirmations and statements showing the money leaving your account.</span></div>
    <div><b>Know the limits</b><span>Many apps cap transfers; for a purchase, a specialist with a dedicated dealer handles large amounts and can fix the rate in advance.</span></div></div>`;


  /* where the rate has been: a year of weekly ECB rates, as euros per unit of their money */
  let histHtml = '';
  const hs = !isEur && X.history && X.history[c];
  if (hs && base) {
    const pts = hs.map(v => 1 / v).concat(1 / FX(c)), dts = X.history.dates.concat(['today']);
    const lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts), pad = (hi - lo) * 0.12 || 0.01;
    const W = 640, Hh = 190, y = v => Math.round((1 - (v - (lo - pad)) / (hi - lo + pad * 2)) * Hh * 10) / 10, xx = i => Math.round(i / (pts.length - 1) * W * 10) / 10;
    const iHi = pts.indexOf(hi), iLo = pts.indexOf(lo), last = pts.length - 1;
    const line = pts.map((v, i) => (i ? 'L' : 'M') + xx(i) + ' ' + y(v)).join(' ');
    const mon = d => d === 'today' ? 'today' : new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const costAt = v => base / v; /* their money needed at that rate */
    const best = costAt(hi), worst = costAt(lo), now = costAt(pts[last]);
    const dot = (i, cls) => `<circle cx="${xx(i)}" cy="${y(pts[i])}" r="5" class="${cls}"/>`;
    histHtml = `<div class="st-hist"><svg viewBox="-8 -12 ${W + 16} ${Hh + 24}" role="img" aria-label="The ${curName(c)} against the euro over the last 12 months">
        <line x1="0" x2="${W}" y1="${y(pts[last])}" y2="${y(pts[last])}" class="ref"/><path d="${line}" class="ln"/>${dot(iHi, 'hi')}${dot(iLo, 'lo')}${dot(last, 'now')}</svg>
      <div class="st-hax"><span>${mon(dts[0])}</span><span>Euros for ${H.esc(one(c))}, weekly</span><span>Today</span></div>
      <div class="st-htiles">
        <div class="hi"><span>BEST WEEK, ${mon(dts[iHi]).toUpperCase()}</span><b>${money(c, r100(best))}</b><em>${(hi).toFixed(4)} euros for ${H.esc(one(c))}</em></div>
        <div class="lo"><span>WORST WEEK, ${mon(dts[iLo]).toUpperCase()}</span><b>${money(c, r100(worst))}</b><em>${(lo).toFixed(4)} euros for ${H.esc(one(c))}</em></div>
        <div class="nw"><span>TODAY</span><b>${money(c, r100(now))}</b><em>${per(c)}</em></div>
      </div>
      <p class="st-hnote">Sending ${eur(base)} at the best week of the year against the worst: <b>${money(c, r100(worst - best))}</b> difference, before any bank margin. That swing is why a fixed or target rate matters more than the fee.</p></div>`;
  }

  /* rate watch: a target above today, emailed once when the ECB rate reaches it */
  const target = (Math.ceil((1 / FX(c)) * (1 + X.watch.up / 100) * 1000) / 1000).toFixed(3);
  const watchHtml = isEur ? '' : `<div class="st-watch" data-watch>
      <div class="st-watch-t"><b>Tell me when the rate reaches</b><span>Today ${per(c)}</span></div>
      <div class="st-watch-f"><span class="pre">${H.esc(one(c))} =</span><span class="cur">€</span><input data-wt inputmode="decimal" value="${target}" aria-label="Target rate in euros"><button type="button" class="btn" data-act="watch">Watch This Rate</button></div>
      <p class="st-watch-n" data-wn>${s.example ? 'In your own check, we email you when the rate gets there.' : X.watch.note}</p></div>`;

  const extraCards = [];
  if (!isEur) extraCards.push({ title: 'YOUR BANK AGAINST A SPECIALIST', html: vs });
  if (!isEur) extraCards.push({ title: 'IF THE RATE MOVES BEFORE YOU PAY', html: moveHtml });
  if (histHtml) extraCards.push({ title: 'WHERE THE RATE HAS BEEN, LAST 12 MONTHS', html: histHtml });
  if (!isEur) extraCards.push({ title: 'RATE WATCH', html: watchHtml });
  if (plan.length) extraCards.push({ title: 'YOUR TRANSFER PLAN', html: planHtml });
  extraCards.push({ title: 'SENDING IT SAFELY', html: safe });

  const watch = [
    ['Receiving fees in Spain', 'Some Spanish banks charge to receive transfers from outside the euro area. Ask yours, and consider a Spanish account that receives free.'],
    ['Weekends and holidays', 'Many apps add a markup at weekends, when markets are closed. Send in the week.']
  ];
  if (s.from === 'us') watch.push(['US reporting', 'Spanish accounts holding more than $10,000 in total at any time in the year are reported to the US Treasury (FBAR).']);
  if (homeIn) watch.push(['Timing at completion', 'International transfers can take one to three days. Have the money in Spain before the notary date.']);

  const steps = [
    { title: 'Book a money call', text: 'We look at your amounts and timing, and introduce you to a regulated currency specialist who can quote and fix your rate.', url: ctx.callUrl, button: 'Book a Strategy Call', primary: true },
    { title: 'Read Money Transfer Made Simple', text: 'Rates, forward contracts and sending safely, in plain English.', url: ctx.guideUrl, button: 'Read the guide', guide: 'Money Transfer Made Simple' }
  ];
  if (homeIn) steps.push({ cross: 'buying' });
  if (homeIn) steps.push({ cross: 'mortgages' });
  if (!homeIn) steps.push({ cross: 'cost' });
  steps.push({ title: 'Build your whole Spain plan', text: 'Your money alongside your visa, places, homes and costs, in one plan.', url: ctx.planUrl, button: 'Build My Spain Plan', msp: true });

  return {
    level: isEur ? 'same' : 'less', verdict: { label: V[0], title: V[1], colour: V[2] },
    summary: isEur ? 'Sending ' + parts + ' in euros.' : 'Sending ' + parts + ' from ' + curName(c) + (x.monthly ? ', over a year' : '') + '. The saving is about ' + (Math.round(pctSave * 10) / 10) + '% of everything you send.',
    figures, keyDate, why, watch, extraCards, steps,
    emailExtras: isEur ? [] : [{ title: 'YOUR BANK AGAINST A SPECIALIST', items: ['Through your bank: ' + money(c, x.totalB), 'Through a specialist: ' + money(c, x.totalS), 'You could save: ' + money(c, r10(x.save)) + ' (' + eur(r10(saveEur)) + ')', 'A ' + X.move + '% rate move: about ' + money(c, r100(x.moveLocal))] }],
    sample: isEur ? [['EXCHANGE COST', '€0', 'o'], ['TO SEND', eur(x.lump + x.monthly * 12)]] : [['YOUR BANK', money(c, x.totalB)], ['A SPECIALIST', money(c, x.totalS)], ['YOU SAVE', money(c, r10(x.save)), 'o'], ['5% RATE MOVE', money(c, r100(x.moveLocal))]],
    card: { figure: isEur ? '€0' : money(c, r10(x.save)), after: isEur ? 'exchange cost' : 'saved', sub: 'Sending ' + parts + '.' },
    fine: 'Indicative only, not financial advice. Rates and fees differ by provider, amount and day. Bank costs: ' + (X.bank[c] || X.bank.other).note + '. ' + X.specialist.note + '. ' + X.forward.note + '. Exchange rates: European Central Bank reference rates, ' + FXDATE + '. Rate history: ' + X.history.note + '. Sandtons does not move money itself; we introduce you to regulated specialists. Sources: ' + X.sources + '. Version ' + X.version + '. ' + X.status + '.',
    fields: { from: s.from, currency: c, what, home_eur: x.lump, monthly_eur: x.monthly, when: s.when || '', how: s.how || '', bank_total: Math.round(x.totalB), specialist_total: Math.round(x.totalS), saving: Math.round(x.save), rate_move: Math.round(x.moveLocal) }
  };
}


/* the quick calculator on the front: amount in, bank against specialist out, as they type */
const QCURS = CURS.filter(r => r[0] !== 'EUR');
function quickOut(s) {
  const c = s.qcur || 'USD', e = s.qamt != null ? s.qamt : 250000, b = send(c, e, 'bank'), sp = send(c, e, 'spec');
  return `<div><span>YOUR BANK</span><b>${money(c, b.total)}</b></div><div><span>A SPECIALIST</span><b>${money(c, sp.total)}</b></div><div class="k"><span>YOU KEEP</span><b>${money(c, r10(b.total - sp.total))}</b></div>
    <p>To land ${eur(e)} in Spain. Today ${per(c)}, ECB ${FXDATE}.</p>`;
}
function heroBox(s) {
  const c = s.qcur || 'USD', e = s.qamt != null ? s.qamt : 250000;
  return `<div class="st-qc"><div class="st-qc-in">
      <label class="a"><span>Euros you need in Spain</span><i>€</i><input data-qc="amt" inputmode="numeric" autocomplete="off" value="${e.toLocaleString('en-GB')}" aria-label="Euros you need in Spain"></label>
      <label class="b"><span>Sent from</span><select data-qc="cur" aria-label="Your currency">${QCURS.map(r => `<option value="${r[0]}"${r[0] === c ? ' selected' : ''}>${r[0]}, ${r[1]}</option>`).join('')}</select></label>
    </div><div class="st-qc-out" data-qo>${quickOut(s)}</div></div>`;
}
function quick(s, el, root) {
  if (el.dataset.qc === 'amt') { const v = parseInt(el.value.replace(/[^0-9]/g, ''), 10); s.qamt = isNaN(v) ? 0 : Math.min(v, 99000000); el.value = s.qamt ? s.qamt.toLocaleString('en-GB') : ''; }
  if (el.dataset.qc === 'cur') s.qcur = el.value;
  /* carried into the full check */
  s.cur = s.qcur || 'USD'; if (!s.from) s.from = { USD: 'us', GBP: 'uk' }[s.cur] || 'other';
  if (s.qamt) { s.home = s.qamt; s.other = s.qamt; }
  const o = root.querySelector('[data-qo]'); if (o) o.innerHTML = quickOut(s);
}

/* rate watch: sent to the site, which checks the ECB rate each working day */
function onAct(act, s, root, b, CFG) {
  if (act !== 'watch') return false;
  const box = b.closest('[data-watch]'), n = box.querySelector('[data-wn]'), inp = box.querySelector('[data-wt]');
  const c = cur(s), t = parseFloat((inp.value || '').replace(',', '.')), now = 1 / FX(c);
  if (s.example) { n.textContent = 'This is an example. Start your own check to set a rate watch.'; return true; }
  if (!(t > 0) || t > now * 1.5 || t < now * 0.5) { n.textContent = 'Please enter a rate close to today\'s, for example ' + (now * 1.02).toFixed(3) + '.'; return true; }
  if (t <= now) { n.textContent = 'Today\'s rate is already at or above that. A specialist can buy at today\'s rate now.'; return true; }
  b.disabled = true; n.textContent = 'Setting your rate watch...';
  const body = { email: s.email, first: s.first, cur: c, target: t, now: Math.round(now * 10000) / 10000, hp: '', t: 9999 };
  const done = ok => { b.disabled = !!ok; n.innerHTML = ok ? '<b>Done.</b> We will email ' + H.esc(s.email) + ' when ' + H.esc(one(c)) + ' buys €' + t.toFixed(3) + ' or more.' : 'That did not go through. Please try again in a moment.'; };
  if (CFG.mock) { setTimeout(() => done(true), 300); return true; }
  fetch((CFG.rest || '/wp-json/msp/v1/') + 'rate-watch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
    .then(r => r.json().catch(() => ({}))).then(d => done(!!(d && d.ok))).catch(() => done(false));
  return true;
}

T.define({
  id: 'transfer', anchor: 'transfer-check', name: 'Money Transfer Savings Finder', label: 'MONEY TRANSFER SAVINGS FINDER', resultLabel: 'YOUR MONEY TRANSFER',
  category: 'MONEY TRANSFER', heroImg: 'TRF-01-hero.jpg', guideCover: 'MSP-guide-money.jpg', goLine: 'Here is what your transfer really costs.', heroPos: '30% 50%', resultPos: '30% 50%',
  askResult: ['What is a forward contract?', 'How do I know a currency firm is safe?'],
  heroTitle: 'Keep the Up to 4% Your Bank Takes', startCta: 'Check My Money Transfer', time: 'About 1 minute.',
  ticks: [['See what your bank really charges', 'Most of it is hidden in the exchange rate.'], ['Safely, with regulated specialists', 'How to protect your money and fix your rate.'], ['For a home, living or a purchase', 'From dollars, pounds and other currencies.']],
  cardLine: 'What your bank takes on moving money to Spain, what a regulated specialist would save you, and how to send it safely.', cardCta: 'Check My Money Transfer',
  defaultCall: 'https://scheduler.zoom.us/sandtons/money-transfer-made-simple-spain',
  guideUrl: 'https://sandtons.com/wp-content/uploads/2026/10/Money-Transfer-Made-Simple-October-2026.pdf',
  heroBox, quick, onAct,
  fresh: () => ({ qamt: null, qcur: null, cur: null, what: null, home: null, monthly: null, other: null, when: null, how: null }),
  fromUrl(s, q) { const v = parseInt(q.get('price') || '', 10); if (v > 0 && !s.home) { s.home = v; if (!s.what) s.what = 'home'; } },
  onPick(s, key, v) { if (key === 'from') s.cur = CUR0[v]; },
  steps: [
    { id: 'from', ask: ['Why do banks charge so much to change money?', 'Is it safe to use a currency specialist?'], title: 'Where are you sending from?', sub: 'We compare your bank with a regulated specialist.',
      body: (s, U) => U.from() + (s.from ? U.sub('Your money is in', U.opts('cur', CURS, true)) : ''), ok: s => !!s.from && !!s.cur },
    { id: 'what', ask: ['How do I pay for a home in Spain from abroad?', 'Can I live off money from home?'], title: 'What is the money for?', sub: 'A purchase, living money, or both.', body: (s, U) => U.opts('what', WHAT), ok: s => !!s.what },
    { id: 'amount', ask: ['What does the deposit on a Spanish home cost?', 'How much do I need each month?'], title: 'How much, in euros?', sub: 'What needs to arrive in Spain.',
      body: (s, U) => (s.what === 'home' || s.what === 'both' ? U.sub('For the home, price plus about 10% for taxes and fees', U.money('home', 'In euros', '450,000', [250000, 400000, 600000, 1000000], '€')) : '') +
        (s.what === 'living' || s.what === 'both' ? U.sub('Living money each month', U.money('monthly', 'In euros', '3,000', [2000, 3000, 5000], '€')) : '') +
        (s.what === 'other' ? U.sub('The purchase', U.money('other', 'In euros', '40,000', [20000, 40000, 100000], '€')) : ''),
      ok: s => (s.what === 'home' ? s.home > 0 : s.what === 'living' ? s.monthly > 0 : s.what === 'both' ? s.home > 0 && s.monthly > 0 : s.other > 0) },
    { id: 'when', ask: ['When should I fix my exchange rate?', 'What is a limit order?'], title: 'When do you need it?', sub: 'The longer the wait, the more the rate can move.', body: (s, U) => U.opts('when', WHEN, true) + U.sub('How do you send money abroad now?', U.opts('how', HOW, true)), ok: s => !!s.when && !!s.how }
  ],
  analyse,
  examples: [
    { name: 'Ryan and Megan', who: 'From Vancouver, a finca near Ronda', img: 'MSP-20-persona-ryan-megan.jpg?v=84', st: { from: 'other', cur: 'CAD', what: 'home', home: 760000, when: 'later', how: 'unsure' } },
    { name: 'Rick and Donna', who: 'From Scottsdale, a villa and living money', img: 'MSP-10-persona-rick-donna.jpg?v=84', st: { from: 'us', cur: 'USD', what: 'both', home: 1030000, monthly: 4500, when: 'later', how: 'bank' } },
    { name: 'Mike and Jenni', who: 'From Bristol, a home in Estepona', img: 'MSP-02-persona-mike-jenni.jpg?v=84', st: { from: 'uk', cur: 'GBP', what: 'home', home: 490000, when: 'soon', how: 'bank' } },
    { name: 'Kevin and Laura', who: 'From Calgary, an off-plan home in stages', img: 'MSP-19-persona-kevin-laura.jpg?v=84', st: { from: 'other', cur: 'CAD', what: 'home', home: 587000, when: 'soon', how: 'bank' } },
    { name: 'Jason', who: 'From Seattle, living money each month', img: 'MSP-18-persona-jason.jpg?v=84', st: { from: 'us', cur: 'USD', what: 'living', monthly: 2500, when: 'now', how: 'app' } },
    { name: 'Tom and Claire', who: 'From Guildford, a year of rent, then a home', img: 'MSP-12-persona-tom-claire.jpg?v=84', st: { from: 'uk', cur: 'GBP', what: 'both', home: 598000, monthly: 3500, when: 'later', how: 'bank' } }
  ]
});
})();
