// Turns data.js and weeks.js into days, macros and shopping lists. No page code in here.
// Dates are text like 2027-01-04.
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
const DOW = s => (toDate(s).getDay() + 6) % 7;      // 0 = Monday
const short = s => `${MONTH_NAMES[toDate(s).getMonth()].slice(0, 3)} ${toDate(s).getDate()}`;
const monthName = m => `${MONTH_NAMES[m.slice(5) - 1]} ${m.slice(0, 4)}`;

// Every cooking session: date, dish, how many portions, and which meals it feeds.
const COOKS = [], LUNCH = {}, DINNER = {};
WEEKS.sort((a, b) => a.start < b.start ? -1 : 1);
WEEKS.forEach((w, i) => {
  w.days = [0, 1, 2, 3, 4, 5, 6].map(k => plus(w.start, k)).filter(d => !w.from || d >= w.from);
  const a0 = w.days[0], a1 = w.days[w.days.length - 1];
  w.label = `${short(a0)} – ${a0.slice(0, 7) === a1.slice(0, 7) ? toDate(a1).getDate() : short(a1)}`;
  if (w.cooks) {
    w.cooks.forEach(c => COOKS.push({ ...c, week: i }));
    w.lunch.forEach((x, k) => LUNCH[w.days[k]] = x);
    w.dinner.forEach((x, k) => DINNER[w.days[k]] = x);
    return;
  }
  // Sunday dinner comes from the next week's bulk cook. With no next week yet, Saturday's dish stretches to cover it.
  const next = WEEKS[i + 1], last = !(next && next.bulk && next.start === plus(w.start, 7)), [a, b] = w.bulk, sun = plus(w.start, -1);
  COOKS.push(
    { date: sun, week: i, dish: a, n: 6, when: 'Bulk cook', feeds: 'lunch Monday to Wednesday' },
    { date: sun, week: i, dish: b, n: 8, when: 'Bulk cook', feeds: 'dinner Sunday, Monday and Tuesday, plus Thursday from the freezer' },
    { date: w.days[2], week: i, dish: w.wed, n: 6, when: 'Dinner', feeds: 'dinner Wednesday, then lunch Thursday and Friday' },
    { date: w.days[4], week: i, dish: w.fri, n: 4, when: 'Dinner', feeds: 'dinner Friday and lunch Saturday' },
    { date: w.days[5], week: i, dish: w.sat, n: last ? 6 : 4, when: 'Dinner', feeds: last ? 'dinner Saturday, then lunch and dinner Sunday' : 'dinner Saturday and lunch Sunday' });
  [a, a, a, w.wed, w.wed, w.fri, w.sat].forEach((d, k) => LUNCH[w.days[k]] = d);
  [b, b, w.wed, b, w.fri, w.sat].forEach((d, k) => DINNER[w.days[k]] = d);
  if (last) DINNER[w.days[6]] = w.sat;
  if (i) DINNER[sun] = b;
});
const DAYS = WEEKS.flatMap(w => w.days), MONTHS = [...new Set(DAYS.map(d => d.slice(0, 7)))];

const macros = (eat, scale = 1) => {
  const t = [0, 0, 0, 0, 0];
  for (const k in eat) FOODS[k].per.forEach((v, i) => t[i] += v * eat[k] * scale / 100);
  return { kcal: t[0], protein: t[1], carbs: t[2], fat: t[3], fiber: t[4] };
};
const weekOf = day => WEEKS.findIndex(w => w.days.includes(day));

function dayPlan(day, person) {
  const d = DOW(day), f = WEEKS[weekOf(day)].fruit[d % 2 ? 1 : 0], meal = (slot, x, scale = 1, id) =>
    ({ slot, id, name: x.name, eat: x.eat, steps: x.steps, scale, m: macros(x.eat, scale) });
  const meals = [
    meal('Breakfast', MORNINGS[person.morning][d]),
    meal('Lunch', DISHES[LUNCH[day]], person.portion, LUNCH[day]),
    meal('Snack', SNACKS[d]),
    meal('Dinner', DISHES[DINNER[day]], person.portion, DINNER[day]),
    meal('Fruit', { name: f[2], eat: { [f[0]]: f[1] } }),
  ];
  if (person.workouts?.includes(d)) meals.splice(3, 0, meal('Workout day', WORKOUT));
  const total = {};
  for (const x of meals) for (const k in x.m) total[k] = (total[k] || 0) + x.m[k];
  return { day, meals, total };
}

