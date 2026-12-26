'use strict';
/* Looking after what you write: automatic backups and the PIN screen. Loaded before app.js; it only defines things. */

const lockName = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
function keepSaved(o, { str }) {
  const L = o.lock || {}, hex = v => typeof v === 'string' && /^[0-9a-f]{32,64}$/.test(v), ok = hex(L.salt) && hex(L.pin) && hex(L.spare);
  return { more: o.more === true, auto: ['day', 'week', 'month', 'off'].includes(o.auto) ? o.auto : 'week', sealed: o.sealed === true, sealAt: Number.isFinite(o.sealAt) ? o.sealAt : 0, drive: { on: o.drive?.on === true, who: str(o.drive?.who, 200), at: Number.isFinite(o.drive?.at) ? o.drive.at : 0, ...(typeof o.drive?.quiet === 'boolean' ? { quiet: o.drive.quiet } : {}) }, lock: lockName(L.v) ? { v: L.v, away: 15 } : ok ? { salt: L.salt, pin: L.pin, spare: L.spare, hint: str(L.hint, 80), away: [0, 5, 15, 60].includes(L.away) ? L.away : 15 } : null };
}

/* ---------- automatic backups ---------- */
let folder = null, backing = false;
const loadFolder = () => Vault.run('readonly', o => o.get('folder')).then(f => { folder = f || null; }).catch(() => { });
async function plainParts() {
  const { lock, sealed, sealAt, drive, ...rest } = S, j = JSON.stringify(rest), P = Object.entries(await picsOut()), B = Object.entries(await boardsOut()), rows = l => l.flatMap(([k, v], i) => [(i ? ',' : '') + JSON.stringify(k) + ':', JSON.stringify(v)]);   // the PIN stays out of backup files
  return { n: P.length, parts: [j.slice(0, -1), ',"pictures":{', ...rows(P), '},"drawings":{', ...rows(B), '}}'] };
}
const BKDAYS = { day: 1, week: 7, month: 30 };
let bkHold = '';   // after a failure it waits until tomorrow, without pretending a backup was made
const backupDue = () => S.started && !locked && !openPlain() && bkHold !== today() && S.auto !== 'off' && Object.keys(S.days).length > 2 && (!S.lastBackup || between(S.lastBackup, today()) >= BKDAYS[S.auto]);
const AUTO = /^(little-lantern|dear-\d{4})-auto-\d{4}-\d\d-\d\d\.json$/;
async function toFolder(parts, name) {
  if (!folder) return false;
  try {
    if (await folder.queryPermission({ mode: 'readwrite' }) !== 'granted' && await folder.requestPermission({ mode: 'readwrite' }) !== 'granted') return false;
    const p = await parts, f = await folder.getFileHandle(name, { create: true }), w = await f.createWritable(); await w.write(new Blob(p.parts)); await w.close();
    if (!(await f.getFile()).size) return false;
    // Keeps the newest eight automatic files and leaves everything else in the folder alone.
    try { const old = []; for await (const n of folder.keys()) if (AUTO.test(n)) old.push(n); old.sort((a, b) => a.slice(-15) < b.slice(-15) ? 1 : -1); for (const n of old.slice(8)) await folder.removeEntry(n); } catch (_) { }
    return true;
  } catch (_) { return false; }
}
async function autoBackup() {
  if (backing) return; backing = true;
  try {
    const name = `little-lantern-auto-${today()}.json`, had = !!folder, parts = backupParts(), ok = await toFolder(parts, name);
    if (!ok) sendFile((await parts).parts, 'application/json', name);
    S.lastBackup = today(); save(); if (ui.view === 'settings') render();
    if (S.auto !== 'day' || !ok) toast(ok ? `Backup saved to your ${folder.name} folder.` : had ? 'Your backup folder was not available, so this backup went to Downloads.' : 'Your planner was backed up to your Downloads folder.', ['Change', () => { ui.set = 'keep'; go('settings'); $('.bkc')?.scrollIntoView({ block: 'center' }); }], 9000);
  } catch (e) { bkHold = today(); toast(e?.message === 'seal' ? 'Your backup password has to be set again on this device before backups can go on.' : 'The automatic backup did not work. Download one in Settings.', ['Settings', () => { ui.set = 'keep'; go('settings'); }], 12000); }
  backing = false;
}
// Waits for a click, because browsers only allow saving to a folder just after one.
addEventListener('click', e => { if (e.isTrusted && typeof S === 'object' && S && !ui.locked && !$('dialog') && backupDue() && !e.target.closest?.('.bkc,a')) autoBackup(); });
async function pickFolder() {
  let f; try { f = await showDirectoryPicker({ id: 'lantern-backups', mode: 'readwrite', startIn: 'documents' }); } catch (e) { if (e.name !== 'AbortError') toast('This browser did not allow that folder. Choose a different one, or keep using Downloads.'); return; }
  folder = f; const ok = await toFolder(backupParts(), `little-lantern-auto-${today()}.json`);
  if (!ok) { folder = null; return toast('Nothing could be saved in that folder. Choose a different one.'); }
  S.lastBackup = today(); let kept = true; try { await Vault.run('readwrite', o => o.put(f, 'folder')); } catch (_) { kept = false; }
  save(); render(); toast(kept ? `First backup saved in ${f.name}.` : `Backup saved in ${f.name}, but this browser cannot remember the folder. Later ones will go to Downloads.`, null, 10000);
}
function backupCard() {
  return card('Backup', { class: 'bkc' }, h('p', {}, (S.drive.on ? 'A backup is one file with your whole planner. It holds' : 'Your planner lives only in this browser on this device. Clearing browsing data erases it, so keep a backup. It holds') + ' your journal and pictures' + (S.sealed ? ', locked with your password.' : ', and anyone with the file can read them unless you lock it.')),
    h('p', { class: 'hint' }, S.lastBackup ? 'Last backup: ' + fmt(S.lastBackup, { month: 'long', day: 'numeric', year: 'numeric' }) : 'No backup yet'),
    h('div', { class: 'field' }, h('span', {}, 'Back up by itself'), choice('auto', [['day', 'Every day'], ['week', 'Every week'], ['month', 'Every month'], ['off', 'Never']], S.auto, v => commit(() => S.auto = v), 'Back up by itself')),
    S.auto !== 'off' && h('p', { class: 'hint' }, folder ? `Saved in your ${folder.name} folder, keeping the newest eight.` : 'Saved in your Downloads folder.' + (window.showDirectoryPicker ? (S.auto === 'day' ? ' Choose a folder, or a new file lands in Downloads every day.' : ' A folder that syncs, such as OneDrive, also protects you if this device is lost.') : '')),
    S.auto !== 'off' && window.showDirectoryPicker && h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'bk-f', onclick: pickFolder }, folder ? 'Change folder' : 'Choose a folder'), folder && h('button', { type: 'button', class: 'mini', onclick: () => { folder = null; Vault.run('readwrite', o => o.delete('folder')).catch(() => { }); render(); } }, 'Use Downloads')),
    h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', id: 'bk', onclick: backup }, 'Download backup'), canSend && h('button', { type: 'button', class: 'mini', id: 'bk-send', onclick: sendBackup }, 'Send to…'), h('button', { type: 'button', class: 'quiet', onclick: () => $('#file').click() }, 'Restore backup')), (S.sealed || !S.va) && h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'bk-seal', onclick: sealDialog }, S.sealed ? 'Change backup password' : 'Lock my backups'), S.sealed && h('button', { type: 'button', class: 'quiet', id: 'bk-unseal', onclick: unsealStop }, 'Stop locking')), h('input', { type: 'file', id: 'file', accept: '.json,.txt,application/json,text/plain', hidden: true, 'aria-label': 'Backup file', onchange: e => { if (e.target.files[0]) restore(e.target.files[0]); e.target.value = ''; } }));
}

