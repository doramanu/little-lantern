'use strict';
/* Late nights, repeating tasks, half-written text, goals carried into a new year, and search. Loaded before app.js; it only defines things. */

const PATHS_MORE = {
  find: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20',
  again: 'M5 11a7 7 0 0 1 12-4l2 2M19 5v4h-4M19 13a7 7 0 0 1-12 4l-2-2M5 19v-4h4',
  more: 'M5.500 12h.01M12 12h.01M18.500 12h.01'
};
const EVERY = ['day', 'week', 'month', 'year'], WHENS = { day1: 'Every day', week1: 'Every week', week2: 'Every 2 weeks', month1: 'Every month', month3: 'Every 3 months', year1: 'Every year' };
function dailySaved(o, { str, num, isDay, isTime, arr }) {
  return {
    turn: [0, 2, 4].includes(o.turn) ? o.turn : 4,
    repeats: arr(o.repeats).filter(r => isDay(r.from) && EVERY.includes(r.every) && typeof r.id === 'string' && r.id).slice(0, 300).map(r => ({
      id: str(r.id, 28), text: str(r.text) || 'Task', time: isTime(r.time) ? r.time : null, dur: num(r.dur, 15, 1440, 60), top: !!r.top, every: r.every, n: Math.round(num(r.n, 1, 365, 1)),
      days: cleanDays(r.days, r.from), dom: Math.round(num(r.dom, 1, 31, +r.from.slice(8))), from: r.from, until: isDay(r.until) ? r.until : null, made: isDay(r.made) ? r.made : null
    }))
  };
}
const cleanDays = (l, from) => { const d = [...new Set((Array.isArray(l) ? l : []).filter(n => Number.isInteger(n) && n >= 0 && n < 7))].sort(); return d.length ? d : [dow(from)]; };

/* ---------- when a day ends ---------- */
// Until the chosen hour, a late night still belongs to the day before.
const dayOf = ms => key(new Date(ms - (S?.turn ?? 4) * 36e5));
const lateNow = () => today() !== key(new Date());
const nowMins = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + (lateNow() ? 1440 : 0); };
const turnField = () => h('div', { class: 'field' }, h('span', {}, 'My day ends at'), choice('turn', [[0, 'Midnight'], [2, '2 am'], [4, '4 am']], S.turn, v => { const was = today(); commit(() => S.turn = v); if (ui.day === was) ui.day = today(); ui.seen = today(); render(); }, 'My day ends at'), h('p', { class: 'hint' }, S.turn ? 'Anything you do before then still counts for the evening before.' : 'A new day begins at midnight.'));

