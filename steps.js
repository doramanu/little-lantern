'use strict';
/* Undo and redo for the whole planner, resets, and sections of your own on the built-in pages.
   Loaded before app.js; it only defines things. */

const Steps = (() => {
  // Things that belong to this device or change by themselves are never undone.
  const SKIP = new Set(['v', 'w9', 'lock', 'sealed', 'sealAt', 'drive', 'lastBackup', 'auto', 'timer', 'htime', 'started', 'vs', 'va', 'got', 'rgot', 'qseen', 'slim']), SUB = new Set(['days', 'months', 'bk', 'reviews', 'bingo', 'lay', 'show', 'adds', 'stk', 'tale']);
  const CUT = '\n', LOCKED = /"[\w-]{1,40}\|[A-Za-z0-9+/=]{20,}\|[\w,-]*"/g, sig = v => (v.match(LOCKED) || []).join(), openNow = (p, v) => !!v && p.startsWith('days') && v.includes('"ag":true'), WHERE = ['view', 'day', 'jday', 'week', 'year', 'goalYear', 'monthly', 'inkDay'];
  let base = null, past = [], next = [], act = 0, heardAct = 0, used = -1, T = 0, typing = null, hideT = 0;
  const flat = () => {
    const m = new Map(); for (const [k, v] of Object.entries(S)) {
      if (SKIP.has(k) || v === undefined) continue;
      if (SUB.has(k) && v && typeof v === 'object') for (const [q, x] of Object.entries(v)) { if (x !== undefined && !((k === 'adds' || k === 'stk') && !x.length)) m.set(k + CUT + q, JSON.stringify(x)); }
      else if (Array.isArray(v) && v.every(x => x && typeof x.id === 'string')) { m.set(k + CUT + '@', JSON.stringify(v.map(x => x.id))); for (const x of v) m.set(k + CUT + '#' + x.id, JSON.stringify(x)); }
      else m.set(k, JSON.stringify(v));
    } return m;
  };
  // Something was locked or opened: its earlier words must not stay behind in the history.
  const forget = p => { for (const l of [past, next]) for (let i = l.length - 1; i >= 0; i--) if (l[i].d.delete(p) && !l[i].d.size) l.splice(i, 1); };
  function note(auto) {
    clearTimeout(T); T = 0; if (!base || locked) return; const now = flat(), d = new Map();
    for (const [p, v] of now) if (base.get(p) !== v) d.set(p, [base.get(p), v]); for (const [p, v] of base) if (!now.has(p)) d.set(p, [v, undefined]); base = now;
    for (const [p, [a, b]] of d) if (openNow(p, a) || openNow(p, b) || a && b && sig(a) !== sig(b)) { forget(p); d.delete(p); if (p.startsWith('spaces')) { const q = 'stk' + CUT + 'p-' + p.slice(p.indexOf('#') + 1); forget(q); d.delete(q); } }
    if (!d.size) return paint(); const last = past.at(-1), g = heardAct, near = last && last.g === g && Date.now() - last.at < 3000;
    if (!near && (auto || g === used)) return paint();
    if (near) { for (const [p, [a, b]] of d) { const was = last.d.get(p); if (was) { if (was[0] === b) last.d.delete(p); else was[1] = b; } else last.d.set(p, [a, b]); } last.at = Date.now(); if (!last.d.size) past.pop(); }
    else past.push({ g, at: Date.now(), d, on: Object.fromEntries(WHERE.map(k => [k, ui[k]])) });
    used = g; next = []; let size = 0; for (let i = past.length - 1; i >= 0; i--) { for (const [a, b] of past[i].d.values()) size += (a?.length || 0) + (b?.length || 0); if (size > 2e7 || past.length - i > 120) { past = past.slice(i + 1); break; } }
    paint(true);
  }
  const flush = auto => { if (T || auto) note(auto); };
  const heard = () => { heardAct = act; if (!base) return; clearTimeout(T); T = setTimeout(note, typing ? 900 : 0); };
  function put(o, p, v) {
    const i = p.indexOf(CUT), k = i < 0 ? p : p.slice(0, i), q = i < 0 ? '' : p.slice(i + 1), x = v === undefined ? undefined : JSON.parse(v);
    if (i < 0) { if (x === undefined) { if (Array.isArray(o[k])) o[k] = []; else delete o[k]; } else o[k] = x; }
    else if (SUB.has(k)) { o[k] ||= {}; if (x === undefined) delete o[k][q]; else o[k][q] = x; }
    else if (q[0] === '#') { const l = Array.isArray(o[k]) ? o[k] : o[k] = [], at = l.findIndex(y => y.id === q.slice(1)); if (x === undefined) { if (at >= 0) l.splice(at, 1); } else if (at < 0) l.push(x); else l[at] = x; }
    else if (x && Array.isArray(o[k])) { const l = o[k], had = l.filter(y => x.includes(y.id)).sort((a, b) => x.indexOf(a.id) - x.indexOf(b.id)); l.forEach((y, j) => { if (!x.includes(y.id)) had.splice(Math.min(j, had.length), 0, y); }); o[k] = had; }
  }
  function turn(st, back) {
    const o = JSON.parse(JSON.stringify(S)), now = flat(), l = [...st.d].map(([p, [a, b]]) => [p, back ? a : b]).filter(([p, v]) => { const c = now.get(p); return !openNow(c) && !(c && v && sig(c) !== sig(v)); });
    // whole values first, then single things, then their order
    const rank = p => p.includes(CUT) ? p.endsWith(CUT + '@') ? 2 : 1 : 0; l.sort((a, b) => rank(a[0]) - rank(b[0])).forEach(([p, v]) => put(o, p, v)); adopt(S, normalise(o));
    for (const d of Object.values(ui.decoAt || {})) { d.past = []; d.next = []; d.sel = null; }
    if (!$('dialog[open]')) { if (ui.view !== st.on.view) { lockAgain(st.on.view === 'journal' ? st.on.jday : ''); ui.build = null; ui.tidy = false; ui.enter = true; } for (const k of WHERE) if (st.on[k] !== undefined) ui[k] = st.on[k]; }
    base = flat(); hideUndo(); save(); clearTimeout(T); T = 0; applyTheme(); render();
  }
  function undo(upTo) {
    flush(); if (upTo && !past.includes(upTo)) return; if (!past.length) return toast('Nothing to undo.');
    let st; do { st = past.pop(); turn(st, true); next.push(st); } while (upTo && st !== upTo); paint(); toast('Undone.', ['Redo', () => redo()], 4000);
  }
  function redo() { flush(); const st = next.pop(); if (!st) return toast('Nothing to redo.'); turn(st, false); past.push(st); paint(); toast('Done again.', ['Undo', () => undo()], 4000); }
  // The buttons grey out when there is nothing to take back. On a phone a small pair shows for a moment after each change.
  function paint(fresh) {
    document.querySelectorAll('[data-st]').forEach(b => b.disabled = !(b.dataset.st === 'u' ? past : next).length); if (!fresh || !matchMedia('(max-width:860px)').matches || $('dialog[open]') || ui.tidy || ui.build) return;
    let e = $('#stepp'); if (!e) { e = h('div', { id: 'stepp', role: 'group', 'aria-label': 'Undo and redo' }, pair('sp')); document.body.append(e); } paint(); e.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(() => e.classList.remove('on'), 7000);
  }
  // Two buttons for a toolbar. `after` redraws an open window.
  function pair(id, after, words) {
    const b = (k, n, ic, fn) => h('button', { type: 'button', class: words ? 'mini' : 'ib', id: `${id}-${k}`, 'data-st': k, 'aria-label': n, title: `${n} (Ctrl ${k === 'u' ? 'Z' : 'Y'})`, disabled: !(k === 'u' ? past : next).length, ...(after ? { [k === 'u' ? 'data-undo' : 'data-redo']: '' } : {}), onclick: () => { fn(); after?.(); clearTimeout(hideT); hideT = setTimeout(() => $('#stepp')?.classList.remove('on'), 7000); } }, icon(ic), words && h('span', {}, n));
    return [b('u', 'Undo', 'undo', () => undo()), b('r', 'Redo', 'redo', redo)];
  }
  const texty = e => e instanceof HTMLTextAreaElement || e instanceof HTMLInputElement && !/^(checkbox|radio|range|color|button|file)$/.test(e.type) || !!e?.isContentEditable; let lastTyped = null;
  for (const t of ['pointerdown', 'keydown', 'click', 'change', 'drop', 'input']) addEventListener(t, e => {
    if (t === 'pointerdown' || t === 'keydown' && e.key === 'Enter') { if (typing) { typing = null; flush(); } } act++;
    if (t === 'input') { typing = texty(e.target) ? e.target : null; if (typing) lastTyped = e.target; }
  }, true);
  addEventListener('focusout', () => { if (typing) { typing = null; flush(); } }, true);
  addEventListener('keydown', e => {
    const k = e.key?.toLowerCase(); if (!(e.ctrlKey || e.metaKey) || e.altKey || k !== 'z' && k !== 'y' || e.defaultPrevented || ui.locked || locked) return;
    const back = k === 'z' && !e.shiftKey, a = document.activeElement; if (texty(a) && a === lastTyped) return;   // the text box has its own undo
    const dlg = [...document.querySelectorAll('dialog[open]')].at(-1), b = [...(dlg || $('#main')).querySelectorAll(back ? '[data-undo]' : '[data-redo]')].find(q => !q.disabled && q.offsetWidth);
    if (b) { e.preventDefault(); return b.click(); } if (dlg) return; e.preventDefault(); back ? undo() : redo();
  });
  return {
    heard, flush, undo, redo, pair, paint, rebase: () => { clearTimeout(T); T = 0; if (typeof S === 'object' && S && !locked) base = flat(); },
    clear() { past = []; next = []; this.rebase(); paint(); }, last() { flush(); const st = past.at(-1); return st && st.g === heardAct && Date.now() - st.at < 1000 ? st : null; }, can: () => [past.length, next.length]
  };
})();

