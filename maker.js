'use strict';
/* Themes made from your own photo: colours picked out of the picture, with your own movement and creatures. Loaded before app.js; it only defines things. */

const isMine = (th = S.theme) => typeof th === 'string' && th.startsWith('my-');
const mineOf = (th = S.theme) => S.mine.find(t => 'my-' + t.id === th);
const MINEMAX = 12, OWNW = 1400, OWNH = 490;
// What drifts by: its name, the motion it borrows, and how much of it.
const MOVES9 = { lan: ['Lanterns only', 'paper', 0], petal: ['Petals', 'dear', 18], snow: ['Snow', 'alpine', 90], rain: ['Rain', 'book', 70], fly: ['Fireflies', 'garden', 28], leaf: ['Leaves', 'hollow', 18], star: ['Sparkles', 'sunny', 30] };
const FLY9 = { '': 'Nobody', crane: 'Paper crane', butterfly: 'Yellow butterflies', pinkfly: 'Pink butterflies', moth: 'Glowing moths', bluebird: 'Bluebirds', robin: 'Robins', gull: 'Seagulls', owl: 'Post owl', snowowl: 'Snowy owl', letter: 'Flying letter', flybook: 'Flying book', balloon: 'Balloon', fish: 'Little fish', bat: 'Bats' };
const LANS9 = ['blue', 'teal', 'green', 'olive', 'red', 'pink', 'purple', 'mono', 'dear', 'academy', 'pumpkin', 'wish', 'sunny'];
const BACK9 = [['', 'Plain'], ['soft', 'Soft photo'], ['clear', 'Clear photo']];

function mineSaved(o) {
  const c = (v, d) => HEX.test(v) ? v.toLowerCase() : d, pc = v => clamp(Number.isFinite(+v) ? Math.round(+v) : 50, 0, 100), seen = new Set();
  return { mine: (Array.isArray(o.mine) ? o.mine : []).filter(t => t && typeof t === 'object' && /^[\w-]{1,40}$/.test(t.id) && !seen.has(t.id) && seen.add(t.id)).slice(0, MINEMAX).map(t => ({
    id: t.id, n: (typeof t.n === 'string' && t.n.trim() || 'My theme').slice(0, 30), p: /^[\w-]{1,60}$/.test(t.p) ? t.p : '', x: pc(t.x), y: pc(t.y), d: t.d === 'dark' ? 'dark' : 'light',
    bg: c(t.bg, '#faf3e6'), card: c(t.card, '#fffaf0'), side: c(t.side, '#f1e6d2'), acc: c(t.acc, '#3a5fa9'), bk: ['soft', 'clear'].includes(t.bk) ? t.bk : '', mv: Object.hasOwn(MOVES9, t.mv) ? t.mv : 'lan', fl: Object.hasOwn(FLY9, t.fl) ? t.fl : '', pal: Object.hasOwn(PALS, t.pal) ? t.pal : 'bunny', lan: LANS9.includes(t.lan) ? t.lan : 'blue' })) };
}
// A theme name that can be used with this saved planner.
const themeIn = (th, o) => typeof th === 'string' && (isMine(th) ? mineSaved(o).mine.some(t => 'my-' + t.id === th) : Object.hasOwn(THEMES, th));

