'use strict';
/* Boxes of different sizes that fit together, and dragging things into a new order. Used by the pages people build themselves and by every other page once its boxes have been moved. Loaded before app.js; it only defines things. */
const Grid9 = (() => {
  const SPANS = [2, 3, 4, 6], GAP = 16, U = 4;
  const span = (w, W) => W < 620 ? 6 : W < 940 ? (w < 2 ? 3 : 6) : SPANS[w] || 2;
  // Each box goes to the highest free spot, then small holes under it are closed so the edges line up.
  function lay(box) {
    const W = box.clientWidth, L = [...box.children]; if (!W || !L.length) return; box.classList.add('grid9', 'sizing');
    L.forEach(e => e.classList.toggle('tallset', W >= 620 && !!e.dataset.h)); const P = L.map(e => { const n = span(+(e.dataset.w || 0), W); e.style.gridColumn = 'span ' + n; e.style.gridRow = 'auto'; return { e, n }; }); P.forEach(p => p.h = Math.ceil(p.e.offsetHeight));
    const sky = Array(6).fill(0); for (const p of P) { let best = null; for (let x = 0; x + p.n <= 6; x += p.n === 3 ? 3 : 2) { const y = Math.max(...sky.slice(x, x + p.n)); if (!best || y < best.y) best = { x, y }; } Object.assign(p, best); sky.fill(p.y + p.h + GAP, p.x, p.x + p.n); }
    // A box may grow a little sideways into empty space next to it. Then everything drops into place again at its new width.
    const hits = (p, a, b) => P.some(q => q !== p && q.x < b && a < q.x + q.n && q.y < p.y + p.h + GAP && p.y < q.y + q.h + GAP);
    if (W >= 620) { for (const p of P) { if ('fix' in p.e.dataset) continue; const max = p.n === 2 ? 3 : p.n === 3 ? 4 : 6; while (p.n < max && p.x + p.n < 6 && !hits(p, p.x + p.n, p.x + p.n + 1)) p.n++; while (p.n < max && p.x > 0 && !hits(p, p.x - 1, p.x)) { p.x--; p.n++; } if (p.n === 5) { p.n = 4; } }
      P.forEach(p => p.e.style.gridColumn = 'span ' + p.n); P.forEach(p => p.h = Math.ceil(p.e.offsetHeight)); sky.fill(0); for (const p of [...P].sort((a, b) => a.y - b.y)) { p.y = Math.max(...sky.slice(p.x, p.x + p.n)); sky.fill(p.y + p.h + GAP, p.x, p.x + p.n); } }
    const end = Math.max(...sky) - GAP;
    for (const p of P) { const low = p.y + p.h, under = P.filter(q => q.y >= low && q.x < p.x + p.n && p.x < q.x + q.n), to = under.length ? Math.min(...under.map(q => q.y)) - GAP : end, more = to - low; if (more > 0 && !p.e.dataset.h && more <= (under.length ? 300 : 190)) p.h += more; }
    for (const p of P) { p.e.style.gridColumn = `${p.x + 1} / span ${p.n}`; p.e.style.gridRow = `${Math.round(p.y / U) + 1} / span ${Math.round((p.h + GAP) / U)}`; }
    box.classList.remove('sizing'); watch(box);
  }
  // Something inside a box may arrive late, such as a picture. If it no longer fits, everything is placed again.
  const spills = b => { const end = b.getBoundingClientRect().bottom; return [...b.children].some(c => { const p = getComputedStyle(c).position; return p !== 'absolute' && p !== 'fixed' && c.getBoundingClientRect().bottom > end + 1; }); };
  let eye, tries = 0, last9 = 0;
  function watch(box) {
    eye ||= new ResizeObserver(es => { if (dragging) return; const bad = new Set(es.map(e => e.target.closest('.mygrid')).filter(g => g?.isConnected && [...g.children].some(c => !c.classList.contains('tallset') && spills(c)))); if (!bad.size) return; if (Date.now() - last9 > 2500) { tries = 0; last9 = Date.now(); } if (++tries < 9) requestAnimationFrame(() => bad.forEach(g => g.isConnected && !dragging && lay(g))); });
    if (box.dataset.seen) return; box.dataset.seen = '1'; for (const b of box.children) for (const c of b.children) eye.observe(c);
  }
  const all = () => document.querySelectorAll('.mygrid').forEach(lay); let T, W = innerWidth;
  addEventListener('resize', () => { if (innerWidth === W) return; W = innerWidth; clearTimeout(T); T = setTimeout(all, 90); });
  addEventListener('input', e => { const g = e.target.closest?.('.mygrid'); if (g && e.target.matches('textarea')) { clearTimeout(T); T = setTimeout(() => g.isConnected && !dragging && lay(g), 160); } });
  addEventListener('load', e => { const g = e.target.closest?.('.mygrid'); if (g && !dragging) { clearTimeout(T); T = setTimeout(() => g.isConnected && !dragging && lay(g), 60); } }, true);
  return { lay, all };
})();

