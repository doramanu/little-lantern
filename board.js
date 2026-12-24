'use strict';
/* Brainstorm boards: endless pages for free-hand designs, mirror patterns, shapes, notes and connections.
   The planner itself keeps only each board's name. The drawing lives in the larger store, next to the pictures. Loaded before app.js; it only defines things. */

Object.assign(PATHS_MORE, {
  undo: 'M9 6L4.500 10.500 9 15M5 10.500h9a5 5 0 0 1 0 10h-3', redo: 'M15 6l4.500 4.500L15 15M19 10.500h-9a5 5 0 0 0 0 10h3',
  bmove: 'M6 4l12 7-5.500 1.500L10 18z', bhand: 'M12 3v18M3 12h18M12 3l-2.500 2.500M12 3l2.500 2.500M12 21l-2.500-2.500M12 21l2.500-2.500M3 12l2.500-2.500M3 12l2.500 2.500M21 12l-2.500-2.500M21 12l-2.500 2.500',
  bpen: 'M4 20c1-5 2-7 4-9l7-7 5 5-7 7c-2 2-4 3-9 4zM13 6l5 5', berase: 'M4 15l9-10 7 6-8 9H8zM9 10l7 6M12 20h8', bshape: 'M4 4h9v9H4zM16 10.500a5 5 0 1 1-5 5', bnote: 'M5 4h14v10l-5 6H5zM14 20v-6h5M8 8.500h8M8 12h5', btext: 'M5 6.500V4h14v2.500M12 4v16M9 20h6', blink: 'M7 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM17 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM9 9l6 6',
  bfit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', bsave: 'M12 4v11M7.500 11L12 15.500 16.500 11M5 20h14', bcopy: 'M8 8h12v12H8zM16 8V4H4v12h4'
});
const SHEETS = { plain: 'Plain', dots: 'Dots', grid: 'Squares', night: 'Night sky' }, BINKS = ['auto', '#d9485c', '#e8833a', '#e0aa2f', '#5a9e6f', '#2f8f9d', '#3f74c7', '#8257c2', '#d66a9f', '#8a5a3c', '#8b8b94', '#ffffff'];
const NOTES9 = ['#fff1a8', '#ffd3dc', '#d5efd8', '#cfe6fb', '#e5d7fa', '#ffdfbf'], BPENS = { pen: 'Pen', brush: 'Brush', mark: 'Marker', glow: 'Glow' }, BSHAPES = { line: 'Line', arrow: 'Arrow', box: 'Box', oval: 'Circle', tri: 'Triangle', star: 'Star', heart: 'Heart' }, MIRRORS = [[0, 'No mirror'], [1, 'Mirror'], [4, '4 petals'], [6, '6 petals'], [8, '8 petals'], [12, '12 petals']];
const BTOOLS = [['move', 'Choose and move', 'bmove'], ['hand', 'Move the page', 'bhand'], ['pen', 'Draw', 'bpen'], ['erase', 'Eraser', 'berase'], ['shape', 'Shapes', 'bshape'], ['note', 'Note', 'bnote'], ['text', 'Text', 'btext'], ['link', 'Connect', 'blink']];
const boardKey = id => 'board:' + id, THUMBS = new Map();
const boardSaved = (o, { str, isDay, arr }) => ({ boards: arr(o.boards).filter(x => typeof x.id === 'string' && /^[\w-]{1,40}$/.test(x.id)).slice(0, 100).map(x => ({ id: x.id, name: str(x.name, 80) || 'Brainstorm', at: isDay(x.at) ? x.at : today(), words: str(x.words, 4000) })) });

/* ---------- keeping boards ---------- */
// Anything read back, from this device or a backup file, is checked piece by piece.
function cleanBoard(r) {
  const o = r && typeof r === 'object' ? r : {}, N = (v, d = 0) => Number.isFinite(v) ? clamp(v, -1e7, 1e7) : d, C = v => v === 'auto' || typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : 'auto', I = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v), items = [];
  for (const x of Array.isArray(o.items) ? o.items : []) {
    if (!x || typeof x !== 'object' || !I(x.id)) continue; const b = { id: x.id, t: x.t, z: N(x.z), c: C(x.c) }, w = clamp(N(x.w, 3), .001, 5000);
    if (x.t === 'pen') { const k = BPENS[x.k] ? x.k : 'pen', n = k === 'brush' ? 3 : 2, p = (Array.isArray(x.p) ? x.p : []).map(v => N(v)); p.length -= p.length % n; if (p.length >= n) items.push({ ...b, k, w, p, m: MIRRORS.some(q => q[0] === x.m) ? x.m : 0, cx: N(x.cx), cy: N(x.cy) }); }
    else if (BSHAPES[x.t]) items.push({ ...b, w, f: !!x.f, x: N(x.x), y: N(x.y), X: N(x.X), Y: N(x.Y) });
    else if (x.t === 'note') items.push({ ...b, c: C(x.c) === 'auto' ? NOTES9[0] : x.c, x: N(x.x), y: N(x.y), X: N(x.X), Y: N(x.Y), o: !!x.o, s: clamp(N(x.s, 20), .01, 5000), v: String(x.v ?? '').slice(0, 2000) });
    else if (x.t === 'text' && x.v) items.push({ ...b, x: N(x.x), y: N(x.y), s: clamp(N(x.s, 26), .01, 5000), v: String(x.v).slice(0, 2000) });
    else if (x.t === 'link' && I(x.a) && I(x.b)) items.push({ ...b, w, a: x.a, b: x.b });
  }
  return { paper: SHEETS[o.paper] ? o.paper : 'dots', items, made: N(o.made), thumb: typeof o.thumb === 'string' && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(o.thumb) ? o.thumb : '' };
}
const readBoard = id => Vault.run('readonly', o => o.get(boardKey(id)));
// Only the pieces that changed are written, so the same board open in two windows keeps the work of both.
async function keepBoard(id, changes, extra) {
  const db = await Vault.open(); return new Promise((ok, no) => {
    const t = db.transaction('keep', 'readwrite'), o = t.objectStore('keep'), q = o.get(boardKey(id)); t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error);
    q.onsuccess = () => { const r = q.result || { items: [], made: Date.now() }, m = new Map(r.items.map(x => [x.id, x])); for (const [k, v] of changes) if (v) m.set(k, v); else m.delete(k); o.put({ ...r, ...extra, items: [...m.values()] }, boardKey(id)); };
  });
}
async function boardsOut() { const o = {}; for (const b of S.boards) try { const r = await readBoard(b.id); if (r) o[b.id] = r; } catch (_) { } return o; }
async function boardsIn(o) { const l = Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => /^[\w-]{1,40}$/.test(k)); if (!l.length) return 0; await Vault.run('readwrite', q => { l.forEach(([k, v]) => q.put({ ...cleanBoard(v), made: Date.now() }, boardKey(k))); return q.count(); }); THUMBS.clear(); return l.length; }
// Boards deleted in an earlier visit are cleared out at a later start, so Undo always works.
async function sweepBoards() {
  if (loadWarning || locked || !S.started || !Object.keys(S.days).length) return; const live = new Set(S.boards.map(b => boardKey(b.id))), keys = (await Vault.run('readonly', o => o.getAllKeys())).filter(k => String(k).startsWith('board:') && !live.has(k));
  for (const k of keys) { const r = await Vault.run('readonly', o => o.get(k)); if (!(Date.now() - (r?.made || 0) < 864e5)) await Vault.run('readwrite', o => o.delete(k)); }
}

