'use strict';
/* Home, morning and evening, goals that reach the week, the monthly page, and the year's photos and notes. Loaded before app.js; it only defines things. */

Object.assign(EXTRAS, { steps: 'Weekly goal steps', gallery: 'Photos and notes of the year' });
function pagesSaved(o, { str, arr, id }) {
  const m = {}; for (const [k, v] of Object.entries(o.months || {})) if (/^\d{4}-(0[1-9]|1[0-2])$/.test(k) && v && typeof v === 'object') m[k] = { word: str(v.word, 120), aims: arr(v.aims).slice(0, 12).map(x => ({ id: id(x.id), text: str(x.text, 200) || 'Aim', done: !!x.done })), good: str(v.good, 2000), learn: str(v.learn, 2000), next: str(v.next, 2000) };
  const q = o.mt || {};
  const was = (d, i) => q.v !== 3 && !(q.v === 2 && i === 7) && WASMONTHS[i]?.includes(q.map?.[i]) ? d : null;
  return { months: m, mt: { v: 3, on: o.mt ? q.on !== false : !!o.days, map: MONTHWORLDS.map((d, i) => was(d, i) || (String(q.map) !== OLDMONTHS && Object.hasOwn(THEMES, q.map?.[i]) ? q.map[i] : d)), hold: /^\d{4}-\d\d$/.test(q.hold) ? q.hold : '' } };
}
// Fields added to every goal: the seasons it grows in (1 to 4) and its picture from the vision board.
const goalSaved = (x, { str }) => ({ q: Array.isArray(x.q) ? [...new Set(x.q.filter(n => [1, 2, 3, 4].includes(n)))].sort() : [], pic: x.pic ? str(x.pic, 40) : null, ...(x.rest === true ? { rest: true } : {}) });

/* ---------- Home ---------- */
function viewHome() {
  const wall = bx('notes', noteCard);
  const cols = [[bx('money', moneyCard), bx('pots', potCard)], [bx('wants', wantCard), bx('shop', shopCard)], [bx('trips', tripCard), bx('special', specialCard), bx('counts', countCard)]].map(c => c.filter(Boolean)).filter(c => c.length);
  return [h('div', { class: 'head' }, h('h1', {}, 'Home'), !ui.tidy && h('button', { type: 'button', class: 'mini', id: 'home-add', onclick: addSection }, icon('plus'), 'Add a section')), cols.length ? h('div', { class: 'cols care', style: `--n:${cols.length}` }, cols.map(c => h('div', { class: 'col' }, c))) : !wall && !S.adds.home?.length && nothingCard(), wall];
}

