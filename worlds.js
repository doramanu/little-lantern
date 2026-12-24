'use strict';
/* Little Lantern's picture worlds, its logo, and the three cards at the top of Today. Loaded before app.js; it only defines things. */

const LAN = { noel: 'red', sakura: 'pink', lagoon: 'teal', celestial: 'purple', cafe: 'mono', book: 'green', paper: 'blue', coast: 'teal', alpine: 'olive', garden: 'purple', ink: 'mono', dear: 'dear' };
const WORLDS = {
  book: { w: 1371, h: 402 }, coast: { w: 1362, h: 486 }, alpine: { w: 1350, h: 454 }, garden: { w: 1363, h: 437 }, ink: { w: 1358, h: 418 }, dear: { w: 1314, h: 444 }, paper: null
};
const isWorld = () => S.theme in WORLDS;
const lantern = (cls, th = S.theme) => h('img', { class: 'lan1 ' + (cls || ''), src: `art/lantern-${LAN[th]}.webp`, alt: '', draggable: 'false' });
const brand = () => h('div', { class: 'brand' }, lantern(), h('span', {}, 'Little'), h('b', {}, 'Lantern'));

/* ---------- the scene: a still picture with moving parts laid exactly over it ---------- */
function pictureScene() {
  const th = S.theme, w = WORLDS[th]; if (!w) return h('div', { class: 'bscene plainb', 'aria-hidden': 'true' });
  const r = rnd(91), D = n => `--d:${(-n).toFixed(1)}s`, c = (x, y, q, cls, st) => s('circle', { cx: x, cy: y, r: q, class: cls, style: st }), p = (d, cls, st) => s('path', { d, class: cls, style: st }), many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const steam = (x, y, z = 1) => s('g', { transform: `translate(${x} ${y}) scale(${z})` }, many(3, i => p('M0 0C-7-10 7-18 0-30C-6-40 5-46 1-56', 'wsteam', D(i * 1.3) + `;--x:${(i - 1) * 7}px`)));
  const lamp = (x, y, q, i) => c(x, y, q, 'wlamp', D(i * .9));
  const live = {
    book: () => [lamp(653, 72, 120, 1), lamp(1145, 105, 150, 2.4), lamp(1010, 40, 110, 3.1), lamp(490, 330, 90, 4), steam(1020, 212, .7), s('g', {}, many(70, i => { const x = r() * 1420, l = 14 + r() * 26; return p(`M${x} -40l-3 ${l}`, 'wrain', D(r() * 3) + `;--w:${(.55 + r() * .5).toFixed(2)}s;opacity:${(.16 + r() * .4).toFixed(2)}`); })), many(16, i => s('ellipse', { cx: 250 + r() * 760, cy: 350 + r() * 46, rx: 9, ry: 2.6, class: 'wdrop', style: D(r() * 3) }))],
    coast: () => [s('g', { class: 'wbeam' }, p('M1118 134L760 92V196Z', 'wray')), lamp(1118, 134, 60, 1), many(26, i => p(`M${700 + r() * 130} ${382 + r() * 60}h${8 + r() * 16}`, 'wglint', D(r() * 4))), many(20, i => p(`M${r() * 760} ${392 + r() * 84}q9-4 18 0`, 'wglint far', D(r() * 5))), many(4, i => s('g', { class: 'wgull', style: D(i * 9) + `;--w:${34 + i * 5}s` }, p(`M-40 ${96 + i * 34}q9-9 16 0q8-9 17 0`, 'wbird')))],
    alpine: () => [lamp(1122, 317, 80, 1), lamp(1208, 319, 62, 2.6), many(5, i => c(1157, 172, 7, 'wsmoke', D(i * 1.5))), many(26, i => c(r() * 1100, 12 + r() * 130, .8 + r() * 1.3, 'tw2', D(r() * 6))), s('g', {}, many(60, i => c(r() * 1350, -8, 1.4 + r() * 2.6, 'wsnow', D(r() * 16) + `;--w:${(9 + r() * 9).toFixed(1)}s`)))],
    garden: () => [lamp(410, 392, 74, 1), lamp(608, 335, 58, 2), lamp(749, 298, 50, 3.4), lamp(1010, 190, 170, 1.7), many(30, i => c(330 + r() * 640, 20 + r() * 90, .8 + r() * 1.2, 'tw2', D(r() * 6))), many(26, i => c(120 + r() * 1130, 210 + r() * 210, 2.4, 'wfly', D(r() * 9) + `;--x:${(r() * 90 - 45).toFixed(0)}px;--y:${(-20 - r() * 60).toFixed(0)}px;--w:${(6 + r() * 6).toFixed(1)}s`))],
    ink: () => [steam(910, 300, .8), many(7, i => c([826, 843, 861, 884, 905, 924, 940][i], [6, 4, 2, 1, 2, 4, 6][i], 9, 'wflame', D(i * .7)))],
    dear: () => [many(9, i => c([1091, 637, 1128, 1176, 1204, 1150, 1112, 835, 896][i], [100, 384, 232, 236, 262, 306, 268, 240, 250][i], [4, 4, 2.2, 1.8, 2.4, 2, 1.6, 2, 1.7][i], 'tw2', D(i * 1.7))), s('g', {}, many(16, i => { const x = r() * 1300, z = .7 + r() * .7; return p(`M${x} -14q${7 * z} -${9 * z} ${14 * z} 0q-${2 * z} ${11 * z} -${7 * z} ${13 * z}q-${6 * z} -${4 * z} -${7 * z} -${13 * z}Z`, 'wsnow wpet' + (i % 3 ? '' : ' two'), D(r() * 20) + `;--w:${(12 + r() * 9).toFixed(1)}s`); }))]
  }[th]();
  const box = { viewBox: `0 0 ${w.w} ${w.h}`, preserveAspectRatio: th === 'coast' || th === 'garden' ? 'xMaxYMid slice' : 'xMaxYMax slice', 'aria-hidden': 'true' };
  return h('div', { class: 'bscene', 'aria-hidden': 'true' }, s('svg', { ...box, class: 'wpic' }, s('image', { href: `art/${th}.webp`, width: w.w, height: w.h })), s('svg', { ...box, class: 'wlive' }, s('defs', {}, s('radialGradient', { id: 'wglow' }, s('stop', { offset: 0, 'stop-color': '#ffc56a', 'stop-opacity': .62 }), s('stop', { offset: 1, 'stop-color': '#ffb04a', 'stop-opacity': 0 })), s('linearGradient', { id: 'wbeam1', x1: 1, x2: 0 }, s('stop', { offset: 0, 'stop-color': '#fff3c4', 'stop-opacity': .85 }), s('stop', { offset: 1, 'stop-color': '#fff3c4', 'stop-opacity': 0 }))), live));
}
const themeButton = () => h('button', { type: 'button', class: 'thpill', id: 'th-open', 'aria-haspopup': 'dialog', onclick: themeDialog }, lantern(), h('span', {}, THEMES[S.theme]), icon('down'));
function themeDialog() {
  setTimeout(paintThumbs, 60); dialog('Choose your world', close => [themePick(S.theme, k => { close(); changeTheme(k, () => { save(); render(); }); }), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))], 'wide');
}
// Small pictures for the theme picker.
function worldThumb(k, cv, done) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, bar = { book: '#0d2a22', coast: '#f1f4f2', alpine: '#06231d', garden: '#1a1230', ink: '#ffffff', paper: '#fbf4e8', dear: '#fdeedd' }[k], card = { book: '#f0e0c4', coast: '#e6f5f2', alpine: '#1a4338', garden: '#2a1f3d', ink: '#ffffff', paper: '#fffaf0', dear: '#fff5e9' }[k], line = { paper: '#3c62ad', ink: '#111111', dear: '#850b22' }[k];
  const rest = () => { c.fillStyle = { coast: '#d3eae9' }[k] || bar; c.fillRect(0, H * .56, W, H * .44); c.fillStyle = card; for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(W * (.05 + i * .31), H * .64, W * .28, H * .3, 6); c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 1.5; c.stroke(); } } done(); };
  if (!WORLDS[k]) { c.fillStyle = bar; c.fillRect(0, 0, W, H); c.fillStyle = '#17181c'; c.font = `700 ${H * .17}px Constantia,Georgia,serif`; c.fillText('Good morning', W * .06, H * .3); c.fillStyle = line; c.fillRect(W * .06, H * .4, W * .42, 3); return rest(); }
  const im = new Image(), w = WORLDS[k]; im.onload = () => { const z = H * .58 / w.h, sw = W / z; c.drawImage(im, w.w - sw, 0, sw, w.h, 0, 0, W, H * .58); rest(); }; im.onerror = rest; im.src = `art/${k}.webp`;
}