/* ---------- repeating tasks ---------- */
const lastDay = (y, m) => new Date(y, m, 0).getDate();
function addMonths(k, n, dom = +k.slice(8)) { const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1 + n, 1), y = d.getFullYear(), m = d.getMonth() + 1; return key(new Date(y, m - 1, Math.min(dom, lastDay(y, m)))); }
function fallsOn(r, k) {
  if (k < r.from || r.until && k > r.until) return false; const n = r.n || 1;
  if (r.every === 'day') return between(r.from, k) % n === 0;
  if (r.every === 'week') return r.days.includes(dow(k)) && Math.round(between(monday(r.from), monday(k)) / 7) % n === 0;
  const [y, m, d] = k.split('-').map(Number), months = (y - +r.from.slice(0, 4)) * 12 + m - +r.from.slice(5, 7);
  return d === Math.min(r.dom, lastDay(y, m)) && months % (r.every === 'year' ? 12 * n : n) === 0;
}
const repOf = t => t.rep ? S.repeats.find(r => r.id === t.rep) : null;
// Writes the coming days of every repeating task into the planner. Each day is written once, so one you delete or move stays that way.
function growTasks(to = add(today(), 42)) {
  const now = today(), cap = add(now, 400); let n = 0, have; if (to > cap) to = cap;
  for (const r of S.repeats) {
    if (r.made && r.made >= to) continue; have ||= new Set(S.tasks.map(t => t.id));
    for (let k = r.made ? add(r.made, 1) : r.from; k <= to; k = add(k, 1)) {
      if (k < now && k !== r.from) { k = add(now, -1); continue; }
      if (r.until && k > r.until) break; const id = `${r.id}-${k}`; if (!fallsOn(r, k) || have.has(id)) continue;
      S.tasks.push({ id, text: r.text, date: k, time: r.time, dur: r.dur, done: false, top: r.top, step: null, cal: null, rep: r.id }); n++;
    }
    r.made = to; n ||= 1;
  }
  return n > 0;
}
const viewedTo = () => [add(today(), 42), ui.day, add(ui.week, 13), ui.monthly && ui.mon ? add(ui.mon + '-01', 45) : ''].reduce((a, b) => b > a ? b : a);
function startRepeat(x, plan, from) {
  const r = { id: uid(), text: x.text.slice(0, 400), time: x.time || null, dur: x.dur || 60, top: !!x.top, every: plan.every, n: plan.n || 1, days: cleanDays(plan.days, from), dom: plan.dom || +from.slice(8), from, until: plan.until || null, made: null };
  S.repeats.push(r); growTasks(viewedTo()); return r;
}
function stopRepeat(id, from) { S.repeats = S.repeats.filter(r => r.id !== id); S.tasks = S.tasks.filter(t => t.rep !== id || t.date < from || t.done); }
const listed = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function saysRepeat(r, from) {
  const n = r.n || 1, d = r.days || [], u = n > 1 ? `Every ${n} ${r.every}s` : `Every ${r.every}`, long = i => fmt(add('2024-01-01', i), { weekday: 'long' });
  if (r.every === 'day') return u;
  if (r.every === 'week') { const w = d.length === 7 ? '' : d.join() === '0,1,2,3,4' ? 'weekday' : d.join() === '5,6' ? 'weekend' : listed(d.map(long)); return n > 1 ? u + (w ? ` on ${d.length === 5 && w === 'weekday' ? 'weekdays' : w}` : '') : `Every ${w || 'day'}`; }
  return r.every === 'month' ? `${u} on the ${nth(r.dom || +from.slice(8))}` : `${u} on ${fmt(from, { month: 'long', day: 'numeric' })}`;
}
// The newest missed day of a repeating task is enough, and none once today has its own.
function overdue(now = today()) {
  const seen = new Set(S.tasks.filter(t => t.rep && t.date === now).map(t => t.rep));
  return S.tasks.filter(t => t.date && t.date < now && !t.done && !t.cal).sort((a, b) => a.date < b.date ? 1 : -1).filter(t => { if (!t.rep) return true; if (seen.has(t.rep)) return false; seen.add(t.rep); return true; });
}
function firstOf(plan, from) { const r = { ...plan, days: cleanDays(plan.days, from), dom: plan.dom || +from.slice(8), from, until: null }; for (let k = from, i = 0; i < 800; i++, k = add(k, 1)) if (fallsOn({ ...r, n: 1 }, k)) return k; return from; }
// The "Repeat" part of a pop-up. f.plan is null, or how often it returns.
function repeatFields(f, id, draw) {
  const p = f.plan, cur = p ? p.every + p.n : '', opts = { ...WHENS }; if (p && !opts[cur]) opts[cur] = `Every ${p.n} ${p.every}s`;
  return [h('div', { class: 'grid2' }, field('Repeat', h('select', { id: id + '-rep', onchange: e => { const v = /^([a-z]+)(\d+)$/.exec(e.target.value); f.plan = v ? { every: v[1], n: +v[2], days: p?.days?.length ? p.days : [dow(f.date)], until: p?.until || null } : null; draw(); $(`#${id}-rep`)?.focus(); } }, h('option', { value: '' }, 'Never'), Object.entries(opts).map(([v, n]) => h('option', { value: v, selected: v === cur }, n)))),
    p && field('Last day (optional)', h('input', { type: 'date', id: id + '-end', min: f.date, value: p.until || '', onchange: e => { p.until = e.target.value || null; } }))),
    p?.every === 'week' && dayPicks(p.days, v => { p.days = v; draw(); })];
}
// Saves a task from its pop-up. "later" changes this day and the ones after it.
function keepTask(t, f, later) {
  const { plan, ...x } = f, r = repOf(t), was = t.done; let q;
  if (plan && x.date && (!r || later)) {
    const cut = t.date && t.date < x.date ? t.date : x.date, dom = r && t.date === x.date ? r.dom : plan.dom || +x.date.slice(8); q = r || { id: uid() };
    S.tasks = S.tasks.filter(y => y.id !== t.id && (y.rep !== q.id || y.done || y.date < cut));
    Object.assign(q, { text: x.text, time: x.time, dur: x.dur, top: x.top, every: plan.every, n: plan.n, days: cleanDays(plan.days, x.date), dom, from: x.date, until: plan.until && plan.until >= x.date ? plan.until : null, made: null });
    if (!r) S.repeats.push(q); growTasks(viewedTo()); const a = S.tasks.find(y => y.id === `${q.id}-${x.date}`); if (a) { a.done = x.done; if (S.timer.task === t.id) S.timer.task = a.id; } return;
  }
  if (r && !plan) { stopRepeat(r.id, t.date); x.rep = null; }
  Object.assign(t, x, { done: was }); if (x.done !== was) setTaskDone(t, x.done); if (!S.tasks.includes(t)) S.tasks.push(t);
}
// Puts one understood thought where it belongs.
function putAway(u) {
  const text = u.text.trim();
  if (u.bucket === 'goal') S.goals.push({ id: uid(), name: text.slice(0, 160), area: guessArea(text), year: ui.goalYear, why: '', done: false, steps: [] });
  else if (u.bucket === 'habit') S.habits.push({ id: uid(), name: text.slice(0, 80), days: u.days, from: today(), until: null });
  else if (u.bucket === 'repeat') startRepeat({ text, time: u.time, top: u.top }, u.plan, u.date || today());
  else S.tasks.push({ id: uid(), text: text.slice(0, 400), date: u.bucket === 'day' ? u.date : null, time: u.bucket === 'day' ? u.time : null, dur: 60, done: false, top: !!u.top, step: null, cal: null });
}
const NUMS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, other: 2, second: 2 };
// "every 2 weeks", "every month on the 5th", "every other monday", "every 5 may"
function hearRepeat(take) {
  let p = null; const D = w => w.match(new RegExp(DAYRE, 'gi')).map(dayIndex).filter(i => i >= 0), W = '(\\d{1,3}|other|second|two|three|four|five|six)';
  take(new RegExp(`\\b(?:every|each) ${W} (day|week|month|year)s?\\b`, 'i'), m => { const n = +m[1] || NUMS[m[1].toLowerCase()]; if (!n || n > 365) return false; p = { every: m[2].toLowerCase(), n }; })
    || take(new RegExp(`\\b(?:every|each) (?:other|second) (${DAYRE})\\b`, 'i'), m => { p = { every: 'week', n: 2, days: D(m[1]) }; })
    || take(/\b(?:fortnightly|every fortnight)\b/i, () => { p = { every: 'week', n: 2 }; })
    || take(/\b(?:every|each) month(?: on)?(?: the)? (\d{1,2})(?:st|nd|rd|th)\b/i, m => { if (+m[1] < 1 || +m[1] > 31) return false; p = { every: 'month', n: 1, dom: +m[1] }; })
    || take(/\b(?:on )?(?:the )?(\d{1,2})(?:st|nd|rd|th)(?: day)?(?: of)? (?:every|each) month\b/i, m => { if (+m[1] < 1 || +m[1] > 31) return false; p = { every: 'month', n: 1, dom: +m[1] }; })
    || take(new RegExp(`\\b(?:every|each) (?=${MONRE} \\d|\\d{1,2}(?:st|nd|rd|th)?(?: of)? ${MONRE})`, 'i'), () => { p = { every: 'year', n: 1 }; })
    || take(/\b(?:every|each) (\d{1,2})(?:st|nd|rd|th)\b/i, m => { if (+m[1] < 1 || +m[1] > 31) return false; p = { every: 'month', n: 1, dom: +m[1] }; })
    || take(/\b(?:every|each) (week|month|year)\b/i, m => { p = { every: m[1].toLowerCase(), n: 1 }; })
    || take(/\b(weekly|monthly|yearly|annually)\s*$/i, m => { p = { every: { w: 'week', m: 'month' }[m[1][0].toLowerCase()] || 'year', n: 1 }; });
  if (p && p.every !== 'day' && !p.days) take(new RegExp(`\\bon (${DAYRE}(?:(?:\\s*(?:,|&|and)\\s*)${DAYRE})*)\\b`, 'i'), m => { if (p.every !== 'week') return false; p.days = [...new Set(D(m[1]))].sort(); });
  return p;
}
// 5/3 is 5 March, except where people write the month first.
const monthFirst = () => { try { return /^America\/|^Pacific\/Honolulu/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) && new Intl.DateTimeFormat(navigator.language).formatToParts(new Date(2024, 0, 9))[0].type === 'month'; } catch (_) { return false; } };
function numberDate(a, b, y, now) {
  let [d, m] = monthFirst() ? [+b, +a] : [+a, +b]; if (m > 12 && d <= 12) [d, m] = [m, d]; if (m < 1 || m > 12 || d < 1) return null;
  const Y = y ? (+y < 100 ? 2000 + +y : +y) : +now.slice(0, 4); if (d > lastDay(Y, m)) return null; let k = key(new Date(Y, m - 1, d)); if (!y && k < now) k = key(new Date(Y + 1, m - 1, d)); return k;
}