/* ---------- sections of your own on the built-in pages ---------- */
const addsSaved = o => ({ adds: Object.fromEntries(Object.entries(o.adds && typeof o.adds === 'object' ? o.adds : {}).filter(([k, v]) => /^[a-z]{2,10}$/.test(k) && Array.isArray(v) && v.length).map(([k, v]) => [k, blocksSaved(v)])) });
const addsOf = v => ({ id: 'at-' + v, name: title(v), get blocks() { return S.adds[v] ||= []; }, set blocks(l) { S.adds[v] = l; } });
const addAt = k => { for (const [v, l] of Object.entries(S.adds)) { const b = l.find(x => 'b:' + x.id === k); if (b) return [v, b]; } return null; };
const addSection = () => blockGallery(addsOf(ui.view));
// They sit below the page's own boxes until you move them.
function drawAdds(main) { const l = canLay(ui.view) && liveBlocks(S.adds[ui.view] || []); if (!l?.length) return; const own = addsOf(ui.view); main.append(h('div', { class: 'mygrid adds9' }, l.map(b => { const e = blkBox(b, own); e.dataset.box = 'b:' + b.id; return e; }))); }

/* ---------- putting things back to how they started ---------- */
function resetPage(gone) {
  confirmDialog(`Reset ${navName(ui.view)}?`, 'Every box goes back to its usual place and size, and the ones you put away come back. Everything you wrote stays, and so do sections you added.', 'Reset page', () => slide(() => undoable('This page is back to how it started.', () => { delete S.lay[layKey()]; gone.forEach(k => setBox(k, true)); })));
}
function resetLook() {
  confirmDialog('Reset the look?', 'The menu, the boxes on every page and the colours of your themes go back to how they started. Everything you wrote stays, with your own pages and sections.', 'Reset the look', () => { undoable('The look is back to how it started.', () => { const n = normalise({}); for (const k of ['lay', 'nav', 'show', 'tint', 'tone', 'palAuto', 'dark', 'vista']) S[k] = n[k]; S.corners.forEach(c => delete c.off); }); applyTheme(); });
}
