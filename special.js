'use strict';
/* Days that come back every year, with gift ideas, and the weekly reset. Loaded before app.js; it only defines things. */
Object.assign(EXTRAS, { special: 'Special days', reset: 'Weekly reset' });

/* ---------- days that return every year ---------- */
const SDKIND = { birthday: ['Birthday', 'cake'], love: ['Anniversary', 'heart'], other: ['Another day', 'stars'] };
const EARLY = [[0, 'Only on the day'], [3, '3 days before'], [7, 'A week before'], [14, 'Two weeks before'], [30, 'A month before']];
const isMd = v => typeof v === 'string' && /^\d\d-\d\d$/.test(v) && key(date('2024-' + v)) === '2024-' + v;
function specialSaved(o, { str, isDay, arr, id }) {
  return { sdays: arr(o.sdays).filter(x => isMd(x.md)).slice(0, 500).map(x => ({
    id: id(x.id), name: str(x.name, 80) || 'Someone dear', kind: Object.hasOwn(SDKIND, String(x.kind)) ? x.kind : 'other', md: x.md, year: Number.isInteger(x.year) && x.year >= 1000 && x.year <= 2200 ? x.year : 0,
    early: EARLY.some(e => e[0] === x.early) ? x.early : 14, note: str(x.note, 2000), from: isDay(x.from) ? x.from : today(), given: arr(x.given).filter(g => str(g.t).trim()).slice(-200).map(g => ({ t: str(g.t, 120), y: str(g.y, 4) }))
  })) };
}
// Someone born on 29 February is celebrated on the 28th in the other years.
const leap = y => new Date(y, 1, 29).getDate() === 29, onYear = (x, y) => `${y}-${x.md === '02-29' && !leap(y) ? '02-28' : x.md}`;
function nextOf(x, from = today()) { const y = +from.slice(0, 4), k = onYear(x, y); return k < from ? onYear(x, y + 1) : k; }
const specialOn = k => shown('special') ? S.sdays.filter(x => onYear(x, +k.slice(0, 4)) === k) : [];
const dayTitle = x => x.kind !== 'birthday' || /birthday/i.test(x.name) ? x.name : /^(me|myself|my|mine)$/i.test(x.name) ? 'My birthday' : `${x.name}’s birthday`;
function howOld(x, k) { const n = +k.slice(0, 4) - x.year; return !x.year || n < 1 ? '' : x.kind === 'birthday' ? `turning ${n}` : plural(n, 'year'); }
const giftsFor = x => S.wants.filter(w => w.gift === x.id && !w.got), giftOf = w => w.gift ? S.sdays.find(x => x.id === w.gift) : null;
const comingUp = () => S.sdays.map(x => { const k = nextOf(x); return { x, k, n: between(today(), k) }; }).sort((a, b) => a.n - b.n);
const soonDays = () => shown('special') ? comingUp().filter(q => q.n <= q.x.early) : [];
// Bought gifts are remembered with the day, so next year you know what you gave.
function rememberGifts() { for (const w of S.wants) { const x = w.got && giftOf(w); if (x) x.given = [...x.given, { t: w.name, y: w.got.slice(0, 4) }].slice(-200); } }

