'use strict';
/* Google Drive sync. Each person's planner goes to a hidden folder in their own Google Drive, and nowhere else.
   Nothing here contacts Google until someone switches it on. Loaded before app.js; it only defines things. */

// The site's Google client ID. It is public by design, and Google accepts it only from these two addresses. A copy hosted elsewhere needs its own; while empty, sync is not offered.
let DRIVE_ID = ['https://doramanu.github.io', 'http://127.0.0.1:4827'].includes(location.origin) ? '746695101458-199q57nqrtsvfomq53gk1eu1pb79jabe.apps.googleusercontent.com' : '';
let DRIVE_API = 'https://www.googleapis.com';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';   // only this app's own hidden folder, never the person's files
const SYNCV = 9;                                    // raise this whenever a new kind of saved data is added, so an older copy of the planner cannot drop it
const HERE = ['lock', 'sealed', 'sealAt', 'drive', 'lastBackup', 'auto', 'timer', 'htime', 'started', 'motion'];   // stays on each device
const canDrive = () => !!DRIVE_ID && /^https?:$/.test(location.protocol) && !!globalThis.crypto?.subtle;
const oops = (kind, more) => Object.assign(new Error(kind), { kind }, more);
const drv = { state: '', note: '', busy: false, again: false, seen: -1, last: 0, typed: 0, wait: 0 };

/* ---------- signing in ---------- */
let gisP = null, drvToken = null;
const TOKEN9 = 'lantern-drive-token';
try { drvToken = JSON.parse(sessionStorage.getItem(TOKEN9)); } catch (_) { }
const signedIn = () => !!drvToken?.t && drvToken.until > Date.now();
function holdToken(t) { drvToken = t; try { t ? sessionStorage.setItem(TOKEN9, JSON.stringify(t)) : sessionStorage.removeItem(TOKEN9); } catch (_) { } }
function gis() {
  return gisP ||= new Promise((ok, no) => { if (window.google?.accounts?.oauth2) return ok(); const s = h('script', { src: 'https://accounts.google.com/gsi/client', async: true }); s.onload = () => ok(); s.onerror = () => { gisP = null; s.remove(); no(oops('offline')); }; document.head.append(s); });
}
// Must run straight from a press, because it opens Google's own window.
async function signIn(who) {
  await gis(); return new Promise((ok, no) => {
    google.accounts.oauth2.initTokenClient({
      client_id: DRIVE_ID, scope: DRIVE_SCOPE, prompt: '', ...(who ? { login_hint: who } : {}),
      callback: r => { if (r.error || !r.access_token) return no(oops(r.error === 'access_denied' ? 'denied' : 'signin')); if (!String(r.scope || '').split(' ').includes(DRIVE_SCOPE)) return no(oops('scope')); holdToken({ t: r.access_token, until: Date.now() + (Number(r.expires_in) || 3600) * 1000 - 60000 }); ok(); },
      error_callback: e => no(oops(e?.type === 'popup_failed_to_open' ? 'popup' : 'closed'))
    }).requestAccessToken();
  });
}