/* ---------- locked backups ----------
   A backup is scrambled with a random key. The file carries that key twice, itself scrambled: once with the password, once with the rescue code.
   This device remembers the key in a form that cannot be read out again, so automatic backups never have to ask. */
const sealOf = () => Vault.run('readonly', o => o.get('seal'));
const wide64 = u => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(new Blob([u])); });
const through = async (u, s9) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s9)).arrayBuffer());
const sealKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function sealText(text, q) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), z = typeof CompressionStream === 'function'; let u = typeof text === 'string' ? new TextEncoder().encode(text) : new Uint8Array(await text.arrayBuffer()); if (z) u = await through(u, new CompressionStream('gzip'));
  return JSON.stringify({ little: 'locked', v: 1, z, hint: q.hint, a: q.a, b: q.b, iv: b64(iv), d: await wide64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, q.key, u)) });
}
async function unsealText(o, key) {
  let u = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(o.iv) }, key, un64(o.d))); if (o.z) u = await through(u, new DecompressionStream('gzip')); return new TextDecoder().decode(u);
}
const isSealed = o => o?.little === 'locked' && typeof o.d === 'string' && typeof o.iv === 'string' && !!o.a && !!o.b;
const packSafe = p => ({ s: String(p.s), iv: String(p.iv), d: String(p.d) });
// The password first, then the rescue code. Answers with the key and what this device needs to remember, or null.
async function openSeal(o, v) {
  const raw = (await unpack(o.a, v))?.k || (tidyCode(v).length === 12 ? (await unpack(o.b, tidyCode(v)))?.k : null); if (typeof raw !== 'string') return null;
  return { key: await sealKey(un64(raw)), a: packSafe(o.a), b: packSafe(o.b), hint: String(o.hint || '').slice(0, 80) };
}
async function makeSeal(pass, hint) {
  const raw = crypto.getRandomValues(new Uint8Array(32)), code = spareCode(), k = b64(raw);
  return { code, seal: { key: await sealKey(raw), a: packSafe(await scramble({ k }, pass, '')), b: packSafe(await scramble({ k }, tidyCode(code), '')), hint } };
}
const keepSeal = q => Vault.run('readwrite', o => q ? o.put(q, 'seal') : o.delete('seal')).then(() => q && ringAdd(q));
async function backupParts() {
  if (openPlain()) await shutOpen();   // an open page never ends up readable in a file
  const p = await plainParts(); if (!S.sealed) return p; const q = await sealOf().catch(() => null); if (!q?.key) throw new Error('seal');   // never falls back to an open file
  return { n: p.n, parts: [await sealText(new Blob(p.parts), q)] };
}
function sealDialog() {
  let a = '', b = '', hint = '', busy = false;
  dialog(S.sealed ? 'Change the backup password' : 'Lock my backups', close => h('form', { onsubmit: async e => {
    e.preventDefault(); if (busy) return; if (a.trim().length < 8) { toast('Use at least 8 characters. A few words work well.'); return $('#sl-a').focus(); } if (a !== b) { toast('The two passwords do not match.'); return $('#sl-b').focus(); } if (hint.trim() && hint.toLowerCase().includes(a.toLowerCase())) { toast('The hint gives the password away. Change it a little.'); return $('#sl-h').focus(); }
    busy = true; let m; try { m = await makeSeal(a, hint.trim()); } catch (_) { busy = false; return toast('This browser cannot lock backups.'); }
    close(); $('#toast').replaceChildren(); const d = dialog('Keep this rescue code', done => [h('p', {}, 'If you forget the password, this code opens your backups. Write it down somewhere outside the planner. It is shown only once.'), h('p', { class: 'rescue', id: 'sl-code' }, m.code), h('p', { class: 'hint' }, 'Without the password or this code, nobody can open a locked backup.'), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', onclick: () => done() }, 'Cancel'), h('button', { type: 'button', class: 'main', id: 'sl-ok', onclick: async () => {
      done(); try { await keepSeal(m.seal); } catch (_) { return toast('This browser could not remember the lock, so backups stay as they were.', null, 12000); }
      commit(() => { S.sealed = true; S.sealAt = Date.now(); }); toast('New backups are locked. Older backup files are not, so delete those you no longer need.', ['Back up now', backup], 14000); } }, 'I wrote it down'))]); d.dataset.stay = '1';
  } }, h('p', {}, 'Every new backup is scrambled. If the file ends up with someone else, they cannot read it.'),
    h('div', { class: 'grid2' }, field('Password, 8 or more characters', h('input', { id: 'sl-a', type: 'password', maxlength: 100, autocomplete: 'new-password', oninput: e => a = e.target.value })), field('The same password again', h('input', { id: 'sl-b', type: 'password', maxlength: 100, autocomplete: 'new-password', oninput: e => b = e.target.value }))),
    field('A hint only you understand (optional)', h('input', { id: 'sl-h', maxlength: 80, autocomplete: 'off', oninput: e => hint = e.target.value })), h('div', { class: 'row end' }, h('button', { class: 'main' }, 'Continue'))));
  $('#sl-a').focus();
}
const unsealStop = () => confirmDialog('Stop locking backups?', 'New backups can be read by anyone who has the file. Backups that are already locked still need their password.', 'Stop locking', async () => { try { await keepSeal(null); } catch (_) { } commit(() => { S.sealed = false; S.sealAt = Date.now(); }); });
// Asks for the password of a locked file, then hands over what was inside.
function askSeal(o, then) {
  let v = '', busy = false; const say = t => { if ($('#us-say')) $('#us-say').textContent = t; };
  dialog('This backup is locked', close => h('form', { onsubmit: async e => {
    e.preventDefault(); if (busy || !v) return $('#us-p').focus(); busy = true; say('Opening…'); let q = null, text = null; try { q = await openSeal(o, v); } catch (_) { } if (q) try { text = await unsealText(o, q.key); } catch (_) { } busy = false; if (!$('#us-p')) return;
    if (text !== null) { close(); return then(text, q); } if (q) return say('The password is right, but the file is damaged. Try another backup.'); say('That did not open it.' + (o.hint ? ` Your hint: ${String(o.hint).slice(0, 80)}` : '')); v = $('#us-p').value = ''; $('#us-p').focus();
  } }, field('Password or rescue code', h('input', { id: 'us-p', type: 'password', maxlength: 100, autocomplete: 'off', oninput: e => v = e.target.value })), h('p', { class: 'hint', id: 'us-say', role: 'status' }, o.hint ? `Hint: ${String(o.hint).slice(0, 80)}` : ''), h('div', { class: 'row end' }, h('button', { class: 'main' }, 'Open'))));
  $('#us-p').focus();
}

