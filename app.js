{
const $ = q => document.querySelector(q), KEY = 'mealplan.v1';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const state = { who: 0, got: {}, people: [
  { name: 'Shake mornings', morning: 'shake', portion: 1 },
  { name: 'Oats mornings', morning: 'oats', portion: 1 },
] };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

// Ticks used to be stored by week number. Keep them, stored by the week's Monday.
['2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25'].forEach((w, i) => { if (state.got[i]) { state.got[w] ||= state.got[i]; delete state.got[i]; } });
if (state.got.pantry) { state.got['pantry-2027-01'] ||= state.got.pantry; delete state.got.pantry; }

// Opens on today. Before the plan starts that is the first day, and after it ends the last.
const today = iso(new Date()), first = DAYS[0], end = DAYS[DAYS.length - 1];
const start = DAYS.includes(today) ? today : DAYS.filter(d => d <= today).pop() || first;
let day = start;
const n = Math.round, me = () => state.people[state.who];
const PORTIONS = [[0.85, 'Light'], [1, 'Standard'], [1.15, '15% larger'], [1.3, '30% larger'], [1.45, '45% larger']];

const macRow = m => `<span class="mac"><span><i style="background:var(--protein)"></i><b>${n(m.protein)} g</b> protein</span><span><i style="background:var(--carbs)"></i><b>${n(m.carbs)} g</b> carbs</span><span><i style="background:var(--fat)"></i><b>${n(m.fat)} g</b> fat</span><span><b>${n(m.fiber)} g</b> fiber</span></span>`;
const ingredients = (eat, scale) => `<ul class="ing">${Object.keys(eat).map(k => `<li><span>${FOODS[k].name}</span><b>${amount(k, eat[k] * scale, true)}<small>${n(eat[k] * scale)} ${k === 'milk' ? 'ml' : 'g'}</small></b></li>`).join('')}</ul>`;
const steps = s => `<ol>${s.map(x => `<li>${x}</li>`).join('')}</ol>`;
const who = () => `<div class="top"><div class="seg" role="group" aria-label="Whose plan">${state.people.map((p, i) => `<button data-who="${i}" aria-pressed="${i === state.who}">${esc(p.name)}</button>`).join('')}</div><button class="plain" data-people>Goals</button></div>`;
const share = () => state.people.reduce((s, p) => s + p.portion, 0) / state.people.length;
const cookOf = (d, slot, id) => COOKS.filter(c => c.dish === id && (c.date < d || c.date === d && (c.when === slot || c.when === 'Bulk cook'))).sort((a, b) => a.date < b.date ? -1 : 1).pop();

function dayView() {
  const w = WEEKS[weekOf(day)], p = dayPlan(day, me()), t = p.total, list = todo(day, state.people), at = DAYS.indexOf(day), goal = target(me()), extra = me().workouts?.includes(DOW(day)), hide = x => x ? '' : 'disabled style="visibility:hidden"';
  const e = [['protein', 4], ['carbs', 4], ['fat', 9]].map(([k, c]) => [k, t[k] * c]), sum = e.reduce((s, x) => s + x[1], 0);
  return `<header><div class="wrap">${who()}
    <div class="top" style="margin:0"><button class="plain" data-go="${DAYS[at - 1]}" ${hide(DAYS[at - 1])}>Previous</button><button class="plain" data-go="${DAYS[at + 1]}" ${hide(DAYS[at + 1])}>Next</button></div>
    <div class="week" style="grid-template-columns:repeat(${w.days.length},minmax(0,1fr))">${w.days.map(d => `<a href="#day-${d}" ${d === day ? 'aria-current="date"' : ''} aria-label="${DAY_NAMES[DOW(d)]}, ${short(d)}">${DAY_NAMES[DOW(d)].slice(0, 3)}<b>${toDate(d).getDate()}</b></a>`).join('')}</div>
    <div class="hero"><div><h1>${DAY_NAMES[DOW(day)]}, ${short(day)}</h1><div class="kcal">${n(t.kcal).toLocaleString('en-US')}</div><p>calories for the day. ${goal ? `Your target is about ${round10(goal.kcal + (extra ? macros(WORKOUT.eat).kcal : 0))}${extra ? ', with the workout extra' : ''}.` : `Dinner is ${DISHES[DINNER[day]].short.replace(/^./, c => c.toLowerCase())}.`}</p></div>${plate(DISHES[DINNER[day]])}</div>
  </div></header>
  ${today > end ? `<section class="todo"><div class="wrap"><h2>The plan ended on ${short(end)}</h2><p>Add the next month to weeks.js to carry on.</p></div></section>` : ''}
  ${list.length ? `<section class="todo"><div class="wrap"><h2>To do today</h2><ul>${list.map(x => x.cook ? `<li>${x.cook.when === 'Bulk cook' ? 'Bulk cook' : `Cook for ${x.cook.when.toLowerCase()}`}: <a href="#recipe-${x.cook.dish}-${x.cook.n}">${DISHES[x.cook.dish].name}</a>, ${x.cook.n} portions. Covers ${x.cook.feeds}.</li>` : `<li>${x.text}.</li>`).join('')}</ul></div></section>` : ''}
  <div class="wrap totals"><div class="bar" aria-hidden="true">${e.map(([k, v]) => `<i style="background:var(--${k});width:${v / sum * 100}%"></i>`).join('')}</div>
    <dl class="nums">${['protein', 'carbs', 'fat', 'fiber'].map(k => `<div><dt>${k === 'fiber' ? '' : `<i style="background:var(--${k})"></i>`}${k[0].toUpperCase() + k.slice(1)}</dt><dd>${n(t[k])} g</dd></div>`).join('')}</dl></div>
  <div class="wrap meals">${p.meals.map(m => {
    const c = m.id && cookOf(day, m.slot, m.id);
    const src = c ? (c.date === day ? 'cook today' : plus(c.date, 4) === day ? 'from the freezer' : `made ${DAY_NAMES[DOW(c.date)]}`) : '';
    return `<details><summary><small>${m.slot}${src ? `, ${src}` : ''}</small><h3>${m.name}</h3><span class="e"><b>${n(m.m.kcal)}</b>calories</span>${macRow(m.m)}</summary>
      <div class="open"><div><h4>In your portion</h4>${ingredients(m.eat, m.scale)}</div>${m.steps ? `<div><h4>How to make it</h4>${steps(m.steps)}${c ? `<p style="margin-top:14px"><a class="btn" href="#recipe-${m.id}-${c.n}">See amounts for ${c.n} portions</a></p>` : ''}</div>` : ''}</div></details>`;
  }).join('')}</div>
  <p class="wrap note">Numbers are estimates from typical food values, using raw meat and dry grain weights. Check your own labels, especially meatballs, tortillas and protein powder. Goals changes the size of lunch and dinner.</p>`;
}

const average = (month, p) => { const d = DAYS.filter(x => x.startsWith(month)); return n(d.reduce((a, x) => a + dayPlan(x, p).total.kcal, 0) / d.length / 10) * 10; };
function monthView(month) {
  const cur = today.slice(0, 7), old = MONTHS.filter(m => m < cur && m !== month), next = MONTHS.filter(m => m >= cur || m === month);
  return `<header><div class="wrap">${who()}<div class="head"><h1>${monthName(month)}</h1><p>About ${average(month, me()).toLocaleString('en-US')} calories a day on average. Tap a day to open it.</p>
    ${next.length > 1 ? `<nav class="pick" aria-label="Month">${next.map(m => `<a href="#month-${m}" ${m === month ? 'aria-current="page"' : ''}>${monthName(m)}</a>`).join('')}</nav>` : ''}</div></div></header>
  <div class="wrap month">${WEEKS.map(w => [w, w.days.filter(d => d.startsWith(month))]).filter(x => x[1].length).map(([w, days]) => `<section><h2>${w.label}</h2>${days.map(d => {
    const c = COOKS.filter(x => x.date === d);
    return `<a class="row" href="#day-${d}" ${d === today ? 'aria-current="date"' : ''}><span class="d">${DAY_NAMES[DOW(d)].slice(0, 3)}<b>${toDate(d).getDate()}</b></span><span><p><small>Lunch</small>${DISHES[LUNCH[d]].short}</p><p><small>Dinner</small>${DISHES[DINNER[d]].short}</p>${c.length ? `<span class="tag">${c.some(x => x.when === 'Bulk cook') ? 'Bulk cook' : 'Cook'}</span>` : ''}</span><span class="k">${n(dayPlan(d, me()).total.kcal).toLocaleString('en-US')}<br>cal</span></a>`;
  }).join('')}</section>`).join('')}${old.length ? `<section><h2>Earlier months</h2>${old.reverse().map(m => `<a class="past" href="#month-${m}">${monthName(m)}</a>`).join('')}</section>` : ''}</div>`;
}

function shopView(i) {
  const items = shopping(i, state.people), aisles = ['Fruit', 'Vegetables', 'Meat and fish', 'Dairy and eggs', 'Grains, beans and pantry', 'Snacks and nuts'];
  const w = WEEKS[i], month = w.days[0].slice(0, 7), pk = `pantry-${month}`, got = state.got[w.start] ||= {}, pantry = state.got[pk] ||= {};
  // Week buttons: this month's weeks, plus one either side.
  const near = WEEKS.map((x, k) => k).filter(k => [k - 1, k, k + 1].some(q => WEEKS[q]?.days[0].startsWith(month)));
  const done = items.filter(x => got[x.id]).length;
  const row = (key, id, on, name, amt, sub) => `<label><input type="checkbox" id="s-${key}-${id}" data-list="${key}" data-item="${esc(id)}" ${on ? 'checked' : ''}><span>${name}${sub ? `<small>${sub}</small>` : ''}</span><b>${amt}</b></label>`;
  return `<header><div class="wrap"><div class="head"><h1>Shopping, ${w.label}</h1><p>${w.bulk ? `Shop by Saturday, ${short(plus(w.start, -2))}. The bulk cook is on Sunday.` : `Shop by ${DAY_NAMES[DOW(plus(w.days[0], -1))]}, ${short(plus(w.days[0], -1))}.`} Amounts are for both of you.</p>
    <nav class="pick" aria-label="Week">${near.map(k => `<a href="#shopping-${WEEKS[k].start}" ${k === i ? 'aria-current="page"' : ''}>${WEEKS[k].label}</a>`).join('')}</nav>
    <div class="prog"><i id="prog" style="width:${done / items.length * 100}%"></i></div><p id="count">${done} of ${items.length} in the basket or at home</p></div></div></header>
  <div class="wrap shop"><div class="cols">${aisles.map(a => { const l = items.filter(x => x.aisle === a).sort((x, y) => x.name.localeCompare(y.name)); return l.length ? `<section><h2>${a}</h2>${l.map(x => row(w.start, x.id, got[x.id], x.name, x.amount, i < 2 && x.own ? 'On your list at home, check the amount' : '')).join('')}</section>` : ''; }).join('')}
    <section><h2>Seasonings for ${monthName(month).split(' ')[0]}</h2>${PANTRY.map(x => row(pk, x, pantry[x], x, '')).join('')}</section></div>
    <button class="btn" data-clear="${w.start}">Untick this week</button></div>`;
}

const recipesView = () => `<header><div class="wrap"><div class="head"><h1>Recipes</h1><p>Every lunch and dinner, with macros for one standard portion.</p></div></div></header>
  <div class="wrap cards">${Object.keys(DISHES).sort((a, b) => DISHES[a].name.localeCompare(DISHES[b].name)).map(k => { const m = macros(DISHES[k].eat); return `<a href="#recipe-${k}">${plate(DISHES[k])}<h3>${DISHES[k].name}</h3><p>${n(m.kcal)} calories, ${n(m.protein)} g protein</p></a>`; }).join('')}</div>`;

function recipeView(id, count) {
  const x = DISHES[id], m = macros(x.eat), c = COOKS.filter(k => k.dish === id);
  count = count || c[0]?.n || 4;
  return `<header><div class="wrap"><div class="hero"><div><button class="plain" data-back style="padding:0">Back</button><h1 style="font-size:clamp(28px,7vw,42px)">${x.name}</h1><p style="margin-top:10px">${n(m.kcal)} calories in a standard portion</p></div>${plate(x)}</div></div></header>
  <div class="wrap totals"><dl class="nums">${['protein', 'carbs', 'fat', 'fiber'].map(k => `<div><dt>${k[0].toUpperCase() + k.slice(1)}</dt><dd>${n(m[k])} g</dd></div>`).join('')}</dl></div>
  <div class="wrap recipe"><section><h2>For ${count} portions</h2><nav class="seg" style="margin:12px 0;width:max-content;max-width:100%" aria-label="Portions">${[2, 4, 6, 8].map(k => `<button data-count="${k}" data-id="${id}" aria-pressed="${k === count}">${k}</button>`).join('')}</nav>${ingredients(x.eat, count * share())}</section>
  <section><h2>Method</h2>${steps(x.steps)}${c.length ? `<p style="margin-top:16px">Cooked on ${c.map(k => `<a style="color:var(--link)" href="#day-${DAYS.includes(k.date) ? k.date : first}">${short(k.date)}</a>`).join(', ')}.</p>` : ''}</section></div>`;
}

const round10 = x => (n(x / 10) * 10).toLocaleString('en-US');
// Average for the month shown, leaving workout extras out so it compares with the target.
const base = (p, v) => average(day.slice(0, 7), { ...p, portion: v, workouts: [] });
const formPerson = i => {
  const v = k => $(`#${k}-${i}`).value, ft = +v('feet'), inch = +v('inches');
  return { name: v('name').trim() || state.people[i].name, morning: v('morning'), portion: +v('portion'), age: +v('age') || '', sex: v('sex'),
    height: ft ? ft * 12 + inch : '', weight: +v('weight') || '', goal: +v('goal') || '', log: state.people[i].log || [],
    workouts: [0, 1, 2, 3, 4, 5, 6].filter(d => $(`#w-${i}-${d}`).checked) };
};
function showTarget(i) {
  const p = formPerson(i), t = target(p), sizes = PORTIONS.map(([v, l]) => [v, l, base(p, v)]);
  const best = t && sizes.reduce((a, b) => Math.abs(b[2] - t.kcal) < Math.abs(a[2] - t.kcal) ? b : a);
  $(`#portion-${i}`).innerHTML = sizes.map(([v, l, k]) => `<option value="${v}" ${v === p.portion ? 'selected' : ''}>${l}, ${k.toLocaleString('en-US')} calories${best && best[0] === v ? ' (best fit)' : ''}</option>`).join('');
  $(`#target-${i}`).textContent = !t ? 'Fill in all the body details to see a calorie target.'
    : t.low ? 'That goal is below the healthy weight range for this height, so no weight-loss target is shown.'
    : `Burns about ${round10(t.burn)} a day with walking. ${t.lose ? `Target about ${round10(t.kcal)} to lose roughly ${((t.burn - t.kcal) / 500).toFixed(1).replace('.0', '')} lb a week.` : `Target about ${round10(t.kcal)} to stay at this weight.`} Best fit is ${best[1].toLowerCase()}.`;
}
function peopleDialog() {
  const d = $('#people'), num = (k, i, label, val, min, max) => `<label for="${k}-${i}">${label}<input id="${k}-${i}" type="number" inputmode="decimal" min="${min}" max="${max}" step="any" value="${esc(val ?? '')}"></label>`;
  d.innerHTML = `<form method="dialog"><h2 id="people-title">Goals and portions</h2><p style="margin:8px 0 16px">This stays on this phone and is never uploaded.</p>
  ${state.people.map((p, i) => `<fieldset><label for="name-${i}">Name<input id="name-${i}" maxlength="18" value="${esc(p.name)}" autocomplete="off"></label>
    <label for="morning-${i}">Breakfast<select id="morning-${i}"><option value="shake">Protein shake</option><option value="oats" ${p.morning === 'oats' ? 'selected' : ''}>Overnight oats on weekdays</option></select></label>
    <div class="pair">${num('weight', i, 'Weight, lb', p.weight, 66, 700)}${num('goal', i, 'Goal, lb', p.goal, 66, 700)}${num('feet', i, 'Height, ft', p.height ? Math.floor(p.height / 12) : '', 4, 7)}${num('inches', i, 'Height, in', p.height ? p.height % 12 : '', 0, 11.9)}${num('age', i, 'Age', p.age, 18, 100)}
    <label for="sex-${i}">Sex, for the formula<select id="sex-${i}"><option value="">Choose</option><option value="f" ${p.sex === 'f' ? 'selected' : ''}>Female</option><option value="m" ${p.sex === 'm' ? 'selected' : ''}>Male</option></select></label></div>
    <p class="tip" id="target-${i}" aria-live="polite"></p>
    <label for="portion-${i}">Lunch and dinner size, with the daily total<select id="portion-${i}"><option value="${p.portion}" selected></option></select></label>
    <div><b class="lab">Workout days, adds about 300 calories</b><div class="daysel">${DAY_NAMES.map((x, k) => `<label for="w-${i}-${k}"><input type="checkbox" id="w-${i}-${k}" ${p.workouts?.includes(k) ? 'checked' : ''} aria-label="${x}"><span>${x.slice(0, 2)}</span></label>`).join('')}</div></div></fieldset>`).join('')}
  <p class="tip">Go up a size if you are always hungry or lose more than 2 lb a week. Add your weight in Progress about once a month. Do not use this target if you are pregnant or breastfeeding, and ask a doctor first if you have a health condition.</p>
  <div class="acts"><button class="btn" value="save">Save</button> <button class="plain" value="cancel" formnovalidate>Cancel</button></div></form>`;
  state.people.forEach((p, i) => showTarget(i));
  d.returnValue = ''; d.showModal(); d.scrollTop = 0;
}
$('#people').addEventListener('input', e => { const i = e.target.id.match(/-(\d)/)?.[1]; if (i && !/^(name|portion|w)-/.test(e.target.id)) showTarget(+i); });
$('#people').addEventListener('close', e => {
  if (e.target.returnValue !== 'save') return;
  state.people = state.people.map((old, i) => {
    const p = formPerson(i);
    if (p.weight && (p.weight !== old.weight || !p.log.length)) weigh(p, iso(new Date()), p.weight);
    return p;
  });
  save(); render();
});

// One weigh-in per date. The newest one is the weight used for the calorie target.
function weigh(p, date, lb) {
  p.log = [...(p.log || []).filter(x => x.date !== date), { date, lb }].sort((a, b) => a.date < b.date ? -1 : 1);
  p.weight = p.log[p.log.length - 1].lb;
}
const lbs = x => `${+Math.abs(x).toFixed(1)} lb`, moved = x => Math.abs(x) < 0.05 ? 'No change' : `${x < 0 ? 'Down' : 'Up'} ${lbs(x)}`;
const daysApart = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
let note = '';

function progressView() {
  const p = me(), log = p.log || [], a = log[0], z = log[log.length - 1], t = target(p);
  const months = [...new Set(log.map(x => x.date.slice(0, 7)))].map((m, i, all) => {
    const inMonth = log.filter(x => x.date.startsWith(m)), end = inMonth[inMonth.length - 1];
    const from = i ? log.filter(x => x.date.startsWith(all[i - 1])).pop() : inMonth[0];
    return { m, end, change: from === end ? null : end.lb - from.lb };
  }).reverse();
  const prev = log.filter(x => z && daysApart(x.date, z.date) >= 14).pop(), fast = prev && (prev.lb - z.lb) / daysApart(prev.date, z.date) * 7 > 2;
  const head = !z ? 'Weight journey' : a === z ? `${lbs(z.lb)} to start` : moved(z.lb - a.lb).replace('No change', 'Holding steady');
  const togo = z && p.goal ? (z.lb > p.goal ? `${lbs(z.lb - p.goal)} to go to reach ${lbs(p.goal)}.` : `Goal of ${lbs(p.goal)} reached.`) : '';
  return `<header><div class="wrap">${who()}<div class="head"><h1>${head}</h1><p>${z ? `${a === z ? '' : `Now ${lbs(z.lb)}, since ${short(a.date)}, ${a.date.slice(0, 4)}. `}${togo || 'Set a goal weight in Goals to see how far there is to go.'}` : 'Add a first weight to start the record. Once a month is enough.'}</p></div></div></header>
  <form id="weigh" class="todo"><div class="wrap"><h2>Add a weight</h2><div class="add"><label for="lb">Weight, lb<input id="lb" type="number" inputmode="decimal" min="66" max="700" step="0.1" required></label><label for="when">Date<input id="when" type="date" max="${iso(new Date())}" value="${iso(new Date())}" required></label><button class="btn">Save</button></div><p id="note" role="status">${note}</p></div></form>
  <div class="wrap prog-page">
    ${log.length > 1 ? '<section><h2>Weight over time</h2><svg id="chart" role="img" aria-label="Line chart of every weight, listed below"></svg></section>' : ''}
    ${fast ? '<p class="tip">The recent drop is faster than 2 lb a week. Consider going up a portion size in Goals.</p>' : ''}
    ${months.length ? `<section><h2>Month by month</h2>${months.map(x => `<div class="mrow"><span><b>${monthName(x.m)}</b><small>Last weight ${short(x.end.date)}</small></span><span><b>${lbs(x.end.lb)}</b><small>${x.change === null ? 'Starting weight' : moved(x.change)}</small></span></div>`).join('')}
      ${t ? `<p class="tip" style="margin-top:14px">At ${lbs(p.weight)}, the calorie target is about ${round10(t.kcal)} a day. Your current size averages ${base(p, p.portion).toLocaleString('en-US')}.</p>` : ''}</section>
    <section><details><summary><h3>All weights</h3></summary>${[...log].reverse().map(x => `<div class="mrow"><span>${short(x.date)}, ${x.date.slice(0, 4)}</span><span>${lbs(x.lb)} <button class="plain" data-drop="${x.date}" aria-label="Remove the weight from ${short(x.date)}">Remove</button></span></div>`).join('')}</details></section>` : ''}
    <section><details><summary><h3>Back up or move to another phone</h3></summary><div class="backup"><p>Weights are saved only on this phone. Copy a backup now and then, and keep it somewhere private such as your notes.</p><button class="btn" type="button" data-copy>Copy backup</button><label for="paste">Paste a backup to restore it. This replaces everything saved here.<textarea id="paste" rows="3" autocomplete="off"></textarea></label><button class="btn" type="button" data-restore>Restore</button><p id="backup-note" role="status"></p></div></details></section>
  </div>`;
}

function drawChart() {
  const svg = $('#chart'); if (!svg) return;
  const p = me(), log = p.log, W = svg.clientWidth, H = 250, L = 42, B = 28, days = Math.max(1, daysApart(log[0].date, log[log.length - 1].date));
  const all = [...log.map(x => x.lb), ...(p.goal ? [p.goal] : [])], step = Math.max(...all) - Math.min(...all) > 25 ? 10 : 5;
  const lo = Math.floor((Math.min(...all) - 1) / step) * step, hi = Math.ceil((Math.max(...all) + 1) / step) * step;
  const x = d => L + 8 + daysApart(log[0].date, d) / days * (W - L - 24), y = v => 12 + (hi - v) / (hi - lo) * (H - B - 12);
  let out = '';
  for (let v = lo; v <= hi; v += step) out += `<path d="M${L} ${y(v)}H${W}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
  if (p.goal) out += `<path d="M${L} ${y(p.goal)}H${W}" stroke="var(--goal)" stroke-width="2" stroke-dasharray="6 5"/><text x="${L + 6}" y="${y(p.goal) - 7}" style="fill:var(--goal);font-weight:700">Goal ${p.goal}</text>`;
  const pts = log.map(q => `${x(q.date).toFixed(1)} ${y(q.lb).toFixed(1)}`);
  out += `<path d="M${pts.join('L')}" fill="none" stroke="var(--protein)" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"/>` + log.map(q => `<circle cx="${x(q.date)}" cy="${y(q.lb)}" r="5" fill="var(--protein)" stroke="var(--bg)" stroke-width="2"><title>${short(q.date)}: ${lbs(q.lb)}</title></circle>`).join('');
  out += `<text x="${L}" y="${H - 5}">${short(log[0].date)}</text><text x="${W - 2}" y="${H - 5}" text-anchor="end">${short(log[log.length - 1].date)}</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = out;
}
addEventListener('resize', drawChart);

document.addEventListener('submit', e => {
  if (e.target.id !== 'weigh') return;
  e.preventDefault();
  const now = iso(new Date()), w = $('#when'), date = w.dataset.edited ? w.value : now, lb = Math.round(+$('#lb').value * 10) / 10, p = me();
  if (date > now) return;
  weigh(p, date, lb); save();
  const t = target(p), fit = t && !t.low && PORTIONS.map(([v, l]) => [v, l, Math.abs(base(p, v) - t.kcal)]).reduce((a, b) => b[2] < a[2] ? b : a);
  note = `Saved ${lbs(lb)} for ${short(date)}.${fit && fit[0] !== p.portion ? ` The best-fitting size is now ${fit[1].toLowerCase()}. You can change it in Goals.` : ''}`;
  render(); note = '';
});
document.addEventListener('input', e => { if (e.target.id === 'when') e.target.dataset.edited = 1; });

// A pasted backup is checked field by field, so a damaged one changes nothing.
function readBackup(text) {
  const b = JSON.parse(text), num = x => typeof x === 'number' && isFinite(x) ? x : '';
  if (!Array.isArray(b.people) || b.people.length !== 2) throw 0;
  const people = b.people.map((p, i) => {
    const log = (Array.isArray(p.log) ? p.log : []).map(x => { if (!/^\d{4}-\d\d-\d\d$/.test(x.date) || !num(x.lb)) throw 0; return { date: x.date, lb: x.lb }; });
    return { name: String(p.name || state.people[i].name).slice(0, 18), morning: p.morning === 'oats' ? 'oats' : 'shake', portion: PORTIONS.some(q => q[0] === p.portion) ? p.portion : 1,
      age: num(p.age), sex: ['f', 'm'].includes(p.sex) ? p.sex : '', height: num(p.height), weight: num(p.weight), goal: num(p.goal), workouts: (Array.isArray(p.workouts) ? p.workouts : []).filter(d => DAY_NAMES[d]), log };
  });
  return { who: b.who === 1 ? 1 : 0, got: b.got && typeof b.got === 'object' ? b.got : {}, people };
}

let last = '';
function render() {
  const [tab, ...rest] = (location.hash.slice(1) || 'day').split('-'), arg = rest.join('-');
  let html, on = tab;
  if (tab === 'month') html = monthView(MONTHS.includes(arg) ? arg : day.slice(0, 7));
  else if (tab === 'shopping') { const i = WEEKS.findIndex(w => w.start === arg); html = shopView(i < 0 ? weekOf(day) : i); }
  else if (tab === 'progress') html = progressView();
  else if (tab === 'recipes') html = recipesView();
  else if (tab === 'recipe' && Object.hasOwn(DISHES, rest[0])) { html = recipeView(rest[0], +rest[1]); on = 'recipes'; }
  else { if (DAYS.includes(arg)) day = arg; html = dayView(); on = 'day'; }
  $('#view').innerHTML = html; drawChart();
  document.querySelectorAll('#tabs a').forEach(x => x.toggleAttribute('aria-current', x.dataset.tab === on));
  const cur = $('.pick [aria-current]'); if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - 60;
  if (last !== location.hash) scrollTo(0, 0);
  last = location.hash;
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.who) { state.who = +d.who; save(); render(); }
  else if (d.go) location.hash = `day-${d.go}`;
  else if (d.count) location.replace(`#recipe-${d.id}-${d.count}`);
  else if ('people' in d) peopleDialog();
  else if (d.drop) { const p = me(); p.log = p.log.filter(x => x.date !== d.drop); p.weight = p.log.length ? p.log[p.log.length - 1].lb : ''; note = `Removed the weight from ${short(d.drop)}.`; save(); render(); note = ''; }
  else if ('copy' in d) { const text = JSON.stringify(state), box = $('#paste'), say = x => $('#backup-note').textContent = x;
    navigator.clipboard.writeText(text).then(() => say('Copied. Paste it somewhere private.'), () => { box.value = text; box.select(); say('Copy the selected text above.'); }); }
  else if ('restore' in d) { try { Object.assign(state, readBackup($('#paste').value)); note = 'Backup restored.'; save(); render(); note = ''; } catch { $('#backup-note').textContent = 'That is not a complete backup, so nothing was changed.'; } }
  else if ('back' in d) history.length > 1 ? history.back() : location.hash = 'recipes';
  else if (d.clear) { state.got[d.clear] = {}; save(); render(); }
});
document.addEventListener('change', e => {
  const { list, item } = e.target.dataset; if (!list) return;
  (state.got[list] ||= {})[item] = e.target.checked; save();
  const all = document.querySelectorAll('[data-list]:not([data-list^=pantry])'), done = [...all].filter(x => x.checked).length;
  $('#prog').style.width = `${done / all.length * 100}%`; $('#count').textContent = `${done} of ${all.length} in the basket or at home`;
});
addEventListener('hashchange', render);
render();
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
}
