'use strict';
/* Stickers and drawings on any page, and a memory from an earlier day on Today. Loaded before app.js; it only defines things. */

/* ---------- stickers on a page ----------
   Each one holds on to the box it was put on, so it stays with that box when things move or on a smaller screen:
   ak is the box, ax and ay the place inside it, aw the width in pixels and af that width as a share of the box. */
const STKMAX = 60, stkPage = v => v !== 'settings' && v !== 'reset';
function stkSaved(o) {
  const n = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : null, q = o.stk && typeof o.stk === 'object' && !Array.isArray(o.stk) ? o.stk : {}, out = {};
  for (const [v, l] of Object.entries(q).slice(0, 80)) {
    if (!/^[\w-]{1,50}$/.test(v) || v === '__proto__' || !Array.isArray(l) || v.startsWith('p-') && !(o.spaces || []).some?.(p => p && 'p-' + p.id === v) || v.startsWith('c-') && !(o.corners || []).some?.(c => c && 'c-' + c.id === v)) continue; const more = new Map(l.filter(p => p && typeof p.id === 'string').map(p => [p.id, p]));
    const r = decoSaved(l).filter(p => p.a !== 'lucky' && p.a !== 'mail').slice(0, STKMAX).map(p => { const m = more.get(p.id) || {}, x = n(m.ax, -3, 4), y = n(m.ay, -3, 20000), w = n(m.aw, 8, 3000), f = n(m.af, .01, 6); if (x !== null && y !== null && w && f) Object.assign(p, { ak: typeof m.ak === 'string' ? m.ak.slice(0, 60) : '', ax: x, ay: y, aw: w, af: f }); return p; }); if (r.length) out[v] = r;
  } return { stk: out };
}
const stkPics = () => Object.values(S.stk).flat().filter(p => p.a === 'pic').map(p => p.p);
// The things on a page a sticker can hold on to, by name.
function stkHolds(main) { const m = new Map(); main.querySelectorAll('[data-box],[data-blk]').forEach(e => { const k = e.dataset.box || 'k:' + e.dataset.blk; if (!m.has(k) && e.offsetWidth) m.set(k, e); }); [['~bn', '.bn'], ['~head', '.head'], ['~focus', '.fstage']].forEach(([k, q]) => { const e = main.querySelector(q); if (e) m.set(k, e); }); return m; }
// Where a box really sits on the page, without the wobble of edit mode or the lift under the mouse.
const flat9 = (e, L) => { let x = 0, y = 0, n = e; const top = $('#main'); while (n && n !== top) { x += n.offsetLeft + (n === e ? 0 : n.clientLeft); y += n.offsetTop + (n === e ? 0 : n.clientTop); n = n.offsetParent; } const r = e.getBoundingClientRect(), w = e.offsetWidth || r.width, t = e.offsetHeight || r.height; return n ? { x, y, w, h: t } : { x: r.left + r.width / 2 - w / 2 - L.left, y: r.top + r.height / 2 - t / 2 - L.top, w, h: t }; };
// Where each sticker belongs right now, or null when its box is not on the page.
function stkNow(p, holds, L) {
  if (p.ak === undefined) return { ...p }; let x, y, w = p.aw;
  if (p.ak) { const e = holds.get(p.ak); if (!e) return null; const b = flat9(e, L); x = b.x + p.ax * b.w; y = b.y + p.ay * b.h; w = Math.min(w, Math.max(.6, p.af) * b.w); } else { x = p.ax * L.width; y = p.ay; w = Math.min(w, Math.max(.6, p.af) * L.width); }
  return { ...p, x: x / L.width, y: y / L.width, s: w / L.width };
}
function stkHold(p, holds, L) {
  const x = p.x * L.width, y = p.y * L.width, w = p.s * L.width; let best = null;
  // The smallest box under it, or the nearest one when it sits in a gap.
  for (const [k, e] of holds) { const b = flat9(e, L), d = Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)); if (d < 260 && (!best || d < best.d - .5 || Math.abs(d - best.d) <= .5 && b.w * b.h < best.b.w * best.b.h)) best = { k, b, d }; }
  const b = best?.b; return { ...p, ak: best?.k || '', ax: b ? (x - b.x) / b.w : p.x, ay: b ? (y - b.y) / b.h : y, aw: w, af: w / (b ? b.w : L.width) };
}
const stkBox = () => $('#main .pgstk'), stkRect = () => { const r = stkBox().getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width || 1 }; };
// A new sticker starts small, in the part of the page you are looking at.
function stkStart(o, p, n) { const L = stkRect(); if (p.s === undefined) o.s *= clamp(480 / L.width, .3, 1); if (p.x === undefined) { o.x = innerWidth > 860 ? .3 + n * .13 % .5 : .25 + n * .19 % .5; o.y = (innerHeight * (.18 + n * .07 % .2) - L.top) / L.width; } }
const stkApi = v => decorator({ key: 'pg', own: true, sheet: true, plain: stkStart, big: 700,
  get: () => { const holds = stkHolds($('#main')), L = stkRect(); return { paper: '', look: null, deco: (S.stk[v] || []).map(p => stkNow(p, holds, L)).filter(Boolean) }; },
  set: o => { const holds = stkHolds($('#main')), L = stkRect(), away = (S.stk[v] || []).filter(p => !stkNow(p, holds, L)), l = [...away, ...o.deco.map(p => stkHold(p, holds, L))]; if (l.length > STKMAX) toast(`A page holds ${STKMAX} stickers.`); if (l.length) S.stk[v] = l.slice(0, STKMAX); else delete S.stk[v]; hideUndo(); save(); }, redraw: render });