/* ---------- sending a backup to another app or device ---------- */
const shareable = f => { try { return !!navigator.canShare?.({ files: [f] }); } catch (_) { return false; } };
const canSend = typeof File === 'function' && shareable(new File(['{}'], 'a.txt', { type: 'text/plain' }));
async function sendBackup() {
  let p; try { p = await backupParts(); } catch (e) { return toast(e?.message === 'seal' ? 'Set your backup password again first.' : 'The backup could not be made.'); }
  const file = new File(p.parts, `little-lantern-backup-${today()}.txt`, { type: 'text/plain' });
  dialog('Your backup is ready', close => [h('p', {}, S.sealed ? 'It is locked with your password. Send it to your cloud drive, your email or your other device.' : 'It is not locked, so anyone who gets it can read your journal. Send it only to yourself.'), h('p', { class: 'hint' }, 'On the other device, open Little Lantern, go to Settings, Backup and privacy, and press Restore backup.'),
    h('div', { class: 'row end' }, !S.sealed && h('button', { type: 'button', class: 'quiet', onclick: () => { close(); sealDialog(); } }, 'Lock it first'), h('button', { type: 'button', class: 'main', id: 'sb-go', onclick: async () => { try { await navigator.share({ files: [file], title: 'Little Lantern backup' }); close(); S.lastBackup = today(); save(); if (ui.view === 'settings') render(); toast('Backup sent.'); } catch (e) { if (e.name !== 'AbortError') toast('This device could not send it. Use Download backup instead.'); } } }, 'Send'))]);
}