/* ---------- morning, day and evening ---------- */
const partNow = (hr = new Date().getHours()) => hr >= 19 || hr < S.turn ? 'pm' : hr < 11 ? 'am' : 'day';
// The view follows the clock until you choose one; your choice lasts until tomorrow.
const partOf = () => grab9?.part || (ui.day !== today() ? 'day' : ui.part?.day === today() ? ui.part.v : partNow());
const partPick = () => { const b = choice('pt', [['am', 'Morning'], ['day', 'Day'], ['pm', 'Evening']], partOf(), v => { ui.part = { day: today(), v }; ui.enter = true; render(); }, 'Part of the day'); b.classList.add('partseg'); return b; };
function thankLine(q) {
  const [, , say, ph] = THANKS.find(t => t[0] === q), k = ui.day, d = peek(k).thanks || {};
  return card('Thank-you moment', { class: 'thanksc one' }, h('div', { class: 'thone' + (q in d ? ' lit' : '') }, lantern(), h('div', {}, h('p', {}, say), h('input', { id: 'tw-' + q, maxlength: 300, autocomplete: 'off', placeholder: ph, 'aria-label': 'I’m grateful for', value: d[q] || '', oninput: e => { const y = day(k), v = e.target.value; if (v.trim()) y.thanks = { ...(y.thanks || {}), [q]: v }; else if (y.thanks) { delete y.thanks[q]; if (!Object.keys(y.thanks).length) delete y.thanks; } hideUndo(); save(); }, onchange: () => render() }))));
}
function tomorrowCard() {
  const t = add(today(), 1), l = tasksOn(t), tops = l.filter(x => x.top), n = l.length - tops.length;
  return card('Tomorrow', {}, h('p', { class: 'hint' }, 'What matters most tomorrow?'), h('ul', { class: 'list tops' }, tops.map(x => taskRow(x))), tops.length < 3 && addForm('addtom', 'Add a top task for tomorrow', tops.length ? 'And then?' : 'One clear thing', v => addTask(v, t, { top: true })), n > 0 && h('p', { class: 'hint' }, `${plural(n, 'other task')} already waiting.`));
}
function closeCard(late = []) {
  const now = today(), next = add(now, 1), back = new Set(S.tasks.filter(t => t.rep && t.date === next).map(t => t.rep)), left = tasksOn(now).filter(t => !t.done && !t.cal).sort(byTime), done = tasksOn(now).filter(t => t.done && !t.cal).length, can = l => l.filter(t => !back.has(t.rep)), later = l => l.forEach(t => { t.date = next; t.top = false; });
  const row = (t, old) => h('li', { class: 'task' }, h('label', {}, h('input', { type: 'checkbox', id: 'cl-' + t.id, onchange: e => { sparkle(e); commit(() => setTaskDone(t, true)); } }), h('span', { class: 'tx' }, t.text)), old && h('small', {}, fmt(t.date, { month: 'short', day: 'numeric' })), back.has(t.rep) ? h('small', {}, 'Back tomorrow') : h('button', { type: 'button', class: 'mini', onclick: () => undoable('Moved to tomorrow.', () => later([t])) }, 'Tomorrow'));
  const all = [...can(left), ...can(late)];
  return card('Close the day', {}, h('p', { class: 'hint' }, (lateNow() ? `It is past midnight, and this still counts as ${fmt(now, { weekday: 'long' })}. ` : '') + (done ? `${plural(done, 'task')} done today.` : left.length ? 'Whatever is left can wait.' : late.length ? 'Nothing left from today.' : 'Nothing left open. Rest well.')),
    left.length > 0 && h('ul', { class: 'list' }, left.map(t => row(t))),
    late.length > 0 && [h('div', { class: 'sub' }, h('h3', {}, 'Left from earlier days')), h('ul', { class: 'list' }, late.slice(0, 5).map(t => row(t, true))), late.length > 5 && h('p', { class: 'hint' }, `And ${late.length - 5} more.`)],
    addForm('addtask', 'Add a task for today', 'Something else for today?', v => addTask(v, now)),
    all.length > 1 && h('div', { class: 'row end' }, h('button', { type: 'button', class: 'mini', onclick: () => undoable(`${plural(all.length, 'task')} moved to tomorrow.`, () => later(all)) }, 'Move all to tomorrow')));
}