/* ---------- drawing the pieces ---------- */
const PATH9 = new WeakMap(), BOX9 = new WeakMap(), step9 = it => it.k === 'brush' ? 3 : 2, hex2 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), paler = (c, f) => '#' + hex2(c).map(v => Math.round(v + (255 - v) * f).toString(16).padStart(2, '0')).join('');
const inkOf = (c, dark) => c === 'auto' ? dark ? '#f8ecd9' : '#2b2233' : c;
function pathOf(it) {
  let P = PATH9.get(it); if (P) return P; P = new Path2D(); const p = it.p;
  if (it.t === 'pen' && it.k === 'brush') {
    const n = p.length / 3, L = [], R = []; if (n === 1) { P.arc(p[0], p[1], Math.max(p[2] / 2, .01), 0, 7); PATH9.set(it, P); return P; }
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], d = Math.hypot(dx, dy) || 1, w = p[i * 3 + 2] / 2, x = p[i * 3], y = p[i * 3 + 1]; L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]); }
    const run = l => { for (let i = 1; i < l.length; i++) P.quadraticCurveTo(l[i - 1][0], l[i - 1][1], (l[i - 1][0] + l[i][0]) / 2, (l[i - 1][1] + l[i][1]) / 2); P.lineTo(...l.at(-1)); }; R.reverse(); P.moveTo(...L[0]); run(L); P.lineTo(...R[0]); run(R); P.closePath();
    for (const i of [0, n - 1]) { P.moveTo(p[i * 3] + p[i * 3 + 2] / 2, p[i * 3 + 1]); P.arc(p[i * 3], p[i * 3 + 1], p[i * 3 + 2] / 2, 0, 7); }
  } else if (it.t === 'pen') { P.moveTo(p[0], p[1]); if (p.length < 6) P.lineTo(p.at(-2) + it.w * .01, p.at(-1)); else { for (let i = 4; i < p.length; i += 2) P.quadraticCurveTo(p[i - 2], p[i - 1], (p[i - 2] + p[i]) / 2, (p[i - 1] + p[i + 1]) / 2); P.lineTo(p.at(-2), p.at(-1)); } }
  else {
    const { x, y, X, Y } = it, w = X - x, H = Y - y, mx = (x + X) / 2, my = (y + Y) / 2;
    if (it.t === 'line' || it.t === 'arrow') { P.moveTo(x, y); P.lineTo(X, Y); if (it.t === 'arrow') { const a = Math.atan2(H, w), l = Math.min(Math.hypot(w, H) * .4, it.w * 5 + 6 * Math.min(1, it.w)); for (const q of [2.6, -2.6]) { P.moveTo(X, Y); P.lineTo(X + Math.cos(a + q) * l, Y + Math.sin(a + q) * l); } } }
    if (it.t === 'box') P.rect(x, y, w, H); if (it.t === 'oval') P.ellipse(mx, my, Math.abs(w / 2), Math.abs(H / 2), 0, 0, 7); if (it.t === 'tri') { P.moveTo(mx, y); P.lineTo(X, Y); P.lineTo(x, Y); P.closePath(); }
    if (it.t === 'star') { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .4 : 1; P[i ? 'lineTo' : 'moveTo'](mx + Math.cos(a) * r * w / 2, my + Math.sin(a) * r * H / 2); } P.closePath(); }
    if (it.t === 'heart') { P.moveTo(mx, y + H * .27); P.bezierCurveTo(mx, y, x, y - H * .04, x, y + H * .34); P.bezierCurveTo(x, y + H * .64, mx, y + H * .8, mx, Y); P.bezierCurveTo(mx, y + H * .8, X, y + H * .64, X, y + H * .34); P.bezierCurveTo(X, y - H * .04, mx, y, mx, y + H * .27); P.closePath(); }
  }
  PATH9.set(it, P); return P;
}
// Every reflection of a mirrored line, as [turn, flipped].
const copies9 = it => it.t !== 'pen' || !it.m ? [[0, 0]] : it.m === 1 ? [[0, 0], [0, 1]] : Array.from({ length: it.m }, (_, i) => i / it.m * 2 * Math.PI).flatMap(a => [[a, 0], [a, 1]]);
const turned = (x, y, a, f, cx, cy) => { let u = x - cx, v = y - cy; if (f) u = -u; return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]; };
const unturned = (x, y, a, f, cx, cy) => { const u = x - cx, v = y - cy, p = u * Math.cos(a) + v * Math.sin(a), q = -u * Math.sin(a) + v * Math.cos(a); return [cx + (f ? -p : p), cy + q]; };
const fontOf = s => `${s}px ${getComputedStyle(document.body).fontFamily}`, MEASURE = document.createElement('canvas').getContext('2d');
function fitText(v, w, H, s) {
  const wrap = z => { MEASURE.font = fontOf(z); const out = []; for (const para of v.split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (line && MEASURE.measureText(t).width > w) { out.push(line); line = word; } else line = t; } out.push(line); } return out; };
  for (let k = 1; ; k *= .9) { const l = wrap(20 * k * 1), f = s / 20; const wide = Math.max(...l.map(q => MEASURE.measureText(q).width)); if (k < .3 || wide <= w && l.length * 20 * k * 1.25 <= H) return { l, z: 20 * k * f }; }
}
function textOf(it) { let v = PATH9.get(it); if (!v) { const f = it.s / 20, pad = it.o ? .74 : .88; v = fitText(it.v, Math.abs(it.X - it.x) / f * pad, Math.abs(it.Y - it.y) / f * pad, it.s); PATH9.set(it, v); } return v; }
function boxOf(it) {
  let b = BOX9.get(it); if (b) return b;
  if (it.t === 'pen') { const n = step9(it), p = it.p; let x = 1e9, y = 1e9, X = -1e9, Y = -1e9, w = it.w; for (let i = 0; i < p.length; i += n) { x = Math.min(x, p[i]); X = Math.max(X, p[i]); y = Math.min(y, p[i + 1]); Y = Math.max(Y, p[i + 1]); if (n === 3) w = Math.max(w, p[i + 2]); } if (it.m === 1) { const l = Math.min(x, 2 * it.cx - X), r = Math.max(X, 2 * it.cx - x); x = l; X = r; } else if (it.m) { let r = 0; for (let i = 0; i < p.length; i += n) r = Math.max(r, Math.hypot(p[i] - it.cx, p[i + 1] - it.cy)); x = it.cx - r; X = it.cx + r; y = it.cy - r; Y = it.cy + r; } w = w * (it.k === 'mark' || it.k === 'glow' ? 2 : .6); b = [x - w, y - w, X + w, Y + w]; }
  else if (it.t === 'text') { MEASURE.font = fontOf(20); const l = it.v.split('\n'), f = it.s / 20; b = [it.x, it.y, it.x + Math.max(...l.map(q => MEASURE.measureText(q).width)) * f, it.y + l.length * it.s * 1.25]; }
  else if (it.t === 'link') return null; else { const w = it.t === 'note' ? 0 : it.w * .6; b = [Math.min(it.x, it.X) - w, Math.min(it.y, it.Y) - w, Math.max(it.x, it.X) + w, Math.max(it.y, it.Y) + w]; }
  BOX9.set(it, b); return b;
}
function paint9(x, it, dark, get) {
  const c = inkOf(it.c, dark); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = 1;
  if (it.t === 'pen') {
    const P = pathOf(it); for (const [a, f] of copies9(it)) { x.save(); if (a || f) { x.translate(it.cx, it.cy); x.rotate(a); if (f) x.scale(-1, 1); x.translate(-it.cx, -it.cy); }
      if (it.k === 'brush') { x.fillStyle = c; x.fill(P); } else { x.strokeStyle = c; if (it.k === 'mark') { x.globalAlpha = .36; x.lineWidth = it.w * 3.4; x.stroke(P); } else if (it.k === 'glow') { for (const [w, o] of [[4, .14], [2.3, .28], [1, .95]]) { x.globalAlpha = o; x.lineWidth = it.w * w; x.stroke(P); } x.strokeStyle = '#fff'; x.globalAlpha = .75; x.lineWidth = it.w * .35; x.stroke(P); } else { x.lineWidth = it.w; x.stroke(P); } } x.restore(); }
  } else if (it.t === 'text') { x.fillStyle = c; x.font = fontOf(it.s); x.textAlign = 'left'; x.textBaseline = 'middle'; it.v.split('\n').forEach((l, i) => x.fillText(l, it.x, it.y + (i + .5) * it.s * 1.25)); }
  else if (it.t === 'note') {
    const X = Math.min(it.x, it.X), Y = Math.min(it.y, it.Y), w = Math.abs(it.X - it.x), H = Math.abs(it.Y - it.y), P = new Path2D(); if (it.o) P.ellipse(X + w / 2, Y + H / 2, w / 2, H / 2, 0, 0, 7); else P.roundRect(X, Y, w, H, Math.min(w, H) * .06);
    x.fillStyle = 'rgba(30,15,40,.13)'; x.save(); x.translate(0, it.s * .16); x.fill(P); x.restore(); x.fillStyle = it.c; x.fill(P); if (it.v) { const { l, z } = textOf(it); x.fillStyle = '#2b2233'; x.font = fontOf(z); x.textAlign = 'center'; x.textBaseline = 'middle'; l.forEach((q, i) => x.fillText(q, X + w / 2, Y + H / 2 + (i - (l.length - 1) / 2) * z * 1.25)); }
  } else if (it.t === 'link') { const e = ends9(it, get); if (!e) return; x.strokeStyle = c; x.lineWidth = it.w; x.beginPath(); x.moveTo(e[0], e[1]); x.lineTo(e[2], e[3]); x.stroke(); }
  else { const P = pathOf(it); x.strokeStyle = c; if (it.f && it.t !== 'line' && it.t !== 'arrow') { x.fillStyle = c; x.fill(P); } x.lineWidth = it.w; x.stroke(P); }
}
function ends9(it, get) { const a = get(it.a), b = get(it.b); if (!a || !b) return null; const p = boxOf(a), q = boxOf(b); return p && q && [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; }
const far9 = (x, y, a, b, c, d) => { const u = c - a, v = d - b, l = u * u + v * v, t = l ? clamp(((x - a) * u + (y - b) * v) / l, 0, 1) : 0; return Math.hypot(x - a - u * t, y - b - v * t); };
function hits9(it, x, y, r, get) {
  if (it.t === 'link') { const e = ends9(it, get); return !!e && far9(x, y, ...e) < r + it.w / 2; } const b = boxOf(it); if (x < b[0] - r || y < b[1] - r || x > b[2] + r || y > b[3] + r) return false; if (it.t === 'note' || it.t === 'text') return true;
  if (it.t === 'pen') { const n = step9(it), p = it.p, w = it.k === 'mark' ? it.w * 1.7 : it.w / 2; return copies9(it).some(([a, f]) => { const [X, Y] = a || f ? unturned(x, y, a, f, it.cx, it.cy) : [x, y]; if (p.length <= n) return Math.hypot(X - p[0], Y - p[1]) < r + w; for (let i = n; i < p.length; i += n) if (far9(X, Y, p[i - n], p[i - n + 1], p[i], p[i + 1]) < r + w) return true; return false; }); }
  const P = pathOf(it); MEASURE.lineWidth = it.w + r * 2; return MEASURE.isPointInStroke(P, x, y) || it.f && MEASURE.isPointInPath(P, x, y);
}
function shift9(it, dx, dy) { const o = { ...it }; if (it.t === 'pen') { const n = step9(it); o.p = it.p.map((v, i) => i % n === 0 ? v + dx : i % n === 1 ? v + dy : v); o.cx += dx; o.cy += dy; } else if (it.t !== 'link') { o.x += dx; o.y += dy; if ('X' in it) { o.X += dx; o.Y += dy; } } return o; }
function grow9(it, k, ax, ay) { const o = { ...it }, X = v => ax + (v - ax) * k, Y = v => ay + (v - ay) * k; if (it.t === 'pen') { const n = step9(it); o.p = it.p.map((v, i) => i % n === 0 ? X(v) : i % n === 1 ? Y(v) : v * k); o.cx = X(it.cx); o.cy = Y(it.cy); o.w *= k; } else if (it.t !== 'link') { o.x = X(it.x); o.y = Y(it.y); if ('X' in it) { o.X = X(it.X); o.Y = Y(it.Y); } if ('w' in it) o.w *= k; if ('s' in it) o.s *= k; } return o; }
// Rubs out the part of a line near a-b. Gives back the pieces that are left, or null when it was not touched.
function rub9(it, ax, ay, bx, by, r) {
  if (!hits9(it, bx, by, r + Math.hypot(ax - bx, ay - by)) && !hits9(it, ax, ay, r)) return null; const n = step9(it), out = []; let cut = false;
  for (const [a, f] of copies9(it)) {
    const q = []; for (let i = 0; i < it.p.length; i += n) { const [x, y] = a || f ? turned(it.p[i], it.p[i + 1], a, f, it.cx, it.cy) : [it.p[i], it.p[i + 1]], w = n === 3 ? it.p[i + 2] : 0, l = q.at(-1); if (l) { const d = Math.hypot(x - l[0], y - l[1]), m = Math.min(400, Math.floor(d / (r * .5))); for (let j = 1; j <= m; j++) { const t = j / (m + 1); q.push([l[0] + (x - l[0]) * t, l[1] + (y - l[1]) * t, l[2] + (w - l[2]) * t]); } } q.push([x, y, w]); }
    let run = []; const end = () => { if (run.length > 1 || run.length && q.length === 1) out.push({ ...it, id: uid(), m: 0, p: run.flatMap(v => n === 3 ? v : v.slice(0, 2)) }); run = []; }; for (const v of q) if (far9(v[0], v[1], ax, ay, bx, by) < r) { cut = true; end(); } else run.push(v); end();
  }
  return cut ? out : null;
}
function sheet9(x, W, H, v, paper) {
  const dark = paper === 'night'; x.fillStyle = dark ? '#1b1638' : '#fffdf8'; x.fillRect(0, 0, W, H); if (paper === 'plain') return; let g = 32; while (g * v.z < 18) g *= 4; while (g * v.z > 90) g /= 4; const s = g * v.z, ox = ((W / 2 - v.x * v.z) % s + s) % s, oy = ((H / 2 - v.y * v.z) % s + s) % s;
  if (paper === 'grid') { x.strokeStyle = 'rgba(80,90,140,.16)'; x.lineWidth = 1; x.beginPath(); for (let a = ox; a < W; a += s) { x.moveTo(a, 0); x.lineTo(a, H); } for (let b = oy; b < H; b += s) { x.moveTo(0, b); x.lineTo(W, b); } x.stroke(); return; }
  x.fillStyle = dark ? 'rgba(255,240,210,.3)' : 'rgba(70,50,90,.24)'; for (let a = ox, i = 0; a < W; a += s, i++) for (let b = oy; b < H; b += s) x.fillRect(a - 1, b - 1, 2, 2);
}
const order9 = m => [...m.values()].sort((a, b) => (b.t === 'link') - (a.t === 'link') || a.z - b.z || (a.id < b.id ? -1 : 1));
function whole9(m) { let o = null; for (const it of m.values()) { const b = boxOf(it); if (b) o = o ? [Math.min(o[0], b[0]), Math.min(o[1], b[1]), Math.max(o[2], b[2]), Math.max(o[3], b[3])] : [...b]; } return o; }
function picture9(m, paper, W, H, max) {
  const b = whole9(m) || [-200, -120, 200, 120], pad = Math.max(b[2] - b[0], b[3] - b[1]) * .05 + 12, w = b[2] - b[0] + pad * 2, q = b[3] - b[1] + pad * 2; if (max) { const k = Math.min(max / Math.max(w, q), 4); W = Math.max(1, Math.round(w * k)); H = Math.max(1, Math.round(q * k)); }
  const cv = h('canvas', { width: W, height: H }), x = cv.getContext('2d'), v = { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z: Math.min(W / w, H / q) }; sheet9(x, W, H, v, max ? paper === 'night' ? 'night' : 'plain' : paper); x.setTransform(v.z, 0, 0, v.z, W / 2 - v.x * v.z, H / 2 - v.y * v.z); for (const it of order9(m)) paint9(x, it, paper === 'night', id => m.get(id)); return cv;
}

/* ---------- the board itself ---------- */
// Turns the dream map into notes and lines that can be moved and drawn on.
function mapPieces() {
  const out = []; let z = 1; const put = (v, x, y, w, c, s) => { const id = uid() + out.length; out.push({ id, t: 'note', z: z++, c, x: x - w / 2, y: y - w / 2, X: x + w / 2, Y: y + w / 2, o: true, s, v }); return id; }, tie = (a, b) => out.push({ id: uid() + out.length, t: 'link', z: 0, c: '#8b8b94', w: 2.5, a, b });
  const core = put('My ' + ui.goalYear, 0, 0, 170, '#ffffff', 26), n = S.map.length; S.map.forEach((x, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2, r = Math.max(280, n * 48), c = paler(TINTS[i % 6].length === 7 ? TINTS[i % 6] : '#e3a53c', .45), id = put(x.text, Math.cos(a) * r, Math.sin(a) * r, 136, c, 20); tie(core, id); const k = x.kids.length, wide = Math.min(2 * Math.PI / Math.max(n, 2) * .8, k * .3); x.kids.forEach((g, j) => { const b = a + (k > 1 ? (j / (k - 1) - .5) * wide : 0), R = r + 200 + (j % 2) * 70; tie(id, put(g.text, Math.cos(b) * R, Math.sin(b) * R, 100, paler(c, .4), 16)); }); });
  return out;
}
function newBoard(fromMap) {
  if (S.boards.length >= 100) return toast('That is a hundred boards. Remove one to make room.');
  const n = S.boards.filter(b => /^Brainstorm/.test(b.name)).length, b = { id: uid(), name: fromMap ? `My ${ui.goalYear} map` : n ? `Brainstorm ${n + 1}` : 'Brainstorm', at: today(), words: '' }; drawBoard(b, true, fromMap ? mapPieces() : null);
}
async function drawBoard(b, fresh, seed) {
  if ($('dialog')) return; let rec; if (fresh) rec = cleanBoard(null); else try { rec = cleanBoard(await readBoard(b.id)); } catch (_) { return toast('That board could not be opened just now. Try again in a moment.'); } if ($('dialog')) return;
  const items = new Map(rec.items.map(x => [x.id, x])), get = id => items.get(id), P = ui.bpen ||= { tool: 'pen', kind: 'pen', c: 'auto', size: 4, m: 0, shape: 'arrow', fill: false, nc: 0, round: false };
  let paper = rec.paper, view = { x: 0, y: 0, z: 1 }, hist = [], fut = [], pend = new Map(), extra = {}, saveT = 0, sel = new Set(), lift = null, cur = null, act = null, W = 1, H = 1, dpr = 1, list = null, top = Math.max(0, ...[...items.values()].map(x => x.z)), frame = 0, stale = true, edit = null, space = false, penSeen = false, mid = null, failed = false, shown9 = null, load = 0, settle = 0;
  if (!P.tool || fresh) P.tool = seed ? 'move' : 'pen';
  const base = h('canvas'), live = h('canvas', { class: 'blive', tabindex: 0, 'aria-label': 'Drawing board. Draw with a pen, finger or mouse.' }), stage = h('div', { class: 'bstage' }, base, live), dock = h('div', { class: 'bdock' }), head = h('div', { class: 'bhead' }), dark = () => paper === 'night';
  const dlg = h('dialog', { class: 'board9', 'aria-label': 'Brainstorm board' }, head, stage, dock), bx = base.getContext('2d'), lx = live.getContext('2d');
  const ready = () => { if (fresh && !S.boards.some(x => x.id === b.id)) { S.boards.unshift(b); save(); } };
  const flush = () => { clearTimeout(saveT); saveT = 0; if (!pend.size && !Object.keys(extra).length) return Promise.resolve(); const p = pend, e = extra; pend = new Map(); extra = {}; ready(); return keepBoard(b.id, p, e).then(() => { failed = false; }, () => { for (const [k, v] of p) if (!pend.has(k)) pend.set(k, v); extra = { ...e, ...extra }; if (!failed) toast('This board is not being saved. Your browser may be out of room. Use the picture button to keep a copy.', null, 12000); failed = true; }); };
  const later = () => { if (!saveT) saveT = setTimeout(flush, 500); };
  const apply = (ch, dir) => { for (const [id, o, n] of ch) { const v = dir > 0 ? n : o; if (v) items.set(id, v); else items.delete(id); pend.set(id, v || null); } for (const id of sel) if (!items.has(id)) sel.delete(id); list = null; stale = true; later(); draw(); };
  const change = l => { const ch = l.map(([id, n]) => [id, items.get(id) || null, n]); if (!ch.length) return; const n = ch.length === 1 && !ch[0][1] && ch[0][2], quick = n && n.t !== 'link' && n.z === top && !stale && !lift && same(); apply(ch, 1); if (quick) { world(bx); paint9(bx, n, dark(), get); stale = false; }   // a new piece goes on top, so the rest need not be drawn again
    hist.push(ch); if (hist.length > 400) hist.shift(); fut = []; bars(); };
  const back = () => { stopEdit(); const c = hist.pop(); if (c) { fut.push(c); apply([...c].reverse(), -1); bars(); } }, again = () => { stopEdit(); const c = fut.pop(); if (c) { hist.push(c); apply(c, 1); bars(); } };
  const at = e => { const r = live.getBoundingClientRect(); return [(e.clientX - r.left - W / 2) / view.z + view.x, (e.clientY - r.top - H / 2) / view.z + view.y]; }, near = v => Math.round(v * 100) / 100, find = (x, y, ok) => { const l = order9(items); for (let i = l.length - 1; i >= 0; i--) if ((!ok || ok(l[i])) && hits9(l[i], x, y, 7 / view.z, get)) return l[i]; return null; };
  const world = x => x.setTransform(view.z * dpr, 0, 0, view.z * dpr, (W / 2 - view.x * view.z) * dpr, (H / 2 - view.y * view.z) * dpr);
  const selBox = () => { let o = null; for (const id of sel) { const it = items.get(id), v = it && boxOf(it); if (v) o = o ? [Math.min(o[0], v[0]), Math.min(o[1], v[1]), Math.max(o[2], v[2]), Math.max(o[3], v[3])] : [...v]; } return o; };
  const same = () => shown9 && shown9.x === view.x && shown9.y === view.y && shown9.z === view.z;
  const draw = () => { frame ||= requestAnimationFrame(() => {
    frame = 0; if (!dlg.isConnected) return; if (!list) { list = order9(items); load = list.reduce((n, it) => n + (it.t === 'pen' ? it.p.length * copies9(it).length * (it.k === 'glow' ? 4 : 1) : 40), 0); } const l = list, a = [view.x - W / 2 / view.z, view.y - H / 2 / view.z, view.x + W / 2 / view.z, view.y + H / 2 / view.z];
    if (stale) { stale = false; clearTimeout(settle); shown9 = { ...view }; base.style.transform = ''; bx.setTransform(dpr, 0, 0, dpr, 0, 0); sheet9(bx, W, H, view, paper); world(bx); for (const it of l) { if (lift?.has(it.id)) continue; if (it.t === 'link') { if (lift && (lift.has(it.a) || lift.has(it.b))) continue; } else { const q = boxOf(it); if (q[0] > a[2] || q[1] > a[3] || q[2] < a[0] || q[3] < a[1]) continue; } paint9(bx, it, dark(), get); } }
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, live.width, live.height); world(lx); lx.globalAlpha = 1; const px = 1 / view.z;
    if (P.tool === 'pen' && P.m) { const c = mid ||= [near(view.x), near(view.y)], n = P.m === 1 ? 1 : P.m; lx.strokeStyle = dark() ? 'rgba(255,235,200,.3)' : 'rgba(120,70,150,.28)'; lx.lineWidth = px; lx.setLineDash([6 * px, 7 * px]); lx.beginPath(); const R = 4000 * px; for (let i = 0; i < n; i++) { const q = i / n * Math.PI * (n === 1 ? 1 : 2) - Math.PI / 2; lx.moveTo(c[0], c[1]); lx.lineTo(c[0] + Math.cos(q) * R, c[1] + Math.sin(q) * R); if (n === 1) { lx.moveTo(c[0], c[1]); lx.lineTo(c[0], c[1] + R); } } lx.stroke(); lx.setLineDash([]); }
    if (lift && act?.kind !== 'edit') { const mv = act?.kind === 'move' ? it => shift9(it, act.dx, act.dy) : it => grow9(it, act.k, act.ax, act.ay), tmp = new Map(); for (const id of lift) { const it = items.get(id); if (it) tmp.set(id, mv(it)); } const g = id => tmp.get(id) || items.get(id); for (const it of l) if (it.t === 'link' && (lift.has(it.a) || lift.has(it.b))) paint9(lx, it, dark(), g); for (const it of l) if (tmp.has(it.id) && it.t !== 'link') paint9(lx, tmp.get(it.id), dark(), g); }
    if (cur) paint9(lx, cur, dark(), get);
    if (act?.kind === 'link') { const q = boxOf(act.from); lx.strokeStyle = inkOf(P.c, dark()); lx.lineWidth = 2.5; lx.beginPath(); lx.moveTo((q[0] + q[2]) / 2, (q[1] + q[3]) / 2); lx.lineTo(act.x, act.y); lx.stroke(); }
    if (act?.kind === 'erase') { lx.strokeStyle = dark() ? '#fff' : '#444'; lx.lineWidth = px; lx.beginPath(); lx.arc(act.x, act.y, act.r, 0, 7); lx.stroke(); }
    if (act?.kind === 'area') { lx.strokeStyle = '#8257c2'; lx.fillStyle = 'rgba(130,87,194,.12)'; lx.lineWidth = px; lx.beginPath(); lx.rect(act.x0, act.y0, act.x - act.x0, act.y - act.y0); lx.fill(); lx.stroke(); }
    if (!lift && sel.size) { const q = selBox(); if (q) { const m = 6 * px; lx.strokeStyle = dark() ? '#e7c6ff' : '#8257c2'; lx.lineWidth = 1.5 * px; lx.setLineDash([5 * px, 4 * px]); lx.strokeRect(q[0] - m, q[1] - m, q[2] - q[0] + m * 2, q[3] - q[1] + m * 2); lx.setLineDash([]); lx.fillStyle = '#8257c2'; lx.beginPath(); lx.arc(q[2] + m, q[3] + m, 8 * px, 0, 7); lx.fill(); lx.strokeStyle = '#fff'; lx.stroke(); } }
  }); };
  const size = () => { const r = stage.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(devicePixelRatio || 1, 2); for (const c of [base, live]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } stale = true; draw(); };
  // A very full page slides as one picture while it moves, and is drawn sharp again when it rests.
  const look = () => { if (load > 12000 && shown9 && !stale) { base.style.transform = `translate(${(shown9.x - view.x) * view.z}px,${(shown9.y - view.y) * view.z}px) scale(${view.z / shown9.z})`; clearTimeout(settle); settle = setTimeout(() => { stale = true; draw(); }, 160); } else stale = true; placeEdit(); draw(); const z = $('#bz', dlg); if (z) z.textContent = Math.round(view.z * 100) + '%'; };
  const zoom = (k, sx = W / 2, sy = H / 2) => { const z = clamp(view.z * k, .05, 24), x = (sx - W / 2) / view.z + view.x, y = (sy - H / 2) / view.z + view.y; view = { z, x: x - (sx - W / 2) / z, y: y - (sy - H / 2) / z }; look(); };
  const fit = () => { const q = whole9(items); view = q ? { x: (q[0] + q[2]) / 2, y: (q[1] + q[3]) / 2, z: clamp(Math.min(W / (q[2] - q[0] + 80), H / (q[3] - q[1] + 80)), .05, 1.5) } : { x: 0, y: 0, z: 1 }; look(); };
  const removeSel = () => { if (!sel.size) return; const gone = new Set(sel); for (const it of items.values()) if (it.t === 'link' && (gone.has(it.a) || gone.has(it.b))) gone.add(it.id); sel.clear(); change([...gone].map(id => [id, null])); };
  const twin = () => { const ids = new Map([...sel].map((id, i) => [id, uid() + i])), d = 24 / view.z, l = [...sel].map(id => items.get(id)).filter(it => it && (it.t !== 'link' || ids.has(it.a) && ids.has(it.b))).map(it => { const o = shift9(it, d, d); o.id = ids.get(it.id); o.z = ++top; if (it.t === 'link') { o.a = ids.get(it.a); o.b = ids.get(it.b); } return o; }); if (!l.length) return; change(l.map(o => [o.id, o])); sel = new Set(l.map(o => o.id)); bars(); draw(); };
  const recolour = c => { if (!sel.size) return; change([...sel].map(id => items.get(id)).filter(Boolean).map(it => [it.id, { ...it, c: it.t === 'note' ? c === 'auto' ? '#ffffff' : BINKS.includes(c) ? paler(c, .55) : c : c }])); };
  // Writing on a note or a line of text happens in a box laid over the drawing.
  const placeEdit = () => { if (!edit) return; const { it, el } = edit, note = it.t === 'note', q = note ? boxOf(it) : [it.x, it.y, it.x + 10, it.y + it.s * 1.3], w = note ? Math.max(130, (q[2] - q[0]) * view.z) : Math.max(190, Math.min(420, W - 40)), left = clamp((q[0] - view.x) * view.z + W / 2, 6, Math.max(6, W - w - 6)), t = clamp((q[1] - view.y) * view.z + H / 2, 6, Math.max(6, H - 90)); el.style.cssText = `left:${left}px;top:${t}px;width:${w}px;height:${note ? Math.max(76, (q[3] - q[1]) * view.z) : 96}px;font-size:${clamp(it.s * view.z, 16, 44)}px;${note ? `background:${it.c};color:#2b2233` : `color:${inkOf(it.c, dark())};background:${dark() ? '#2a2350' : '#fff'}`}`; };
  const startEdit = (it, isNew) => { stopEdit(); const el = h('textarea', { class: 'bedit' + (it.t === 'note' ? ' note' : ''), maxlength: 2000, value: it.v, 'aria-label': it.t === 'note' ? 'Note' : 'Text', placeholder: it.t === 'note' ? 'An idea' : 'Write here', onblur: () => stopEdit(), onkeydown: e => { e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); stopEdit(); live.focus(); } } }); edit = { it, el, isNew }; if (!isNew) { lift = new Set([it.id]); act = { kind: 'edit' }; } stale = true; stage.append(el); placeEdit(); el.focus(); draw(); };
  const stopEdit = () => { if (!edit) return; const { it, el, isNew, with9 } = edit; edit = null; lift = null; act = null; const v = el.value.trim(); el.remove(); stale = true; if (!v && it.t === 'text') { if (!isNew) change([[it.id, null]]); } else if (!v && isNew && !with9) { /* nothing was written */ } else if (isNew) { change([[it.id, { ...it, v }], ...(with9 ? [[with9.id, with9]] : [])]); sel = new Set([it.id]); } else if (v !== it.v) change([[it.id, { ...it, v }]]); bars(); draw(); };
  const noteAt = (x, y, round, s = 1 / Math.max(view.z, .35)) => { const w = (round ? 130 : 170) * s, t = (round ? 130 : 120) * s; return { id: uid(), t: 'note', z: ++top, c: NOTES9[P.nc], x: near(x - w / 2), y: near(y - t / 2), X: near(x + w / 2), Y: near(y + t / 2), o: round, s: 20 * s, v: '' }; };

  /* pointers: one draws, two fingers move and zoom the page */
  const fingers = new Map(); let pinch = null, rubbed = null, last = null;
  const drop = () => { cur = null; lift = null; if (act?.kind === 'erase' && rubbed?.size) endRub(); act = null; stale = true; draw(); };
  const endRub = () => { const ch = [...rubbed].map(([id, o]) => [id, o, items.get(id) || null]).filter(c => c[1] || c[2]); rubbed = null; if (ch.length) { hist.push(ch); fut = []; bars(); } };
  const rub = (x, y) => { const r = act.r, ch = []; for (const it of items.values()) { if (it.t === 'pen') { const l = rub9(it, act.x, act.y, x, y, r); if (l) { ch.push([it.id, it, null]); l.forEach(o => ch.push([o.id, null, o])); } } else if (BSHAPES[it.t] && hits9(it, x, y, r, get)) ch.push([it.id, it, null]); } act.x = x; act.y = y; if (ch.length) { for (const [id, o] of ch) if (!rubbed.has(id)) rubbed.set(id, o); apply(ch, 1); } draw(); };
  const addPoint = (e, first) => { const [x, y] = at(e), p = cur.p, n = step9(cur), gap = 1.6 / view.z; if (!first && Math.hypot(x - p[p.length - n], y - p[p.length - n + 1]) < gap) return; if (n === 2) return p.push(near(x), near(y)); let w = cur.w; if (e.pointerType === 'pen' && e.pressure) w *= .25 + e.pressure * 1.5; else if (!first) { const v = Math.hypot(x - p[p.length - 3], y - p[p.length - 2]) * view.z; w *= clamp(1.45 - v * .045, .35, 1.45); } if (!first) w = p.at(-1) * .72 + w * .28; p.push(near(x), near(y), Math.round(w * 1000) / 1000); };
  const beginPen = e => { cur = { id: uid(), t: 'pen', z: ++top, c: P.c, k: P.kind, w: P.size * (P.kind === 'brush' ? 1.7 : 1) / view.z, p: [], m: P.m, cx: P.m ? mid[0] : 0, cy: P.m ? mid[1] : 0 }; addPoint(e, true); }, endPen = () => { const c = cur; cur = null; if (c.k === 'brush' && c.p.length > 30) for (let i = 0; i < 5; i++) { c.p[i * 3 + 2] *= .3 + i * .14; c.p[c.p.length - 1 - i * 3] *= .15 + i * .17; } change([[c.id, { ...c }]]); };
  live.addEventListener('pointerdown', e => {
    if (edit) { stopEdit(); } e.preventDefault(); live.focus({ preventScroll: true }); try { live.setPointerCapture(e.pointerId); } catch (_) { } fingers.set(e.pointerId, [e.clientX, e.clientY]); if (e.pointerType === 'pen') penSeen = true;
    if (e.pointerType === 'touch' && fingers.size === 2) { drop(); const [p, q] = [...fingers.values()]; pinch = { d: Math.hypot(p[0] - q[0], p[1] - q[1]), x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 }; return; } if (fingers.size > 1 || pinch) return;
    const [x, y] = at(e); if (P.tool === 'hand' || space || e.button === 1 || penSeen && e.pointerType === 'touch') { act = { kind: 'pan', sx: e.clientX, sy: e.clientY }; return; } if (e.button) return;
    if (P.tool === 'pen') { if (P.m) mid ||= [near(view.x), near(view.y)]; sel.clear(); beginPen(e); }
    if (P.tool === 'erase') { sel.clear(); rubbed = new Map(); act = { kind: 'erase', x, y, r: (P.size * 1.5 + 8) / view.z }; rub(x, y); }
    if (P.tool === 'shape') { sel.clear(); cur = { id: uid(), t: P.shape, z: ++top, c: P.c, w: P.size / view.z, f: P.fill, x: near(x), y: near(y), X: near(x), Y: near(y) }; act = { kind: 'shape' }; }
    if (P.tool === 'link') { const f = find(x, y, it => it.t === 'note'); if (f) act = { kind: 'link', from: f, x, y }; else toast('Start on a note, then pull to another one or to an empty spot.'); }
    if (P.tool === 'note' || P.tool === 'text') act = { kind: 'tap', x, y };
    if (P.tool === 'move') {
      const q = sel.size && selBox(), m = 6 / view.z; if (q && Math.hypot(x - q[2] - m, y - q[3] - m) < 20 / view.z) { act = { kind: 'grow', ax: q[0], ay: q[1], d: Math.hypot(q[2] - q[0], q[3] - q[1]) || 1, k: 1 }; lift = new Set(sel); stale = true; }
      else { const f = find(x, y); if (f) { if (e.shiftKey) { if (sel.has(f.id)) sel.delete(f.id); else sel.add(f.id); } else if (!sel.has(f.id)) sel = new Set([f.id]); act = { kind: 'move', x0: x, y0: y, dx: 0, dy: 0, on: f }; } else { if (!e.shiftKey) sel.clear(); act = { kind: 'area', x0: x, y0: y, x, y }; } bars(); }
    }
    draw();
  });
  live.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (pinch) { if (fingers.size < 2) return; const [p, q] = [...fingers.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, r = live.getBoundingClientRect(); view.x -= (x - pinch.x) / view.z; view.y -= (y - pinch.y) / view.z; zoom(d / (pinch.d || 1), x - r.left, y - r.top); pinch = { d, x, y }; return; }
    const [x, y] = at(e); if (act?.kind === 'pan') { view.x -= (e.clientX - act.sx) / view.z; view.y -= (e.clientY - act.sy) / view.z; act.sx = e.clientX; act.sy = e.clientY; return look(); }
    if (cur?.t === 'pen') { const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) addPoint(q); if (cur.p.length > 24000) { const o = cur; endPen(); beginPen(e); cur.p.unshift(...o.p.slice(-step9(o))); } cur = { ...cur }; }
    else if (act?.kind === 'shape') { let X = x, Y = y; if (e.shiftKey) { const d = Math.max(Math.abs(X - cur.x), Math.abs(Y - cur.y)); if (cur.t === 'line' || cur.t === 'arrow') { const a = Math.round(Math.atan2(Y - cur.y, X - cur.x) / (Math.PI / 8)) * Math.PI / 8, l = Math.hypot(X - cur.x, Y - cur.y); X = cur.x + Math.cos(a) * l; Y = cur.y + Math.sin(a) * l; } else { X = cur.x + d * Math.sign(X - cur.x || 1); Y = cur.y + d * Math.sign(Y - cur.y || 1); } } cur = { ...cur, X: near(X), Y: near(Y) }; }
    else if (act?.kind === 'erase') return rub(x, y); else if (act?.kind === 'link' || act?.kind === 'area') { act.x = x; act.y = y; }
    else if (act?.kind === 'move') { act.dx = x - act.x0; act.dy = y - act.y0; if (!lift && Math.hypot(act.dx, act.dy) * view.z > 4) { lift = new Set(sel); stale = true; } } else if (act?.kind === 'grow') act.k = clamp(Math.hypot(Math.max(x - act.ax, .001), Math.max(y - act.ay, .001)) / act.d, .05, 40); else return;
    draw();
  });
  const up = e => {
    if (!fingers.delete(e.pointerId)) return; if (pinch) { if (!fingers.size) pinch = null; return; } const a = act, [x, y] = at(e); if (e.type === 'pointercancel') return drop();
    if (cur?.t === 'pen') return endPen(); if (a?.kind === 'shape') { const c = cur; cur = act = null; if (Math.hypot(c.X - c.x, c.Y - c.y) * view.z > 5) change([[c.id, c]]); return draw(); }
    if (a?.kind === 'erase') { act = null; endRub(); return draw(); }
    if (a?.kind === 'link') { act = null; const t = find(x, y, it => it.t === 'note'), k = { id: uid(), t: 'link', z: 0, c: P.c, w: 2.5 * a.from.s / 20, a: a.from.id }; if (t && t.id !== a.from.id) { if (![...items.values()].some(q => q.t === 'link' && (q.a === t.id && q.b === a.from.id || q.b === t.id && q.a === a.from.id))) change([[k.id, { ...k, b: t.id }]]); } else if (!t) { const n = noteAt(x, y, a.from.o, a.from.s / 20); n.c = a.from.c; startEdit(n, true); edit.with9 = { ...k, b: n.id }; } return draw(); }
    if (a?.kind === 'tap') { act = null; const kind = P.tool, f = find(x, y, it => it.t === kind); if (f) startEdit(f); else startEdit(kind === 'note' ? noteAt(x, y, P.round) : { id: uid(), t: 'text', z: ++top, c: P.c, x: near(x), y: near(y - 16 / view.z), s: (14 + P.size * 3) / view.z, v: '' }, true); return; }
    if (a?.kind === 'area') { const q = [Math.min(a.x0, x), Math.min(a.y0, y), Math.max(a.x0, x), Math.max(a.y0, y)]; if ((q[2] - q[0]) * view.z > 5) for (const it of items.values()) { const v = boxOf(it); if (v && v[0] >= q[0] && v[1] >= q[1] && v[2] <= q[2] && v[3] <= q[3]) sel.add(it.id); } act = null; bars(); return draw(); }
    if (a?.kind === 'move' || a?.kind === 'grow') { const was = lift; act = lift = null; stale = true; if (was) change([...sel].map(id => items.get(id)).filter(it => it && it.t !== 'link').map(it => [it.id, a.kind === 'move' ? shift9(it, a.dx, a.dy) : grow9(it, a.k, a.ax, a.ay)])); else if (a.on && last?.id === a.on.id && Date.now() - last.t < 420 && (a.on.t === 'note' || a.on.t === 'text')) startEdit(items.get(a.on.id)); last = a.on ? { id: a.on.id, t: Date.now() } : null; return draw(); }
    act = null; draw();
  };
  live.addEventListener('pointerup', up); live.addEventListener('pointercancel', up);
  live.addEventListener('wheel', e => { e.preventDefault(); const r = live.getBoundingClientRect(), u = e.deltaMode ? 30 : 1; if (e.ctrlKey || e.metaKey) zoom(Math.exp(-clamp(e.deltaY * u, -120, 120) * .004), e.clientX - r.left, e.clientY - r.top); else { view.x += (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * u / view.z; view.y += (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * u / view.z; look(); } }, { passive: false });
  const use = t => { stopEdit(); P.tool = t; if (t !== 'move') sel.clear(); bars(); draw(); };
  dlg.addEventListener('keydown', e => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (c && k === 'z') { e.preventDefault(); e.shiftKey ? again() : back(); } else if (c && k === 'y') { e.preventDefault(); again(); } else if (c && k === 'd') { e.preventDefault(); twin(); } else if (c && k === 'a') { e.preventDefault(); use('move'); sel = new Set(items.keys()); bars(); draw(); } else if (k === 'delete' || k === 'backspace') { if (sel.size) { e.preventDefault(); removeSel(); } } else if (k === ' ' && e.target === live) { e.preventDefault(); space = true; live.style.cursor = 'grab'; }
    else if (!c && !e.altKey) { const t = { v: 'move', h: 'hand', p: 'pen', e: 'erase', s: 'shape', n: 'note', t: 'text', c: 'link' }[k]; if (t) { e.preventDefault(); use(t); } else if (k === '+' || k === '=') zoom(1.25); else if (k === '-') zoom(.8); else if (k === '0') fit(); }
  });
  dlg.addEventListener('keyup', e => { if (e.key === ' ') { space = false; live.style.cursor = ''; } });
  const swatches = (l, cur9, pick, name) => h('div', { class: 'bcols', role: 'group', 'aria-label': name }, l.map((c, i) => h('button', { type: 'button', class: 'bcol', style: `--c:${inkOf(c, dark())}`, 'aria-label': c === 'auto' ? 'Ink' : ['Ink', 'Red', 'Orange', 'Gold', 'Green', 'Teal', 'Blue', 'Violet', 'Pink', 'Brown', 'Grey', 'White'][i] || c, 'aria-pressed': String(c === cur9), onclick: () => pick(c, i) })), l === BINKS && h('label', { class: 'bcol any9', title: 'Any colour', style: !cur9 || BINKS.includes(cur9) ? null : `--c:${cur9}` }, h('input', { type: 'color', 'aria-label': 'Any colour', value: /^#/.test(cur9 || '') ? cur9 : '#8257c2', onchange: e => pick(e.target.value) })));
  const seg = (l, v, pick, name, id) => h('select', { id, 'aria-label': name, onchange: e => pick(e.target.value) }, l.map(([a, n]) => h('option', { value: a, selected: String(a) === String(v) }, n)));
  const slider = () => h('label', { class: 'bsize' }, h('i', { style: `--s:${Math.max(3, Math.min(P.size, 26))}px` }), h('input', { type: 'range', id: 'b-size', min: 1, max: 40, value: P.size, 'aria-label': 'Size', oninput: e => { P.size = +e.target.value; e.target.previousSibling.style.setProperty('--s', Math.max(3, Math.min(P.size, 26)) + 'px'); } }));
  function bars() {
    const foc = dlg.contains(document.activeElement) && document.activeElement.id, act9 = (id, n, ic, fn, off) => h('button', { type: 'button', class: 'ib', id, 'aria-label': n, title: n, disabled: off, onclick: fn }, icon(ic));
    if (!head.firstChild || foc !== 'b-name') head.replaceChildren(h('button', { type: 'button', class: 'main', id: 'b-done', onclick: shut }, 'Done'), h('input', { id: 'b-name', value: b.name, maxlength: 80, 'aria-label': 'Board name', autocomplete: 'off', oninput: e => { const v = e.target.value.trim() || 'Brainstorm', m = S.boards.find(x => x.id === b.id); b.name = v; if (m) { m.name = v; save(); } } }), h('div', { class: 'bacts' }, act9('b-undo', 'Undo', 'undo', back, !hist.length), act9('b-redo', 'Redo', 'redo', again, !fut.length), act9('b-out', 'Smaller', 'minus', () => zoom(.8)), h('button', { type: 'button', class: 'link', id: 'bz', title: 'Actual size', onclick: () => { view.z = 1; look(); } }, Math.round(view.z * 100) + '%'), act9('b-in', 'Larger', 'plus', () => zoom(1.25)), act9('b-fit', 'Show everything', 'bfit', fit), seg(Object.entries(SHEETS), paper, v => { paper = v; extra.paper = v; stale = true; later(); bars(); draw(); }, 'Paper', 'b-paper'), act9('b-pic', 'Save as a picture', 'bsave', asPicture, !items.size), act9('b-del', 'Delete this board', 'trash', remove)));
    const t = P.tool, opts = t === 'pen' ? [seg(Object.entries(BPENS), P.kind, v => { P.kind = v; bars(); }, 'Kind of pen', 'b-kind'), slider(), swatches(BINKS, P.c, c => { P.c = c; bars(); }, 'Colour'), seg(MIRRORS, P.m, v => { P.m = +v; mid = P.m ? [near(view.x), near(view.y)] : null; bars(); draw(); }, 'Mirror pattern', 'b-mirror')]
      : t === 'erase' ? [slider(), h('span', { class: 'hint' }, 'Rubs out lines and shapes. Notes stay.')] : t === 'shape' ? [seg(Object.entries(BSHAPES), P.shape, v => { P.shape = v; bars(); }, 'Shape', 'b-shape'), slider(), swatches(BINKS, P.c, c => { P.c = c; bars(); }, 'Colour'), !['line', 'arrow'].includes(P.shape) && h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: 'b-fill', checked: P.fill, onchange: e => { P.fill = e.target.checked; } }), h('span', {}, 'Filled'))]
        : t === 'note' ? [seg([['', 'Square'], ['1', 'Round']], P.round ? '1' : '', v => { P.round = !!v; }, 'Shape of the note', 'b-round'), swatches(NOTES9, NOTES9[P.nc], (c, i) => { P.nc = i; bars(); }, 'Note colour'), h('span', { class: 'hint' }, 'Tap where it should go.')] : t === 'text' ? [slider(), swatches(BINKS, P.c, c => { P.c = c; bars(); }, 'Colour'), h('span', { class: 'hint' }, 'Tap where you want to write.')]
          : t === 'link' ? [h('span', { class: 'hint' }, 'Pull from one note to another. Let go on an empty spot to add a new note there.')] : t === 'hand' ? [h('span', { class: 'hint' }, 'Drag to move around. Two fingers, or Ctrl and the wheel, zoom.')]
            : sel.size ? [swatches(BINKS, null, recolour, 'Colour'), h('button', { type: 'button', class: 'mini', id: 'b-twin', onclick: twin }, 'Copy'), h('button', { type: 'button', class: 'mini', id: 'b-front', onclick: () => change([...sel].map(id => items.get(id)).filter(Boolean).sort((p, q) => p.z - q.z).map(it => [it.id, { ...it, z: ++top }])) }, 'To front'), sel.size === 1 && ['note', 'text'].includes(items.get([...sel][0])?.t) && h('button', { type: 'button', class: 'mini', id: 'b-edit', onclick: () => startEdit(items.get([...sel][0])) }, 'Write'), h('button', { type: 'button', class: 'mini', id: 'b-gone', onclick: removeSel }, 'Delete')] : [h('span', { class: 'hint' }, 'Tap something to choose it, or drag around several things.')];
    dock.replaceChildren(h('div', { class: 'bopts' }, opts), h('div', { class: 'btools', role: 'group', 'aria-label': 'Tools' }, BTOOLS.map(([v, n, ic]) => h('button', { type: 'button', id: 'bt-' + v, 'aria-pressed': String(v === t), 'aria-label': n, title: n, onclick: () => use(v) }, icon(ic)))));
    live.dataset.tool = t; if (foc) dlg.querySelector('#' + CSS.escape(foc))?.focus({ preventScroll: true });
  }
  function asPicture() { stopEdit(); picture9(items, paper, 0, 0, 4000).toBlob(v => { if (!v) return toast('That picture could not be made.'); sendFile([v], 'image/png', (b.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'brainstorm') + '.png'); say('Picture sent to your Downloads folder.'); }, 'image/png'); }
  const say = v => { const n = h('div', { class: 'bsay', role: 'status' }, v); stage.append(n); setTimeout(() => n.remove(), 3500); };
  function end9() { cancelAnimationFrame(frame); clearTimeout(settle); eye.disconnect(); removeEventListener('pagehide', bye); Scene.rest(false); dlg.close(); dlg.remove(); }
  function shut() {
    stopEdit(); if (cur || act) drop(); const keep = items.size > 0 || !fresh; if (keep) { if (hist.length || seed || extra.paper || !rec.thumb) { try { const v = items.size ? picture9(items, paper, 480, 300).toDataURL('image/webp', .8) : ''; extra.thumb = v; THUMBS.set(b.id, v); } catch (_) { } } flush(); ready(); const m = S.boards.find(x => x.id === b.id); if (m && (hist.length || fresh)) { m.at = today(); m.words = order9(items).filter(x => x.v).map(x => x.v).join(' ').slice(0, 4000); } save(); } else S.boards = S.boards.filter(x => x.id !== b.id); end9(); render(); $('#bd-' + b.id)?.focus({ preventScroll: true });
  }
  function remove() { stopEdit(); flush(); end9(); if (fresh && !S.boards.some(x => x.id === b.id)) return render(); undoable(`“${b.name}” deleted.`, () => S.boards = S.boards.filter(x => x.id !== b.id)); }
  const bye = () => { stopEdit(); if (cur?.t === 'pen') endPen(); flush(); writeNow(); }, eye = new ResizeObserver(size); addEventListener('pagehide', bye); dlg.addEventListener('cancel', e => { e.preventDefault(); if (sel.size) { sel.clear(); bars(); draw(); } else shut(); });
  document.body.append(dlg); bars(); Scene.rest(true); dlg.showModal(); size(); if (seed) { top = Math.max(...seed.map(x => x.z)); change(seed.map(x => [x.id, x])); hist = []; bars(); } fit(); eye.observe(stage); live.focus({ preventScroll: true });
}

/* ---------- the row of boards under the dream map ---------- */
function boardRow() {
  const thumb = b => { const im = h('img', { alt: '', draggable: 'false' }), set = v => { if (v) im.src = v; else im.hidden = true; }; if (THUMBS.has(b.id)) set(THUMBS.get(b.id)); else readBoard(b.id).then(r => { const v = cleanBoard({ thumb: r?.thumb }).thumb; THUMBS.set(b.id, v); set(v); }, () => { im.hidden = true; }); return im; };
  return h('div', { class: 'boards' }, h('div', { class: 'sub' }, h('h3', {}, 'Brainstorm by hand'), S.map.length > 0 && h('button', { type: 'button', class: 'mini', id: 'bd-map', onclick: () => newBoard(true) }, 'Draw on this map')), h('p', { class: 'hint' }, 'Endless pages for sketches, patterns, notes and arrows.'),
    h('div', { class: 'brgrid' }, h('button', { type: 'button', class: 'bnew', id: 'bd-new', onclick: () => newBoard() }, icon('plus'), 'New board'), S.boards.slice(0, ui.allBoards ? 100 : 7).map(b => h('button', { type: 'button', class: 'bthumb', id: 'bd-' + b.id, onclick: () => drawBoard(b) }, h('span', {}, thumb(b)), h('b', {}, b.name), h('small', {}, fmt(b.at, { month: 'short', day: 'numeric' }))))), S.boards.length > 7 && !ui.allBoards && h('button', { type: 'button', class: 'mini', onclick: () => { ui.allBoards = true; render(); } }, `Show all ${S.boards.length} boards`));
}
