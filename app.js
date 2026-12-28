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
const PORTIONS = [[0.85, 'Light'], [1, 'Standard'], [1.15, 'Larger'], [1.3, 'Largest']];

const macRow = m => `<span class="mac"><span><i style="background:var(--protein)"></i><b>${n(m.protein)} g</b> protein</span><span><i style="background:var(--carbs)"></i><b>${n(m.carbs)} g</b> carbs</span><span><i style="background:var(--fat)"></i><b>${n(m.fat)} g</b> fat</span><span><b>${n(m.fiber)} g</b> fiber</span></span>`;
const ingredients = (eat, scale) => `<ul class="ing">${Object.keys(eat).map(k => `<li><span>${FOODS[k].name}</span><b>${amount(k, eat[k] * scale, true)}<small>${n(eat[k] * scale)} ${k === 'milk' ? 'ml' : 'g'}</small></b></li>`).join('')}</ul>`;
const steps = s => `<ol>${s.map(x => `<li>${x}</li>`).join('')}</ol>`;
const who = () => `<div class="top"><div class="seg" role="group" aria-label="Whose plan">${state.people.map((p, i) => `<button data-who="${i}" aria-pressed="${i === state.who}">${esc(p.name)}</button>`).join('')}</div><button class="plain" data-people>Portions</button></div>`;
const share = () => state.people.reduce((s, p) => s + p.portion, 0) / state.people.length;
const cookOf = (d, slot, id) => COOKS.filter(c => c.dish === id && (c.date < d || c.date === d && (c.when === slot || c.when === 'Bulk cook'))).sort((a, b) => a.date < b.date ? -1 : 1).pop();

function dayView() {
  const w = WEEKS[weekOf(day)], p = dayPlan(day, me()), t = p.total, list = todo(day, state.people), at = DAYS.indexOf(day), hide = x => x ? '' : 'disabled style="visibility:hidden"';
  const e = [['protein', 4], ['carbs', 4], ['fat', 9]].map(([k, c]) => [k, t[k] * c]), sum = e.reduce((s, x) => s + x[1], 0);
  return `<header><div class="wrap">${who()}
    <div class="top" style="margin:0"><button class="plain" data-go="${DAYS[at - 1]}" ${hide(DAYS[at - 1])}>Previous</button><button class="plain" data-go="${DAYS[at + 1]}" ${hide(DAYS[at + 1])}>Next</button></div>
    <div class="week" style="grid-template-columns:repeat(${w.days.length},minmax(0,1fr))">${w.days.map(d => `<a href="#day-${d}" ${d === day ? 'aria-current="date"' : ''} aria-label="${DAY_NAMES[DOW(d)]}, ${short(d)}">${DAY_NAMES[DOW(d)].slice(0, 3)}<b>${toDate(d).getDate()}</b></a>`).join('')}</div>
    <div class="hero"><div><h1>${DAY_NAMES[DOW(day)]}, ${short(day)}</h1><div class="kcal">${n(t.kcal).toLocaleString('en-US')}</div><p>calories for the day. Dinner is ${DISHES[DINNER[day]].short.replace(/^./, c => c.toLowerCase())}.</p></div>${plate(DISHES[DINNER[day]])}</div>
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
  <p class="wrap note">Numbers are estimates from typical food values, using raw meat and dry grain weights. Check your own labels, especially meatballs, tortillas and protein powder. Portions changes lunch and dinner.</p>`;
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

function peopleDialog() {
  const d = $('#people');
  d.innerHTML = `<form method="dialog"><h2 id="people-title">Portions</h2><p style="margin:8px 0 16px">Changes lunch and dinner sizes, macros and the shopping list. If you are always hungry or losing more than about 2 lb a week, go up a size.</p>
  ${state.people.map((p, i) => `<fieldset><label for="name-${i}">Name<input id="name-${i}" maxlength="18" value="${esc(p.name)}" autocomplete="off"></label><label for="morning-${i}">Breakfast<select id="morning-${i}"><option value="shake">Protein shake</option><option value="oats" ${p.morning === 'oats' ? 'selected' : ''}>Overnight oats on weekdays</option></select></label><label for="portion-${i}">Lunch and dinner size<select id="portion-${i}">${PORTIONS.map(([v, l]) => `<option value="${v}" ${v === p.portion ? 'selected' : ''}>${l}, about ${average(day.slice(0, 7), { ...p, portion: v }).toLocaleString('en-US')} calories a day</option>`).join('')}</select></label></fieldset>`).join('')}
  <button class="btn" value="save">Save</button> <button class="plain" value="cancel">Cancel</button></form>`;
  d.returnValue = ''; d.showModal();
}
$('#people').addEventListener('close', e => {
  if (e.target.returnValue !== 'save') return;
  state.people.forEach((p, i) => { p.name = $(`#name-${i}`).value.trim() || p.name; p.morning = $(`#morning-${i}`).value; p.portion = +$(`#portion-${i}`).value; });
  save(); render();
});

let last = '';
function render() {
  const [tab, ...rest] = (location.hash.slice(1) || 'day').split('-'), arg = rest.join('-');
  let html, on = tab;
  if (tab === 'month') html = monthView(MONTHS.includes(arg) ? arg : day.slice(0, 7));
  else if (tab === 'shopping') { const i = WEEKS.findIndex(w => w.start === arg); html = shopView(i < 0 ? weekOf(day) : i); }
  else if (tab === 'recipes') html = recipesView();
  else if (tab === 'recipe' && Object.hasOwn(DISHES, rest[0])) { html = recipeView(rest[0], +rest[1]); on = 'recipes'; }
  else { if (DAYS.includes(arg)) day = arg; html = dayView(); on = 'day'; }
  $('#view').innerHTML = html;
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