/* ---------- goals that reach the week ---------- */
const QNAME = ['January to March', 'April to June', 'July to September', 'October to December'], quarter = k => Math.ceil(+k.slice(5, 7) / 3), GROW = 3;
const growing = (y, q) => S.goals.filter(g => g.year === y && !g.done && (g.q || []).includes(q));
// In December, goals chosen for January may already begin.
const goalsFor = k => { const y = +k.slice(0, 4), l = growing(y, quarter(k)); return k.slice(5, 7) === '12' ? [...l, ...growing(y + 1, 1)] : l; };
const stepTask = (g, w) => { const l = S.tasks.filter(t => t.step && t.date >= w && t.date <= add(w, 6) && g.steps.some(p => p.id === t.step)); return l.find(t => !t.done) || l[0]; };
const unplanned = w => goalsFor(add(w, 6)).filter(g => !stepTask(g, w));
function toggleGrow(g, q) {
  const on = (g.q || []).includes(q);
  if (!on && growing(g.year, q).length >= GROW) return toast('Three goals are plenty for one season. Let one rest first.');
  commit(() => g.q = on ? g.q.filter(x => x !== q) : [...(g.q || []), q].sort());
}
function planStep(g, p, text, k) {
  commit(() => { if (!p) { p = { id: uid(), text: text.slice(0, 200), done: false }; g.steps.push(p); } const old = S.tasks.find(t => t.step === p.id && !t.done); if (old) old.date = k; else S.tasks.push({ id: uid(), text: p.text, date: k, time: null, dur: 60, done: false, top: false, step: p.id }); });
  toast(k === today() ? 'Added to today.' : `Added to ${fmt(k, { weekday: 'long' })}.`);
}
function goalPic(g, cls) { const v = g.pic && S.vision.find(x => x.id === g.pic); return v ? h('span', { class: 'gpic ' + (cls || '') }, v.img ? h('img', { src: v.img, alt: '' }) : art(v.art)) : null; }
function stepRow(g, w) {
  const t = stepTask(g, w), days = Array.from({ length: 7 }, (_, i) => add(w, i)).filter(k => k >= today()), p = g.steps.find(x => !x.done), id = 'sp-' + g.id, daySel = h('select', { id: id + '-d', 'aria-label': 'Day for this step' }, days.map(k => h('option', { value: k }, k === today() ? 'Today' : fmt(k, { weekday: 'long' }))));
  const body = t ? h('label', {}, h('input', { type: 'checkbox', id: 'sw-' + t.id, checked: t.done, onchange: e => { const v = e.target.checked; if (v) sparkle(e, 18); commit(() => setTaskDone(t, v)); } }), h('span', { class: 'tx' + (t.done ? ' did' : '') }, t.text), h('small', {}, t.done ? 'Done' : fmt(t.date, { weekday: 'long' })))
    : !days.length ? h('p', { class: 'hint' }, 'No step was planned.')
      : h('form', { onsubmit: e => { e.preventDefault(); const v = (ui.drafts[id] ?? p?.text ?? '').trim(); if (!v) return $('#' + id).focus(); delete ui.drafts[id]; planStep(g, p && v === p.text ? p : null, v, $('#' + id + '-d').value); } }, h('input', { id, value: ui.drafts[id] ?? p?.text ?? '', maxlength: 200, autocomplete: 'off', placeholder: 'One small step', 'aria-label': `A small step for ${g.name}`, oninput: e => ui.drafts[id] = e.target.value }), daySel, h('button', { class: 'mini go' }, 'Plan it'));
  return h('li', { class: t ? 'set' : '' }, goalPic(g) || h('span', { class: 'gpic' }, flower(g)), h('div', {}, h('b', {}, g.name), body), t && !t.done && iconBtn('edit', 'Change this step', () => taskDialog(t)));
}
function stepsCard(w) {
  if (!shown('steps')) return null; const l = goalsFor(add(w, 6)), open = S.goals.filter(g => !g.done && g.year >= +w.slice(0, 4)), n = l.filter(g => !stepTask(g, w)).length, past = add(w, 6) < today();
  if (!l.length) return past || !open.length ? null : card('Small steps this week', { class: 'stepsc' }, h('p', { class: 'hint' }, 'Choose up to three goals for this season, and each week you will plan one small step for them here.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', onclick: () => go('goals') }, 'Choose goals')));
  return card(w === monday(today()) ? 'Small steps this week' : 'Small steps', { class: 'stepsc', side: h('span', { class: 'hint' }, past ? '' : n ? 'One small step for each goal' : 'Every goal has its step') }, h('ul', { class: 'steps9' }, l.map(g => stepRow(g, w))));
}
function seasonCard(y) {
  const now = today(), q = ui.season ||= y === +now.slice(0, 4) ? quarter(now) : 1, all = S.goals.filter(g => g.year === y), l = all.filter(g => (g.q || []).includes(q)), rest = all.filter(g => !g.done && !l.includes(g));
  if (!all.length) return null;
  return card('This season', { class: 'seasonc', side: h('span', { class: 'hint' }, `${l.filter(g => !g.done).length} of ${GROW} chosen`) }, choice('sq', QNAME.map((n, i) => [i + 1, n]), q, v => { ui.season = v; render(); }, 'Season'),
    l.length ? h('div', { class: 'grow3' }, l.map(g => { const n = g.steps.filter(p => p.done).length; return h('div', { class: 'seas9' }, goalPic(g, 'wide9') || h('span', { class: 'gpic wide9' }, flower(g)), h('b', {}, g.name), h('small', {}, g.done ? 'Reached' : g.steps.length ? `${n} of ${plural(g.steps.length, 'step')}` : 'Add a first step below'), h('button', { type: 'button', class: 'mini', onclick: () => toggleGrow(g, q) }, 'Let it rest')); })) : h('p', { class: 'hint' }, 'Pick up to three goals to grow now. The others can wait for their season.'),
    rest.length > 0 && h('div', { class: 'pickrow' }, h('small', {}, l.length ? 'Waiting for their season' : 'Your goals'), rest.map(g => h('button', { type: 'button', class: 'mini', onclick: e => { sparkle(e, 10); toggleGrow(g, q); } }, icon('plus'), g.name))));
}
// A path of small lanterns, one for each step. They light up as you go.
function goalPath(g) {
  const n = g.steps.length; if (!n) return null; const W = 560, at = i => { const f = n === 1 ? .5 : i / (n - 1); return [26 + f * (W - 52), 44 + Math.sin(f * Math.PI * 2.2) * 16]; }, pts = Array.from({ length: 41 }, (_, i) => at(i / 40 * Math.max(n - 1, 1))), line = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), done = g.steps.filter(p => p.done).length;
  return s('svg', { class: 'gpath', viewBox: `0 0 ${W} 90`, role: 'img', 'aria-label': `${done} of ${n} steps done` }, s('path', { d: line, class: 'gp0' }), s('path', { d: line, class: 'gp1', pathLength: 100, style: `stroke-dashoffset:${100 - (n === 1 ? done * 100 : done / n * 100)}` }), n <= 14 && g.steps.map((p, i) => { const [x, y] = at(i); return s('image', { href: `art/lantern-${LAN[S.theme]}.webp`, x: x - 19, y: y - 24, width: 38, height: 38, class: 'gl9' + (p.done ? ' on' : '') }, s('title', {}, p.text)); }));
}