/* ---------- from four colours to a whole theme, always readable ---------- */
const toward = (c, to, done) => { let v = c; for (let i = 1; i <= 24 && !done(v); i++) v = blend(c, to, i / 24); return v; };
const against = (c, to, min, ...on) => toward(c, to, v => on.every(b => versus(v, b) >= min));
function derive9(t, eve = false) {
  const deep = eve || t.d === 'dark', W = '#ffffff', K = '#000000', far = deep ? W : K, veil = t.bk === 'clear' ? .74 : t.bk === 'soft' ? .86 : 1, fit = c => deep ? toward(c, K, v => lum(v) <= .055) : toward(c, W, v => lum(v) >= .66);
  let bg = fit(t.bg), card = fit(t.card), side = t.side;
  if (eve) { const k = t.d === 'dark' ? .5 : 0; bg = k ? blend(bg, K, k) : blend('#0e0d12', t.acc, .1); card = k ? blend(card, K, k * .7) : blend('#1c1b22', t.acc, .13); side = k ? blend(side, K, k) : blend('#09080c', t.acc, .1); }
  const worst = blend(bg, far, 1 - veil), ink = against(blend(deep ? '#fbf7f2' : '#1c1613', t.acc, .1), far, 9, worst, bg, card), soft = against(blend(ink, bg, .34), far, 4.8, worst, bg, card, blend(card, t.acc, .12)), gold = against(t.acc, far, 4.6, worst, bg, card), nd = lum(side) < .18, nfar = nd ? W : K;
  const nink = against(blend(nd ? '#fbf7f2' : '#1c1613', t.acc, .08), nfar, 8, side), nsoft = against(blend(nink, side, .3), nfar, 4.8, side), on = toward(t.acc, nfar, v => versus(v, side) >= 1.7 && versus(v, inkOn(v)) >= 4.5), pale = a => blend(W, t.acc, a), w3 = pale(.36), dk = blend('#1c1613', t.acc, .14), w0 = against(blend(t.acc, K, .1), K, 4.8, '#fff6e6'), a = (c, q) => `rgba(${rgb(c).join()},${q})`;
  return { deep, bg, card, side, ink, soft, gold, on: inkOn(gold), nink, nsoft, navon: on, veil, far: [blend(bg, W, deep ? .02 : .3), bg, rgb(t.acc).join()],
    css: { 'color-scheme': deep ? 'dark' : 'light', '--bg': bg, '--ink': ink, '--soft': soft, '--card': card, '--well': a(deep ? blend(t.acc, W, .4) : t.acc, deep ? .13 : .1), '--line': a(deep ? blend(t.acc, W, .45) : blend(t.acc, K, .1), .3), '--edge': blend(card, deep ? blend(t.acc, W, .3) : t.acc, .42), '--gold': gold, '--on-gold': inkOn(gold), '--glow': pale(.55), '--bloom': pale(.7), '--bloom2': pale(.2), '--lit': gold, '--stem': '#7f9650', '--leaf2': '#a9ba68', '--moon1': pale(.04), '--moon2': pale(.2), '--moon3': pale(.48), '--crater': a(t.acc, .16), '--crater2': 'rgba(255,255,255,.6)', '--moonink': against(dk, K, 7, pale(.2), pale(.48)), '--halo': a(t.acc, .16), '--brew1': pale(.45), '--brew2': t.acc, '--dark': blend(card, t.acc, .2), '--solid': card, '--side': a(bg, .97), '--brand': nink, '--lglow': pale(.5), '--save': gold,
      '--nav': `linear-gradient(${blend(side, W, nd ? .05 : .22)},${side})`, '--navon': on, '--navont': inkOn(on), '--w0': a(w0, .95), '--w9': a(blend(t.acc, K, .82), .98), '--w1': pale(.03), '--w2': pale(.17), '--w3': w3, '--wt': against(dk, K, 7, w3), '--wh': blend(t.acc, K, .4), '--pg': blend('#fdfaf3', t.acc, .05), '--pt': dk, '--ps': against(blend(dk, W, .3), K, 5, blend('#fdfaf3', t.acc, .1)), '--fh': ink, '--fs': bg },
    nav: { '--ink': nink, '--soft': nsoft, '--line': a(nink, .22), '--well': a(nink, .09), '--card': a(nink, .06), color: nink } };
}
const cssOf = o => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(';');

