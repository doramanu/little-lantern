'use strict';
/* One password for everything, only if it is wanted. Locking uses the open half of a key pair, so it never asks for anything. Opening needs the secret half, which is kept scrambled several times over: with the password, with a rescue code, and with an answer if one is given.
   A fingerprint and a Google account can also give it back. Every lock names the pair it belongs to, so locks made on two devices before they met both keep working. Loaded before app.js; it only defines things. */
const PLAIN64 = v => typeof v === 'string' && v.length > 0 && !/[^A-Za-z0-9+/=]/.test(v), STARLOCK = 'A locked note';
const lkOk = v => { if (typeof v !== 'string') return false; const p = v.split('|'); return p.length === 3 && /^[\w-]{1,40}$/.test(p[0]) && PLAIN64(p[1]) && /^[\w,-]*$/.test(p[2]); };
const lkList = l => Array.isArray(l) ? [...new Set(l.filter(lkOk))] : [];
const DAYWORDS = ['entry', 'line', 'joy', 'good', 'thanks', 'dream', 'pics', 'deco', 'ink', 'paper', 'look'];
const open9 = new Map(), doors = new Map();   // the keys that are open right now; never saved
const vaultRead = v => { try { const x = JSON.parse(v); if (typeof v !== 'string' || v.length > 9000 || !packOk(x.a) || !packOk(x.b) || !PLAIN64(x.p) || !PLAIN64(x.s)) return null; return { p: x.p, s: x.s, a: packOf(x.a), b: packOf(x.b), ...(packOk(x.q) && typeof x.q.q === 'string' ? { q: { q: x.q.q.slice(0, 120), ...packOf(x.q) } } : {}), hint: String(x.hint || '').slice(0, 80), ...(x.g ? { g: 1 } : {}) }; } catch (_) { return null; } };
function locksSaved(o) { const vs = {}; for (const [k, v] of Object.entries(o.vs && typeof o.vs === 'object' ? o.vs : {})) { const x = /^[\w-]{1,40}$/.test(k) && vaultRead(v); if (x) vs[k] = JSON.stringify(x); } return { vs, va: typeof o.va === 'string' && vs[o.va] ? o.va : '' }; }
// Keys are never thrown away, because a lock made on another device may still need one. An older copy of the planner may miss some.
const keepKeys = (n, was) => { n.vs = { ...n.vs, ...was.vs }; n.va ||= was.va; return n; };
const vaultOf = id => S.vs[id] ? vaultRead(S.vs[id]) : null, vaultPut = (id, x) => { S.vs[id] = JSON.stringify(x); };

// Each lock makes a throwaway pair of its own, and only the secret half of the vault can meet it again.
const rand9 = n => crypto.getRandomValues(new Uint8Array(n));
const CURVE = { name: 'ECDH', namedCurve: 'P-256' }, joinU = (...l) => { const u = new Uint8Array(l.reduce((n, x) => n + x.byteLength, 0)); let i = 0; for (const x of l) { u.set(new Uint8Array(x), i); i += x.byteLength; } return u; };
const meet = async (priv, pub, eph) => sealKey(await crypto.subtle.digest('SHA-256', joinU(await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256), eph)));
async function shutText(id, text) { const E = await crypto.subtle.generateKey(CURVE, false, ['deriveBits']), eph = await crypto.subtle.exportKey('raw', E.publicKey), iv = rand9(12), k = await meet(E.privateKey, await crypto.subtle.importKey('raw', un64(vaultOf(id).p), CURVE, false, []), eph); return wide64(joinU(eph, iv, await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(text)))); }
async function unshut(id, body) {
  if (!doors.has(id)) { const s9 = un64(vaultOf(id).s); doors.set(id, await crypto.subtle.importKey('pkcs8', await crypto.subtle.decrypt({ name: 'AES-GCM', iv: s9.subarray(0, 12) }, await sealKey(un64(open9.get(id))), s9.subarray(12)), CURVE, false, ['deriveBits'])); }
  const u = un64(body), eph = u.subarray(0, 65); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(65, 77) }, await meet(doors.get(id), await crypto.subtle.importKey('raw', eph, CURVE, false, []), eph), u.subarray(77)));
}
async function newPair(raw) { const E = await crypto.subtle.generateKey(CURVE, true, ['deriveBits']), iv = rand9(12); return { p: b64(await crypto.subtle.exportKey('raw', E.publicKey)), s: b64(joinU(iv, await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await sealKey(un64(raw)), await crypto.subtle.exportKey('pkcs8', E.privateKey)))) }; }
const lockText = async (id, text, tail = '') => `${id}|${await shutText(id, text)}|${tail}`;
async function openText(lk) { const [id, body] = lk.split('|'); if (!open9.has(id)) return null; try { return await unshut(id, body); } catch (_) { return null; } }
const keyOf = lk => String(lk).split('|')[0], tailOf = lk => lk.slice(lk.lastIndexOf('|') + 1).split(',').filter(Boolean);