/* ---------- the monthly page ---------- */
const monthOf = mo => S.months[mo] ||= { word: '', aims: [], good: '', learn: '', next: '' };
const emptyMonth = m => !m.word && !m.aims.length && !m.good && !m.learn && !m.next;
function monthEdit(mo, f) { f(monthOf(mo)); if (emptyMonth(S.months[mo])) delete S.months[mo]; }
function monthAims(mo) {
  const m = S.months[mo] || { word: '', aims: [] }, name = fmt(mo + '-01', { month: 'long' });
  return card(`My ${name}`, { class: 'monthaim' }, field('This month is for', h('input', { id: 'mo-w', maxlength: 120, autocomplete: 'off', value: m.word, placeholder: 'Slow mornings', oninput: e => { monthEdit(mo, x => x.word = e.target.value); hideUndo(); save(); } })),
    h('h3', {}, 'Three things for the month'), h('ul', { class: 'list' }, m.aims.map(a => h('li', { class: 'task' + (a.done ? ' done' : '') }, h('label', {}, h('input', { type: 'checkbox', id: 'ma-' + a.id, checked: a.done, onchange: e => { const v = e.target.checked; if (v) sparkle(e, 18); commit(() => a.done = v); pop('ma-' + a.id); } }), h('span', { class: 'tx' }, a.text)), iconBtn('x', 'Remove ' + a.text, () => undoable('Removed.', () => monthEdit(mo, x => x.aims = x.aims.filter(y => y.id !== a.id))))))),
    m.aims.length < 3 && addForm('addaim', 'Add something for the month', m.aims.length ? 'And another?' : 'Finish the scarf', v => commit(() => monthOf(mo).aims.push({ id: uid(), text: v.slice(0, 200), done: false }))));
}
function monthGoals(mo) {
  const l = goalsFor(mo + '-01'), end = key(new Date(+mo.slice(0, 4), +mo.slice(5), 0)), up = [...S.counts, ...(shown('special') ? S.sdays : []).map(x => ({ name: dayTitle(x), date: onYear(x, +mo.slice(0, 4)) }))].filter(c => c.date >= mo + '-01' && c.date <= end).sort((a, b) => a.date < b.date ? -1 : 1);
  if (!l.length && !up.length) return null;
  return card('Growing and coming', {}, l.length > 0 && h('ul', { class: 'mini9' }, l.map(g => { const n = g.steps.filter(p => p.done).length; return h('li', {}, h('button', { type: 'button', onclick: () => go('goals') }, g.name), h('small', {}, g.steps.length ? `${n} of ${g.steps.length}` : 'No steps yet'), h('i', { class: 'bar9', style: `--v:${g.steps.length ? n / g.steps.length : 0}` })); })), up.length > 0 && h('ul', { class: 'mini9' }, up.map(c => h('li', {}, h('span', {}, c.name), h('small', {}, fmt(c.date, { weekday: 'short', day: 'numeric' }))))));
}
function monthBack(mo) {
  const now = today(), a = mo + '-01', n = new Date(+mo.slice(0, 4), +mo.slice(5), 0).getDate(), ds = Array.from({ length: n }, (_, i) => add(a, i)).filter(k => k <= now), m = S.months[mo] || {}; if (!ds.length) return null;
  const map = {}; S.tasks.forEach(t => { if (t.date) (map[t.date] ||= []).push(t); }); const sum = f => ds.reduce((p, k) => p + (peek(k)[f] || 0), 0), moods = ds.map(k => peek(k).mood).filter(Boolean), most = [1, 2, 3, 4, 5].map(i => [moods.filter(x => x === i).length, i]).sort((p, q) => q[0] - p[0])[0];
  const facts = [['Good days', ds.filter(k => score(k, map[k] || []) >= GOOD).length], ['Tasks done', ds.reduce((p, k) => p + (map[k] || []).filter(t => t.done && !t.cal).length, 0)], ['Water', litres(sum('water'))], ['Movement', hours(Math.round(sum('move') / 6) / 10)], ['Pages read', sum('read')], moods.length && ['Mostly felt', MOODS[most[1] - 1]], ['Jar notes', ds.reduce((p, k) => p + (peek(k).jar || []).length, 0)]].filter(Boolean);
  const box = (f, l, ph) => field(l, h('textarea', { id: 'mb-' + f, rows: 3, maxlength: 2000, placeholder: ph, value: m[f] || '', oninput: e => { monthEdit(mo, x => x[f] = e.target.value); hideUndo(); save(); } }));
  return card('Looking back on the month', { class: 'mback' }, h('dl', { class: 'facts9' }, facts.map(([p, q]) => h('div', {}, h('dt', {}, p), h('dd', {}, q)))), h('div', { class: 'three' }, box('good', 'What will you remember?', 'The walk home in the snow.'), box('learn', 'What did it teach you?', 'Small and often works.'), box('next', 'What do you want next month?', 'More evenings without a screen.')));
}

