'use strict';
/* The big vision board: one large sheet for a board you already made, or for as many pictures, words and stickers as you like.
   The small dream cards stay in life.js. Loaded before app.js; it only defines things. */

const VSHAPES = [[1.6, 'Wide'], [1, 'Square'], [.75, 'Tall']];
function visionSaved(o) {
  const b = o.vb && typeof o.vb === 'object' ? o.vb : {}, had = Array.isArray(o.vision) && o.vision.length > 0;   // anyone with dream cards already keeps seeing them first
  return { vb: { view: ['big', 'pins'].includes(b.view) ? b.view : had ? 'pins' : 'big', full: picId(b.full), r: Number.isFinite(b.r) ? clamp(b.r, .4, 3) : 1.6, paper: typeof b.paper === 'string' && PAPERS[b.paper] ? b.paper : '', look: lookSaved(b.look) || null, deco: decoSaved(b.deco), neat: b.neat !== false } };
}
const visionPics = () => [S.vb.full, ...S.vb.deco.filter(p => p.a === 'pic').map(p => p.p)].filter(Boolean);
const visAny = () => !!S.vb.full || S.vb.deco.length > 0;
let visDraw = null;   // redraws the arranging window while it is open

/* ---------- pictures ---------- */
const VRATIO = new Map();
async function visRatio(id) { if (VRATIO.has(id)) return VRATIO.get(id); let r = 1; try { const im = new Image(); im.src = await getPic(id); await im.decode(); r = im.naturalWidth / im.naturalHeight || 1; VRATIO.set(id, r); } catch (_) { } return r; }
// Puts the pictures in even rows that fill the sheet. Words and stickers stay where they are.
async function visNeat() {
  const l = S.vb.deco.filter(p => p.a === 'pic'); if (!l.length) return; const K = (await Promise.all(l.map(p => visRatio(p.p)))).map(a => .19 + .9 / a), all = K.reduce((a, k) => a + 1 / k, 0), H = 1 / S.vb.r, m = .025, g = .016, room = H - 2 * m; let best = null;
  for (let n = 1; n <= Math.min(l.length, 14); n++) {
    const rows = Array.from({ length: n }, () => []); let at = 0; K.forEach((k, i) => { rows[Math.min(n - 1, Math.floor((at + .5 / k) / all * n))].push(i); at += 1 / k; });
    const L = rows.filter(r => r.length).map(r => ({ r, h: (1 - 2 * m - g * (r.length - 1)) / r.reduce((a, i) => a + 1 / K[i], 0) })), t = L.reduce((a, q) => a + q.h, 0) + g * (L.length - 1), fit = Math.min(t / room, room / t); if (!best || fit > best.fit) best = { fit, L, t };
  }
  const f = Math.min(1, room / best.t), to = new Map(); let y = (H - best.t * f) / 2;
  for (const { r, h: tall } of best.L) { const wide = r.reduce((a, i) => a + tall / K[i], 0) + g * (r.length - 1); let x = (1 - wide * f) / 2; for (const i of r) { const w = tall / K[i] * f; to.set(l[i].id, { x: x + w / 2, y: y + tall * f / 2, s: clamp(w, .02, 1.6), r: [-1.1, .8, -.5, 1][i % 4] }); x += w + g * f; } y += (tall + g) * f; }
  S.vb.deco.forEach(p => { const q = to.get(p.id); if (q) Object.assign(p, q); }); S.vb.neat = true;
}
async function visAdd(files, full) {
  const l = [...files].filter(f => !f.type || f.type.startsWith('image/')); if (!l.length) return toast('That is not a picture. Try a JPG or PNG.');
  let bad = 0, put = []; for (const f of full ? l.slice(0, 1) : l) {
    if (!full && S.vb.deco.length + put.length >= 160) { toast('The board is full. Take something off first.'); break; }
    try { const v = await shrinkPic(f, full ? 2200 : 1000), id = uid(); await Vault.run('readwrite', o => o.put(v, picKey(id))); PICS.set(id, v); put.push([id, await visRatio(id)]); } catch (_) { bad++; }
  }
  if (bad) toast(put.length ? 'One or more pictures could not be used. Try a JPG or PNG.' : 'That picture could not be used. Try a JPG or PNG.'); if (!put.length) return;
  const snap = JSON.stringify(S.vb), b = S.vb; b.view = 'big';
  if (full) { b.full = put[0][0]; b.r = clamp(put[0][1], .4, 3); }
  else { const n = b.deco.filter(p => p.a === 'pic').length, s1 = b.full ? .2 : .26; put.forEach(([id], i) => b.deco.push({ id: uid(), a: 'pic', p: id, x: .16 + (n + i) * .23 % .7, y: Math.min(.16 + (n + i) * .17 % .6, .9 / b.r), s: s1, r: [-4, 3, -2, 5][(n + i) % 4] })); if (!b.full && b.neat) await visNeat(); }
  commit(); visDraw?.(); if (!bad) toast(full ? 'Your vision board is up.' : put.length === 1 ? 'Pinned to your board.' : `${put.length} pictures pinned to your board.`, ['Undo', () => { S.vb = visionSaved({ vb: JSON.parse(snap) }).vb; save(); render(); visDraw?.(); }]);
}
// One picture dropped or pasted onto an empty board may be a whole board, so ask.
function visGive(files) {
  const l = [...files].filter(f => !f.type || f.type.startsWith('image/')); if (l.length !== 1 || visAny()) return visAdd(files);
  dialog('Is this your whole vision board?', close => [h('p', {}, 'It can fill the board, or be one picture among others.'), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', id: 'vb-one', onclick: () => { close(); visAdd(l); } }, 'Pin it as one picture'), h('button', { type: 'button', class: 'main', id: 'vb-all', onclick: () => { close(); visAdd(l, true); } }, 'Yes, fill the board'))]);
}
addEventListener('paste', e => {
  if (!document.querySelector('#main .vbwrap') || e.target.closest?.('input,textarea,[contenteditable]')) return; const d = [...document.querySelectorAll('dialog[open]')].at(-1); if (d && !d.classList.contains('vbdlg')) return;
  const f = [...(e.clipboardData?.files || [])].filter(q => q.type.startsWith('image/')); if (f.length) { e.preventDefault(); visGive(f); }
});
const visPick = (id, label, cls, full) => { const inp = h('input', { type: 'file', accept: 'image/*', multiple: !full, hidden: true, id: id + '-f', 'aria-label': label, onchange: e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) visAdd(f, full); } }); return [h('button', { type: 'button', class: cls, id, onclick: () => inp.click() }, label), inp]; };