/* ---------- opening ---------- */
async function tryPass(v) {
  const got = [], code = tidyCode(v); for (const id of Object.keys(S.vs)) { const x = vaultOf(id), k = (await unpack(x.a, v))?.k || (code.length === 12 ? (await unpack(x.b, code))?.k : null); if (k && typeof k === 'string') { open9.set(id, k); got.push(id); } } return got;
}
// Asks only when the key is not open yet. Answers true or false.
function withKey(id = S.va) {
  if (open9.has(id)) return Promise.resolve(true); const x = vaultOf(id); if (!x) { toast('The key for this lock is missing here. Sync, or restore a backup that has it.', null, 12000); return Promise.resolve(false); }
  return new Promise(done => {
    let v = '', busy = false, ok = false, moved = false; const say = t => { const e = $('#ky-say'); if (e) e.textContent = t; };
    const dlg = dialog('Your password', close => h('form', { onsubmit: async e => { e.preventDefault(); if (busy || !v) return $('#ky-p').focus(); busy = true; say('Opening…'); const got = await tryPass(v); busy = false; if (!dlg.isConnected) return; if (got.includes(id)) { ok = true; return close(); } say('That is not the password.' + (x.hint ? ` Your hint: ${x.hint}` : '')); v = $('#ky-p').value = ''; $('#ky-p').focus(); } },
      field('The one password for your locks', h('input', { id: 'ky-p', type: 'password', autocomplete: 'off', maxlength: 100, oninput: e => v = e.target.value })), h('p', { class: 'hint', id: 'ky-say', role: 'status' }, x.hint ? `Hint: ${x.hint}` : ''),
      h('div', { class: 'row' }, touchBtn(id, () => { ok = true; close(); }), h('button', { type: 'button', class: 'link', id: 'ky-forgot', onclick: () => { moved = true; close(); forgotKey(id).then(done); } }, 'Forgot password?')), h('div', { class: 'row end' }, h('button', { class: 'main', id: 'ky-go' }, 'Open'))), '', () => { if (!moved) done(ok); }); $('#ky-p').focus();
  });
}
// For locking something new: only the very first time is a password chosen.
const readyKey = () => S.va ? Promise.resolve(true) : newVault();
const forgetKeys = () => { open9.clear(); doors.clear(); };
async function shutKeys() { forgetKeys(); await shutOpen(); }
setInterval(() => { if ((open9.size || typeof S === 'object' && S && openPlain()) && !ui.locked && Date.now() - lastTouch > 15 * 60000) shutKeys().then(() => { if (!dragging && !$('dialog')) render(); }); }, 10000);