/* ---------- photos and notes of the year ---------- */
function yearGallery(y) {
  if (!shown('gallery')) return null; const P = Object.entries(S.days).filter(([k, d]) => k.startsWith(y) && d.pics?.length).sort((a, b) => a[0] < b[0] ? 1 : -1).flatMap(([k, d]) => d.pics.map(p => ({ k, p }))), max = ui.allpics ? P.length : 12;
  const N = Object.entries(S.days).filter(([k, d]) => k.startsWith(y) && d.jar?.length).sort((a, b) => a[0] < b[0] ? 1 : -1).flatMap(([k, d]) => d.jar.map(n => ({ k, n }))), J = [...new Map(N.map(({ n }) => [n.j, jarName(n.j) || n.n])).entries()], cur = J.some(([j]) => j === ui.yjar) ? ui.yjar : 'all', L = N.filter(({ n }) => cur === 'all' || n.j === cur), T9 = Object.entries(S.days).filter(([k, d]) => k.startsWith(y) && Object.values(d.thanks || {}).some(Boolean)).length;
  return h('div', { class: 'cols two2 yg' }, card('Photos', { side: P.length > 12 && h('button', { type: 'button', class: 'mini', id: 'allpics', onclick: () => { ui.allpics = !ui.allpics; render(); } }, ui.allpics ? 'Show fewer' : `Show all ${P.length}`) }, P.length ? h('div', { class: 'pics' }, P.slice(0, max).map(({ k, p }, i) => h('button', { type: 'button', class: 'snap', style: `--r:${[-2.5, 1.8, -1.2, 2.4][i % 4]}deg`, 'aria-label': p.note || longDate(k), onclick: () => picDialog(k, p) }, picImg(p), h('span', {}, p.note || fmt(k, { month: 'short', day: 'numeric' }))))) : h('p', { class: 'hint' }, 'Little pictures you add to your days gather here.')),
    card('From your jars', {}, N.length ? [J.length > 1 && choice('yj', [['all', 'All'], ...J], cur, v => { ui.yjar = v; render(); }, 'Jar'), h('ul', { class: 'lines', 'data-keep': 'yjars' }, L.map(({ k, n }) => h('li', {}, h('button', { type: 'button', onclick: () => { ui.day = k; ui.view = 'today'; render(); scrollTo(0, 0); } }, fmt(k, { month: 'short', day: 'numeric' })), h('span', {}, n.t))))] : h('p', { class: 'hint' }, 'Every note you fold into a jar this year can be read here.'), T9 > 0 && h('p', { class: 'hint' }, `You wrote a thank-you on ${plural(T9, 'day')}.`)));
}

