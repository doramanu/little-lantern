'use strict';
/* A lock for the pages people make themselves, with the same one password as everything else.
   A locked page keeps its name and icon. Its blocks, its own cover picture and its stickers are scrambled into p.lk, and its pictures one by one.
   While it is open (p.ag) it works like any page, and it locks itself again when you leave. Boxes moved here from other pages stay as pointers, because what they hold belongs to their own page. Loaded before app.js; it only defines things. */
Object.assign(PATHS_MORE, { lock9: 'M7.500 11V8a4.500 4.500 0 0 1 9 0v3M5.500 11h13v9h-13zM12 14.500v2' });
const pageLockSaved = p => { const l = lkList(p.lk); return l.length ? { lk: l } : p.ag === true ? { ag: true } : {}; };
const pageShut = v => !!ownOf(v)?.lk?.length && v.startsWith('p-'), spaceOf = id => S.spaces.find(p => p.id === id), openPages = () => S.spaces.filter(p => p.ag);
// What a page holds that nobody else should read. On a page that is locked already, this is what arrived later.
const pageWords = p => ({ blocks: p.lk ? p.blocks.filter(b => b.t !== 'box') : p.blocks, cover: p.cover?.p ? p.cover : null, stk: S.stk['p-' + p.id] || [] });
const pageLoose = p => { const f = pageWords(p); return f.blocks.length > 0 || !!f.cover || f.stk.length > 0; };
const pagePicIds = f => [...new Set([f.cover?.p, ...f.blocks.filter(b => b.t === 'pics').flatMap(b => b.l.map(x => x.p)), ...f.stk.filter(p => p.a === 'pic').map(p => p.p)].filter(Boolean))];
// Only for this visit: how each open page looked when it was opened, so one that was only read goes back exactly as it was.
const opened9 = new Map(), shutting9 = new Map();
const pageLockPics = () => [...S.spaces.flatMap(p => (p.lk || []).flatMap(tailOf)), ...[...opened9.values()].flatMap(r => r.old)];
function lockPage(id, quiet) { if (shutting9.has(id)) return shutting9.get(id); const w = shutPage(id, quiet).catch(() => false).finally(() => shutting9.delete(id)); shutting9.set(id, w); return w; }
async function shutPage(id, quiet) {
  if (!S.va && (quiet || !await newVault())) return false; const key = S.va, v = 'p-' + id;
  for (let i = 0; i < 4; i++) {
    const p = spaceOf(id); if (!p) { opened9.delete(id); return false; } if (!p.ag && !pageLoose(p) && (p.lk || !p.blocks.length)) return true;
    const f = pageWords(p), snap = JSON.stringify(f), was = JSON.stringify(p.lk || null), r = p.ag ? opened9.get(id) : null, plain = pagePicIds(f), map = {}, fresh = []; let lk = null;
    if (r && r.snap === snap && r.lk.every(l => S.vs[keyOf(l)])) lk = r.lk;
    else try {
      for (const q of plain) {
        const had = r?.map[q]; if (had && had[1] === key) { map[q] = had[0]; continue; }
        const t = await getPic(q); if (!t) { if (!S.drive.on) continue; await dropPics(fresh); if (!quiet) toast('A picture on this page has not arrived here yet. Sync first, then lock it.', null, 9000); return false; }
        const n = uid(), u = 'data:image/webp;base64,' + await shutText(key, t); fresh.push(n); await Vault.run('readwrite', o => o.put(u, picKey(n))); map[q] = n;
      }
      lk = [await lockText(key, JSON.stringify({ g: f, m: map }), Object.values(map).join(','))];
    } catch (_) { await dropPics(fresh); if (!quiet) toast('This page could not be locked. Nothing was changed.'); return false; }
    // Something changed while it was being scrambled: begin again with what is there now.
    if (spaceOf(id) !== p || JSON.stringify(pageWords(p)) !== snap || JSON.stringify(p.lk || null) !== was) { await dropPics(fresh); continue; }
    const mine = f.blocks.map(b => b.id), old = r?.old || []; opened9.delete(id); hideUndo(); for (const k of Object.keys(ui.drafts)) if (mine.some(b => k.includes(b))) delete ui.drafts[k];
    p.blocks = p.blocks.filter(b => b.t === 'box'); if (f.cover) p.cover = null; delete S.stk[v]; delete p.ag; p.lk = [...(p.lk || []), ...lk]; save();
    if (ui.view === v && !ui.locked) { ui.build = ui.stick = null; render(); } await dropPics([...plain, ...old]); if (!quiet) toast(`${p.name} is locked.`); return true;
  }
  return false;
}
// Puts everything that was locked for one page back together. The same block changed in two places is kept twice, so nothing is lost.
function joinPage(l, p) {
  const j = JSON.stringify, id = 'p-' + p.id, add = (o, x) => { const y = o.find(q => q.id === x.id); if (!y) o.push(x); else if (j(y) !== j(x)) o.push({ ...x, id: uid() }); }, now = pageWords(p), boxes = new Map(p.blocks.filter(b => b.t === 'box').map(b => [b.k, b])), out = { blocks: [], cover: now.cover, stk: [] };
  for (const g of [...l, now]) { for (const b of g.blocks) if (b.t !== 'box') add(out.blocks, b); else if (boxes.has(b.k)) { out.blocks.push(boxes.get(b.k)); boxes.delete(b.k); } out.cover ||= g.cover; g.stk.forEach(q => add(out.stk, q)); }
  out.blocks.push(...boxes.values()); out.stk = stkSaved({ spaces: [p], stk: { [id]: out.stk } }).stk[id] || []; return out;
}
// Takes the lock off. With `again` the page locks itself when you leave it.
async function freePage(id, again) {
  const p = spaceOf(id); if (!p?.lk) return false; const was = JSON.stringify(p.lk), list = p.lk.slice(), pics = {}, got = []; for (const lk of list) if (!await withKey(keyOf(lk))) return false;
  for (const lk of list) { let o; try { o = JSON.parse(await openText(lk)); } catch (_) { } if (!o?.g) { toast('This page could not be opened.'); return false; } const g = o.g; got.push({ blocks: blocksSaved(g.blocks), cover: g.cover?.p ? coverSaved(g.cover) : null, stk: Array.isArray(g.stk) ? g.stk : [] }); for (const [q, n] of Object.entries(o.m || {})) pics[q] ||= [n, keyOf(lk)]; }
  for (const [q, at] of Object.entries(pics)) { const t = await openPic(at); if (!t && !S.drive.on) continue; if (!t) { toast('A picture on this page has not arrived here yet. Sync first, then try again.', null, 9000); return false; } await Vault.run('readwrite', o => o.put(t, picKey(q))); PICS.set(q, t); }
  const x = spaceOf(id); if (JSON.stringify(x?.lk) !== was) return false; const alone = list.length === 1 && !pageLoose(x), old = list.flatMap(tailOf), f = joinPage(got, x); hideUndo();
  if (again) opened9.set(id, { old, map: pics, lk: list, snap: '' });
  commit(() => { delete x.lk; x.blocks = f.blocks; if (f.cover) x.cover = f.cover; if (f.stk.length) S.stk['p-' + id] = f.stk; if (again) x.ag = true; });
  if (again) { if (alone && opened9.has(id)) opened9.get(id).snap = JSON.stringify(pageWords(spaceOf(id))); } else await dropPics(old); return true;
}
async function keepOpen(id) { const p = spaceOf(id); if (!p) return; if (!p.ag) { if (!await freePage(id)) return; } else { const old = opened9.get(id)?.old || []; opened9.delete(id); commit(() => delete p.ag); await dropPics(old); } toast('The lock is off.'); }
// Everything open right now, locked again: before a backup or a sync, after a while away, and when the planner shuts.
const openPlain = () => openPages().length > 0 || againDays().length > 0;
const openPicIds = () => new Set([...openPages().flatMap(p => pagePicIds(pageWords(p))), ...againDays().flatMap(k => dayPicIds(S.days[k]))]);
async function shutOpen() { for (const p of openPages()) await lockPage(p.id, true); for (const k of againDays()) await lockDay(k, true); }
const leavePages = () => { for (const id of opened9.keys()) if (ui.view !== 'p-' + id) { const p = spaceOf(id); p?.ag ? lockPage(id, true) : opened9.delete(id); } };
const pageLockBtn = p => p.ag ? h('button', { type: 'button', class: 'mini on9', id: 'own-lock', onclick: () => lockPage(p.id) }, icon('lock9'), 'Lock it again') : p.blocks.length > 0 && iconBtn('lock9', 'Lock this page', () => lockPage(p.id), { id: 'own-lock' });
function lockedSpace(p) {
  return [p.cover && coverBox(p.cover), h('div', { class: 'head ownhead' }, h('span', { class: 'pic9i' }, icon9(p.icon)), h('h1', {}, p.name), h('span', { class: 'grow9' }), h('button', { type: 'button', class: 'mini', id: 'own-set', onclick: () => pageDialog(p) }, 'Name and icon')),
    h('section', { class: 'card lockpg' }, h('div', { class: 'lockin' }, lockArt(), h('h2', {}, 'This page is locked'), h('p', { class: 'hint' }, 'It locks itself again when you leave it.'), pageLoose(p) && h('p', { class: 'hint' }, 'Something was added here after you locked it. It joins the page when you open it.', ' ', h('button', { type: 'button', class: 'mini', id: 'pl-join', onclick: () => lockPage(p.id) }, 'Lock it too')),
      h('button', { type: 'button', class: 'main', id: 'pl-open', onclick: async () => { if (await freePage(p.id, true)) $('#own-lock')?.focus({ preventScroll: true, focusVisible: false }); } }, 'Open it'), h('button', { type: 'button', class: 'link', id: 'pl-off', onclick: () => keepOpen(p.id) }, 'Take the lock off')))];
}