/* Moves `item` among the things that match `sel` inside the lists. Everything else slides aside. `done` runs once, after letting go. */
function dragSort(e, item, { lists, sel, done, start, scroller }) {
  if (e.button || dragging) return; const x0 = e.clientX, y0 = e.clientY, pid = e.pointerId; let px = x0, py = y0, ghost = null, last = null, raf = 0, sx = -99, sy = -99; const settled = new Map();
  const down = () => py + (scroller || document.scrollingElement).scrollTop, moved = () => Math.hypot(px - sx, down() - sy) > 15;
  const items = () => lists().flatMap(l => [...l.querySelectorAll(sel)]), inside = (q, m = 0) => { const b = q.getBoundingClientRect(); return px >= b.left - m && px <= b.right + m && py >= b.top - m && py <= b.bottom + m; };
  const shift = change => {
    sx = px; sy = down();
    const L = items(), was = new Map(L.map(q => [q, q.getBoundingClientRect()])); change(); lists().forEach(l => l.classList.contains('mygrid') && Grid9.lay(l));
    if (lively()) for (const q of L) { if (q === item) continue; const a = was.get(q), b = q.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) > 2) { q.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1)' }); settled.set(q, performance.now() + 200); } }
  };
  const look = () => {
    const now = performance.now(), over = items().find(q => q !== item && inside(q) && !(settled.get(q) > now)); if (over !== last && moved()) last = null;
    if (over && over !== last && moved()) { last = over; const same = over.parentElement === item.parentElement, b = over.getBoundingClientRect(), after = same ? !!(item.compareDocumentPosition(over) & 4) : py > b.top + b.height / 2; shift(() => over[after ? 'after' : 'before'](item)); }
    else if (!over) { const l = lists().find(q => inside(q, 8)); if (l && !l.contains(item)) shift(() => l.append(item)); }
  };
  const lift = () => { start?.(); dragging = true; const r = item.getBoundingClientRect(); ghost = h('div', { class: 'lift9', style: `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` }); if (r.height > innerHeight * .4) ghost.classList.add('tall9'); const c = item.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(q => q.removeAttribute('id')); c.style.gridRow = c.style.gridColumn = ''; ghost.append(c); (item.closest('dialog') || document.body).append(ghost); item.classList.add('lifted'); raf = requestAnimationFrame(roll); };
  const roll = () => { if (!ghost) return; const top = 70, low = innerHeight - 80, by = py < top ? (py - top) / 5 : py > low ? (py - low) / 5 : 0; if (by) { (scroller || document.scrollingElement).scrollBy(0, by); look(); } raf = requestAnimationFrame(roll); };
  const move = m => { if (m.pointerId !== pid) return; px = m.clientX; py = m.clientY; if (!ghost) { if (Math.hypot(px - x0, py - y0) < 6) return; lift(); } m.preventDefault(); ghost.style.transform = `translate(${px - x0}px,${py - y0}px) rotate(1.2deg)`; look(); };
  const stop = async m => {
    if (m && m.pointerId !== pid) return; for (const [t, f] of ears) removeEventListener(t, f, true); if (!ghost) return; const g = ghost; ghost = null; cancelAnimationFrame(raf);
    const hush = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', hush, true); setTimeout(() => removeEventListener('click', hush, true), 60);
    const a = g.getBoundingClientRect(), b = item.getBoundingClientRect(); if (lively()) try { await g.animate([{}, { transform: `translate(${b.left - parseFloat(g.style.left)}px,${b.top - parseFloat(g.style.top)}px)` }], { duration: 170, easing: 'ease-out' }).finished; } catch (_) { }
    g.remove(); item.classList.remove('lifted'); dragging = false; done();
  };
  const ears = [['pointermove', move], ['pointerup', stop], ['pointercancel', stop]]; for (const [t, f] of ears) addEventListener(t, f, true);
}
const grip9 = (id, label, extra) => h('button', { type: 'button', class: 'grip9', id, 'aria-label': label + '. Use the arrow keys to move it.', title: 'Drag to move', ...extra }, icon('grip'));
const arrowsOf = (e, fn) => { const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); fn(by); } };
const nudge = (l, i, by) => { const j = clamp(i + by, 0, l.length - 1); if (i < 0 || j === i) return false; l.splice(j, 0, l.splice(i, 1)[0]); return true; };