/* ---------- a theme for every month ---------- */
const MONTHWORLDS = ['ink', 'dear', 'sakura', 'cloud', 'quest', 'garden', 'lagoon', 'wish', 'academy', 'treat', 'book', 'noel'];
// The suggestions before these. A month still on its old suggestion moves to the new one, once.
const WASMONTHS = { 0: ['alpine'], 6: ['coast'], 7: ['lagoon'], 9: ['hollow'] };
// The months as they were before new themes came. An untouched list moves to the new one.
const OLDMONTHS = 'alpine,dear,ink,sakura,garden,coast,lagoon,celestial,paper,book,cafe,noel';
const monthWorld = () => S.mt.map[+today().slice(5, 7) - 1];
// A theme you choose yourself stays until the month ends.
function keepWorld(k) { S.theme = k; S.mt.hold = S.mt.on && k !== monthWorld() ? today().slice(0, 7) : ''; }
function followMonth() { if (!S.mt.on || S.mt.hold === today().slice(0, 7) || S.theme === monthWorld()) return false; S.theme = monthWorld(); return true; }
function sayMonth(old) {
  if ($('dialog')) return setTimeout(() => sayMonth(old), 1000);
  toast(`${fmt(today(), { month: 'long' })} brings ${THEMES[S.theme]}.`, [`Keep ${THEMES[old]}`, () => { keepWorld(old); save(); applyTheme(); render(); }], 15000);
}
function monthOptions(i, cur) {
  const opt = v => h('option', { value: v, selected: v === cur }, THEMES[v]), first = MONTHWORLDS[i];
  return [h('optgroup', { label: 'Suggested' }, opt(first)), h('optgroup', { label: 'Or choose another' }, Object.keys(THEMES).filter(k => k !== first).map(opt))];
}
function monthThemes() {
  const now = +today().slice(5, 7) - 1, redo = f => { f(); followMonth(); save(); applyTheme(); render(); };
  return card('A theme for every month', { class: 'span' }, h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: 'mt-on', checked: S.mt.on, onchange: e => redo(() => { S.mt.on = e.target.checked; S.mt.hold = ''; }) }), h('span', {}, 'Change the theme with the months')),
    h('p', { class: 'hint' }, S.mt.on ? 'If you choose a theme yourself, it stays until the month ends. Any theme can go in any month.' : 'Your theme stays the same all year. Switch this on to give each month its own.'),
    S.mt.on && h('div', { class: 'mths' }, S.mt.map.map((k, i) => { const n = fmt(`2027-${String(i + 1).padStart(2, '0')}-01`, { month: 'long' }); return h('div', { class: 'mth' + (i === now ? ' now' : '') }, h('canvas', { width: 288, height: 180, 'data-world': k, 'aria-hidden': 'true' }), h('label', { for: 'mt-' + i }, n), h('select', { id: 'mt-' + i, onchange: e => redo(() => { S.mt.map[i] = e.target.value; if (i === now) S.mt.hold = ''; }) }, monthOptions(i, k))); })),
    S.mt.on && String(S.mt.map) !== String(MONTHWORLDS) && h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'mt-reset', onclick: () => { const was = [...S.mt.map]; redo(() => S.mt.map = [...MONTHWORLDS]); toast('The suggested months are back.', ['Undo', () => redo(() => S.mt.map = was)]); } }, 'Use the suggested months')));
}
