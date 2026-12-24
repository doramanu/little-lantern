'use strict';
/* What makes each theme its own: colours to choose from, an evening look, a matching companion and a Focus scene. Loaded before app.js; it only defines things. */

const PIXEL = ['quest'], NEWWORLDS = ['cloud', 'academy', 'hollow', 'treat', 'wish', 'hour', 'sunny', ...PIXEL];
const isPixel = (th = S.theme) => PIXEL.includes(th);

/* ---------- colours. The first one of each theme is how it was painted ---------- */
const NEON = [['green', 'Neon green', '#b6f52c'], ['blue', 'Neon blue', '#4cc3ff'], ['red', 'Neon red', '#ff5f5f'], ['purple', 'Neon purple', '#c492ff'], ['pink', 'Neon pink', '#ff7ac8'], ['amber', 'Amber', '#ffc23d'], ['aqua', 'Aqua', '#3df0d0'], ['white', 'Moon white', '#e6edf0']];
const SHADES = {
  paper: [['blue', 'Ink blue', '#3a5fa9'], ['black', 'Black', '#24272e'], ['green', 'Forest', '#2f6b4c'], ['wine', 'Wine', '#8a2340'], ['plum', 'Plum', '#6a3d8f'], ['teal', 'Teal', '#1f6d74'], ['clay', 'Terracotta', '#a84a24'], ['rose', 'Rose', '#b0386a']],
  noel: [['', 'As painted', '#a5172f'], ['pine', 'Pine', '#1f6b4a'], ['gold', 'Old gold', '#8f5b10'], ['berry', 'Berry', '#8a1d5c'], ['frost', 'Frost blue', '#2d5688']],
  sakura: [['', 'As painted', '#ffcade'], ['lan', 'Lantern gold', '#ffcf7a'], ['wist', 'Wisteria', '#cdb4ff'], ['jade', 'Jade', '#9fe3c4'], ['coral', 'Coral', '#ff9f8a']],
  lagoon: [['', 'As painted', '#ffcbb8'], ['pearl', 'Pearl', '#e9e4ff'], ['sea', 'Sea glass', '#8fe8dc'], ['gold', 'Sunken gold', '#ffd884'], ['orchid', 'Orchid', '#f0a8ee']],
  book: [['', 'As painted', '#17473a'], ['chest', 'Chestnut', '#7a3a1c'], ['ink', 'Ink blue', '#23406e'], ['wine', 'Wine', '#7a1f35'], ['plum', 'Plum', '#573070']],
  garden: [['', 'As painted', '#f8c46c'], ['violet', 'Violet', '#cfa8f7'], ['rose', 'Night rose', '#ff9fbd'], ['moss', 'Moss', '#b9d98a'], ['moon', 'Moonlight', '#cfe0ff']],
  coast: [['', 'As painted', '#2c6f75'], ['navy', 'Navy', '#24507f'], ['coral', 'Coral', '#b34a35'], ['sand', 'Warm sand', '#8a5a1c'], ['kelp', 'Kelp', '#3f6b3a']],
  alpine: [['', 'As painted', '#b9d8f8'], ['gold', 'Window gold', '#f3b54f'], ['ember', 'Ember', '#ff9a6b'], ['snow', 'Snow', '#e4eef0'], ['pine', 'Frosted pine', '#a9d3bb'], ['berry', 'Winter berry', '#ff97a8']],
  ink: [['', 'As drawn', '#0d0d0d'], ['red', 'Red ink', '#b3202c'], ['blue', 'Blue ink', '#1f4f9e'], ['green', 'Green ink', '#226141'], ['gold', 'Gold ink', '#7f5a12'], ['violet', 'Violet ink', '#5f3c9c']],
  dear: [['', 'As painted', '#850b22'], ['rose', 'Rose', '#a8386a'], ['plum', 'Plum', '#64306e'], ['cocoa', 'Cocoa', '#6e3b22'], ['sage', 'Sage', '#43603f']],
  cloud: [['', 'As painted', '#3b6cac'], ['lilac', 'Lilac', '#6d55a8'], ['mint', 'Mint', '#22705e'], ['dawn', 'Dawn pink', '#a8416c'], ['gold', 'Sunlight', '#85590f']],
  academy: [['', 'As painted', '#7d5417'], ['navy', 'Navy', '#263a70'], ['wine', 'Burgundy', '#7a1f33'], ['ivy', 'Ivy', '#2f5a35'], ['plum', 'Plum', '#573070']],
  hollow: [['', 'As painted', '#b8480c'], ['violet', 'Witch violet', '#6a3a9c'], ['moss', 'Moss', '#46631f'], ['berry', 'Blackberry', '#861f52'], ['gold', 'Candle gold', '#855708']],
  wish: [['', 'As painted', '#b23a58'], ['straw', 'Strawberry', '#b8242f'], ['leaf', 'Berry leaf', '#4b6b2f'], ['lav', 'Lavender icing', '#7a4a9c'], ['choc', 'Chocolate', '#6b3a26'], ['candle', 'Candle gold', '#8a5a10']],
  hour: [['', 'Blood moon', '#ff6a6c'], ['candle', 'Candle', '#ffb568'], ['bone', 'Bone', '#e8dccb'], ['ash', 'Ghost violet', '#c9a6ff'], ['poison', 'Poison green', '#9fd86a'], ['silver', 'Silver mist', '#c3cbd9']],
  sunny: [['', 'As painted', '#8a5a00'], ['honey', 'Honey', '#9a4f0c'], ['leaf', 'Spring leaf', '#4d6b21'], ['sky', 'Window sky', '#2f6690'], ['blush', 'Bunny blush', '#a8485c'], ['lilac', 'Lilac', '#6f559c']],
  treat: [['', 'As painted', '#c4480c'], ['cocoa', 'Hot cocoa', '#6b3a1e'], ['witch', 'Witch purple', '#62389a'], ['potion', 'Potion green', '#3f6420'], ['candy', 'Candy apple', '#a81c2c'], ['corn', 'Candy corn', '#875a00']]
};
PIXEL.forEach(k => SHADES[k] = NEON);
const PAPERTONES = [['cream', 'Cream', '#faf3e6'], ['white', 'White', '#f4f5f7'], ['grey', 'Soft grey', '#e9ebee'], ['blush', 'Blush', '#fbe9e9'], ['sage', 'Sage', '#e6efe2'], ['sky', 'Sky', '#e3eef8'], ['lilac', 'Lilac', '#eee8f7'], ['kraft', 'Kraft', '#ead9bd']];
// What colours sit behind things: page, cards, then the same two in the evening look.
const FACES = { noel: ['#fff8ec', '#fff8ec', '#3c1732', '#3c1732'], sakura: ['#38205f', '#38205f', '#1f1140', '#1f1140'], lagoon: ['#201d68', '#201d68', '#0f0d3c', '#0f0d3c'], book: ['#143a2f', '#f3e4c9', '#0c2820', '#17352b'], garden: ['#241a38', '#241a38', '#140d24', '#140d24'], coast: ['#e6f3f1', '#e6f3f1', '#17304a', '#17304a'], alpine: ['#172958', '#172958', '#0c1738', '#0c1738'], ink: ['#ffffff', '#ffffff', '#141414', '#141414'], dear: ['#fef3e6', '#fef3e6', '#3c121d', '#3c121d'], cloud: ['#f4f8fe', '#fbfcff', '#1a2746', '#1a2746'], academy: ['#f3e3c9', '#f9ecd6', '#1f2540', '#1f2540'], hollow: ['#4a3270', '#fdf0d8', '#1c1030', '#2c1b42'], wish: ['#fdeef1', '#fff8f4', '#26101a', '#3a1926'], treat: ['#2b2019', '#fdecd0', '#14100d', '#2a1d15'], paper: ['#fffaf0', '#fffaf0', '#1d2028', '#1d2028'], hour: ['#0b0708', '#140d0e', '#050304', '#0d0809'], sunny: ['#fef6e4', '#fffaf0', '#2a1a0c', '#3a2612'] };