/* ---------- PIN screen: keeps curious eyes out, but does not scramble what is stored ---------- */
const hexOf = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function pinHash(text, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
  return hexOf(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 200000 }, k, 256));
}
const tidyCode = v => v.toUpperCase().replace(/[^A-Z0-9]/g, '');
const spareCode = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12)); return [...r].map((x, i) => (i && i % 4 === 0 ? '-' : '') + a[x % a.length]).join(''); };
// With no PIN and no code the only way in is a fresh start, so say plainly what comes back and what does not.
const lostBoth = () => 'Nothing else opens this copy. ' + (S.drive.on ? `Your planner is also in your Google Drive${S.drive.who ? ` (${S.drive.who})` : ''}. Clear this website’s data in your browser settings, open the planner again and sign in there.${S.sealed ? ' It will ask for your backup password.' : ''} Anything written since the last sync is lost.` : 'If you have a backup file, clear this website’s data in your browser settings, open the planner again and choose that file. Without a backup, clearing erases everything, so look for the code first.');
let lastTouch = Date.now(), wrong = 0, waitTill = 0;
for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(t, () => { lastTouch = Date.now(); }, { passive: true, capture: true });
setInterval(() => { if (typeof S === 'object' && S?.lock?.away && !ui.locked && Date.now() - lastTouch > S.lock.away * 60000) lockNow(); }, 5000);
function lockNow(then) {
  if (S.lock?.v && (!S.vs[S.lock.v] || !S.va)) { S.lock = null; save(); }   // its key was given up on another device
  if (!S.lock || ui.locked) return; shutKeys(); ui.locked = true; if (isMine()) applyTheme(); $('#main').replaceChildren(); $('#nav').replaceChildren(); $('#toast').replaceChildren(); document.body.classList.add('locked');
  let dlg, val = '', busy = false, spare = false, note = '';
  const open = () => { ui.locked = false; wrong = 0; lastTouch = Date.now(); document.body.classList.remove('locked'); dlg.close(); dlg.remove(); if (isMine()) applyTheme(); render(); then?.(); };
  const tell = t => { note = t; $('#lk-n').textContent = t; };
  const attempt = async () => {
    if (busy) return; if (!S.lock) return open(); if (Date.now() < waitTill) return tell(`Too many tries. Wait ${Math.ceil((waitTill - Date.now()) / 1000)} seconds.`); const one = S.lock.v, v = spare ? tidyCode(val) : val; if (!v) return; busy = true; let ok = false; if (one) tell('Opening…');
    try { ok = one ? (await tryPass(val)).includes(one) : await pinHash(v, S.lock.salt) === (spare ? S.lock.spare : S.lock.pin); } catch (_) { }
    busy = false; if (ok) { if (spare) { S.lock = null; save(); } const was = spare; open(); if (was) toast('Your PIN has been removed. You can set a new one in Settings.', null, 10000); return; }
    val = ''; $('#lk').value = ''; $('#lk').focus(); if (++wrong % 5 === 0) waitTill = Date.now() + 30000;
    tell(wrong % 5 === 0 ? 'Too many tries. Wait 30 seconds.' : spare ? 'That is not the rescue code.' : one ? 'That is not the password.' + (vaultOf(one)?.hint ? ` Your hint: ${vaultOf(one).hint}` : '') : 'That is not the PIN.' + (wrong > 1 && S.lock.hint ? ` Your hint: ${S.lock.hint}` : ''));
    if (lively()) $('.lockbox')?.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 260 });
  };
  const draw = () => { dlg.replaceChildren(h('form', { class: 'lockbox', onsubmit: e => { e.preventDefault(); attempt(); } }, lantern('locklan'), h('h2', { class: 'script' }, planner()),
    h('label', { class: 'field' }, h('span', {}, spare ? 'Your rescue code' : S.lock.v ? 'Your password' : 'Your PIN'), h('input', { id: 'lk', type: spare ? 'text' : 'password', inputmode: spare || S.lock.v ? 'text' : 'numeric', maxlength: S.lock.v ? 100 : spare ? 20 : 12, autocomplete: 'off', oninput: e => { val = e.target.value; } })), h('p', { id: 'lk-n', role: 'status' }, note),
    h('button', { class: 'main' }, 'Unlock'), S.lock.v ? [touchBtn(S.lock.v, open), h('button', { type: 'button', class: 'link', id: 'lk-forgot', onclick: () => forgotKey(S.lock.v).then(y => { if (y && ui.locked) open(); }) }, 'Forgot password?'), h('button', { type: 'button', class: 'link', id: 'lk-lost', onclick: () => tell(lostBoth()) }, 'Nothing works')] : h('button', { type: 'button', class: 'link', onclick: () => { spare = !spare; val = ''; note = ''; draw(); $('#lk').focus(); } }, spare ? 'Use the PIN instead' : 'I forgot my PIN'), !S.lock.v && spare && h('button', { type: 'button', class: 'link', id: 'lk-lost', onclick: () => tell(lostBoth()) }, 'I lost the code too'))); };
  dlg = h('dialog', { class: 'lockd', 'aria-label': 'Locked', closedby: 'none', onkeydown: e => { if (e.key === 'Escape') e.preventDefault(); } }); draw(); document.body.append(dlg); dlg.addEventListener('cancel', e => e.preventDefault()); dlg.addEventListener('close', () => { if (ui.locked && dlg.isConnected) { dlg.showModal(); $('#lk')?.focus(); } }); dlg.showModal(); $('#lk').focus();
}
function pinDialog() {
  let a = '', b = '', hint = '', away = S.lock?.away ?? 15;
  dialog(S.lock ? 'Change your PIN' : 'Set a PIN', close => h('form', { onsubmit: async e => {
    e.preventDefault(); if (!/^\d{4,12}$/.test(a)) { toast('Use 4 to 12 numbers.'); return $('#pn-a').focus(); } if (a !== b) { toast('The two PINs do not match.'); return $('#pn-b').focus(); }
    const code = spareCode(), salt = hexOf(crypto.getRandomValues(new Uint8Array(16))); let L; try { L = { salt, pin: await pinHash(a, salt), spare: await pinHash(tidyCode(code), salt), hint: hint.trim(), away }; } catch (_) { return toast('This browser cannot set a PIN.'); }
    close(); $('#toast').replaceChildren(); const d = dialog('Keep this rescue code', done => [h('p', {}, 'If you forget your PIN, this code opens the planner. Write it down somewhere outside the planner. It is shown only once.'), h('p', { class: 'rescue', id: 'pn-code' }, code), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'quiet', onclick: () => done() }, 'Cancel'), h('button', { type: 'button', class: 'main', id: 'pn-ok', onclick: () => { done(); commit(() => S.lock = L); toast('Your PIN is on. It asks each time the planner opens.'); } }, 'I wrote it down'))]); d.dataset.stay = '1';
  } }, h('p', {}, 'This keeps other people who use this device from reading your planner. It does not scramble the saved data, so someone skilled could still get to it.'),
    h('div', { class: 'grid2' }, field('PIN, 4 to 12 numbers', h('input', { id: 'pn-a', type: 'password', inputmode: 'numeric', maxlength: 12, autocomplete: 'new-password', oninput: e => a = e.target.value })), field('The same PIN again', h('input', { id: 'pn-b', type: 'password', inputmode: 'numeric', maxlength: 12, autocomplete: 'new-password', oninput: e => b = e.target.value }))),
    field('A hint only you understand (optional)', h('input', { maxlength: 80, autocomplete: 'off', oninput: e => hint = e.target.value })), field('Lock again when left alone', h('select', { onchange: e => away = +e.target.value }, [[5, 'After 5 minutes'], [15, 'After 15 minutes'], [60, 'After an hour'], [0, 'Only when it opens']].map(([v, n]) => h('option', { value: v, selected: v === away }, n)))),
    h('div', { class: 'row end' }, h('button', { class: 'main' }, 'Continue'))));
  $('#pn-a').focus();
}
const lockCard = () => (S.lock ? !S.lock.v : !S.va) && card('PIN', {}, h('p', {}, S.lock ? 'A PIN is asked for when the planner opens.' : 'Anyone who uses this device can open your planner. A PIN keeps curious eyes out.'), h('div', { class: 'row' }, S.lock && h('button', { type: 'button', class: 'main', id: 'lk-now', onclick: () => lockNow() }, 'Lock now'), h('button', { type: 'button', class: S.lock ? 'mini' : 'main', id: 'lk-set', onclick: pinDialog }, S.lock ? 'Change PIN' : 'Set a PIN'), S.lock && h('button', { type: 'button', class: 'quiet', id: 'lk-off', onclick: () => undoable('PIN removed.', () => S.lock = null) }, 'Remove PIN')));

