'use strict';
/* Moving boxes from one page to another, resizing them by their corner, and a menu with only the pages you use.
   A moved box is kept as a small block that points at it, so everything saved in the box stays where it was. Loaded before app.js; it only defines things. */

const SECTPAGE = { today: 'Today', week: 'Week', journal: 'Journal', reflect: 'Reflect', care: 'Care', home: 'Home', studio: 'Studio', nook: 'Nook', goals: 'Goals', focus: 'Focus', year: 'Year' }, NOTBOX = ['reset', 'good3', 'joy'];
const boxesOf = v => [...(SECTS[SECTPAGE[v]] || '').split(' ').filter(k => k && !NOTBOX.includes(k)), ...(v === 'studio' ? S.corners.map(c => 'c:' + c.id) : [])];
const homeOf = k => k.startsWith('c:') ? 'studio' : Object.keys(SECTPAGE).find(v => boxesOf(v).includes(k));
const placesOf = () => [...Object.entries(S.adds), ...S.spaces.map(p => ['p-' + p.id, p.blocks]), ...S.corners.filter(c => c.blocks).map(c => ['c-' + c.id, c.blocks])];
let where9 = null;   // which page each moved box is on, worked out once each time the page is drawn
const movedTo = k => { if (!where9) { where9 = new Map(); for (const [v, l] of placesOf()) for (const b of l) if (b.t === 'box' && !where9.has(b.k)) where9.set(b.k, [v, b.id]); } return where9.get(k); };
let grab9 = null, got9 = new Map();
const freshBoxes = () => { where9 = null; got9 = new Map(); };
// Draws a box that lives on another page: its page is built unseen, and only this box is made.
function grabBox(k) {
  const v = homeOf(k); if (!v || grab9 || !boxShown(k)) return null; if (got9.has(k)) return got9.get(k);
  const views = { today: viewToday, week: weekPage, care: viewCare, home: viewHome, nook: viewNook, goals: viewGoals, focus: viewFocus, year: viewYear, journal: viewJournal, reflect: viewReflect, studio: viewStudio }, gone = ui.gone, mon = ui.monthly;
  const want = new Set(boxesOf(v).filter(q => movedTo(q) && boxShown(q))); ui.gone = [];
  try {
    for (const part of v === 'today' ? [partOf(), 'day', 'am', 'pm'] : v === 'week' ? ['w', 'm'] : ['']) { if (v === 'week') ui.monthly = part === 'm'; grab9 = { want, part, got: got9 }; views[v](); if ([...want].every(q => got9.get(q))) break; }
  } finally { grab9 = null; ui.gone = gone; ui.monthly = mon; }
  const e = got9.get(k) || null; got9.set(k, e); return e;
}
function boxView(b) {
  if (movedTo(b.k)?.[1] !== b.id) return null; const e = grabBox(b.k); if (e) { delete e.dataset.box; return e; }
  return ui.tidy || ui.build ? h('section', { class: 'card' }, h('h2', {}, boxName(b.k) || 'Box'), h('p', { class: 'hint' }, homeOf(b.k) ? 'It shows up when it has something to say.' : 'This box was removed.')) : null;
}
const blkName = b => b.n || (b.t === 'box' ? boxName(b.k) || 'Box' : BLOCKS[b.t]?.n) || 'Section';
const liveBlocks = l => ui.tidy || ui.build ? l : l.filter(b => b.t !== 'box' || boxView(b));

/* ---------- moving ---------- */
const placeOf = v => ownOf(v) || addsOf(v), holds = v => !!ownOf(v) && !pageShut(v) || canLay(v);
function moveBox(k, b, to) {
  const from = ui.view, name = b ? blkName(b) : boxName(k), key = b?.t === 'box' ? b.k : b ? null : k, back = key && homeOf(key) === to, D = placeOf(to); if (!back && D.blocks.length >= BMAX) return toast('That page is full.');
  slide(() => undoable(`${name} is on ${navName(to)} now.`, () => {
    if (b) { const A = placeOf(from); A.blocks = A.blocks.filter(q => q.id !== b.id); } if (key) { for (const [, l] of placesOf()) for (let i = l.length - 1; i >= 0; i--) if (l[i].t === 'box' && l[i].k === key) l.splice(i, 1); setBox(key, true); }
    if (!back) D.blocks.push(b || blocksSaved([{ id: uid(), t: 'box', k, w: S.lay[from]?.w[k] ?? WIDE9[k] ?? 0 }])[0]);
  }));
  if (to === from) { const e = back ? boxAt(key) : document.getElementById('bk-' + placeOf(to).blocks.at(-1)?.id); e?.scrollIntoView({ block: 'center', behavior: lively() ? 'smooth' : 'auto' }); }
}
function moveDialog(k, b) {
  const name = b ? blkName(b) : boxName(k), key = b?.t === 'box' ? b.k : b ? null : k, usual = key && homeOf(key);
  dialog(`Move ${name}`, close => [h('p', { class: 'hint' }, 'Everything in it moves along. You can bring it back any time.'),
    h('div', { class: 'pages9' }, navAll().filter(v => v !== ui.view && holds(v)).sort((x, y) => (y === usual) - (x === usual)).map(v => h('button', { type: 'button', id: 'to-' + v, onclick: () => { close(); moveBox(k, b, v); } }, navIcon(v), h('span', {}, navName(v)), v === usual && h('small', {}, 'Its usual page'))))], 'quick');
}
// "Add a section" also offers every box from the other pages.
function bringList(close) {
  const here = ui.view, L = navAll().filter(v => SECTPAGE[v]).map(v => [v, boxesOf(v).filter(k => (movedTo(k)?.[0] || v) !== here)]).filter(x => x[1].length);
  return h('details', { class: 'bring9' }, h('summary', {}, h('b', {}, 'Bring a box from another page'), h('small', {}, 'It moves here with everything in it.')), L.map(([v, l]) => [h('h4', {}, navName(v)), h('div', { class: 'chips' }, l.map(k => h('button', { type: 'button', id: 'br-' + k, onclick: () => { close?.(); moveBox(k, null, here); } }, boxName(k))))]));
}

