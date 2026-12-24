'use strict';
/* Little Lantern's picture worlds, its logo, and the three cards at the top of Today. Loaded before app.js; it only defines things. */

const LAN = { paper: 'blue', alpine: 'blue', dear: 'dear', sakura: 'pink', cloud: 'blue', quest: 'pixel', garden: 'purple', coast: 'teal', lagoon: 'teal', academy: 'academy', hollow: 'pumpkin', book: 'green', noel: 'red', treat: 'pumpkin', wish: 'wish', ink: 'ink', hour: 'hour', sunny: 'sunny' };
const WORLDS = {
  book: { w: 1410, h: 411 }, coast: { w: 1420, h: 358 }, alpine: { w: 1362, h: 463 }, garden: { w: 1363, h: 437 }, ink: { w: 1398, h: 430 }, dear: { w: 1360, h: 407 }, cloud: { w: 1360, h: 407 }, academy: { w: 1360, h: 407 }, hollow: { w: 1360, h: 418 },
  quest: { w: 1382, h: 462 }, treat: { w: 1400, h: 424 }, wish: { w: 1426, h: 468 }, hour: { w: 1436, h: 612 }, sunny: { w: 1376, h: 526 }, paper: null
};
// Mermaid Lagoon keeps its hanging jellyfish, its sky buttons and its moon, over a painted sea.
const LAGOON = { w: 1374, h: 424, src: 'art/lagoon.webp' };
const isWorld = () => S.theme in WORLDS;
// Dear February has two pictures to choose from.
const worldPic = th => th !== 'dear' ? { ...WORLDS[th], src: `art/${th}.webp` } : S.letterpic === 'toast' ? { w: 1314, h: 444, src: 'art/dear.webp' } : { w: 1360, h: 407, src: 'art/dear2.webp' };
const lantern = (cls, th = S.theme) => h('img', { class: 'lan1 ' + (cls || ''), src: `art/lantern-${lanOf(th)}.webp`, alt: '', draggable: 'false' });
const brand = () => h('div', { class: 'brand' }, lantern(), h('span', {}, 'Little'), h('b', {}, 'Lantern'));