/* ---------- ways back in ---------- */
function forgotKey(id) {
  const x = vaultOf(id); if (!x) return Promise.resolve(false); if (x.g && canDrive()) gis().catch(() => { });
  return new Promise(done => {
    const f = { a: '', k: '' }; let busy = false, ok = false; const say = t => { const e = $('#fk-say'); if (e) e.textContent = t; };
    const dlg = dialog('Ways back in', close => { const won = k => { open9.set(id, k); ok = true; close(); }; return h('form', { onsubmit: async e => { e.preventDefault(); if (busy) return; if (!plainAns(f.a) && !tidyCode(f.k)) return say('Use one of the ways above.'); busy = true; say('Looking…'); const k = (x.q && plainAns(f.a) && (await unpack(x.q, plainAns(f.a)))?.k) || (tidyCode(f.k) && (await unpack(x.b, tidyCode(f.k)))?.k); busy = false; if (!dlg.isConnected) return; k && typeof k === 'string' ? won(k) : say('That did not open it. Check the spelling and try again.'); } },
      x.hint && h('p', {}, h('b', {}, 'Your hint: '), x.hint), h('div', { class: 'row' }, touchBtn(id, () => { ok = true; close(); }), x.g && canDrive() && h('button', { type: 'button', class: 'mini', id: 'fk-g', onclick: async () => { if (busy) return; busy = true; say('Asking Google…'); try { won(await googleKey(id)); } catch (e) { say(e.kind === 'missing' ? 'The key is no longer in that Google Drive.' : SAYS[e.kind] || SAYS.error); } busy = false; } }, 'Use my Google account')),
      x.q && field(x.q.q, h('input', { id: 'fk-a', maxlength: 100, autocomplete: 'off', oninput: e => f.a = e.target.value })), field('Your rescue code', h('input', { id: 'fk-k', maxlength: 24, autocomplete: 'off', placeholder: 'ABCD-EFGH-JKLM', oninput: e => f.k = e.target.value })),
      h('p', { class: 'hint', id: 'fk-say', role: 'status' }, 'After this you can choose a new password.'), h('div', { class: 'row end' }, h('button', { class: 'main', id: 'fk-go' }, 'Open'))); }, '', () => ok ? passDialog(id, true).then(() => done(true)) : done(false));
  });
}
function showCode(code) {
  return new Promise(done => { const d = dialog('Keep this rescue code', close => [h('p', {}, 'If you forget your password, this code opens everything. Keep it somewhere outside the planner. It is shown only once, but you can make a new one in Settings.'), h('p', { class: 'rescue', id: 'vk-code' }, code), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', id: 'vk-copy', onclick: async () => { try { await navigator.clipboard.writeText(code); toast('Copied.'); } catch (_) { toast('This browser did not allow copying. Write it down instead.'); } } }, 'Copy'), h('button', { type: 'button', class: 'quiet', onclick: () => sendFile([`The rescue code for my locks in ${planner()}: ${code}`], 'text/plain', 'rescue-code.txt') }, 'Save as a file'), h('button', { type: 'button', class: 'main', id: 'vk-ok', onclick: close }, 'I have kept it'))], '', done); d.dataset.stay = '1'; });
}
// Sets the first password, or a new one over the same key.
function passDialog(id, found) {
  const st = lockStart(), old = vaultOf(id); if (old?.hint) st.hint = ''; let busy = false, ok = false;
  return new Promise(done => { dialog(!old ? 'One password for your locks' : found ? 'You are in. Choose a new password' : 'A new password', (close, draw) => h('form', { onsubmit: async e => {
    e.preventDefault(); if (busy) return; const bad = st.p1.length < 8 ? ['Use at least 8 characters. A few words work well.', 'lt-p1'] : lockWrong(st, false); if (bad) { toast(bad[0]); return $('#' + bad[1])?.focus(); } busy = true; $('#vp-go').textContent = 'One moment…'; let code, x, raw;
    try { raw = old ? open9.get(id) : b64(crypto.getRandomValues(new Uint8Array(32))); code = spareCode(); x = { a: packOf(await scramble({ k: raw }, st.p1, '')), b: packOf(await scramble({ k: raw }, tidyCode(code), '')), hint: st.hint.trim(), ...(old ? { p: old.p, s: old.s } : await newPair(raw)), ...(old?.q ? { q: old.q } : {}), ...(old?.g ? { g: 1 } : {}) }; } catch (_) { busy = false; $('#vp-go').textContent = 'Set it'; return toast('This browser cannot lock things. Nothing was changed.'); }
    const mine = old && S.sealed && (await sealOf().catch(() => null))?.a?.iv === old.a.iv; open9.set(id, raw); ok = true; commit(() => { vaultPut(id, x); S.va = id; }); if (mine) await sealWith(id); close(); await showCode(code); if (!old) await waysDialog(id); done(true);
  } }, !old && h('p', {}, 'It can lock journal pages, pages you made, stars and letters, and the whole planner or your backups if you like. You choose each one.'), ...lockFields(st, false, draw).slice(0, 2), h('p', { class: 'lwarn' }, old ? 'You also get a new rescue code, and the old one stops working. Your other ways back in stay as they are.' : 'Next you get a rescue code and pick another way back in. Without one, nobody can open what you lock, not even the makers of Little Lantern.'),
    h('div', { class: 'row end' }, found && h('button', { type: 'button', class: 'quiet', id: 'vp-skip', onclick: close }, 'Keep the old one'), h('button', { class: 'main', id: 'vp-go' }, 'Set it'))), '', () => { if (!ok) done(false); }); $('#lt-p1').focus(); });
}
const newVault = () => passDialog(uid());
// Asked while the password is being set, so nobody finds out too late that there is no way back.
function waysDialog(id) {
  return new Promise(done => { const d = dialog('Pick another way back in', (close, draw) => {
    const x = vaultOf(id), n = !!x.q + bios.has(id) + !!x.g, way = (i, name, t, on, fn) => h('li', {}, h('div', {}, h('b', {}, name), h('small', {}, t)), on ? h('span', { class: 'wyon' }, 'On') : h('button', { type: 'button', class: 'mini', id: i, onclick: fn }, 'Turn on'));
    return [h('p', {}, 'Your rescue code is ready. If you lose that too, one of these opens your locks. Turn on at least one now.'), h('ul', { class: 'ways' },
      bioCan && way('wy-bio', 'Fingerprint or face', 'Works on this device.', bios.has(id), () => bioSet(id).then(draw)),
      canDrive() && way('wy-g', 'Google account', 'Works on any device where you sign in to Google.', x.g, () => googleAsk(id, draw)),
      way('wy-q', 'Your own question', 'Works everywhere. Pick an answer only you know.', x.q, () => questionDialog(id, draw))),
      h('div', { class: 'row end' }, !n && h('button', { type: 'button', class: 'quiet', id: 'wy-skip', onclick: close }, 'Only the rescue code'), h('button', { type: 'button', class: 'main', id: 'wy-done', disabled: !n, onclick: close }, 'Done'))]; }, '', done); d.dataset.stay = '1'; });
}
async function questionDialog(id, then) {
  if (!await withKey(id)) return; const st = lockStart(); st.p1 = st.p2 = '\0\0\0\0'; st.q = LOCKQ[0]; let busy = false;
  dialog('Your own question', (close, draw) => h('form', { onsubmit: async e => {
    e.preventDefault(); if (busy) return; const bad = plainAns(st.q) ? lockWrong(st, false) : ['Pick a question first.', 'lt-q']; if (bad) { toast(bad[0]); return $('#' + bad[1])?.focus(); } busy = true;
    try { const q = { q: st.q.trim().slice(0, 120), ...packOf(await scramble({ k: open9.get(id) }, plainAns(st.a), '')) }; commit(() => { const y = vaultOf(id); y.q = q; vaultPut(id, y); }); } catch (_) { busy = false; return toast('That did not work. Nothing was changed.'); } close(); toast('Your answer can open your locks now.'); then?.();
  } }, ...lockFields(st, false, draw).slice(2, -1), h('p', { class: 'lwarn' }, 'Anyone who knows the answer can open your locks, so pick one only you know.'), h('div', { class: 'row end' }, h('button', { class: 'main', id: 'qd-go' }, 'Save'))));
}
async function bioSet(id) { if (!await withKey(id)) return; try { await bioOn(id); toast('Your fingerprint or face opens your locks on this device now.'); } catch (_) { toast('Your device did not set it up. Check that Windows Hello, Face ID or a screen lock is on, then try again.', null, 12000); } }

/* ---------- fingerprint or face ----------
   Newer devices hand over a secret together with the fingerprint, and that secret opens the key. On others the device checks the finger or face first, and the key waits in this browser. */
const bioName = id => 'bio:' + id, bios = new Map();
let bioCan = false, bioStop = null;
const bioStart = async () => { try { for (const id of Object.keys(S.vs)) { const r = await Vault.run('readonly', o => o.get(bioName(id))); r ? bios.set(id, r) : bios.delete(id); } bioCan = isSecureContext && !/^[\d.]+$|:/.test(location.hostname) && !!await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.(); } catch (_) { } };
async function bioAsk(r) {
  bioStop?.abort(); bioStop = new AbortController();   // a second press replaces a request that is still waiting
  const c = await navigator.credentials.get({ signal: bioStop.signal, publicKey: { challenge: rand9(32), allowCredentials: [{ type: 'public-key', id: r.id, transports: ['internal'] }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: r.salt } } } } });
  if (!(new Uint8Array(c.response.authenticatorData)[32] & 4)) throw new Error('unchecked'); return c.getClientExtensionResults?.().prf?.results?.first || null;
}
const bioKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function bioOn(id) {
  const salt = rand9(32), c = await navigator.credentials.create({ publicKey: { rp: { name: 'Little Lantern' }, user: { id: rand9(16), name: 'My planner', displayName: 'My planner' }, challenge: rand9(32), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none', extensions: { prf: { eval: { first: salt } } } } });
  const r = { id: c.rawId, salt }, x = c.getClientExtensionResults?.().prf; let s9 = x?.results?.first || null; if (!s9 && x?.enabled) s9 = await bioAsk(r);
  r.own = !s9; const key = s9 ? await bioKey(s9) : await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); if (r.own) r.key = key; r.iv = rand9(12); r.d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: r.iv }, key, un64(open9.get(id))); await Vault.run('readwrite', o => o.put(r, bioName(id))); bios.set(id, r);
}
async function bioOpen(id) { const r = bios.get(id), s9 = await bioAsk(r), key = r.own ? r.key : await bioKey(s9); open9.set(id, b64(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.iv }, key, r.d))); }
const bioOff = id => { bios.delete(id); return Vault.run('readwrite', o => o.delete(bioName(id))).catch(() => { }); };
const touchBtn = (id, then) => bios.has(id) && bioCan && h('button', { type: 'button', class: 'mini', id: 'bio-go', onclick: async () => { try { await bioOpen(id); } catch (e) { return e.name === 'AbortError' ? null : toast('That did not work. Try again, or type your password.'); } then(); } }, 'Fingerprint or face');