/* ---------- resizing by the corner ---------- */
// Sideways it snaps to four widths, downwards it follows you. Press twice for the height that fits.
function corner9(name, read, write) {
  const go = (w, H) => write(clamp(w, 0, 3), H ? clamp(Math.round(H / 20) * 20, 120, 1400) : 0);
  return h('button', { type: 'button', class: 'rs9', 'aria-label': `Resize ${name}. Use the arrow keys, or press twice for its natural height.`, title: 'Drag to resize. Press twice for its natural height.', ondblclick: e => { e.stopPropagation(); go(read().w, 0); },
    onkeydown: e => { const r = read(), dw = { ArrowLeft: -1, ArrowRight: 1 }[e.key], dh = { ArrowUp: -40, ArrowDown: 40 }[e.key]; if (!dw && !dh) return; e.preventDefault(); go(r.w + (dw || 0), dh ? (r.h || e.target.parentElement.offsetHeight) + dh : r.h); },
    onpointerdown: e => {
      if (e.button || dragging) return; e.preventDefault(); e.stopPropagation(); let box = e.target.closest('[data-box],[data-blk]'); const id = box.dataset.box, r0 = box.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; let moved = false, w = +(box.dataset.w ?? 0), H = +(box.dataset.h || 0), tall = !!H;
      const move = m => {
        if (m.pointerId !== e.pointerId) return; const dx = m.clientX - x0, dy = m.clientY - y0; if (!moved) { if (Math.hypot(dx, dy) < 5) return; moved = dragging = true; if (!box.closest('.mygrid:not(.adds9)') && canLay(ui.view)) { startLay(); applyLay($('#main')); box = boxAt(id); } document.documentElement.classList.add('sizing9'); }
        const g = box.closest('.mygrid'), W = g.clientWidth, part = (r0.width + dx) / W; w = W < 620 ? w : [1 / 3, 1 / 2, 2 / 3, 1].reduce((a, v, i, l) => Math.abs(v - part) < Math.abs(l[a] - part) ? i : a, 0); if (Math.abs(dy) > 14) tall = W >= 620; H = tall ? clamp(Math.round((r0.height + dy) / 20) * 20, 120, 1400) : 0;
        if (+box.dataset.w !== w || +(box.dataset.h || 0) !== H) { size9(box, w, H); Grid9.lay(g); }
      }, up = m => { if (m.pointerId !== e.pointerId) return; for (const [t, f] of ears) removeEventListener(t, f, true); document.documentElement.classList.remove('sizing9'); if (!moved) return; dragging = false; const hush = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', hush, true); setTimeout(() => removeEventListener('click', hush, true), 60); go(w, H); };
      const ears = [['pointermove', move], ['pointerup', up], ['pointercancel', up]]; for (const [t, f] of ears) addEventListener(t, f, true);
    } }, icon('corner9'));
}
function size9(e, w, H) { e.dataset.w = w; e.dataset.fix = ''; if (H) { e.dataset.h = H; e.style.setProperty('--bh', H + 'px'); } else { delete e.dataset.h; e.style.removeProperty('--bh'); } }
const goodH = v => Number.isInteger(v) && v >= 0 && v <= 1400;

/* ---------- a menu with only what you use ---------- */
function smallMenu() {
  const used = v => v.startsWith('p-') || ['today', 'week', 'journal', 'settings'].includes(v); dialog('A smaller menu', close => {
    const keep = new Set(navShown().filter(used)); return h('form', { onsubmit: e => { e.preventDefault(); close(); undoable('Your menu is smaller now.', () => { S.nav.x = NAVS.filter(v => !STAYS.includes(v) && !keep.has(v)); if (navOff(pageOn())) ui.view = 'today'; }); } },
      h('p', { class: 'hint' }, 'Tick the pages you want to see. The others keep everything in them, and search still finds them.'), h('div', { class: 'toggles' }, NAVS.filter(v => !STAYS.includes(v)).map(v => h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: 'sm-' + v, checked: keep.has(v), onchange: e => { e.target.checked ? keep.add(v) : keep.delete(v); } }), h('span', {}, navName(v))))), h('div', { class: 'row end' }, h('button', { class: 'main', id: 'sm-ok' }, 'Use this menu')));
  }, 'quick');
}