/* ---------- half-written text ---------- */
// Kept apart from the planner itself, and cleared as soon as you add what you wrote.
const DRAFTS = 'moonlit-planner-drafts'; let draftT;
function keepDrafts() { clearTimeout(draftT); if (typeof ui !== 'object' || locked) return; const o = Object.fromEntries(Object.entries(ui.drafts).filter(([, v]) => typeof v === 'string' && v.trim())); try { if (Object.keys(o).length) localStorage.setItem(DRAFTS, JSON.stringify(o)); else localStorage.removeItem(DRAFTS); } catch (_) { } }
function bringDrafts() { try { const o = JSON.parse(localStorage.getItem(DRAFTS) || '{}'); for (const [k, v] of Object.entries(o)) if (typeof v === 'string' && !ui.drafts[k]) ui.drafts[k] = v.slice(0, 20000); } catch (_) { } }
addEventListener('input', () => { clearTimeout(draftT); draftT = setTimeout(keepDrafts, 300); });
addEventListener('pagehide', keepDrafts);

// A refresh returns you to the page you were on, without the opening screen.
const refreshed = () => { try { return performance.getEntriesByType('navigation')[0]?.type === 'reload'; } catch (_) { return false; } };
addEventListener('pagehide', () => { try { if (typeof ui === 'object') sessionStorage.setItem('lantern-page', ui.view); } catch (_) { } });
function samePage() { try { const v = refreshed() && sessionStorage.getItem('lantern-page'); if (v && $('#nav-' + v)) go(v); } catch (_) { } }