/* ---------- the key in the person's own Google Drive ---------- */
const keyFile = id => 'lockkey-' + id;
async function onGoogle(fn) {
  if (drv.busy) throw oops('busy'); drv.busy = true;
  try { if (!signedIn()) await signIn(S.drive.who); const who = await whoIs(); if (S.drive.on && who !== S.drive.who) { holdToken(null); throw oops('other'); } return await fn((await driveList()).m); } finally { drv.busy = false; if (!S.drive.on) holdToken(null); }
}
const readKey9 = async f => { let k; try { k = JSON.parse(await (await driveDown(f.id)).text()).k; } catch (e) { if (e.kind) throw e; } if (typeof k !== 'string' || un64(k).length !== 32) throw oops('missing'); return k; };
const googleKey = id => onGoogle(async m => { const f = m.get(keyFile(id)); if (!f) throw oops('missing'); return readKey9(f); });
const googleOn = id => onGoogle(m => driveUp(m.get(keyFile(id))?.id, keyFile(id), new Blob([JSON.stringify({ little: 'key', k: open9.get(id) })])));
const googleOff = id => onGoogle(async m => { const f = m.get(keyFile(id)); if (f) await driveDrop(f.id); });
// A locked copy on Drive whose key also waits there opens by itself.
async function sealByGoogle(o) { try { for (const [n, f] of (await driveList()).m) if (n.startsWith('lockkey-')) { const key = await sealKey(un64(await readKey9(f))); try { await unsealText(o, key); return { key, a: packSafe(o.a), b: packSafe(o.b), hint: String(o.hint || '').slice(0, 80) }; } catch (_) { } } } catch (_) { } return null; }
SAYS.other = 'Use the same Google account as your sync.';

