/* Simple Monthly Budget: all math runs in the browser; nothing is sent anywhere. */
(() => {
  'use strict';

  const STORE_KEY = 'simple-monthly-budget-v1';
  const HIGH_APR = 8;          // % APR at or above this counts as high-interest debt
  const STARTER_FUND = 1000;   // starter emergency fund before extra debt payments
  const DEBT_SHARE = 0.75;     // share of savings sent to high-interest debt after the starter fund
  const MAX_MONTHS = 600;      // simulation cap: 50 years

  // USDA Food Plans: Cost of Food, U.S. average, October 2026 (monthly $).
  // child: 1y, 2-3, 4-5, 6-8, 9-11 · teen: M12-13, M14-18, F12-13, F14-18 · adult: M19-50, F19-50
  // Thrifty uses 14-19 / 20-50 age bands in its own report.
  const FOOD_PLANS = [
    { key: 'thrifty', name: 'Thrifty', child: [114.2, 172.6, 188.5, 209.3, 242.0], teen: [258.6, 326.5, 223.9, 260.5], adult: [319.1, 254.2] },
    { key: 'low', name: 'Low-cost', child: [165.8, 173.8, 179.5, 262.1, 271.4], teen: [317.2, 323.0, 269.9, 271.4], adult: [318.5, 277.0] },
    { key: 'moderate', name: 'Moderate', child: [186.9, 207.7, 222.4, 305.6, 351.2], teen: [393.5, 403.7, 322.9, 322.7], adult: [398.9, 337.0] },
    { key: 'liberal', name: 'Liberal', child: [227.1, 252.8, 268.8, 357.8, 409.8], teen: [462.0, 475.0, 401.7, 399.8], adult: [486.8, 430.2] },
  ];

  const DEFAULT_EXPENSES = ['Rent', 'Groceries', 'Utilities', 'Water', 'Phone & internet', 'Transportation', 'Insurance'];
  const QUICK_ADD = ['Car payment', 'Gas', 'Subscriptions', 'Childcare', 'Pets', 'Gym', 'Medical'];
  const PER_MONTH = { weekly: 52 / 12, biweekly: 26 / 12, monthly: 1, yearly: 1 / 12 };

  const $ = (id) => document.getElementById(id);
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const money = (n) => usd.format(Math.round(n));
  const pct = (n) => `${Math.round(n * 100)}%`;
  const parseMoney = (s) => { const n = parseFloat(String(s ?? '').replace(/[^0-9.]/g, '')); return Number.isFinite(n) && n > 0 ? n : 0; };
  const prettyNumber = (s) => { const n = parseMoney(s); return n ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : ''; };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 🫘 (Emoji 14) is missing on Windows 10 and older phones: fall back to a drawn bean.
  function emojiSupported(ch) {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 24;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.font = '20px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; x.textBaseline = 'top';
      const draw = (s) => { x.clearRect(0, 0, 24, 24); x.fillText(s, 0, 0); return x.getImageData(0, 0, 24, 24).data.join(); };
      return draw(ch) !== draw('\u{10FFFD}');
    } catch { return false; }
  }
  const BEANS = emojiSupported('🫘') ? '🫘' : '<img class="emo" src="assets/bean.svg" alt="beans">';
  const RICE_BEANS = `🍚${BEANS}`;

  /* ---------- state ---------- */
  const defaults = () => ({
    pay: '', freq: 'monthly', savings: '',
    expenses: DEFAULT_EXPENSES.map((name) => ({ id: uid(), name, amount: '' })),
    debts: [],
    hh: { adults: 1, teens: 0, kids: 0, little: 0 },
    savePct: null, strategy: 'avalanche',
  });
  let state = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && Array.isArray(s.expenses)) return { ...defaults(), ...s, hh: { ...defaults().hh, ...s.hh } };
    } catch { /* ignore broken storage */ }
    return defaults();
  }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode */ } };

  /* ---------- math ---------- */
  function recommendSave(income, leftover) {
    if (leftover <= 0) return 0;
    return Math.min(Math.max(0.2 * income, 0.4 * leftover), 0.7 * leftover);
  }

  const householdSize = (hh) => hh.adults + hh.teens + hh.kids + hh.little;

  function householdFactor(n) {
    if (n <= 1) return 1.2;
    if (n === 2) return 1.1;
    if (n === 3) return 1.05;
    if (n === 4) return 1;
    if (n <= 6) return 0.95;
    return 0.9;
  }

  function groceryPlans(hh) {
    const f = householdFactor(householdSize(hh));
    return FOOD_PLANS.map((p) => ({
      ...p,
      cost: (hh.adults * avg(p.adult) + hh.teens * avg(p.teen)
        + hh.kids * avg(p.child.slice(3)) + hh.little * avg(p.child.slice(0, 3))) * f,
    }));
  }

  // Paying only the minimum on one debt. null = never pays off (or longer than 50 years).
  function minimumOnly(d) {
    let bal = d.balance; const r = d.apr / 1200; let interest = 0;
    if (bal <= 0) return { months: 0, interest: 0 };
    if (d.min <= 0 || d.min <= bal * r + 0.005) return null;
    for (let m = 1; m <= MAX_MONTHS; m++) {
      const i = bal * r; interest += i; bal += i;
      bal -= Math.min(bal, d.min);
      if (bal <= 0.005) return { months: m, interest };
    }
    return null;
  }

  // Month-by-month plan: minimums on everything, freed-up minimums roll over,
  // and once the starter fund exists, 75% of savings goes to high-interest debt.
  function payoffPlan(debts, saveAmt, startSavings, strategy) {
    const list = debts.filter((d) => d.balance > 0).map((d) => ({ ...d, bal: d.balance }));
    if (!list.length) return null;
    const order = (arr) => arr.slice().sort(strategy === 'snowball'
      ? (a, b) => a.bal - b.bal || b.apr - a.apr
      : (a, b) => b.apr - a.apr || a.bal - b.bal);
    let fund = startSavings; let interest = 0;
    for (let m = 1; m <= MAX_MONTHS; m++) {
      let pool = 0;
      for (const d of list) {
        if (d.bal <= 0.005) { pool += d.min; continue; }
        const i = d.bal * d.apr / 1200; interest += i; d.bal += i;
        const p = Math.min(d.bal, d.min); d.bal -= p; pool += d.min - p;
      }
      let remaining = list.filter((d) => d.bal > 0.005);
      if (!remaining.length) return { months: m, interest };
      const high = remaining.filter((d) => d.apr >= HIGH_APR);
      const toDebt = high.length && fund >= STARTER_FUND ? saveAmt * DEBT_SHARE : 0;
      fund += saveAmt - toDebt;
      pool += toDebt;
      for (const d of [...order(high), ...order(remaining.filter((d) => d.apr < HIGH_APR))]) {
        if (pool <= 0) break;
        const p = Math.min(d.bal, pool); d.bal -= p; pool -= p;
      }
      remaining = list.filter((d) => d.bal > 0.005);
      if (!remaining.length) return { months: m, interest };
    }
    return null;
  }

  const monthsFromNow = (n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); };
  function duration(m) {
    const y = Math.floor(m / 12), mo = m % 12;
    const parts = [];
    if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
    if (mo || !y) parts.push(`${mo} mo${mo === 1 ? '' : 's'}`);
    return parts.join(' ');
  }

  /* ---------- rendering: input rows ---------- */
  function moneyInput(value, label, field, placeholder = '0') {
    return `<span class="money"><span class="prefix" aria-hidden="true">$</span><input type="text" inputmode="decimal" autocomplete="off" data-field="${field}" data-money value="${esc(prettyNumber(value))}" placeholder="${placeholder}" aria-label="${esc(label)}"></span>`;
  }

  function expenseRow(e) {
    const li = document.createElement('li');
    li.className = 'row'; li.dataset.id = e.id;
    li.innerHTML = `<input type="text" data-field="name" value="${esc(e.name)}" placeholder="Expense" aria-label="Expense name">
      ${moneyInput(e.amount, `${e.name || 'Expense'} amount per month`, 'amount')}
      <button type="button" class="remove" aria-label="Remove ${esc(e.name || 'expense')}">×</button>`;
    return li;
  }

  function debtRow(d) {
    const li = document.createElement('li');
    li.className = 'row'; li.dataset.id = d.id;
    const n = d.name || 'debt';
    li.innerHTML = `<input class="d-name" type="text" data-field="name" value="${esc(d.name)}" placeholder="e.g. Credit card" aria-label="Debt name">
      ${moneyInput(d.balance, `${n} balance`, 'balance', 'Balance')}
      <span class="pct"><input type="text" inputmode="decimal" autocomplete="off" data-field="apr" value="${esc(d.apr)}" placeholder="APR" aria-label="${esc(n)} interest rate, APR percent"><span class="suffix" aria-hidden="true">%</span></span>
      ${moneyInput(d.min, `${n} minimum monthly payment`, 'min', 'Min / mo')}
      <button type="button" class="remove" aria-label="Remove ${esc(n)}">×</button>`;
    return li;
  }

  function renderLists() {
    const el = $('expense-list'); el.replaceChildren(...state.expenses.map(expenseRow));
    const dl = $('debt-list'); dl.replaceChildren(...state.debts.map(debtRow));
    if (state.debts.length) {
      const head = document.createElement('li');
      head.className = 'debt-head'; head.setAttribute('aria-hidden', 'true');
      head.innerHTML = '<span>Debt</span><span>Balance</span><span>APR</span><span>Minimum</span><span></span>';
      dl.prepend(head);
    }
  }

  // keep screen-reader labels in step with the row's name, without re-rendering (keeps focus)
  function relabel(li, name) {
    const n = name.trim() || 'item';
    const labels = { amount: `${n} amount per month`, balance: `${n} balance`, apr: `${n} interest rate, APR percent`, min: `${n} minimum monthly payment` };
    li.querySelectorAll('input[data-field]').forEach((i) => { if (labels[i.dataset.field]) i.setAttribute('aria-label', labels[i.dataset.field]); });
    li.querySelector('.remove').setAttribute('aria-label', `Remove ${n}`);
  }

  function bindList(listEl, key) {
    listEl.addEventListener('input', (ev) => {
      const li = ev.target.closest('li[data-id]'); if (!li) return;
      const item = state[key].find((x) => x.id === li.dataset.id); if (!item) return;
      item[ev.target.dataset.field] = ev.target.value;
      if (ev.target.dataset.field === 'name') relabel(li, ev.target.value);
      update();
    });
    listEl.addEventListener('focusout', (ev) => {
      if (ev.target.matches('[data-money]')) ev.target.value = prettyNumber(ev.target.value);
    });
    listEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.remove'); if (!btn) return;
      const li = btn.closest('li[data-id]');
      state[key] = state[key].filter((x) => x.id !== li.dataset.id);
      renderLists(); update();
    });
  }

  /* ---------- rendering: results ---------- */
  let lastBand; let lastDebtFree; let bandTimer;

  function bandOf(income, needs) {
    if (income <= 0 || needs <= 0) return null;
    if (needs >= income) return 'over';
    const r = needs / income;
    if (r >= 0.7) return 'high';
    if (r >= 0.5) return 'ok';
    return 'low';
  }

  function update() { save(); compute(); }

  function compute() {
    const income = parseMoney(state.pay) * PER_MONTH[state.freq];
    const savings = parseMoney(state.savings);
    const expenses = state.expenses.map((e) => ({ name: e.name.trim() || 'Expense', amount: parseMoney(e.amount) }));
    const debts = state.debts.map((d) => ({ name: d.name.trim() || 'Debt', balance: parseMoney(d.balance), apr: parseMoney(d.apr), min: parseMoney(d.min) }));
    const billTotal = sum(expenses, (e) => e.amount);
    const debtMins = sum(debts.filter((d) => d.balance > 0), (d) => d.min);
    const needs = billTotal + debtMins;
    const leftover = income - needs;
    const recSave = recommendSave(income, leftover);
    const recPct = leftover > 0 ? recSave / leftover : 0;
    const usePct = state.savePct ?? recPct;
    const saveAmt = leftover > 0 ? leftover * usePct : 0;
    const fun = leftover > 0 ? leftover - saveAmt : 0;

    $('pay-monthly').textContent = income && state.freq !== 'monthly' ? `That's about ${money(income)} a month.` : '';
    $('expense-total').textContent = money(billTotal);

    renderGroceries(expenses);
    const plan = renderDebts(debts, saveAmt, savings);

    const has = income > 0;
    $('results-empty').hidden = has;
    $('results-body').hidden = !has;
    if (!has) { scheduleBand(null); return; }

    const band = bandOf(income, needs);
    $('r-needs').textContent = money(needs);
    $('r-needs-pct').textContent = `${pct(needs / income)} of pay`;
    $('r-save').textContent = money(saveAmt);
    $('r-save-pct').textContent = `${pct(saveAmt / income)} of pay`;
    $('r-fun').textContent = money(fun);
    $('r-fun-week').textContent = `≈ ${money(fun * 12 / 52)} a week`;

    const badge = $('fun-badge');
    badge.hidden = !(band === 'high' || band === 'over' || band === 'low');
    badge.innerHTML = band === 'low' ? '🥳' : RICE_BEANS;

    // bar
    const over = leftover <= 0;
    const w = (n) => `${Math.max(0, Math.min(100, n * 100))}%`;
    const segs = [['bar-needs', over ? 1 : needs / income], ['bar-save', saveAmt / income], ['bar-fun', fun / income]];
    for (const [id, f] of segs) { const el = $(id); el.style.width = w(f); el.textContent = f >= 0.09 ? pct(f) : ''; }
    $('bar').classList.toggle('over', over);
    $('bar').setAttribute('aria-label', over ? `Needs use all of your pay, ${pct(needs / income)}` : `Needs ${pct(needs / income)}, save ${pct(saveAmt / income)}, fun ${pct(fun / income)} of your pay`);

    // mood
    const mood = $('mood');
    mood.className = `mood ${band || ''}`;
    mood.innerHTML = {
      over: `Over budget by ${money(-leftover)} a month. Rice and beans, beans and rice. ${RICE_BEANS}`,
      high: `Rice and beans mode: needs eat ${pct(needs / income)} of your pay. ${RICE_BEANS}`,
      ok: `Pretty normal. Needs are ${pct(needs / income)} of your pay. <span class="nod">🙂</span>`,
      low: `Living large: needs are only ${pct(needs / income)} of your pay. 🎉`,
    }[band] || 'Add your bills to see how the money splits.';

    // slider
    $('slider-block').hidden = leftover <= 0;
    $('save-slider').value = Math.round(usePct * 100);
    $('slider-val').textContent = `${Math.round(usePct * 100)}%`;
    $('slider-reset').hidden = state.savePct === null;

    // savings vs debt split
    const highDebt = debts.some((d) => d.balance > 0 && d.apr >= HIGH_APR);
    let toSavings = saveAmt;
    const split = $('save-split');
    if (highDebt && saveAmt > 0) {
      const steadyDebt = saveAmt * DEBT_SHARE;
      if (savings < STARTER_FUND) {
        const m = Math.ceil((STARTER_FUND - savings) / saveAmt);
        split.innerHTML = `<div class="save-split"><div>To savings<strong>${money(saveAmt)}</strong></div><div>Extra to debt<strong>${money(0)}</strong></div>
          <p class="later">First build a ${money(STARTER_FUND)} starter emergency fund (about ${m} month${m > 1 ? 's' : ''}). After that: ${money(saveAmt - steadyDebt)} to savings and ${money(steadyDebt)} extra to high-interest debt.</p></div>`;
      } else {
        toSavings = saveAmt - steadyDebt;
        split.innerHTML = `<div class="save-split"><div>To savings<strong>${money(toSavings)}</strong></div><div>Extra to debt<strong>${money(steadyDebt)}</strong></div>
          <p class="later">Your starter fund is in place, so 75% of your savings goes to debts at ${HIGH_APR}%+ APR until they're gone.</p></div>`;
      }
    } else split.innerHTML = '';

    // notes
    const notes = [];
    const nr = needs / income;
    if (over) {
      const biggest = [...expenses].sort((a, b) => b.amount - a.amount)[0];
      notes.push(`<li class="bad">You're short ${money(-leftover)} every month.${biggest && biggest.amount ? ` Your biggest bill is ${esc(biggest.name)} (${money(biggest.amount)}).` : ''}</li>`);
    } else if (needs > 0) {
      notes.push(`<li>Needs are ${pct(nr)} of your pay. The 50/30/20 rule aims for 50% or less.${nr > 0.5 ? ' Trimming a bill helps both savings and fun.' : ''}</li>`);
    }
    if (needs > 0) {
      const target = needs * 3;
      if (savings >= target) notes.push(`<li>You already have 3 months of needs saved (${money(target)}). 💪</li>`);
      else if (toSavings > 0 && !over) {
        const m = Math.ceil((target - savings) / toSavings);
        notes.push(`<li>Emergency fund goal: 3 months of needs = ${money(target)}. At ${money(toSavings)}/mo you'll get there in ${duration(m)} (${monthsFromNow(m)}).</li>`);
      }
    }
    if (debtMins > 0) notes.push(`<li>Debt minimums take ${money(debtMins)} a month, included in your needs.</li>`);
    if (plan && plan.months && !over) notes.push(`<li>Debt-free by ${monthsFromNow(plan.months)} on this plan.</li>`);
    if (fun > 0) notes.push(`<li>Fun money is ${money(fun)} a month: dinners out, hobbies, trips, whatever you like. No guilt.</li>`);
    $('notes').innerHTML = notes.join('');

    lastPlan = {
      income, needs, saveAmt, fun, band, over, leftover, savings,
      toSavings: highDebt && saveAmt > 0 && savings >= STARTER_FUND ? toSavings : saveAmt,
      toDebt: highDebt && saveAmt > 0 && savings >= STARTER_FUND ? saveAmt - toSavings : 0,
      bills: expenses.filter((e) => e.amount > 0),
      debts: debts.filter((d) => d.balance > 0),
      debtFree: plan && plan.months ? monthsFromNow(plan.months) : null,
    };
    scheduleBand(band);
  }
  let lastPlan = null;

  function renderGroceries(expenses) {
    const hh = state.hh;
    const people = householdSize(hh);
    const box = $('grocery-bench');
    if (!people) { box.innerHTML = '<p class="bench-verdict">Add at least one person to see the USDA benchmark.</p>'; return; }
    const plans = groceryPlans(hh);
    const groc = sum(expenses.filter((e) => /grocer|food/i.test(e.name)), (e) => e.amount);
    const lo = plans[0].cost * 0.75, hi = plans[3].cost * 1.2;
    const pos = (v) => `${Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100))}%`;
    let here = -1;
    plans.forEach((p, i) => { if (groc >= p.cost) here = i; });

    let verdict;
    if (!groc) verdict = 'Fill in your <strong>Groceries</strong> amount in step 2 to see where you land.';
    else if (here === -1) verdict = `You spend ${money(groc)}, below USDA's Thrifty plan (${money(plans[0].cost)}). That's tight. Rice and beans territory. ${RICE_BEANS}`;
    else if (here === 3) verdict = `You spend ${money(groc)}, ${money(groc - plans[3].cost)} above the Liberal plan. Lots of takeout? 🍣`;
    else verdict = `You spend ${money(groc)}, between the <strong>${plans[here].name}</strong> and <strong>${plans[here + 1].name}</strong> plans.`;

    const ticks = plans.map((p, i) => `<div class="bench-tick" style="left:${pos(p.cost)}"><span style="top:${i % 2 ? 40 : 22}px">${p.name}</span></div>`).join('');
    const you = groc ? `<div class="bench-you" style="left:${pos(groc)}">You ${money(groc)}</div>` : '';
    box.innerHTML = `
      <div class="bench-scale" aria-hidden="true"><div class="bench-track"></div>${ticks}${you}</div>
      <table class="bench-table"><caption class="sr-only">Expected monthly grocery cost for your household</caption><tbody>
        ${plans.map((p, i) => `<tr class="${i === here ? 'here' : ''}"><td>${p.name} plan</td><td>${money(p.cost)}/mo</td></tr>`).join('')}
      </tbody></table>
      <p class="bench-verdict">${verdict}</p>`;
  }

  function renderDebts(debts, saveAmt, savings) {
    const box = $('debt-summary');
    const active = debts.filter((d) => d.balance > 0);
    if (!active.length) { box.innerHTML = ''; lastDebtFree = undefined; return null; }

    const rows = active.map((d) => ({ d, base: minimumOnly(d) }));
    const baseInterest = rows.every((r) => r.base) ? sum(rows, (r) => r.base.interest) : null;
    const plan = payoffPlan(active, saveAmt, savings, state.strategy);
    const neverRows = rows.filter((r) => !r.base);

    const table = `<table class="debt-table"><thead><tr><th>Debt</th><th>Minimum only</th><th>Interest paid</th></tr></thead><tbody>
      ${rows.map(({ d, base }) => `<tr><td>${esc(d.name)} <small>(${d.apr}%)</small></td>${base
        ? `<td>${duration(base.months)}</td><td>${money(base.interest)}</td>`
        : '<td class="never">Never 😬</td><td class="never">∞</td>'}</tr>`).join('')}
    </tbody></table>`;

    let payoff;
    if (plan) {
      const saved = baseInterest !== null ? baseInterest - plan.interest : null;
      const chainsClass = lastDebtFree === false && canAnimate() ? 'chains pop' : 'chains';
      payoff = `<div class="payoff"><p>With this plan you're debt-free in</p>
        <p class="date">${monthsFromNow(plan.months)} <span class="${chainsClass}" aria-hidden="true">🔗💥</span></p>
        <p>${duration(plan.months)} · ${money(plan.interest)} total interest${saved && saved > 1 ? ` · <strong>${money(saved)} less</strong> than paying only the minimums` : ''}${neverRows.length && !baseInterest ? ' · minimums alone would never pay it all off' : ''}</p></div>`;
    } else {
      payoff = '<div class="warn-box">At this rate the debt isn\'t paid off within 50 years. Raise the payments or free up savings to put toward it.</div>';
    }
    lastDebtFree = !!plan;

    box.innerHTML = `<div class="debt-sum">
      <div class="debt-stats"><span>Total owed <strong>${money(sum(active, (d) => d.balance))}</strong></span><span>Minimums <strong>${money(sum(active, (d) => d.min))}</strong>/mo</span></div>
      ${neverRows.length ? `<div class="warn-box">${neverRows.map((r) => esc(r.d.name)).join(', ')}: the minimum doesn't cover the monthly interest, so paying only that never clears the balance.</div>` : ''}
      ${table}
      <div class="strategy" role="radiogroup" aria-label="Which debt gets extra payments first">Extra payments go to:
        <div class="seg">
          <label><input type="radio" name="strategy" value="avalanche" ${state.strategy === 'avalanche' ? 'checked' : ''}><span>Highest interest first</span></label>
          <label><input type="radio" name="strategy" value="snowball" ${state.strategy === 'snowball' ? 'checked' : ''}><span>Smallest balance first</span></label>
        </div></div>
      ${payoff}</div>`;
    return plan;
  }

  /* ---------- fun animations ---------- */
  // Always on, except for people whose device asks for reduced motion (accessibility setting).
  const canAnimate = () => !reduceMotion.matches;

  function scheduleBand(band) {
    clearTimeout(bandTimer);
    if (lastBand === undefined) { lastBand = band; return; } // first paint: no fireworks
    bandTimer = setTimeout(() => {
      if (band === lastBand) return;
      lastBand = band;
      if (band && canAnimate()) celebrate(band);
    }, 600);
  }

  function celebrate(band) {
    if (band === 'high' || band === 'over') {
      riceAndBeans();
      caption(`Rice and beans, beans and rice. ${RICE_BEANS}`);
      if (band === 'over') retrigger($('result-card'), 'shake');
    } else if (band === 'low') {
      confetti();
      retrigger($('r-fun'), 'bounce');
      caption('Treat yourself (responsibly). 🎉');
    } else {
      const nod = $('mood').querySelector('.nod');
      if (nod) retrigger(nod, 'nod');
    }
  }

  function retrigger(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  const rand = (a, b) => a + Math.random() * (b - a);

  function spawn(make, count, life) {
    const fx = $('fx');
    const nodes = Array.from({ length: count }, (_, i) => make(i));
    fx.append(...nodes);
    setTimeout(() => nodes.forEach((n) => n.remove()), life);
  }

  function riceAndBeans() {
    spawn((i) => {
      const s = document.createElement('span');
      s.className = 'drop';
      s.innerHTML = i % 2 ? BEANS : '🍚';
      s.style.left = `${rand(0, 96)}vw`;
      s.style.setProperty('--dur', `${rand(1.3, 2.4)}s`);
      s.style.setProperty('--delay', `${rand(0, 1.5)}s`);
      s.style.setProperty('--pile', `${rand(0, 70)}px`);
      s.style.setProperty('--spin', `${rand(-220, 220)}deg`);
      return s;
    }, 46, 7500);
  }

  function confetti() {
    const r = $('fun-box').getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const emoji = ['🎉', '💸', '🥳', '🍣', '✨', '🎊'];
    spawn((i) => {
      const s = document.createElement('span');
      s.className = 'confetti';
      s.textContent = emoji[i % emoji.length];
      s.style.left = `${cx - 14}px`; s.style.top = `${cy - 14}px`;
      s.style.setProperty('--dx', `${rand(-280, 280)}px`);
      s.style.setProperty('--dy', `${rand(-320, 140)}px`);
      s.style.setProperty('--spin', `${rand(-360, 360)}deg`);
      s.style.setProperty('--delay', `${rand(0, 0.25)}s`);
      return s;
    }, 36, 2400);
  }

  function caption(text) {
    $('fx').querySelectorAll('.caption-pop').forEach((n) => n.remove());
    spawn(() => { const c = document.createElement('div'); c.className = 'caption-pop'; c.innerHTML = text; return c; }, 1, 3400);
  }

  /* ---------- save the plan as an image ---------- */
  const IMG = { w: 600, pad: 24, scale: 2, paper: '#f7f2e8', card: '#fffdf8', ink: '#231f1a', muted: '#6b635a', line: '#d9cfbf', seal: '#7a1f1f', link: '#9e2a2b', needs: '#6b635a', save: '#3f6f4a', fun: '#b06d12', warnBg: '#f6e4dc', okBg: '#e9efe2' };
  const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  const MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';

  function wrapText(ctx, text, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    for (const w of words) {
      const t = line ? `${line} ${w}` : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }

  // Draws the plan; returns the height used. Called once to measure, once to paint.
  function drawPlan(ctx, p, icon) {
    const { w, pad } = IMG; const inner = w - pad * 2;
    const font = (size, weight = 400, fam = SANS) => { ctx.font = `${weight} ${size}px ${fam}`; };
    ctx.textBaseline = 'alphabetic';

    // background + top bar
    ctx.fillStyle = IMG.paper; ctx.fillRect(0, 0, w, 4000);
    ctx.fillStyle = IMG.card; ctx.fillRect(0, 0, w, 54);
    ctx.fillStyle = IMG.seal; ctx.fillRect(0, 54, w, 2);
    if (icon) ctx.drawImage(icon, pad, 12, 30, 30);
    font(16, 700); ctx.fillStyle = IMG.ink; ctx.textAlign = 'left'; ctx.fillText('Simple Monthly Budget', pad + 40, 33);
    font(11, 400, MONO); ctx.fillStyle = IMG.muted; ctx.textAlign = 'right';
    ctx.fillText(new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), w - pad, 32);
    ctx.textAlign = 'left';

    let y = 98;
    font(30, 800); ctx.fillStyle = IMG.ink; ctx.fillText('My monthly plan', pad, y);
    y += 28; font(15); ctx.fillStyle = IMG.muted; ctx.fillText(`Take-home pay: ${money(p.income)} a month`, pad, y);

    // three big numbers
    y += 20; const gap = 10; const bw = (inner - gap * 2) / 3; const bh = 86;
    const boxes = [['Needs', p.needs, IMG.ink, IMG.needs, `${pct(p.needs / p.income)} of pay`],
      ['Save', p.saveAmt, IMG.save, IMG.save, `${pct(p.saveAmt / p.income)} of pay`],
      ['Fun', p.fun, IMG.fun, IMG.fun, `≈ ${money(p.fun * 12 / 52)} a week`]];
    boxes.forEach(([label, val, color, accent, sub], i) => {
      const x = pad + i * (bw + gap);
      roundRect(ctx, x, y, bw, bh, 8, IMG.card, IMG.line);
      ctx.fillStyle = accent; ctx.fillRect(x + 1, y, bw - 2, 3);
      font(11, 400, MONO); ctx.fillStyle = IMG.muted; ctx.fillText(label, x + 12, y + 22);
      font(26, 800); ctx.fillStyle = color; ctx.fillText(money(val), x + 12, y + 54);
      font(10.5, 400, MONO); ctx.fillStyle = IMG.muted; ctx.fillText(sub, x + 12, y + 73);
    });
    y += bh + 16;

    // stacked bar
    const barH = 26;
    ctx.save(); ctx.beginPath(); ctx.roundRect(pad, y, inner, barH, 6); ctx.clip();
    ctx.fillStyle = IMG.card; ctx.fillRect(pad, y, inner, barH);
    const parts = p.over ? [[1, IMG.link, '']] : [[p.needs / p.income, IMG.needs], [p.saveAmt / p.income, IMG.save], [p.fun / p.income, IMG.fun]];
    let bx = pad; font(11, 400, MONO); ctx.textAlign = 'center';
    for (const [f, color] of parts) {
      const pw = inner * Math.max(0, Math.min(1, f));
      ctx.fillStyle = color; ctx.fillRect(bx, y, pw, barH);
      if (f >= 0.09) { ctx.fillStyle = '#fffdf8'; ctx.fillText(pct(f), bx + pw / 2, y + 17); }
      bx += pw;
    }
    ctx.restore(); ctx.textAlign = 'left';
    y += barH + 18;

    // mood
    const moodText = {
      over: `Over budget by ${money(-p.leftover)} a month. Rice and beans, beans and rice. 🍚`,
      high: `Rice and beans mode: needs eat ${pct(p.needs / p.income)} of my pay. 🍚`,
      ok: `Pretty normal: needs are ${pct(p.needs / p.income)} of my pay. 🙂`,
      low: `Living large: needs are only ${pct(p.needs / p.income)} of my pay. 🎉`,
    }[p.band];
    if (moodText) {
      font(15, 700); const lines = wrapText(ctx, moodText, inner - 28); const mh = 18 + lines.length * 21;
      const bad = p.band === 'high' || p.band === 'over';
      roundRect(ctx, pad, y, inner, mh, 6, bad ? IMG.warnBg : p.band === 'low' ? IMG.okBg : IMG.card, null);
      ctx.fillStyle = bad ? IMG.seal : p.band === 'low' ? IMG.save : IMG.line; ctx.fillRect(pad, y, 3, mh);
      ctx.fillStyle = bad ? IMG.link : p.band === 'low' ? IMG.save : IMG.ink;
      lines.forEach((l, i) => ctx.fillText(l, pad + 16, y + 25 + i * 21));
      y += mh + 14;
    }

    // savings split + debt-free date
    font(14); ctx.fillStyle = IMG.ink;
    const facts = [];
    if (p.toDebt > 0) facts.push(`Savings split: ${money(p.toSavings)} to savings, ${money(p.toDebt)} extra to debt`);
    if (p.debtFree && !p.over) facts.push(`Debt-free by ${p.debtFree} 🔗💥`);
    for (const f of facts) { for (const l of wrapText(ctx, f, inner)) { ctx.fillText(l, pad, y + 6); y += 20; } }
    if (facts.length) y += 10;

    // bills table
    const rows = [...p.bills.map((b) => [b.name, b.amount]), ...p.debts.filter((d) => d.min > 0).map((d) => [`${d.name} (minimum)`, d.min])];
    if (rows.length) {
      y += 8; font(15, 700); ctx.fillStyle = IMG.ink; ctx.fillText('Monthly bills', pad, y + 8); y += 18;
      font(14);
      for (const [name, amt] of rows) {
        ctx.fillStyle = IMG.line; ctx.fillRect(pad, y, inner, 1);
        ctx.fillStyle = IMG.ink; ctx.textAlign = 'left';
        let label = name; while (ctx.measureText(label).width > inner - 110 && label.length > 4) label = `${label.slice(0, -2)}…`;
        ctx.fillText(label, pad, y + 20);
        ctx.textAlign = 'right'; ctx.fillText(money(amt), w - pad, y + 20); ctx.textAlign = 'left';
        y += 28;
      }
      ctx.fillStyle = IMG.ink; ctx.fillRect(pad, y, inner, 1.5);
      font(14, 700); ctx.fillText('Total needs', pad, y + 21);
      ctx.textAlign = 'right'; ctx.fillText(money(p.needs), w - pad, y + 21); ctx.textAlign = 'left';
      y += 34;
    }

    // footer
    y += 8; ctx.fillStyle = IMG.line; ctx.fillRect(pad, y, inner, 1);
    font(10.5, 400, MONO); ctx.fillStyle = IMG.muted;
    ctx.fillText('cghyzel.github.io/budget-calculator · a rule-of-thumb plan, not financial advice', pad, y + 22);
    return y + 38;
  }

  async function saveImage() {
    const p = lastPlan; const status = $('export-status');
    if (!p || !p.income) return;
    status.textContent = 'Drawing…';
    try {
      let icon = null;
      try { icon = new Image(); icon.src = 'assets/icon.svg'; await icon.decode(); } catch { icon = null; }
      const measure = document.createElement('canvas').getContext('2d');
      const h = Math.ceil(drawPlan(measure, p, null));
      const canvas = document.createElement('canvas');
      canvas.width = IMG.w * IMG.scale; canvas.height = h * IMG.scale;
      const ctx = canvas.getContext('2d'); ctx.scale(IMG.scale, IMG.scale);
      drawPlan(ctx, p, icon);
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      const name = `monthly-plan-${new Date().toISOString().slice(0, 10)}.png`;
      const file = new File([blob], name, { type: 'image/png' });
      const phone = window.matchMedia('(pointer: coarse)').matches;
      if (phone && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'My monthly plan' });
        status.textContent = 'Shared ✓';
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = name;
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        status.textContent = `Saved ${name} ✓`;
      }
    } catch (err) {
      status.textContent = err?.name === 'AbortError' ? '' : "Couldn't save the image. Try again?";
    }
  }

  /* ---------- wiring ---------- */
  function renderAll() {
    $('pay').value = prettyNumber(state.pay);
    $('current-savings').value = prettyNumber(state.savings);
    document.querySelectorAll('input[name=freq]').forEach((r) => { r.checked = r.value === state.freq; });
    $('hh-adults').value = state.hh.adults; $('hh-teens').value = state.hh.teens; $('hh-kids').value = state.hh.kids; $('hh-little').value = state.hh.little;
    renderLists();
    compute();
  }

  $('pay').addEventListener('input', (e) => { state.pay = e.target.value; update(); });
  $('current-savings').addEventListener('input', (e) => { state.savings = e.target.value; update(); });
  for (const id of ['pay', 'current-savings']) $(id).addEventListener('blur', (e) => { e.target.value = prettyNumber(e.target.value); });
  document.querySelectorAll('input[name=freq]').forEach((r) => r.addEventListener('change', () => { state.freq = r.value; update(); }));

  const hhKeys = { 'hh-adults': 'adults', 'hh-teens': 'teens', 'hh-kids': 'kids', 'hh-little': 'little' };
  for (const [id, key] of Object.entries(hhKeys)) {
    $(id).addEventListener('input', (e) => {
      const n = Math.max(0, Math.min(12, Math.floor(Number(e.target.value) || 0)));
      state.hh[key] = n; update();
    });
  }

  bindList($('expense-list'), 'expenses');
  bindList($('debt-list'), 'debts');

  $('add-expense').addEventListener('click', () => {
    state.expenses.push({ id: uid(), name: '', amount: '' });
    renderLists(); update();
    $('expense-list').lastElementChild.querySelector('input').focus();
  });
  const chips = $('quick-chips');
  chips.innerHTML = QUICK_ADD.map((n) => `<button type="button" class="chip" data-name="${esc(n)}">+ ${esc(n)}</button>`).join('');
  chips.addEventListener('click', (e) => {
    const c = e.target.closest('.chip'); if (!c) return;
    state.expenses.push({ id: uid(), name: c.dataset.name, amount: '' });
    renderLists(); update();
    $('expense-list').lastElementChild.querySelector('[data-money]').focus();
  });
  $('add-debt').addEventListener('click', () => {
    state.debts.push({ id: uid(), name: '', balance: '', apr: '', min: '' });
    renderLists(); update();
    $('debt-list').lastElementChild.querySelector('input').focus();
  });
  $('debt-summary').addEventListener('change', (e) => {
    if (e.target.name !== 'strategy') return;
    state.strategy = e.target.value; update();
    $('debt-summary').querySelector('input[name=strategy]:checked')?.focus();
  });

  $('save-image').addEventListener('click', saveImage);
  $('save-slider').addEventListener('input', (e) => { state.savePct = Number(e.target.value) / 100; update(); });
  $('slider-reset').addEventListener('click', () => { state.savePct = null; update(); $('save-slider').focus(); });

  $('clear-all').addEventListener('click', () => {
    if (!confirm('Clear everything and start over?')) return;
    state = defaults(); save(); lastBand = undefined; lastDebtFree = undefined; renderAll();
  });

  renderAll();

  // exposed for quick checks in the console
  window.budgetMath = { recommendSave, minimumOnly, payoffPlan, groceryPlans, householdFactor };
})();