/* ---------- making the planner know your themes ---------- */
let mineKey = '';
function keepMine() {
  const key = JSON.stringify(S.mine); if (isMine() && !mineOf()) S.theme = 'paper'; S.mt.map = S.mt.map.map((k, i) => isMine(k) && !mineOf(k) ? MONTHWORLDS[i] : k); if (key === mineKey) return; mineKey = key;
  for (const k of Object.keys(THEMES)) if (isMine(k)) [THEMES, BARS, FACES, SHADES, EVES, MATE, LAN, WORLDS, FLYERS, DRIFT].forEach(o => delete o[k]);
  let css = ''; for (const t of S.mine) {
    const k = 'my-' + t.id, a = derive9(t), b = derive9(t, true), warm = rgb(t.acc).join(), pale = blend('#ffffff', t.acc, .35);
    THEMES[k] = t.n; BARS[k] = a.side; FACES[k] = [a.bg, a.card, b.bg, b.card]; SHADES[k] = [['', 'From your photo', t.acc]]; EVES[k] = ['After dark', 'Your photo dimmed, with darker cards.']; MATE[k] = t.pal; LAN[k] = t.lan; WORLDS[k] = { w: OWNW, h: OWNH };
    FLYERS[k] = flyers9(t.fl); DRIFT[k] = { lan: 0, petal: [18, 'petal', [t.acc, pale]], leaf: [18, 'petal', ['#e8762a', '#f0a53a', '#c4471a']], snow: [30, 'dot', ['#fff']], rain: [20, 'dot', ['#d9ebff']], fly: [24, 'up', ['#ffe48f']], star: [26, 'up', ['#fff3b8', pale]] }[t.mv]; if (!DRIFT[k]) delete DRIFT[k];
    for (const [q, d] of [['', a], ['[data-eve]', b]]) css += `html[data-theme="${k}"]${q}{${cssOf(d.css)}}html[data-theme="${k}"]${q} #nav{${cssOf(d.nav)}}`; css += `html[data-theme="${k}"] .wpet{fill:rgba(${warm},.9)}html[data-theme="${k}"] .wpet.two{fill:${pale}}`;
  }
  let st = $('#mine9'); if (!st) { st = h('style', { id: 'mine9' }); document.head.append(st); } st.textContent = css;
}
const flyers9 = who => !who ? [] : ['crane', 'letter', 'flybook', 'owl', 'snowowl'].includes(who) ? [[who, .22, .95, 36, 9]] : who === 'fish' ? [[who, .3, .9, 36, 9]] : [[who, .2, .9, 30, 8], [who, .36, .65, 37, 22, 1]];

// Your photo, ready to be painted behind the pages. Asks for it once and paints again when it is here.
const ownImgs = new Map();
function ownImg(id) {
  const had = ownImgs.get(id); if (had) return had.ok ? had.im : null; if (!id) return null; const e = { ok: false, im: new Image() }; ownImgs.set(id, e);
  getPic(id).then(v => { if (!v) { setTimeout(() => ownImgs.delete(id), 6000); return; } e.im.onload = () => { e.ok = true; if (mineOf()?.p === id) applyTheme(); }; e.im.src = v; }, () => ownImgs.delete(id)); return null;
}
// What the moving background needs for a theme of yours.
function ownLook(eve) {
  const t = mineOf(), d = derive9(t, eve), [, as, n] = MOVES9[t.mv], ac = rgb(t.acc).join(), pale = rgb(blend('#ffffff', t.acc, .4)).join(), cols = t.mv === 'leaf' ? ['224,104,30', '240,165,58'] : t.mv === 'fly' ? ['255,214,120', ac] : [ac, pale], pic = t.bk && !ui.locked ? ownImg(t.p) : null;
  return { eve: eve || d.deep, far: d.far, as, tint: d.deep ? '' : rgb(blend(t.acc, '#ffffff', .35)).join(), look: { n, cols, burst: [ac, pale, '255,214,120'] }, pic, bk: t.bk, veil: [d.bg, d.veil], x: t.x, y: t.y, key: ['own', JSON.stringify(t), eve, !!pic].join('|') };
}