// A block for each task of the day, lit when it is done.
function blocks(k) { const l = tasksOn(k).filter(t => !t.cal).slice(0, 12); return l.length > 0 && h('div', { class: 'blocks', 'aria-hidden': 'true' }, l.map(t => h('i', { class: t.done ? 'on' : '' }))); }

/* ---------- evenings and companions ---------- */
const EVES = { noel: ['Late-night colours', 'Plum dusk and gold candlelight.'], sakura: ['Lanterns low', 'A deeper night, with more lanterns.'], lagoon: ['Deep water', 'The sea after dark, with glowing plankton.'], book: ['After closing', 'Dark green cards by one warm lamp.'], garden: ['Deep moonlight', 'A darker garden full of fireflies.'], coast: ['Moonlit shore', 'Navy water and a bright lighthouse.'], alpine: ['By the fire', 'A darker valley with warm windows.'], paper: ['Night paper', 'Dark paper with light ink.'], ink: ['Chalkboard', 'White lines on black.'], dear: ['Candlelit letters', 'Deep wine cards and rose light.'], cloud: ['Starlit clouds', 'Midnight blue, with lit windows.'], academy: ['Candlelit study', 'Navy cards and candle gold.'], hollow: ['Midnight pumpkins', 'Dark plum cards and pumpkin glow.'], quest: ['Campfire dim', 'A softer screen for tired eyes.'], wish: ['Candles lit', 'Berry-dark cards by birthday candlelight.'], hour: ['After midnight', 'Darker still, with one red candle burning.'], sunny: ['Golden hour', 'Honey-brown cards in the last warm light.'], treat: ['Lights-out lane', 'Cocoa-dark cards lit by one jack-o’-lantern.'] };
const MATE = { noel: 'santa', sakura: 'shiba', lagoon: 'jelly', book: 'mouse', garden: 'hedgehog', coast: 'gull', alpine: 'fox', paper: 'crane', ink: 'kitten', dear: 'teddy', cloud: 'cloudy', academy: 'owl', hollow: 'blackcat', quest: 'traveller', treat: 'ghost', wish: 'berry', hour: 'bat', sunny: 'lop' };
const palNow = () => S.palAuto ? MATE[S.theme] || 'bunny' : S.pal;
const wantsDark = () => S.dark === 'on' || S.dark === 'auto' && phaseNow() === 'night';
// What each theme calls the day and its tasks.
const GAMES = { quest: ['Quest log', 'quest', 'complete'] };