/* ---------- moving and resizing the boxes every page already has ---------- */
const layKey = () => ui.view + (ui.view === 'week' && ui.monthly ? '-m' : ''), canLay = v => canTidy(v), SIZEN = ['Small', 'Half', 'Wide', 'Full'];
const WIDE9 = { jars: 3, cal: 3, wstats: 3, rings: 3, review: 3, reset: 3, steps: 3, tray: 3, mcal: 2, quote: 3, week: 3, pins: 3, glance: 3, stars: 3, sky: 3, watch: 3, library: 3, yboard: 3, season: 3, vision: 3, map: 3, bingo: 1, balance: 1, ysky: 2, heat: 3, mhab: 2, gallery: 2, asks: 3, shop: 1, trips: 1 };
const laySaved = o => ({ lay: Object.fromEntries(Object.entries(o.lay && typeof o.lay === 'object' ? o.lay : {}).filter(([k, v]) => /^[a-z]{2,10}(-m)?$/.test(k) && v && Array.isArray(v.o)).map(([k, v]) => [k, { o: [...new Set(v.o.filter(q => typeof q === 'string' && q.length < 60))].slice(0, 80), w: Object.fromEntries(Object.entries(v.w && typeof v.w === 'object' ? v.w : {}).filter(([q, n]) => q.length < 60 && Number.isInteger(n) && n >= 0 && n <= 3)), ...(v.h && typeof v.h === 'object' ? { h: Object.fromEntries(Object.entries(v.h).filter(([q, n]) => q.length < 60 && goodH(n))) } : {}) }])) });
const topBoxes = main => [...main.querySelectorAll('[data-box]')].filter(e => !e.parentElement.closest('[data-box]'));
// The first time something is moved, the page's own order and sizes are the starting point.
function startLay() {
  const k = layKey(); if (S.lay[k]) return S.lay[k]; const main = $('#main'), W = main.clientWidth - parseFloat(getComputedStyle(main).paddingLeft) - parseFloat(getComputedStyle(main).paddingRight), L = topBoxes(main).map(e => [e.dataset.box, e.getBoundingClientRect()]).sort((a, b) => Math.abs(a[1].top - b[1].top) > 60 ? a[1].top - b[1].top : a[1].left - b[1].left);
  return S.lay[k] = { o: L.map(x => x[0]), w: Object.fromEntries(L.map(([q, r]) => { const f = r.width / W; return [q, innerWidth < 900 ? WIDE9[q] || 0 : f < .42 ? 0 : f < .6 ? 1 : f < .85 ? 2 : 3]; })) };
}
function applyLay(main) {
  const L = S.lay[layKey()]; if (!L || !canLay(ui.view) || main.querySelector('.mygrid:not(.adds9)')) return; const B = topBoxes(main); if (!B.length) return;
  const at = q => { const i = L.o.indexOf(q.dataset.box); return i < 0 ? 999 : i; }, first = B[0]; let top = first; while (top.parentElement !== main) top = top.parentElement;
  const grid = h('div', { class: 'mygrid' }), old = new Set(B.map(b => b.parentElement)); top[ui.view === 'focus' ? 'after' : 'before'](grid);
  B.map((b, i) => [b, at(b), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).forEach(([b]) => { b.dataset.w = L.w[b.dataset.box] ?? WIDE9[b.dataset.box] ?? b.dataset.w ?? 0; b.style.height = ''; if (L.h?.[b.dataset.box] != null) size9(b, b.dataset.w, L.h[b.dataset.box]); grid.append(b); });
  for (let p of old) while (p && p !== main && !p.children.length && !p.textContent.trim()) { const q = p.parentElement; p.remove(); p = q; }
}
// In edit mode every box can be dragged, and has a size button.
function layTools(main) {
  if (!canLay(ui.view)) return;
  topBoxes(main).forEach(e => {
    const k = e.dataset.box, w = +(e.dataset.w ?? -1);
    e.append(h('div', { class: 'laybar' }, grip9('mv-' + k, 'Move ' + boxName(k), { onkeydown: v => arrowsOf(v, by => { const L = startLay(), on = topBoxes($('#main')).map(q => q.dataset.box), i = on.indexOf(k), to = on[i + by]; if (!to) return; const l = L.o.filter(q => q !== k), j = l.indexOf(to); if (j < 0) return; l.splice(by > 0 ? j + 1 : j, 0, k); slide(() => commit(() => L.o = l)); }) }),
      h('button', { type: 'button', class: 'szb', id: 'sz-' + k, 'aria-label': `Size of ${boxName(k)}: ${SIZEN[w] || 'as usual'}. Press to change it.`, onclick: () => { const L = startLay(); slide(() => commit(() => { L.w[k] = ((L.w[k] ?? 0) + 1) % 4; (L.h ||= {})[k] ??= 0; })); } }, icon('size9'), h('span', {}, SIZEN[w] || 'Size')), iconBtn('movepg', `Move ${boxName(k)} to another page`, () => { const a = addAt(k); moveDialog(a ? null : k, a?.[1]); }, { id: 'mo-' + k }), k.startsWith('b:') && addAt(k)[1].t !== 'box' && iconBtn('edit', 'Change ' + boxName(k), () => blockDialog(addsOf(ui.view), addAt(k)[1]), { id: 'ae-' + k.slice(2) })), corner9(boxName(k), () => { const L = S.lay[layKey()]; return { w: L?.w[k] ?? Math.max(0, +(e.dataset.w ?? 0)), h: L?.h?.[k] || 0 }; }, (w9, H) => { const L = startLay(); slide(() => commit(() => { L.w[k] = w9; (L.h ||= {})[k] = H; })); }));
  });
}
addEventListener('pointerdown', e => {
  if (!ui.tidy || !(e.target instanceof Element) || !canLay(ui.view)) return; const b = e.target.closest('#main [data-box]'), g = e.target.closest('.grip9'); if (!b || !g && (e.pointerType !== 'mouse' || e.target.closest('button'))) return; const box = topBoxes($('#main')).find(q => q.contains(b)); if (!box) return;
  dragSort(e, box, { lists: () => [...document.querySelectorAll('#main .mygrid')], sel: ':scope>[data-box]', start: () => { if (!document.querySelector('#main .mygrid:not(.adds9)')) { startLay(); applyLay($('#main')); $('#main').querySelectorAll('.mygrid').forEach(Grid9.lay); } }, done: () => { const L = startLay(), now = [...document.querySelectorAll('#main .mygrid>[data-box]')].map(q => q.dataset.box); commit(() => L.o = [...now, ...L.o.filter(q => !now.includes(q))]); } });
});