/* ---------- the photo on Today and Focus ---------- */
function ownPhoto(t, cls, src) { const im = src ? h('img', { src, alt: '', draggable: 'false', class: cls }) : t.p ? picImg({ id: t.p, note: ' ' }, cls) : h('i', { class: cls }); im.style.objectPosition = `${t.x}% ${t.y}%`; if (im.alt) im.alt = ''; return im; }
function ownLive(t) {
  const r = rnd(37), D = n => `--d:${(-n).toFixed(1)}s`, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), W = OWNW, w = (a, b) => `;--w:${(a + r() * b).toFixed(1)}s`;
  const p = (d, cls, st) => s('path', { d, class: cls, style: st }), c = (x, y, q, cls, st) => s('circle', { cx: x, cy: y, r: q, class: cls, style: st });
  return { lan: () => many(10, () => c(500 + r() * 860, 40 + r() * 300, 1.2 + r() * 1.6, 'tw2', D(r() * 6))),
    petal: () => many(20, i => { const x = r() * W, z = .7 + r() * .7; return p(`M${x} -14q${7 * z} -${9 * z} ${14 * z} 0q-${2 * z} ${11 * z} -${7 * z} ${13 * z}q-${6 * z} -${4 * z} -${7 * z} -${13 * z}Z`, 'wsnow wpet' + (i % 3 ? '' : ' two'), D(r() * 20) + w(12, 9)); }),
    snow: () => many(80, () => c(r() * W, -8, 1.3 + r() * 2.9, 'wsnow', D(r() * 16) + w(9, 9))),
    rain: () => many(70, () => { const x = r() * W; return p(`M${x} -40l-3 ${14 + r() * 26}`, 'wrain', D(r() * 3) + `;--w:${(.55 + r() * .5).toFixed(2)}s;opacity:${(.2 + r() * .4).toFixed(2)}`); }),
    fly: () => many(28, () => c(120 + r() * 1200, 90 + r() * 360, 2.4, 'wfly', D(r() * 9) + `;--x:${(r() * 90 - 45).toFixed(0)}px;--y:${(-20 - r() * 60).toFixed(0)}px` + w(6, 6))),
    leaf: () => many(20, i => { const x = r() * W, z = .8 + r() * .7; return p(`M${x} -16l${4 * z} ${7 * z}l${8 * z} ${-1 * z}l${-4 * z} ${6 * z}l${4 * z} ${6 * z}l${-8 * z} 0l${-4 * z} ${7 * z}l${-4 * z} ${-7 * z}l${-8 * z} 0l${4 * z} ${-6 * z}l${-4 * z} ${-6 * z}l${8 * z} ${1 * z}Z`, 'wsnow wleaf l' + i % 3, D(r() * 20) + w(11, 9)); }),
    star: () => many(24, () => p(STAR4(300 + r() * 1060, 20 + r() * 400, 4 + r() * 7), 'tw2 csun', D(r() * 6))) }[t.mv]();
}
const ownScene = (t, src) => h('div', { class: 'bscene own9', 'aria-hidden': 'true', style: `background:linear-gradient(120deg,${t.side},${blend(t.acc, t.bg, .5)})` }, ownPhoto(t, 'wpic', src), s('svg', { class: 'wlive', viewBox: `0 0 ${OWNW} ${OWNH}`, preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true' }, ownLive(t)));
function ownThumb(k, cv, done) {
  const t = mineOf(k), c = cv.getContext('2d'), W = cv.width, H = cv.height, d = derive9(t), im = new Image();
  const rest = () => { c.fillStyle = d.bg; c.fillRect(0, H * .56, W, H * .44); for (let i = 0; i < 3; i++) { c.fillStyle = d.card; c.beginPath(); c.roundRect(W * (.05 + i * .31), H * .64, W * .28, H * .3, 6); c.fill(); c.strokeStyle = d.css['--gold']; c.lineWidth = 1.5; c.stroke(); } done(); };
  c.fillStyle = d.side; c.fillRect(0, 0, W, H); im.onerror = rest; im.onload = () => { cover9(c, im, 0, 0, W, H * .58, t.x, t.y); rest(); }; getPic(t.p).then(v => v ? im.src = v : rest(), rest);
}
function cover9(c, im, x, y, w, h9, px = 50, py = 50) { const z = Math.max(w / im.width, h9 / im.height), sw = w / z, sh = h9 / z; c.drawImage(im, (im.width - sw) * px / 100, (im.height - sh) * py / 100, sw, sh, x, y, w, h9); }

/* ---------- reading the colours of a photo ---------- */
const satOf = c => { const q = rgb(c), m = Math.max(...q); return m ? (m - Math.min(...q)) / m : 0; }, apart = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
function coloursIn(im) {
  const f = Math.min(1, 96 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * f)), h9 = Math.max(1, Math.round(im.height * f)), cv = h('canvas', { width: w, height: h9 }), c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0, w, h9);
  const px = c.getImageData(0, 0, w, h9).data, box = new Map(), n = w * h9; let light = 0;
  for (let i = 0; i < px.length; i += 4) { const k = px[i] >> 5 << 10 | px[i + 1] >> 5 << 5 | px[i + 2] >> 5, b = box.get(k) || box.set(k, [0, 0, 0, 0]).get(k); b[0] += px[i]; b[1] += px[i + 1]; b[2] += px[i + 2]; b[3]++; light += (.2126 * px[i] + .7152 * px[i + 1] + .0722 * px[i + 2]) / 255; }
  const l = []; for (const b of [...box.values()].sort((a, b) => b[3] - a[3])) { const v = { c: hex([0, 1, 2].map(i => b[i] / b[3])), q: b[3] / n }, near = l.find(x => apart(x.c, v.c) < 46); if (near) near.q += v.q; else if (l.length < 24) l.push(v); }
  return { l, light: light / n };
}
// Ready mixes made from the photo. The first one is the suggestion.
function mixesOf({ l, light }) {
  const vivid = []; for (const x of [...l].map(v => ({ ...v, s: satOf(v.c) * (.25 + Math.sqrt(v.q)) * (lum(v.c) > .02 && lum(v.c) < .8 ? 1 : .35) })).sort((a, b) => b.s - a.s)) if (vivid.length < 4 && satOf(x.c) > .16 && vivid.every(v => apart(v, x.c) > 70)) vivid.push(x.c);
  const big = [...l].sort((a, b) => b.q - a.q); if (!vivid.length) vivid.push(blend(big[0].c, '#3a4657', .5)); while (vivid.length < 3) { const [r, g, b] = rgb(vivid[0]); vivid.push(vivid.length === 1 ? hex([b, r, g]) : hex([g, b, r])); }
  const pale = (big.filter(x => lum(x.c) > .3)[0] || big[0]).c, dim = (big.filter(x => lum(x.c) < .12)[0] || big[0]).c, W = '#ffffff', K = '#000000';
  const lite = (acc, bold) => { const bg = toward(blend(pale, W, .45), W, v => lum(v) >= .8); return { d: 'light', bg, card: blend(bg, W, .62), side: bold ? toward(blend(acc, K, .2), K, v => lum(v) <= .09) : blend(bg, acc, .16), acc }; };
  const dark = acc => { const bg = toward(blend(dim, K, .25), K, v => lum(v) <= .018); return { d: 'dark', bg, card: blend(bg, blend(acc, W, .35), .12), side: blend(bg, K, .35), acc: lum(acc) < .16 ? toward(acc, W, v => lum(v) >= .3) : acc }; };
  const a = [lite(vivid[0]), lite(vivid[1]), lite(vivid[2]), lite(vivid[0], true)], b = [dark(vivid[0]), dark(vivid[1])]; return light < .3 ? [...b, ...a] : [...a, ...b];
}
const lanFor = c => { const q = hueOf(c); return q < 0 ? 'mono' : q < 20 || q > 344 ? 'red' : q < 75 ? 'olive' : q < 165 ? 'green' : q < 200 ? 'teal' : q < 255 ? 'blue' : q < 300 ? 'purple' : 'pink'; };
const imgOf = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });

