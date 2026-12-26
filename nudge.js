'use strict';
/* Reminders: small notes for tasks with a time, special days and, if wanted, habits still open in the evening.
   They only work while the planner is open somewhere, because nothing is sent to a server. Which notes were already shown stays on this device. Loaded before app.js; it only defines things. */
PATHS_MORE.bell9 = 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4M12 3v2';
const LEADS = [[0, 'At the time'], [5, '5 minutes before'], [10, '10 minutes before'], [15, '15 minutes before'], [30, 'Half an hour before'], [60, 'An hour before'], [120, 'Two hours before'], [1440, 'The day before']];
const remOf = v => v === -1 || LEADS.some(l => l[0] === v) ? { rem: v } : {};
const nudgeSaved = o => { const n = o.nudge && typeof o.nudge === 'object' ? o.nudge : {}, T = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v); return { nudge: { on: n.on !== false, lead: LEADS.some(l => l[0] === n.lead) ? n.lead : 10, days: n.days !== false, at: T(n.at) ? n.at : '09:00', hab: T(n.hab) ? n.hab : '' } }; };

const Nudge = (() => {
  const SAID = 'moonlit-said', HERE9 = 'moonlit-nudge-here'; let list = [], box = null, all = false;
  const read = k => { try { const o = JSON.parse(localStorage.getItem(k)); return o && typeof o === 'object' ? o : {}; } catch (_) { return {}; } }, put = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (_) { } };
  const here = () => read(HERE9), setHere = o => put(HERE9, { ...here(), ...o });
  // A note is said once. One put off comes back at the time written beside it.
  const waits = (said, k, now) => { const v = said[k]; return v ? !(v.again && v.again <= now) : false; };
  const say = (k, again) => { const o = read(SAID), old = Date.now() - 4 * 864e5; for (const q of Object.keys(o)) if (!(o[q]?.at > old)) delete o[q]; o[k] = { at: Date.now(), ...(again ? { again } : {}) }; put(SAID, o); };
  const at9 = (k, t) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 0, mins(t)).getTime(); };
  const inMin = n => n < 60 ? plural(n, 'minute') : n < 1440 ? hours(Math.round(n / 5) / 12) : '';
  const seeDay = k => { document.querySelectorAll('dialog[open]').forEach(d => !d.dataset.stay && d.close()); ui.day = k; ui.view = 'today'; ui.enter = true; render(); scrollTo(0, 0); };
  const tk = id => S.tasks.find(t => t.id === id), taskKey = t => `t:${t.id}@${t.date}T${t.time}`;
  function due(now = Date.now()) {
    const N = S.nudge, said = read(SAID), out = []; if (!N.on) return out; const cal = key(new Date(now)), late = [];
    for (const t of S.tasks) {
      if (!t.time || t.done || t.rem === -1 || !(t.date >= cal && t.date <= add(cal, 1))) continue; const when = at9(t.date, t.time), k = taskKey(t); if (when - (t.rem ?? N.lead) * 6e4 > now || waits(said, k, now)) continue;
      if (when + 6e5 < now && !said[k]?.again) { if (t.date === cal) late.push([k, t]); continue; }
      const left = Math.ceil((when - now) / 6e4); out.push({ k, id: t.id, i: 'bell9', t: t.text, x: left > 0 ? `${t.date === cal ? '' : 'Tomorrow, '}${clock(t.time)}${left < 1440 && t.date === cal ? `, in ${inMin(left)}` : ''}` : left > -2 ? `Now, ${clock(t.time)}` : `It was at ${clock(t.time)}` });
    }
    if (late.length) out.push({ k: late.map(l => l[0]), ids: late.map(l => l[1].id), i: 'bell9', t: late.length === 1 ? late[0][1].text : `${late.length} tasks had their time`, x: late.length === 1 ? `It was at ${clock(late[0][1].time)} today` : late.slice(0, 3).map(l => l[1].text).join(', ') + (late.length > 3 ? '…' : ''), late: true });
    const d = new Date(now), m = d.getHours() * 60 + d.getMinutes(), td = today(), night = td !== cal;
    if (N.days && !night && m >= mins(N.at)) for (const { x, n } of soonDays()) { const k = `s:${x.id}@${nextOf(x)}:${n ? 'early' : 'day'}`; if (!waits(said, k, now)) out.push({ k, sd: x.id, i: 'care', t: n ? `${dayTitle(x)} is ${n === 1 ? 'tomorrow' : 'in ' + plural(n, 'day')}` : `Today is ${dayTitle(x)}`, x: n ? (giftsFor(x).length ? `You have ${plural(giftsFor(x).length, 'gift idea')} saved` : 'Early enough to find something lovely') : howOld(x, td).replace(/^turning/, 'Turning') || 'A day to remember' }); }
    if (N.hab && (night || m >= mins(N.hab))) { const l = habitsOn(td).filter(x => !peek(td).habits[x.id]), k = 'h:' + td; if (l.length && !waits(said, k, now)) out.push({ k, hab: td, i: 'check', t: `${plural(l.length, 'habit')} still open today`, x: l.slice(0, 3).map(x => x.name).join(', ') + (l.length > 3 ? '…' : '') }); }
    return out;
  }
  const keysOf = n => [].concat(n.k), stale = n => n.id ? !tk(n.id) || tk(n.id).done || taskKey(tk(n.id)) !== n.k : n.ids ? !n.ids.some(i => tk(i) && !tk(i).done) : n.sd ? !S.sdays.some(x => x.id === n.sd) : n.hab ? n.hab !== today() || habitsOn(n.hab).every(x => peek(n.hab).habits[x.id]) : false;
  const drop = n => { list = list.filter(x => x !== n); paint(); }, later = (n, min) => { keysOf(n).forEach(k => say(k, Date.now() + min * 6e4)); drop(n); };
  function actions(n) {
    if (n.id) return [['Done', e => { sparkle(e); drop(n); const t = tk(n.id); if (t) commit(() => setTaskDone(t, true)); }], ['In 10 minutes', () => later(n, 10)]];
    if (n.ids) return [['See them', () => { drop(n); seeDay(tk(n.ids[0])?.date || today()); }]];
    if (n.sd) { const x = S.sdays.find(q => q.id === n.sd); return [[/^Today/.test(n.t) ? 'Open it' : 'Gift ideas', () => { drop(n); if (x) specialDialog(x); }], ['In an hour', () => later(n, 60)]]; }
    return [['See them', () => { drop(n); seeDay(today()); setTimeout(() => $('[data-box=habits]')?.scrollIntoView({ block: 'center' }), 60); }], ['In an hour', () => later(n, 60)]];
  }
  // A pop-up window makes everything outside it unreachable, so while one is open the notes sit inside it.
  function paint() {
    if (!list.length || ui.locked || locked) { box?.remove(); box = null; return; }
    const home = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body; if (!box || !box.isConnected || box.parentNode !== home) { box?.remove(); box = h('div', { id: 'nudge', role: 'status', 'aria-live': 'polite', popover: 'manual' }); home.append(box); try { box.showPopover(); } catch (_) { } if (home !== document.body) home.addEventListener('close', () => setTimeout(paint, 30), { once: true }); }
    const show = all ? list : list.slice(0, innerWidth < 620 ? 1 : 3), had = new Set([...box.children].map(c => c.dataset.k)), a = document.activeElement, on = box.contains(a) && a.id;
    box.replaceChildren(...show.map(n => { const k = keysOf(n)[0]; return h('div', { class: 'nd9' + (had.has(k) ? '' : ' new'), 'data-k': k }, h('span', { class: 'ndi' }, icon(n.i)), h('div', { class: 'ndt' }, h('b', {}, n.t), h('small', {}, n.x), h('div', { class: 'row' }, actions(n).map(([t, fn], i) => h('button', { type: 'button', class: 'mini' + (i ? ' soft9' : ''), id: `nd-${i}-${k}`, onclick: fn }, t)))), iconBtn('x', `Close the note about ${n.t}`, () => drop(n), { id: 'nd-x-' + k })); }), ...(list.length > show.length ? [h('button', { type: 'button', class: 'mini ndmore', id: 'nd-more', onclick: () => { all = true; paint(); } }, `Show ${list.length - show.length} more`)] : list.length > 1 ? [h('button', { type: 'button', class: 'mini ndmore', id: 'nd-all', onclick: () => { list = []; all = false; paint(); } }, 'Close them all')] : [])); if (on) document.getElementById(on)?.focus({ preventScroll: true });
  }
  async function outside(n) {
    if (!here().sys || !document.hidden || typeof Notification !== 'function' || Notification.permission !== 'granted') return; const o = { body: n.x, icon: 'icons/icon-192.png', tag: 'lantern-' + keysOf(n)[0] };
    try { const r = await navigator.serviceWorker?.getRegistration?.(); if (r?.active) return await r.showNotification(n.t, o); } catch (_) { } try { const q = new Notification(n.t, o); q.onclick = () => { focus(); q.close(); }; } catch (_) { }
  }
  function check() {
    if (!S?.started || locked || ui.locked || $('dialog.welc') || $('.opening')) return; const n0 = list.length; list = list.filter(n => !stale(n)); const have = new Set(list.flatMap(keysOf)), fresh = due().filter(n => !keysOf(n).some(k => have.has(k)));
    for (const n of fresh) { keysOf(n).forEach(k => say(k)); list.push(n); outside(n); } if (fresh.length && here().snd) chime(); if (fresh.length || n0 !== list.length || box && !box.isConnected) paint();
  }
  const tidy = () => { if (list.some(stale)) { list = list.filter(n => !stale(n)); paint(); } };
  function start() { setTimeout(check, 3500); setInterval(check, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); }
  const canSys = () => typeof Notification === 'function' && isSecureContext && location.protocol !== 'file:';
  function settings() {
    const N = S.nudge, H = here(), tick = (id, on, fn, t) => h('label', { class: 'tick' }, h('input', { type: 'checkbox', id, checked: on, onchange: e => fn(e.target.checked) }), h('span', {}, t)), put9 = fn => { commit(() => fn(S.nudge)); check(); }, sys = canSys(), no = sys && Notification.permission === 'denied';
    return card('Reminders', { class: 'nudgec' }, tick('nd-on', N.on, v => { put9(n => n.on = v); if (!v) { list = []; paint(); } }, 'Small notes while the planner is open'),
      N.on && [field('Tasks with a time', h('select', { id: 'nd-lead', onchange: e => put9(n => n.lead = +e.target.value) }, LEADS.map(([v, t]) => h('option', { value: v, selected: v === N.lead }, t)))), h('p', { class: 'hint' }, 'You can choose another moment for a single task when you edit it.'),
        tick('nd-days', N.days, v => put9(n => n.days = v), 'Special days, on the day and early enough for a gift'), N.days && field('From this time of day', h('input', { type: 'time', id: 'nd-at', value: N.at, onchange: e => { const v = e.target.value; if (v) put9(n => n.at = v); } })),
        tick('nd-hab', !!N.hab, v => put9(n => n.hab = v ? '20:00' : ''), 'Habits still open in the evening'), N.hab && field('Ask me at', h('input', { type: 'time', id: 'nd-habt', value: N.hab, onchange: e => { const v = e.target.value; if (v) put9(n => n.hab = v); } })),
        tick('nd-snd', !!H.snd, v => { setHere({ snd: v }); if (v) chime(); }, 'A soft chime on this device'),
        sys && tick('nd-sys', !!H.sys && Notification.permission === 'granted', async v => { if (v && Notification.permission !== 'granted') { try { await Notification.requestPermission(); } catch (_) { } } const yes = v && Notification.permission === 'granted'; setHere({ sys: yes }); render(); if (v && !yes) toast('This browser is not letting the planner show notes outside its window. You can allow it in the browser’s settings for this site.', null, 12000); }, 'Also show them when the planner is behind other windows'), no && h('p', { class: 'hint' }, 'Notes outside the window are blocked in this browser’s settings for this site.')],
      h('p', { class: 'hint' }, 'The planner has to be open somewhere for these to appear. On a phone they usually wait until you open it again.'));
  }
  const field9 = f => f.date && f.time ? field('Remind me', h('select', { id: 't-rem', onchange: e => { const v = e.target.value; if (v === '') f.rem = undefined; else f.rem = +v; } }, h('option', { value: '', selected: f.rem === undefined }, S.nudge.on ? `As usual (${LEADS.find(l => l[0] === S.nudge.lead)[1].toLowerCase()})` : 'As usual (reminders are off)'), LEADS.map(([v, t]) => h('option', { value: v, selected: f.rem === v }, t)), h('option', { value: -1, selected: f.rem === -1 }, 'Do not remind me'))) : null;
  return { start, check, tidy, due, settings, field: field9, paint, forget: () => { try { localStorage.removeItem(SAID); } catch (_) { } list = []; paint(); }, get list() { return list; } };
})();