/* ---------- the scene: a still picture with moving parts laid exactly over it ---------- */
function pictureScene() {
  if (isMine()) return ownScene(mineOf());
  const th = S.theme, w = WORLDS[th] && worldPic(th); if (!w) return h('div', { class: 'bscene plainb', 'aria-hidden': 'true' });
  const r = rnd(91), D = n => `--d:${(-n).toFixed(1)}s`, c = (x, y, q, cls, st) => s('circle', { cx: x, cy: y, r: q, class: cls, style: st }), p = (d, cls, st) => s('path', { d, class: cls, style: st }), many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const steam = (x, y, z = 1) => s('g', { transform: `translate(${x} ${y}) scale(${z})` }, many(3, i => p('M0 0C-7-10 7-18 0-30C-6-40 5-46 1-56', 'wsteam', D(i * 1.3) + `;--x:${(i - 1) * 7}px`)));
  const lamp = (x, y, q, i) => c(x, y, q, 'wlamp', D(i * .9)), px = (x, y, q, cls, st) => s('rect', { x, y, width: q, height: q, class: cls, style: st }), fall = (x, y1, y2, i) => [0, 9, -8].map((d, k) => p(`M${x + d} ${y1 + k * 6}V${y2}`, 'wfall', D(i + k * .5))), flames = l => l.map(([x, y, q], i) => [c(x, y, q || 26, 'wlamp', D(i * .8)), s('ellipse', { cx: x, cy: y, rx: 3.4, ry: 7, class: 'wflame', style: D(i * .6) })]), pfly = (n, x0, x1, y0, y1) => many(n, i => px(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 4, 'wfly wpx', D(r() * 9) + `;--x:${Math.round(r() * 60 - 30)}px;--y:${Math.round(-16 - r() * 50)}px;--w:${(5 + r() * 6).toFixed(1)}s`));
  const live = {
    book: () => [lamp(637, 88, 110, 1), lamp(1166, 132, 150, 2.4), lamp(1010, 100, 120, 3.1), lamp(490, 340, 80, 4), steam(1035, 246, .7), s('g', {}, many(70, i => { const x = r() * 1420, l = 14 + r() * 26; return p(`M${x} -40l-3 ${l}`, 'wrain', D(r() * 3) + `;--w:${(.55 + r() * .5).toFixed(2)}s;opacity:${(.16 + r() * .4).toFixed(2)}`); })), many(16, i => s('ellipse', { cx: 250 + r() * 760, cy: 350 + r() * 46, rx: 9, ry: 2.6, class: 'wdrop', style: D(r() * 3) }))],
    coast: () => [s('g', { class: 'wbeam' }, p('M1137 59L760 14V122Z', 'wray')), lamp(1137, 59, 60, 1), many(26, i => p(`M${700 + r() * 150} ${312 + r() * 34}h${8 + r() * 16}`, 'wglint', D(r() * 4))), many(20, i => p(`M${r() * 860} ${318 + r() * 36}q9-3 18 0`, 'wglint far', D(r() * 5))), many(4, i => s('g', { class: 'wgull', style: D(i * 9) + `;--w:${34 + i * 5}s` }, p(`M-40 ${50 + i * 30}q9-9 16 0q8-9 17 0`, 'wbird')))],
    alpine: () => [lamp(1098, 350, 56, 1), lamp(1170, 349, 52, 2.6), lamp(1262, 347, 40, 1.7), lamp(1124, 262, 46, 3.3), lamp(601, 398, 32, .4), lamp(678, 385, 36, 2.1), lamp(878, 302, 26, 4), many(5, i => c(1201, 160, 7, 'wsmoke', D(i * 1.5))), many(4, i => c(603, 330, 4, 'wsmoke', D(i * 1.8))), s('g', {}, many(90, i => c(r() * 1362, -8, 1.3 + r() * 2.9, 'wsnow', D(r() * 16) + `;--w:${(9 + r() * 9).toFixed(1)}s`)))],
    garden: () => [lamp(410, 392, 74, 1), lamp(608, 335, 58, 2), lamp(749, 298, 50, 3.4), lamp(1010, 190, 170, 1.7), many(30, i => c(330 + r() * 640, 20 + r() * 90, .8 + r() * 1.2, 'tw2', D(r() * 6))), many(26, i => c(120 + r() * 1130, 210 + r() * 210, 2.4, 'wfly', D(r() * 9) + `;--x:${(r() * 90 - 45).toFixed(0)}px;--y:${(-20 - r() * 60).toFixed(0)}px;--w:${(6 + r() * 6).toFixed(1)}s`))],
    ink: () => [steam(1058, 284, .9), many(14, i => { const x = 480 + r() * 900, z = .7 + r() * .6; return p(`M${x} -12q${6 * z} -${8 * z} ${12 * z} 0q-${2 * z} ${9 * z} -${6 * z} ${11 * z}q-${5 * z} -${3 * z} -${6 * z} -${11 * z}Z`, 'wsnow winkp', D(r() * 24) + `;--w:${(14 + r() * 10).toFixed(1)}s`); })],
    cloud: () => [lamp(951, 176, 60, 1), lamp(1110, 179, 100, 2), lamp(687, 236, 60, 3), lamp(451, 88, 46, 4), fall(657, 300, 372, 0), fall(985, 285, 400, .3), fall(1120, 326, 402, .7), many(34, i => { const x = r() * 1400; return p(`M${x} -30l-2 ${10 + r() * 14}`, 'wrain wsoft', D(r() * 5) + `;--w:${(1.6 + r() * 1.4).toFixed(2)}s`); }), many(5, i => s('g', { class: 'wdrift', style: D(i * 17) + `;--w:${60 + i * 14}s` }, s('ellipse', { cx: -140, cy: 330 + i * 16, rx: 130, ry: 15 }), s('ellipse', { cx: -80, cy: 320 + i * 16, rx: 66, ry: 15 })))],
    academy: () => [flames([[574, 72, 40], [643, 28, 34], [672, 92, 34], [786, 262, 60], [1172, 274, 44]]), lamp(1250, 275, 120, 2.2), many(18, i => c(740 + r() * 330, 8 + r() * 90, .8 + r() * 1.1, 'tw2', D(r() * 6))), many(14, i => c(60 + r() * 560, 30 + r() * 340, 1.6 + r() * 1.4, 'wfly', D(r() * 9) + `;--x:${(r() * 60 - 30).toFixed(0)}px;--y:${(-20 - r() * 50).toFixed(0)}px;--w:${(7 + r() * 6).toFixed(1)}s`)), p('M1010 20l-90 38', 'star9', D(3))],
    hollow: () => [lamp(165, 93, 80, 1), lamp(801, 96, 56, 2), lamp(893, 55, 46, 3), lamp(982, 141, 80, 1.6), lamp(1143, 236, 80, 2.7), lamp(914, 247, 50, 3.3), lamp(779, 258, 42, .5), lamp(845, 341, 70, 4), lamp(1072, 364, 80, 2), lamp(635, 261, 60, 3.6), many(5, i => c(1072, 20, 7, 'wsmoke', D(i * 1.5))), many(3, i => s('g', { class: 'wgull', style: D(i * 12) + `;--w:${30 + i * 7}s` }, p(`M-40 ${60 + i * 34}q-4-9-12-9q3 4 1 8q-4-3-7 0q-3-3-7 0q-2-4 1-8q-8 0-12 9q6-3 9 1q4-3 9 5q5-8 9-5q3-4 9-1z`, 'wbat'))), s('g', { class: 'wghost' }, s('g', { transform: 'translate(560 300)' }, p('M-13 16V-6A13 13 0 0 1 13-6V16L8 11L4 16L0 11L-4 16L-8 11Z', 'wgb'), c(-4, -6, 1.8, 'wge'), c(4, -6, 1.8, 'wge'))), s('g', {}, many(18, i => { const x = r() * 1340, z = .8 + r() * .7; return p(`M${x} -16l${4 * z} ${7 * z}l${8 * z} ${-1 * z}l${-4 * z} ${6 * z}l${4 * z} ${6 * z}l${-8 * z} 0l${-4 * z} ${7 * z}l${-4 * z} ${-7 * z}l${-8 * z} 0l${4 * z} ${-6 * z}l${-4 * z} ${-6 * z}l${8 * z} ${1 * z}Z`, 'wsnow wleaf l' + i % 3, D(r() * 20) + `;--w:${(11 + r() * 9).toFixed(1)}s`); }))],
    quest: () => [lamp(1187, 251, 130, 1), lamp(1044, 339, 60, 2.2), pfly(26, 300, 1360, 200, 450)],
    wish: () => [flames([[828, 72, 46], [877, 72, 46]]), lamp(1110, 137, 40, 2), many(16, i => p(STAR4(330 + r() * 1060, 20 + r() * 230, 3 + r() * 4), 'tw2 wspark', D(r() * 6))), s('g', {}, many(26, i => { const x = r() * 1420, z = .7 + r() * .7; return i % 3 ? s('rect', { x, y: -14, width: 5 * z, height: 9 * z, rx: 1.5, class: 'wsnow wconf l' + i % 4, style: D(r() * 20) + `;--w:${(11 + r() * 9).toFixed(1)}s` }) : p(`M${x} -10c-${6 * z} -${8 * z} -${14 * z} ${2 * z} 0 ${11 * z}c${14 * z} -${9 * z} ${6 * z} -${19 * z} 0 -${11 * z}Z`, 'wsnow wconf l' + i % 4, D(r() * 20) + `;--w:${(12 + r() * 9).toFixed(1)}s`); }))],
    hour: () => [softLight(612), lamp(897, 110, 190, 1), lamp(716, 430, 74, 2), lamp(907, 404, 40, 3.2), lamp(1105, 372, 24, .7), lamp(1099, 285, 84, 2.6), lamp(971, 285, 36, 4), lamp(1353, 480, 80, 1.4), s('ellipse', { cx: 1353, cy: 471, rx: 6, ry: 17, class: 'wflame', style: D(.6) }), many(4, i => s('g', { class: 'cmist', style: D(i * 13) + `;--w:${44 + i * 9}s` }, s('ellipse', { cx: 420 + i * 210, cy: 330 + i * 34, rx: 330, ry: 52 }))), many(26, i => c(560 + r() * 860, 330 + r() * 270, 5 + r() * 5, 'wfly cember', D(r() * 9) + `;--x:${(r() * 80 - 40).toFixed(0)}px;--y:${(-50 - r() * 110).toFixed(0)}px;--w:${(5 + r() * 6).toFixed(1)}s`))],
    sunny: () => [softLight(526, 912, 163), many(5, i => p(`M${760 + i * 120} -10h${54 + i * 8}L${470 + i * 120} 540h${-120}Z`, 'cray', D(i * 1.7))), lamp(912, 163, 130, 1), s('g', { class: 'cspin', style: 'transform-origin:912px 163px' }, many(8, i => p(`M912 163L${(912 + 170 * Math.cos(i * .785 - .05)).toFixed(0)} ${(163 + 170 * Math.sin(i * .785 - .05)).toFixed(0)}L${(912 + 170 * Math.cos(i * .785 + .05)).toFixed(0)} ${(163 + 170 * Math.sin(i * .785 + .05)).toFixed(0)}Z`, 'cbeam'))), breathing('art/sunny.webp', 1376, 526, 690, 310, 210, 110, 'bt'), many(9, i => p(STAR4([942, 520, 1130, 810, 1010, 640, 1080, 880, 760][i], [448, 60, 120, 60, 260, 120, 60, 290, 170][i], 5 + r() * 7), 'tw2 csun', D(i * .8))), many(22, i => c(440 + r() * 880, 120 + r() * 380, 1.6 + r() * 1.8, 'wfly', D(r() * 9) + `;--x:${(r() * 70 - 35).toFixed(0)}px;--y:${(-30 - r() * 60).toFixed(0)}px;--w:${(6 + r() * 6).toFixed(1)}s`))],
    treat: () => [lamp(279, 90, 90, 1), lamp(727, 247, 70, 2), lamp(720, 68, 120, 3.2), lamp(1226, 175, 60, 1.4), lamp(1197, 326, 60, 2.8), lamp(1258, 306, 56, .6), lamp(886, 140, 46, 3.6), lamp(1086, 34, 50, 4.2), lamp(1330, 172, 80, 2), many(3, i => s('g', { class: 'wgull', style: D(i * 11) + `;--w:${28 + i * 8}s` }, p(`M-40 ${46 + i * 30}q-4-9-12-9q3 4 1 8q-4-3-7 0q-3-3-7 0q-2-4 1-8q-8 0-12 9q6-3 9 1q4-3 9 5q5-8 9-5q3-4 9-1z`, 'wbat'))), many(16, i => c(560 + r() * 330, 20 + r() * 90, .8 + r(), 'tw2', D(r() * 6))), s('g', {}, many(20, i => { const x = r() * 1380, z = .8 + r() * .7; return p(`M${x} -16l${4 * z} ${7 * z}l${8 * z} ${-1 * z}l${-4 * z} ${6 * z}l${4 * z} ${6 * z}l${-8 * z} 0l${-4 * z} ${7 * z}l${-4 * z} ${-7 * z}l${-8 * z} 0l${4 * z} ${-6 * z}l${-4 * z} ${-6 * z}l${8 * z} ${1 * z}Z`, 'wsnow wleaf l' + i % 3, D(r() * 20) + `;--w:${(11 + r() * 9).toFixed(1)}s`); }))],
    dear: () => [S.letterpic === 'toast' ? many(9, i => c([1091, 637, 1128, 1176, 1204, 1150, 1112, 835, 896][i], [100, 384, 232, 236, 262, 306, 268, 240, 250][i], [4, 4, 2.2, 1.8, 2.4, 2, 1.6, 2, 1.7][i], 'tw2', D(i * 1.7))) : many(7, i => c([764, 1010, 1060, 1330, 1236, 990, 1306][i], [212, 96, 170, 200, 110, 58, 250][i], [2.6, 2, 2.4, 2.6, 2, 1.8, 2][i], 'tw2', D(i * 1.7))), s('g', {}, many(16, i => { const x = r() * 1300, z = .7 + r() * .7; return p(`M${x} -14q${7 * z} -${9 * z} ${14 * z} 0q-${2 * z} ${11 * z} -${7 * z} ${13 * z}q-${6 * z} -${4 * z} -${7 * z} -${13 * z}Z`, 'wsnow wpet' + (i % 3 ? '' : ' two'), D(r() * 20) + `;--w:${(12 + r() * 9).toFixed(1)}s`); }))]
  }[th]();
  const box = { viewBox: `0 0 ${w.w} ${w.h}`, preserveAspectRatio: th === 'coast' || th === 'garden' ? 'xMaxYMid slice' : th === 'hour' ? 'xMaxYMin slice' : 'xMaxYMax slice', 'aria-hidden': 'true' };
  const glow9 = isPixel(th) ? 'var(--px)' : th === 'hour' ? '#ff4a3a' : '#ffc56a';
  return h('div', { class: 'bscene', 'aria-hidden': 'true', style: `--ar:${w.w}/${w.h}` }, s('svg', { ...box, class: 'wpic' }, s('image', { href: w.src, width: w.w, height: w.h })), s('svg', { ...box, class: 'wlive' }, s('defs', {}, s('radialGradient', { id: 'wglow' }, s('stop', { offset: 0, style: `stop-color:${glow9}`, 'stop-opacity': isPixel(th) ? .4 : .62 }), s('stop', { offset: 1, style: `stop-color:${isPixel(th) ? glow9 : th === 'hour' ? '#d01018' : '#ffb04a'}`, 'stop-opacity': 0 })), s('linearGradient', { id: 'wbeam1', x1: 1, x2: 0 }, s('stop', { offset: 0, 'stop-color': '#fff3c4', 'stop-opacity': .85 }), s('stop', { offset: 1, 'stop-color': '#fff3c4', 'stop-opacity': 0 }))), live));
}
const themeButton = () => h('div', { class: 'thwrap' }, h('button', { type: 'button', class: 'thpill thcol', id: 'th-col', 'aria-label': 'Colours and evening look', title: 'Colours and evening look', 'aria-haspopup': 'dialog', onclick: coloursDialog }, icon('dye')), h('button', { type: 'button', class: 'thpill', id: 'th-open', 'aria-haspopup': 'dialog', onclick: themeDialog }, lantern(), h('span', {}, THEMES[S.theme]), icon('down')));
function coloursDialog() {
  dialog(THEMES[S.theme], (close, draw) => { const box = h('div', { class: 'coldlg' }, shadeBox('ds'), eveBox('de')); const redo = e => { const id = e.target.closest?.('button,input')?.id; if (id) setTimeout(() => { draw(); document.getElementById(id)?.focus(); }, 0); }; box.addEventListener('click', e => { if (e.target.closest('button')) redo(e); }); box.addEventListener('change', redo); return [box, h('div', { class: 'row end' }, Steps.pair('cd', () => { applyTheme(); draw(); }), h('span', { class: 'grow9' }), h('button', { type: 'button', class: 'mini', onclick: () => { close(); themeDialog(); } }, 'Choose another theme'), h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))]; });
}
function themeDialog() {
  setTimeout(paintThumbs, 60); dialog('Choose your world', close => [themePick(S.theme, k => { close(); changeTheme(k, () => { save(); render(); }); }, () => { close(); makerDialog(); }), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))], 'wide');
}
// Small pictures for the theme picker.
function worldThumb(k, cv, done) {
  if (isMine(k)) return ownThumb(k, cv, done);
  const pix = isPixel(k); cv.style.filter = neonOf(k); const c = cv.getContext('2d'), W = cv.width, H = cv.height, tone = k === 'paper' && toneOf(), bar = pix ? '#070c0a' : { book: '#0d2a22', coast: '#f1f4f2', alpine: '#040b26', garden: '#1a1230', ink: '#ffffff', paper: tone, dear: '#fdeedd', cloud: '#e6f0fc', academy: '#f1e0c6', hollow: '#5b3f7e', treat: '#2b2019', wish: '#fbe3e8', hour: '#0b0708', sunny: '#fdeec4', noel: '#f6d9c2', lagoon: '#1c2478' }[k], card = pix ? '#0c1410' : { book: '#f0e0c4', coast: '#e6f5f2', alpine: '#1a2c5e', garden: '#2a1f3d', ink: '#ffffff', paper: tone && blend(tone, '#ffffff', .62), dear: '#fff5e9', cloud: '#fbfcff', academy: '#f9ecd6', hollow: '#fdf0d8', treat: '#fdecd0', wish: '#fff8f4', hour: '#160e0f', sunny: '#fffaf0', noel: '#fffaf0', lagoon: '#15175a' }[k], line = pix ? '#b6f52c' : S.tint[k] && WORLDS[k] !== undefined ? shadeOf(k) : { paper: shadeOf('paper'), ink: '#111111', dear: '#850b22', cloud: '#7fa8de', academy: '#a67a2c', hollow: '#c4500f', treat: '#c4480c', wish: '#e59aac', hour: '#a11420', sunny: '#efc964', noel: '#a5172f', lagoon: '#8fb0f5' }[k];
  const rest = () => { c.fillStyle = { coast: '#d3eae9' }[k] || bar; c.fillRect(0, H * .56, W, H * .44); c.fillStyle = card; for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(W * (.05 + i * .31), H * .64, W * .28, H * .3, 6); c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 1.5; c.stroke(); } } done(); };
  if (!WORLDS[k] && k !== 'lagoon' && k !== 'noel') { c.fillStyle = bar; c.fillRect(0, 0, W, H); c.fillStyle = '#17181c'; c.font = `700 ${H * .17}px Constantia,Georgia,serif`; c.fillText('Good morning', W * .06, H * .3); c.fillStyle = line; c.fillRect(W * .06, H * .4, W * .42, 3); return rest(); }
  const im = new Image(), w = k === 'lagoon' ? LAGOON : k === 'noel' ? { ...NOEL, src: 'art/noel.webp' } : worldPic(k); im.onload = () => { const z = Math.max(H * .58 / w.h, W / w.w), sw = W / z, sh = H * .58 / z; c.drawImage(im, w.w - sw, 0, sw, sh, 0, 0, W, H * .58); rest(); }; im.onerror = rest; im.src = w.src;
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