/* ---------- the window where a theme is made ---------- */
async function makerDialog(old) {
  if (!old && S.mine.length >= MINEMAX) return toast(`You can keep ${MINEMAX} themes of your own. Remove one to make room.`);
  let d = old ? { ...old } : null, src = '', mixes = [], eve = false, busy = false, adv = false; const pics = new Map(), past = [], next = [], first = old && JSON.stringify(old), snap = () => JSON.stringify(d);
  if (old?.p) { src = await getPic(old.p).catch(() => null) || ''; if (src) { pics.set(old.p, src); mixes = mixesOf(coloursIn(await imgOf(src))); } }
  const set = (o, draw) => { past.push(snap()); if (past.length > 80) past.shift(); next.length = 0; Object.assign(d, o); draw(); };
  const back = (from, to, draw) => { if (!from.length) return; to.push(snap()); { const n = d.n; d = { ...JSON.parse(from.pop()), n }; } if (pics.get(d.p) && pics.get(d.p) !== src) { src = pics.get(d.p); imgOf(src).then(im => { mixes = mixesOf(coloursIn(im)); draw(); }); } draw(); };
  const take = async (file, draw) => {
    if (!file || busy) return; busy = true; draw(); try {
      const v = await shrinkPic(file, 1800), im = await imgOf(v), id = uid(); mixes = mixesOf(coloursIn(im)); src = v; pics.set(id, v); const name = (file.name || '').replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').trim(), good = /[a-z]{3}/i.test(name) && !/^(img|dsc|image|photo|screenshot|whatsapp|pxl|untitled|download)\b/i.test(name) && !/\d{4}/.test(name);
      if (d) { past.push(snap()); next.length = 0; Object.assign(d, { p: id, ...mixes[0], lan: lanFor(mixes[0].acc) }); } else d = { id: uid(), n: good ? name.slice(0, 30) : 'My theme', p: id, x: 50, y: 50, ...mixes[0], bk: 'soft', mv: mixes[0].d === 'dark' ? 'fly' : 'petal', fl: 'butterfly', pal: 'bunny', lan: lanFor(mixes[0].acc) };
    } catch (_) { toast('That file is not a picture this browser can open. Try a JPG or PNG.'); } busy = false; draw();
  };
  const face = () => { const q = derive9(d, eve), hello = 'Good morning' + (S.name ? ', ' + S.name : ''); return h('div', { class: 'mkp' + (eve ? ' eve' : '') + (S.motion ? '' : ' still'), style: cssOf(q.css), role: 'img', 'aria-label': 'What the planner looks like in this theme' },
    d.bk && h('div', { class: 'mkbk ' + d.bk }, ownPhoto(d, '', src), h('i', { style: `background:${q.bg};opacity:${q.veil}` })),
    h('div', { class: 'mkn', style: cssOf(q.nav) }, h('img', { src: `art/lantern-${d.lan}.webp`, alt: '' }), ['today', 'week', 'journal', 'care'].map((n, i) => h('span', { class: i ? '' : 'on' }, icon(n), ['Today', 'Week', 'Journal', 'Care'][i]))),
    h('div', { class: 'mkm' }, h('div', { class: 'mkb' }, ownScene(d, src), critter9(d), h('div', { class: 'mkf' }), h('div', { class: 'mkt' }, h('b', {}, hello), h('span', {}, fmt(today(), { weekday: 'long', month: 'long', day: 'numeric' })))),
      h('div', { class: 'mkc' }, h('div', {}, h('b', {}, 'Habits'), ['Read before bed', 'Plan tomorrow'].map((x, i) => h('span', {}, h('i', { class: i ? '' : 'on' }), x))), h('div', {}, h('b', {}, 'Top three'), h('span', {}, 'One small thing is enough.'), h('em', {}, 'Add one'))))); };
  const well = (k, n, draw) => h('label', { class: 'mkw' }, h('input', { type: 'color', id: 'mk-c-' + k, value: d[k], 'aria-label': n + ' colour', onchange: e => { const v = e.target.value, o = { [k]: v }; if (k === 'bg') { const w = lum(v) < .22 ? 'dark' : 'light'; if (w !== d.d) Object.assign(o, { d: w, card: blend(v, '#ffffff', w === 'dark' ? .1 : .6) }); } set(o, draw); } }), h('span', {}, n));
  const slide9 = (k, n, draw) => h('label', { class: 'mks' }, h('span', {}, n), h('input', { type: 'range', id: 'mk-' + k, min: 0, max: 100, value: d[k], oninput: e => document.querySelectorAll('.mkp img:not(.mkn img)').forEach(i => i.style.objectPosition = k === 'x' ? `${e.target.value}% ${d.y}%` : `${d.x}% ${e.target.value}%`), onchange: e => set({ [k]: +e.target.value }, draw) }));
  const drop = (k, n, l, draw) => field(n, h('select', { id: 'mk-' + k, onchange: e => set({ [k]: e.target.value }, draw) }, l.map(([v, t]) => h('option', { value: v, selected: v === d[k] }, t))));
  const part = (n, ...k) => h('section', { class: 'mkq' }, h('h3', { class: 'sh3' }, n), k);
  const dlg = dialog(old ? 'Change this theme' : 'Make your own theme', (close, draw) => {
    const inp = h('input', { type: 'file', id: 'mk-file', accept: 'image/*', hidden: true, 'aria-label': 'Choose a photo', onchange: e => { const f = e.target.files[0]; e.target.value = ''; take(f, draw); } }), ask = () => inp.click();
    if (!d) return [inp, h('button', { type: 'button', class: 'mkdrop', id: 'mk-ask', disabled: busy, onclick: ask, ondragover: e => { e.preventDefault(); e.currentTarget.classList.add('over'); }, ondragleave: e => e.currentTarget.classList.remove('over'), ondrop: e => { e.preventDefault(); take(e.dataTransfer.files[0], draw); } }, icon('photo'), h('b', {}, busy ? 'Reading its colours…' : 'Choose a photo'), h('span', {}, 'A wide one works best. The planner takes its colours and background from it.')), h('p', { class: 'hint' }, 'The photo stays with your planner, like your other pictures.')];
    const over = $('dialog.maker .mkside')?.scrollTop || 0; if (over) setTimeout(() => { const e = $('dialog.maker .mkside'); if (e) e.scrollTop = over; }, 0);
    const same = first === snap(), step = (id, ic, n, from, to) => h('button', { type: 'button', class: 'ib', id, 'data-undo': id === 'mk-u' ? '' : null, 'data-redo': id === 'mk-r' ? '' : null, disabled: !from.length, 'aria-label': n, title: n, onclick: () => back(from, to, draw) }, icon(ic));
    return [inp, h('div', { class: 'mk9' }, h('div', { class: 'mkl' }, face(), h('div', { class: 'row' }, choice('mk-e', [[false, 'Day'], [true, 'Evening']], eve, v => { eve = v; draw(); }, 'Preview'), h('span', { class: 'grow9' }), step('mk-u', 'undo', 'Undo', past, next), step('mk-r', 'redo', 'Redo', next, past), h('button', { type: 'button', class: 'mini', id: 'mk-reset', disabled: old ? same : !past.length, onclick: () => set(old ? JSON.parse(first) : { x: 50, y: 50, ...mixes[0], bk: 'soft', lan: lanFor(mixes[0].acc) }, draw) }, 'Reset'))),
      h('div', { class: 'mkside', 'data-keep': 'mkside' },
        part('Name', h('input', { type: 'text', id: 'mk-n', maxlength: 30, value: d.n, 'aria-label': 'Name of the theme', oninput: e => d.n = e.target.value })),
        part('Photo', h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'mk-ask', disabled: busy, onclick: ask }, icon('photo'), busy ? 'Reading its colours…' : 'Change photo')), slide9('x', 'Left or right', draw), slide9('y', 'Up or down', draw)),
        part('Colours', mixes.length > 0 && h('div', { class: 'mkmix', role: 'group', 'aria-label': 'Mixes from your photo' }, mixes.map((m, i) => h('button', { type: 'button', id: 'mk-m' + i, 'aria-label': `Mix ${i + 1}, ${m.d}`, 'aria-pressed': String(['d', 'bg', 'card', 'side', 'acc'].every(k => d[k] === m[k])), onclick: () => set({ ...m, lan: lanFor(m.acc) }, draw) }, ['side', 'bg', 'card', 'acc'].map(k => h('i', { style: 'background:' + m[k] }))))),
          h('div', { class: 'mkws' }, well('bg', 'Page', draw), well('card', 'Boxes', draw), well('side', 'Menu', draw), well('acc', 'Accent', draw)), h('p', { class: 'hint' }, 'Text always stays readable, whatever you pick.')),
        part('Behind the pages', choice('mk-b', BACK9.map(([v, n]) => [v || 'none', n]), d.bk || 'none', v => set({ bk: v === 'none' ? '' : v }, draw), 'Behind the pages')),
        part('Lantern', h('div', { class: 'mklan', role: 'group', 'aria-label': 'Lantern' }, LANS9.map(k => h('button', { type: 'button', id: 'mk-l-' + k, 'aria-label': k + ' lantern', 'aria-pressed': String(d.lan === k), onclick: () => set({ lan: k }, draw) }, h('img', { src: `art/lantern-${k}.webp`, alt: '' }))))),
        part('What moves', drop('mv', 'Drifting by', Object.entries(MOVES9).map(([k, v]) => [k, v[0]]), draw), drop('fl', 'Flying past', Object.entries(FLY9), draw), drop('pal', 'Companion', Object.entries(PALS), draw)))),
      h('div', { class: 'row end' }, old && h('button', { type: 'button', class: 'quiet', id: 'mk-del', onclick: () => confirmDialog(`Remove ${old.n}?`, 'The theme and its photo go away. Everything you wrote stays.', 'Remove it', () => { close(); dropMine(old.id); }) }, 'Remove this theme'), h('span', { class: 'grow9' }), h('button', { type: 'button', class: 'quiet', onclick: close }, 'Cancel'),
        h('button', { type: 'button', class: 'main', id: 'mk-ok', disabled: busy, onclick: async e => { e.currentTarget.disabled = true; if (await saveMine(d, pics)) close(); else draw(); } }, old ? 'Save' : 'Use this theme'))];
  }, 'maker'); return dlg;
}
const critter9 = t => { const k = 'my-draft9'; FLYERS[k] = flyers9(t.fl); const e = critterLayer(OWNH, false, k); delete FLYERS[k]; return e; };
async function saveMine(d, pics) {
  const t = mineSaved({ mine: [d] }).mine[0], v = pics.get(t.p); if (v) { try { await Vault.run('readwrite', o => o.put(v, picKey(t.p))); PICS.set(t.p, v); } catch (_) { toast('There was no room to save that picture.'); return false; } }
  const was = S.mine.findIndex(x => x.id === t.id); undoable(`${t.n} is ready.`, () => { if (was < 0) S.mine.push(t); else S.mine[was] = t; keepMine(); keepWorld('my-' + t.id); }); applyTheme(); render(); return true;
}
function dropMine(id) { const t = S.mine.find(x => x.id === id); undoable(`${t.n} is gone.`, () => { S.mine = S.mine.filter(x => x.id !== id); if (S.theme === 'my-' + id) keepWorld('paper'); keepMine(); }); applyTheme(); render(); }
const makeTile = open => h('button', { type: 'button', id: 'th-make', class: 'mktile', onclick: open }, h('span', { class: 'mkplus' }, icon('photo')), 'Make your own');