let stkSeen = null;
// After a page is drawn: lay the stickers over it, and the tray when you are placing them.
function pageStickers(main) {
  const v = ui.view; if (ui.stick && ui.stick !== v) ui.stick = null; const on = ui.stick === v, l = S.stk[v]; stkSeen?.disconnect(); stkSeen = null; main.classList.toggle('sticking', on); if (!stkPage(v) || pageShut(v) || !on && (!l || ui.tidy || ui.build)) return;
  const box = h('div', { class: 'pgstk', 'aria-hidden': on ? null : 'true' }); main.append(box); let last = '';
  const lay = () => {
    if (!box.isConnected || dragging) return; const holds = stkHolds(main), L = stkRect(), now = (S.stk[v] || []).map(p => stkNow(p, holds, L)).filter(Boolean), sum = now.map(p => [p.id, p.x.toFixed(4), p.y.toFixed(4), p.s.toFixed(4)].join()).join('|'); if (sum === last && box.firstChild) return; last = sum;
    if (on) { const e = [...box.querySelectorAll('.dp')]; if (e.length === now.length && e.length) return now.forEach((p, i) => placeArt(e[i], p)); }
    box.replaceChildren(decoLayer(now, false, 0, on ? stkApi(v) : undefined));
  }; lay();
  if (on) main.append(h('div', { class: 'decobox stkdock', role: 'region', 'aria-label': 'Stickers' }, h('div', { class: 'row between' }, h('b', {}, `Stickers on ${navName(v)}`), h('button', { type: 'button', class: 'main', id: 'stk-done', onclick: () => { ui.stick = null; const st = ui.decoAt?.pg; if (st) { st.sel = null; st.tab = 'stick'; } render(); $('#tidy-go')?.focus({ preventScroll: true, focusVisible: false }); } }, 'Done')), stkApi(v).tray()));
  if (window.ResizeObserver && (on || l)) { let later = []; stkSeen = new ResizeObserver(() => { lay(); later.forEach(clearTimeout); later = [80, 350, 900].map(t => setTimeout(lay, t)); }); stkSeen.observe(main); main.querySelectorAll('[data-box],[data-blk],.bn').forEach(e => stkSeen.observe(e)); }
}
function stickMode() { ui.tidy = false; ui.build = null; ui.deco = ui.bedit = false; ui.stick = ui.view; render(); $('#stk-done')?.focus({ preventScroll: true, focusVisible: false }); }
const stickBtn = () => h('button', { type: 'button', class: 'mini', id: 'stk-go', onclick: stickMode }, icon('star9'), 'Stickers');
if (!PATHS_MORE.star9) PATHS_MORE.star9 = 'M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800L3.500 9.700l5.900-.9z';

/* ---------- a memory ---------- */
EXTRAS.mem9 = 'A memory'; SECTS.Today += ' mem9';
// One earlier day worth seeing again. Locked days never show here, and neither do heavy ones.
function memoryDay(now = today()) {
  const good = k => { const d = S.days[k]; return d && !d.lk && !d.ag && !(d.mood && d.mood < 3) && !!((d.entry || '').trim() || (d.line || '').trim() || (d.joy || '').trim() || d.pics?.length); }, back = (y, m, w) => { const d = date(now), t = new Date(d.getFullYear() - y, d.getMonth() - m, d.getDate() - w); return t.getDate() === d.getDate() || w ? key(t) : ''; };
  for (let y = 1; y <= 12; y++) if (good(back(y, 0, 0))) return [back(y, 0, 0), plural(y, 'year') + ' ago today'];
  for (const [m, w, n] of [[6, 0, 'Six months ago'], [3, 0, 'Three months ago'], [1, 0, 'A month ago'], [0, 7, 'A week ago']]) if (good(back(0, m, w))) return [back(0, m, w), n];
  const l = Object.keys(S.days).filter(k => k <= add(now, -10) && good(k) && (S.days[k].mood >= 4 || S.days[k].joy || S.days[k].pics?.length)).sort(); if (!l.length) return null;
  const k = l[Math.floor(rnd(+now.replace(/-/g, ''))() * l.length)]; return [k, 'From an earlier day'];
}
function memoryCard() {
  const m = memoryDay(); if (!m) return null; const [k, when] = m, d = peek(k), t = [d.joy, d.line, d.entry].map(x => (x || '').trim()).find(Boolean) || '', p = d.pics?.[0];
  return card('A memory', { class: 'mem9' }, h('div', { class: 'memin' }, p && h('div', { class: 'mempic' }, picImg(p)), h('div', {}, h('small', {}, `${when}, ${longDate(k)}`), t && h('p', {}, t.length > 220 ? t.slice(0, 220).replace(/\s+\S*$/, '') + '…' : t), h('button', { type: 'button', class: 'mini', id: 'mem-open', onclick: () => { go('journal'); ui.jday = k; render(); } }, 'Open that day'))));
}
