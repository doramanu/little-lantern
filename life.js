'use strict';
/* Vision board, meals, supplements, breaking free, medals, star sign, prayer times and cycle.
   Loaded before app.js; it only defines things, app.js starts everything. */

const EXTRAS = { stars: 'Star sign note', week: 'Habit of the week', meals: 'Meals', supps: 'Supplements', quits: 'Breaking free', medals: 'Medals this week', prayer: 'Prayer times', cycle: 'Cycle', vision: 'Vision board' };
const shown = k => S.show[k] !== false;
const MEALS = [['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snacks']];
const PRAYERS = [['fajr', 'Fajr'], ['dhuhr', 'Dhuhr'], ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']];
const MILES = [1, 3, 7, 14, 30, 60, 100, 180, 365];
const METHODS = { mwl: ['Muslim World League', 18, 17], isna: ['North America (ISNA)', 15, 15], egypt: ['Egypt', 19.5, 17.5], makkah: ['Umm al-Qura, Makkah', 18.5, 0], karachi: ['Karachi', 18, 18] };
const CITIES = [['Abu Dhabi', 24.45, 54.38], ['Ahmedabad', 23.02, 72.57], ['Amsterdam', 52.37, 4.9], ['Baghdad', 33.31, 44.37], ['Bengaluru', 12.97, 77.59], ['Berlin', 52.52, 13.4], ['Birmingham', 52.48, -1.9], ['Cairo', 30.04, 31.24], ['Cape Town', -33.92, 18.42], ['Casablanca', 33.57, -7.59], ['Chennai', 13.08, 80.27], ['Chicago', 41.88, -87.63], ['Colombo', 6.93, 79.85], ['Delhi', 28.61, 77.21], ['Dhaka', 23.81, 90.41], ['Doha', 25.29, 51.53], ['Dubai', 25.2, 55.27], ['Houston', 29.76, -95.37], ['Hyderabad, India', 17.39, 78.49], ['Islamabad', 33.68, 73.05], ['Istanbul', 41.01, 28.98], ['Jakarta', -6.21, 106.85], ['Jeddah', 21.49, 39.19], ['Karachi', 24.86, 67.01], ['Kochi', 9.93, 76.27], ['Kolkata', 22.57, 88.36], ['Kuala Lumpur', 3.14, 101.69], ['Kuwait City', 29.38, 47.99], ['Lagos', 6.52, 3.38], ['Lahore', 31.55, 74.34], ['London', 51.51, -.13], ['Los Angeles', 34.05, -118.24], ['Lucknow', 26.85, 80.95], ['Madinah', 24.47, 39.61], ['Makkah', 21.42, 39.83], ['Malé', 4.18, 73.51], ['Manama', 26.23, 50.59], ['Manchester', 53.48, -2.24], ['Melbourne', -37.81, 144.96], ['Mumbai', 19.08, 72.88], ['Muscat', 23.59, 58.41], ['Nairobi', -1.29, 36.82], ['New York', 40.71, -74.01], ['Paris', 48.86, 2.35], ['Pune', 18.52, 73.86], ['Riyadh', 24.71, 46.68], ['Singapore', 1.35, 103.82], ['Srinagar', 34.08, 74.8], ['Sydney', -33.87, 151.21], ['Toronto', 43.65, -79.38]];
const SIGNS = {
  Aries: ['Mar 21 to Apr 19', [[12, 34], [44, 26], [74, 44], [86, 66]]], Taurus: ['Apr 20 to May 20', [[10, 14], [36, 42], [50, 56], [66, 44], [90, 16], [50, 56], [38, 78]]],
  Gemini: ['May 21 to Jun 20', [[24, 88], [28, 52], [32, 16], [28, 52], [68, 50], [70, 14], [68, 50], [74, 86]]], Cancer: ['Jun 21 to Jul 22', [[20, 82], [48, 54], [50, 18], [48, 54], [84, 74]]],
  Leo: ['Jul 23 to Aug 22', [[34, 14], [22, 28], [34, 46], [30, 72], [80, 74], [90, 52], [34, 46]]], Virgo: ['Aug 23 to Sep 22', [[10, 24], [32, 36], [50, 28], [64, 50], [50, 74], [64, 50], [88, 62]]],
  Libra: ['Sep 23 to Oct 22', [[24, 84], [30, 46], [54, 16], [78, 44], [74, 82], [78, 44], [30, 46]]], Scorpio: ['Oct 23 to Nov 21', [[84, 12], [76, 34], [60, 44], [48, 66], [34, 84], [16, 78], [12, 60]]],
  Sagittarius: ['Nov 22 to Dec 21', [[16, 66], [38, 52], [34, 80], [62, 70], [64, 40], [38, 52], [64, 40], [84, 22]]], Capricorn: ['Dec 22 to Jan 19', [[12, 26], [50, 42], [88, 22], [70, 74], [44, 72], [12, 26]]],
  Aquarius: ['Jan 20 to Feb 18', [[10, 40], [30, 24], [44, 44], [62, 26], [78, 48], [92, 34]]], Pisces: ['Feb 19 to Mar 20', [[12, 16], [22, 40], [40, 80], [62, 60], [86, 52], [92, 34], [78, 34], [86, 52]]]
};
const NOTES = ['Begin with the smallest thing. It opens the door to the rest.', 'Someone would love to hear from you today.', 'Leave one hour of today with nothing in it.', 'You already know the answer. Write it down.', 'Slow is still moving.', 'Tidy one corner and your mind will follow.', 'Say yes to the walk.', 'Let one worry wait until tomorrow.', 'What you practise quietly is about to show.', 'Finish something old before you start something new.', 'Be as kind to yourself as you are to your friends.', 'A good day for a brave question.', 'Drink some water, open a window, begin again.', 'Notice what gives you energy, and do it twice.', 'Rest is part of the work.', 'Put your phone in another room for an hour.', 'Ask for help before you need it.', 'The plan can change. The dream can stay.', 'Make something with your hands.', 'Listen a little longer than usual.', 'Choose the task you keep avoiding. It is lighter than it looks.', 'Wear the thing you have been saving.', 'Today needs fewer tabs and more music.', 'A small promise kept is worth a big one made.', 'Look up. The sky is doing something.', 'Spend a little time on future you.', 'Not every message needs an answer today.', 'Read ten pages and see where they lead.', 'Your pace is the right pace.', 'Write down one thing that went well.', 'Go to bed a little earlier than you planned.', 'Something you gave up on deserves another look.', 'Celebrate before it is perfect.'];
const MEDALS = [['tasks', 'Tasks'], ['habits', 'Habits'], ['water', 'Water'], ['sleep', 'Sleep'], ['move', 'Movement'], ['read', 'Reading'], ['focus', 'Focus']];

function lifeSaved(o, { str, num, isDay, isTime, arr, id }) {
  const p = o.prayer || {}, c = o.cycle || {}, ok = v => typeof v === 'string' && v.length < 400000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
  return {
    show: Object.fromEntries(Object.keys(EXTRAS).map(k => [k, o.show?.[k] !== false])), sign: SIGNS[o.sign] ? o.sign : '', focusHabit: str(o.focusHabit, 40),
    vision: arr(o.vision).slice(0, 24).map(x => ({ id: id(x.id), title: str(x.title, 60), art: ARTS[x.art] ? x.art : 'home', img: ok(x.img) ? x.img : null })),
    supps: arr(o.supps).map(x => ({ id: id(x.id), name: str(x.name, 60) || 'Supplement', note: str(x.note, 40) })),
    quits: arr(o.quits).map(x => ({ id: id(x.id), name: str(x.name, 80) || 'Habit', since: isDay(x.since) ? x.since : today(), best: num(x.best, 0, 20000, 0), slips: num(x.slips, 0, 99999, 0) })),
    prayer: { lat: num(p.lat, -90, 90, null), lng: num(p.lng, -180, 180, null), city: str(p.city, 60), method: METHODS[p.method] ? p.method : 'mwl', hanafi: p.hanafi === true },
    cycle: { len: num(c.len, 15, 60, 28), period: num(c.period, 1, 14, 5), starts: [...new Set((Array.isArray(c.starts) ? c.starts : []).filter(isDay))].sort().slice(-60) }
  };
}
function lifeDay(d, e, { str, isTime }) {
  for (const f of ['bed', 'wake']) if (isTime(d[f])) e[f] = d[f];
  const m = {}; for (const [k] of MEALS) if (d.meals?.[k]) m[k] = str(d.meals[k], 200); if (Object.keys(m).length) e.meals = m;
  for (const f of ['supps', 'prayers']) { const q = Object.fromEntries(Object.entries(d[f] || {}).filter(x => x[1] === true)); if (Object.keys(q).length) e[f] = q; }
}

/* ---------- movement ---------- */
const lively = () => S.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPRING = 'cubic-bezier(.3,1.7,.5,1)';
function pop(id, big = 1.5) { const e = document.getElementById(id); if (!e || !lively()) return; e.animate([{ transform: 'scale(.4)' }, { transform: `scale(${big})`, offset: .55 }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' }); const r = e.closest('.task'); r?.querySelector('.tx')?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
function runScore(svg, v) {
  const was = ui.from.score ?? 0, txt = $('.pct', svg), leaves = [...svg.querySelectorAll('.leaf')], show = x => { txt.textContent = Math.round(x * 100) + '%'; leaves.forEach((l, i) => l.classList.toggle('lit', i < Math.round(x * leaves.length))); };
  ui.from.score = v; if (was === v || !lively()) return show(v); show(was); const t0 = performance.now(), T2 = 900;
  const step = n => { if (!svg.isConnected && n - t0 > 60) return; const f = clamp((n - t0) / T2, 0, 1); show(was + (v - was) * (1 - (1 - f) ** 3)); if (f < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
// Thoughts fly out and land in their places before you check them.
function sortFly(items, done) {
  if (!lively()) return done(); const cols = [['today', 'Today'], ['day', 'On a day'], ['week', 'Any day'], ['goal', 'Goals'], ['habit', 'Habits']].filter(([k]) => items.some(x => (x.bucket === 'day' && x.date === today() ? 'today' : x.bucket) === k));
  let over = false; const end = () => { if (over) return; over = true; dlg.close(); dlg.remove(); done(); };
  const box = Object.fromEntries(cols.map(([k, n]) => [k, h('div', {}, h('h3', {}, n))])), dlg = h('dialog', { class: 'fly', 'aria-label': 'Sorting your thoughts', onclick: end }, h('p', {}, 'Turning thoughts into plans'), h('div', { class: 'flycols' }, Object.values(box)));
  dlg.addEventListener('cancel', e => { e.preventDefault(); end(); }); document.body.append(dlg); dlg.showModal(); const list = items.slice(0, 14);
  list.forEach((x, i) => { const k = x.bucket === 'day' && x.date === today() ? 'today' : x.bucket, el = h('span', { class: 'flychip' }, x.text); box[k].append(el); const r = el.getBoundingClientRect(), a = i * 2.4, q = 40 + i * 9, dx = innerWidth / 2 - r.left - r.width / 2 + Math.cos(a) * q * 1.8, dy = innerHeight * .3 - r.top + Math.sin(a) * q * .7;
    el.animate([{ transform: `translate(${dx}px,${dy}px) scale(.2) rotate(${(i % 2 ? 1 : -1) * 20}deg)`, opacity: 0 }, { transform: `translate(${dx}px,${dy}px) scale(1) rotate(${(i % 2 ? 1 : -1) * 6}deg)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${dy - 8}px) rotate(0)`, opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }], { duration: 1150, delay: i * 90, fill: 'backwards', easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { if (over) return; const p = el.getBoundingClientRect(); Scene.burst(p.left + p.width / 2, p.top + p.height / 2, 5); }; });
  setTimeout(end, 1700 + list.length * 90);
}
let paintedThumbs = {};
function paintThumbs() {
  const todo = [...document.querySelectorAll('canvas[data-world]:not([data-done])')]; if (!todo.length) return; const el = todo[0], k = el.dataset.world; el.dataset.done = 1;
  if (!paintedThumbs[k]) { const c = document.createElement('canvas'); c.width = 288; c.height = 180; try { Scene.thumb(k, c); } catch (_) { } paintedThumbs[k] = c; }
  el.getContext('2d').drawImage(paintedThumbs[k], 0, 0); el.classList.add('ready'); setTimeout(paintThumbs, 10);
}
// The new world opens out from where you tapped.
function changeTheme(k, after) {
  const b = document.getElementById('th-' + k)?.getBoundingClientRect(), x = b ? b.left + b.width / 2 : innerWidth / 2, y = b ? b.top + b.height / 2 : innerHeight / 2, act = () => { S.theme = k; applyTheme(); after(); };
  if (!document.startViewTransition || !lively()) return act(); const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), v = document.startViewTransition(act);
  v.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 850, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => { });
}

/* ---------- vision board ---------- */
const P = (d, f, o) => s('path', { d, fill: f, ...o }), C = (x, y, r, f, o) => s('circle', { cx: x, cy: y, r, fill: f, ...o });
const ARTS = {
  home: ['A home', '#f7b7a8', () => [C(88, 24, 13, '#fff1cf'), P('M0 92Q40 74 74 88T120 84V120H0Z', '#d98b8b'), P('M34 98V62L62 38L90 62V98Z', '#fff3e4'), P('M34 98V62L62 38V98Z', '#f3d9c9'), P('M26 66L62 34L98 66L92 70L62 44L32 70Z', '#a53a50'), P('M56 98V80Q62 72 68 80V98Z', '#a53a50'), P('M42 68h10v11H42zM72 68h10v11H72z', '#ffc95f')]],
  travel: ['Travel', '#8fc0ef', () => [C(92, 26, 14, '#fff3c9'), P('M-4 96Q14 74 34 86Q48 70 68 84Q88 74 124 94V124H-4Z', '#fff'), P('M-4 108Q24 92 50 104Q84 92 124 108V124H-4Z', '#dcebfb'), P('M22 66L88 40Q98 38 96 46L36 74Z', '#fff'), P('M56 52L40 30L47 29L74 46ZM50 66L58 86L64 84L70 58ZM28 64L18 54L23 53L36 60Z', '#c8d8ee'), P('M22 66L88 40Q98 38 96 46L90 49L26 72Z', '#e86b7c')]],
  glow: ['Glow', '#e9a6cf', () => [P(STAR4(60, 56, 42), '#fff4d6'), P(STAR4(60, 56, 26), '#ffd98a'), P(STAR4(94, 26, 13), '#fff'), P(STAR4(26, 90, 11), '#fff'), P(STAR4(92, 96, 8), '#ffe7b0'), P(STAR4(24, 28, 7), '#ffe7b0')]],
  money: ['Savings', '#f2c37c', () => [P('M36 40H84V48Q98 58 96 80Q94 106 60 106Q26 106 24 80Q22 58 36 48Z', 'rgba(255,255,255,.55)'), P('M27 76Q60 68 93 76Q96 104 60 104Q24 104 27 76Z', '#d98a2b'), ...[[42, 80], [60, 76], [78, 81], [50, 92], [70, 93]].map(([x, y]) => [C(x, y, 9, '#ffdf8e'), C(x, y, 6, '#efb449')]), P('M34 32H86V42H34Z', '#a5563c'), C(60, 20, 9, '#ffdf8e'), C(60, 20, 6, '#efb449')]],
  love: ['Love', '#f59aa9', () => [P('M46 88C10 62 14 34 32 32C42 31 46 40 46 44C46 40 52 31 62 32C80 34 82 62 46 88Z', '#fff0ee'), P('M76 104C48 84 51 62 65 60C73 59 76 66 76 70C76 66 80 59 88 60C102 62 104 84 76 104Z', '#b51d42')]],
  learn: ['Learning', '#b6a3e8', () => [P('M60 44Q38 32 16 40V94Q38 86 60 98Z', '#fffaf0'), P('M60 44Q82 32 104 40V94Q82 86 60 98Z', '#efe3d6'), P('M12 46V100Q38 92 60 104Q82 92 108 100V46L104 44V94Q82 86 60 98Q38 86 16 94V44Z', '#6a4aa8'), P('M24 54q14-3 28 3M24 66q14-3 28 3M24 78q14-3 28 3M68 57q14-6 28-3M68 69q14-6 28-3', 'none', { stroke: '#c5b3a8', 'stroke-width': 2.6 }), P(STAR4(60, 22, 14), '#ffe28f')]],
  strong: ['Strength', '#f0a277', () => [C(84, 34, 16, '#ffe9b5'), P('M-6 110L36 50L62 84L82 58L128 110V124H-6Z', '#c06363'), P('M14 112L58 30L104 112Z', '#6b3356'), P('M58 30L104 112H66L52 82Z', '#8b4a6c'), P('M58 30L73 57L64 53L58 62L50 53L44 57Z', '#fff'), P('M58 30V10L76 17L58 23Z', '#e84a5f'), P('M57 8h2.500v24H57z', '#fff')]],
  sea: ['The sea', '#ffb59e', () => [C(60, 58, 25, '#fff0c4'), P('M0 62H120V124H0Z', '#5f8fcf'), P('M38 66h44l-6 5H46zM44 76h34l-6 5H52zM50 86h22l-5 5H56z', '#ffe9b8'), P('M0 98Q30 86 60 98T120 96V124H0Z', '#3e67ab'), P('M0 110Q30 100 62 110T120 108V124H0Z', '#f3dcc0')]]
};
const art = k => s('svg', { viewBox: '0 0 120 120', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, s('rect', { width: 120, height: 120, fill: ARTS[k][1] }), ARTS[k][2]());
function visionDialog(v, isNew) {
  const f = { ...v };
  dialog(isNew ? 'Add a dream' : 'Edit dream', (close, draw) => h('form', { onsubmit: e => {
    e.preventDefault(); f.title = f.title.trim(); if (!f.title) return $('#v-title').focus(); Object.assign(v, f); if (isNew) S.vision.push(v);
    close(); commit(); if (isNew) Scene.burst(innerWidth / 2, innerHeight / 2, 34);
  } },
    field('What is the dream?', h('input', { id: 'v-title', value: f.title, maxlength: 60, autocomplete: 'off', oninput: e => f.title = e.target.value })),
    h('div', { class: 'field' }, h('span', {}, 'Picture'), h('div', { class: 'arts' }, Object.keys(ARTS).map(k => h('button', { type: 'button', 'aria-label': ARTS[k][0], title: ARTS[k][0], 'aria-pressed': String(!f.img && f.art === k), onclick: () => { f.art = k; f.img = null; draw(); } }, art(k))), f.img && h('button', { type: 'button', 'aria-label': 'Your photo', 'aria-pressed': 'true' }, h('img', { src: f.img, alt: '' })))),
    h('div', { class: 'row' }, h('button', { type: 'button', class: 'quiet', onclick: () => $('#v-file').click() }, f.img ? 'Choose another photo' : 'Use my own photo'), h('input', { type: 'file', id: 'v-file', hidden: true, accept: 'image/*', 'aria-label': 'Photo', onchange: async e => { const file = e.target.files[0]; if (!file) return; try { const b = await createImageBitmap(file), z = Math.min(1, 560 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * z); c.height = Math.round(b.height * z); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); f.img = c.toDataURL('image/jpeg', .8); draw(); } catch (_) { toast('That photo could not be opened. Try a JPG or PNG.'); } } })),
    h('p', { class: 'hint' }, 'Photos are kept only on this device.'),
    h('div', { class: 'row end' }, !isNew && S.vision[0] !== v && h('button', { type: 'button', class: 'quiet', onclick: () => { close(); commit(() => { S.vision = [v, ...S.vision.filter(x => x.id !== v.id)]; }); } }, 'Move to front'), !isNew && h('button', { type: 'button', class: 'quiet', onclick: () => { close(); undoable('Dream removed.', () => S.vision = S.vision.filter(x => x.id !== v.id)); } }, 'Remove'), h('button', { class: 'main' }, isNew ? 'Pin it' : 'Save dream'))));
  $('#v-title').focus();
}
function visionBoard() {
  const add1 = () => { if (S.vision.length >= 24) return toast('The board holds 24 dreams. Remove one to make room.'); visionDialog({ id: uid(), title: '', art: 'home', img: null }, true); };
  return card('Vision board', { class: 'vision', side: h('button', { type: 'button', class: 'mini', id: 'v-add', onclick: add1 }, 'Add a dream') },
    S.vision.length ? h('div', { class: 'pins' }, S.vision.map((v, i) => h('button', { type: 'button', id: 'v-' + v.id, class: 'pin', style: `--r:${[-2.4, 1.6, -1, 2.6, -1.8, .9][i % 6]}deg;--d:${(i % 5) * -.9}s`, onclick: () => visionDialog(v) }, h('span', { class: 'pic' }, v.img ? h('img', { src: v.img, alt: '' }) : art(v.art)), h('span', { class: 'cap' }, v.title))))
      : h('div', { class: 'pins ghosts' }, ['home', 'travel', 'glow', 'money'].map((k, i) => h('button', { type: 'button', class: 'pin', style: `--r:${[-2.4, 1.6, -1, 2.6][i]}deg;--d:${i * -.9}s`, onclick: () => { visionDialog({ id: uid(), title: '', art: k, img: null }, true); } }, h('span', { class: 'pic' }, art(k)), h('span', { class: 'cap' }, ARTS[k][0] + '?')))));
}

/* ---------- prayer times, worked out on this device ---------- */
function prayerTimes(k, p = S.prayer) {
  if (p.lat == null || p.lng == null) return null; const R = Math.PI / 180, sin = a => Math.sin(a * R), cos = a => Math.cos(a * R), fix = (a, b) => ((a % b) + b) % b, day0 = date(k), [, fa, ia] = METHODS[p.method];
  const jd = Date.UTC(day0.getFullYear(), day0.getMonth(), day0.getDate()) / 864e5 + 2440587.5 - p.lng / 360;
  const sun = j => { const D = j - 2451545, g = fix(357.529 + .98560028 * D, 360), q = fix(280.459 + .98564736 * D, 360), L = fix(q + 1.915 * sin(g) + .02 * sin(2 * g), 360), e = 23.439 - .00000036 * D, RA = fix(Math.atan2(cos(e) * sin(L), cos(L)) / R / 15, 24); let eq = q / 15 - RA; if (eq > 12) eq -= 24; if (eq < -12) eq += 24; return { d: Math.asin(sin(e) * sin(L)) / R, eq }; };
  const noon = t => 12 - sun(jd + t).eq, at = (ang, t, before) => { const { d } = sun(jd + t), x = (-sin(ang) - sin(d) * sin(p.lat)) / (cos(d) * cos(p.lat)), T1 = Math.acos(x) / R / 15; return noon(t) + (before ? -T1 : T1); };
  const asrAt = t => { const { d } = sun(jd + t); return at(-Math.atan(1 / ((p.hanafi ? 2 : 1) + Math.tan(Math.abs(p.lat - d) * R))) / R, t); };
  const o = { fajr: at(fa, 5 / 24, true), sunrise: at(.833, .25, true), dhuhr: noon(.5), asr: asrAt(13 / 24), maghrib: at(.833, .75) }; o.isha = p.method === 'makkah' ? o.maghrib + 1.5 : at(ia, .75);
  if (![o.sunrise, o.maghrib].every(Number.isFinite)) return null; const night = 24 - (o.maghrib - o.sunrise);   // far north or south, twilight may never end
  if (!(o.sunrise - o.fajr <= fa / 60 * night) && Math.abs(p.lat) > 47) o.fajr = o.sunrise - fa / 60 * night; if (p.method !== 'makkah' && !(o.isha - o.maghrib <= ia / 60 * night) && Math.abs(p.lat) > 47) o.isha = o.maghrib + ia / 60 * night;
  const tz = -new Date(day0.getFullYear(), day0.getMonth(), day0.getDate(), 12).getTimezoneOffset() / 60; return Object.fromEntries(Object.entries(o).map(([n, v]) => [n, Math.round((v + tz - p.lng / 15) * 60)]));
}
const cl = m => clock(hhmm(((m % 1440) + 1440) % 1440));
function nextPrayer() { const t = prayerTimes(today()); if (!t) return null; const n = new Date().getHours() * 60 + new Date().getMinutes(), x = PRAYERS.find(([k]) => t[k] > n); if (x) return { name: x[1], at: t[x[0]], in: t[x[0]] - n }; const f = prayerTimes(add(today(), 1)); return f && { name: 'Fajr', at: f.fajr, in: f.fajr + 1440 - n }; }
function prayerCard() {
  const p = S.prayer, k = ui.day, hide = h('button', { type: 'button', class: 'mini', onclick: () => hideExtra('prayer') }, 'Hide');
  if (p.lat == null || p.lng == null) return card('Prayer times', { side: hide }, h('p', { class: 'hint' }, 'Choose your city to see the five daily prayers.'), field('City', h('select', { id: 'p-city', onchange: e => { const c = CITIES[+e.target.value]; if (c) commit(() => Object.assign(S.prayer, { city: c[0], lat: c[1], lng: c[2] })); } }, h('option', { value: '' }, 'Choose a city'), CITIES.map((c, i) => h('option', { value: i }, c[0])))), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', onclick: locate }, 'Use my location')));
  const t = prayerTimes(k), d = peek(k).prayers || {}, nx = k === today() && nextPrayer(), now = new Date().getHours() * 60 + new Date().getMinutes();
  if (!t) return card('Prayer times', { side: h('button', { type: 'button', class: 'mini', onclick: prayerDialog }, 'Change') }, h('p', { class: 'hint' }, 'The sun does not rise or set here on this day, so follow your local mosque.'));
  const pos = m => { const f = clamp((m - t.sunrise) / (t.maghrib - t.sunrise), 0, 1); return [20 + f * 260, 96 - Math.sin(f * Math.PI) * 76]; }, up = now >= t.sunrise && now <= t.maghrib, [sx, sy] = up ? pos(now) : [150, 40];
  return card('Prayer times', { side: h('button', { type: 'button', class: 'mini', id: 'p-edit', onclick: prayerDialog }, p.city || 'Change') },
    s('svg', { class: 'sunarc', viewBox: '0 0 300 112', 'aria-hidden': 'true' }, s('path', { d: 'M20 96Q58 20 150 20T280 96', class: 'arc' }), s('path', { d: 'M4 97H296', class: 'hor' }), ['dhuhr', 'asr'].map(q => { const [x, y] = pos(t[q]); return s('circle', { cx: x, cy: y, r: 4, class: 'mark' }); }),
      up ? s('g', { transform: `translate(${sx} ${sy})` }, s('g', { class: 'sunspin' }, Array.from({ length: 8 }, (_, i) => s('path', { d: 'M0-15V-20', transform: `rotate(${i * 45})`, class: 'ray' }))), s('circle', { r: 11, class: 'sun' })) : s('g', { transform: 'translate(150 62)' }, s('path', { d: 'M4-19A19 19 0 1 0 19 6A15 15 0 0 1 4-19Z', class: 'sun' }), s('path', { d: STAR4(24, -16, 6), class: 'sun tw' }))),
    nx && h('p', { class: 'nextp' }, h('b', {}, nx.name), ` in ${nx.in >= 60 ? Math.floor(nx.in / 60) + 'h ' : ''}${nx.in % 60} min`),
    h('ul', { class: 'list' }, PRAYERS.map(([q, n]) => h('li', { class: 'task habit' + (d[q] ? ' done' : '') + (nx && nx.name === n && nx.in < 1440 && t[q] > now ? ' nextrow' : '') }, h('label', {}, h('input', { type: 'checkbox', id: 'pr-' + q, checked: !!d[q], onchange: e => { const v = e.target.checked; if (v) sparkle(e); commit(() => { const y = day(k); (y.prayers ||= {})[q] = true; if (!v) delete y.prayers[q]; }); pop('pr-' + q); } }), h('span', { class: 'tx' }, n)), h('b', {}, cl(t[q]))))),
    h('p', { class: 'hint small' }, Math.abs(-date(k).getTimezoneOffset() / 60 - p.lng / 15) > 3.2 ? `${p.city || 'This place'} is in another time zone. These times are shown in your own.` : 'Worked out from the sun. Your mosque may differ by a few minutes.'));
}
function locate() { if (!navigator.geolocation) return toast('This browser cannot find your location. Choose a city instead.'); navigator.geolocation.getCurrentPosition(g => commit(() => Object.assign(S.prayer, { city: 'My location', lat: +g.coords.latitude.toFixed(3), lng: +g.coords.longitude.toFixed(3) })), () => toast('Your location was not available. Choose a city instead.'), { timeout: 12000 }); }
function prayerDialog() {
  dialog('Prayer settings', (close, draw) => { const p = S.prayer, set = o => { Object.assign(p, o); save(); render(); draw(); }; return [
    field('City', h('select', { onchange: e => { const c = CITIES[+e.target.value]; if (c) set({ city: c[0], lat: c[1], lng: c[2] }); } }, h('option', { value: '' }, p.city || 'Choose a city'), CITIES.map((c, i) => h('option', { value: i, selected: c[0] === p.city }, c[0])))),
    h('div', { class: 'grid2' }, field('Latitude', h('input', { type: 'number', step: 'any', min: -90, max: 90, value: p.lat, onchange: e => { const v = parseFloat(e.target.value); if (Math.abs(v) <= 90) set({ lat: v, city: 'My place' }); } })), field('Longitude', h('input', { type: 'number', step: 'any', min: -180, max: 180, value: p.lng, onchange: e => { const v = parseFloat(e.target.value); if (Math.abs(v) <= 180) set({ lng: v, city: 'My place' }); } }))),
    field('Calculation', h('select', { onchange: e => set({ method: e.target.value }) }, Object.entries(METHODS).map(([k, m]) => h('option', { value: k, selected: k === p.method }, m[0])))), h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: p.hanafi, onchange: e => set({ hanafi: e.target.checked }) }), h('span', {}, 'Later Asr (Hanafi)')),
    h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', onclick: () => { close(); hideExtra('prayer'); } }, 'Hide prayer times'), h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))]; });
}
const hideExtra = k => { commit(() => S.show[k] = false); toast(`${EXTRAS[k]} is hidden. You can bring it back in Settings.`, ['Undo', () => commit(() => S.show[k] = true)]); };

/* ---------- cycle ---------- */
const between = (a, b) => Math.round((date(b) - date(a)) / 864e5);
function cycleInfo(k) {
  const c = S.cycle, past = c.starts.filter(x => x <= k); if (!past.length) return null; const gaps = c.starts.slice(1).map((x, i) => between(c.starts[i], x)).filter(g => g >= 15 && g <= 60).slice(-6), len = gaps.length >= 2 ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : c.len;
  const last = past.at(-1), n = between(last, k) + 1, ov = len - 14, ph = i => i <= c.period ? 'Period' : i >= ov - 5 && i <= ov + 1 ? 'Fertile' : i < ov - 5 ? 'Follicular' : 'Luteal'; return { len, n, ph, last, next: add(last, len), learned: gaps.length >= 2 };
}
function cycleCard() {
  const k = ui.day, i = cycleInfo(k), side = h('button', { type: 'button', class: 'mini', id: 'cy-edit', onclick: cycleDialog }, 'Edit'), log = h('button', { type: 'button', class: 'mini', id: 'cy-log', onclick: e => { sparkle(e); undoable(`Period start saved for ${fmt(k, { month: 'long', day: 'numeric' })}.`, () => { S.cycle.starts = [...new Set([...S.cycle.starts.filter(x => Math.abs(between(x, k)) > 9), k])].sort(); }); } }, k === today() ? 'Period started today' : 'Period started this day');
  if (!i) return card('Cycle', { side: h('button', { type: 'button', class: 'mini', onclick: () => hideExtra('cycle') }, 'Hide') }, h('p', { class: 'hint' }, 'Add the first day of your last period to see where you are in your cycle.'), h('div', { class: 'row' }, log, h('button', { type: 'button', class: 'mini', onclick: cycleDialog }, 'Choose a date')));
  const late = i.n - i.len, m = Math.min(i.n, i.len);
  return card('Cycle', { side }, s('svg', { class: 'cycle', viewBox: '-130 -130 260 260', role: 'img', 'aria-label': `Cycle day ${i.n}` }, Array.from({ length: i.len }, (_, q) => { const a = q / i.len * 2 * Math.PI, now = q + 1 === m; return s('g', { transform: `translate(${(Math.sin(a) * 108).toFixed(1)} ${(-Math.cos(a) * 108).toFixed(1)})` }, now && s('circle', { r: 14, class: 'beat' }), s('circle', { r: now ? 10 : q + 1 < m ? 7 : 5.5, class: { Period: 'cP', Follicular: 'cF', Fertile: 'cFe', Luteal: 'cL' }[i.ph(q + 1)] + (q + 1 > m ? ' ahead2' : ''), style: `--w:${q}` })); }),
    s('text', { y: -22, class: 'clab' }, 'Day'), s('text', { y: 24, class: 'cnum' }, i.n), s('text', { y: 52, class: 'clab' }, late > 0 ? 'Later than usual' : i.ph(m))),
    h('div', { class: 'keys' }, [['P', 'Period'], ['F', 'Follicular'], ['Fe', 'Fertile'], ['L', 'Luteal']].map(([c, n]) => h('span', {}, h('i', { class: 'k' + c }), n))), h('p', {}, late > 0 ? `Expected around ${fmt(i.next, { month: 'long', day: 'numeric' })}, ${plural(late, 'day')} ago.` : `Next expected around ${fmt(i.next, { month: 'long', day: 'numeric' })}.`), h('div', { class: 'row' }, log), h('p', { class: 'hint small' }, 'An estimate only. Please don’t use it as birth control.'));
}
function cycleDialog() {
  dialog('Your cycle', (close, draw) => { const c = S.cycle, num = (f, l, a, b) => field(l, h('input', { type: 'number', min: a, max: b, value: c[f], onchange: e => { c[f] = clamp(Math.round(+e.target.value) || c[f], a, b); save(); render(); draw(); } })); return [
    field('Add the first day of a period', h('input', { type: 'date', max: today(), onchange: e => { const v = e.target.value; if (v && v <= today()) { c.starts = [...new Set([...c.starts, v])].sort(); save(); render(); draw(); } } })), h('div', { class: 'grid2' }, num('len', 'Usual cycle, days', 15, 60), num('period', 'Usual period, days', 1, 14)),
    c.starts.length > 0 && h('ul', { class: 'list' }, c.starts.slice().reverse().slice(0, 12).map(x => h('li', { class: 'task' }, h('span', { class: 'tx', style: 'flex:1' }, fmt(x, { day: 'numeric', month: 'long', year: 'numeric' })), iconBtn('x', 'Remove this date', () => { c.starts = c.starts.filter(y => y !== x); save(); render(); draw(); })))), h('p', { class: 'hint' }, 'With three or more dates it learns your own average. All of this stays on this device.'),
    h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', onclick: () => { close(); hideExtra('cycle'); } }, 'Hide cycle'), h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))]; });
}

/* ---------- breaking free ---------- */
const ribbon = (n, on, cls = '') => s('svg', { class: 'medal ' + (on ? 'on ' : '') + cls, viewBox: '0 0 60 76', 'aria-hidden': 'true' }, s('path', { d: 'M18 4L30 34L42 4H54L38 44H22L6 4Z', class: 'rib' }), s('path', { d: 'M30 26L36 30L43 29L46 36L53 39L51 46L55 52L50 57L49 64L42 65L37 70L30 67L23 70L18 65L11 64L10 57L5 52L9 46L7 39L14 36L17 29L24 30Z', class: 'disc' }), s('circle', { cx: 30, cy: 48, r: 15, class: 'inner' }), s('text', { x: 30, y: 53, class: 'mn' }, n));
function quitCard() {
  const now = today();
  return card('Breaking free', {}, S.quits.length ? S.quits.map(q => { const n = Math.max(0, between(q.since, now)), next = MILES.find(m => m > n), prev = MILES.filter(m => m <= n).at(-1) || 0, bar = h('i'), best = Math.max(q.best, n); glide('q' + q.id, next ? (n - prev) / (next - prev) : 1, x => bar.style.transform = `scaleX(${x})`);
    return h('div', { class: 'quit' }, h('div', { class: 'qtop' }, h('div', {}, h('h3', {}, q.name), h('p', {}, h('b', {}, n), n === 1 ? ' day free' : ' days free')), prev ? ribbon(prev, true, 'swing') : ribbon(1, false)), h('div', { class: 'meter' }, bar), h('p', { class: 'hint' }, next ? `Next medal at ${plural(next, 'day')}, ${next - n} to go.` : 'Every medal earned.', best > n ? ` Best run: ${plural(best, 'day')}.` : ''),
      h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'slip-' + q.id, onclick: () => undoable('That is all right. Your best run is kept, and today is a new start.', () => { q.best = best; q.slips++; q.since = now; }) }, 'I slipped, restart'), iconBtn('trash', 'Remove ' + q.name, () => undoable('Removed.', () => S.quits = S.quits.filter(x => x.id !== q.id))))); }) : h('p', { class: 'hint' }, 'Name something you want to stop. Each day without it counts toward a medal.'),
    addForm('addquit', 'Add something to stop', 'Such as scrolling in bed', v => commit(() => S.quits.push({ id: uid(), name: v.slice(0, 80), since: now, best: 0, slips: 0 }))));
}

/* ---------- meals, supplements, medals, star sign, habit of the week ---------- */
function mealCard() { const k = ui.day, m = peek(k).meals || {}; return card('Meals', {}, h('div', { class: 'meals' }, MEALS.map(([q, n]) => h('label', {}, h('span', {}, n), h('input', { id: 'ml-' + q, maxlength: 200, autocomplete: 'off', placeholder: q === 's' ? 'Anything nice?' : 'What’s on the plate?', value: m[q] || '', oninput: e => { const y = day(k), v = e.target.value; y.meals ||= {}; if (v.trim()) y.meals[q] = v; else delete y.meals[q]; hideUndo(); save(); } }))))); }
function suppCard() {
  const k = ui.day, d = peek(k).supps || {}, cols = ['var(--bloom)', 'var(--gold)', 'var(--glow)', 'var(--bloom2)'];
  return card('Supplements', {}, S.supps.length ? h('div', { class: 'pills' }, S.supps.map((x, i) => h('div', { class: 'pill' }, h('button', { type: 'button', id: 'sp-' + x.id, 'aria-pressed': String(!!d[x.id]), onclick: e => { const v = !d[x.id]; if (v) sparkle(e, 10); commit(() => { const y = day(k); (y.supps ||= {})[x.id] = true; if (!v) delete y.supps[x.id]; }); if (v) pop('sp-' + x.id, 1.12); } }, s('svg', { viewBox: '0 0 70 40', 'aria-hidden': 'true', style: `--pc:${cols[i % 4]}` }, s('g', { transform: 'rotate(-18 35 20)' }, s('rect', { x: 9, y: 9, width: 52, height: 22, rx: 11, class: 'p1x' }), s('path', { d: 'M35 9H20A11 11 0 0 0 20 31H35Z', class: 'p2x' }), s('path', { d: 'M20 14H50', class: 'p3x' }))), h('span', {}, x.name), h('small', {}, d[x.id] ? 'Taken' : 'Not yet')), iconBtn('x', 'Remove ' + x.name, () => undoable('Supplement removed.', () => S.supps = S.supps.filter(y => y.id !== x.id)))))) : h('p', { class: 'hint' }, 'Add what you take, then tap it each day.'),
    addForm('addsupp', 'Add a supplement', 'Such as vitamin D', v => commit(() => S.supps.push({ id: uid(), name: v.slice(0, 60), note: '' }))));
}
function medalCard() {
  const w = Array.from({ length: 7 }, (_, i) => add(monday(ui.day), i)), T2 = S.targets, hit = { tasks: k => { const t = tasksOn(k).filter(x => !x.cal); return t.length > 0 && t.every(x => x.done); }, habits: k => { const x = habitsOn(k); return x.length > 0 && x.every(y => peek(k).habits[y.id]); }, focus: k => (peek(k).focus || 0) >= 25 };
  for (const f of ['water', 'sleep', 'move', 'read']) hit[f] = k => T2[f] > 0 && (peek(k)[f] || 0) >= T2[f];
  return card('Medals this week', {}, h('div', { class: 'medals' }, MEDALS.filter(([f]) => T2[f] !== 0).map(([f, n], i) => { const c = w.filter(hit[f]).length; return h('div', { style: `--i:${i}` }, ribbon(c, c >= 5, c >= 5 ? 'swing' : ''), h('span', {}, n)); })), h('p', { class: 'hint' }, 'The number is how many days you reached the aim. Five days turns a medal gold.'));
}
function starCard() {
  const pick = h('select', { id: 'sign', 'aria-label': 'Your star sign', onchange: e => commit(() => S.sign = e.target.value) }, h('option', { value: '' }, 'Choose your sign'), Object.entries(SIGNS).map(([n, v]) => h('option', { value: n, selected: n === S.sign }, `${n}, ${v[0]}`)));
  if (!S.sign) return card('Your stars today', { side: h('button', { type: 'button', class: 'mini', onclick: () => hideExtra('stars') }, 'Hide') }, pick); const pts = SIGNS[S.sign][1], uq = [...new Map(pts.map(p => [p.join(), p])).values()]; let x = 7; for (const c of ui.day + S.sign) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return card('Your stars today', { class: 'starcard' }, h('div', { class: 'signrow' }, s('svg', { viewBox: '-6 -6 112 112', class: 'sign', 'aria-hidden': 'true' }, s('polyline', { points: pts.map(p => p.join()).join(' '), pathLength: 1 }), uq.map((p, i) => s('path', { d: STAR4(p[0], p[1], 6 + i * 7 % 5), style: `--w:${i}`, class: 'tw' }))), h('div', {}, h('p', { class: 'why' }, NOTES[x % NOTES.length]), h('p', { class: 'hint small' }, 'A gentle thought for fun, not a forecast.'))), pick);
}
function weekHabit() {
  const live = liveHabits(); if (!live.length) return null; const x = live.find(y => y.id === S.focusHabit) || live[0], w = Array.from({ length: 7 }, (_, i) => add(monday(ui.day), i)), n = w.filter(k => peek(k).habits[x.id]).length;
  return card('Habit of the week', {}, h('select', { id: 'hotw', 'aria-label': 'Habit of the week', onchange: e => commit(() => S.focusHabit = e.target.value) }, live.map(y => h('option', { value: y.id, selected: y === x }, y.name))), h('div', { class: 'wdots' }, w.map((k, i) => h('button', { type: 'button', id: 'wd' + i, disabled: k > today() || k < x.from, 'aria-pressed': String(!!peek(k).habits[x.id]), 'aria-label': `${x.name}, ${longDate(k)}`, class: k === today() ? 'now' : '', onclick: e => { const v = !peek(k).habits[x.id]; if (v) sparkle(e, 14); commit(() => { if (v) day(k).habits[x.id] = true; else delete day(k).habits[x.id]; }); pop('wd' + i, 1.25); } }, DAYS[i][0]))), h('p', { class: 'hint' }, `${n} of 7 this week${n === 7 ? '. A perfect week!' : ''}`));
}
function glance() {
  if (ui.day !== today()) return null; const out = [], n = shown('prayer') && nextPrayer(), d = peek(today()).supps || {}, left = S.supps.filter(x => !d[x.id]).length, q = S.quits.map(x => [between(x.since, today()), x.name]).sort((a, b) => b[0] - a[0])[0];
  if (n) out.push([n.name, `at ${cl(n.at)}`]); if (shown('supps') && left) out.push([plural(left, 'supplement'), 'still to take']); if (shown('quits') && q && q[0] > 0) out.push([plural(q[0], 'day') + ' free', q[1]]);
  const ny = today().slice(5) >= '11-01' && { date: `${+today().slice(0, 4) + 1}-01-01`, name: String(+today().slice(0, 4) + 1) }; for (const c of shown('counts') ? [nextCount()[0], ny] : []) if (c) { const n = between(today(), c.date); out.push([n ? plural(n, 'day') : 'Today', n ? 'until ' + c.name : c.name, 'nook']); }
  if (needNote()) out.unshift(['One note', 'for your memory jars', '#jarnote']);
  const bk = backupChip(); if (bk) out.push(bk);
  return out.length ? h('div', { class: 'glance' }, out.map(([a, b, to]) => h('button', { type: 'button', onclick: () => { if (to?.[0] === '#') { const e = $(to); e?.scrollIntoView({ block: 'center', behavior: lively() ? 'smooth' : 'auto' }); return e?.focus({ preventScroll: true }); } go(to || 'care'); } }, h('b', {}, a), h('span', {}, b)))) : null;
}

/* ---------- the Care page ---------- */
function viewCare() {
  const k = ui.day, on = f => shown(f), cols = [[on('meals') && mealCard(), on('shop') && shopCard(), on('supps') && suppCard()], [on('quits') && quitCard(), on('self') && selfCard(), on('medals') && medalCard()], [on('prayer') && prayerCard(), on('cycle') && cycleCard()]].map(c => c.filter(Boolean)).filter(c => c.length);
  return [h('div', { class: 'head' }, h('h1', {}, 'Care'), h('div', { class: 'datebar' }, iconBtn('left', 'Previous day', () => { ui.day = add(k, -1); render(); }, { id: 'cpd' }), h('strong', {}, longDate(k)), iconBtn('right', 'Next day', () => { ui.day = add(k, 1); render(); }, { id: 'cnd' }), k !== today() && h('button', { type: 'button', class: 'mini', onclick: () => go('care') }, 'Today'))),
    cols.length ? h('div', { class: 'cols care', style: `--n:${cols.length}` }, cols.map(c => h('div', { class: 'col' }, c))) : card('Nothing here yet', {}, h('p', { class: 'hint' }, 'Every part of this page is hidden. Bring some back in Settings.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', onclick: () => go('settings') }, 'Open Settings')))];
}
function sleepCard() {
  const k = ui.day, d = peek(k), T2 = S.targets.sleep, wk = Array.from({ length: 7 }, (_, i) => add(k, i - 6)), v = d.sleep ?? 0, needle = s('g', { class: 'needle' }, s('circle', { cx: -84, r: 11 }), s('path', { d: 'M-81 -5A6 6 0 1 0 -79 4A5 5 0 0 1 -81 -5Z', class: 'cres' })), arc = s('path', { d: 'M-84 0A84 84 0 0 1 84 0', class: 'garc', pathLength: 100 });
  glide('sleep', clamp(v / 12, 0, 1), f => { needle.style.transform = `rotate(${f * 180}deg)`; arc.style.strokeDashoffset = 100 - f * 100; });
  const nudge = (n, e) => { if (n > 0 && e) sparkle(e, 6); commit(() => { const y = day(k); y.sleep = clamp((y.sleep ?? T2 - (n > 0 ? n : 0)) + n, 0, 24); delete y.bed; delete y.wake; }); }, times = (f, val) => commit(() => { const y = day(k); if (val) y[f] = val; else delete y[f]; if (y.bed && y.wake) { let m = mins(y.wake) - mins(y.bed); if (m <= 0) m += 1440; y.sleep = Math.round(m / 6) / 10; } });
  const dial = s('svg', { class: 'gauge', viewBox: '-104 -100 208 116', 'aria-hidden': 'true' }, Array.from({ length: 25 }, (_, i) => s('path', { d: `M-98 0H-${i % 6 ? 94 : 91}`, transform: `rotate(${i * 7.5})`, class: 'gt' })), s('path', { d: 'M-84 0A84 84 0 0 1 84 0', class: 'gback' }), arc, needle, s('text', { y: -16, class: 'gnum' }, d.sleep == null ? '' : hours(d.sleep)), s('text', { y: 8, class: 'glab' }, d.sleep == null ? 'Not logged yet' : v >= T2 ? 'Well rested' : 'of sleep')); dragMoon(dial, needle, arc);
  return card('Sleep', { class: 'sleepcard', side: h('span', { class: 'hint' }, 'Drag the moon') }, dial,
    h('div', { class: 'row between' }, iconBtn('minus', 'Half an hour less sleep', () => nudge(-.5), { id: 'sm' }), h('span', { class: 'hint' }, (l => `Aim ${hours(T2)}` + (l.length > 1 ? `, average ${hours(Math.round(l.reduce((a, b) => a + b, 0) / l.length * 10) / 10)}` : ''))(wk.map(q => peek(q).sleep).filter(q => q != null))), iconBtn('plus', 'Half an hour more sleep', e => nudge(.5, e), { id: 'sp' })),
    h('div', { class: 'grid2' }, field('Bedtime', h('input', { type: 'time', id: 'bed', value: d.bed || '', onchange: e => times('bed', e.target.value) })), field('Wake up', h('input', { type: 'time', id: 'wake', value: d.wake || '', onchange: e => times('wake', e.target.value) }))),
    h('div', { class: 'nights', role: 'img', 'aria-label': 'Sleep over seven nights: ' + wk.map(q => `${fmt(q, { weekday: 'short' })} ${peek(q).sleep == null ? 'none' : hours(peek(q).sleep)}`).join(', ') }, wk.map((q, i) => h('span', {}, h('i', { style: `height:${clamp((peek(q).sleep || 0) / Math.max(10, T2) * 100, 3, 100)}%;--i:${i}`, class: (peek(q).sleep || 0) >= T2 ? 'on' : '' }), h('small', {}, DAYS[dow(q)][0])))));
}