/* ---------- goals that were not finished last year ---------- */
function carryCard(y) {
  if (y !== goalYear() && y !== +today().slice(0, 4)) return null;
  const l = S.goals.filter(g => g.year < y && !g.done && !g.rest); if (!l.length) return null; const bring = L => L.forEach(g => { g.year = y; g.q = []; });
  return card('Still growing', { class: 'carryc', side: l.length > 1 && h('button', { type: 'button', class: 'mini', id: 'carry-all', onclick: () => undoable(`${plural(l.length, 'goal')} brought into ${y}.`, () => bring(l)) }, 'Bring them all') }, h('p', { class: 'hint' }, `These goals are not finished yet. Bring the ones you still want into ${y}, with every step you already took.`),
    h('ul', { class: 'list' }, l.map(g => { const n = g.steps.filter(p => p.done).length; return h('li', { class: 'task' }, h('span', { class: 'tx' }, g.name), h('small', {}, `${g.year}` + (g.steps.length ? `, ${n} of ${plural(g.steps.length, 'step')}` : '')), h('button', { type: 'button', class: 'mini', id: 'carry-' + g.id, onclick: () => undoable(`“${g.name}” now grows in ${y}.`, () => bring([g])) }, `Bring to ${y}`), h('button', { type: 'button', class: 'mini', onclick: () => undoable('Let go. It stays on its own year’s page.', () => g.rest = true) }, 'Let it go')); })));
}