// Daily calorie target from the Mifflin-St Jeor formula, for someone who mainly walks (x 1.375).
// Aims about 500 below what the body burns, roughly 1 lb a week. Workout days add their extra on top.
function target(p) {
  const kg = p.weight / 2.2046, cm = p.height * 2.54;
  if (!(kg > 30 && cm > 120 && p.age >= 18 && p.sex)) return null;
  const burn = (10 * kg + 6.25 * cm - 5 * p.age + (p.sex === 'm' ? 5 : -161)) * 1.375;
  const low = p.goal && p.goal / 2.2046 / (cm / 100) ** 2 < 18.5, lose = p.goal && p.goal < p.weight && !low;
  return { burn, low, lose, kcal: lose ? Math.max(burn - 500, p.sex === 'm' ? 1500 : 1200) : burn };
}

function todo(day, people) {
  const d = DOW(day), bulk = COOKS.some(c => c.date === day && c.when === 'Bulk cook'), out = COOKS.filter(c => c.date === day).map(c => ({ cook: c }));
  const jars = people.filter(p => p.morning === 'oats').length;
  if (bulk) out.push({ text: 'Freeze two dinner portions for Thursday' }, { text: 'Boil 2 eggs for Friday’s snack' });
  if (d === 2) out.push({ text: 'Move Thursday’s dinner from the freezer to the fridge' });
  if (jars && bulk) out.push({ text: `Make ${3 * jars} oats jars for Monday to Wednesday` });
  if (jars && d === 2) out.push({ text: `Make ${2 * jars} oats jars for Thursday and Friday` });
  return out;
}

function shopping(i, people) {
  const g = {}, add = (eat, n) => { for (const k in eat) g[k] = (g[k] || 0) + eat[k] * n; };
  const share = people.reduce((s, p) => s + p.portion, 0) / people.length;
  COOKS.filter(c => c.week === i).forEach(c => add(DISHES[c.dish].eat, c.n * share));
  for (const day of WEEKS[i].days) for (const p of people)
    dayPlan(day, p).meals.filter(m => !m.id).forEach(m => add(m.eat, 1));
  return Object.keys(g).map(k => ({ id: k, ...FOODS[k], grams: g[k], amount: amount(k, g[k]) }));
}

// 540 g of black beans becomes "3 cans". Shopping amounts round up.
function amount(k, grams, exact) {
  const [unit, size] = FOODS[k].buy, n = grams / size;
  if (exact) {
    if (['lb', 'can'].includes(unit)) return grams >= 454 ? `${trim(grams / 454)} lb` : `${trim(Math.round(grams / 28.35 * 2) / 2)} oz`;
    if (unit === 'tbsp' && n < 0.9) { const t = Math.round(n * 6) / 2 || 0.5; return `${frac(t)} tsp`; }
    const q = Math.round(n * 4) / 4 || 0.25;
    return `${frac(q)}${unit ? ' ' + plural(unit, q) : ''}`;
  }
  const r = unit === 'lb' ? Math.ceil(n * 10 - 0.05) / 10 : unit === 'cup' ? Math.ceil(n * 2 - 0.05) / 2 : Math.ceil(n - 0.05);
  return `${unit === 'cup' ? frac(r) : trim(r)}${unit ? ' ' + plural(unit, r) : ''}`;
}
const trim = n => String(+n.toFixed(1));
const plural = (u, n) => n <= 1 || ['lb', 'oz', 'tbsp'].includes(u) ? u : u + 's';
const frac = n => { const w = Math.floor(n), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[+(n - w).toFixed(2)] || ''; return (w || !f ? w : '') + f; };
if (typeof module !== 'undefined') module.exports = {};