/* ---------- journal pages ---------- */
const againDays = () => Object.keys(S.days).filter(k => S.days[k].ag), dayHas = d => DAYWORDS.some(f => f in d && f !== 'paper' && f !== 'look');
const dayPicIds = f => [...(f.pics || []).map(p => p.id), ...(f.deco || []).map(p => p.p).filter(Boolean)];
const wordsOf = d => Object.fromEntries(DAYWORDS.filter(f => f in d).map(f => [f, d[f]]));
// Words written after the page was locked join the old ones. Nothing is dropped.
function joinDay(a, b) {
  const j = JSON.stringify, o = { ...a }, more = []; for (const [f, v] of Object.entries(b)) { const w = o[f]; if (w === undefined || j(w) === j(v)) o[f] = v; else if (f === 'pics' || f === 'deco' || f === 'ink') o[f] = [...w, ...v.filter(x => !w.some(y => x.id ? x.id === y.id : j(x) === j(y)))]; else if (typeof v === 'string' && typeof w === 'string' && f !== 'paper' && (w.includes(v) || v.includes(w))) o[f] = w.includes(v) ? w : v; else if (f === 'good' || f === 'thanks') { o[f] = Array.isArray(w) ? [...w] : { ...w }; for (const [i, t] of Object.entries(v)) if (t && !o[f][i]) o[f][i] = t; else if (t && t !== o[f][i]) more.push(t); } else if (f !== 'paper' && f !== 'look') more.push(v); }
  if (more.length) o.entry = [o.entry, ...more].filter(Boolean).join('\n\n'); return o;
}
// Everything locked for a day, put back together. Pictures are listed as where each one is kept.
async function readDay(k) {
  const l = S.days[k]?.lk || [], pics = {}; let f = {}; if (!l.length) return null; for (const lk of l) if (!await withKey(keyOf(lk))) return null;
  for (const lk of l) { const t = await openText(lk); let o; try { o = JSON.parse(t); } catch (_) { } if (!o?.f) { toast('This page could not be opened.'); return null; } f = joinDay(f, o.f); for (const [p, n] of Object.entries(o.m || {})) pics[p] ||= [n, keyOf(lk)]; } return { f, pics };
}
const lockedPics = d => (d?.lk || []).flatMap(tailOf);
async function dropPics(ids) { const live = new Set(allPics()), l = ids.filter(i => !live.has(i)); l.forEach(i => PICS.delete(i)); if (l.length) await Vault.run('readwrite', o => { l.forEach(i => o.delete(picKey(i))); return o.count(); }).catch(() => { }); }
async function lockDay(k, quiet) {
  if (!S.va && (quiet || !await newVault())) return false; const id = S.va;
  for (let i = 0; i < 4; i++) {
    const d = S.days[k]; if (!d) return false; const f = wordsOf(d), snap = JSON.stringify(f), map = {}, fresh = [], plain = [...new Set(dayPicIds(f))]; if (!dayHas(d)) { if (d.ag) { delete d.ag; save(); } return true; }
    try {
      for (const p of plain) { const v = await getPic(p); if (!v) { if (!S.drive.on) continue; await dropPics(fresh); if (!quiet) toast('A picture on this page has not arrived here yet. Sync first, then lock it.', null, 9000); return false; } const n = uid(), u = 'data:image/webp;base64,' + await shutText(id, v); fresh.push(n); await Vault.run('readwrite', o => o.put(u, picKey(n))); map[p] = n; }
      const lk = await lockText(id, JSON.stringify({ f, m: map }), Object.values(map).join(',')); if (S.days[k] !== d || JSON.stringify(wordsOf(d)) !== snap) { await dropPics(fresh); continue; }
      hideUndo(); DAYWORDS.forEach(q => delete d[q]); delete d.ag; d.lk = [...(d.lk || []), lk]; save(); if (!quiet || ui.view === 'journal' && ui.jday === k) render(); await dropPics(plain); if (!quiet) toast('This page is locked.'); return true;
    } catch (_) { await dropPics(fresh); if (!quiet) toast('This page could not be locked. Nothing was changed.'); return false; }
  }
  return false;
}
async function openPic([n, id]) { try { return await unshut(id, (await Vault.run('readonly', o => o.get(picKey(n)))).split(',')[1]); } catch (_) { return null; } }
// Takes the lock off. With `again` the page locks itself when you leave it.
async function freeDay(k, again) {
  const o = await readDay(k); if (!o) return false; const was = JSON.stringify(S.days[k].lk), old = lockedPics(S.days[k]);
  for (const [p, q] of Object.entries(o.pics)) { const v = await openPic(q); if (!v && !S.drive.on) continue; if (!v) { toast('A picture on this page has not arrived here yet. Sync first, then try again.', null, 9000); return false; } await Vault.run('readwrite', q9 => q9.put(v, picKey(p))); PICS.set(p, v); }
  if (JSON.stringify(S.days[k]?.lk) !== was) return false; hideUndo(); commit(() => { const d = S.days[k], f = joinDay(o.f, wordsOf(d)); delete d.lk; Object.assign(d, f); if (again) d.ag = true; }); await dropPics(old); return true;
}
async function openDay(k) {
  if (dayHas(S.days[k])) await lockDay(k, true); const o = await readDay(k); if (!o) return;
  const f = o.f, shown = []; for (const [p, q] of Object.entries(o.pics)) { const v = await openPic(q); if (v) { PICS.set(p, v); shown.push(p); } } const deco = g => f.deco ? [decoLayer(f.deco, true, g), decoLayer(f.deco, false, g)] : null, part = (n, t) => t && [h('h3', {}, n), h('p', { class: 'ltxt' }, t)], good = (f.good || []).filter(Boolean), th = Object.values(f.thanks || {}).filter(Boolean);
  dialog(longDate(k), close => [h('div', { class: `spread jspread jread ${lookClass(f.paper || '', f.look || null, S.pen)}` }, h('div', { class: 'pg jpage' }, deco(0), h('p', { class: 'ltxt', id: 'dr-entry' }, f.entry || ''), f.pics && h('div', { class: 'pics' }, f.pics.map((p, i) => h('span', { class: 'snap', style: `--r:${[-2.5, 1.8, -1.2, 2.4][i % 4]}deg` }, picImg(p), h('span', {}, p.note))))), h('div', { class: 'pg jheld' }, deco(1), part('One honest line', f.line), part('A little joy', f.joy), part('Good things', good.join('\n')), part('Grateful for', th.join('\n')), part('A dream', f.dream), f.ink && inkArt(f.ink))),
    h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', id: 'od-off', onclick: async () => { close(); if (await freeDay(k)) toast('The lock is off.'); } }, 'Take the lock off'), h('button', { type: 'button', class: 'quiet', id: 'od-ed', onclick: async () => { close(); if (await freeDay(k, true)) toast('Change what you like. The page locks again when you leave it.'); } }, 'Change it'), h('button', { type: 'button', class: 'main', id: 'od-ok', onclick: close }, 'Close it'))], 'wide letterdlg', () => { if (S.days[k]?.lk) shown.forEach(p => PICS.delete(p)); });
}
// Pages opened for changes lock again as soon as another page or day is shown.
const lockAgain = keep => { for (const k of againDays()) if (k !== keep) lockDay(k, true); };
const lockBtn = k => { const d = peek(k); return d.ag ? h('button', { type: 'button', class: 'mini on9', id: 'jlock', onclick: () => lockDay(k) }, 'Lock it again') : dayHas(d) && h('button', { type: 'button', class: 'mini', id: 'jlock', onclick: () => lockDay(k) }, 'Lock this page'); };
const lockArt = () => h('span', { class: 'lock9', 'aria-hidden': 'true' }, s('svg', { viewBox: '0 0 48 48' }, s('path', { d: 'M15 22v-6a9 9 0 0 1 18 0v6', fill: 'none', stroke: 'currentColor', 'stroke-width': 3.5, 'stroke-linecap': 'round' }), s('rect', { x: 10, y: 21, width: 28, height: 20, rx: 6, fill: 'currentColor' }), s('path', { d: 'M24 28.500v5', stroke: 'var(--card)', 'stroke-width': 3.5, 'stroke-linecap': 'round' })));
const lockedPage = k => h('section', { class: 'card jbook lockpg' }, h('div', { class: 'jdate' }, h('b', {}, +k.slice(8)), h('div', {}, h('strong', {}, fmt(k, { weekday: 'long' })), h('span', {}, fmt(k, { month: 'long', year: 'numeric' })))), h('div', { class: 'lockin' }, lockArt(), h('h2', {}, 'This page is locked'), dayHas(peek(k)) && h('p', { class: 'hint' }, 'Something was written for this day after you locked it. It joins the page when you open it.', ' ', h('button', { type: 'button', class: 'mini', id: 'jjoin', onclick: () => lockDay(k) }, 'Lock it too')), h('button', { type: 'button', class: 'main', id: 'jopen', onclick: () => openDay(k) }, 'Open it')));

/* ---------- stars and jar notes ---------- */
function* notes9() { for (const d of Object.values(S.days)) { yield* d.jar || []; yield* d.deco || []; } for (const n of S.notes) yield* n.deco || []; for (const l of S.letters) yield* l.deco || []; for (const b of Object.values(S.bk)) { for (const l of Object.values(b.deco)) yield* l; for (const x of b.add) yield* x.deco || []; } }
const allStars = () => [...notes9()].filter(n => n.j || n.a === 'lucky');
async function lockStar(t) { if (!t || !await readyKey()) return false; const k = await lockText(S.va, t), l = allStars().filter(n => n.t === t && !n.k); if (!l.length) return false; commit(() => l.forEach(n => { n.t = STARLOCK; n.k = k; })); toast(l.length > 1 ? `Locked, with its ${l.length > 2 ? 'other copies' : 'other copy'}.` : 'Locked.'); return true; }
async function freeStar(k) { if (!await withKey(keyOf(k))) return; const t = await openText(k); if (t === null) return toast('This note could not be opened.'); commit(() => allStars().filter(n => n.k === k).forEach(n => { n.t = t; delete n.k; })); toast('The lock is off.'); }
async function starText(p) { return !p.k ? p.t : await withKey(keyOf(p.k)) ? openText(p.k) : null; }

/* ---------- letters ---------- */
const letterIn = async l => { if (!await withKey(keyOf(l.lock.v))) return null; try { const o = JSON.parse(await openText(l.lock.v)); return { text: String(o.text || ''), deco: decoSaved(o.deco) }; } catch (_) { toast('This letter could not be opened.'); return null; } };

/* ---------- backups, the opening screen, and settings ---------- */
async function sealWith(id) { const x = vaultOf(id); await keepSeal({ key: await sealKey(un64(open9.get(id))), a: packSafe(x.a), b: packSafe(x.b), hint: x.hint }); commit(() => { S.sealed = true; S.sealAt = Date.now(); }); }
async function freeAll() {
  for (const k of Object.keys(S.days)) if (S.days[k].lk && !await freeDay(k)) return false; for (const k of new Set(allStars().map(n => n.k).filter(Boolean))) { if (!await withKey(keyOf(k))) return false; const t = await openText(k); if (t === null) return false; commit(() => allStars().filter(n => n.k === k).forEach(n => { n.t = t; delete n.k; })); }
  for (const l of S.letters.filter(q => q.lock?.v)) { const o = await letterIn(l); if (!o) return false; commit(() => Object.assign(l, { text: o.text, deco: o.deco, lock: null, hide: false })); }
  for (const p of S.spaces.slice()) if (p.lk && !await freePage(p.id)) return false;
  const id = S.va, x = vaultOf(id); await bioOff(id); if (x?.g) { try { await googleOff(id); } catch (_) { toast('The key in your Google Drive could not be removed just now.', null, 9000); } } if (S.sealed && (await sealOf().catch(() => null))?.a?.iv === x?.a.iv) { await keepSeal(null).catch(() => { }); S.sealed = false; S.sealAt = Date.now(); }
  commit(() => { if (S.lock?.v) S.lock = null; for (const d of [...Object.values(S.days), ...S.spaces]) delete d.ag; opened9.clear(); if (x) { delete x.g; vaultPut(id, x); } S.va = ''; }); forgetKeys(); return true;
}
function locksCard() {
  if (!globalThis.crypto?.subtle) return null; if (!S.va) return card('Locks', { class: 'locksc' }, h('p', {}, 'Nothing is locked unless you want it. One password can lock single journal pages, pages you made, stars and letters, and the whole planner or your backups too. If you forget it, a rescue code, your fingerprint or face, or your Google account can let you back in.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', id: 'vk-set', onclick: newVault }, 'Set one password')));
  const id = S.va, x = vaultOf(id), tick9 = (i, on, n, fn) => h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: i, checked: on, onchange: async e => { e.target.disabled = true; try { await fn(e.target.checked); } finally { render(); } } }), h('span', {}, n)), seal = tick9('vk-bk', false, 'Lock my backups' + (S.drive.on ? ' and my copy on Google Drive' : ''), async on => { if (!on) return unsealStop(); if (await withKey(id)) try { await sealWith(id); toast('New backups are locked. Older backup files are not, so delete those you no longer need.', null, 12000); } catch (_) { toast('This browser could not remember the lock, so backups stay as they were.', null, 12000); } }); if (S.sealed) sealOf().then(q => { if (q?.a?.iv === x.a.iv) seal.querySelector('input').checked = true; }).catch(() => { });
  const way = (n, t, ...b) => h('li', {}, h('div', {}, h('b', {}, n), h('small', {}, t)), ...b), mini = (i, n, fn) => h('button', { type: 'button', class: 'mini', id: i, onclick: fn }, n);
  return card('Locks', { class: 'locksc' }, h('p', {}, 'Your one password is set. To lock a journal page, a page you made, a star or a letter, use the lock button where you write it.'), h('p', { class: 'hint' }, 'Copies saved before you lock something can still show it: backup files until you delete them' + (S.drive.on ? ', and earlier copies on Google Drive for up to two weeks.' : '.')),
    tick9('vk-pl', !!S.lock?.v, 'Ask for it when the planner opens', on => { if (on) { const pin = !!S.lock; commit(() => S.lock = { v: id, away: 15 }); toast(pin ? 'Your password opens the planner now, instead of the PIN.' : 'The planner asks for your password from now on.'); } else commit(() => S.lock = null); }), seal,
    h('h3', {}, 'Ways back in if you forget'), h('ul', { class: 'ways' },
      way('Rescue code', 'You kept it when you set the password.', mini('vk-new', 'New code', async () => { if (!await withKey(id)) return; const code = spareCode(), y = vaultOf(id); y.b = packOf(await scramble({ k: open9.get(id) }, tidyCode(code), '')); const mine = S.sealed && (await sealOf().catch(() => null))?.a?.iv === x.a.iv; commit(() => vaultPut(id, y)); if (mine) await sealWith(id); await showCode(code); })),
      way('Your question', x.q ? x.q.q : 'Not set.', mini('vk-q', x.q ? 'Change' : 'Add one', () => questionDialog(id))),
      way('Fingerprint or face', bios.has(id) ? 'On for this device. ' + (bios.get(id).own ? 'It keeps curious people out, like a PIN.' : 'Your device keeps the secret.') : bioCan ? 'Off on this device.' : 'This device or address cannot do it.', bios.has(id) ? mini('vk-bio0', 'Turn off', () => bioOff(id).then(render)) : bioCan && mini('vk-bio1', 'Turn on', () => bioSet(id).then(render))),
      canDrive() && way('Google account', x.g ? 'On. The key waits in the hidden folder of your Google Drive.' : 'Off.', x.g ? mini('vk-g0', 'Turn off', async () => { gis().catch(() => { }); try { await googleOff(id); commit(() => { const y = vaultOf(id); delete y.g; vaultPut(id, y); }); toast('The key is out of your Google Drive.'); } catch (e) { toast(SAYS[e.kind] || SAYS.error); } }) : mini('vk-g1', 'Turn on', () => googleAsk(id)))),
    h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'vk-ch', onclick: async () => { if (await withKey(id)) passDialog(id); } }, 'Change password'), open9.size > 0 && h('button', { type: 'button', class: 'mini', id: 'vk-shut', onclick: () => shutKeys().then(() => { render(); toast('Everything is shut. It asks for your password again.'); }) }, 'Shut everything now'), h('button', { type: 'button', class: 'quiet', id: 'vk-off', onclick: () => confirmDialog('Take all locks off?', 'Every locked page, star and letter becomes readable again, and the password is no longer asked for.', 'Take them off', async () => { if (!await withKey(id)) return; toast(await freeAll() ? 'All locks are off.' : 'Some locks could not be taken off, so the password stays.', null, 10000); render(); }) }, 'Take all locks off')));
}
function googleAsk(id, then) {
  let ready = signedIn(), busy = false; const d = dialog('Your Google account as a spare key', close => [h('p', {}, 'If you forget your password, signing in to your own Google account gives it back. If Google asks you for a number or a code on your phone, it does that here too.'), h('p', { class: 'lwarn' }, 'Anyone who can use your Google account can then open your locks. That includes someone at a computer where you stay signed in.'), h('p', { class: 'hint', id: 'gk-say', role: 'status' }, ''), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', id: 'gk-go', disabled: !ready, onclick: async () => {
    if (busy) return; busy = true; const say = t => { const e = $('#gk-say'); if (e) e.textContent = t; }; if (!open9.has(id)) { close(); if (await withKey(id)) googleAsk(id, then); return; } say('One moment…'); try { await googleOn(id); close(); commit(() => { const y = vaultOf(id); y.g = 1; vaultPut(id, y); }); toast('Your Google account can open your locks now.'); then?.(); } catch (e) { busy = false; say(SAYS[e.kind] || SAYS.error); } } }, 'Continue with Google'))]);
  gis().then(() => { const b = $('#gk-go'); if (b && d.isConnected) b.disabled = false; }, () => { const e = $('#gk-say'); if (e) e.textContent = 'Google could not be reached. Check your connection, then open this again.'; });
}