/* ---------- search everything ---------- */
const plain = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function lookFor(q) {
  const w = plain(q).split(/\s+/).filter(Boolean), out = [], now = today(), hit = (...l) => { const z = plain(l.filter(Boolean).join(' ')); return w.every(x => z.includes(x)); }; if (!w.length) return out;
  const put = (kind, text, sub, at, open) => out.push({ kind, text, sub, at, open }), short = k => k ? fmt(k, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const bit = v => { const t = String(v).replace(/\s+/g, ' '), i = Math.max(0, plain(t).indexOf(w[0]) - 40); return (i ? '…' : '') + t.slice(i, i + 130) + (t.length > i + 130 ? '…' : ''); };
  const seen = new Set(); for (const t of [...S.tasks].sort((a, b) => (a.date >= now ? 0 : 1) - (b.date >= now ? 0 : 1) || ((a.date || '') < (b.date || '') ? -1 : 1) * (a.date >= now ? 1 : -1))) if (hit(t.text)) { if (t.rep) { if (seen.has(t.rep)) continue; seen.add(t.rep); } put(t.cal ? 'Calendar' : 'Tasks', t.text, (t.date ? short(t.date) : 'Any day') + (t.done ? ', done' : repOf(t) ? ', repeats' : ''), t.date, () => taskDialog(t)); }
  for (const g of S.goals) if (hit(g.name, g.why, ...g.steps.map(p => p.text))) { const p = !hit(g.name) && g.steps.find(x => hit(x.text)); put('Goals', p ? p.text : g.name, p ? `A step in ${g.name}` : `${g.year}`, null, () => { ui.goalYear = g.year; ui.season = null; go('goals'); $('#gl-' + CSS.escape(g.id))?.scrollIntoView({ block: 'center' }); }); }
  for (const n of S.notes) if (hit(n.title, n.text)) put('Notes', n.title || bit(n.text), n.title && n.text ? bit(n.text) : '', n.at, () => noteDialog(n));
  for (const k of Object.keys(S.days).sort().reverse()) { const d = S.days[k], l = [d.entry, d.line, d.joy, ...(d.good || []), ...(d.jar || []).map(x => x.t), ...Object.values(d.thanks || {}), ...(d.pics || []).map(p => p.note)].filter(v => typeof v === 'string' && v); if (l.length && hit(...l)) put('Days', bit(l.find(v => hit(v)) || l[0]), fmt(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), k, () => { go('journal'); ui.jday = k; render(); }); }
  for (const l of S.letters) if (!l.hide && (!l.open || l.open <= now) && hit(l.text, l.to, l.when && 'open when ' + l.when)) put('Letters', letterName(l), l.lock ? 'Password' : bit(l.text), l.written, () => openLetter(l));   // sealed ones stay secret
  for (const [k, m] of Object.entries(S.months)) if (hit(m.word, m.good, m.learn, m.next, ...m.aims.map(a => a.text))) put('Months', fmt(k + '-01', { month: 'long', year: 'numeric' }), bit([m.word, ...m.aims.map(a => a.text), m.good, m.learn, m.next].find(v => v && hit(v)) || m.word || ''), k, () => { ui.monthly = true; ui.mon = k; go('week'); });
  const page = v => () => go(v), sect = [['Habits', liveHabits(), x => [x.name], page('today')], ['Books', S.books, x => [x.title, x.author, x.note], x => { go('nook'); bookDialog(x); }], ['Watchlist', S.watch, x => [x.title, x.note, S.wcats.filter(c => x.cats.includes(c.id)).map(c => c.name).join(', ')], x => { go('nook'); watchDialog(x); }], ['Songs', S.songs, x => [x.title, x.artist], page('nook')], ['Brainstorm boards', S.boards, x => [x.name, x.words], x => { go('goals'); drawBoard(x); }], ['Skills', S.skills, x => [x.name, x.note], page('studio')], ['Projects', S.projects, x => [x.name, x.about], page('studio')], ['Words', S.corners.flatMap(c => c.words || []), x => [x.w, x.r, x.m], page('studio')], ['Shopping', S.wants, x => [x.name, x.note], x => { go('home'); wantDialog(x); }], ['Travel', S.trips, x => [x.place, x.note, ...x.plan.map(p => p.t)], x => { go('home'); tripDialog(x); }], ['What I love', S.loves, x => [x.t], page('reflect')], ['Question books', S.told, x => [x.name, x.by || '', ...x.a.flatMap(a => [a.q, ansWords(a)])], x => { go('reflect'); const q = S.asks.find(s9 => s9.id === x.set); if (x.done || !q) readTold(x); else askSet(q, x.by ? x : undefined); }], ['Skincare', [...S.skin.steps, ...S.skin.shelf], x => [x.name], page('care')], ['Groceries', S.shop, x => [x.name], page('home')], ['Special days', S.sdays, x => [dayTitle(x), longDate(nextOf(x)), x.note, x.name, ...x.given.map(g => g.t)], x => { go('home'); specialDialog(x); }], ['Countdowns', S.counts, x => [x.name, short(x.date)], page('home')], ['Money', [...S.money.items].reverse().filter(x => x.note), x => [x.note, S.money.cur + x.amt, short(x.date)], page('home')], ['Vision board', S.vision, x => [x.title], page('goals')]];
  for (const [kind, l, f, open] of sect) for (const x of l) { const v = f(x).filter(Boolean); if (hit(...v)) put(kind, v[0], bit(v.slice(1).join(', ')), null, () => open(x)); }
  for (const [y, l] of Object.entries(S.bingo)) for (const x of l) if (x.t && hit(x.t)) put('Bingo', x.t, y + (x.d ? ', done' : ''), null, () => { ui.goalYear = +y; go('goals'); $('.bingoc,.bcell')?.scrollIntoView({ block: 'center' }); });
  return out;
}
function searchAll() {
  if ($('dialog')) return; let v = ui.find || '', T; const box = h('div', { class: 'found', 'aria-live': 'polite' });
  dialog('Search your planner', close => {
    const fill = () => { const l = lookFor(v), by = {}; l.forEach(x => (by[x.kind] ||= []).push(x)); box.replaceChildren(...(!v.trim() ? [h('p', { class: 'hint' }, 'Tasks, goals, notes, days, jar notes, books and more. Sealed letters stay secret.')] : !l.length ? [h('p', { class: 'hint' }, 'Nothing matches that. Try fewer or shorter words.')] : Object.entries(by).flatMap(([k, a]) => { const all = ui.findAll === k; return [h('h3', {}, k), ...a.slice(0, all ? 60 : 5).map(x => h('button', { type: 'button', class: 'hit', onclick: () => { close(); x.open(); } }, h('b', {}, x.text), x.sub && h('small', {}, x.sub))), a.length > 5 && !all && h('button', { type: 'button', class: 'mini', onclick: () => { ui.findAll = k; fill(); } }, `Show ${a.length - 5} more`)].filter(Boolean); }))); };
    ui.findAll = null; fill();
    return [h('input', { type: 'search', id: 'find', value: v, maxlength: 100, autocomplete: 'off', placeholder: 'What are you looking for?', 'aria-label': 'Search your planner', oninput: e => { v = ui.find = e.target.value; ui.findAll = null; clearTimeout(T); T = setTimeout(fill, 120); } }), box];
  }, 'wide finder'); $('#find').focus(); $('#find').select();
}
addEventListener('keydown', e => { const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ''); if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) && !$('dialog') && !ui.locked) { e.preventDefault(); searchAll(); } });

/* ---------- the phone menu ---------- */
const NEAR = ['today', 'week', 'journal'], title = v => v[0].toUpperCase() + v.slice(1);
function morePages() {
  dialog('All pages', close => h('div', { class: 'pages9' }, h('button', { type: 'button', id: 'mp-find', onclick: () => { close(); searchAll(); } }, icon('find'), 'Search'), ['reflect', 'care', 'home', 'studio', 'nook', 'goals', 'focus', 'year', 'settings'].map(v => h('button', { type: 'button', id: 'mp-' + v, 'aria-current': ui.view === v ? 'page' : null, onclick: () => { close(); go(v); } }, icon(v), title(v))), canApp() && h('button', { type: 'button', id: 'mp-app', onclick: () => { close(); installApp(); } }, icon('plus'), 'Get the app')), 'quick');
}