/* ---------- top of Today: this week, then three cards ---------- */
function weekStrip() {
  const m = monday(ui.day);
  return h('div', { class: 'wstrip', role: 'group', 'aria-label': 'This week' }, DAYS.map((n, i) => { const k = add(m, i), v = k <= today() ? score(k) || 0 : 0; return h('button', { type: 'button', id: 'rg' + i, class: k === today() ? 'istoday' : null, 'aria-current': k === ui.day ? 'date' : null, 'aria-label': `${longDate(k)}, ${Math.round(v * 100)} percent`, onclick: () => { ui.day = k; render(); } }, h('b', {}, n), h('span', {}, +k.slice(8)), h('i', { style: `--v:${v.toFixed(2)}` })); }));
}
function habitRows(hs, k) {
  const d = peek(k), m = monday(k);
  return h('ul', { class: 'list hrows' }, hs.map(x => { const v = !!d.habits[x.id], n = streak(x, k); return h('li', {}, h('button', { type: 'button', class: 'hrow' + (v ? ' on' : ''), id: 'hb-' + x.id, 'aria-pressed': String(v), onclick: e => toggleHabit(x, k, e) }, h('span', { class: 'hck' }, icon('check')), h('span', { class: 'hname' }, x.name, x.aim && !(v && amtOf(x, k) < x.aim) && h('em', {}, amtText(x, amtOf(x, k)))), n > 1 && h('small', { title: `${n} in a row` }, n + ' days'), h('span', { class: 'hdots', 'aria-hidden': 'true' }, Array.from({ length: 7 }, (_, i) => { const q = add(m, i); return h('i', { class: (peek(q).habits[x.id] ? 'on' : '') + (q === k ? ' now' : '') + (x.days.includes(i) ? '' : ' off') }); })))); }));
}
function toggleTimer() { const t = T(), run = !!t.ends; try { audio ||= new AudioContext(); audio.resume(); } catch (_) { } commit(() => { S.timer = run ? { ...t, ends: null, left: leftMs() } : { ...t, ends: Date.now() + leftMs(), left: null }; }); }
function focusCard() {
  const t = T(), run = !!t.ends, begun = run || t.left != null, cur = S.tasks.find(x => x.id === t.task && !x.done) || tasksOn(today()).find(x => x.top && !x.done); queueMicrotask(tick);
  return card('Focus', { class: 'focusc' }, h('p', { class: 'ftask' }, t.rest ? 'Rest a little' : cur ? cur.text : 'One thing at a time'), h('div', { id: 'ftime', role: 'timer' }),
    h('div', { class: 'row mid' }, h('button', { type: 'button', class: 'main', id: 'fgo', onclick: toggleTimer }, icon(run ? 'pause' : 'play'), run ? 'Pause' : begun ? 'Carry on' : 'Start'), h('button', { type: 'button', class: 'mini', onclick: () => go('focus') }, 'More')));
}

