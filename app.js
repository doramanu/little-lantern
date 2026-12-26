'use strict';
/* Little Lantern, a life planner. The storage names below keep the planner's first name on purpose: changing them would lose saved entries. Everything is kept in this browser's local storage; nothing is sent anywhere. */

/* ---------- small helpers ---------- */
const $ = (q, r = document) => r.querySelector(q);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
function fill(el, props, kids) {
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter(x => x != null && x !== false));
  return el;
}
const h = (t, p, ...k) => fill(document.createElement(t), p, k);
const s = (t, p, ...k) => fill(document.createElementNS('http://www.w3.org/2000/svg', t), p, k);
const PATHS = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', rows: 'M9 6h12M9 12h12M9 18h12M3.500 6h.01M3.500 12h.01M3.500 18h.01',
  view: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9h.01',
  ...PATHS_MORE,
  today: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  home: 'M4 11.5L12 4l8 7.5M6 10v10h12V10M10 20v-6h4v6',
  week: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4M9 14h2M14 14h1M9 17h2',
  goals: 'M12 21v-8M12 13c-4 0-6-2.5-6-7 2.500 0 4.500 1 6 3 1.500-2 3.500-3 6-3 0 4.500-2 7-6 7zM12 9c-1.500-2-1.500-4 0-6 1.500 2 1.500 4 0 6zM12 19c-2 0-4-1-5-3M12 19c2 0 4-1 5-3',
  focus: 'M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z',
  year: 'M12 3l1.800 7.200L21 12l-7.200 1.800L12 21l-1.800-7.200L3 12l7.200-1.800z',
  care: 'M12 20C4 14.500 3 9.500 5 7c2-2.500 5.500-2 7 1 1.500-3 5-3.500 7-1 2 2.500 1 7.500-7 13z',
  journal: 'M12 6.500C10 5 7 4.500 4 5v13.500c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500V20M7 9.500h2.500M7 13h2.500M14.500 9.500H17',
  reflect: 'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-7l-4.500 3.500V17H5a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 5 5zM9.800 9.300a2.300 2.300 0 1 1 3.200 2.100c-.7.3-1 .7-1 1.400M12 14.600v.1',
  studio: 'M9 18.500a2.500 2.500 0 1 1-2.500-2.500H9zM9 18.500V6l10-2v12.500M19 16.500A2.500 2.500 0 1 1 16.500 14H19M9 10l10-2',
  nook: 'M5 9h11v5.500a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.500h1.500a2.200 2.200 0 0 1 0 4.500H16M8.500 3q-1.500 1.500 0 3M12.500 3q-1.500 1.500 0 3M4 21h13',
  pauto: 'M12 7v5l3.500 2M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', pdawn: 'M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.500 6.500L12 4l2.500 2.500M4.500 12l1.800 1M19.500 12l-1.800 1', pday: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800', pdusk: 'M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.500 6.500L12 9l2.500-2.500M4.500 12l1.800 1M19.500 12l-1.800 1', pnight: 'M19 14.500A7.500 7.500 0 1 1 9.500 5a6 6 0 0 0 9.500 9.500z',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.500l4.500 4.500L19 7.500', x: 'M6 6l12 12M18 6L6 18',
  left: 'M14.500 5l-7 7 7 7', right: 'M9.500 5l7 7-7 7', edit: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14',
  dye: 'M12 3a9 9 0 1 0 0 18c1.700 0 2-1.200 1.400-2.300-.7-1.300 0-2.700 1.600-2.700H17a4 4 0 0 0 4-4c0-5-4-9-9-9zM7.500 12.500v.01M9 8.500v.01M13 7v.01M16.500 9.500v.01', down: 'M6 9l6 6 6-6', up: 'M12 19V5M6 11l6-6 6 6', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'
};
const icon = n => s('svg', { class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: PATHS[n] }));
const iconBtn = (n, label, onclick, extra) => h('button', { type: 'button', class: 'ib', 'aria-label': label, title: label, onclick, ...extra }, icon(n));