/* ---------- the board ---------- */
function visSheet(api) {
  const b = S.vb; return h('div', { class: `vb lsheet ${lookClass(b.paper, b.look)}${b.full ? ' one' : ''}`, style: `--r:${b.r}` }, b.full ? picImg({ id: b.full, note: 'My vision board' }, 'vbfull') : null, api ? decoLayer(b.deco, false, 0, api) : [decoLayer(b.deco, true), decoLayer(b.deco, false)]);
}
function visLarge() { dialog('My vision board', close => [h('div', { class: 'vbstage' }, visSheet()), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', id: 'vb-ed2', onclick: () => { close(); visEdit(); } }, 'Arrange and decorate'), h('button', { type: 'button', class: 'main', onclick: close }, 'Close'))], 'vbbig'); }
function visEdit() {
  if (ui.decoAt) delete ui.decoAt.vb; const pics = l => JSON.stringify(l.filter(p => p.a === 'pic').map(p => [p.id, p.x, p.y, p.s, p.r]));
  dialog('Arrange your board', (close, draw) => {
    visDraw = draw; const b = S.vb, api = decorator({ key: 'vb', own: true, big: 1000, sheet: true, get: () => ({ paper: S.vb.paper, look: S.vb.look, deco: S.vb.deco }), set: o => { if (pics(o.deco) !== pics(S.vb.deco)) S.vb.neat = false; Object.assign(S.vb, { paper: o.paper || '', look: o.look || null, deco: o.deco }); hideUndo(); save(); }, redraw: draw });
    return h('div', { class: 'deco2 vbedit' }, h('div', { class: 'row vbtools' }, visPick('vb-more', 'Add pictures', 'mini'), !b.full && b.deco.filter(p => p.a === 'pic').length > 1 && h('button', { type: 'button', class: 'mini', id: 'vb-neat', onclick: async () => { api.keep({ ...{ paper: b.paper, look: b.look }, deco: b.deco.map(p => ({ ...p })) }); await visNeat(); save(); draw(); } }, 'Arrange neatly'), !b.full && choice('vb-shape', VSHAPES, b.r, async v => { S.vb.r = v; if (S.vb.neat) await visNeat(); save(); draw(); }, 'Shape of the board')),
      visSheet(api), h('div', { class: 'decobox' }, api.tray()), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', id: 'vb-ok', onclick: close }, 'Done')));
  }, 'wide letterdlg vbdlg', () => { visDraw = null; render(); });
}
function bigBoard() {
  const b = S.vb, over = on => e => { if (![...(e.dataTransfer?.types || [])].includes('Files')) return; e.preventDefault(); e.currentTarget.classList.toggle('over', on); }, mouse = matchMedia('(pointer:fine)').matches;
  return h('div', { class: 'vbwrap', ondragover: over(true), ondragleave: over(false), ondrop: e => { over(false)(e); const f = [...(e.dataTransfer?.files || [])]; if (f.length) visGive(f); } },
    visAny() ? [h('div', { class: 'vbview', onclick: e => { if (!e.target.closest('.tap9')) visLarge(); } }, visSheet()),
      h('div', { class: 'row vbtools' }, visPick('vb-add', 'Add pictures', 'mini'), h('button', { type: 'button', class: 'mini', id: 'vb-edit', onclick: visEdit }, 'Arrange and decorate'), h('button', { type: 'button', class: 'mini', id: 'vb-open', onclick: visLarge }, 'Open large'), visPick('vb-full', b.full ? 'Use another board picture' : 'Use one finished picture', 'mini', true),
        b.full && h('button', { type: 'button', class: 'mini', id: 'vb-off', onclick: () => undoable('The big picture is off the board.', () => { S.vb.full = null; S.vb.r = 1.6; }) }, 'Take the big picture off'), h('button', { type: 'button', class: 'mini', id: 'vb-clear', onclick: () => undoable('The board is empty again.', () => { Object.assign(S.vb, { full: null, r: 1.6, paper: '', look: null, deco: [], neat: true }); }) }, 'Clear the board'))]
      : h('div', { class: 'vb vbnew' }, h('h3', {}, 'Your vision board goes here'), h('p', {}, 'Already made one? Put the whole picture up. Or start with an empty board and pin as many pictures as you like.'), h('div', { class: 'row mid' }, visPick('vb-full', 'Add my finished board', 'main', true), visPick('vb-add', 'Pin pictures', 'quiet'), h('button', { type: 'button', class: 'quiet', id: 'vb-edit', onclick: visEdit }, 'Start with words and stickers')), mouse && h('p', { class: 'hint' }, 'You can also drag pictures here, or copy one and press Ctrl+V.')));
}
function visionBoard() {
  const v = S.vb.view; return card('Vision board', { class: 'vision', side: choice('vbv', [['big', 'Big board'], ['pins', 'Dream cards']], v, k => commit(() => S.vb.view = k), 'Kind of vision board') }, v === 'big' ? bigBoard() : dreamCards());
}

/* ---------- the board as a page of the year book ---------- */
function visPage(out) {
  const b = S.vb, w = Math.round(Math.min(500, 590 * b.r)), tone = b.look?.tone && TONES[b.look.tone]; return h('div', { class: `p9-${b.paper || 'plain'}`, style: `position:relative;overflow:hidden;margin:18px auto 0;width:${w}px;height:${Math.round(w / b.r)}px;background:var(--pap,none),${tone ? tone[1] : '#fffaf0'};box-shadow:0 6px 18px rgba(40,15,25,.22)` },
    b.full ? h('img', { 'data-pic': b.full, alt: '', style: 'display:block;width:100%;height:100%;object-fit:contain' }) : null, bookLayer(b.deco, true, out), bookLayer(b.deco, false, out));
}