/* ---------- the planner as an app, and asking the browser not to clear what is saved ---------- */
const asApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const onApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canApp = () => !asApp() && location.protocol !== 'file:';
const appSteps = () => onApple() ? ['Open this page in Safari.', 'Tap Share at the bottom. If you do not see it, tap the three dots first.', 'Scroll down and choose Add to Home Screen.', 'Leave Open as Web App on if you see it, and tap Add.'] : /Android/.test(navigator.userAgent) ? ['Open the browser menu, the three dots.', 'Choose Install app or Add to Home screen.', 'Tap Install.'] : ['Use Edge or Chrome.', 'Press the install icon at the right end of the address bar, or look for Install in the browser menu.', 'Press Install.'];
async function installApp() {
  if (installEvt) { const e = installEvt; installEvt = null; try { await e.prompt(); await e.userChoice; } catch (_) { } if (ui.view === 'settings') render(); return; }
  dialog('Keep it as an app', close => [h('ol', { class: 'howto9' }, appSteps().map(t => h('li', {}, t))), onApple() && h('p', { class: 'hint' }, 'On iPhone and iPad the app keeps its own entries, apart from Safari. If you have already written here, ' + (canDrive() ? 'set up Google Drive sync in both, or ' : '') + 'save a backup in Settings first and open it in the app.'), h('div', { class: 'row end' }, h('button', { type: 'button', class: 'main', onclick: close }, 'Done'))]);
}
const appCard = () => canApp() && card('Keep it as an app', {}, h('p', {}, 'It gets its own icon and window, and opens without internet.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', id: 'app-get', onclick: installApp }, installEvt ? 'Install app' : 'Show me how')));
// Said once, after the planner has been used for a couple of days. iPhones hear it on the first day, before much is written.
setTimeout(() => {
  try {
    if (typeof S !== 'object' || !S?.started) return; if (isSecureContext && location.protocol !== 'file:' && !/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => { });
    if (!canApp() || ui.locked || localStorage.getItem('moonlit-app-said') || !(installEvt || onApple()) || (!onApple() && Object.keys(S.days).length < 2) || $('#toast').childElementCount || document.querySelector('dialog[open]')) return;
    localStorage.setItem('moonlit-app-said', '1'); toast('Little Lantern can sit on your screen as an app.', ['Show me', installApp], 14000);
  } catch (_) { }
}, 9000);