/* ---------- dates (always local) ---------- */
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (k, n) => { const d = date(k); return key(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
const today = () => dayOf(Date.now());                          // see daily.js: late nights still count for the day before
const dow = k => (date(k).getDay() + 6) % 7;                    // Monday = 0
const monday = k => add(k, -dow(k));
const FMTS = new Map();
const fmt = (k, o) => { const q = o ? JSON.stringify(o) : ''; let f = FMTS.get(q); if (!f) FMTS.set(q, f = new Intl.DateTimeFormat('en', o)); return f.format(date(k)); };
const longDate = k => fmt(k, { weekday: 'long', month: 'long', day: 'numeric' });
const mins = t => { const [a, b] = t.split(':').map(Number); return a * 60 + b; };
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const clock = t => { const m = mins(t); return new Date(2000, 0, 1, 0, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const hours = n => { const m = Math.round(n * 60); return m && m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`; };

/* ---------- saved data ---------- */
const KEY = 'moonlit-planner-v1';
const AREAS = ['Health', 'Mind', 'Love', 'Family', 'Friends', 'Work', 'Money', 'Growth'];
const THEMES = { paper: 'Paper & Ink', alpine: 'Alpine Cabin', dear: 'Dear February', sakura: 'Sakura Lanterns', cloud: 'April Cloudlands', quest: 'Lantern Quest', garden: 'Moon Garden', coast: 'Coastal Morning', sunny: 'Sunbeam Nook', wish: 'Wishlight', lagoon: 'Mermaid Lagoon', academy: 'Lantern Academy', hollow: 'Pumpkinlight Hollow', treat: 'Trick-or-Treat Lane', hour: 'The Hollow Hour', book: 'Rainy Bookshop', noel: 'Enchanted Christmas', ink: 'Ink Café' };
const BARS = { noel: '#dc9c93', sakura: '#28184f', lagoon: '#16185e', book: '#0c261f', garden: '#150f28', coast: '#d3eae9', alpine: '#040b26', paper: '#faf3e6', ink: '#ffffff', dear: '#800820', cloud: '#cfe4fb', academy: '#0f1830', hollow: '#2b1742', quest: '#060a09', treat: '#15110e', wish: '#fbdce3', hour: '#080506', sunny: '#fdeec4' };
const MOODS = ['Heavy', 'Low', 'Steady', 'Bright', 'Radiant'];

function normalise(o) {
  o = o && typeof o === 'object' ? o : {};
  const str = (v, n = 400) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = (v, a, b, d) => Number.isFinite(v) ? clamp(v, a, b) : d;
  const isDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && key(date(v)) === v;
  const isTime = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const arr = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
  const id = v => str(v, 40) || uid();
  const T = o.targets || {}, days = {};
  for (const [k, d] of Object.entries(o.days || {})) if (isDay(k) && d && typeof d === 'object') {
    const e = days[k] = { habits: {} };
    drinksSaved(d, e); for (const [f, max] of [['sleep', 24], ['move', 1440], ['read', 2000], ['focus', 1440]]) if (Number.isFinite(d[f])) e[f] = clamp(d[f], 0, max);
    for (const f of ['mood', 'energy']) if (Number.isInteger(d[f]) && d[f] >= 1 && d[f] <= 5) e[f] = d[f];
    if (d.line) e.line = str(d.line, 1000);
    for (const [hid, v] of Object.entries(d.habits || {})) if (v === true) e.habits[hid] = true;
    lifeDay(d, e, { str, isTime }); nookDay(d, e); palsDay(d, e, { str, num, arr }); studioDay(d, e, { str, num, arr }); craftDay(d, e); wishesDay(d, e); growDay(d, e); const lk9 = lkList(d.lk); if (lk9.length) e.lk = lk9; if (d.ag === true) e.ag = true;
  }
  const t = o.timer || {};
  return {
    v: 4, ...spacesSaved(o), ...lifeSaved(o, { str, num, isDay, isTime, arr, id }), ...nookSaved(o, { str, num, isDay, arr, id }), ...themesSaved(o), ...palsSaved(o, { str, num, isDay, arr, id }), ...studioSaved(o, { str, num, isDay, arr, id }), ...keepSaved(o, { str }), ...pagesSaved(o, { str, arr, id }), ...dailySaved(o, { str, num, isDay, isTime, arr }), ...shelvesSaved(o, { str, num, isDay, arr, id }), ...boardSaved(o, { str, isDay, arr }), ...lettersSaved(o, { str, isDay, arr, id }), ...looksSaved(o, { str, arr, id }), ...visionSaved(o), ...wishesSaved(o, { str, num, isDay, arr, id }), ...specialSaved(o, { str, isDay, arr, id }), ...bookSaved(o, { str }), ...pagesSaved9(o, { str }), ...vistaSaved(o), ...growSaved(o, { isDay }), ...locksSaved(o), ...addsSaved(o), started: !!o.started, name: str(o.name, 40), ...mineSaved(o), ...stkSaved(o), ...taleSaved(o), ...roomSaved(o), ...nudgeSaved(o), theme: themeIn(o.theme, o) && !(o.v === 1 && o.theme === 'forest') ? o.theme : 'paper', motion: o.motion !== false,
    ...cupsSaved(o, num), targets: { water: Number.isFinite(T.water) ? clamp(toMl(Math.max(0, T.water)), 0, 20000) : 2000, sleep: num(T.sleep, 0, 14, 8), move: num(T.move, 0, 600, 30), read: num(T.read, 0, 500, 20) },
    lastBackup: isDay(o.lastBackup) ? o.lastBackup : null,
    habits: arr(o.habits).map(x => ({ id: id(x.id), name: str(x.name, 80) || 'Habit', days: Array.isArray(x.days) && x.days.some(n => n >= 0 && n < 7) ? [...new Set(x.days.filter(n => Number.isInteger(n) && n >= 0 && n < 7))].sort() : [0, 1, 2, 3, 4, 5, 6], from: isDay(x.from) ? x.from : today(), until: isDay(x.until) ? x.until : null, ...habitSaved(x, { str }) })),
    tasks: arr(o.tasks).map(x => ({ id: id(x.id), text: str(x.text) || 'Task', date: isDay(x.date) ? x.date : null, time: isDay(x.date) && isTime(x.time) ? x.time : null, dur: num(x.dur, 15, 1440, 60), done: !!x.done, top: !!x.top, step: x.step ? str(x.step, 40) : null, cal: x.cal ? str(x.cal, 60) : null, rep: x.rep ? str(x.rep, 28) : null, ...remOf(x.rem) })),
    goals: arr(o.goals).map(x => ({ id: id(x.id), name: str(x.name, 160) || 'Goal', area: AREAS.includes(x.area) ? x.area : 'Growth', year: num(x.year, 2000, 2200, goalYear()), why: str(x.why), done: !!x.done, ...goalSaved(x, { str }), ...goalDay(x), ...countSaved(x, { str }), steps: arr(x.steps).map(p => ({ id: id(p.id), text: str(p.text, 200) || 'Step', done: !!p.done })) })),
    wheel: Object.fromEntries(AREAS.map(a => [a, Math.round(num(o.wheel?.[a], 0, 10, 0))])),
    days, timer: { len: num(t.len, 1, 180, 25), rest: !!t.rest, ends: Number.isFinite(t.ends) ? t.ends : null, left: Number.isFinite(t.left) ? clamp(t.left, 0, 180 * 60000) : null, task: str(t.task, 40) }
  };
}
// In December people are planning the year ahead.
const planner = () => 'Little Lantern';
function goalYear() { const k = today(); return +k.slice(0, 4) + (k.slice(5, 7) === '12' ? 1 : 0); }

let S, saveFailed = false, loadWarning = '', locked = false, wasEmpty = false;
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); read9 = raw; wasEmpty = !raw; return normalise(raw ? JSON.parse(raw) : {}); }
  catch (e) { try { if (raw) localStorage.setItem(KEY + '-damaged', raw); } catch (_) { } wasEmpty = true; loadWarning = 'Your saved planner could not be read, so this is a fresh one. If you have a backup, restore it in Settings.'; return normalise({}); }
}
const isBig = () => { try { return !!localStorage.getItem(BIG); } catch (_) { return false; } };
// Reads the small store first. The large one takes over once years of entries no longer fit in it.
async function loadAll() {
  const big = isBig(), was = edits; let late = false; loadWarning = ''; let n = load(), got = !wasEmpty && !big, text = read9;
  if (!got) try { const j = await Vault.get(); if (j) { const o = JSON.parse(j); late = big && addTail(o); text = late ? JSON.stringify(o) : j; n = normalise(o); loadWarning = ''; got = true; } else if (!big) got = !loadWarning; }
  catch (_) { if (big && !S) { locked = true; loadWarning = 'Your planner could not be opened just now, so nothing is being changed. Close it and open it again.'; } }
  if (!S) S = n; else if (!got) loadWarning = ''; else if (edits !== was || unsaved || missed(text)) { takeIn(text); seen9 = text; const o = JSON.parse(text); delete o.w9; if (!alike(JSON.parse(JSON.stringify(S)), o)) { unsaved = true; writeNow(); } } else { if (text) try { heard(JSON.parse(text)); } catch (_) { } adopt(S, n); }
  Steps.rebase();
  if (got) seen9 = text;
  if (late && !locked) { unsaved = true; writeNow(); }
}
// Two windows can save within the same moment, and the browser passes saves between them with a short delay. So every save (in w9)
// lists the newest save its window had seen from each other window. When one of ours is missing there, both sets of changes are joined.
const win9 = uid(); let seen9 = null, read9 = null, count9 = 0, mine9 = [], known9 = {};
function heard(o) { for (const [k, v] of Object.entries(o?.w9 || {}).slice(0, 20)) if (k !== win9 && Array.isArray(v) && Date.now() - v[1] < 6e5 && !(known9[k]?.[0] > v[0])) known9[k] = [+v[0] || 0, v[1]]; }
// How things were before the first of our saves the other window had not seen, if there is one.
function missed(theirs) { mine9 = mine9.filter(x => Date.now() - x.at < 4000); if (!mine9.length || !theirs) return null; try { const o = typeof theirs === 'string' ? JSON.parse(theirs) : theirs, n = +o.w9?.[win9]?.[0] || 0; return mine9.find(x => x.n > n)?.was || null; } catch (_) { return null; } }
const alike = (a, b) => a === b || !!a && !!b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.hasOwn(b, k) && alike(a[k], b[k]));
function takeIn(theirs) {
  if (!theirs || !seen9 || theirs === seen9) return;
  try { Steps.flush(); const o = JSON.parse(theirs), from = missed(o) || seen9; heard(o); adopt(S, normalise(merge3(JSON.parse(from), JSON.parse(JSON.stringify(S)), o))); Steps.rebase(); } catch (_) { }
}
// b: what both started from, m: this window, t: the other one. Where both changed the same thing, this window wins; something edited in either is never deleted by the other.
function merge3(b, m, t) {
  const j = JSON.stringify, box = v => v && typeof v === 'object', bs = j(b); if (j(m) === bs) return t; if (j(t) === bs || j(m) === j(t)) return m;
  if (Array.isArray(m) && Array.isArray(t)) {
    const o = Array.isArray(b) ? b : [], all = [...o, ...m, ...t];
    if (all.length && all.every(x => box(x) && x.id)) {
      const by = l => new Map(l.map(x => [x.id, x])), B = by(o), M = by(m), T = by(t), ids = l => l.map(x => x.id), moved = j(ids(t)) === j(ids(o)), out = [];
      for (const id of new Set(moved ? [...ids(m), ...ids(t)] : [...ids(t), ...ids(m)])) {
        const p = B.get(id), x = M.get(id), y = T.get(id);
        if (x && y) out.push(merge3(p, x, y)); else if (!p || j(x || y) !== j(p)) out.push(x || y);
      }
      return out;
    }
    const sealed9 = all.length && all.every(lkOk);   // locked words cannot be joined from outside, so both versions stay and join when they are opened
    if (!sealed9 && m.length === t.length && o.length === m.length) return m.map((x, i) => merge3(o[i], x, t[i]));
    if (all.every(x => typeof x === 'string') && [o, m, t].every(l => new Set(l).size === l.length)) return [...t.filter(x => m.includes(x) || !o.includes(x)), ...m.filter(x => !t.includes(x) && !o.includes(x))];
    return m;
  }
  if (!box(m) || !box(t) || Array.isArray(m) || Array.isArray(t)) return m === undefined && t !== undefined ? t : m;
  const o = box(b) && !Array.isArray(b) ? b : {}, r = {};
  for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) { if (k === '__proto__') continue; const v = merge3(o[k], m[k], t[k]); if (v !== undefined) r[k] = v; }
  return r;
}
// Another window changed something: takes it in without swapping the objects an open pop-up is still editing.
function adopt(old, now) {
  const box = v => v && typeof v === 'object';
  if (Array.isArray(old) && Array.isArray(now)) { const had = new Map(old.filter(x => box(x) && x.id).map(x => [x.id, x])); old.splice(0, old.length); for (const x of now) { const o = box(x) && had.get(x.id); if (o) { had.delete(x.id); old.push(adopt(o, x)); } else old.push(x); } return old; }
  if (!box(old) || !box(now) || Array.isArray(old) !== Array.isArray(now)) return now;
  for (const k of Object.keys(old)) if (!(k in now)) delete old[k];
  for (const k of Object.keys(now)) old[k] = adopt(old[k], now[k]); return old;
}
// Small planners are written at once. Once writing takes noticeable time, it waits for a short pause in typing.
let unsaved = false, since = 0, saveT, cost = 0, edits = 0;
function save() {
  if (locked) return; stampGoals(); keepDrafts(); edits++; unsaved = true; Steps.heard(); if (cost < 12) return writeNow();
  clearTimeout(saveT); since ||= Date.now(); saveT = setTimeout(writeNow, clamp(since + 3000 - Date.now(), 0, 500));
}
function writeNow() {
  clearTimeout(saveT); if (!unsaved || locked) return; unsaved = false; since = 0; const t0 = performance.now(), big = isBig();
  if (!big) try { takeIn(localStorage.getItem(KEY)); } catch (_) { }
  count9++; for (const k in known9) if (Date.now() - known9[k][1] > 6e5) delete known9[k];
  const j = `{"w9":${JSON.stringify({ ...known9, [win9]: [count9, Date.now()] })},${JSON.stringify(S).slice(1)}`; if (seen9) { mine9.push({ n: count9, at: Date.now(), was: seen9 }); if (mine9.length > 12) mine9.splice(1, 1); } seen9 = j;
  if (big && j.length > 5e6) toVault(j, true);
  else try { localStorage.setItem(KEY, j); if (big) localStorage.removeItem(BIG); saveFailed = false; toVault(j, false); }
  catch (e) { toVault(j, true); }
  cost = performance.now() - t0;
}
addEventListener('blur', () => writeNow());
const cannotSave = () => { if (!saveFailed) toast('Your changes are not being saved. This browser is blocking or out of storage. Download a backup in Settings.', null, 12000); saveFailed = true; };
const day = k => { touched.add(k); return S.days[k] ||= { habits: {} }; };
const peek = k => S.days[k] || { habits: {} };

/* ---------- rules ---------- */
const tasksOn = k => S.tasks.filter(t => t.date === k);
const byTime = (a, b) => (a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : 0;
const habitsOn = k => S.habits.filter(x => x.from <= k && (!x.until || k < x.until) && x.days.includes(dow(k)));
const liveHabits = () => S.habits.filter(x => !x.until);
function score(k, tasks = tasksOn(k)) {
  const d = peek(k), T = S.targets, hs = habitsOn(k), parts = []; tasks = tasks.filter(t => !t.cal);
  if (tasks.length) parts.push([30, tasks.filter(t => t.done).length / tasks.length]);
  if (hs.length) parts.push([30, hs.filter(x => d.habits[x.id]).length / hs.length]);
  for (const f of ['water', 'sleep', 'move', 'read']) if (T[f]) parts.push([10, Math.min(1, (d[f] || 0) / T[f])]);
  const w = parts.reduce((a, p) => a + p[0], 0), v = w ? parts.reduce((a, p) => a + p[0] * p[1], 0) / w : 0;
  return v || null;
}
const GOOD = .6;
function streak(x, k = today()) {
  let n = 0, c = k; if (!peek(c).habits[x.id]) c = add(c, -1);
  for (let i = 0; i < 1500 && c >= x.from; i++, c = add(c, -1)) { if (!x.days.includes(dow(c))) continue; if (!peek(c).habits[x.id]) break; n++; }
  return n;
}
function setTaskDone(t, v) {
  t.done = v;
  if (t.step) for (const g of S.goals) for (const p of g.steps) if (p.id === t.step) p.done = v;
}

/* ---------- reading loose thoughts ---------- */
const DAYNAMES = [['monday', 'mon'], ['tuesday', 'tues', 'tue'], ['wednesday', 'wed'], ['thursday', 'thurs', 'thur', 'thu'], ['friday', 'fri'], ['saturday', 'sat'], ['sunday', 'sun']];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAYRE = '(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?s?';
const dayIndex = w => DAYNAMES.findIndex(n => n.includes(w.toLowerCase().replace(/^(.*day)s$/, '$1')));
const MONRE = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
function understand(raw, base = today()) {
  let t = ' ' + raw.trim().replace(/^[-*•\d.)\]]+\s+/, '') + ' ';
  const out = { bucket: 'week', date: null, time: null, days: null }, now = today();
  const take = (re, fn) => { const m = t.match(re); if (m && fn(m) !== false) { t = t.replace(m[0], ' '); return true; } return false; };
  const isGoal = /\b(goal|this year|next year|(in|by|for) 20\d\d|by (the )?end of|become|learn (to|how|a |an |some )?|save (up )?[£$€₹]?\s?\d|lose \d+ ?(kg|lb|kilo|pound)|run a (half|marathon)|write a book|start a (business|company|blog|channel)|get (fit|healthy|promoted|stronger))\b/i.test(t);
  if (take(/\btonight(?: at)? (\d{1,2})(?!\s*[ap:.\d])/i, m => { if (+m[1] < 5 || +m[1] > 11) return false; out.time = hhmm(+m[1] * 60 + 720); out.date = now; out.bucket = 'day'; }));
  else take(/\b(?:at\s+|@\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?m\b\.?/i, m => { let H = +m[1] % 12 + (m[3].toLowerCase() === 'p' ? 12 : 0), M = +(m[2] || 0); if (+m[1] > 12 || M > 59) return false; out.time = hhmm(H * 60 + M); })
    || take(/\b(?:at\s+|@\s*)?([01]?\d|2[0-3]):([0-5]\d)\b/i, m => { out.time = hhmm(+m[1] * 60 + +m[2]); })
    || take(/\bat\s+(\d{1,2})(?=\s|$)/i, m => { let H = +m[1]; if (H > 23) return false; if (H >= 1 && H <= 6) H += 12; out.time = hhmm(H * 60); });
  let plan = hearRepeat(take);
  const habit = !plan && (take(/\b(?:every ?day|each day|daily|every (?:morning|night|evening))\b/i, () => { out.days = [0, 1, 2, 3, 4, 5, 6]; })
    || take(/\b(?:every|each) weekdays?\b/i, () => { out.days = [0, 1, 2, 3, 4]; }) || take(/\b(?:every|each) weekend\b/i, () => { out.days = [5, 6]; })
    || take(new RegExp(`\\b(?:every|each)\\s+(${DAYRE}(?:(?:\\s*(?:,|&|\\/|and)\\s*|\\s+)${DAYRE})*)\\b`, 'i'), m => { const l = m[1].match(new RegExp(DAYRE, 'gi')).map(dayIndex).filter(i => i >= 0); if (!l.length) return false; out.days = [...new Set(l)].sort(); }));
  if (habit && out.time) plan = { every: out.days.length === 7 ? 'day' : 'week', n: 1, days: out.days };
  if (habit) out.bucket = 'habit';
  else {
    const set = k => { out.date = k; out.bucket = 'day'; };
    take(/\b(?:today|tonight|this (?:morning|afternoon|evening))\b/i, () => set(now))
      || take(/\bday after tomorrow\b/i, () => set(add(now, 2))) || take(/\b(?:tomorrow|tmrw?|tmr)\b/i, () => set(add(now, 1)))
      || take(/\bin (\d{1,3}|an?|one|two|three|four|five|six) (day|week|month|year)s?\b/i, m => { const n = +m[1] || NUMS[m[1].toLowerCase()], u = m[2].toLowerCase(); if (u === 'month' || u === 'year') { if (isGoal || n > 60) return false; set(addMonths(now, u === 'year' ? n * 12 : n)); } else set(add(now, n * (u === 'week' ? 7 : 1))); })
      || take(/\b(?:on |by |due |before )?(20\d\d)-(\d\d)-(\d\d)\b/i, m => { const k = `${m[1]}-${m[2]}-${m[3]}`; if (key(date(k)) !== k) return false; set(k); })
      || take(/\b(?:on |by |due |before )(\d{1,2})\/(\d{1,2})(?:\/(20\d\d|\d\d))?(?![\/\d])/i, m => { const k = numberDate(m[1], m[2], m[3], now); if (!k) return false; set(k); })
      || take(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d\d|\d\d)(?![\/\d])/, m => { const k = numberDate(m[1], m[2], m[3], now); if (!k) return false; set(k); })
      || take(/\bthis weekend\b/i, () => set(dow(now) >= 5 ? now : add(monday(now), 5)))
      || take(new RegExp(`\\b(on |this |next |by )?(${DAYRE})\\b`, 'i'), m => {
        const w = m[2].toLowerCase(), i = dayIndex(w); if (i < 0 || (!m[1] && ['sat', 'sun', 'wed'].includes(w))) return false;
        if (/next/i.test(m[1] || '')) set(add(monday(now), 7 + i)); else set(add(now, ((i - dow(now) + 7) % 7) || 7));
      })
      || take(new RegExp(`\\b(?:on |by )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${MONRE}\\b(?:,? (20\\d\\d))?`, 'i'), m => onDate(+m[1], m[2], m[3]))
      || take(new RegExp(`\\b(?:on |by )?${MONRE} (\\d{1,2})(?:st|nd|rd|th)?\\b(?:,? (20\\d\\d))?`, 'i'), m => onDate(+m[2], m[1], m[3]));
    function onDate(d, mon, y) { const mi = MONTHS.indexOf(mon.slice(0, 3).toLowerCase()); let k = key(new Date(+(y || now.slice(0, 4)), mi, d)); if (date(k).getDate() !== d) return false; if (!y && k < now) k = key(new Date(+now.slice(0, 4) + 1, mi, d)); set(k); }
    if (!out.date && out.time) set(base);
    // Just after midnight, a time later in the day means the day about to begin.
    if (out.date === now && out.time && lateNow() && mins(out.time) >= S.turn * 60 && !/\btonight\b/i.test(raw)) out.date = add(now, 1);
    if (!out.date && !plan) { if (isGoal) out.bucket = 'goal'; else take(/\b(?:this|next) week\b/i, () => { }); }
  }
  if (plan) {
    let from = habit || !out.date ? (base > now ? base : now) : out.date; if ((habit || !out.date || out.date === now) && from === now && out.time && out.time < hhmm(nowMins())) from = add(now, 1);
    out.bucket = 'repeat'; out.plan = plan; if (plan.every === 'week' && !plan.days) plan.days = [dow(from)]; out.date = firstOf(plan, from); if (plan.every === 'week') plan.days = cleanDays(plan.days, out.date);
  }
  t = t.replace(/\s+/g, ' ').trim().replace(/^(?:goal|todo|to do)\s*:\s*/i, '').replace(/[\s,]+(?:on|at|by)$/i, '').replace(/^[,\s]+|[,\s]+$/g, '');
  out.text = (t || raw.trim()).replace(/^./, c => c.toUpperCase());
  return out;
}
const splitThoughts = txt => txt.split(/[\n;]+/).flatMap(l => /\b(every|each)\b/i.test(l) || /\d,\d/.test(l) ? [l] : l.split(',')).map(x => x.trim()).filter(Boolean);

/* ---------- screen state ---------- */
const ui = { view: 'today', day: today(), week: monday(today()), year: +today().slice(0, 4), pick: today(), goalYear: goalYear(), seen: today(), drafts: {}, from: {} };
let dragging = false;

function commit(fn) { if (fn) fn(); hideUndo(); save(); render(); if (ui.cheer) { ui.cheer = false; cheer(); } checkTrophies(); checkRoom(); Nudge.tidy(); }
function undoable(msg, fn) { Steps.flush(); const snap = JSON.stringify(S); commit(fn); const st = Steps.last(); toast(msg, ['Undo', () => { if (st) return Steps.undo(st); S = normalise(JSON.parse(snap)); save(); render(); }]); }
let toastT;
function toast(msg, act, ms = 7000) {
  const el = $('#toast'); clearTimeout(toastT);
  el.replaceChildren(h('div', { class: 'toast' }, h('span', {}, msg), act && h('button', { type: 'button', class: 'link', onclick: () => { el.replaceChildren(); act[1](); } }, act[0]), iconBtn('x', 'Dismiss', () => el.replaceChildren())));
  toastT = setTimeout(() => el.replaceChildren(), ms);
}
const hideUndo = () => { if ($('#toast .link')) $('#toast').replaceChildren(); };
const sparkle = (e, n) => { ui.cheer = true; const r = (e.currentTarget || e.target).getBoundingClientRect(); Scene.burst(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2, n); };

function applyTheme() {
  keepMine(); const look = dressUp(); document.documentElement.dataset.theme = S.theme; document.documentElement.classList.toggle('still', !S.motion);
  $('meta[name=theme-color]').content = look.eve || S.theme === 'paper' ? getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || BARS[S.theme] : BARS[S.theme];
  Scene.set(isMine() ? 'own' : S.theme, S.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches, look);
}
function render() {
  if (ui.locked) return; leavePages(); if (S.repeats.length) { Steps.flush(); if (growTasks(viewedTo())) { save(); Steps.flush(true); } }
  const stay = ui.enter ? null : scrollY, a = document.activeElement, id = a && a !== document.body && a.id, text = id && 'selectionStart' in a && a.type !== 'number' ? [a.selectionStart, a.selectionEnd] : null;
  const keep = {}; document.querySelectorAll('[data-keep]').forEach(e => keep[e.dataset.keep] = [e.scrollTop, e.scrollLeft]);
  const views = { today: viewToday, week: weekPage, care: viewCare, home: viewHome, nook: viewNook, goals: viewGoals, focus: viewFocus, year: viewYear, journal: viewJournal, reflect: viewReflect, reset: viewReset, studio: viewStudio, settings: viewSettings };
  if (/^[pc]-/.test(ui.view) && !ownOf(ui.view)) ui.view = ui.view[0] === 'c' ? 'studio' : 'today'; const vis = pageOn(); ui.gone = []; freshBoxes();
  slimNow(); $('#nav').replaceChildren(brand(), h('div', { class: 'navtop' }, h('button', { type: 'button', id: 'nav-add', 'aria-label': 'Add anything', title: 'Add anything (N)', onclick: quickAdd }, icon('plus'), h('span', {}, 'Add')), h('button', { type: 'button', id: 'nav-find', 'aria-label': 'Search your planner', title: 'Search (Ctrl K)', onclick: searchAll }, icon('find'))), ...navList(vis), slimButton(), isWorld() && shown('pal') ? palSpot() : '');
  const own9 = ownOf(ui.view); $('#main').className = 'v-' + (own9 ? 'own' : ui.view) + (ui.enter && lively() ? ' enter' : '') + (ui.tidy && canTidy(ui.view) ? ' tidying' : ''); $('#main').replaceChildren(...[own9 ? viewOwn() : views[ui.view]()].flat(9).filter(Boolean)); { const t = $('#main .head h1'); if (t && !own9 && S.nav.n[ui.view] && t.textContent === title(ui.view)) t.textContent = navName(ui.view); } tidyPage($('#main')); pageStickers($('#main'));
  document.querySelectorAll('[data-keep]').forEach(e => { const k = keep[e.dataset.keep]; if (k) { e.scrollTop = k[0]; e.scrollLeft = k[1]; } else if (e.dataset.keep === 'week') { e.scrollTop = 7 * HOUR - 6; const c = e.querySelector('.now-col'); if (c && e.scrollWidth > e.clientWidth) e.scrollLeft = c.offsetLeft - 54; } });
  if (ui.menuAt !== ui.view) { ui.menuAt = ui.view; const on = $('#nav [aria-current]')?.getBoundingClientRect(), foot = $('#nav .navfoot')?.getBoundingClientRect(); if (on && foot && innerWidth > 860 && on.bottom > foot.top) $('#nav').scrollTop += on.bottom - foot.top + 6; }
  if (ui.enter) { ui.enter = false; document.querySelectorAll('#main .card').forEach((c, i) => c.style.setProperty('--i', Math.min(i, 9))); document.querySelector('#nav [aria-current] svg')?.classList.add('hop'); Glow.rise($('#main')); }
  setTimeout(paintThumbs, 30); if (stay !== null && Math.abs(scrollY - stay) > 1) scrollTo({ top: stay, behavior: 'instant' });
  if (id) { const n = document.getElementById(id); if (n && n !== document.activeElement) { n.focus({ preventScroll: true }); if (text) try { n.setSelectionRange(...text); } catch (_) { } } }
}
function go(v) { lockAgain(v === 'journal' ? today() : ''); if (v === 'today' || v === 'care' || v === 'studio') ui.day = today(); if (v === 'journal') ui.jday = today(); ui.view = v; if (ui.build !== v) ui.build = null; ui.enter = true; ui.from = {}; render(); scrollTo(0, 0); }
// Lets a level glide from where it was last drawn, even though the card is rebuilt.
function glide(name, value, apply) { const was = ui.from[name] ?? value; ui.from[name] = value; apply(was); if (was !== value) requestAnimationFrame(() => requestAnimationFrame(() => apply(value))); }
const draft = (id, props) => h(props.rows ? 'textarea' : 'input', { id, autocomplete: 'off', ...props, value: ui.drafts[id] || '', oninput: e => { ui.drafts[id] = e.target.value; } });
const addForm = (id, label, placeholder, onadd) => h('form', { class: 'add', onsubmit: e => { e.preventDefault(); const v = (ui.drafts[id] || '').trim(); if (!v) return $('#' + id).focus(); ui.drafts[id] = ''; onadd(v); } },
  draft(id, { 'aria-label': label, placeholder, maxlength: 400 }), h('button', { class: 'ib', 'aria-label': label, title: label }, icon('plus')));
const card = (title, extra, ...kids) => h('section', { class: 'card ' + (extra.class || '') }, h('header', {}, h('h2', {}, title), extra.side), ...kids);
const choice = (name, items, cur, pick, label) => h('div', { class: 'choice', role: 'group', 'aria-label': label }, items.map(([v, t]) => h('button', { type: 'button', id: `${name}-${v}`, 'aria-pressed': String(v === cur), onclick: () => pick(v) }, t)));

/* ---------- drawings ---------- */
const xmas = () => S.theme === 'noel';
const FLAKE = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3, X = (q, d = 0) => (x + Math.sin(a + d) * r * q).toFixed(1), Y = (q, d = 0) => (y - Math.cos(a + d) * r * q).toFixed(1); return `M${x.toFixed(1)} ${y.toFixed(1)}L${X(1)} ${Y(1)}M${X(.86, .32)} ${Y(.86, .32)}L${X(.55)} ${Y(.55)}L${X(.86, -.32)} ${Y(.86, -.32)}`; }).join('');
function moon(r, id) {
  return s('g', {}, s('defs', {}, s('radialGradient', { id: id + 'g', cx: '62%', cy: '34%', r: '78%' }, s('stop', { offset: '0', 'stop-color': 'var(--moon1)' }), s('stop', { offset: '.6', 'stop-color': 'var(--moon2)' }), s('stop', { offset: '1', 'stop-color': 'var(--moon3)' })), s('clipPath', { id: id + 'c' }, s('circle', { r }))),
    s('circle', { r, fill: `url(#${id}g)` }),
    s('g', { 'clip-path': `url(#${id}c)`, fill: 'var(--crater)' }, [[-.48, -.44, .2], [-.66, .1, .12], [.5, .56, .22], [.08, .74, .11], [-.36, .66, .16], [.68, -.3, .13], [.16, -.76, .1], [-.12, -.6, .06]].map(([x, y, q]) => [s('circle', { cx: x * r, cy: y * r, r: q * r }), s('circle', { cx: (x + .03) * r, cy: (y - .03) * r, r: q * r * .82, fill: 'var(--crater2)' })])));
}
const phase = (f, r) => { f = clamp(f, 0, 1); return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(1 - 2 * f) * r} ${r} 0 0 ${f > .5 ? 1 : 0} 0 ${-r}Z`; };
const STAR4 = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
function scoreMoon(k) {
  const v = score(k) || 0, n = 24, lit = Math.round(v * n), pct = Math.round(v * 100);
  const svg = s('svg', { class: 'score', viewBox: '-130 -130 260 260', role: 'img', 'aria-label': `Day score ${pct} percent` },
    s('circle', { r: 126, class: 'halo' }), moon(84, 'sm'),
    Array.from({ length: n }, (_, i) => s('path', { class: 'leaf' + (i < lit ? ' lit' : ''), transform: `rotate(${i * 360 / n + 7.5}) translate(0 -104) rotate(${i % 2 ? 62 : 36})`, d: 'M0 12C-8 4-7-6 0-13C7-6 8 4 0 12Z' })),
    xmas() && [0, 60, 120, 180, 240, 300].map(a => s('g', { transform: `rotate(${a}) translate(0 -104)`, class: 'berry' }, s('circle', { cx: -5, r: 5.500 }), s('circle', { cx: 5, cy: 1, r: 5.500 }), s('circle', { cy: -6, r: 5.500 }))),
    s('text', { y: 12, class: 'pct' }, pct + '%'), s('text', { y: 36, class: 'lab' }, k === today() ? 'of today' : 'of the day'));
  runScore(svg, v); return svg;
}
function flower(g) {
  const n = clamp(g.steps.length, 0, 12), lit = g.steps.length ? Math.round(g.steps.filter(p => p.done).length / g.steps.length * n) : 0, full = g.done || (n && lit === n);
  return s('svg', { class: 'flower' + (full ? ' full' : lit ? ' some' : ''), viewBox: '0 0 120 150', 'aria-hidden': 'true' },
    s('path', { d: 'M60 58C56 90 66 116 60 148', class: 'stem' }), s('path', { d: 'M61 112C44 108 32 96 30 84C46 84 58 94 61 112Z', class: 'gleaf' }), s('path', { d: 'M62 128C78 126 92 114 94 102C78 102 66 112 62 128Z', class: 'gleaf two' }),
    n ? [Array.from({ length: n }, (_, i) => s('path', { d: xmas() ? (n > 7 ? 'M0-9C-10-20-7-36 0-50C7-36 10-20 0-9Z' : 'M0-9C-19-22-10-38 0-51C10-38 19-22 0-9Z') : n > 7 ? 'M0-10C-11-20-10-40 0-46C10-40 11-20 0-10Z' : 'M0-10C-18-20-16-40 0-46C16-40 18-20 0-10Z', class: 'petal' + (i < lit || g.done ? ' lit' : ''), style: `--w:${i}` })).map((p, i) => s('g', { transform: `translate(60 52) rotate(${i * 360 / n})` }, p)), s('circle', { cx: 60, cy: 52, r: 11, class: 'heart' })]
      : [s('path', { d: 'M60 66C40 58 44 30 60 16C76 30 80 58 60 66Z', class: 'petal' + (g.done ? ' lit' : '') }), s('path', { d: 'M60 68C46 66 42 52 46 42C54 48 58 56 60 68C62 56 66 48 74 42C78 52 74 66 60 68Z', class: 'gleaf' })]);
}

/* ---------- Today ---------- */
function taskRow(t, o = {}) {
  const late = t.date && t.date < today() && !t.done && o.late;
  return h('li', { class: 'task' + (t.done ? ' done' : '') },
    h('label', {}, h('input', { type: 'checkbox', id: 'tk-' + t.id, checked: t.done, onchange: e => { const v = e.target.checked; if (v) sparkle(e); commit(() => setTaskDone(t, v)); pop('tk-' + t.id); } }), h('span', { class: 'tx' }, t.text)), repOf(t) && h('span', { class: 'again', title: saysRepeat(repOf(t), repOf(t).from) }, icon('again')),
    t.time && h('small', {}, clock(t.time)), late && h('small', {}, fmt(t.date, { month: 'short', day: 'numeric' })),
    o.bring && h('button', { type: 'button', class: 'mini', onclick: () => commit(() => { t.date = ui.day; t.time = null; t.top = false; }) }, ui.day === today() ? 'Do today' : 'Do this day'),
    iconBtn('edit', 'Edit ' + t.text, () => taskDialog(t)));
}
function addTask(txt, k, extra = {}) {
  const u = understand(txt, k);
  if (u.bucket === 'habit') Object.assign(u, { bucket: 'repeat', plan: { every: u.days.length === 7 ? 'day' : 'week', n: 1, days: u.days }, date: firstOf({ every: 'week', n: 1, days: u.days }, k) });
  if (u.bucket === 'repeat') return undoable(`${u.text}. ${saysRepeat({ ...u.plan }, u.date)}${u.time ? ' at ' + clock(u.time) : ''}${u.date === k ? '' : ', from ' + longDate(u.date)}.`, () => putAway({ ...u, top: !!extra.top }));
  const t = { id: uid(), text: u.bucket === 'habit' || u.bucket === 'goal' ? txt : u.text, date: u.date || k, time: u.time, dur: 60, done: false, top: false, step: null, ...extra };
  if (t.top && t.date !== k) t.top = false;
  commit(() => S.tasks.push(t)); if (t.date !== k) toast(`Added to ${longDate(t.date)}.`);
}
function bump(f, n, max, e) { if (n > 0 && e) sparkle(e, 8); commit(() => { const d = day(ui.day), b = f === 'read' && ui.day === today() && reading(); if (b) return turnTo(b, b.at + n); d[f] = clamp((d[f] || 0) + n, 0, max); }); }
const meter = (name, v, t) => { const b = h('i'); glide(name + ui.day, clamp(v / t, 0, 1), x => b.style.transform = `scaleX(${x})`); return h('div', { class: 'meter', 'aria-hidden': 'true' }, b); };

function viewToday() {
  const k = ui.day, now = today(), d = peek(k), all = tasksOn(k).sort(byTime), tops = all.filter(t => t.top), rest = all.filter(t => !t.top);
  const late = k === now ? overdue() : [];
  const loose = S.tasks.filter(t => !t.date && !t.done), hs = habitsOn(k), T = S.targets, hr = new Date().getHours();
  const game = GAMES[S.theme], greet = (hr < 5 ? 'Good evening' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (S.name ? ', ' + S.name : ''), bday = birthdayMonth(k), hello = game ? game[0] : bday ? 'Happy birthday month!' : greet;
  const nm = hhmm(nowMins()), mine = all.filter(t => !t.cal), next = k === now && all.find(t => t.time && !t.done && t.time >= nm);
  const facts = [(game || bday) && k === now && greet, mine.length && `${mine.filter(t => t.done).length} of ${plural(mine.length, game ? game[1] : 'task')} ${game ? game[2] : 'done'}`, hs.length && `${hs.filter(x => d.habits[x.id]).length} of ${plural(hs.length, 'habit')}`, d.focus && `${Math.round(d.focus)} min focused`].filter(Boolean);
  const dump = card('Clear your head', { class: 'dump' }, h('p', { class: 'hint', id: 'dh' }, 'Write anything, one thought per line. It gets sorted into days, goals and habits, and you check it first.'),
    draft('dump', { rows: 4, 'aria-label': 'Your thoughts', 'aria-describedby': 'dh', placeholder: 'call mum tomorrow 6pm\ngym every mon, wed and fri\nlearn to paint this year' }),
    h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', onclick: () => { const l = splitThoughts(ui.drafts.dump || ''); if (!l.length) return $('#dump').focus(); const it = l.map(x => understand(x)); sortFly(it, () => sortDialog(it)); } }, 'Sort my thoughts')));
  const topCard = card('Top three', {}, h('ul', { class: 'list tops' }, tops.map(t => taskRow(t))), tops.length < 3 ? addForm('addtop', 'Add a top task', tops.length ? 'And then?' : 'What matters most?', v => addTask(v, k, { top: true })) : null);
  const list = card(k === now ? 'Today' : 'This day', {},
    rest.length ? h('ul', { class: 'list' }, rest.map(t => taskRow(t))) : h('p', { class: 'hint' }, 'Nothing else planned.'),
    addForm('addtask', 'Add a task', 'Add a task, such as dentist 3pm', v => addTask(v, k)),
    late.length > 0 && [h('div', { class: 'sub' }, h('h3', {}, 'Left from earlier days'), late.length > 1 && h('button', { type: 'button', class: 'mini', onclick: () => undoable(`${late.length} tasks moved to today.`, () => late.forEach(t => { t.date = now; t.time = null; t.top = false; })) }, 'Move all to today')), h('ul', { class: 'list' }, late.slice(0, 8).map(t => taskRow(t, { late: true, bring: true }))), late.length > 8 && h('p', { class: 'hint' }, `And ${late.length - 8} more.`)],
    loose.length > 0 && [h('div', { class: 'sub' }, h('h3', {}, 'Any day')), h('ul', { class: 'list' }, loose.slice(0, 8).map(t => taskRow(t, { bring: true }))), loose.length > 8 && h('p', { class: 'hint' }, `And ${loose.length - 8} more in Week.`)]);
  const wk = Array.from({ length: 7 }, (_, i) => add(k, i - 6));
  const habits = card('Habits', { side: h('div', { class: 'row side9' }, hs.length > 0 && tileButton(), h('button', { type: 'button', class: 'mini', id: 'edit-habits', onclick: habitDialog }, liveHabits().length ? 'Edit' : 'Add habits')) },
    hs.length ? (S.tiles ? habitTiles : habitRows)(hs, k)
      : h('p', { class: 'hint' }, liveHabits().length ? 'No habits are set for this day of the week.' : 'Add small things to do each day, and tick them off here.'));
  const line = card('One honest line', {}, h('textarea', { id: 'line', rows: 3, maxlength: 1000, 'aria-label': 'One line about this day', placeholder: 'What do you want to remember about today?', value: d.line || '', oninput: e => { const v = e.target.value; if (v.trim()) day(k).line = v; else delete day(k).line; hideUndo(); save(); } }), shown('joy') && field('A little joy', h('input', { id: 'joy', maxlength: 300, autocomplete: 'off', placeholder: 'A pink sky on the way home', value: d.joy || '', oninput: e => { const v = e.target.value; if (v.trim()) day(k).joy = v; else delete day(k).joy; hideUndo(); save(); } })), picRow(k, 'tpic'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'tojournal', onclick: () => { go('journal'); ui.jday = k; render(); $('#entry')?.focus({ preventScroll: true }); } }, d.entry ? 'Read the journal page' : 'Write more in the journal')));
  const water = T.water > 0 && waterCard();
  const sleep = T.sleep > 0 && sleepCard();
  const move = T.move > 0 && h('div', { class: 'track' }, h('h3', {}, 'Movement'), h('p', {}, h('b', {}, d.move || 0), ` of ${T.move} min`), meter('move', d.move || 0, T.move), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'm10', onclick: e => bump('move', 10, 1440, e) }, '+10 min'), h('button', { type: 'button', class: 'mini', id: 'm30', onclick: e => bump('move', 30, 1440, e) }, '+30 min'), d.move > 0 && iconBtn('minus', '10 minutes less', () => bump('move', -10, 1440), { id: 'mm' })));
  const read = T.read > 0 && h('div', { class: 'track' }, h('h3', {}, 'Reading'), h('button', { type: 'button', class: 'link bookl', id: 'book', onclick: () => reading() ? bookDialog(reading()) : bookDialog(null, true) }, reading() ? reading().title : 'Choose a book'), h('p', {}, h('b', {}, d.read || 0), ` of ${plural(T.read, 'page')}`), meter('read', d.read || 0, T.read), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'r5', onclick: e => bump('read', 5, 2000, e) }, '+5 pages'), h('button', { type: 'button', class: 'mini', id: 'r20', onclick: e => bump('read', 20, 2000, e) }, '+20 pages'), d.read > 0 && iconBtn('minus', '5 pages less', () => bump('read', -5, 2000), { id: 'rm' })));
  const orbs = f => h('div', { class: 'orbs', role: 'group', 'aria-label': f }, MOODS.map((m, i) => h('button', { type: 'button', id: f + i, 'aria-pressed': String(d[f] === i + 1), 'aria-label': f === 'energy' ? ['Empty', 'Low', 'Steady', 'High', 'Full'][i] : m, title: f === 'energy' ? ['Empty', 'Low', 'Steady', 'High', 'Full'][i] : m, onclick: e => { sparkle(e, 6); commit(() => { const q = day(k); if (q[f] === i + 1) delete q[f]; else q[f] = i + 1; }); } }, f === 'mood' ? face(i) : h('i', { style: `--n:${i + 1}` }))));
  const mood = card('How it feels', {}, h('div', { class: 'feel' }, h('h3', {}, 'Mood'), h('span', {}, d.mood ? MOODS[d.mood - 1] : '')), orbs('mood'), h('div', { class: 'feel' }, h('h3', {}, 'Energy'), h('span', {}, d.energy ? ['Empty', 'Low', 'Steady', 'High', 'Full'][d.energy - 1] : '')), orbs('energy'));
  const part = partOf(), body = (move || read) && card('Body and book', {}, move, read), B = Object.fromEntries(Object.entries({ dump, line, body, list, mood, sleep, water, habits, top: topCard, focusc: focusCard, jars: jarCard, quote: quoteBar, glance, close: () => closeCard(late), tomorrow: tomorrowCard }).map(([n, v]) => [n, () => bx(n, typeof v === 'function' ? v : () => v)])), thank = q => bx('thank1', () => thankLine(q));
  const more = () => [part === 'am' && B.jars(), bx('sky', () => skyCard(k)), h('div', { class: 'cols' }, h('div', { class: 'col' }, B.dump(), bx('stars', starCard)), h('div', { class: 'col' }, part !== 'pm' && B.line(), B.body(), part === 'pm' && loose.length > 0 && B.list()), h('div', { class: 'col third' }, part === 'am' ? B.mood() : B.sleep(), bx('week', weekHabit), bx('nowon', nowOnCard), shown('vision') && bx('peek', peekCard)))].filter(Boolean);
  const top = [partyCard(k), banner(k, hello, facts, next), h('div', { class: 'striprow' }, weekStrip(), k === now && partPick()), k === now && bx('pins', pinnedNotes), k === now && freshTaleCard(), k === now && bx('mem9', memoryCard)];
  const rest9 = says => [h('button', { type: 'button', class: 'moreb', id: 'moreb', 'aria-expanded': String(S.more), onclick: () => { S.more = !S.more; save(); render(); } }, icon('down'), S.more ? 'Show less' : says), ...(S.more || ui.tidy || grab9 ? more() : [])];
  if (part === 'am') return [...top, h('div', { class: 'three3' }, B.top(), B.habits(), B.focusc()), B.quote(), B.glance(), h('div', { class: 'three3 b' }, B.list(), B.sleep(), h('div', { class: 'col' }, thank('morning'), B.water())), ...rest9('More for today: mood, jars, movement, reading and thoughts')];
  if (part === 'pm') return [...top, h('div', { class: 'three3 even' }, B.close(), B.habits(), B.tomorrow()), B.jars(), h('div', { class: 'three3 b' }, B.line(), B.mood(), h('div', { class: 'col' }, thank('night'), B.water())), B.glance(), ...rest9('More for today: sleep, movement, reading and thoughts')];
  return [...top, h('div', { class: 'three3' }, B.top(), B.habits(), B.focusc()), B.quote(), B.glance(), h('div', { class: 'three3 b' }, B.list(), B.water(), B.mood()), B.jars(),
    ...rest9('More for today: thoughts, sleep, movement, sky and stars')];
}

/* ---------- dialogs ---------- */
function dialog(title, build, cls = '', onclose) {
  const back = document.activeElement?.id, dlg = h('dialog', { class: cls, 'aria-label': title }), body = h('div', { class: 'dbody' });
  let gone = false;
  const ended = () => { if (gone) return; gone = true; dlg.remove(); if (back) document.getElementById(back)?.focus({ preventScroll: true }); onclose?.(); };
  const close = () => { dlg.close(); ended(); };
  dlg.append(h('header', {}, h('h2', {}, title), iconBtn('x', 'Close', close)), body);
  dlg.addEventListener('close', ended);              // Escape closes it too
  let downOn; dlg.addEventListener('pointerdown', e => downOn = e.target); dlg.addEventListener('click', e => { if (e.target === dlg && downOn === dlg && !dlg.dataset.stay) close(); });
  const draw = () => { const a = document.activeElement, id = body.contains(a) && a.id, at = id && 'selectionStart' in a && a.type !== 'number' ? [a.selectionStart, a.selectionEnd] : null; body.replaceChildren(...[build(close, draw)].flat(9).filter(Boolean)); const n = id && document.getElementById(id); if (n) { n.focus({ preventScroll: true }); if (at?.[0] != null) try { n.setSelectionRange(...at); } catch (_) { } } };
  draw(); document.body.append(dlg); dlg.showModal(); return dlg;
}
const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);
function taskDialog(t, isNew) {
  const r = repOf(t), f = { ...t, plan: r ? { every: r.every, n: r.n, days: r.days, until: r.until } : null }, was = JSON.stringify(f.plan); let later = false;
  dialog(isNew ? 'New task' : 'Edit task', (close, draw) => h('form', { onsubmit: e => {
    e.preventDefault(); if (!f.text.trim()) return $('#t-text').focus();
    f.text = f.text.trim(); if (!f.date) { f.time = null; f.top = false; f.plan = null; }
    if (f.top && S.tasks.filter(x => x.top && x.date === f.date && x.id !== f.id).length >= 3) { f.top = false; toast('That day already has three top tasks, so this one joined the list.'); }
    const msgKept = f.top === t.top, all = later || JSON.stringify(f.plan) !== was; close();
    (msgKept ? commit : fn => { fn(); save(); render(); })(() => keepTask(t, f, all));
  } },
    field('Task', h('input', { id: 't-text', value: f.text, maxlength: 400, required: true, autocomplete: 'off', oninput: e => f.text = e.target.value })),
    h('div', { class: 'grid2' }, field('Day (empty means any day)', h('input', { id: 't-date', type: 'date', value: f.date || '', onchange: e => { const o = f.date; f.date = e.target.value || null; if (f.plan && f.date && o && f.plan.days?.join() === String(dow(o))) f.plan.days = [dow(f.date)]; draw(); } })),
      field('Time (optional)', h('input', { id: 't-time', type: 'time', value: f.time || '', disabled: !f.date, onchange: e => { f.time = e.target.value || null; draw(); } })),
      f.time && field('How long', h('select', { id: 't-dur', onchange: e => f.dur = +e.target.value }, [...new Set([15, 30, 45, 60, 90, 120, 180, 240, 480, f.dur])].sort((a, b) => a - b).map(m => h('option', { value: m, selected: m === f.dur }, m < 60 ? m + ' min' : hours(m / 60)))))),
    Nudge.field(f), f.date && !f.step && !f.cal && repeatFields(f, 't', draw),
    r && f.plan && h('div', { class: 'field' }, h('span', {}, 'Change'), choice('t-sc', [['one', 'Only this day'], ['later', 'This day and later']], later ? 'later' : 'one', v => { later = v === 'later'; draw(); }, 'Which days to change')),
    f.date && h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: f.top, onchange: e => f.top = e.target.checked }), h('span', {}, 'One of the day’s top three')),
    !isNew && h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: f.done, onchange: e => f.done = e.target.checked }), h('span', {}, 'Done')),
    h('div', { class: 'row end' }, !isNew && r && h('button', { type: 'button', class: 'quiet', id: 't-stop', onclick: () => { close(); undoable('Stopped. Days you already finished are kept.', () => { stopRepeat(r.id, t.date); S.tasks = S.tasks.filter(x => x.id !== t.id); }); } }, 'Delete this and later'), !isNew && h('button', { type: 'button', class: 'quiet', id: 't-del', onclick: () => { close(); undoable('Task deleted.', () => S.tasks = S.tasks.filter(x => x.id !== t.id)); } }, r ? 'Delete this day' : 'Delete'), h('button', { class: 'main' }, isNew ? 'Add task' : 'Save task'))));
  $('#t-text').focus();
}
const newTask = o => taskDialog({ id: uid(), text: '', date: null, time: null, dur: 60, done: false, top: false, step: null, ...o }, true);
const dayPicks = (days, set) => h('div', { class: 'daypick', role: 'group', 'aria-label': 'Days of the week' }, DAYS.map((n, i) => h('button', { type: 'button', 'aria-pressed': String(days.includes(i)), 'aria-label': fmt(add('2024-01-01', i), { weekday: 'long' }), onclick: () => { const x = days.includes(i) ? days.filter(q => q !== i) : [...days, i].sort(); if (x.length) set(x); } }, n[0])));

function sortDialog(items) {
  dialog('Here is what I heard', (close, draw) => {
    if (!items.length) return h('p', { class: 'hint' }, 'Nothing left to add.');
    return [h('p', { class: 'hint' }, 'Change anything that landed in the wrong place.'), h('ul', { class: 'sorted' }, items.map((x, i) => h('li', {},
      h('input', { value: x.text, id: 'so-' + i, 'aria-label': 'Text', maxlength: 400, oninput: e => x.text = e.target.value }),
      h('select', { 'aria-label': 'Where it goes', onchange: e => { const v = e.target.value; x.bucket = v === 'today' ? 'day' : v; if (v === 'today') x.date = today(); if (v === 'day' && (!x.date || x.date === today())) x.date = add(today(), 1); if (v === 'habit') x.days ||= [0, 1, 2, 3, 4, 5, 6]; if (v === 'repeat') { x.date ||= today(); x.plan ||= { every: 'week', n: 1, days: x.days || [dow(x.date)] }; } draw(); } },
        [['today', 'Today'], ['day', 'On a day'], ['week', 'Any day'], ['repeat', 'Repeats'], ['goal', ui.goalYear + ' goal'], ['habit', 'Habit']].map(([v, l]) => h('option', { value: v, selected: v === (x.bucket === 'day' && x.date === today() ? 'today' : x.bucket) }, l))),
      iconBtn('x', 'Leave this out', () => { items.splice(i, 1); draw(); }),
      x.bucket === 'day' && h('div', { class: 'more' }, h('input', { type: 'date', 'aria-label': 'Day', value: x.date, onchange: e => { if (e.target.value) { x.date = e.target.value; draw(); } } }), h('input', { type: 'time', 'aria-label': 'Time', value: x.time || '', onchange: e => x.time = e.target.value || null })),
      x.bucket === 'repeat' && h('div', { class: 'more rep9' }, h('input', { type: 'date', 'aria-label': 'First day', value: x.date, onchange: e => { if (e.target.value) { x.date = e.target.value; draw(); } } }), h('input', { type: 'time', 'aria-label': 'Time', value: x.time || '', onchange: e => x.time = e.target.value || null }), repeatFields(x, 'so' + i, () => { if (!x.plan) x.bucket = 'day'; draw(); })),
      x.bucket === 'habit' && h('div', { class: 'more' }, dayPicks(x.days, v => { x.days = v; draw(); }))))),
    h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', onclick: () => {
      const l = items.filter(x => x.text.trim()); ui.drafts.dump = ''; close();
      undoable(`${plural(l.length, 'thought')} put away.`, () => l.forEach(putAway));
      Scene.burst(innerWidth / 2, innerHeight / 2, 40);
    } }, `Add ${plural(items.length, 'thought')}`))];
  }, 'wide');
}
function guessArea(t) {
  const m = { Health: /\b(gym|run|marathon|fit|health|weight|kg|sleep|yoga|swim|walk|stronger|eat)/i, Money: /\b(save|money|debt|invest|budget|[£$€₹]|income|earn)/i, Work: /\b(work|job|career|promot|business|client|company|launch|app|website|project)/i, Mind: /\b(read|book|meditat|journal|calm|therapy|study)/i, Love: /\b(love|partner|marry|wedding|date)\b/i, Family: /\b(mum|mom|dad|family|parent|kid|child|sister|brother)/i, Friends: /\bfriend/i };
  return Object.keys(m).find(k => m[k].test(t)) || 'Growth';
}
const IDEAS = ['Read before bed', 'Move for 30 minutes', 'Meditate', 'Write in my journal', 'No phone after 10', 'Learn something new', 'Tidy for 10 minutes', 'Plan tomorrow'];
function habitDialog() {
  let val = '', gone = null;
  dialog('Your habits', (close, draw) => {
    const live = liveHabits(), addH = n => { S.habits.push({ id: uid(), name: n.slice(0, 80), days: [0, 1, 2, 3, 4, 5, 6], from: today(), until: null }); hideUndo(); save(); render(); draw(); };
    const ideas = IDEAS.filter(i => !live.some(x => x.name === i));
    return [live.length > 0 && h('ul', { class: 'sorted habits' }, live.map(x => h('li', {}, h('input', { value: x.name, 'aria-label': 'Habit name', maxlength: 80, onchange: e => { x.name = e.target.value.trim() || x.name; e.target.value = x.name; save(); render(); } }), iconBtn('trash', 'Remove ' + x.name, () => { gone = { x, at: S.habits.indexOf(x) };
      // Past days keep their stars; the habit just stops from today.
      if (x.from >= today() && !Object.values(S.days).some(d => d.habits[x.id])) S.habits = S.habits.filter(y => y !== x); else x.until = today();
      hideUndo(); save(); render(); draw(); }), h('div', { class: 'more' }, dayPicks(x.days, v => { x.days = v; save(); render(); draw(); }), habitAim(x, draw))))),
    gone && h('p', { class: 'undone', role: 'status' }, `“${gone.x.name}” removed. The days you kept it stay in your year.`, h('button', { type: 'button', class: 'mini', id: 'hb-undo', onclick: () => { const { x, at } = gone; gone = null; const cur = S.habits.find(y => y.id === x.id); if (cur) cur.until = null; else S.habits.splice(at, 0, x); save(); render(); draw(); } }, 'Undo')),
    h('form', { class: 'add', onsubmit: e => { e.preventDefault(); if (val.trim()) { const v = val.trim(); val = ''; addH(v); $('#newhabit').focus(); } } }, h('input', { id: 'newhabit', 'aria-label': 'New habit', placeholder: 'A new habit', maxlength: 80, value: val, oninput: e => val = e.target.value }), h('button', { class: 'ib', 'aria-label': 'Add habit' }, icon('plus'))),
    ideas.length > 0 && h('div', { class: 'chips' }, ideas.map(i => h('button', { type: 'button', onclick: () => addH(i) }, i))),
    h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))];
  });
}
function confirmDialog(title, text, yes, fn) { dialog(title, close => [h('p', {}, text), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', onclick: close }, 'Cancel'), h('button', { type: 'button', class: 'main', onclick: () => { close(); fn(); } }, yes))]); }

/* ---------- Week ---------- */
const HOUR = 46;
function lanes(list) {
  // Side by side when times overlap.
  const out = new Map(); let group = [], end = -1;
  const flush = () => { const cols = []; group.forEach(t => { const a = mins(t.time); let c = cols.findIndex(e => e <= a); if (c < 0) c = cols.push(0) - 1; cols[c] = a + Math.max(30, t.dur); out.set(t.id, { c }); }); group.forEach(t => out.get(t.id).n = cols.length); group = []; };
  list.forEach(t => { const a = mins(t.time); if (group.length && a >= end) { flush(); end = -1; } group.push(t); end = Math.max(end, a + Math.max(30, t.dur)); }); flush(); return out;
}
function dragStart(e, t) {
  if (e.button || !e.isPrimary) return;
  const el = e.currentTarget, x0 = e.clientX, y0 = e.clientY, r = el.getBoundingClientRect(); let ghost, target, raf;
  const over = (x, y) => { document.querySelectorAll('.over').forEach(n => n.classList.remove('over')); const n = document.elementsFromPoint(x, y).map(q => q.closest?.('[data-drop]')).find(Boolean); target = null; if (!n) return; n.classList.add('over');
    if (n.dataset.drop === 'grid') { const m = clamp(Math.round((y - (y0 - r.top) - n.getBoundingClientRect().top) / HOUR * 4) * 15, 0, 1425); target = { date: n.dataset.date, time: hhmm(m) }; } else if (n.dataset.drop === 'any') target = { date: n.dataset.date, time: null }; else target = { date: null, time: null };
    ghost.lastChild.textContent = target.time ? clock(target.time) : target.date ? 'Any time' : 'Any day'; };
  const move = ev => { if (ev.pointerId !== e.pointerId) return; if (!ghost) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; dragging = true; ghost = h('div', { class: 'ghost', style: `width:${Math.max(96, r.width)}px` }, h('span', {}, t.text), h('small')); document.body.append(ghost); el.classList.add('lifted');
      const sc = $('.weekscroll'); const loop = () => { if (!ghost) return; const b = sc.getBoundingClientRect(), { x, y } = ghost.pos; if (y > b.top && y < b.bottom + 40 && x > b.left && x < b.right) { if (y > b.bottom - 40) sc.scrollTop += 7; if (y < b.top + 110 && y > b.top + 70) sc.scrollTop -= 7; if (x > b.right - 30) sc.scrollLeft += 7; if (x < b.left + 70) sc.scrollLeft -= 7; } raf = requestAnimationFrame(loop); }; ghost.pos = { x: ev.clientX, y: ev.clientY }; loop(); }
    ghost.pos = { x: ev.clientX, y: ev.clientY }; ghost.style.transform = `translate(${ev.clientX - Math.min(x0 - r.left, 90)}px,${ev.clientY - (y0 - r.top)}px)`; over(ev.clientX, ev.clientY); };
  const stop = ok => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); removeEventListener('keydown', esc); cancelAnimationFrame(raf); if (!ghost) return; const tg = target; ghost.remove(); ghost = null; dragging = false; el.classList.remove('lifted'); document.querySelectorAll('.over').forEach(n => n.classList.remove('over'));
    addEventListener('click', c => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true }); setTimeout(() => dispatchEvent(new Event('click')), 0);
    if (ok && tg && (tg.date !== t.date || tg.time !== t.time)) commit(() => { if (tg.date !== t.date) t.top = false; Object.assign(t, tg); }); };
  const up = ev => ev.pointerId === e.pointerId && stop(true), cancel = () => stop(false), esc = ev => { if (ev.key === 'Escape') stop(false); };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); addEventListener('keydown', esc);
}
const chip = (t, style) => h('button', { type: 'button', id: 'ev-' + t.id, class: 'ev' + (t.done ? ' done' : '') + (t.top ? ' top' : '') + (t.time && t.dur <= 60 ? ' short' : '') + (t.time && t.dur < 45 ? ' tiny' : ''), style, onpointerdown: e => dragStart(e, t), onclick: e => { e.stopPropagation(); taskDialog(t); }, title: t.text }, h('span', {}, t.text), t.time && h('small', {}, clock(t.time)));
function viewWeek() {
  const w = ui.week, days = Array.from({ length: 7 }, (_, i) => add(w, i)), now = today(), loose = S.tasks.filter(t => !t.date && !t.done);
  const wt = days.flatMap(k => tasksOn(k)), sl = days.map(k => peek(k).sleep).filter(v => v != null); let hd = 0, hn = 0;
  days.forEach(k => { if (k <= now) habitsOn(k).forEach(x => { hn++; if (peek(k).habits[x.id]) hd++; }); }); const fo = days.reduce((a, k) => a + (peek(k).focus || 0), 0), n0 = new Date();
  const m = k => fmt(k, { month: 'short', day: 'numeric' });
  return [h('div', { class: 'head' }, h('h1', {}, w === monday(now) ? 'This week' : w === add(monday(now), 7) ? 'Next week' : 'Week'), h('div', { class: 'datebar' }, iconBtn('left', 'Previous week', () => { ui.week = add(w, -7); render(); }, { id: 'pw' }), h('strong', {}, `${m(w)} to ${m(days[6])}`), iconBtn('right', 'Next week', () => { ui.week = add(w, 7); render(); }, { id: 'nw' }), w !== monday(now) && h('button', { type: 'button', class: 'mini', onclick: () => { ui.week = monday(now); render(); } }, 'This week')), h('button', { type: 'button', class: 'main', id: 'new-ev', onclick: () => newTask({ date: days.includes(now) ? now : w }) }, 'New task')),
    bx('tray', () => h('section', { class: 'card tray', 'data-drop': 'tray', 'aria-label': 'Tasks for any day' }, h('h2', {}, 'Any day'), loose.length ? loose.map(t => chip(t)) : h('p', { class: 'hint' }, 'Tasks without a day wait here. Drag them onto the week, or drag one back.'))),
    bx('cal', () => h('section', { class: 'card weekcard' }, h('div', { class: 'weekscroll', 'data-keep': 'week', tabindex: 0, role: 'region', 'aria-label': 'Week calendar' }, h('div', { class: 'week' },
      h('div', { class: 'corner' }), days.map(k => h('div', { class: 'dayhead' + (k === now ? ' now-col' : '') }, h('button', { type: 'button', 'aria-label': 'Open ' + longDate(k), onclick: () => { ui.day = k; ui.view = 'today'; render(); scrollTo(0, 0); } }, DAYS[dow(k)], h('b', {}, date(k).getDate())), h('div', { class: 'any', 'data-drop': 'any', 'data-date': k }, dayTags(k), tasksOn(k).filter(t => !t.time).map(t => chip(t))))),
      h('div', { class: 'hours', 'aria-hidden': 'true' }, Array.from({ length: 23 }, (_, i) => h('span', { style: `top:${(i + 1) * HOUR}px` }, new Date(2000, 0, 1, i + 1).toLocaleTimeString([], { hour: 'numeric' })))),
      days.map(k => { const l = tasksOn(k).filter(t => t.time).sort(byTime), L = lanes(l); return h('div', { class: 'daycol' + (k === now ? ' is-now' : ''), 'data-drop': 'grid', 'data-date': k, style: `height:${24 * HOUR}px`, onclick: e => { if (e.target !== e.currentTarget) return; const y = e.clientY - e.currentTarget.getBoundingClientRect().top; newTask({ date: k, time: hhmm(clamp(Math.floor(y / HOUR * 2) * 30, 0, 1410)) }); } },
        l.map(t => { const { c, n } = L.get(t.id), a = mins(t.time); return chip(t, `top:${a / 60 * HOUR + 1}px;height:${Math.max(22, Math.min(t.dur, 1440 - a) / 60 * HOUR - 2)}px;left:calc(${c / n * 100}% + 2px);width:calc(${100 / n}% - 4px)`); }),
        k === key(n0) && h('i', { class: 'nowline', style: `top:${(n0.getHours() * 60 + n0.getMinutes()) / 60 * HOUR}px` })); }))))),
    bx('wstats', () => h('section', { class: 'card stats' }, [[wt.length ? `${wt.filter(t => t.done).length} of ${wt.length}` : '0', 'tasks done'], [hn ? Math.round(hd / hn * 100) + '%' : 'None', 'of habits kept'], [sl.length ? hours(Math.round(sl.reduce((a, b) => a + b, 0) / sl.length * 4) / 4) : 'None', 'sleep a night'], [hours(Math.round(fo) / 60), 'of deep focus']].map(([a, b]) => h('p', {}, h('b', {}, a), h('span', {}, b))))), bx('rings', () => ringsCard(ui.week))].filter(Boolean);
}

/* ---------- Goals ---------- */
function bloom(id) { const f = $(`#gl-${id} .flower`); if (!f || !lively()) return; const p = [...f.querySelectorAll('.petal.lit')].at(-1), r = f.getBoundingClientRect(); p?.animate([{ transform: 'scale(0) rotate(-50deg)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'none' }], { duration: 850, easing: 'ease-out' }); f.animate([0, -5, 4, -2, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 1100 }); Scene.burst(r.left + r.width / 2, r.top + r.height * .35, 22); }
function wheel() {
  const n = AREAS.length, set = (a, v) => commit(() => S.wheel[a] = v), rad = v => 26 + v * 9.400, pt = (r, a) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  const rated = AREAS.filter(a => S.wheel[a]), avg = rated.length ? rated.reduce((x, a) => x + S.wheel[a], 0) / rated.length : 0;
  const svg = s('svg', { class: 'wheel', viewBox: '-160 -145 320 290', 'aria-hidden': 'true', onclick: e => { const r = svg.getBoundingClientRect(), z = Math.max(320 / r.width, 290 / r.height), x = (e.clientX - r.left - r.width / 2) * z, y = (e.clientY - r.top - r.height / 2) * z, q = Math.hypot(x, y); if (q > 134 || q < 20) return; const a = (Math.atan2(x, -y) + Math.PI * 2 + Math.PI / n) % (Math.PI * 2); const v = clamp(Math.ceil((q - 26) / 9.400), 1, 10); Scene.burst(e.clientX, e.clientY, 8); set(AREAS[Math.floor(a / (Math.PI * 2) * n)], v); } },
    [2.500, 5, 7.500, 10].map(v => s('circle', { r: rad(v), class: 'ring' })),
    AREAS.map((a, i) => { const mid = i / n * 2 * Math.PI, w = Math.PI / n * .9, v = S.wheel[a], P = r => `M${pt(18, mid - w * .7)}C${pt(r * .6, mid - w)} ${pt(r * .98, mid - w)} ${pt(r, mid)}C${pt(r * .98, mid + w)} ${pt(r * .6, mid + w)} ${pt(18, mid + w * .7)}Z`; const lx = Math.sin(mid) * 136, ly = -Math.cos(mid) * 131;
      return s('g', {}, s('path', { d: P(rad(10)), class: 'slot' }), v > 0 && s('path', { d: P(rad(v)), class: 'wpetal p' + i % 4, style: `--w:${i}` }), s('text', { x: lx, y: ly + 4, 'text-anchor': Math.abs(lx) < 8 ? 'middle' : lx > 0 ? 'start' : 'end', dx: Math.abs(lx) < 8 ? 0 : lx > 0 ? -14 : 14 }, a)); }),
    s('circle', { r: 21, class: 'hub' }), s('text', { y: 6, class: 'avg', 'text-anchor': 'middle' }, avg ? avg.toFixed(1) : ''));
  return card('Life wheel', { class: 'wheelcard' }, h('p', { class: 'hint' }, 'How full does each part of life feel, from 1 to 10? Tap a petal or move a slider.'), svg,
    h('div', { class: 'sliders' }, AREAS.map(a => h('label', {}, h('span', {}, a), h('input', { type: 'range', id: 'wh-' + a, min: 0, max: 10, value: S.wheel[a], 'aria-valuetext': S.wheel[a] ? `${S.wheel[a]} of 10` : 'Not rated', onchange: e => set(a, +e.target.value), oninput: e => e.target.nextSibling.textContent = +e.target.value || '' }), h('b', {}, S.wheel[a] || '')))));
}
function goalDialog(g, isNew) {
  const f = { name: g.name, area: g.area, why: g.why, year: g.year, done: g.done, pic: g.pic || null, num: g.num ? { ...g.num } : null };
  dialog(isNew ? 'New goal' : 'Edit goal', close => h('form', { onsubmit: e => { e.preventDefault(); if (!f.name.trim()) return $('#g-name').focus(); f.name = f.name.trim(); close(); commit(() => { Object.assign(g, f); if (!g.num) delete g.num; if (!S.goals.includes(g)) S.goals.push(g); }); } },
    field('Goal', h('input', { id: 'g-name', value: f.name, maxlength: 160, required: true, autocomplete: 'off', oninput: e => f.name = e.target.value })),
    h('div', { class: 'grid2' }, field('Part of life', h('select', { onchange: e => f.area = e.target.value }, AREAS.map(a => h('option', { selected: a === f.area }, a)))), field('Year', h('input', { type: 'number', min: 2000, max: 2200, required: true, value: f.year, oninput: e => f.year = +e.target.value }))),
    goalCountFields(f), field('Why it matters', h('textarea', { rows: 2, maxlength: 400, value: f.why, oninput: e => f.why = e.target.value })),
    S.vision.length > 0 && field('Picture from your vision board', h('select', { id: 'g-pic', onchange: e => f.pic = e.target.value || null }, h('option', { value: '' }, 'None'), S.vision.map(v => h('option', { value: v.id, selected: v.id === f.pic }, v.title || 'A dream')))),
    !isNew && h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: f.done, onchange: e => f.done = e.target.checked }), h('span', {}, 'Reached')),
    h('div', { class: 'row end' }, !isNew && h('button', { type: 'button', class: 'quiet', onclick: () => { close(); undoable('Goal deleted.', () => S.goals = S.goals.filter(x => x.id !== g.id)); } }, 'Delete'), h('button', { class: 'main' }, isNew ? 'Plant goal' : 'Save goal'))));
  $('#g-name').focus();
}
function viewGoals() {
  const y = ui.goalYear, gs = S.goals.filter(g => g.year === y);
  const add1 = () => goalDialog({ id: uid(), name: '', area: 'Growth', why: '', year: y, done: false, steps: [] }, true);
  const goalCard = g => { const n = g.steps.filter(p => p.done).length; return h('article', { class: 'card goal', id: 'gl-' + g.id }, h('div', { class: 'gside' }, goalPic(g), flower(petalsOf(g))), h('div', {},
    h('header', {}, h('h2', {}, g.name), iconBtn('edit', 'Edit ' + g.name, () => goalDialog(g))), h('p', { class: 'hint' }, g.area + (g.done ? ', reached' : g.steps.length ? `, ${n} of ${plural(g.steps.length, 'step')}` : '')), g.why && h('p', { class: 'why' }, g.why), goalCount(g), goalPath(g),
    h('ul', { class: 'list' }, g.steps.map(p => { const t = S.tasks.find(q => q.step === p.id && !q.done && (!q.date || q.date >= today())); return h('li', { class: 'task' + (p.done ? ' done' : '') }, h('label', {}, h('input', { type: 'checkbox', id: 'st-' + p.id, checked: p.done, onchange: e => { const v = e.target.checked; if (v) { sparkle(e, 18); } commit(() => { p.done = v; S.tasks.filter(q => q.step === p.id).forEach(q => q.done = v); }); pop('st-' + p.id); if (v) bloom(g.id); if (v && g.steps.every(q => q.done)) toast(`Every step of “${g.name}” is done.`, ['Mark as reached', () => commit(() => g.done = true)]); } }), h('span', { class: 'tx' }, p.text)),
      !p.done && (t ? h('small', {}, t.date === today() ? 'Today' : t.date ? fmt(t.date, { month: 'short', day: 'numeric' }) : 'Any day') : h('button', { type: 'button', class: 'mini', onclick: () => { commit(() => S.tasks.push({ id: uid(), text: p.text, date: today(), time: null, dur: 60, done: false, top: false, step: p.id })); toast('Added to today.'); } }, 'Do today')),
      iconBtn('x', 'Remove step ' + p.text, () => undoable('Step removed.', () => g.steps = g.steps.filter(q => q !== p)))); })),
    addForm('step-' + g.id, 'Add a step', g.steps.length ? 'Next small step' : 'What is the first small step?', v => commit(() => g.steps.push({ id: uid(), text: v.slice(0, 200), done: false }))))); };
  return [h('div', { class: 'head' }, h('h1', {}, y + ' goals'), h('div', { class: 'datebar' }, iconBtn('left', 'Previous year', () => { ui.goalYear--; ui.season = null; render(); }, { id: 'gy1' }), iconBtn('right', 'Next year', () => { ui.goalYear++; ui.season = null; render(); }, { id: 'gy2' })), h('button', { type: 'button', class: 'main', id: 'new-goal', onclick: add1 }, 'New goal')), carryCard(y), bx('yboard', () => yearBoard(y)), bx('season', () => seasonCard(y)),
    h('div', { class: 'goalcols' }, h('div', { class: 'col' }, gs.length ? gs.map(goalCard) : h('section', { class: 'card empty' }, flower({ steps: [], done: true }), h('h2', {}, 'Plant your first goal'), h('p', { class: 'hint' }, 'Every goal is a flower. Each small step you finish opens a petal.'), h('button', { type: 'button', class: 'main', onclick: add1 }, 'New goal'))), h('div', { class: 'col' }, bx('balance', wheel), bx('bingo', bingoCard))), bx('vision', visionBoard), bx('map', mapCard)];
}

/* ---------- Focus ---------- */
const T = () => S.timer, total = () => (T().rest ? 5 : T().len) * 60000;
const leftMs = () => T().ends ? Math.max(0, T().ends - Date.now()) : T().left ?? total();
let audio, ticker;
function chime() { try { audio ||= new AudioContext(); audio.resume(); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .22; o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1.9); }); } catch (_) { } }
function credit(min, k = today()) { if (min >= 1) { const d = day(k); d.focus = (d.focus || 0) + Math.round(min); } }
function finish() {
  const at = T().ends, rest = T().rest, len = T().len, fresh = Date.now() - at < 60000;
  S.timer = { ...T(), ends: null, left: null, rest: false }; if (!rest) credit(len, dayOf(at));
  save(); if (!dragging) render(); if (fresh) chime(); toast(rest ? 'Your rest is over.' : `The moon is full. ${len} minutes of focus kept.`, rest ? null : ['Rest 5 minutes', () => { S.timer = { ...T(), rest: true, left: null, ends: Date.now() + 300000 }; save(); render(); }], 20000);
  if (!rest && fresh) for (let i = 0; i < 5; i++) Scene.burst(innerWidth * (.3 + i * .1), innerHeight * .4, 14);
}
function tick() {
  if (T().ends && Date.now() >= T().ends) finish();
  const ms = leftMs(), sec = Math.ceil(ms / 1000), txt = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  nookTick(); if (S.htime && Date.now() - (ui.htick || 0) > 900) { ui.htick = Date.now(); habitClock(); }
  document.title = T().ends ? `${txt} ${T().rest ? 'rest' : 'focus'}` : planner();
  const ck = $('#clock'); if (ck) { const n = new Date(), v = n.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), z = String(n.getSeconds()).padStart(2, '0'); if (ck.dataset.v !== v + z) { ck.dataset.v = v + z; ck.replaceChildren(v, h('small', {}, z)); $('#dayline').style.transform = `scaleX(${(n.getHours() * 60 + n.getMinutes()) / 1440})`; } }
  const f1 = $('#ftime'); if (f1 && f1.textContent !== txt) f1.textContent = txt;
  const el = $('#time'); if (el) { if (el.textContent !== txt) el.textContent = txt; const f = 1 - ms / total(); $('#lit').setAttribute('d', phase(Math.max(.035, T().rest ? 1 - f : f), 150)); const cr = $('#cakering'); if (cr) cr.style.strokeDasharray = `${((T().rest ? 1 - f : f) * 100).toFixed(2)} 100`; }
}
const moonDial = () => s('svg', { class: 'timer', viewBox: '-190 -190 380 380', role: 'img', 'aria-label': 'A moon that fills as you focus' }, s('circle', { r: 186, class: 'halo' }), s('circle', { r: 150, class: 'dark' }), s('defs', {}, s('clipPath', { id: 'litc' }, s('path', { id: 'lit', d: phase(0, 150) }))), s('g', { 'clip-path': 'url(#litc)' }, moon(150, 'tm')), s('circle', { r: 150, class: 'edge' }), s('g', { class: 'cakering' }, s('circle', { r: 168, class: 'cr0' }), s('circle', { r: 168, class: 'cr1', id: 'cakering', pathLength: 100, transform: 'rotate(-90)' })), s('g', { class: 'orbit' }, s('circle', { cy: -168, r: 7 }), s('circle', { cy: -168, r: 14, class: 'og' })));
function viewFocus() {
  const t = T(), run = !!t.ends, begun = run || t.left != null, k = today(), open = S.tasks.filter(x => !x.done && !x.cal && (!x.date || x.date <= k)).sort(byTime), cur = S.tasks.find(x => x.id === t.task), done = Math.round((total() - leftMs()) / 60000);
  const svg = moonDial();
  queueMicrotask(tick);
  return h('div', { class: 'focus' + (run ? ' running' : '') }, focusStage(h('h1', {}, t.rest ? 'Rest a little' : cur ? cur.text : 'Focus'),
    h('div', { class: 'moonwrap' }, svg, h('div', { id: 'time', role: 'timer' }, '')),
    h('div', { class: 'row mid' }, h('button', { type: 'button', class: 'main large', id: 'tgo', onclick: toggleTimer }, icon(run ? 'pause' : 'play'), run ? 'Pause' : begun ? 'Carry on' : 'Begin'),
      begun && h('button', { type: 'button', class: 'quiet', onclick: () => commit(() => { if (!t.rest) credit(done); S.timer = { ...t, ends: null, left: null, rest: false }; }) }, t.rest ? 'End rest' : done >= 1 ? `End and keep ${done} min` : 'Start over'))),
    bx('sounds', () => h('div', { class: 'card setup' }, soundPicker())), !begun && bx('flen', () => h('div', { class: 'card setup' }, choice('len', [15, 25, 45, 60].map(n => [n, n + ' min']), t.len, n => commit(() => S.timer.len = n), 'Length'), field('What are you working on?', h('select', { id: 'f-task', onchange: e => commit(() => S.timer.task = e.target.value) }, h('option', { value: '' }, 'Anything'), open.map(x => h('option', { value: x.id, selected: x.id === t.task }, x.text)))))),
    h('p', { class: 'kept' }, peek(k).focus ? `${hours(Math.round(peek(k).focus) / 60)} of focus today` : 'No focus time yet today'));
}