const HEX = /^#[0-9a-f]{6}$/i;
function themesSaved(o) {
  const t = o.tint && typeof o.tint === 'object' ? o.tint : {}, ok = (th, v) => typeof v === 'string' && (HEX.test(v) || SHADES[th].some(x => x[0] === v && v));
  return { tint: Object.fromEntries(Object.keys(SHADES).filter(k => ok(k, t[k])).map(k => [k, t[k]])), tone: HEX.test(o.tone) || PAPERTONES.some(p => p[0] === o.tone) ? o.tone : 'cream', letterpic: o.letterpic === 'toast' ? 'toast' : 'teddy', bdayword: ['on', 'off'].includes(o.bdayword) ? o.bdayword : 'auto', palAuto: typeof o.palAuto === 'boolean' ? o.palAuto : !PALS[o.pal] || o.pal === 'bunny' };
}

/* ---------- colour sums ---------- */
const rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
const lum = x => { const [r, g, b] = rgb(x).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const versus = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// Moves a colour toward black or white until it can be read on the given background.
function readable(c, on, min = 4.6) { const to = lum(on) > .3 ? '#000000' : '#ffffff'; let v = c; for (let i = 1; i <= 20 && versus(v, on) < min; i++) v = blend(c, to, i / 20); return v; }
const inkOn = c => versus(c, '#ffffff') >= 4.5 ? '#ffffff' : '#14110f';
const shadeOf = th => { const v = S.tint[th], l = SHADES[th]; return HEX.test(v || '') ? v : (l.find(x => x[0] === v) || l[0])[2]; };
const toneOf = () => HEX.test(S.tone) ? S.tone : PAPERTONES.find(p => p[0] === S.tone)[2];
function hueOf(c) { const [r, g, b] = rgb(c), m = Math.max(r, g, b), d = m - Math.min(r, g, b); return d < 26 ? -1 : ((m === r ? (g - b) / d + 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360; }
function lanOf(th = S.theme) { if (th !== 'paper') return LAN[th]; const q = hueOf(shadeOf('paper')); return q < 0 ? 'mono' : q < 20 || q > 344 ? 'red' : q < 75 ? 'olive' : q < 165 ? 'green' : q < 200 ? 'teal' : q < 255 ? 'blue' : q < 300 ? 'purple' : 'pink'; }

/* ---------- recolouring the pixel pictures: neon green becomes the chosen shade, whites and greys stay ---------- */
function neonMatrix(to) {
  const g = [182 / 255, 245 / 255, 44 / 255], t = rgb(to).map(v => v / 255), n = [g[2] - g[1], g[0] - g[2], g[1] - g[0]];   // n is at right angles to white and to the green
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - b[0] * (a[1] * c[2] - a[2] * c[1]) + c[0] * (a[1] * b[2] - a[2] * b[1]), one = [1, 1, 1], D = det(one, g, n);
  return [0, 1, 2].map(r => [0, 1, 2].map(k => { const e = [0, 0, 0]; e[k] = 1; return (det(e, g, n) + t[r] * det(one, e, n)) / D; }).map(v => v.toFixed(4)).join(' ') + ' 0 0').join(' ') + ' 0 0 0 1 0';
}
function neonFilters() {
  let box = $('#neon'); if (!box) { box = s('svg', { id: 'neon', width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }); document.body.append(box); }
  box.replaceChildren(...PIXEL.map(k => s('filter', { id: 'neon-' + k, 'color-interpolation-filters': 'sRGB', x: 0, y: 0, width: 1, height: 1 }, s('feColorMatrix', { type: 'matrix', values: neonMatrix(shadeOf(k)) }))));
}
const neonOf = k => isPixel(k) && shadeOf(k) !== NEON[0][2] ? `url(#neon-${k})` : 'none';
const VARS = ['--px', '--neon', '--gold', '--on-gold', '--acc2', '--on-acc2', '--bg', '--card', '--solid'];
// Puts the chosen colours on the page. Returns what the moving background needs.
function dressUp() {
  const el = document.documentElement, th = S.theme, eve = wantsDark(), st = el.style, own = S.tint[th] && shadeOf(th) !== SHADES[th][0][2]; VARS.forEach(v => st.removeProperty(v)); neonFilters();
  el.toggleAttribute('data-pic', th in WORLDS); el.toggleAttribute('data-pixel', isPixel()); el.toggleAttribute('data-new', NEWWORLDS.includes(th) || isMine(th)); el.toggleAttribute('data-mine', isMine(th)); el.toggleAttribute('data-eve', eve); el.toggleAttribute('data-dark', eve && th === 'noel'); el.toggleAttribute('data-acc', !!own && !isPixel()); el.dataset.pal = palNow();
  let px = '', far = null;
  if (isPixel()) { px = readable(shadeOf(th), '#0a100e', 7); st.setProperty('--px', px); st.setProperty('--neon', neonOf(th) === 'none' ? 'brightness(1)' : neonOf(th)); far = [blend('#060a09', px, .03), blend('#060a09', px, .07), rgb(px).join()]; }
  else {
    let [page, face] = FACES[th].slice(eve ? 2 : 0);
    if (th === 'paper') { const t = toneOf(); page = eve ? blend('#14161c', t, .02) : t; face = eve ? blend('#1d2028', t, .03) : lum(t) > .3 ? blend(t, '#ffffff', .62) : blend(t, '#ffffff', .06); st.setProperty('--bg', page); st.setProperty('--card', face); st.setProperty('--solid', face); far = [blend(page, '#ffffff', eve ? 0 : .25), page, '120,150,210']; el.toggleAttribute('data-darktone', !eve && lum(t) <= .3); } else el.removeAttribute('data-darktone');
    if (own || th === 'paper') { const a = readable(shadeOf(th), page), b = readable(shadeOf(th), face); st.setProperty('--gold', a); st.setProperty('--on-gold', inkOn(a)); st.setProperty('--acc2', b); st.setProperty('--on-acc2', inkOn(b)); }
  }
  if (isMine(th)) return ownLook(eve);
  return { eve, far, px: px && rgb(px).join(), key: [th, eve, px, far].join('|') };
}

/* ---------- Wishlight ---------- */
// Your own birthday decides the month if you have saved it. Otherwise it is the month Wishlight belongs to.
function birthdayMonth(k) {
  if (S.theme !== 'wish' || k !== today() || S.bdayword === 'off') return false; if (S.bdayword === 'on') return true;
  const m = +k.slice(5, 7), me = S.sdays.find(x => dayTitle(x) === 'My birthday'); return me ? +me.md.slice(0, 2) === m : (S.mt.on ? S.mt.map[m - 1] : MONTHWORLDS[m - 1]) === 'wish';
}
// A wish goes into a jar of its own, so it can be found again next year.
function writeWish() {
  const kept = jarNotes('wishes'); let t = '';
  dialog('Make a wish', close => h('form', { onsubmit: e => { e.preventDefault(); const v = t.trim(); if (!v) return $('#wish-t').focus(); close(); commit(() => { if (!S.jars.some(j => j.id === 'wishes') && S.jars.length < 8) S.jars.push({ id: 'wishes', name: 'Wishes', ask: 'What do you wish for?', tint: 3 }); const d = day(today()); (d.jar ||= []).push({ id: uid(), j: 'wishes', t: v.slice(0, 600), n: 'Wishes', st: 0 }); }); celebrate(); toast('Your wish is folded into a star, in the Wishes jar.'); } },
    h('label', { class: 'field' }, h('span', {}, 'Close your eyes, then write it down.'), h('textarea', { id: 'wish-t', rows: 4, maxlength: 600, placeholder: 'I wish…', oninput: e => t = e.target.value })),
    kept.length > 0 && h('details', { class: 'wishes9' }, h('summary', {}, `Read my wishes (${kept.length})`), h('ul', { class: 'jarall' }, kept.map(n => h('li', {}, h('small', {}, fmt(n.day, { month: 'long', day: 'numeric', year: 'numeric' })), h('p', {}, n.t))))),
    h('div', { class: 'row end' }, h('button', { class: 'main', id: 'wish-ok' }, 'Fold it into a star')))); $('#wish-t').focus();
}

/* ---------- choosing colours ---------- */
function setShade(th, v) { if (v) S.tint[th] = v; else delete S.tint[th]; save(); applyTheme(); render(); }
function swatches(id, list, cur, pick, label) {
  const own = HEX.test(cur || ''), first = list[0][0];
  return h('div', { class: 'swrow', role: 'group', 'aria-label': label }, list.map(([k, n, c]) => { const on = !own && (cur || first) === k; return h('button', { type: 'button', id: `${id}-${k || 'own0'}`, class: 'sw9', 'aria-pressed': String(on), onclick: () => pick(k) }, h('i', { style: `background:${c}` }), h('span', {}, n)); }),
    h('label', { class: 'sw9 swown' + (own ? ' on' : '') }, h('input', { type: 'color', id: id + '-pick', value: own ? cur : list[0][2], 'aria-label': label + ', your own', onchange: e => pick(e.target.value) }), h('span', {}, 'Your own')));
}
function shadeBox(id = 'sh') {
  if (isMine()) { const t = mineOf(); return h('div', { class: 'shadebox' }, h('h3', { class: 'sh3' }, 'Your own theme'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', id: id + '-mk', onclick: e => { e.stopPropagation(); e.target.closest('dialog')?.close(); makerDialog(t); } }, icon('dye'), 'Change photo and colours'))); }
  const th = S.theme, again = v => { setShade(th, v === SHADES[th][0][0] ? '' : v); };
  return h('div', { class: 'shadebox' }, h('h3', { class: 'sh3' }, isPixel() ? 'Neon colour' : th === 'paper' ? 'Ink colour' : 'Accent colour'), swatches(id, SHADES[th], S.tint[th], again, isPixel() ? 'Neon colour' : 'Accent colour'),
    th === 'paper' && [h('h3', { class: 'sh3' }, 'Paper colour'), swatches(id + 't', PAPERTONES, S.tone, v => { S.tone = v; save(); applyTheme(); render(); }, 'Paper colour')],
    th === 'dear' && [h('h3', { class: 'sh3' }, 'Picture'), choice(id + 'p', [['teddy', 'Teddy breakfast'], ['toast', 'Jam toast']], S.letterpic, v => { S.letterpic = v; save(); render(); }, 'Picture')],
    th === 'wish' && [h('h3', { class: 'sh3' }, '“Happy birthday month!”'), choice(id + 'b', [['auto', 'In its month'], ['on', 'Always'], ['off', 'Never']], S.bdayword, v => { S.bdayword = v; save(); render(); }, 'Happy birthday month')]);
}
function eveBox(id = 'dk') {
  const [n, t] = EVES[S.theme]; return h('div', { class: 'shadebox' }, h('h3', { class: 'sh3' }, `Evening look: ${n}`), h('p', { class: 'hint' }, `${t} Every theme has its own.`), choice(id, [['off', 'Off'], ['auto', 'After sunset'], ['on', 'On']], S.dark, v => { S.dark = v; save(); applyTheme(); render(); }, 'Evening look'));
}
const coloursCard = () => card(`Colours of ${THEMES[S.theme]}`, { class: 'span coloursc' }, shadeBox(), eveBox());

/* ---------- Focus: the dial sits exactly on the painted one. Numbers are picture pixels: width, dial centre, radius, and the painted frame around it ---------- */
const FOCUSPICS = { cloud: [1409, 582, 405, 224, 240], academy: [1410, 585, 389, 198, 262], coast: [1398, 669, 420, 200, 240], hollow: [1414, 582, 372, 209, 226], book: [1388, 672, 395, 182, 212], dear: [1370, 543, 421, 222, 250], quest: [1384, 638, 364, 178, 268], treat: [1416, 580, 378, 208, 222], lagoon: [1432, 670, 427, 194, 232], wish: [1368, 541, 402, 268, 306], ink: [1422, 601, 440, 212, 246], alpine: [1293, 619, 403, 198, 236], hour: [1438, 631, 403, 168, 196], sunny: [1368, 501, 362, 236, 292], noel: [1409, 684, 425, 148, 188] };
const BACKDROP = ['garden'];
// A sleeper in the picture breathes: the same picture again, only around the sleeper, rising and falling a little.
const breathing = (src, w, h9, x, y, rx, ry, id, how = 'cbreath') => [s('defs', {}, s('radialGradient', { id: id + 'g' }, s('stop', { offset: .62, 'stop-color': '#fff' }), s('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 })), s('mask', { id, maskUnits: 'userSpaceOnUse', x: x - rx, y: y - ry, width: rx * 2, height: ry * 2 }, s('ellipse', { cx: x, cy: y, rx, ry, fill: `url(#${id}g)` }))), s('g', { mask: `url(#${id})` }, s('image', { href: src, width: w, height: h9, class: how, style: `transform-origin:${x}px ${y + ry * .8}px` }))];
// Moving parts over a painted Focus picture, in the same picture pixels.
const FOCUSLIVE = { noel: () => {
  const r = rnd(29), c = (x, y, q, cls, d, more = '') => s('circle', { cx: x, cy: y, r: q, class: cls, style: `--d:${(-d).toFixed(1)}s${more}` });
  return [warmGlow(), breathing('art/f-noel.webp', 1409, 941, 1278, 800, 150, 122, 'fn', 'csway')].concat([[142, 652, 48], [214, 652, 42], [149, 606, 26], [1189, 582, 38], [1064, 656, 34], [1183, 850, 86]].map(([x, y, q], i) => c(x, y, q, 'wlamp', i * .9)), [[181, 43], [284, 53], [364, 41], [427, 14], [982, 21], [1070, 50], [1150, 54], [1218, 43]].map(([x, y], i) => c(x, y, 26, 'wlamp cblink', i * .6)),
    [[196, 526], [1212, 508], [1264, 516]].flatMap(([x, y]) => Array.from({ length: 5 }, (_, i) => c(x, y, 8, 'wsmoke', i * 1.5))), Array.from({ length: 80 }, () => c(r() * 1409, -10, 1.8 + r() * 3.4, 'fsnow', r() * 22, `;--w:${(12 + r() * 12).toFixed(1)}s;--x:${Math.round(r() * 70 - 25)}px`)));
}, hour: () => {
  const c = (x, y, q, cls, d) => s('circle', { cx: x, cy: y, r: q, class: cls, style: `--d:${(-d).toFixed(1)}s` });
  return [softLight(941)].concat([[1051, 205, 120], [1031, 342, 64], [1013, 407, 34], [1005, 440, 24], [1420, 330, 110], [1190, 360, 60]].map(([x, y, q], i) => c(x, y, q, 'wlamp', i * .9))).concat(s('path', { d: 'M20 40L120 60L330 470L150 420Z', class: 'cray cool', style: '--d:-2s' }), c(1243, 586, 70, 'wlamp cwarm', 1.3), s('ellipse', { cx: 1243, cy: 588, rx: 6, ry: 16, class: 'wflame', style: '--d:-.4s' }), [0, 1, 2].map(i => s('g', { class: 'cmist', style: `--d:${-i * 14}s;--w:${46 + i * 9}s` }, s('ellipse', { cx: 300 + i * 330, cy: 690 + i * 40, rx: 380, ry: 80 }))));
}, sunny: () => [softLight(941)].concat([[0, 'M1368 -10L1180 -10L330 941L720 941Z'], [1, 'M1368 180L1368 40L760 941L980 941Z'], [2, 'M1100 -10L980 -10L60 700L200 860Z']].map(([i, d]) => s('path', { d, class: 'cray', style: `--d:${-i * 2.6}s` }))).concat(
  s('circle', { cx: 501, cy: 362, r: 330, class: 'wlamp cwarm', style: '--d:-1s' }), [[880, 134, 26], [822, 176, 18], [300, 210, 14], [180, 400, 16], [260, 560, 13], [740, 150, 15], [790, 330, 12]].map(([x, y, q], i) => s('path', { d: STAR4(x, y, q), class: 'tw2 csun', style: `--d:${-i * .7}s` })), breathing('art/f-sunny.webp', 1368, 941, 1135, 600, 150, 92, 'bf')), alpine: () => {
  const r = rnd(47), c = (x, y, q, cls, d, more = '') => s('circle', { cx: x, cy: y, r: q, class: cls, style: `--d:${(-d).toFixed(1)}s${more}` });
  return [[1068, 617, 54], [1150, 617, 50], [1095, 515, 44], [197, 653, 30], [264, 652, 34]].map(([x, y, q], i) => c(x, y, q, 'wlamp', i * .9)).concat(
    [[1170, 385, 8], [271, 560, 4]].flatMap(([x, y, q]) => Array.from({ length: 5 }, (_, i) => c(x, y, q, 'wsmoke', i * 1.5))),
    Array.from({ length: 85 }, () => c(r() * 1293, -10, 1.3 + r() * 3.1, 'fsnow', r() * 22, `;--w:${(12 + r() * 12).toFixed(1)}s;--x:${Math.round(r() * 70 - 25)}px`)));
} };
const focusLive = (th, w) => FOCUSLIVE[th] && s('svg', { class: 'flive', viewBox: `0 0 ${w} 941`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, FOCUSLIVE[th]());
function focusStage(title, dial, row) {
  const th = S.theme, g = FOCUSPICS[th]; if (title.textContent.length > 12) title.classList.add('longt'); if (isMine(th)) { const t = mineOf(); return h('div', { class: 'fstage fback own9' }, ownPhoto(t, 'fpic'), h('div', { class: 'fveil' }), critterLayer(941, true), title, dial, row); } if (!g && !BACKDROP.includes(th)) return [critterLayer(941, true), title, dial, row];
  if (!g) return h('div', { class: 'fstage fback' }, h('img', { class: 'fpic', src: `art/${th}.webp`, alt: '', draggable: 'false' }), h('div', { class: 'fveil' }), critterLayer(941, true), title, dial, row);
  const [w, x, y, r, o] = g; return h('div', { class: 'fstage fon', style: `--w:${w};--x:${x};--y:${y};--r:${r};--o:${o}` }, h('div', { class: 'fin' }, h('img', { class: 'fpic', src: `art/f-${th}.webp`, alt: '', draggable: 'false' }), focusLive(th, w), critterLayer(941, true), h('div', { class: 'fveil' }), title, dial, row));
}