/* ---------- three small thank-yous a day ---------- */
const THANKS = [['morning', 'Morning', 'Thank you for this new day.', 'Something you are looking forward to'], ['midday', 'Midday', 'I’m grateful for what I have.', 'A person, a meal, a song'], ['night', 'Night', 'Thank you for today.', 'The best moment of it']];
function thanksSaved(d, e, str) {
  const o = {}, old = d.prayers || {}, was = Object.keys(old).filter(k => old[k] === true);   // ticks from an earlier version become thank-yous
  for (const [k] of THANKS) if (typeof d.thanks?.[k] === 'string') o[k] = str(d.thanks[k], 300);
  if (was.length && !d.thanks) THANKS.slice(0, Math.min(3, was.length)).forEach(([k]) => o[k] = ''); if (Object.keys(o).length) e.thanks = o;
}
function thanksCard() {
  const k = ui.day, d = peek(k).thanks || {}, hr = new Date().getHours(), now = k === today() ? hr < 11 ? 'morning' : hr < 18 ? 'midday' : 'night' : '', n = THANKS.filter(([q]) => q in d).length;
  const put = (q, v) => { const y = day(k); y.thanks = { ...(y.thanks || {}), [q]: v }; }, drop = q => { const y = day(k); delete y.thanks[q]; if (!Object.keys(y.thanks).length) delete y.thanks; };
  return card('Thank-you moments', { class: 'thanksc', side: h('button', { type: 'button', class: 'mini', onclick: () => hideExtra('thanks') }, 'Hide') },
    h('p', { class: 'hint' }, n === 3 ? 'Three thank-yous today. That is a good day.' : 'Pause for a breath, three times a day. Light a lantern, and write what for if you like.'),
    h('ul', { class: 'thx' }, THANKS.map(([q, name, say, ph]) => h('li', { class: (q in d ? 'lit' : '') + (q === now ? ' now' : '') },
      h('button', { type: 'button', id: 'tk9-' + q, class: 'thl', 'aria-pressed': String(q in d), 'aria-label': `${name}: ${say}`, onclick: e => { const on = q in d; if (!on) sparkle(e, 18); const f = () => on ? drop(q) : put(q, ''); on && d[q] ? undoable('Thank-you removed.', f) : commit(f); pop('tk9-' + q); } }, lantern()),
      h('div', {}, h('b', {}, name), h('p', {}, say), h('input', { id: 'tw-' + q, maxlength: 300, autocomplete: 'off', placeholder: ph, 'aria-label': `I’m grateful for, ${name.toLowerCase()}`, value: d[q] || '', oninput: e => { put(q, e.target.value); hideUndo(); save(); }, onchange: () => render() }))))));
}
/* ---------- sunrise and sunset, worked out on this device, for the sky in the older themes ---------- */
function sunAt(k, p = S.place) {
  if (p.lat == null || p.lng == null) return null; const R = Math.PI / 180, sin = a => Math.sin(a * R), cos = a => Math.cos(a * R), fix = (a, b) => ((a % b) + b) % b, day0 = date(k);
  const j0 = Date.UTC(day0.getFullYear(), day0.getMonth(), day0.getDate()) / 864e5 + 2440587.5 - p.lng / 360;
  const sun = j => { const D = j - 2451545, g = fix(357.529 + .98560028 * D, 360), q = fix(280.459 + .98564736 * D, 360), L = fix(q + 1.915 * sin(g) + .02 * sin(2 * g), 360), e = 23.439 - .00000036 * D, RA = fix(Math.atan2(cos(e) * sin(L), cos(L)) / R / 15, 24); let eq = q / 15 - RA; if (eq > 12) eq -= 24; if (eq < -12) eq += 24; return { d: Math.asin(sin(e) * sin(L)) / R, eq }; };
  const at = (t, side) => { const { d, eq } = sun(j0 + t), x = (-sin(.833) - sin(d) * sin(p.lat)) / (cos(d) * cos(p.lat)); return 12 - eq + side * Math.acos(x) / R / 15; }, tz = -new Date(day0.getFullYear(), day0.getMonth(), day0.getDate(), 12).getTimezoneOffset() / 60, o = [at(.25, -1), at(.75, 1)];
  return o.every(Number.isFinite) ? o.map(v => Math.round((v + tz - p.lng / 15) * 60)) : null;
}
function placeCard() {
  const p = S.place, set = (city, lat, lng) => commit(() => S.place = { city, lat, lng }), t = sunAt(today());
  return card('Your sky', {}, h('p', { class: 'hint' }, t ? `Sunrise ${cl(t[0])}, sunset ${cl(t[1])}.` : 'Choose your city and the sky in your planner follows your real sunrise and sunset.'), field('City', h('select', { id: 'p-city', onchange: e => { const c = CITIES[+e.target.value]; if (c) set(...c); } }, h('option', { value: '' }, p.city || 'Choose a city'), CITIES.map((c, i) => h('option', { value: i, selected: c[0] === p.city }, c[0])))),
    h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', onclick: locate }, 'Use my location')));
}
const cl = m => clock(hhmm(((m % 1440) + 1440) % 1440));
function locate() { if (!navigator.geolocation) return toast('This browser cannot find your location. Choose a city instead.'); navigator.geolocation.getCurrentPosition(g => commit(() => { S.place = { city: 'My location', lat: +g.coords.latitude.toFixed(3), lng: +g.coords.longitude.toFixed(3) }; }), () => toast('Your location was not available. Choose a city instead.'), { timeout: 12000 }); }

/* ---------- water: glasses and bottles, counted in millilitres. d.water is the day's total; d.drinks lists each one, such as 'g250' ---------- */
const CUPS = [['g', 'Glass', 250], ['b', 'Bottle', 500], ['l', 'Big bottle', 1000]];
const litres = ml => `${+(ml / 1000).toFixed(2)} L`;
const CUPART = { g: 'M7 4h10l-1.500 16h-7zM8 11h8', b: 'M10 3h4v3l1.500 2.500V19a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V8.500L10 6zM8.500 13h7', l: 'M9.500 2h5v3.500l3 3V20a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V8.500l3-3zM6.500 12h11M14.500 16h1.500' };
// Earlier versions counted glasses (never more than 40); a glass was 250 ml.
const toMl = v => v <= 40 ? v * 250 : v;
function cupsSaved(o, num) { return { cups: Object.fromEntries(CUPS.map(([k, , ml]) => [k, num(o.cups?.[k], 50, 5000, ml)])) }; }
function drinksSaved(d, e) {
  const l = Array.isArray(d.drinks) ? d.drinks.filter(x => /^[gblo]\d{2,4}$/.test(x) && +x.slice(1) >= 50).slice(0, 80) : [];
  if (Number.isFinite(d.water)) e.water = clamp(Math.round(toMl(Math.max(0, d.water))), 0, 20000); if (l.length) e.drinks = l;
}
function drink(kind, ml, e) {
  if ((peek(ui.day).water || 0) + ml > 20000) return toast('That is more water than a day can hold.');
  if (e) sparkle(e, 8); commit(() => { const d = day(ui.day); d.water = (d.water || 0) + ml; d.drinks = [...(d.drinks || []), kind + ml]; }); pop('dk-' + kind, 1.2); splash();
}
function undrink() { commit(() => { const d = day(ui.day), last = d.drinks?.pop(), left = Math.max(0, (d.water || 0) - (last ? +last.slice(1) : S.cups.g)); d.water = left < 50 ? 0 : left; if (!d.drinks?.length) delete d.drinks; }); }
function drunk(d) {
  const n = {}; let ml = 0; for (const x of d.drinks || []) { n[x[0]] = (n[x[0]] || 0) + 1; ml += +x.slice(1); }
  const old = Math.round(((d.water || 0) - ml) / 250); if (old > 0) n.g = (n.g || 0) + old;
  return [['g', 'glass', 'glasses'], ['b', 'bottle', 'bottles'], ['l', 'big bottle', 'big bottles'], ['o', 'other drink', 'other drinks']].filter(([k]) => n[k]).map(([k, a, b]) => `${n[k]} ${n[k] === 1 ? a : b}`).join(', ');
}
function waterCard() {
  const d = peek(ui.day), v = d.water || 0, aim = S.targets.water;
  return card('Drink water', { class: 'water', side: h('button', { type: 'button', class: 'mini', id: 'cups', onclick: cupDialog }, 'Sizes') },
    h('div', { class: 'wrow' }, h('button', { type: 'button', class: 'potbtn', id: 'pot-btn', 'aria-label': `Drink one glass, ${S.cups.g} ml`, onclick: e => drink('g', S.cups.g, e) }, glassArt()),
      h('div', { class: 'wsum', 'aria-live': 'polite' }, h('div', { class: 'big' }, h('b', {}, litres(v)), h('span', {}, `of ${litres(aim)} today`)), h('small', {}, drunk(d) || 'Nothing yet. Start with a glass.'), v >= aim && h('small', { class: 'wdone' }, 'You reached your aim.'), v > 0 && h('button', { type: 'button', class: 'mini', id: 'wm', onclick: undrink }, 'Undo last'))),
    h('div', { class: 'cupsrow', role: 'group', 'aria-label': 'Add a drink' }, CUPS.map(([k, name]) => h('button', { type: 'button', id: 'dk-' + k, onclick: e => drink(k, S.cups[k], e) }, s('svg', { class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: CUPART[k] })), h('b', {}, name), h('small', {}, S.cups[k] < 1000 ? S.cups[k] + ' ml' : litres(S.cups[k]))))));
}
function cupDialog() {
  let other = ''; const num = (l, id, v, a, b, step, f) => field(l, h('input', { type: 'number', id, min: a, max: b, step, value: v, onchange: e => { const x = parseFloat(e.target.value); if (Number.isFinite(x)) { const y = clamp(x, a, b); e.target.value = y; commit(() => f(y)); } } }));
  dialog('Your glasses and bottles', close => [h('p', { class: 'hint' }, 'Set these to the ones you really use. Drinks you already added keep their size.'),
    h('div', { class: 'grid2' }, CUPS.map(([k, name]) => num(name + ', ml', 'cs-' + k, S.cups[k], 50, 5000, 10, y => S.cups[k] = Math.round(y))), num('Daily aim, litres', 'cs-aim', S.targets.water / 1000, .25, 10, .25, y => S.targets.water = Math.round(y * 1000))),
    h('form', { onsubmit: e => { e.preventDefault(); const x = Math.round(parseFloat(other)); if (!(x >= 50 && x <= 5000)) return $('#cs-o').focus(); close(); drink('o', x); } }, field('Add another amount once, ml', h('div', { class: 'add' }, h('input', { type: 'number', id: 'cs-o', min: 50, max: 5000, placeholder: '330', oninput: e => other = e.target.value }), h('button', { class: 'ib', 'aria-label': 'Add this amount' }, icon('plus'))))),
    h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))]);
}
const hideExtra = k => { commit(() => S.show[k] = false); toast(`${EXTRAS[k]} is hidden. You can bring it back in Settings.`, ['Undo', () => commit(() => S.show[k] = true)]); };