/* ---------- Year ---------- */
function viewYear() {
  const y = ui.year, now = today(), first = key(new Date(y, 0, 1)), off = dow(first), n = Math.round((new Date(y + 1, 0, 1, 12) - new Date(y, 0, 1, 12)) / 864e5), map = {};
  S.tasks.forEach(t => { if (t.date) (map[t.date] ||= []).push(t); });
  if (ui.pick.slice(0, 4) !== String(y)) ui.pick = now.slice(0, 4) === String(y) ? now : first;
  const spokes = Math.ceil((n + off) / 7), pts = Array.from({ length: n }, (_, i) => { const k = add(first, i), w = Math.floor((i + off) / 7), d = (i + off) % 7, a = w / spokes * 2 * Math.PI, r = 112 + d * 24; return { k, w, x: Math.sin(a) * r, y: -Math.cos(a) * r, v: k <= now ? score(k, map[k] || []) : null }; });
  const good = pts.filter(p => p.v >= GOOD), logged = pts.filter(p => p.v != null); let best = 0, c = 0; pts.forEach(p => { c = p.v >= GOOD ? c + 1 : 0; best = Math.max(best, c); });
  const pick = k => { ui.pick = k; render(); };
  const near = e => { const r = svg.getBoundingClientRect(), z = 620 / r.width, x = (e.clientX - r.left) * z - 310, q = (e.clientY - r.top) * z - 310; let b = null, m = 400; pts.forEach(p => { const d = (p.x - x) ** 2 + (p.y - q) ** 2; if (d < m) { m = d; b = p; } }); return b; };
  const svg = s('svg', { class: 'sky', id: 'sky', viewBox: '-310 -310 620 620', tabindex: 0, role: 'application', 'aria-label': `Star map of ${y}. Use the arrow keys to move between days.`, onclick: e => { const p = near(e); if (p) pick(p.k); }, onkeydown: e => { const st = { ArrowRight: 7, ArrowLeft: -7, ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!st) return; e.preventDefault(); const k = add(ui.pick, st); if (+k.slice(0, 4) === y) pick(k); } },
    s('circle', { r: 296, class: 'dome' }), s('circle', { r: 274, class: 'ring' }), s('circle', { r: 94, class: 'ring' }),
    Array.from({ length: 12 }, (_, m) => { const i = Math.round((new Date(y, m, 15, 12) - new Date(y, 0, 1, 12)) / 864e5), a = Math.floor((i + off) / 7) / spokes * 360, flip = a > 100 && a < 260, st = (Math.round((new Date(y, m, 1, 12) - new Date(y, 0, 1, 12)) / 864e5) + off) / 7 / spokes * 360 - 3.4; return [s('line', { y1: -94, y2: -274, transform: `rotate(${st})`, class: 'spoke' }), s('text', { transform: `rotate(${a}) translate(0 -285) rotate(${flip ? 180 : 0})`, y: 5, class: 'mon' }, new Date(y, m, 1).toLocaleDateString('en', { month: 'short' }))]; }),
    pts.slice(1).map((p, i) => p.v >= GOOD && pts[i].v >= GOOD && p.w === pts[i].w && s('line', { x1: p.x, y1: p.y, x2: pts[i].x, y2: pts[i].y, class: 'join' })),
    pts.map(p => p.v >= GOOD ? s('path', xmas() ? { d: FLAKE(p.x, p.y, 6 + p.v * 5), class: 'st good flk', style: `--w:${p.w}` } : { d: STAR4(p.x, p.y, 7 + p.v * 5), class: 'st good', style: `--w:${p.w}` }) : s('circle', { cx: p.x, cy: p.y, r: p.v ? 2.400 + p.v * 3 : 1.900, class: p.v ? 'st some' : p.k > now ? 'st ahead' : 'st' })),
    pts.filter(p => p.k === now).map(p => s('circle', { cx: p.x, cy: p.y, r: 9, class: 'nowring' })), pts.filter(p => p.k === ui.pick).map(p => s('circle', { cx: p.x, cy: p.y, r: 12, class: 'pickring' })),
    s('text', { y: 4, class: 'count' }, good.length), s('text', { y: 30, class: 'countlab' }, good.length === 1 ? 'good day' : 'good days'));
  const p = ui.pick, d = peek(p), pt = pts.find(q => q.k === p), ts = map[p] || [], lines = pts.filter(q => peek(q.k).line).reverse();
  const bits = [ts.length && `${ts.filter(t => t.done).length} of ${plural(ts.length, 'task')} done`, d.sleep && hours(d.sleep) + ' of sleep', d.focus && Math.round(d.focus) + ' min of focus', d.mood && 'felt ' + MOODS[d.mood - 1].toLowerCase()].filter(Boolean);
  return [h('div', { class: 'head' }, h('h1', {}, xmas() ? `The snowflakes of ${y}` : `The stars of ${y}`), h('div', { class: 'datebar' }, iconBtn('left', 'Previous year', () => { ui.year--; render(); }, { id: 'yy1' }), iconBtn('right', 'Next year', () => { ui.year++; render(); }, { id: 'yy2' }))),
    bx('tale9', () => taleCard(y)), h('div', { class: 'yearcols' }, bx('ysky', () => h('div', { class: 'skywrap' }, svg)), h('div', { class: 'col' },
      bx('yday', () => card(longDate(p), {}, h('div', { class: 'big left', 'aria-live': 'polite' }, pt?.v ? h('b', {}, Math.round(pt.v * 100) + '%') : h('span', {}, p > now ? 'Still to come' : 'Nothing recorded')), bits.length > 0 && h('p', {}, bits.join(', ') + '.'), d.line && h('p', { class: 'why' }, d.line), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', onclick: () => { ui.day = p; ui.view = 'today'; render(); scrollTo(0, 0); } }, 'Open this day')))),
      bx('ysofar', () => card('So far', {}, h('dl', {}, [['Longest run of good days', plural(best, 'day')], ['Days recorded', logged.length], ['Time in focus', hours(Math.round(pts.reduce((a, q) => a + (peek(q.k).focus || 0), 0)) / 60)]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), h('p', { class: 'hint' }, `A day becomes a ${xmas() ? 'gold snowflake' : 'star'} when its score reaches 60%. Good days in a row are joined together.`))),
      bx('ylines', () => card('Your lines', { class: 'grow' }, lines.length ? h('ul', { class: 'lines' }, lines.map(q => h('li', {}, h('button', { type: 'button', onclick: () => pick(q.k) }, fmt(q.k, { month: 'short', day: 'numeric' })), h('span', {}, peek(q.k).line)))) : h('p', { class: 'hint' }, 'The line you write each day is kept here.'))))), bx('gallery', () => yearGallery(y)), yearExtras()];
}

/* ---------- Settings ---------- */
const themePick = (cur, pick, make) => h('div', { class: 'themes', role: 'group', 'aria-label': 'Theme' }, make && makeTile(make), Object.entries(THEMES).sort((a, b) => isMine(b[0]) - isMine(a[0])).map(([k, n]) => h('button', { type: 'button', id: 'th-' + k, class: 'th-' + k, 'aria-pressed': String(k === cur), onclick: () => pick(k) }, h('canvas', { width: 288, height: 180, 'data-world': k, 'aria-hidden': 'true' }), n)));
function sendFile(parts, type, name) { const a = h('a', { href: URL.createObjectURL(new Blob(parts, { type })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
async function backup() {
  let made; try { made = await backupParts(); } catch (e) { return toast(e?.message === 'seal' ? 'This device no longer has the key for your locked backups. Set the backup password again, then try once more.' : 'The backup could not be made.', null, 12000); }
  const { n, parts } = made; S.lastBackup = today(); sendFile(parts, 'application/json', `little-lantern-backup-${today()}.json`);
  save(); render(); toast('Backup sent to your Downloads folder' + (n ? `, with ${plural(n, 'picture')}.` : '.'));
}
function restore(file) {
  file.text().then(t => { const o = JSON.parse(t); return isSealed(o) ? askSeal(o, (text, q) => { try { restoreFrom(JSON.parse(text), q); } catch (_) { toast('That file is not a planner backup.'); } }) : restoreFrom(o); }).catch(() => toast('That file is not a planner backup. Choose the backup you saved from Settings.'));
}
function restoreFrom(o, q) {
    if (!o || typeof o !== 'object' || !o.days || !Array.isArray(o.tasks)) throw 0; const n = keepKeys(normalise(o), S);
    confirmDialog('Restore this backup?', `It holds ${plural(n.tasks.length, 'task')}, ${plural(n.goals.length, 'goal')} and ${plural(Object.keys(n.days).length, 'recorded day')}. It replaces everything in the planner now.`, 'Restore backup', async () => { let lost = false; try { await picsIn(o.pictures); await boardsIn(o.drawings); } catch (_) { lost = true; } const snap = JSON.stringify(S), L = S.lock; let sl = S.sealed; if (q && !sl) try { await keepSeal(q); sl = true; } catch (_) { } locked = false; S = n; S.lock = L; S.sealed = sl; const was = JSON.parse(snap); S.sealAt = sl && !was.sealed ? Date.now() : was.sealAt; S.drive = was.drive; S.started = true; $('dialog.welc')?.remove(); ui.quiz = {}; save(); Steps.clear(); applyTheme(); render(); toast(lost ? 'Backup restored, but its pictures and boards could not all be kept.' : 'Backup restored.', ['Undo', () => { S = normalise(JSON.parse(snap)); save(); Steps.clear(); applyTheme(); render(); }], 15000); });
}
let installEvt; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (ui.view === 'settings') render(); });
function viewSettings() {
  const num = (f, l, max, step = 1) => field(l, h('input', { type: 'number', id: 'tg-' + f, min: 0, max, step, value: S.targets[f], onchange: e => { const v = parseFloat(e.target.value); commit(() => S.targets[f] = Number.isFinite(v) ? clamp(v, 0, max) : S.targets[f]); } }));
  const tab = ui.set ||= 'look', part = {
    look: () => [coloursCard(), card('Theme', { class: 'span' }, themePick(S.theme, k => changeTheme(k, () => { save(); render(); }), () => makerDialog()), h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: 'motion', checked: S.motion, onchange: e => { S.motion = e.target.checked; save(); applyTheme(); } }), h('span', {}, 'Moving lights and sparkles'))), monthThemes(), wallCard(), palPick(), placeCard()],
    you: () => [card('You', {}, field('Your name', h('input', { id: 'name', value: S.name, maxlength: 40, autocomplete: 'given-name', onchange: e => { S.name = e.target.value.trim(); save(); } })), h('p', { class: 'hint' }, plural(liveHabits().length, 'habit') + ' in your planner'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'set-habits', onclick: habitDialog }, 'Edit habits')), turnField()), Nudge.settings(), card('Daily aims', {}, h('p', { class: 'hint' }, 'Set one to 0 to hide it.'), h('div', { class: 'grid2' }, field('Water, litres', h('input', { type: 'number', id: 'tg-water', min: 0, max: 10, step: .25, value: S.targets.water / 1000, onchange: e => { const v = parseFloat(e.target.value); if (Number.isFinite(v)) commit(() => { const ml = clamp(Math.round(v * 1000), 0, 10000); S.targets.water = ml < 50 ? 0 : ml; }); } })), num('sleep', 'Sleep, hours', 14, .5), num('move', 'Movement, minutes', 600, 5), num('read', 'Reading, pages', 500))), calendarCard()],
    show: () => [card('What to show', { class: 'span showc' }, h('p', { class: 'hint' }, 'Hiding something keeps what you saved in it. You can also press Edit page on any page.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'set-menu', onclick: () => menuDialog() }, icon('edit'), 'Edit the menu'), h('button', { type: 'button', class: 'mini', id: 'set-new', onclick: () => newPage() }, icon('plus'), 'New page')), sectionSwitches())],
    keep: () => [driveCard(), backupCard(), locksCard(), lockCard(), netCard(), appCard(), card('Start again', {}, h('p', {}, 'Reset the look puts the menu, boxes and colours back and keeps everything you wrote. Erase everything removes every task, goal, habit, picture and day.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'look-reset', onclick: resetLook }, 'Reset the look'), h('button', { type: 'button', class: 'quiet', onclick: () => confirmDialog('Erase everything?', 'This cannot be undone. Download a backup first if you may want any of it.' + (S.drive.on ? ' Sync turns off here, and the copy on your Google Drive stays.' : ''), 'Erase everything', () => { S = normalise({ theme: S.theme, motion: S.motion }); PICS.clear(); THUMBS.clear(); forgetKeys(); bios.clear(); stopMusic(); folder = null; holdToken(null); Vault.run('readwrite', o => o.clear()).catch(() => { }); try { localStorage.removeItem(KEY + '-damaged'); localStorage.removeItem(TAIL); localStorage.removeItem(DRAFTS); } catch (_) { } Nudge.forget(); ui.drafts = {}; ui.from = {}; save(); Steps.clear(); go('today'); welcome(); }) }, 'Erase everything')))]
  };
  const tabs = choice('st', [['look', 'Look'], ['you', 'You and your aims'], ['show', 'Sections'], ['keep', 'Backup and privacy']], tab, v => { ui.set = v; ui.enter = true; render(); }, 'Settings'); tabs.classList.add('settabs');
  return [h('div', { class: 'head' }, h('h1', {}, 'Settings')), tabs, h('div', { class: 'setcols' }, part[tab]())];
}

/* ---------- first visit ---------- */
function welcome() {
  let name = '', goals = '', picks = new Set();
  setTimeout(paintThumbs, 60); const dlg = dialog('Welcome to your planner', (close, draw) => h('form', { onsubmit: e => { e.preventDefault(); close(); } },
    field('What should it call you?', h('input', { id: 'w-name', maxlength: 40, autocomplete: 'given-name', value: name, oninput: e => name = e.target.value })),
    h('div', { class: 'field' }, h('span', {}, 'Choose your world'), themePick(S.theme, k => { keepWorld(k); applyTheme(); draw(); setTimeout(paintThumbs, 0); $('#th-' + k)?.focus(); })),
    field(`Your biggest ${goalYear()} goals, one per line`, h('textarea', { id: 'w-goals', rows: 3, value: goals, oninput: e => goals = e.target.value })),
    h('div', { class: 'field' }, h('span', {}, 'Habits to begin with'), h('div', { class: 'chips' }, IDEAS.map((x, i) => h('button', { type: 'button', id: 'w-h' + i, 'aria-pressed': String(picks.has(x)), onclick: () => { picks.has(x) ? picks.delete(x) : picks.add(x); draw(); $('#w-h' + i)?.focus(); } }, x)))),
    h('p', { class: 'hint' }, 'You can leave anything empty and change it all later.'), h('input', { type: 'file', id: 'w-file', accept: '.json,.txt,application/json,text/plain', hidden: true, 'aria-label': 'Backup file', onchange: e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(f); } }), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', id: 'w-back', onclick: () => $('#w-file').click() }, 'I have a backup'), canDrive() && h('button', { type: 'button', class: 'quiet', id: 'w-drive', onclick: driveDialog }, 'Bring it from Google Drive'), h('button', { class: 'main' }, 'Open my planner'))), 'wide welc', () => { commit(() => { S.started = true; S.name = name.trim(); picks.forEach(n => S.habits.push({ id: uid(), name: n, days: [0, 1, 2, 3, 4, 5, 6], from: today(), until: null })); goals.split('\n').map(x => x.trim()).filter(Boolean).forEach(g => S.goals.push({ id: uid(), name: g.slice(0, 160), area: guessArea(g), year: goalYear(), why: '', done: false, steps: [] })); }); Scene.burst(innerWidth / 2, innerHeight / 3, 60); });
  dlg.dataset.stay = '1';
}

/* ---------- begin ---------- */
(async () => {
const wall = wallAsked(); if (wall) return wallpaper(wall);
await loadAll(); await loadFolder(); bringDrafts(); Object.assign(ui, { day: today(), week: monday(today()), pick: today(), seen: today(), year: +today().slice(0, 4), goalYear: goalYear() });
const toSync = location.hash === '#sync'; if (toSync) { ui.view = 'settings'; ui.set = 'keep'; }   // a link straight to the sync box
const before = S.theme; if (followMonth()) { save(); if (S.started) sayMonth(before); }
Scene.init($('#bg'), $('#ambient'), $('#fx')); applyTheme(); S.lock?.v ? await bioStart() : bioStart(); shutOpen(); const shut = !!S.lock && !locked; if (shut) lockNow(() => { if (S.intro && !refreshed()) opening(); }); render();
if (loadWarning) toast(loadWarning, null, 20000);
if (locked || shut); else if (!S.started) welcome(); else if (S.intro && !toSync && !refreshed()) opening();
ticker = setInterval(tick, 250); tick(); ui.enter = true; render(); samePage(); driveStart(); Nudge.start();
setInterval(() => { const n = today(), typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ''); if (n !== ui.seen) { ui.quote = null; const old = S.theme; if (followMonth()) { save(); applyTheme(); sayMonth(old); } if (ui.day === ui.seen) ui.day = n; if (ui.week === monday(ui.seen)) ui.week = monday(n); ui.seen = n; if (!dragging) render(); } else if (S.dark === 'auto' && wantsDark() !== document.documentElement.hasAttribute('data-eve')) { applyTheme(); if (!typing && !dragging && !$('dialog')) render(); } else if (!typing && !dragging && !$('dialog') && ['today', 'week', 'care', 'nook'].includes(ui.view) && !ui.breath) render(); }, 60000);
addEventListener('storage', e => { if ((e.key === KEY || e.key === BIG || e.key === TAIL) && e.newValue) loadAll().then(() => { hideUndo(); applyTheme(); if (!dragging) render(); }); });   // another window changed it
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applyTheme);
navigator.storage?.persist?.().catch(() => { });
setTimeout(() => sweepPics().then(sweepBoards).catch(() => { }), 4000);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
if (S.started) setTimeout(askNote, 25000); setInterval(askNote, 40 * 60000);
})();