function specialCard() {
  const all = comingUp(), l = ui.sall ? all : all.slice(0, 4);
  return card('Special days', { class: 'sdayc', side: h('button', { type: 'button', class: 'mini', id: 'sd-add', onclick: newSpecial }, 'Add a day') },
    l.length ? h('div', { class: 'sdlist' }, l.map(({ x, k, n }) => { const g = giftsFor(x).length; return h('button', { type: 'button', class: 'sday9' + (n <= x.early ? ' near9' : ''), id: 'sd-' + x.id, onclick: () => specialDialog(x) }, h('span', { class: 'sdart' }, drawArt({ a: SDKIND[x.kind][1] })), h('span', { class: 'sdt' }, h('b', {}, dayTitle(x)), h('small', {}, [fmt(k, { weekday: 'short', day: 'numeric', month: 'long' }), howOld(x, k), g && plural(g, 'gift idea')].filter(Boolean).join(', '))), h('span', { class: 'sdn' }, n ? [h('b', {}, n), h('small', {}, n === 1 ? 'day' : 'days')] : h('b', {}, 'Today'))); }))
      : h('p', { class: 'hint' }, 'Birthdays and anniversaries, saved once and back every year. You will hear about them early enough to find a gift.'),
    all.length > 4 && h('button', { type: 'button', class: 'mini', id: 'sd-all', onclick: () => { ui.sall = !ui.sall; render(); } }, ui.sall ? 'Show fewer' : `Show all ${all.length}`));
}
// The day and month as two lists, because the year is often not known.
function mdFields(id, md, set) {
  const m = +md.slice(0, 2), d = +md.slice(3), two = n => String(n).padStart(2, '0'), last = q => new Date(2024, q, 0).getDate();
  return h('div', { class: 'grid2' }, field('Day', h('select', { id: id + '-d', onchange: e => set(`${two(m)}-${two(+e.target.value)}`) }, Array.from({ length: last(m) }, (_, i) => h('option', { value: i + 1, selected: i + 1 === d }, i + 1)))),
    field('Month', h('select', { id: id + '-m', onchange: e => { const q = +e.target.value; set(`${two(q)}-${two(Math.min(d, last(q)))}`); } }, Array.from({ length: 12 }, (_, i) => h('option', { value: i + 1, selected: i + 1 === m }, fmt(`2024-${two(i + 1)}-01`, { month: 'long' }))))));
}
const kindPick = (id, cur, pick) => choice(id, Object.entries(SDKIND).map(([k, v]) => [k, v[0]]), cur, pick, 'What kind of day');
const yearIn = v => { const n = Math.round(+v); return v && n >= 1000 && n <= +today().slice(0, 4) ? n : 0; };
const yearField = (id, x, set) => field(x.kind === 'birthday' ? 'Year they were born, if you know it' : 'Year it began, if you know it', h('input', { type: 'number', id, min: 1000, max: today().slice(0, 4), value: x.year || '', placeholder: 'Leave empty', onchange: e => set(yearIn(e.target.value)) }));
function newSpecial() {
  const f = { name: '', kind: 'birthday', md: today().slice(5), year: 0 };
  dialog('A day to remember', (close, draw) => h('form', { onsubmit: e => { e.preventDefault(); const n = f.name.trim(); if (!n) return $('#sn-n').focus(); const x = { id: uid(), name: n.slice(0, 80), kind: f.kind, md: f.md, year: f.year, early: 14, note: '', from: today(), given: [] }; close(); commit(() => S.sdays.push(x)); toast(`${dayTitle(x)} will come back every year.`, ['Add gift ideas', () => specialDialog(x)]); } },
    kindPick('snk', f.kind, v => { f.kind = v; draw(); }), field(f.kind === 'birthday' ? 'Whose birthday' : 'What is it called', h('input', { id: 'sn-n', maxlength: 80, autocomplete: 'off', value: f.name, placeholder: { birthday: 'Mum', love: 'Our wedding', other: 'The day we got the cat' }[f.kind], oninput: e => f.name = e.target.value })),
    mdFields('sn', f.md, v => { f.md = v; draw(); }), yearField('sn-y', f, v => f.year = v), h('div', { class: 'row end' }, h('button', { class: 'main' }, 'Remember it'))));
  $('#sn-n').focus();
}
function specialDialog(x0) {
  let g = ''; dialog(dayTitle(x0), (close, draw) => {
    const x = theOne(S.sdays, x0), keep = fn => commit(() => fn(theOne(S.sdays, x0))), put = fn => { keep(fn); draw(); }, k = nextOf(x), n = between(today(), k), got = S.wants.filter(w => w.gift === x.id && w.got), before = [...got.map(w => ({ t: w.name, y: w.got.slice(0, 4) })), ...[...x.given].reverse()];
    return [h('div', { class: 'sdhead' }, h('span', { class: 'sdart' }, drawArt({ a: SDKIND[x.kind][1] })), h('p', {}, h('b', {}, n ? `${plural(n, 'day')} to go` : 'It is today'), h('small', {}, [fmt(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), howOld(x, k)].filter(Boolean).join(', ')))),
      h('h3', {}, 'Gift ideas'), h('ul', { class: 'list' }, giftsFor(x).map(w => tickRow('sg-' + w.id, w.name + (w.price ? `, ${cash(w.price)}` : ''), false, () => { commit(() => S.wants.find(q => q.id === w.id).got = today()); draw(); }, iconBtn('edit', `Change ${w.name}`, () => { close(); wantDialog(w); })))),
      h('form', { class: 'add', onsubmit: e => { e.preventDefault(); if (!g.trim()) return $('#sd-g').focus(); const v = g; g = ''; commit(() => S.wants.push(newWant(v, { gift: x.id }))); draw(); $('#sd-g')?.focus(); } }, h('input', { id: 'sd-g', maxlength: 200, autocomplete: 'off', value: g, placeholder: 'Something they would love', 'aria-label': 'Add a gift idea', oninput: e => g = e.target.value }), h('button', { class: 'ib', 'aria-label': 'Add this gift idea' }, icon('plus'))),
      h('p', { class: 'hint' }, 'Ideas are on your Shopping list too. Tick one when you have it.'),
      before.length > 0 && [h('h3', {}, 'Given before'), h('ul', { class: 'mini9' }, before.slice(0, 12).map(b => h('li', {}, h('span', {}, b.t), h('small', {}, b.y))))],
      h('details', { class: 'sdmore', open: ui.sdopen, ontoggle: e => ui.sdopen = e.target.open }, h('summary', {}, 'Change this day'), kindPick('sdk', x.kind, v => put(q => q.kind = v)), field('Name', h('input', { id: 'sd-n', maxlength: 80, value: x.name, onchange: e => keep(q => q.name = e.target.value.trim() || q.name) })), mdFields('sd', x.md, v => put(q => q.md = v)), x.md === '02-29' && h('p', { class: 'hint' }, 'In years without a 29 February it comes on the 28th.'), yearField('sd-y', x, v => keep(q => q.year = v)),
        field('Tell me', h('select', { id: 'sd-e', onchange: e => keep(q => q.early = +e.target.value) }, EARLY.map(([v, t]) => h('option', { value: v, selected: v === x.early }, t))))),
      field('Notes', h('textarea', { id: 'sd-no', rows: 2, maxlength: 2000, value: x.note, placeholder: 'Sizes, favourite flowers, where you went last time', oninput: e => { theOne(S.sdays, x0).note = e.target.value; hideUndo(); save(); } })),
      h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', id: 'sd-del', onclick: () => { close(); undoable(`${dayTitle(x)} removed. Its gift ideas stay in Shopping.`, () => { S.sdays = S.sdays.filter(q => q.id !== x.id); S.wants.forEach(w => { if (w.gift === x.id) w.gift = ''; }); }); } }, 'Remove'), h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))];
  });
}
// On the day itself, Today opens with it.
function partyCard(k) {
  const l = specialOn(k); if (!l.length) return null;
  if (k === today() && ui.party !== k) { ui.party = k; if (lively()) setTimeout(() => { if (ui.view === 'today' && !$('dialog')) celebrate(); }, 700); }
  return h('section', { class: 'card partyc', 'aria-label': 'Special today' }, l.map(x => { const n = +k.slice(0, 4) - x.year, g = giftsFor(x), mine = dayTitle(x) === 'My birthday'; return h('button', { type: 'button', class: 'party9', id: 'pd-' + x.id, onclick: () => specialDialog(x) }, h('span', { class: 'sdart' }, drawArt({ a: SDKIND[x.kind][1] })), h('span', {}, h('b', {}, mine ? 'Happy birthday to you' : dayTitle(x)), h('small', {}, [x.year && n > 0 && (x.kind === 'birthday' ? mine ? `You are ${n}` : `${/birthday/i.test(x.name) ? 'Turning' : x.name + ' turns'} ${n}` : plural(n, 'year') + ' today'), g.length ? `Still to give: ${g.map(w => w.name).slice(0, 3).join(', ')}` : '', x.note.split('\n')[0].slice(0, 90)].filter(Boolean).join('. ')))); }));
}
const dayTags = k => specialOn(k).map(x => h('button', { type: 'button', class: 'mev star', title: dayTitle(x), onclick: () => specialDialog(x) }, dayTitle(x)));

/* ---------- the weekly reset ---------- */
const lived = w => Array.from({ length: 7 }, (_, i) => add(w, i)).some(k => S.days[k]);
// From Monday to Wednesday it still looks back on the week before, if that was not done yet.
const resetWeek = () => { const m = monday(today()), p = add(m, -7); return dow(today()) <= 2 && !S.reviews[p]?.did && lived(p) ? p : m; };
const resetDue = () => { const m = monday(today()), p = add(m, -7), d = dow(today()); return shown('reset') && (d === 6 && !S.reviews[m]?.did || d === 0 && !S.reviews[p]?.did && lived(p)); };
const goReset = () => { ui.rweek = resetWeek(); go('reset'); };
const reviewOf = w => S.reviews[w] ||= { good: '', hard: '', next: '' };
const reviewBox = (w, f, l, ph) => field(l, h('textarea', { id: 'rv-' + f, rows: 2, maxlength: 1000, placeholder: ph, value: S.reviews[w]?.[f] || '', oninput: e => { reviewOf(w)[f] = e.target.value; hideUndo(); save(); } }));
function viewReset() {
  const w = ui.rweek ||= resetWeek(), n = add(w, 7), now = today(), days = Array.from({ length: 7 }, (_, i) => add(w, i)).filter(k => k <= now), ahead = Array.from({ length: 7 }, (_, i) => add(n, i)).filter(k => k >= now), first = ahead[0] || now, short = k => fmt(k, { month: 'short', day: 'numeric' }), nameOf = k => k === now ? 'today' : fmt(k, { weekday: 'long' });
  const T9 = days.flatMap(k => tasksOn(k)).filter(t => !t.cal), sum = f => days.reduce((a, k) => a + (peek(k)[f] || 0), 0); let hd = 0, hn = 0; days.forEach(k => habitsOn(k).forEach(x => { hn++; if (peek(k).habits[x.id]) hd++; }));
  const facts = [['Good days', days.filter(k => score(k, tasksOn(k)) >= GOOD).length], ['Tasks done', T9.filter(t => t.done).length], hn && ['Habits kept', Math.round(hd / hn * 100) + '%'], sum('focus') >= 1 && ['Deep focus', hours(Math.round(sum('focus') / 6) / 10)], sum('move') && ['Movement', hours(Math.round(sum('move') / 6) / 10)], sum('read') && ['Pages read', sum('read')]].filter(Boolean);
  const lights = days.flatMap(k => { const d = peek(k); return [d.joy, ...(d.jar || []).filter(q => !q.k).map(q => q.t), d.line].filter(Boolean).map(t => [k, t]); }).slice(-6).reverse(), was = S.reviews[add(w, -7)]?.next?.trim();
  const left = overdue(n).filter(t => !t.rep && t.date <= now), move = (t, v) => { if (v === 'any') { t.date = null; t.time = null; } else t.date = v; t.top = false; };
  const row = t => h('li', { class: 'task left9' }, h('label', {}, h('input', { type: 'checkbox', id: 'rl-' + t.id, onchange: e => { sparkle(e); commit(() => setTaskDone(t, true)); } }), h('span', { class: 'tx' }, t.text)), h('div', { class: 'row' }, h('small', {}, t.date === now ? 'Today' : fmt(t.date, { weekday: 'short', day: 'numeric', month: 'short' })), h('select', { id: 'rm-' + t.id, 'aria-label': `Move ${t.text} to`, onchange: e => { const v = e.target.value; if (v) undoable(v === 'any' ? 'It waits under Any day.' : `Moved to ${nameOf(v)}.`, () => move(t, v)); } }, h('option', { value: '' }, 'Move to'), ahead.map(k => h('option', { value: k }, k === now ? 'Today' : fmt(k, { weekday: 'long' }))), h('option', { value: 'any' }, 'Any day')), h('button', { type: 'button', class: 'mini', id: 'rg-' + t.id, onclick: () => undoable('Let go. It is off your list.', () => S.tasks = S.tasks.filter(q => q !== t)) }, 'Let it go')));
  const goals = goalsFor(add(n, 6)), set = goals.filter(g => stepTask(g, n)).length, can = S.goals.some(g => !g.done && g.year >= +n.slice(0, 4)), end = add(n, 6);
  const next = [...comingUp().filter(q => q.k >= n && q.k <= end && shown('special')).map(q => [q.k, dayTitle(q.x)]), ...S.counts.filter(c => c.date >= n && c.date <= end).map(c => [c.date, c.name]), ...S.trips.filter(t => t.from >= n && t.from <= end).map(t => [t.from, `Off to ${t.place}`])].sort((a, b) => a[0] < b[0] ? -1 : 1), plans = S.tasks.filter(t => t.date >= n && t.date <= end && !t.done).length;
  const one = () => { const v = (S.reviews[w]?.next || '').trim(); if (!v) return $('#rv-next').focus(); if (S.tasks.some(t => t.date === first && t.text === v)) return toast('It is already on your list.'); undoable(`Added to ${nameOf(first)}.`, () => S.tasks.push({ id: uid(), text: v.slice(0, 400), date: first, time: null, dur: 60, done: false, top: false, step: null })); };
  const finish = e => { sparkle(e, 40); commit(() => { reviewOf(w).did = now; }); celebrate(); ui.week = n; ui.monthly = false; go('week'); toast('Your week is ready. Rest now.'); };
  return [h('div', { class: 'head' }, h('h1', {}, 'Weekly reset'), h('div', { class: 'datebar' }, iconBtn('left', 'The week before', () => { ui.rweek = add(w, -7); render(); }, { id: 'rw1' }), h('strong', {}, `${short(w)} to ${short(add(w, 6))}`), w < monday(now) && iconBtn('right', 'The week after', () => { ui.rweek = add(w, 7); render(); }, { id: 'rw2' })), h('button', { type: 'button', class: 'mini', onclick: () => go('week') }, 'Back to Week')),
    h('div', { class: 'cols care resetc', style: '--n:3' },
      h('div', { class: 'col' }, card('Look back', {}, was && h('p', { class: 'why' }, `Last time you hoped for: ${was}`), h('dl', { class: 'facts9' }, facts.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), lights.length > 0 && [h('h3', {}, 'Little lights'), h('ul', { class: 'mini9' }, lights.map(([k, t]) => h('li', {}, h('span', {}, t), h('small', {}, fmt(k, { weekday: 'short' })))))], reviewBox(w, 'good', 'What went well?', 'A small win counts.'), reviewBox(w, 'hard', 'What was hard?', 'Be kind about it.'))),
      h('div', { class: 'col' }, card('Still open', { side: left.length > 0 && h('span', { class: 'hint' }, plural(left.length, 'task')) }, left.length ? [h('p', { class: 'hint' }, 'Give each one a day, let it wait, or let it go.'), h('ul', { class: 'list' }, left.slice(0, ui.rall ? 200 : 8).map(row)), left.length > 8 && !ui.rall && h('button', { type: 'button', class: 'mini', id: 'rl-all', onclick: () => { ui.rall = true; render(); } }, `Show ${left.length - 8} more`), left.length > 1 && h('div', { class: 'row end' }, h('button', { type: 'button', class: 'mini', id: 'rl-any', onclick: () => undoable(`${plural(left.length, 'task')} now wait under Any day.`, () => left.forEach(t => move(t, 'any'))) }, 'Let them all wait'), h('button', { type: 'button', class: 'mini', id: 'rl-mon', onclick: () => undoable(`${plural(left.length, 'task')} moved to ${nameOf(first)}.`, () => left.forEach(t => move(t, first))) }, `Move all to ${nameOf(first)}`))] : h('p', { class: 'hint' }, 'Nothing left behind. A clean page.'))),
      h('div', { class: 'col' }, card('Next steps', { class: 'stepsc', side: goals.length > 0 && h('span', { class: 'hint' }, `${set} of ${goals.length} planned`) }, goals.length ? [h('p', { class: 'hint' }, `One small step for each goal, ${short(n)} to ${short(end)}.`), h('ul', { class: 'steps9' }, goals.map(g => stepRow(g, n)))] : [h('p', { class: 'hint' }, can ? 'Choose up to three goals for this season, and give each one a small step for the week.' : 'Plant a goal, and each week you can give it one small step here.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', onclick: () => go('goals') }, can ? 'Choose goals' : 'Plant a goal'))],
        reviewBox(w, 'next', 'One thing for next week', 'Just the one.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'rv-put', onclick: one }, `Put it on ${nameOf(first)}`))),
        (next.length > 0 || plans > 0) && card('Already coming', {}, next.length > 0 && h('ul', { class: 'mini9' }, next.map(([k, t]) => h('li', {}, h('span', {}, t), h('small', {}, fmt(k, { weekday: 'long' }))))), plans > 0 && h('p', { class: 'hint' }, `${plural(plans, 'plan')} in your week so far.`)))),
    h('div', { class: 'row mid resetend' }, h('button', { type: 'button', class: 'main large', id: 'rs-done', onclick: finish }, 'My week is ready'))];
}