/* ---------- talking to Drive ---------- */
async function gapi(path, opt = {}, whole) {
  if (!signedIn()) throw oops('tap'); const stop = new AbortController(), t = setTimeout(() => stop.abort(), 120000); let r;
  try { r = await fetch(whole ? path : DRIVE_API + path, { ...opt, signal: stop.signal, cache: 'no-store', headers: { ...opt.headers, Authorization: 'Bearer ' + drvToken.t } }); if (r.ok) return opt.raw ? r : opt.blob ? await r.blob() : r.status === 204 ? null : await r.json().catch(() => null); }
  catch (_) { throw oops('offline'); } finally { clearTimeout(t); }
  if (r.status === 401) { holdToken(null); throw oops('tap'); } if (r.status === 404) throw oops('missing');
  const why = await r.text().catch(() => ''); throw oops(/storageQuota/i.test(why) ? 'full' : /accessNotConfigured|SERVICE_DISABLED/.test(why) ? 'setup' : r.status === 429 || r.status >= 500 || /rateLimit/i.test(why) ? 'busy' : 'error');
}
const FILE9 = 'id,name,md5Checksum,createdTime';
async function driveList() {
  let l = [], page = ''; do { const r = await gapi(`/drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=${encodeURIComponent(`nextPageToken,files(${FILE9})`)}${page && '&pageToken=' + encodeURIComponent(page)}`); if (!Array.isArray(r?.files)) throw oops('error'); l = l.concat(r.files); page = r.nextPageToken || ''; } while (page);
  l.sort((a, b) => a.createdTime < b.createdTime ? -1 : a.createdTime > b.createdTime ? 1 : a.id < b.id ? -1 : 1); const m = new Map(), twice = []; for (const f of l) m.has(f.name) ? twice.push(f) : m.set(f.name, f); return { m, twice };
}
const driveDown = id => gapi(`/drive/v3/files/${encodeURIComponent(id)}?alt=media`, { blob: true });
const driveDrop = id => gapi(`/drive/v3/files/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(e => { if (e.kind !== 'missing') throw e; });
async function driveUp(id, name, blob) {
  const at = `/upload/drive/v3/files${id ? '/' + encodeURIComponent(id) : ''}?fields=${encodeURIComponent(FILE9)}&uploadType=`, method = id ? 'PATCH' : 'POST', type = 'application/octet-stream', meta = JSON.stringify(id ? {} : { name, parents: ['appDataFolder'] });
  if (blob.size > 4.5e6) {
    const r = await gapi(at + 'resumable', { method, raw: true, headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type }, body: meta }), to = r.headers.get('Location'); if (!to || !to.startsWith(DRIVE_API + '/')) throw oops('error');
    return gapi(to, { method: 'PUT', headers: { 'Content-Type': type }, body: blob }, true);
  }
  const cut = 'lantern' + uid().replace(/\W/g, '') + Date.now(); return gapi(at + 'multipart', { method, headers: { 'Content-Type': 'multipart/related; boundary=' + cut }, body: new Blob([`--${cut}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${cut}\r\nContent-Type: ${type}\r\n\r\n`, blob, `\r\n--${cut}--`]) });
}

/* ---------- what a file looks like: squeezed, or locked with the backup password ---------- */
const sealMark = q => q ? hexOf(un64(q.a.iv)).slice(0, 12) : '';
const ringOf = () => Vault.run('readonly', o => o.get('sync:keys')).then(l => l || []);
async function ringAdd(q) { const l = await ringOf(), f = sealMark(q); await Vault.run('readwrite', o => o.put([{ ...q, mark: f }, ...l.filter(x => x.mark !== f)].slice(0, 12), 'sync:keys')); }
async function mySeal() { if (!S.sealed) return null; const q = await sealOf().catch(() => null); if (!q?.key) throw oops('seal'); return q; }
async function wrapUp(text, q) { return new Blob([q ? await sealText(text, q) : typeof CompressionStream === 'function' ? await through(new TextEncoder().encode(text), new CompressionStream('gzip')) : text]); }
async function unwrap(blob) {
  let u = new Uint8Array(await blob.arrayBuffer()); try { if (u[0] === 0x1f && u[1] === 0x8b) u = await through(u, new DecompressionStream('gzip')); } catch (_) { throw oops('damaged'); }
  const text = new TextDecoder().decode(u); if (!text.startsWith('{"little":"locked"')) return { text, mark: '', seal: null };
  let o; try { o = JSON.parse(text); } catch (_) { throw oops('damaged'); } if (!isSealed(o)) throw oops('damaged');
  const mark = sealMark(o), q = (await ringOf()).find(x => x.mark === mark) || await sealByGoogle(o); if (q && !q.mark) await ringAdd(q); if (!q) throw oops('pass', { file: o });
  try { return { text: await unsealText(o, q.key), mark, seal: { key: q.key, a: q.a, b: q.b, hint: q.hint } }; } catch (_) { throw oops('damaged'); }
}
async function readDoc(id) {
  const w = await unwrap(await driveDown(id)); let o; try { o = JSON.parse(w.text); } catch (_) { throw oops('damaged'); }
  if (o?.little !== 'synced' || !o.s || typeof o.s !== 'object') throw oops('damaged'); if (o.v > SYNCV) throw oops('old'); return { ...o, mark: w.mark, seal: w.seal };
}

/* ---------- one shared file, many devices ----------
   Every device remembers the last version it shared (base), so changes from both sides can be joined.
   Drive has no way to refuse a save that crossed with another one. So every file lists, in w, the newest save its writer had taken in from each device.
   When one of ours is missing there, the joining starts from before that save, and nothing is lost. */
const recOf = async k => ({ file: '', md5: '', mark: '', base: null, n: 0, w: {}, mine: [], ...(await Vault.run('readonly', o => o.get(k))) });
const recKeep = (k, r) => Vault.run('readwrite', o => o.put(r, k));
async function syncDoc(name, D, cx) {
  const k = 'sync:' + name; let rec = await recOf(k), pulled = false;
  for (let i = 0; i < 6; i++) {
    let f = cx.files.get(name);
    if (f && (f.id !== rec.file || f.md5Checksum !== rec.md5)) {
      const o = await readDoc(f.id), had = +o.w?.[cx.dev] || 0, missed = rec.mine.find(x => x.n > had), from = f.id === rec.file ? (missed ? missed.was : rec.base) : null, theirs = D.tidy(o.s);
      await D.take(theirs, from ? JSON.parse(from) : null); await D.after?.(o); pulled = true;
      rec = { file: f.id, md5: f.md5Checksum, mark: o.mark, base: JSON.stringify(theirs), n: Math.max(rec.n, had), w: o.w && typeof o.w === 'object' ? o.w : {}, mine: [] }; await recKeep(k, rec);
    }
    const q = await mySeal(), m = await D.get(); if (!m) return pulled;
    if (f && rec.mark === sealMark(q) && alike(m, JSON.parse(rec.base))) { if (rec.mine.length && Date.now() - rec.mine.at(-1).at > 6e5) { rec.mine = []; await recKeep(k, rec); } return pulled; }
    if (f) { const now = await gapi(`/drive/v3/files/${encodeURIComponent(f.id)}?fields=${encodeURIComponent(FILE9)}`); if (now.md5Checksum !== rec.md5) { cx.files.set(name, now); continue; } await D.before?.(rec, q); }
    const n = rec.n + 1, w = { ...rec.w, [cx.dev]: n }, g = await driveUp(f?.id, name, await wrapUp(JSON.stringify({ little: 'synced', v: SYNCV, w, ...D.extra?.(), s: m }), q)); if (!g?.id) throw oops('error');
    const mine = [...rec.mine, { n, was: rec.base, at: Date.now() }]; if (mine.length > 4) mine.splice(1, 1);
    rec = { file: g.id, md5: g.md5Checksum, mark: sealMark(q), base: JSON.stringify(m), n, w, mine }; await recKeep(k, rec); cx.files.set(name, g); return pulled;
  }
  throw oops('busy');
}
const without = o => { const c = JSON.parse(JSON.stringify(o)); HERE.forEach(k => delete c[k]); delete c.w9; return c; };
const emptyHere = () => !S.started || !(Object.keys(S.days).length || S.tasks.length || S.goals.length || S.habits.length || S.letters.length || S.vision.length || visAny());
// Words written on the same day on two devices are both kept.
function bothWords(b, m, t, r) {
  for (const [k, d] of Object.entries(r.days || {})) for (const f of ['entry', 'line']) { const x = m.days?.[k]?.[f], y = t.days?.[k]?.[f], p = b?.days?.[k]?.[f] || ''; if (!x || !y || x === y || x === p || y === p) continue; d[f] = x.includes(y) ? x : y.includes(x) ? y : y + (f === 'line' ? ' / ' : '\n\n') + x; }
  return r;
}
// Two planners that never met: the same habit or goal on both becomes one.
function sameNames(m, t) {
  let j = JSON.stringify(m); const plain = v => String(v || '').trim().toLowerCase();
  for (const l of ['habits', 'goals', 'corners']) for (const x of m[l] || []) { const y = (t[l] || []).find(q => plain(q.name) === plain(x.name)); if (y && y.id !== x.id && x.id.length > 5 && !(m[l] || []).some(q => q.id === y.id)) j = j.split(JSON.stringify(x.id)).join(JSON.stringify(y.id)); }
  return JSON.parse(j);
}
function putPlanner(r) {
  const here = JSON.parse(JSON.stringify(Object.fromEntries(HERE.map(k => [k, S[k]])))); const before = S.theme;
  Steps.flush(); adopt(S, normalise({ ...r, ...here, started: true })); hideUndo(); save(); Steps.rebase(); $('dialog.welc')?.remove(); if (before !== S.theme || !dragging) { applyTheme(); render(); }
}
const PLAN = {
  tidy: s => without(normalise(s)), get: () => openPlain() ? null : without(S),   // opened in the middle of a round: it goes with the next one
  take: (t, b) => { const m = without(S); let r; if (!b) { if (emptyHere()) r = t; else { const own = sameNames(m, t); r = bothWords(null, own, t, merge3({}, t, own)); } } else r = bothWords(b, m, t, merge3(b, m, t)); if (!alike(r, m) || !S.started) putPlanner(r); },
  extra: () => ({ lk: { at: S.sealAt, on: S.sealed } }),
  // Locking is decided once for all devices: the newest choice wins.
  after: async o => { if (!(o.lk?.at > S.sealAt)) return; if (o.lk.on && o.seal) { await keepSeal(o.seal); S.sealed = true; } else if (!o.lk.on) S.sealed = false; else return; S.sealAt = o.lk.at; save(); if (ui.view === 'settings') render(); }
};
const boardDoc = id => ({
  tidy: s => { const { made, ...o } = cleanBoard(s); return JSON.parse(JSON.stringify(o)); },
  get: async () => { const r = await readBoard(id); return r ? boardDoc(id).tidy(r) : null; },
  take: async (t, b) => {
    const db = await Vault.open(); await new Promise((ok, no) => { const x = db.transaction('keep', 'readwrite'), o = x.objectStore('keep'), q = o.get(boardKey(id)); x.oncomplete = () => ok(); x.onerror = x.onabort = () => no(x.error); q.onsuccess = () => { const m = q.result ? boardDoc(id).tidy(q.result) : null; o.put({ ...(m ? b ? merge3(b, m, t) : merge3({}, t, m) : t), made: Date.now() }, boardKey(id)); }; }); THUMBS.delete(id);
  }
});
async function pool(l, n, fn) { const q = [...l]; let bad = null; await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length && !bad) try { await fn(q.shift()); } catch (e) { bad ||= e; } })); if (bad) throw bad; }

/* ---------- one round of syncing ---------- */
const keptName = (d, mark) => `kept-${d}.${mark || 'open'}`;
async function syncRound(first) {
  const { m: files, twice } = await driveList(); let dev = await Vault.run('readonly', o => o.get('sync:dev')); if (!dev) { dev = uid(); await Vault.run('readwrite', o => o.put(dev, 'sync:dev')); }
  const cx = { files, dev }, had = await recOf('sync:planner'); if (had.file && !files.has('planner') && !first) throw oops('erased');
  // Two devices that began at the same moment can each have made a file. Both are joined into the older one.
  for (const f of twice) { const b = /^board-([\w-]{1,40})$/.exec(f.name); if (f.name === 'planner') await PLAN.take(PLAN.tidy((await readDoc(f.id)).s), null); else if (b) await boardDoc(b[1]).take(boardDoc(b[1]).tidy((await readDoc(f.id)).s), null); await driveDrop(f.id); }
  const kept = () => [...files.keys()].filter(n => n.startsWith('kept-')).sort();
  const P = { ...PLAN, before: async (rec, q) => { const name = keptName(today(), sealMark(q)); if (kept().some(n => n.startsWith('kept-' + today())) && (!q || files.has(name))) return; files.set(name, await driveUp('', name, await wrapUp(JSON.stringify({ little: 'synced', v: SYNCV, s: JSON.parse(rec.base) }), q))); } };
  let pulled = false; const mark = async () => sealMark(await mySeal());
  // Take in what is new first, so the pictures that belong to it are known.
  if (files.has('planner')) pulled = await syncDoc('planner', { ...P, get: () => null }, cx);
  const now = await mark(), picName = id => 'pic-' + id + (now && '.' + now), onDrive = new Map(); for (const n of files.keys()) { const x = /^pic-([\w-]{1,40})(?:\.([0-9a-f]+))?$/.exec(n); if (x) onDrive.set(x[1], [...(onDrive.get(x[1]) || []), n]); }
  const bare = openPicIds(), live = [...new Set(allPics())].filter(id => !bare.has(id)), here = new Set((await Vault.run('readonly', o => o.getAllKeys())).map(String)); let done = 0; const step = (t, all) => { done++; say9('busy', all > 4 ? `${t} ${done} of ${all}` : ''); };
  const send = live.filter(id => here.has(picKey(id)) && !files.has(picName(id)));
  await pool(send, 3, async id => { const v = await Vault.run('readonly', o => o.get(picKey(id))); if (typeof v === 'string') { files.set(picName(id), await driveUp('', picName(id), await wrapUp(v, await mySeal()))); for (const n of onDrive.get(id) || []) if (n !== picName(id)) { await driveDrop(files.get(n).id); files.delete(n); } } step('Sending pictures,', send.length); });
  if (!$('dialog')) for (const b of S.boards.slice()) if (/^[\w-]{1,40}$/.test(b.id)) pulled = await syncDoc('board-' + b.id, boardDoc(b.id), cx) || pulled;
  const e0 = edits; pulled = await syncDoc('planner', P, cx) || pulled; drv.seen = e0;
  done = 0; const miss = [...new Set(allPics())].filter(id => !here.has(picKey(id)) && onDrive.has(id)); await pool(miss, 3, async id => { const f = files.get(onDrive.get(id).at(-1)); if (f) await picsIn({ [id]: (await unwrap(await driveDown(f.id))).text }); step('Fetching pictures,', miss.length); });
  // Earlier copies: one a day, the newest seven. Once backups are locked, readable ones go.
  const ks = kept(), ready = now ? ks.filter(n => n.endsWith('.' + now)) : ks; for (const n of ks) if (!ready.slice(-7).includes(n)) { await driveDrop(files.get(n).id); files.delete(n); }
  // Pictures and boards nobody uses any more wait two weeks before they go, so Undo and earlier copies still find them.
  const used = new Set([...allPics().map(i => 'pic-' + i), ...S.boards.map(b => 'board-' + b.id)]), gone = await Vault.run('readonly', o => o.get('sync:gone')) || {}, next = {}; for (const [n, f] of files) if (/^(pic|board)-/.test(n) && !used.has(n.split('.')[0])) { if (gone[n] && Date.now() - gone[n] > 12096e5) await driveDrop(f.id); else next[n] = gone[n] || Date.now(); } await Vault.run('readwrite', o => o.put(next, 'sync:gone'));
  if (miss.length || pulled && !$('dialog') && S.boards.length) if (!dragging) render();
}
const SAYS = {
  tap: 'Sign in again to go on syncing.', offline: 'No connection right now. It carries on by itself later.', full: 'Your Google Drive is full, so nothing new could be saved there.', busy: 'Google Drive is busy. It tries again soon.', pass: 'The planner on your Drive is locked. Enter your backup password to go on.', seal: 'Set your backup password again to go on.',
  damaged: 'A file on your Drive could not be read. Nothing here was changed.', old: 'Another device has a newer version of the planner. Reload this page to update it.', setup: 'Google Drive sync is not ready on this website yet.', error: 'Google Drive did not accept that. It tries again soon.', erased: 'The copy on Google Drive was deleted, so sync is off here now. Your planner is still on this device.',
  denied: 'Google was not given permission, so nothing was switched on.', scope: 'The planner needs that one permission to keep its hidden folder. Nothing was switched on.', popup: 'Your browser blocked the Google window. Allow pop-ups for this page, then try again.', closed: 'The Google window was closed before it finished.', signin: 'Google could not sign you in. Try again.'
};
const ago9 = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${plural(m, 'minute')} ago` : m < 1440 ? `${plural(Math.floor(m / 60), 'hour')} ago` : fmt(key(new Date(t)), { month: 'long', day: 'numeric' }); };
const drvLine = () => drv.state === 'busy' ? (drv.note || 'Syncing') + '…' : SAYS[drv.state] || (S.drive.at ? `Synced ${ago9(S.drive.at)}.` : 'Not synced yet.');
function say9(state, note = '') { drv.state = state; drv.note = note; const e = $('#drv-say'); if (e) e.textContent = drvLine(); const b = $('#drv-pass'); if (b) b.hidden = state !== 'pass'; }
async function syncNow(asked, first) {
  if (!S?.drive?.on || !canDrive() || locked || loadWarning || ui.locked) return false; if (openPlain()) { if (!asked) return false; await shutOpen(); }   // a page opened for reading waits until it is locked again
  if (drv.busy) { drv.again = true; return false; }
  if (!signedIn()) { if (!asked) { say9('tap'); return false; } try { await signIn(S.drive.who); await sameOwner(); } catch (e) { say9(e.kind === 'offline' ? 'offline' : 'tap'); toast(SAYS[e.kind] || SAYS.error); return false; } if (!S.drive.on) return false; }
  drv.busy = true; drv.again = false; drv.last = Date.now(); say9('busy'); let ok = false;
  const go1 = async () => {
    try { await syncRound(first); S.drive.at = Date.now(); const e = edits, u = drv.seen; save(); if (u === e) drv.seen = edits; ok = true; drv.wait = 0; say9(''); }
    catch (e) {
      const k = e.kind || 'error'; if (!e.kind) console.warn('Sync stopped:', e); drv.wait = Math.min(1800000, (drv.wait || 30000) * 2);
      if (k === 'erased') { await dropRecs(); holdToken(null); commit(() => S.drive = { on: false, who: '', at: 0 }); say9(''); toast(SAYS.erased, null, 15000); }
      else if (k === 'missing') { say9('busy'); drv.again = true; }
      else { say9(k); if (k === 'pass' && (asked || first)) unlockDrive(e.file); else if (k === 'pass') drv.file = e.file; else if (asked) toast(SAYS[k] || SAYS.error, null, 9000); }
    }
  };
  try { if (navigator.locks) await navigator.locks.request('lantern-drive', { ifAvailable: true }, async l => { if (l) await go1(); else say9(''); }); else await go1(); } finally { drv.busy = false; }
  if (drv.again && signedIn()) setTimeout(() => syncNow(), 3000); return ok;
}
function unlockDrive(file) { if (!file) return syncNow(true); if (!$('#us-p')) askSeal(file, async (_, q) => { await ringAdd(q); drv.wait = 0; syncNow(true, !S.drive.at); }); }
const dropRecs = async () => { const l = (await Vault.run('readonly', o => o.getAllKeys())).filter(k => String(k).startsWith('sync:') && k !== 'sync:keys' && k !== 'sync:dev'); if (l.length) await Vault.run('readwrite', o => { l.forEach(k => o.delete(k)); return o.count(); }); };
const whoIs = () => gapi('/drive/v3/about?fields=user').then(r => String(r?.user?.emailAddress || '').slice(0, 200));
// Signed in with a different Google account than before: that is a new beginning, never a mix-up.
async function sameOwner() { const who = await whoIs(); if (who === S.drive.who) return; await dropRecs(); S.drive.on = false; save(); await beginDrive(who); }
async function beginDrive(who) {
  const there = (await driveList()).m.has('planner'), on = async () => { await dropRecs(); commit(() => { S.drive = { on: true, who, at: 0 }; S.started = S.started || !there; }); if (!there) $('dialog.welc')?.remove(); if (await syncNow(true, true)) toast(there ? 'Your planner is here, and it stays in sync from now on.' : 'Your planner is saved to your Google Drive now.', null, 9000); };
  if (!there || emptyHere()) return on();
  dialog('Your Drive already has a planner', close => [h('p', {}, 'Both can become one. Everything from both is kept, and where a setting differs, the one on your Drive is used.'), who && h('p', { class: 'hint' }, 'Google account: ' + who), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', onclick: () => { close(); holdToken(null); } }, 'Cancel'), h('button', { type: 'button', class: 'main', id: 'dr-join', onclick: () => { close(); on(); } }, 'Join them'))]);
}
function driveDialog() {
  let ready = false, busy = false; const d = dialog('Sync with Google Drive', close => [
    h('p', {}, 'Your planner is saved to your own Google Drive. If this browser is cleared, or you start on a new phone or computer, sign in there and it comes back.'),
    h('ul', { class: 'howto9' }, ['It uses one hidden folder that only this planner can open. It cannot see any of your other files.', 'It works without internet too, and catches up later.', S.sealed ? 'Your backup password locks this copy too.' : 'Lock my backups, in Settings, locks this copy too.'].map(t => h('li', {}, t))),
    h('p', { class: 'hint' }, h('a', { class: 'plink', href: 'privacy.html', target: '_blank', rel: 'noopener' }, 'How your privacy is kept')), h('p', { class: 'hint', id: 'dr-say', role: 'status' }, ''), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', id: 'dr-go', disabled: !ready, onclick: async () => { if (busy) return; busy = true; try { await signIn(); const who = await whoIs(); close(); await beginDrive(who); } catch (e) { busy = false; const s = $('#dr-say'); if (s) s.textContent = SAYS[e.kind] || SAYS.error; else toast(SAYS[e.kind] || SAYS.error); } } }, 'Continue with Google'))]);
  gis().then(() => { ready = true; const b = $('#dr-go'); if (b && d.isConnected) { b.disabled = false; b.focus(); } }, () => { const s = $('#dr-say'); if (s) s.textContent = 'Google could not be reached. Check your connection, then open this again.'; });
}
function driveOff() {
  dialog('Turn off sync?', close => { const end = async wipe => { close(); if (wipe) try { if (!signedIn()) await signIn(S.drive.who); const { m, twice } = await driveList(); say9('busy'); await pool([...m.values(), ...twice], 3, f => driveDrop(f.id)); for (const id of Object.keys(S.vs)) { const x = vaultOf(id); if (x.g) { delete x.g; vaultPut(id, x); } } } catch (e) { say9(''); return toast('The copy on Google Drive could not be deleted: ' + (SAYS[e.kind] || SAYS.error), null, 12000); }
    await dropRecs(); holdToken(null); say9(''); commit(() => S.drive = { on: false, who: '', at: 0 }); toast(wipe ? 'Sync is off, and the copy on Google Drive is deleted.' : 'Sync is off on this device.'); };
    return [h('p', {}, 'Your planner stays on this device either way.'), h('p', { class: 'hint' }, 'If you delete the copy on Google Drive, sync turns off on your other devices too. That cannot be undone.'), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', id: 'dr-wipe', onclick: () => end(true) }, 'Also delete the copy'), h('button', { type: 'button', class: 'main', id: 'dr-off', onclick: () => end(false) }, 'Turn off'))]; });
}
async function earlierCopies() {
  let l; try { if (!signedIn()) await signIn(S.drive.who); l = [...(await driveList()).m.values()].filter(f => /^kept-\d{4}-\d\d-\d\d\./.test(f.name)).sort((a, b) => a.name < b.name ? 1 : -1); } catch (e) { return toast(SAYS[e.kind] || SAYS.error); }
  if (!l.length) return toast('There is no earlier copy yet. The first one is kept when something changes.');
  const open = async f => { let o; try { o = await readDoc(f.id); } catch (e) { return e.kind === 'pass' ? askSeal(e.file, async (_, q) => { await ringAdd(q); open(f); }) : toast(SAYS[e.kind] || SAYS.error); }
    confirmDialog('Go back to this copy?', `It shows your planner as it was at the start of ${longDate(f.name.slice(5, 15))}. It replaces what is here now, on all your synced devices.`, 'Go back', () => { const snap = JSON.stringify(without(S)); putPlanner(keepKeys(PLAN.tidy(o.s), S)); syncNow(); toast('Your planner is back to that copy.', ['Undo', () => { putPlanner(JSON.parse(snap)); syncNow(); }], 20000); }); };
  dialog('Earlier copies', close => [h('p', {}, 'Your Drive keeps one copy for each day you changed something, up to seven.'), h('div', { class: 'row' }, l.map(f => h('button', { type: 'button', class: 'mini', onclick: () => { close(); open(f); } }, longDate(f.name.slice(5, 15)))))]);
}
const driveCard = () => canDrive() && card('Google Drive sync', { class: 'drc' }, S.drive.on ? [
  h('p', {}, 'Your planner is saved to your own Google Drive', S.drive.who && h('span', { class: 'hint' }, ` (${S.drive.who})`), '. Sign in on another device to see it there too.'), h('p', { class: 'hint', id: 'drv-say', role: 'status' }, drvLine()),
  h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', id: 'drv-now', onclick: () => syncNow(true) }, 'Sync now'), h('button', { type: 'button', class: 'mini', id: 'drv-pass', hidden: drv.state !== 'pass', onclick: () => unlockDrive(drv.file) }, 'Enter password'), h('button', { type: 'button', class: 'mini', id: 'drv-old', onclick: earlierCopies }, 'Earlier copies'), h('button', { type: 'button', class: 'quiet', id: 'drv-off', onclick: driveOff }, 'Turn off')),
  h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: 'drv-quiet', checked: quietOn(), onchange: e => { S.drive.quiet = e.target.checked; quietBad = 0; save(); } }), h('span', {}, 'Renew the sign-in by itself')), h('p', { class: 'hint' }, 'Google lets a website stay signed in for an hour. This asks for the next one when you change pages, and a small Google window may open and close.')
] : [h('p', {}, 'Keep your planner safe if this browser is cleared, and open the same planner on your phone and computer.'), h('p', { class: 'hint' }, 'Off until you switch it on. It goes to your own Google Drive and nowhere else.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', id: 'drv-on', onclick: driveDialog }, 'Set up sync'))]);
const driveChip = () => canDrive() && S.drive.on && !signedIn() ? ['Sync your planner', 'sign in to Google Drive', () => syncNow(true)] : null;

/* ---------- when to sync ---------- */
addEventListener('input', () => { drv.typed = Date.now(); }, true);
function driveTick() {
  if (typeof S !== 'object' || !S?.drive?.on || !canDrive() || !signedIn() || drv.busy || document.visibilityState !== 'visible' || !navigator.onLine) return; const t = Date.now(), since = t - drv.last;
  if (since < drv.wait || t - drv.typed < 6000 || dragging) return; if (edits !== drv.seen && since > 15000 || since > 180000) syncNow();
}
setInterval(driveTick, 3000);
addEventListener('online', () => { drv.wait = 0; }); addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - drv.last > 20000) { drv.last = Math.min(drv.last, Date.now() - 180001); setTimeout(driveTick, 300); } });
// Google gives a website an hour at a time. The next hour is asked for as you turn a page, never while you write, and Google's window closes by itself.
const quietOn = () => S.drive.quiet ?? matchMedia('(pointer:fine)').matches; let quietAt = 0, quietBad = 0;
addEventListener('click', e => {
  const b = e.isTrusted && e.target.closest?.('#nav [id^="nav-"]'); if (!b || /^nav-(add|find|more)$/.test(b.id) || typeof S !== 'object' || !S?.drive?.on || !canDrive() || !quietOn() || locked || ui.locked || drv.busy || !navigator.onLine || !window.google?.accounts?.oauth2) return;
  if (quietBad > 1 || Date.now() - quietAt < 120000 || signedIn() && drvToken.until - Date.now() > 600000) return; quietAt = Date.now();
  signIn(S.drive.who).then(sameOwner).then(() => { quietBad = 0; if (S.drive.on) syncNow(); }, () => { quietBad++; });
}, true);
// Called once the planner is open.
function driveStart() {
  if (!S.drive.on || !canDrive() || !navigator.onLine) return; gis().catch(() => { }); if (signedIn()) return void syncNow(); say9('tap');
  setTimeout(() => { if (!signedIn() && S.drive.on && !ui.locked && !$('dialog') && !$('#toast .toast')) toast('Sign in to sync your planner with Google Drive.', ['Sync', () => syncNow(true)], 15000); }, quietOn() ? 25000 : 4000);
}
