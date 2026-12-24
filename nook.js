'use strict';
/* The living scene on Today, habit tiles, bookshelf, tree, quiet minute, money, countdowns, letters,
   handwriting, trophies and calendar files. Loaded before app.js; it only defines things. */

const SKYMODES = ['', 'dawn', 'day', 'dusk', 'night'];
const TINTS = ['#d9485c', '#e3a53c', '#7fb0c6', '#d77fa6', '#b38be0', '#ee9468'];
const SPINES = ['#a5172f', '#2f5d8a', '#d39a3c', '#7a4a86', '#c9685a', '#4b3a68', '#b98a5e', '#93506c'];
const INKS = ['#4b1220', '#c21f3a', '#c98a2b', '#3f6fa8', '#8a5cc0'];
Object.assign(EXTRAS, { sky: 'Sky of the day', library: 'Bookshelf', tree: 'Blossom tree', trophies: 'Trophies', breathe: 'A quiet minute', sketch: 'Handwritten page', letters: 'Letters', money: 'Money', counts: 'Countdowns' });

function nookSaved(o, { str, num, isDay, arr, id }) {
  const m = o.money || {}, page = x => num(x, 0, 20000, 0);
  const books = Array.isArray(o.books) ? arr(o.books) : o.book ? [{ title: o.book }] : [];
  return {
    sky: SKYMODES.includes(o.sky) ? o.sky : '', bookAim: num(o.bookAim, 1, 500, 12), got: Array.isArray(o.got) ? o.got.filter(x => typeof x === 'string').slice(0, 99) : null,
    books: books.map((b, i) => ({ id: id(b.id), title: str(b.title, 120) || 'Book', author: str(b.author, 80), pages: page(b.pages), at: page(b.at), note: str(b.note, 2000), done: isDay(b.done) ? b.done : null, want: !!b.want && !b.done, rate: num(b.rate, 0, 5, 0), pic: picId(b.pic), tint: num(b.tint, 0, 7, i % 8) })),
    counts: arr(o.counts).filter(c => isDay(c.date)).map(c => ({ id: id(c.id), name: str(c.name, 80) || 'Something lovely', date: c.date })),
    letters: arr(o.letters).filter(c => isDay(c.open) || c.to).map(c => ({ id: id(c.id), text: str(c.text, 20000), to: isDay(c.open) ? '' : str(c.to, 60), open: isDay(c.open) ? c.open : null, written: isDay(c.written) ? c.written : today() })),
    money: { cur: str(m.cur, 4) || homeCurrency(), limit: num(m.limit, 0, 1e12, 0), items: arr(m.items).filter(x => isDay(x.date) && x.amt > 0).map(x => ({ id: id(x.id), date: x.date, amt: num(x.amt, 0, 1e12, 0), kind: ['out', 'in', 'save'].includes(x.kind) ? x.kind : 'out', note: str(x.note, 80) })) }
  };
}
function nookDay(d, e) { if (Array.isArray(d.ink)) { const k = d.ink.filter(q => Array.isArray(q) && q.length >= 4 && q.length < 6000 && q.every(Number.isFinite)).slice(0, 600); if (k.length) e.ink = k; } }
function homeCurrency() { const z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; return /Kolkata|Calcutta/.test(z) ? '₹' : /London/.test(z) ? '£' : /^Europe\//.test(z) ? '€' : '$'; }

/* ---------- the living scene ---------- */
//            sky top, middle, horizon      far, middle, near hills             water      trees      walls      roofs      windows    text
const PAL = {
  noel: { dawn: '#f0a09c #fbcdaa #fff0d2 #e8bdbf #f2d5cd #fff4ec #f7d7cf #b78d99 #c67c72 #fffaf2 #ffd98a #5a1226', day: '#a5cbe6 #d2e6f0 #fff2de #cddde7 #e4eef2 #ffffff #c6dfea #8ca6ad #b5525a #ffffff #ffe9b0 #4b1220', dusk: '#512658 #c04f68 #ffb27a #8d4a6c #b5677a #e6aca6 #d98482 #5d3357 #6d2440 #ffe3d6 #ffd36b #fff3e0', night: '#141030 #2b2354 #6a4270 #3b3564 #57518a #9c98c8 #4a4680 #27244e #43203c #e2e0f6 #ffcb5e #fff6e6' },
  sakura: { dawn: '#f5afc3 #fcd3d1 #fff0da #dcaed2 #c793c2 #a873b0 #f6cfd8 #7b4a72 #9a5680 #6a355f #ffdf9a #4a1c52', day: '#a3d0ec #d4e9f2 #ffecf1 #cbc5e8 #dab6d8 #ca94c0 #b6dcea #80527a #b87299 #74416c #fff0c0 #4a1c52', dusk: '#432573 #ac4c8c #ff9f8a #7d4692 #653580 #4a2668 #d4709a #36194f #5c2a70 #2f1547 #ffd36b #fff4f9', night: '#130c35 #2c1b5e #5a3884 #3f2a76 #30205f #221447 #4a3a86 #170c33 #3a2264 #1c0f3a #ffcf70 #fff4f9' },
  lagoon: { dawn: '#f8beb2 #bcb6ee #7089de #7d8de2 #6673d0 #4f57b8 #9fb2f0 #ff93ac #cba6ff #ffc7b2 #fff3cf #2a1d63', day: '#c3e8fc #7ab9f3 #4d82e2 #6097ea #4b77d8 #3b58c0 #a8d4fa #ff8fa9 #b590f7 #ffc2a8 #ffffff #17134f', dusk: '#ff9d86 #985cb6 #46368f #6c4ba8 #523b94 #3b2b7a #b06ac0 #ff7f98 #a876e4 #ffb08f #ffe2a8 #fff3ee', night: '#0c0a38 #18195e #26358f #29368f #1f2774 #161954 #33479f #d06a9a #7f68dc #e59a94 #a8e4ff #f3f5ff' },
  celestial: { dawn: '#8a8cde #e2b3dc #ffe6c4 #d0b9e8 #b8a0df #977fcc #e8c8ea #8069b8 #fbf2ff #8a6bd0 #ffe8a0 #2c2068', day: '#8ab0f4 #c1d2fb #f2ecff #e6e6ff #d1d1f9 #b4b2ec #dfe6ff #8f86cf #ffffff #9a86e0 #ffefb8 #2c2068', dusk: '#2b1d6c #8848a4 #ff9fa8 #8a5ab6 #67419c #472d7c #c070b0 #3a2468 #dcbcec #5a3596 #ffdb80 #fff6ee', night: '#0b0628 #1e1456 #47358e #41338a #30246c #20184f #5a4aa8 #160f3a #988bd8 #4b3a94 #ffe08a #f5f1ff' }
};
PAL.cafe = { dawn: '#23201d #45403a #8d8171 #4a443d #37322d #262320 #5a534a #1b1917 #37322d #1f1c1a #f3dfb4 #fff8ec', day: '#35312d #575149 #a1968470 #5c554c #443e38 #2f2b27 #6a6257 #211e1b #453f39 #282421 #f3e4c4 #fff8ec', dusk: '#191715 #3a3530 #7d6f5c #3b3630 #2c2825 #1e1b19 #4a433b #151311 #2f2b27 #1a1816 #f8dda4 #fff8ec', night: '#0b0a09 #1a1816 #37322c #24211e #1c1a18 #131211 #2d2925 #0e0d0c #26231f #151312 #f6d796 #fff8ec' };
PAL.cafe.day = PAL.cafe.day.replace('#a1968470', '#a19684');
const PKEYS = ['s1', 's2', 's3', 'f1', 'f2', 'f3', 'wt', 'tr', 'wa', 'ro', 'li', 'ink2'];
const PNAMES = { '': 'Follow the real sky', dawn: 'Sunrise', day: 'Daytime', dusk: 'Sunset', night: 'Night' };
function sunTimes() { const t = sunAt(today()); return t && t[0] > 180 && t[0] < 600 && t[1] > 900 && t[1] < 1330 ? t : [390, 1080]; }
function phaseNow() { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(), [r, q] = sunTimes(); return m > r - 60 && m < r + 75 ? 'dawn' : m > q - 75 && m < q + 45 ? 'dusk' : m >= r + 75 && m <= q - 75 ? 'day' : 'night'; }
function paintSky(el) {
  const ph = S.sky || phaseNow(); el.dataset.ph = ph; if (isWorld()) return; PAL[S.theme][ph].split(' ').forEach((c, i) => el.style.setProperty('--' + PKEYS[i], c));
  el.querySelectorAll('.phs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === S.sky)));
}
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
function scenery() {
  if (isWorld()) return pictureScene();
  const mine = tasksOn(ui.day).filter(t => !t.cal), lift = mine.length ? Math.round(-mine.filter(t => t.done).length / mine.length * 120) : -50;
  const r = rnd(77), th = S.theme, cir = (x, y, q, c, o) => s('circle', { cx: x, cy: y, r: q, class: c, ...o }), p = (d, c, o) => s('path', { d, class: c, ...o }), g = (x, y, z, ...k) => s('g', { transform: `translate(${x} ${y}) scale(${z})` }, ...k), D = n => `--d:${(-n).toFixed(1)}s`;
  const drift = (n, cls, make) => Array.from({ length: n }, (_, i) => make(r() * 1200, r(), i)), stars = th !== 'lagoon' && s('g', { class: 'bstars' }, drift(46, '', (x, q, i) => i % 6 ? cir(x, q * 210, .9 + q * 1.3, 'tw2', { style: D(i * .7) }) : p(STAR4(x, q * 170 + 10, 6), 'tw2', { style: D(i * .7) })));
  const cloud = (x, y, z, i) => s('g', { class: 'bcloud', style: `--d:${-i * 23}s;--w:${70 + i * 18}s` }, g(x, y, z, p('M-60 14Q-62-6-38-6Q-32-28-8-24Q8-42 28-24Q52-26 52-4Q68 0 62 14Z')));
  const pine = (x, y, z, snow) => g(x, y, z, p('M0-70L16-42H9L24-18H14L30 6H-30L-14-18H-24L-9-42H-16Z', 'f-tr'), snow && p('M0-70L10-52Q4-56 0-50Q-4-56-10-52ZM-14-20L-6-26Q0-18 8-25L14-20Q6-14 0-18Q-6-13-14-20Z', 'f-ro', { opacity: .85 }));
  const home = (x, y, z, i) => g(x, y, z, p('M-26 0V-30L0-52L26-30V0Z', 'f-wa'), p('M-33-26L0-57L33-26L27-22L0-46L-27-22Z', 'f-ro'), p('M12-50V-62H20V-42Z', 'f-wa'), p('M-5 0V-14Q0-20 5-14V0Z', 'f-tr'), p('M-19-24h9v10h-9zM10-24h9v10h-9z', 'f-li win'), cir(0, -16, 46, 'lamp', { style: D(i) }), cir(16, -68, 4, 'smoke', { style: D(i * 1.3) }), cir(16, -68, 5, 'smoke', { style: D(i * 1.3 + 2) }));
  const sun = s('g', { class: 'bsun' }, cir(0, 0, 74, 'sg'), cir(0, 0, 34, 'sc')), balloon = s('g', { class: 'bballoon', style: `--up:${lift}px` }, g(0, 0, 1, p('M0 22C-10 10-22-2-22-16A22 22 0 0 1 22-16C22-2 10 10 0 22Z', 'bl1'), p('M0 22C-4 10-9-2-9-16Q-8-34 0-38Q8-34 9-16C9-2 4 10 0 22Z', 'bl2'), p('M-6 22L-4 31M6 22L4 31', 'bl3'), p('M-5 31H5L4 38H-4Z', 'bl4')));
  let far, mid, near, extra;
  if (th === 'noel') {
    far = [p('M0 262L90 214L170 246L290 190L400 244L520 198L640 246L760 192L900 246L1020 200L1200 250V380H0Z', 'f-f1'), [40, 130, 236, 330, 452, 880, 965, 1070, 1160].map((x, i) => pine(x, 268, .55 + i % 3 * .12))];
    mid = [p('M0 280Q160 244 330 272T680 266T1010 272T1200 256V380H0Z', 'f-f2'), home(250, 288, .95, 1), home(370, 292, .8, 2), home(500, 286, 1, 3), home(590, 292, .78, 4), home(860, 290, .95, 5), home(965, 286, .8, 6), g(430, 290, .9, p('M-20 0V-44H20V0ZM-12-44V-84L0-116L12-84V-44Z', 'f-wa'), p('M-26-40L0-60L26-40V-36H-26ZM-15-82L0-124L15-82Z', 'f-ro'), cir(0, -72, 5, 'f-li win'), p('M-5 0V-18Q0-26 5-18V0Z', 'f-li win'))];
    const tr = g(715, 316, 1.12, cir(0, -70, 96, 'lamp big', { style: D(2) }), p('M0-150L26-112H16L44-74H28L60-28H40L72 8H-72L-40-28H-60L-28-74H-44L-16-112H-26Z', 'f-tr'), p('M0-150L15-128Q6-134 0-124Q-6-134-15-128ZM-28-74L-14-84Q0-68 16-83L28-74Q12-62 0-70Q-12-60-28-74ZM-40-28L-24-40Q0-20 24-39L40-28Q18-12 0-22Q-20-10-40-28Z', 'f-ro', { opacity: .8 }), [[-10, -104], [12, -96], [-22, -60], [4, -52], [24, -62], [-40, -8], [-12, -6], [18, -8], [44, -6], [-4, -82], [34, -30], [-30, -34]].map(([x, y], i) => cir(x, y, 3.6, 'bulb2 k' + i % 4, { style: D(i * .37) })), p('M-9 8H9V22H-9Z', 'f-wa'), p(STAR4(0, -156, 17), 'treestar'));
    near = [p('M0 316Q220 282 460 310T900 306T1200 300V380H0Z', 'f-f3'), pine(70, 334, 1.05, 1), pine(140, 346, .8, 1), pine(1120, 330, 1.1, 1), pine(1050, 344, .78, 1), tr, g(610, 336, .85, cir(0, -12, 17, 'snowm'), cir(0, -38, 12, 'snowm'), p('M-9-49H9V-52H-9ZM-6-52V-64H6V-52Z', 'f-tr'), cir(-4, -40, 1.6, 'dk2'), cir(4, -40, 1.6, 'dk2'), p('M0-37L11-34L0-34Z', 'nose'), p('M-11-29Q0-23 11-29L10-25Q0-19-10-25ZM5-26L9-12H4L2-25Z', 'scarf'))];
    extra = s('g', { class: 'snow' }, drift(40, '', (x, q, i) => cir(x, -8, 1.4 + q * 2.6, 'fall', { style: D(i * .63) + `;--w:${9 + q * 9}s` })));
  } else if (th === 'sakura') {
    const tree = (x, y, z) => g(x, y, z, p('M-8 0C-4-40-16-70 4-108C-10-84-30-90-52-112M0-70C16-90 40-92 66-120M2-100C4-124 20-140 28-156', 'trunk'), Array.from({ length: 34 }, (_, i) => { const a = r() * 6.28, q = Math.sqrt(r()); return cir(4 + Math.cos(a) * q * 92, -128 + Math.sin(a) * q * 46, 10 + r() * 11, 'blos b' + i % 3); }));
    far = [p('M0 250L160 180L260 226L430 130L600 236L760 176L900 230L1050 170L1200 236V380H0Z', 'f-f1'), p('M392 153L430 130L470 155L452 150L438 160L424 148L410 158Z', 'f-ro', { opacity: .5 })];
    mid = [p('M0 262Q180 226 360 258T760 250T1200 246V380H0Z', 'f-f2'), p('M160 292H1040Q1080 318 1000 330H200Q120 316 160 292Z', 'f-wt'), p('M300 304h90M470 314h70M640 302h100M820 316h80', 'ripple'), g(560, 292, 1, [0, 1, 2].map(i => [p(`M${-34 + i * 8}${-i * 34}V${-26 - i * 34}H${34 - i * 8}V${-i * 34}Z`, 'f-wa'), p(`M${-50 + i * 10} ${-22 - i * 34}Q${-34 + i * 8} ${-28 - i * 34} ${-26 + i * 7} ${-40 - i * 34}H${26 - i * 7}Q${34 - i * 8} ${-28 - i * 34} ${50 - i * 10} ${-22 - i * 34}Z`, 'f-ro'), p(`M-14 ${-18 - i * 34}h9v11h-9zM5 ${-18 - i * 34}h9v11h-9z`, 'f-li win')]), p('M-1.500-108H1.500V-136H-1.500Z', 'f-ro'), cir(0, -50, 90, 'lamp big', { style: D(1) }))];
    near = [p('M0 322Q260 296 520 322T1200 312V380H0Z', 'f-f3'), g(760, 322, .9, p('M-46 0V-66H-38V0ZM38 0V-66H46V0ZM-62-78Q0-66 62-78L58-66Q0-56-58-66ZM-46-54H46V-47H-46Z', 'torii')), tree(96, 340, 1.25), tree(1096, 338, 1.3), tree(890, 336, .72)];
    extra = [s('g', { class: 'nightlan' }, drift(9, '', (x, q, i) => s('g', { class: 'rise2', style: D(i * 3.1) + `;--w:${24 + q * 12}s` }, g(x, 330, .7 + q * .5, cir(0, 0, 22, 'lglow'), p('M-9-12H9L11 10H-11Z', 'lan'))))), s('g', { class: 'snow' }, drift(26, '', (x, q, i) => s('g', { class: 'fall sway2', style: D(i * .9) + `;--w:${11 + q * 9}s` }, p('M0 0Q5-7 0-12Q-6-6 0 0Z', 'blos b' + i % 3, { transform: `translate(${x} -8)` })))) ];
  } else if (th === 'lagoon') {
    const coral = (x, y, z, c, seed) => { const q = rnd(seed), out = [], grow = (a, b, ang, len, w) => { const X = a + Math.sin(ang) * len, Y = b - Math.cos(ang) * len; out.push(s('path', { d: `M${a.toFixed(1)} ${b.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}`, 'stroke-width': w.toFixed(1) })); if (len > 9) for (const t of [-.42, .4]) grow(X, Y, ang + t * (.7 + q() * .6), len * (.7 + q() * .12), w * .74); }; grow(0, 0, 0, 30, 8); return s('g', { class: 'coral ' + c, transform: `translate(${x} ${y}) scale(${z})` }, out); };
    const fish = (x, y, z, i, c) => s('g', { class: 'swim', style: D(i * 5) + `;--w:${26 + i * 4}s` }, g(x, y, z, p('M-16 0Q-4-11 14 0Q-4 11-16 0ZM-14 0L-25-8V8Z', c), cir(7, -2, 1.5, 'dk2')));
    far = [s('g', { class: 'rays' }, [120, 330, 520, 760, 980].map((x, i) => p(`M${x} -10H${x + 60}L${x - 60} 380H${x - 190}Z`, 'ray2', { style: D(i * 1.7) }))), p('M0 270Q150 214 300 252T560 226T820 256T1200 214V380H0Z', 'f-f1')];
    mid = [p('M0 300Q200 258 420 292T860 284T1200 270V380H0Z', 'f-f2'), p('M510 306V236Q512 160 590 158Q668 160 670 236V306H640V240Q640 190 590 188Q540 190 540 240V306Z', 'f-f1'), [0, 1, 2, 3, 4].map(i => fish(-60 - i * 44, 120 + i % 3 * 26, .8, i * .16, 'f-ro')), fish(-80, 214, 1.7, 3, 'f-tr'), fish(-80, 176, 1.3, 6, 'f-wa')];
    near = [p('M0 338Q240 312 520 334T1200 324V380H0Z', 'f-f3'), coral(90, 350, 1.3, 'c-a', 5), coral(210, 356, .9, 'c-b', 9), coral(330, 352, .75, 'c-c', 12), coral(770, 350, .85, 'c-b', 21), coral(1090, 350, 1.35, 'c-a', 33), coral(980, 356, .95, 'c-c', 41), g(590, 346, 1.2, p('M-26 0Q-30-18-14-20Q-10-32 0-24Q10-32 14-20Q30-18 26 0Z', 'f-ro'), cir(0, -8, 6, 'f-li win'), cir(0, -8, 40, 'lamp', { style: D(1) }))];
    extra = s('g', { class: 'snow' }, drift(24, '', (x, q, i) => cir(x, 390, 2.5 + q * 6, 'rise2 bubb', { style: D(i * 1.1) + `;--w:${10 + q * 9}s` })));
  } else if (th === 'cafe') {
    [far, mid, near, extra] = lane(s, p, g, cir, D, r);
  } else {
    const bank = (y, seed, c) => { const q = rnd(seed); return s('g', { class: c }, s('rect', { x: -20, y, width: 1240, height: 200 }), Array.from({ length: 17 }, (_, i) => cir(i * 78 - 14, y + 8, 38 + q() * 26))); };
    const tower = (x, hh, w) => [p(`M${x - w} 0V${-hh}H${x + w}V0Z`, 'f-wa'), p(`M${x - w - 5} ${-hh}L${x} ${-hh - w * 3.4}L${x + w + 5} ${-hh}Z`, 'f-ro'), p(`M${x - 3} ${-hh + 26}v-9q3-6 6 0v9z`, 'f-li win'), p(`M${x} ${-hh - w * 3.4}v-13l12 5l-12 5`, 'flag')];
    far = [bank(258, 3, 'f-f1')];
    mid = [g(600, 288, 1.05, cir(0, -70, 130, 'lamp big', { style: D(1) }), tower(-86, 64, 13), tower(86, 58, 13), tower(-52, 96, 14), tower(54, 90, 14), p('M-92 0V-46H92V0Z', 'f-wa'), tower(0, 132, 18), p('M-13 0V-24Q0-42 13-24V0Z', 'f-li win'), p('M-70-20v-9q3-6 6 0v9zM64-20v-9q3-6 6 0v9zM-36-20v-9q3-6 6 0v9zM30-20v-9q3-6 6 0v9z', 'f-li win')), bank(300, 11, 'f-f2')];
    near = [bank(344, 23, 'f-f3')];
    extra = s('g', { class: 'shoot' }, [[260, 40, 0], [820, 30, 5], [540, 70, 9]].map(([x, y, i]) => p(`M${x} ${y}l-70 26`, 'star9', { style: D(i) })));
  }
  return s('svg', { class: 'bscene', viewBox: '0 0 1200 380', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': 'true' },
    s('defs', {}, s('linearGradient', { id: 'bsky', x2: 0, y2: 1 }, s('stop', { offset: 0, class: 'g1' }), s('stop', { offset: .45, class: 'g2' }), s('stop', { offset: .8, class: 'g3' })), s('radialGradient', { id: 'blamp' }, s('stop', { offset: 0, class: 'g4' }), s('stop', { offset: 1, class: 'g4', 'stop-opacity': 0 })), s('radialGradient', { id: 'bsun' }, s('stop', { offset: .3, 'stop-color': '#ffe9b0', 'stop-opacity': .75 }), s('stop', { offset: 1, 'stop-color': '#ffd28a', 'stop-opacity': 0 }))),
    s('rect', { width: 1200, height: 380, fill: 'url(#bsky)' }), stars, th !== 'lagoon' && sun, th !== 'lagoon' && [cloud(180, 96, .9, 0), cloud(520, 60, .7, 1), cloud(880, 110, 1, 2)], far, th !== 'lagoon' && th !== 'cafe' && balloon, mid, near, extra);
}
function ornament() {
  if (isWorld()) return lantern();
  const th = S.theme, c = (x, y, r, k) => s('circle', { cx: x, cy: y, r, class: k }), p = (d, k) => s('path', { d, class: k });
  return s('svg', { viewBox: '0 0 40 60', 'aria-hidden': 'true' }, c(20, 36, 22, 'oglow'), p('M20 0V16', 'othr'),
    th === 'noel' ? [c(20, 37, 15, 'obody'), p('M7 33Q20 41 33 33L34.500 40Q20 48 5.500 40Z', 'oband'), p('M15 17h10v6H15z', 'ocap'), p('M29 29q3 4 2 9', 'oshine')]
      : th === 'sakura' ? [p('M12 20H28Q37 34 28 50H12Q3 34 12 20Z', 'obody'), p('M8 28H32M6.500 35H33.500M8 42H32', 'oline'), p('M12 16h16v5H12zM12 49h16v4H12z', 'ocap'), p('M20 53v7', 'othr')]
        : th === 'lagoon' ? [p('M5 36Q5 17 20 17T35 36Q31 40 27.500 36Q24 40 20 36Q16 40 12.500 36Q9 40 5 36Z', 'obody'), p('M11 39q4 7 0 15M18 39q-4 8 0 18M25 39q4 8 0 17M31 39q-3 6 0 12', 'oten'), c(14, 27, 2.4, 'oshine2')]
          : th === 'cafe' ? [p('M20 24C10 24 7 32 7 38A13 13 0 0 0 33 38C33 32 30 24 20 24Z', 'obody'), p('M15 40L17.500 33L20 39L22.500 33L25 40', 'oline'), p('M15 14h10v11H15z', 'ocap'), c(14, 33, 2, 'oshine2')]
          : [p('M20 17L25.500 29L38 31L29 40L31 53L20 47L9 53L11 40L2 31L14.500 29Z', 'obody'), c(15, 34, 2.4, 'oshine2')]);
}
function banner(k, hello, facts, next) {
  const now = today(), hs = habitsOn(k), d = peek(k), max = innerWidth < 760 ? 6 : 14, show = hs.slice(0, max), n = show.length, on = hs.filter(x => d.habits[x.id]).length, X = i => (i + .5) / n * 100, sag = i => { const f = (i + .5) / n * 3; return Math.sin((f % 1) * Math.PI) * 22; };
  const line = 'M0 0' + [0, 1, 2].map(i => `Q${100 + i * 200} 56 ${200 + i * 200} 0`).join('');
  const el = h('div', { class: 'bn' + (isWorld() ? ' wbn' : '') + (hs.length && on === hs.length ? ' alllit' : ''), id: 'bn', style: `--t0:${(performance.now() / 1000).toFixed(2)}s` }, scenery(),
    n > 0 && !isWorld() && h('div', { class: 'orns' }, s('svg', { class: 'ostring', viewBox: '0 0 600 60', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, s('path', { d: line })),
      show.map((x, i) => h('button', { type: 'button', class: 'orn' + (d.habits[x.id] ? ' on' : ''), id: 'or-' + x.id, style: `left:${X(i)}%;top:${sag(i).toFixed(0)}px;--c:${TINTS[i % 6]};--d:${-i * .7}s`, 'aria-pressed': String(!!d.habits[x.id]), 'aria-label': x.name, onclick: e => toggleHabit(x, k, e) }, ornament(), h('span', { class: 'tip' }, x.name)))),
    h('div', { class: 'bntext' }, h('h1', {}, k === now ? hello : fmt(k, { weekday: 'long' })),
      h('div', { class: 'datebar' }, iconBtn('left', 'Previous day', () => { ui.day = add(k, -1); render(); }, { id: 'pd' }), h('strong', {}, k === now ? longDate(k) : fmt(k, { month: 'long', day: 'numeric', year: 'numeric' })), iconBtn('right', 'Next day', () => { ui.day = add(k, 1); render(); }, { id: 'nd' }), k !== now ? h('button', { type: 'button', class: 'mini', onclick: () => go('today') }, 'Back to today') : h('span', { id: 'clock', 'aria-hidden': 'true' })),
      h('p', {}, facts.length ? facts.join(', ') + '.' : 'A clear sky. Add one small thing to begin.', next && h('span', {}, ` Next is ${next.text} at ${clock(next.time)}.`))),
    !isWorld() && h('div', { class: 'bnside' }, scoreMoon(k)), !isWorld() && palSpot(),
    h('div', { class: 'bntop' }, themeButton(), !isWorld() && h('div', { class: 'phs', role: 'group', 'aria-label': 'Sky' }, SKYMODES.map(m => h('button', { type: 'button', id: 'ph-' + (m || 'auto'), 'data-m': m, 'aria-label': PNAMES[m], title: PNAMES[m], onclick: () => { S.sky = m; save(); paintSky($('#bn')); } }, icon('p' + (m || 'auto')))))),
    k === now && h('div', { class: 'dayline', title: 'How much of the day has passed', 'aria-hidden': 'true' }, h('i', { id: 'dayline' })));
  paintSky(el); return el;
}
function toggleHabit(x, k, e) {
  const v = !peek(k).habits[x.id]; if (v) sparkle(e, 16); commit(() => { if (v) day(k).habits[x.id] = true; else delete day(k).habits[x.id]; }); if (!v) return;
  plusTen('hb-' + x.id); if (lively()) document.getElementById('or-' + x.id)?.querySelector('svg,img').animate([{ transform: 'scale(.6) rotate(-20deg)' }, { transform: 'scale(1.35) rotate(12deg)', offset: .5 }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
  if (habitsOn(k).every(y => peek(k).habits[y.id])) celebrate();
}
function plusTen(id) { const el = document.getElementById(id); if (!el || !lively()) return; const i = h('i', { class: 'plus10' }, '+10'); el.append(i); i.animate([{ transform: 'translateY(8px) scale(.6)', opacity: 0 }, { transform: 'translateY(-6px) scale(1.1)', opacity: 1, offset: .3 }, { transform: 'translateY(-34px)', opacity: 0 }], { duration: 1200, easing: 'ease-out' }).onfinish = () => i.remove(); }
function celebrate() { const r = $('#bn')?.getBoundingClientRect() || { left: 0, top: 60, width: innerWidth, height: 200 }; for (let i = 0; i < 8; i++) setTimeout(() => Scene.burst(r.left + r.width * (i + .5) / 8, Math.max(40, r.top + r.height * .45), 12), i * 70); }

/* ---------- habit tiles, week rings, sky of the day ---------- */
const FLAME = 'M12 21C7 21 5 17.500 5 14.500C5 11 8 9.500 8.500 5.500C11 7 12.500 9 12.500 11.500C13.500 10.500 14 9.500 14 8C17 10.500 19 12.500 19 15.500C19 18.500 16.500 21 12 21Z';
function skyCard(k) {
  const A = 300, B = 1440, X = m => clamp((m - A) / (B - A) * 100, 0, 100), ev = tasksOn(k).filter(t => t.time).sort(byTime), ends = [], [r, q] = sunTimes(), stop = (m, c) => `${c} ${X(m).toFixed(1)}%`, n = new Date(), nm = n.getHours() * 60 + n.getMinutes(), up = nm > r && nm < q;
  const bits = ev.map(t => { const x = Math.min(X(mins(t.time)), 83); let l = ends.findIndex(e => e <= x); if (l < 0) l = ends.length < 3 ? ends.length : ends.indexOf(Math.min(...ends)); ends[l] = x + 17; return h('button', { type: 'button', class: 'sev' + (t.done ? ' done' : '') + (t.cal ? ' cal' : ''), style: `left:${x}%;top:${14 + l * 46}px;--w:${l}`, onclick: e => { e.stopPropagation(); taskDialog(t); } }, h('b', {}, t.text), h('small', {}, clock(t.time))); });
  return card(k === today() ? 'Today’s sky' : 'The day’s sky', { class: 'skyc', side: h('span', { class: 'hint' }, ev.length ? '' : 'Tap the sky to plan something') }, h('div', { class: 'skyscroll', 'data-keep': 'dsky' }, h('div', { class: 'dsky', style: `background:linear-gradient(90deg,${stop(A, '#2a2352')},${stop(r - 40, '#6a4a86')},${stop(r + 25, '#ffb79a')},${stop(r + 130, '#cfe6f4')},${stop((r + q) / 2, '#a9d3ee')},${stop(q - 130, '#fbe3bf')},${stop(q - 15, '#f59b84')},${stop(q + 60, '#6b3f7e')},${stop(B, '#1b1640')})`, onclick: e => { const b = e.currentTarget.getBoundingClientRect(), m = Math.round((A + (e.clientX - b.left) / b.width * (B - A)) / 30) * 30; newTask({ date: k, time: hhmm(Math.min(m, 1410)) }); } },
    s('svg', { viewBox: '0 0 1000 80', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, s('path', { d: 'M0 44Q150 10 320 36T640 28T1000 40V80H0Z', opacity: .35 }), s('path', { d: 'M0 60Q200 34 420 56T820 48T1000 56V80H0Z', opacity: .5 })), [360, 540, 720, 900, 1080, 1260].map(m => h('span', { class: 'shr', style: `left:${X(m)}%` }, m === 720 ? 'Noon' : new Date(2000, 0, 1, m / 60).toLocaleTimeString('en', { hour: 'numeric' }).toLowerCase())),
    k === today() && nm > A && h('span', { class: 'snow1' + (up ? ' up' : ''), style: `left:${X(nm)}%` }), bits)));
}

/* ---------- water glass, faces, dragging the moon ---------- */
function glassArt() {
  const lvl = clamp((peek(ui.day).water || 0) / S.targets.water, 0, 1), cube = (x, y, a) => s('g', { transform: `translate(${x} ${y}) rotate(${a})` }, s('rect', { x: -13, y: -13, width: 26, height: 26, rx: 6, class: 'cube' }), s('path', { d: 'M-7-7L3-7', class: 'cubel' }));
  const liquid = s('g', { class: 'liquid' }, s('path', { d: 'M-70 0Q-52 -7 -35 0T0 0T35 0T70 0T105 0T140 0T175 0T210 0V190H-70Z', class: 'wave' }), lvl > 0 && s('g', { class: 'ice' }, cube(44, 9, 14), s('g', { transform: `translate(${lvl >= 1 ? 66 : 82} 0) scale(${(.68 + .3 * lvl).toFixed(2)})` }, duck()), cube(114, 8, 32))), body = 'M26 28L39 172Q40 182 50 182H110Q120 182 121 172L134 28Z';
  glide('water' + ui.day, lvl, v => liquid.style.transform = `translateY(${184 - v * 136}px)`);
  return s('svg', { class: 'potion glassy', viewBox: '0 0 160 194', 'aria-hidden': 'true' }, s('defs', {}, s('clipPath', { id: 'pot' }, s('path', { d: 'M26 -24V28L39 172Q40 182 50 182H110Q120 182 121 172L134 28V-24Z' })), s('linearGradient', { id: 'brew', x1: 1, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': 'var(--brew1)' }), s('stop', { offset: 1, 'stop-color': 'var(--brew2)' }))),
    s('path', { d: body, class: 'glass' }), s('g', { 'clip-path': 'url(#pot)' }, liquid, lvl > 0 && [[60, 150, 3.4], [96, 162, 2.6], [80, 128, 2.2], [104, 138, 3]].map(([x, y, r], i) => y > 190 - lvl * 136 && s('circle', { cx: x, cy: y, r, class: 'bub up1', style: `--d:${-i}s` }))), s('path', { d: 'M40 50L49 150', class: 'shine' }), s('path', { d: 'M120 60L114 128', class: 'shine dim' }), s('ellipse', { cx: 80, cy: 28, rx: 54, ry: 6, class: 'lip' }),
    lvl >= 1 && s('g', { transform: 'translate(130 26)', class: 'lemon' }, s('circle', { r: 21, fill: '#f0bd3a' }), s('circle', { r: 17.5, fill: '#fff3c4' }), [0, 60, 120, 180, 240, 300].map(a => s('path', { d: 'M0-2L6-14Q0-18-6-14Z', fill: '#f7cf58', transform: `rotate(${a})` }))));
}
function splash() {
  const b = $('#pot-btn'); if (!b || !lively()) return; const jug = h('span', { class: 'jug' }, s('svg', { viewBox: '0 0 90 80' }, s('path', { d: 'M20 14H66L62 66Q61 74 53 74H33Q25 74 24 66Z', class: 'jg' }), s('path', { d: 'M23 36H63.500L61.500 65Q61 72 53 72H33Q25 72 25 65Z', class: 'jw' }), s('path', { d: 'M66 22Q84 22 82 40T62 56', class: 'jh' }), s('path', { d: 'M20 14L10 10L22 24Z', class: 'jg' })), h('i', { class: 'stream' })); b.append(jug);
  jug.firstChild.animate([{ transform: 'translate(40px,-14px) rotate(0)', opacity: 0 }, { transform: 'translate(12px,0) rotate(0)', opacity: 1, offset: .2 }, { transform: 'translate(0,0) rotate(-58deg)', opacity: 1, offset: .4 }, { transform: 'translate(0,0) rotate(-62deg)', opacity: 1, offset: .75 }, { transform: 'translate(40px,-14px) rotate(0)', opacity: 0 }], { duration: 1500, easing: 'ease-in-out' }).onfinish = () => jug.remove();
  jug.lastChild.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(0)', opacity: 1, offset: .38 }, { transform: 'scaleY(1)', opacity: 1, offset: .48 }, { transform: 'scaleY(1)', opacity: 1, offset: .72 }, { transform: 'scaleY(1) translateY(60%)', opacity: 0, offset: .82 }, { opacity: 0 }], { duration: 1500, fill: 'backwards' });
}
const FACE = ['M11 26Q18 18 25 26', 'M12 25Q18 21 24 25', 'M12 24H24', 'M11 22Q18 29 25 22', 'M10 21Q18 34 26 21Z'], FTINT = ['#a9b6d6', '#bcaed8', '#f0cf9a', '#f3b46a', '#ee7f86'];
const face = i => s('svg', { viewBox: '0 0 36 36', class: 'face', style: `--c:${FTINT[i]}`, 'aria-hidden': 'true' }, s('circle', { cx: 18, cy: 18, r: 17 }), s('path', { d: 'M11 11v5M25 11v5', class: 'eye' }), s('path', { d: FACE[i], class: i === 4 ? 'grin' : 'eye' }));
function dragMoon(svg, needle, arc) {
  let live = null; const num = svg.querySelector('.gnum'), lab = svg.querySelector('.glab');
  const at = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 208 - 104, y = (e.clientY - r.top) / r.height * 116 - 100, f = y > 0 ? (x < 0 ? 0 : 1) : Math.atan2(-y, -x) / Math.PI; live = Math.round(clamp(f, 0, 1) * 24) / 2; needle.style.transform = `rotate(${live * 15}deg)`; arc.style.strokeDashoffset = 100 - live / 12 * 100; num.textContent = hours(live); lab.textContent = live >= S.targets.sleep ? 'Well rested' : 'of sleep'; };
  svg.addEventListener('pointerdown', e => { e.preventDefault(); svg.setPointerCapture(e.pointerId); svg.classList.add('held'); dragging = true; at(e); });
  svg.addEventListener('pointermove', e => { if (live != null) at(e); });
  const up = ok => () => { if (live == null) return; const v = live; live = null; dragging = false; svg.classList.remove('held'); ui.from.sleep = v / 12; commit(ok && (() => { const y = day(ui.day); y.sleep = v; delete y.bed; delete y.wake; })); };
  svg.addEventListener('pointerup', up(true)); svg.addEventListener('pointercancel', up(false));
}

/* ---------- add anything ---------- */
function quickAdd() {
  if ($('dialog')) return; let v = ''; const say = u => u.bucket === 'repeat' ? `${saysRepeat(u.plan, u.date)}${u.time ? ` at ${clock(u.time)}` : ''}, from ${u.date === today() ? 'today' : longDate(u.date)}` : u.bucket === 'habit' ? `A habit, ${u.days.length === 7 ? 'every day' : u.days.map(i => DAYS[i]).join(', ')}` : u.bucket === 'goal' ? `A goal for ${ui.goalYear}` : u.date ? (u.date === today() ? 'Today' : longDate(u.date)) + (u.time ? ` at ${clock(u.time)}` : '') : 'Any day this week';
  dialog('Add anything', close => h('form', { onsubmit: e => {
    e.preventDefault(); if (!v.trim()) return $('#qa').focus(); const u = understand(v); close();
    undoable(`${u.text}: ${say(u)}.`, () => putAway(u)); Scene.burst(innerWidth / 2, innerHeight / 2, 24);
  } }, h('input', { id: 'qa', maxlength: 400, autocomplete: 'off', placeholder: 'Dentist Tuesday 9am', 'aria-label': 'What to add', oninput: e => { v = e.target.value; const u = v.trim() && understand(v); $('#qp').replaceChildren(...(u ? [h('b', {}, u.text), h('span', {}, say(u))] : [h('span', {}, 'Write it the way you would say it.')])); } }), h('div', { id: 'qp', class: 'qp', 'aria-live': 'polite' }, h('span', {}, 'Write it the way you would say it.')), h('div', { class: 'row end' }, h('button', { class: 'main' }, 'Add it'))), 'quick');
  $('#qa').focus();
}
addEventListener('keydown', e => { if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey && !$('dialog') && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) { e.preventDefault(); quickAdd(); } });

/* ---------- blossom tree and trophies ---------- */
const STAGES = ['Seed', 'Sprout', 'Seedling', 'Sapling', 'Young tree', 'First blossom', 'Blossom tree', 'Orchard', 'Grove', 'Enchanted grove', 'Wildwood'];
function dayPoints(d) { const g = S.targets, hit = f => g[f] > 0 && (d[f] || 0) >= g[f]; return Object.keys(d.habits || {}).length * 10 + (hit('water') ? 5 : 0) + (hit('sleep') ? 5 : 0) + (hit('move') ? 10 : 0) + Math.min(40, Math.floor((d.read || 0) / 5) * 2) + Math.min(60, Math.floor((d.focus || 0) / 5) * 2); }
const ownDone = () => S.tasks.filter(t => t.done && !t.cal);
function points() { return Object.values(S.days).reduce((a, d) => a + dayPoints(d), 0) + ownDone().length * 10 + S.books.filter(b => b.done).length * 100 + S.goals.reduce((a, g) => a + g.steps.filter(p => p.done).length * 20 + (g.done ? 100 : 0), 0); }
function level(x = points()) { const n = Math.floor((Math.sqrt(1 + x / 12.5) - 1) / 2), at = q => 50 * q * (q + 1); return { n, x, from: at(n), to: at(n + 1), name: STAGES[Math.min(n, 10)] }; }
function growTree(depth, seed, blossom) {
  const q = rnd(seed), wood = [], bl = [], grow = (x, y, a, len, w, d) => { const X = x + Math.sin(a) * len, Y = y - Math.cos(a) * len; wood.push(s('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${(x + (X - x) * .4 + (q() - .5) * 6).toFixed(1)} ${(y + (Y - y) * .5).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}`, 'stroke-width': w.toFixed(1) })); if (d > 1) { grow(X, Y, a - .28 - q() * .3, len * (.7 + q() * .12), w * .68, d - 1); grow(X, Y, a + .28 + q() * .3, len * (.7 + q() * .12), w * .68, d - 1); } if (d <= 2) for (let i = 0; i < blossom; i++) bl.push(s('circle', { cx: (X + (q() - .5) * 20).toFixed(1), cy: (Y + (q() - .5) * 18).toFixed(1), r: (4 + q() * 5).toFixed(1), class: 'tb' + bl.length % 4, style: `--w:${bl.length % 12}` })); };
  grow(0, 0, 0, 18 + depth * 5, 3 + depth * 1.9, depth); return [s('g', { class: 'wood' }, wood), s('g', { class: 'tbl' }, bl)];
}
function treeCard() {
  const L = level(), depth = clamp(L.n, 1, 6), hs = liveHabits().slice(0, 8), bar = h('i'), f = (L.x - L.from) / (L.to - L.from), d = dayPoints(peek(today())) + ownDone().filter(t => t.date === today()).length * 10; glide('tree', f, v => bar.style.transform = `scaleX(${v})`);
  const spots = [-128, 128, -96, 98, -150, 150, -70, 72];
  return card(L.name, { class: 'treec', side: h('span', { class: 'hint' }, `Level ${L.n}`) }, h('button', { type: 'button', class: 'treeb', id: 'treeb', 'aria-label': 'Shake the tree', onclick: shake }, s('svg', { viewBox: '-170 -178 340 226', 'aria-hidden': 'true' }, s('ellipse', { cy: 18, rx: 164, ry: 27, class: 'soil' }), hs.map((x, i) => { const n = streak(x); return s('g', { transform: `translate(${spots[i]} ${16 + i % 3 * 7}) scale(${.42 + Math.min(n, 60) / 200})` }, s('title', {}, `${x.name}, ${plural(n, 'day')} in a row`), growTree(clamp(1 + Math.floor(n / 7), 1, 3), 40 + i * 7, n ? 3 : 0)); }), L.n ? s('g', { class: 'maintree', transform: 'translate(0 18)' }, growTree(depth, 19, L.n < 5 ? 1 : L.n < 8 ? 2 : 3)) : s('g', { transform: 'translate(0 16)' }, s('ellipse', { rx: 9, ry: 6, class: 'seed' }), s('path', { d: 'M0-4Q0-14 7-18Q9-9 0-4Z', class: 'tb1' })))),
    h('div', { class: 'meter' }, bar), h('p', { class: 'hint' }, `${L.to - L.x} points until ${STAGES[Math.min(L.n + 1, 10)] === L.name ? 'level ' + (L.n + 1) : STAGES[Math.min(L.n + 1, 10)]}. ${d} earned today. Each small tree is one of your habits.`));
}
function shake() {
  const b = $('#treeb'); if (!b || !lively()) return; b.firstChild.animate([0, -3, 3, -2, 2, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 700 }); const r = b.getBoundingClientRect();
  for (let i = 0; i < 26; i++) { const p = h('i', { class: 'leaf9 lb' + i % 4, style: `left:${18 + Math.random() * 64}%;top:${8 + Math.random() * 38}%` }); b.append(p); p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 110}px,${r.height * .6}px) rotate(${Math.random() * 500}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 1200, easing: 'ease-in' }).onfinish = () => p.remove(); }
}
const TROPHIES = {
  first: ['First step', 'Finish one task', c => c.tasks >= 1], ten: ['Ten done', 'Finish 10 tasks', c => c.tasks >= 10], hundred: ['A hundred', 'Finish 100 tasks', c => c.tasks >= 100], week: ['Seven in a row', 'Keep a habit for 7 days', c => c.streak >= 7], month: ['Thirty in a row', 'Keep a habit for 30 days', c => c.streak >= 30], water: ['Well watered', 'Reach your water aim 7 times', c => c.water >= 7], sleep: ['Good dreams', 'Reach your sleep aim 7 times', c => c.sleep >= 7],
  focus: ['Deep focus', 'Focus for 10 hours', c => c.focus >= 600], book: ['The end', 'Finish a book', c => c.books >= 1], books: ['Bookworm', 'Finish 5 books', c => c.books >= 5], bloom: ['In bloom', 'Reach level 5', c => c.level >= 5], goal: ['Dream come true', 'Reach a goal', c => c.goals >= 1], letter: ['Dear me', 'Write a letter to later', c => c.letters >= 1], good: ['Golden thirty', 'Have 30 good days', c => c.good >= 30]
};
function earned() {
  const D = Object.entries(S.days), g = S.targets, map = {}; S.tasks.forEach(t => { if (t.date) (map[t.date] ||= []).push(t); });
  const c = { tasks: ownDone().length, streak: Math.max(0, ...liveHabits().map(x => streak(x))), water: D.filter(([, d]) => g.water && d.water >= g.water).length, sleep: D.filter(([, d]) => g.sleep && d.sleep >= g.sleep).length, focus: D.reduce((a, [, d]) => a + (d.focus || 0), 0), books: S.books.filter(b => b.done).length, level: level().n, goals: S.goals.filter(x => x.done).length, letters: S.letters.filter(x => x.open).length, good: D.filter(([k]) => k <= today() && score(k, map[k] || []) >= GOOD).length };
  return Object.keys(TROPHIES).filter(k => TROPHIES[k][2](c));
}
function checkTrophies() { const e = earned(); if (!S.got) { S.got = e; return save(); } const fresh = e.filter(x => !S.got.includes(x)); if (!fresh.length) return; S.got.push(...fresh); save(); if (shown('trophies')) { const say = () => toast(`Trophy won: ${TROPHIES[fresh[0]][0]}. ${TROPHIES[fresh[0]][1]}.`); setTimeout(() => { celebrate(); if ($('#toast .link')) setTimeout(say, 7500); else say(); }, 250); } }
function trophyCard() { const got = S.got || [], n = Object.keys(TROPHIES).filter(k => got.includes(k)).length; return card('Trophies', { side: h('span', { class: 'hint' }, `${n} of ${Object.keys(TROPHIES).length}`) }, h('div', { class: 'trophies' }, Object.entries(TROPHIES).map(([k, t]) => { const on = got.includes(k); return h('div', { class: on ? 'on' : '', title: t[1] }, s('svg', { viewBox: '0 0 50 52', 'aria-hidden': 'true' }, s('path', { d: 'M12 6H38V20Q38 34 25 34T12 20ZM12 10H4Q4 24 14 24M38 10H46Q46 24 36 24', class: 'cup' }), s('path', { d: 'M22 33H28V41H34V47H16V41H22Z', class: 'cup' }), s('path', { d: STAR4(25, 18, 8), class: 'cst' })), h('b', {}, t[0]), h('small', {}, t[1])); }))); }

/* ---------- a quiet minute: breathing, resting your eyes, soft sounds ---------- */
let AC, noiseBuf, sound = null;
// Every sound is a long recording made here once. Its end melts into its beginning, so the loop has no seam to hear.
function seamless(secs, level, chans, make) {
  const R = AC.sampleRate, L = Math.round(secs * R), X = Math.round(1.5 * R), buf = AC.createBuffer(chans, L, R), raw = Array.from({ length: chans }, () => new Float32Array(L + X)); make(raw, R, L + X);
  let sum = 0; for (const d of raw) for (let i = 0; i < d.length; i += 7) sum += d[i] * d[i]; const k = level / Math.sqrt(sum / (chans * (L + X) / 7) || 1);
  raw.forEach((d, c) => { const o = buf.getChannelData(c); for (let i = 0; i < L; i++) { const v = i < X ? d[i] * Math.sin(i / X * Math.PI / 2) + d[L + i] * Math.cos(i / X * Math.PI / 2) : d[i]; o[i] = Math.tanh(v * k); } }); return buf;
}
const grain = () => Math.random() * 2 - 1;
function quietNoise() { return noiseBuf ||= seamless(12, .22, 1, ([d]) => { let b = 0; for (let i = 0; i < d.length; i++) d[i] = b = (b + .02 * grain()) / 1.02; }); }
const RECORDED = {
  // Soft steady rain with small separate drops, a little different in each ear.
  rain: () => seamless(20, .13, 2, (ch, R, n) => {
    const lp = 1 - Math.exp(-2 * Math.PI * 4200 / R), hp = 1 - Math.exp(-2 * Math.PI * 260 / R);
    ch.forEach((d, c) => { let a = 0, b = 0, e = 0, x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { const w = grain(); a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; e = .57 * e + w * 1.0526913; const p = (a + b + e + w * .1848) * .2; x += lp * (p - x); y += lp * (x - y); z += hp * (y - z); d[i] = (y - z) * (1 + .1 * Math.sin(i / R * .9 + c) + .07 * Math.sin(i / R * .37)); } });
    for (let q = 0; q < n / R * 45; q++) { const at = Math.floor(Math.random() * n), f = 700 + Math.random() ** 2 * 2600, tau = (.004 + Math.random() * .008) * R, v = .015 + Math.random() ** 5 * .22, pan = Math.random(), m = Math.min(n - at, Math.floor(tau * 5)), rise = .0015 * R; for (let i = 0; i < m; i++) { const u = v * Math.min(1, i / rise) * Math.exp(-i / tau) * Math.sin(2 * Math.PI * f * (1 + i / R * 4) * i / R); ch[0][at + i] += u * (1 - pan); ch[1][at + i] += u * pan; } }
  }),
  // A low, breathing fire with light crackles that come in little flurries.
  fire: () => seamless(24, .1, 2, (ch, R, n) => {
    const lp = 1 - Math.exp(-2 * Math.PI * 240 / R), hp = 1 - Math.exp(-2 * Math.PI * 45 / R), air = 1 - Math.exp(-2 * Math.PI * 1100 / R);
    ch.forEach((d, c) => { let b = 0, x = 0, z = 0, h = 0; for (let i = 0; i < n; i++) { const w = grain(), s = i / R; b = (b + .02 * w) / 1.02; x += lp * (b - x); z += hp * (x - z); h += air * (w - h); d[i] = (x - z) * 2.6 * (1 + .28 * Math.sin(s * 1.7 + c * .4) + .2 * Math.sin(s * .61)) + h * .012 * (1 + .4 * Math.sin(s * .8)); } });
    const snap = (at, v, f, tau, pan) => { const w = 2 * Math.PI * f / R, q = .965, a1 = 2 * q * Math.cos(w), a2 = q * q, m = Math.min(n - at, Math.floor(tau * 7)); let y1 = 0, y2 = 0; for (let i = 0; i < m; i++) { const y = grain() * Math.exp(-i / tau) * Math.min(1, i / 24) * .12 + a1 * y1 - a2 * y2; y2 = y1; y1 = y; const e = y * v * Math.min(1, (m - i) / 60); ch[0][at + i] += e * (1 - pan); ch[1][at + i] += e * pan; } };
    for (let s = .2; s < n / R;) { const many = Math.random() < .22 ? 3 + Math.floor(Math.random() * 6) : 1, pan = .25 + Math.random() * .5; for (let q = 0, o = 0; q < many; q++, o += .015 + Math.random() * .07) { const at = Math.floor((s + o) * R); if (at < n) snap(at, .07 + Math.random() ** 3 * .36, 900 + Math.random() * 2600, (.002 + Math.random() * .006) * R, pan); } if (Math.random() < .08) snap(Math.floor(s * R), .32, 320 + Math.random() * 260, .014 * R, pan); s += .06 - Math.log(1 - Math.random()) * .3; }
  })
};
const recorded = {};
const SOUNDS = { rain: 'Rain', fire: 'Fireside', sea: 'Waves', wind: 'Winter wind', bells: 'Bells' };
function playSound(k) {
  if (sound) { const o = sound; sound = null; clearInterval(o.timer); o.out.gain.setTargetAtTime(0, AC.currentTime, .22); setTimeout(() => { o.nodes.forEach(n => { try { n.stop(); } catch (_) { } }); o.out.disconnect(); }, 1600); if (o.k === k) return render(); }
  try { AC ||= new AudioContext({ latencyHint: 'playback' }); AC.resume(); } catch (_) { return toast('This browser cannot play sounds.'); }
  const out = AC.createGain(), nodes = []; out.gain.value = 0; out.connect(AC.destination); out.gain.setTargetAtTime(.5, AC.currentTime, .8);
  const hiss = (type, f, vol, rate = 1) => { const n = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); n.buffer = quietNoise(); n.loop = true; n.playbackRate.value = rate; q.type = type; q.frequency.value = f; g.gain.value = vol; n.connect(q).connect(g).connect(out); n.start(); nodes.push(n); return { q, g }; }, swell = (param, hz, depth) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g).connect(param); o.start(); nodes.push(o); };
  let timer; if (RECORDED[k]) { const n = AC.createBufferSource(); n.buffer = recorded[k] ||= RECORDED[k](); n.loop = true; n.connect(out); n.start(); nodes.push(n); }
  if (k === 'sea') { const w = hiss('lowpass', 700, .7, 1.4); swell(w.g.gain, .11, .5); swell(w.q.frequency, .11, 420); } if (k === 'wind') { const w = hiss('bandpass', 420, 1.5); w.q.Q.value = 2.5; swell(w.q.frequency, .07, 210); swell(w.g.gain, .13, .6); }
  if (k === 'bells') timer = setInterval(() => { if (Math.random() < .3) return; const f = [523.25, 587.33, 659.25, 783.99, 880, 1046.5][Math.floor(Math.random() * 6)], t = AC.currentTime; for (const [m, v] of [[1, .16], [2.76, .05], [5.4, .02]]) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + 3.4 / m ** .4); o.connect(g).connect(out); o.start(t); o.stop(t + 3.6); } }, 900);
  sound = { k, out, nodes, timer }; render();
}
const soundPicker = () => h('div', { class: 'choice sounds', role: 'group', 'aria-label': 'Soft sounds' }, Object.entries(SOUNDS).map(([k, n]) => h('button', { type: 'button', id: 'sd-' + k, 'aria-pressed': String(sound?.k === k), onclick: () => playSound(k) }, n)));
function breatheCard() {
  const b = ui.breath, len = ui.breathLen || 1, t = b ? (Date.now() - b.start) / 1000 : 0;
  return card('A quiet minute', { class: 'brc' }, h('button', { type: 'button', id: 'breathe', class: 'breathe' + (b ? ' go' : ''), style: `--b:${-t.toFixed(2)}s`, onclick: () => { ui.breath = b ? null : { start: Date.now(), len }; render(); } }, h('span', { class: 'bpet' }, [0, 1, 2, 3, 4, 5, 6, 7].map(i => h('i', { style: `--a:${i * 45}deg` }))), h('b', { id: 'btxt' }, b ? 'Breathe in' : 'Begin')), h('p', { class: 'hint mid2', id: 'bleft' }, b ? ' ' : 'In for 4 seconds, out for 6.'), choice('br', [[1, '1 min'], [3, '3 min'], [5, '5 min'], [10, '10 min']], len, v => { ui.breathLen = v; ui.breath = null; render(); }, 'How long'),
    h('h3', { class: 'sh3' }, 'Soft sounds'), soundPicker(), h('div', { class: 'row mid', style: 'margin-top:14px' }, h('button', { type: 'button', class: 'quiet', id: 'gaze', onclick: lookAway }, 'Rest your eyes for 20 seconds')));
}
function nookTick() {
  const bn = $('#bn'); if (bn && !S.sky && phaseNow() !== bn.dataset.ph) paintSky(bn);
  if (document.documentElement.hasAttribute('data-dark') !== wantsDark()) applyTheme();
  const b = ui.breath; if (b) { const t = (Date.now() - b.start) / 1000, left = b.len * 60 - t; if (left <= 0) { ui.breath = null; if (ui.view === 'nook') render(); toast('Lovely. Carry that calm with you.'); } else if ($('#btxt')) { $('#btxt').textContent = t % 10 < 4 ? 'Breathe in' : 'Breathe out'; $('#bleft').textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')} left`; } }
}
function lookAway() {
  const n = h('b', {}, '20'), end = Date.now() + 20000, dlg = h('dialog', { class: 'fly gazer', 'aria-label': 'Look far away' }, h('p', {}, 'Look far away'), h('span', {}, 'Something at least six metres off. Let your eyes soften.'), n, h('button', { type: 'button', class: 'quiet', onclick: () => stop() }, 'Stop')); let iv;
  const stop = () => { clearInterval(iv); document.documentElement.classList.remove('gaze'); dlg.close(); dlg.remove(); $('#gaze')?.focus({ preventScroll: true }); }; iv = setInterval(() => { const l = Math.ceil((end - Date.now()) / 1000); if (l <= 0) { stop(); toast('Your eyes thank you.'); } else n.textContent = l; }, 200);
  dlg.addEventListener('cancel', e => { e.preventDefault(); stop(); }); document.documentElement.classList.add('gaze'); document.body.append(dlg); dlg.showModal();
}

/* ---------- a handwritten page ---------- */
function sketchCard() {
  const k = ui.inkDay ||= today(), W = 1000, H = 640, cv = h('canvas', { width: W, height: H, class: 'inkc', 'aria-label': 'Drawing page. Draw with a pen, finger or mouse.' }), x = cv.getContext('2d'), pen = ui.pen ||= { c: 0, w: 5 }; x.lineCap = x.lineJoin = 'round';
  const stroke = q => { x.strokeStyle = INKS[q[0]] || INKS[0]; x.lineWidth = q[1]; x.beginPath(); x.moveTo(q[2], q[3]); if (q.length < 6) x.lineTo(q[2] + .1, q[3]); for (let i = 4; i < q.length; i += 2) { const mx = (q[i - 2] + q[i]) / 2, my = (q[i - 1] + q[i + 1]) / 2; x.quadraticCurveTo(q[i - 2], q[i - 1], mx, my); } if (q.length >= 6) x.lineTo(q.at(-2), q.at(-1)); x.stroke(); }, all = () => { x.clearRect(0, 0, W, H); (peek(k).ink || []).forEach(stroke); }; let cur = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)]; };
  cv.addEventListener('pointerdown', e => { if ((peek(k).ink || []).reduce((a, q) => a + q.length, 0) > 40000) return toast('This page is full. Tomorrow has a fresh one.'); e.preventDefault(); cv.setPointerCapture(e.pointerId); dragging = true; cur = [pen.c, pen.w, ...pt(e)]; all(); stroke(cur); });
  cv.addEventListener('pointermove', e => { if (!cur || cur.length > 5900) return; const all9 = e.getCoalescedEvents?.() || []; for (const q of all9.length ? all9 : [e]) { const [a, b] = pt(q); if (Math.abs(a - cur.at(-2)) + Math.abs(b - cur.at(-1)) > 3) cur.push(a, b); } all(); stroke(cur); });
  const done = () => { if (!cur) return; dragging = false; (day(k).ink ||= []).push(cur); cur = null; hideUndo(); save(); all(); }; cv.addEventListener('pointerup', done); cv.addEventListener('pointercancel', done); all();
  return card('Handwritten page', { side: h('div', { class: 'row' }, iconBtn('left', 'Earlier page', () => { ui.inkDay = add(k, -1); render(); }, { id: 'ik1' }), h('small', {}, k === today() ? 'Today' : fmt(k, { month: 'short', day: 'numeric' })), k < today() && iconBtn('right', 'Later page', () => { ui.inkDay = add(k, 1); render(); }, { id: 'ik2' })) }, h('div', { class: 'paper' }, cv),
    h('div', { class: 'row pens' }, INKS.map((c, i) => h('button', { type: 'button', id: 'pn' + i, class: 'pen', style: `--c:${c}`, 'aria-label': ['Wine', 'Red', 'Gold', 'Blue', 'Violet'][i] + ' ink', 'aria-pressed': String(pen.c === i), onclick: () => { pen.c = i; render(); } })), h('button', { type: 'button', class: 'mini', id: 'pnw', onclick: () => { pen.w = pen.w === 5 ? 14 : 5; render(); } }, pen.w === 5 ? 'Fine' : 'Broad'), h('button', { type: 'button', class: 'mini', id: 'pnu', onclick: () => { const d = peek(k); if (d.ink?.length) commit(() => { d.ink.pop(); if (!d.ink.length) delete d.ink; }); } }, 'Undo'), h('button', { type: 'button', class: 'mini', onclick: () => { if (peek(k).ink) undoable('Page cleared.', () => delete day(k).ink); } }, 'Clear')));
}

/* ---------- letters, countdowns, money ---------- */
function readLetter(l) { dialog(l.to ? `Dear ${l.to}` : `From ${fmt(l.written, { month: 'long', day: 'numeric', year: 'numeric' })}`, close => [h('p', { class: 'ltext' }, l.text), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', onclick: () => { close(); undoable('Letter removed.', () => S.letters = S.letters.filter(x => x.id !== l.id)); } }, 'Remove'), h('button', { type: 'button', class: 'main', onclick: close }, 'Keep it'))]); Scene.burst(innerWidth / 2, innerHeight / 3, 30); }
const nextCount = () => S.counts.filter(c => c.date >= today()).sort((a, b) => a.date < b.date ? -1 : 1);
function countCard() {
  const l = nextCount(), past = S.counts.filter(c => c.date < today()); let name = ui.drafts.cn || '';
  return card('Countdowns', {}, l.map((c, i) => { const n = between(today(), c.date); return h('div', { class: 'count1', style: `--c:${TINTS[(i * 2 + 5) % 6]}` }, h('div', {}, h('b', {}, c.name), h('small', {}, fmt(c.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))), h('div', { class: 'cn' }, n ? [h('b', {}, n), h('small', {}, n === 1 ? 'day' : 'days')] : h('b', {}, 'Today')), iconBtn('x', 'Remove ' + c.name, () => undoable('Countdown removed.', () => S.counts = S.counts.filter(x => x.id !== c.id)))); }), past.length > 0 && h('p', { class: 'hint' }, `${plural(past.length, 'day')} you waited for came true. `, h('button', { type: 'button', class: 'link', onclick: () => undoable('Past countdowns cleared.', () => S.counts = S.counts.filter(c => c.date >= today())) }, 'Clear')), !S.counts.length && h('p', { class: 'hint' }, 'A trip, a birthday, the first day of something new.'),
    h('form', { class: 'cadd', onsubmit: e => { e.preventDefault(); name = (ui.drafts.cn || '').trim(); const d = $('#cd').value; if (!name) return $('#cn').focus(); if (!d) return $('#cd').focus(); if (d < today()) return toast('Choose today or a later day.'); ui.drafts.cn = ''; commit(() => S.counts.push({ id: uid(), name: name.slice(0, 80), date: d })); } }, draft('cn', { 'aria-label': 'What are you counting down to?', placeholder: 'What are you waiting for?', maxlength: 80 }), h('input', { type: 'date', id: 'cd', 'aria-label': 'Its date', min: today() }), h('button', { class: 'ib', 'aria-label': 'Add countdown' }, icon('plus'))));
}
const cash = n => S.money.cur + n.toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
function moneyCard() {
  const M = S.money, mo = ui.month ||= today().slice(0, 7), it = M.items.filter(x => x.date.slice(0, 7) === mo).sort((a, b) => a.date < b.date ? 1 : -1), sum = k => it.filter(x => x.kind === k).reduce((a, x) => a + x.amt, 0), out = sum('out'), bar = h('i', { class: M.limit && out > M.limit ? 'over1' : '' }), kind = ui.kind || 'out', hop = n => { const d = date(mo + '-01'); ui.month = key(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7); render(); };
  if (M.limit) glide('money' + mo, Math.min(1, out / M.limit), v => bar.style.transform = `scaleX(${v})`);
  return card('Money', { side: h('div', { class: 'row' }, iconBtn('left', 'Earlier month', () => hop(-1), { id: 'mo1' }), h('small', {}, fmt(mo + '-01', { month: 'long', year: mo.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' })), iconBtn('right', 'Later month', () => hop(1), { id: 'mo2' })) }, h('div', { class: 'cash' }, [['Spent', out], ['Came in', sum('in')], ['Saved', sum('save')]].map(([n, v]) => h('div', {}, h('b', {}, cash(v)), h('span', {}, n)))), M.limit > 0 && [h('div', { class: 'meter' }, bar), h('p', { class: 'hint' }, out <= M.limit ? `${cash(M.limit - out)} left of ${cash(M.limit)} this month.` : `${cash(out - M.limit)} over your ${cash(M.limit)} for this month.`)],
    h('form', { class: 'madd', onsubmit: e => { e.preventDefault(); const a = parseFloat((ui.drafts.ma || '').replace(/,/g, '')); if (!(a > 0)) return $('#ma').focus(); const note = (ui.drafts.mn || '').trim().slice(0, 80); ui.drafts.ma = ui.drafts.mn = ''; const at = mo === today().slice(0, 7) ? today() : mo + '-01'; if (kind === 'save') Scene.burst(innerWidth * .7, innerHeight / 2, 24); commit(() => S.money.items.push({ id: uid(), date: at, amt: Math.round(a * 100) / 100, kind, note })); } }, choice('mk', [['out', 'Spent'], ['in', 'Came in'], ['save', 'Saved']], kind, v => { ui.kind = v; render(); }, 'Kind'), h('div', { class: 'mrow' }, draft('ma', { 'aria-label': 'Amount', placeholder: M.cur + ' 0', inputmode: 'decimal', maxlength: 14 }), draft('mn', { 'aria-label': 'What for', placeholder: 'What for?', maxlength: 80 }), h('button', { class: 'ib', 'aria-label': 'Add amount' }, icon('plus')))),
    it.length > 0 && h('ul', { class: 'list mlist', 'data-keep': 'money' }, it.map(x => h('li', { class: 'task' }, h('small', {}, fmt(x.date, { month: 'short', day: 'numeric' })), h('span', { class: 'tx', style: 'flex:1' }, x.note || { out: 'Spent', in: 'Came in', save: 'Saved' }[x.kind]), h('b', { class: 'k' + x.kind }, (x.kind === 'out' ? '−' : '+') + cash(x.amt)), iconBtn('x', 'Remove', () => undoable('Removed.', () => S.money.items = S.money.items.filter(y => y.id !== x.id)))))), h('div', { class: 'grid2 mset' }, field('Monthly limit', h('input', { type: 'number', id: 'mlim', min: 0, value: M.limit || '', placeholder: 'None', onchange: e => commit(() => S.money.limit = Math.max(0, +e.target.value || 0)) })), field('Currency', h('input', { id: 'mcur', maxlength: 4, value: M.cur, onchange: e => commit(() => S.money.cur = e.target.value.trim() || homeCurrency()) }))));
}
function viewNook() {
  const o = f => shown(f), cols = [[o('tree') && treeCard(), o('songs') && songCard()], [o('breathe') && breatheCard(), o('sketch') && sketchCard()], [o('trophies') && trophyCard()]].map(c => c.filter(Boolean)).filter(c => c.length);
  return [h('div', { class: 'head' }, h('h1', {}, 'Nook')), o('library') && libraryCard(), o('watch') && watchCard(), cols.length > 0 && h('div', { class: 'cols care nookc', style: `--n:${cols.length}` }, cols.map(c => h('div', { class: 'col' }, c)))].filter(Boolean);
}

/* ---------- extra looks at the year ---------- */
function yearExtras() {
  const now = today(), map = {}; S.tasks.forEach(t => { if (t.date) (map[t.date] ||= []).push(t); });
  const W = 38, first = add(monday(now), -7 * (W - 1)), cells = Array.from({ length: W * 7 }, (_, i) => { const k = add(first, i); return { k, v: k <= now ? score(k, map[k] || []) || 0 : null }; });
  const mo = ui.hm ||= now.slice(0, 7), a = mo + '-01', n = new Date(+mo.slice(0, 4), +mo.slice(5), 0).getDate(), ds = Array.from({ length: n }, (_, i) => add(a, i)), hs = S.habits.filter(x => x.from <= ds.at(-1) && (!x.until || x.until > a)), hop = q => { const d = date(a); ui.hm = key(new Date(d.getFullYear(), d.getMonth() + q, 1)).slice(0, 7); render(); };
  const rec = ds.filter(k => S.days[k] && k <= now), nights = rec.filter(k => peek(k).sleep), best = hs.map(x => [ds.filter(k => peek(k).habits[x.id]).length, x.name]).sort((p, q) => q[0] - p[0])[0], spent = S.money.items.filter(x => x.date.slice(0, 7) === mo && x.kind === 'out').reduce((p, x) => p + x.amt, 0);
  const facts = [['Good days', ds.filter(k => k <= now && score(k, map[k] || []) >= GOOD).length], ['Tasks done', ds.reduce((p, k) => p + (map[k] || []).filter(t => t.done && !t.cal).length, 0)], ['Sleep a night', nights.length ? hours(Math.round(nights.reduce((p, k) => p + peek(k).sleep, 0) / nights.length * 10) / 10) : 'None yet'], ['Pages read', ds.reduce((p, k) => p + (peek(k).read || 0), 0)], ['Books finished', S.books.filter(b => b.done?.slice(0, 7) === mo).length], best?.[0] && ['Strongest habit', best[1]], spent > 0 && ['Spent', cash(spent)]].filter(Boolean);
  const side = h('div', { class: 'row' }, iconBtn('left', 'Earlier month', () => hop(-1), { id: 'hm1' }), h('small', {}, fmt(a, { month: 'long', year: 'numeric' })), iconBtn('right', 'Later month', () => hop(1), { id: 'hm2' }));
  return h('div', { class: 'yearx' }, card('Consistency, last 38 weeks', {}, h('div', { class: 'heatw' }, s('svg', { class: 'heat', viewBox: `0 0 ${W * 16} 112`, role: 'img', 'aria-label': 'How full each day was over 38 weeks' }, cells.map((c, i) => c.v != null && s('rect', { x: Math.floor(i / 7) * 16, y: i % 7 * 16, width: 13, height: 13, rx: 3.5, class: c.v ? 'hot' : 'cold', style: `--v:${(.2 + c.v * .8).toFixed(2)};--w:${Math.floor(i / 7)}`, onclick: () => { ui.day = c.k; ui.view = 'today'; ui.enter = true; render(); scrollTo(0, 0); } }, s('title', {}, `${longDate(c.k)}: ${Math.round(c.v * 100)}%`))))), h('p', { class: 'hint' }, 'Tap a day to open it.')),
    h('div', { class: 'cols two2' }, card('Month of habits', { side }, hs.length ? h('div', { class: 'mgrid', 'data-keep': 'mgrid' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), ds.map(k => h('th', { class: k === now ? 'nowt' : '' }, +k.slice(8))))), h('tbody', {}, hs.map((x, i) => h('tr', { style: `--c:${TINTS[i % 6]}` }, h('th', {}, x.name), ds.map(k => h('td', {}, h('i', { class: peek(k).habits[x.id] ? 'on' : k > now || k < x.from || !x.days.includes(dow(k)) ? 'off' : '' })))))))) : h('p', { class: 'hint' }, 'No habits in this month.')), card('Looking back', {}, h('p', { class: 'hint' }, fmt(a, { month: 'long', year: 'numeric' })), h('dl', {}, facts.map(([p, q]) => h('div', {}, h('dt', {}, p), h('dd', {}, q)))))));
}

/* ---------- calendar files ---------- */
const zoneFmt = {};
function inZone(y, m, d, H, M, tz) {
  const want = Date.UTC(y, m - 1, d, H, M); if (!tz) return new Date(y, m - 1, d, H, M);
  try { const f = zoneFmt[tz] ||= new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }); let t = want; for (let i = 0; i < 2; i++) { const p = Object.fromEntries(f.formatToParts(t).map(x => [x.type, +x.value])); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); } return new Date(t); } catch (_) { return new Date(y, m - 1, d, H, M); }
}
function readCalendar(text, name) {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), evs = []; let e = null, depth = 0, title = '';
  for (const l of lines) { const i = l.search(/:(?=(?:[^"]*"[^"]*")*[^"]*$)/); if (i < 0) continue; const [K, ...ps] = l.slice(0, i).split(';'), v = l.slice(i + 1), k = K.toUpperCase(); if (k === 'BEGIN') { if (v === 'VEVENT') { e = { ex: [] }; depth = 0; } else if (e) depth++; continue; } if (k === 'END') { if (v === 'VEVENT' && e) { evs.push(e); e = null; } else if (e) depth--; continue; } if (k === 'X-WR-CALNAME') title = v; if (!e || depth) continue; const pr = Object.fromEntries(ps.map(q => { const [a, b] = q.split('='); return [a.toUpperCase(), (b || '').replace(/"/g, '')]; })); if (k === 'EXDATE') e.ex.push(...v.split(',').map(q => q.slice(0, 8))); else if (['DTSTART', 'DTEND', 'RECURRENCE-ID'].includes(k)) e[k] = { v, tz: v.endsWith('Z') ? 'UTC' : pr.TZID || '' }; else if (['SUMMARY', 'RRULE', 'UID', 'STATUS', 'DURATION'].includes(k)) e[k] = v; }
  if (!/BEGIN:VCALENDAR/i.test(text)) throw 0; const src = 'cal:' + (title || name).slice(0, 50), from = add(today(), -31), to = add(today(), 400), out = [], un = q => (q || 'Event').replace(/\\n/gi, ' ').replace(/\\(.)/g, '$1').trim().slice(0, 400) || 'Event', parts = q => { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/.exec(q); return m && m.slice(1).map(x => x == null ? null : +x); };
  const moved = {}; evs.forEach(q => { if (q['RECURRENCE-ID'] && q.UID) (moved[q.UID] ||= new Set()).add(q['RECURRENCE-ID'].v.slice(0, 8)); });
  for (const q of evs) {
    const a = q.DTSTART && parts(q.DTSTART.v); if (!a || q.STATUS === 'CANCELLED') continue; const [y, m, d, H, M] = a, timed = H != null, tz = q.DTSTART.tz, start = timed ? inZone(y, m, d, H, M, tz) : new Date(y, m - 1, d), b = q.DTEND && parts(q.DTEND.v); let dur = 60, span = 1;
    if (b) { if (timed && b[3] != null) dur = clamp(Math.round((inZone(...b, q.DTEND.tz) - start) / 6e4), 15, 1440); else span = clamp(Math.round((new Date(b[0], b[1] - 1, b[2]) - new Date(y, m - 1, d)) / 864e5), 1, 60); } else if (q.DURATION) { const r = /P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(q.DURATION); if (r) dur = clamp((+r[1] || 0) * 1440 + (+r[2] || 0) * 60 + (+r[3] || 0) || 60, 15, 1440); }
    const put = (Y, Mo, Da) => { const t = timed ? inZone(Y, Mo, Da, H, M, tz) : new Date(Y, Mo - 1, Da); for (let i = 0; i < span; i++) { const k = add(key(t), i); if (k >= from && k <= to && out.length < 1500) out.push({ id: uid() + out.length, text: un(q.SUMMARY), date: k, time: timed ? hhmm(t.getHours() * 60 + t.getMinutes()) : null, dur, done: false, top: false, step: null, cal: src }); } };
    if (!q.RRULE) { put(y, m, d); continue; }
    const R = Object.fromEntries(q.RRULE.split(';').map(x => x.split('='))), iv = Math.max(1, +R.INTERVAL || 1), until = R.UNTIL ? R.UNTIL.slice(0, 8) : '99999999', cap = +R.COUNT || 1e9, by = R.BYDAY ? R.BYDAY.split(',').map(x => [parseInt(x) || 0, ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'].indexOf(x.slice(-2))]) : null, md = R.BYMONTHDAY ? R.BYMONTHDAY.split(',').map(Number) : null, skip = new Set([...q.ex, ...(moved[q.UID] || [])]), k0 = key(new Date(y, m - 1, d)), m0 = monday(k0), wd = dow(k0), mon = R.BYMONTH ? R.BYMONTH.split(',').map(Number) : null; let c = 0;
    for (let k = k0, i = 0; k <= to && i < 20000 && c < cap; k = add(k, 1), i++) {
      const K = k.replace(/-/g, ''); if (K > until) break; const [Y, Mo, Da] = k.split('-').map(Number), w = dow(k), last = new Date(Y, Mo, 0).getDate(), nth = () => by.some(([n, x]) => x === w && (!n || (n > 0 ? Math.ceil(Da / 7) === n : Math.ceil((last - Da + 1) / 7) === -n))), monthday = () => md ? md.some(x => x === Da || x < 0 && last + x + 1 === Da) : by ? nth() : Da === d; let ok = false;
      if (R.FREQ === 'DAILY') ok = i % iv === 0 && (!by || by.some(x => x[1] === w)) && (!mon || mon.includes(Mo)); else if (R.FREQ === 'WEEKLY') ok = Math.round(between(m0, monday(k)) / 7) % iv === 0 && (by ? by.some(x => x[1] === w) : w === wd); else if (R.FREQ === 'MONTHLY') ok = ((Y - y) * 12 + Mo - m) % iv === 0 && monthday(); else if (R.FREQ === 'YEARLY') ok = (Y - y) % iv === 0 && (mon ? mon.includes(Mo) : Mo === m) && monthday();
      if (ok) { c++; if (!skip.has(K)) put(Y, Mo, Da); }
    }
  }
  return { src, out };
}
function calendarCard() {
  const src = [...new Set(S.tasks.filter(t => t.cal).map(t => t.cal))];
  return card('Calendar', {}, h('p', {}, 'Bring in events from Google, Apple or Outlook with a calendar file, ending in .ics. Bring in a newer file from the same calendar to refresh it. A file of your own tasks holds repeating ones for the next six weeks.'), src.map(c => h('div', { class: 'row between' }, h('span', { class: 'tx' }, `${c.slice(4)}, ${plural(S.tasks.filter(t => t.cal === c).length, 'event')}`), h('button', { type: 'button', class: 'mini', onclick: () => undoable('Calendar removed.', () => S.tasks = S.tasks.filter(t => t.cal !== c)) }, 'Remove'))), h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', onclick: () => $('#ics').click() }, 'Bring in a calendar'), h('button', { type: 'button', class: 'quiet', id: 'icsout', onclick: sendCalendar }, 'Save my tasks as a calendar file')),
    h('input', { type: 'file', id: 'ics', hidden: true, accept: '.ics,text/calendar', 'aria-label': 'Calendar file', onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const { src: c, out } = readCalendar(await f.text(), f.name.replace(/\.ics$/i, '')); if (!out.length) return toast('That calendar has no events in the coming year.'); undoable(`${plural(out.length, 'event')} brought in from ${c.slice(4)}.`, () => S.tasks = S.tasks.filter(t => t.cal !== c).concat(out)); } catch (_) { toast('That is not a calendar file. Choose one ending in .ics.'); } } }));
}
function calendarText() {
  const z = q => q.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), p = k => k.replace(/-/g, ''), st = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Little Lantern//EN', ...S.tasks.filter(t => t.date && !t.cal && !t.done).flatMap(t => { const e = t.time && new Date(date(t.date).getTime() + (mins(t.time) + t.dur) * 6e4); return ['BEGIN:VEVENT', `UID:${t.id}@moonlit`, `DTSTAMP:${st}`, t.time ? `DTSTART:${p(t.date)}T${t.time.replace(':', '')}00` : `DTSTART;VALUE=DATE:${p(t.date)}`, t.time ? `DTEND:${p(key(e))}T${hhmm(e.getHours() * 60 + e.getMinutes()).replace(':', '')}00` : `DTEND;VALUE=DATE:${p(add(t.date, 1))}`, `SUMMARY:${z(t.text)}`, 'END:VEVENT']; }), 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
function sendCalendar() { const a = h('a', { href: URL.createObjectURL(new Blob([calendarText()], { type: 'text/calendar' })), download: `little-lantern-calendar.ics` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Calendar file sent to your Downloads folder.'); }
