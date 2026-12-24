'use strict';
/* Editing a page: every box wobbles and can be put away, and comes back with one tap. Loaded before app.js; it only defines things. */
Object.assign(EXTRAS, {
  top: 'Top three', habits: 'Habits', focusc: 'Focus timer', list: 'Today’s tasks', water: 'Drink water', sleep: 'Sleep', mood: 'How it feels', line: 'One honest line', dump: 'Clear your head', body: 'Movement and reading', close: 'Close the day', tomorrow: 'Tomorrow', thank1: 'Thank-you on Today', glance: 'Small reminders',
  tray: 'Tasks for any day', cal: 'Week calendar', wstats: 'Week in numbers', mcal: 'Month calendar', maims: 'My month', mgrow: 'Growing and coming', mback: 'Looking back on the month',
  jall: 'All your days', jpast: 'On this day', jkeep: 'Keep it forever', season: 'This season', balance: 'Wheel of life', sounds: 'Soft sounds', flen: 'Length and task',
  ysky: 'Star map', yday: 'The day you picked', ysofar: 'So far', ylines: 'Your lines', heat: 'Consistency', mhab: 'Month of habits', yback: 'Month in numbers'
});
const SECTS = {
  Today: 'top habits focusc list glance quote jars water mood sleep line joy pins thank1 dump body close tomorrow sky stars week nowon peek', Week: 'steps tray cal wstats rings review reset mcal maims mgrow mback', Journal: 'good3 moodcal letters jall jpast jkeep', Reflect: 'asks loves', Care: 'rhythm meals supps skin quits self thanks medals cycle',
  Home: 'money pots wants shop trips special counts notes', Studio: 'projects work skills', Nook: 'library watch tree songs breathe sketch trophies', Goals: 'yboard season balance bingo vision map', Focus: 'sounds flen', Year: 'ysky yday ysofar ylines gallery heat mhab yback', Everywhere: 'pal fill'
};
const cornerOf = k => k.startsWith('c:') && S.corners.find(c => c.id === k.slice(2));
const boxShown = k => k.startsWith('b:') ? !!addAt(k) : k.startsWith('c:') ? !cornerOf(k)?.off : shown(k), boxName = k => k.startsWith('b:') ? addAt(k) ? blkName(addAt(k)[1]) : 'Section' : k.startsWith('c:') ? cornerOf(k)?.name || 'Section' : EXTRAS[k];
const setBox = (k, on) => { if (k.startsWith('b:')) { const a = !on && addAt(k); if (a) { S.adds[a[0]] = S.adds[a[0]].filter(x => x !== a[1]); if (a[1].t === 'box') setBox(a[1].k, false); } return; } const c = cornerOf(k); if (c) { if (on) delete c.off; else c.off = true; } else S.show[k] = on; };
// Every box on a page goes through here, so it knows its name and can be put away.
function bx(k, make) { if (grab9) { if (!grab9.want.has(k) || grab9.got.get(k)) return null; const e = make(); if (e) grab9.got.set(k, e); return e; } if (movedTo(k)) return null; if (!boxShown(k)) { (ui.gone ||= []).push(k); return null; } const e = make(); if (e) e.dataset.box = k; return e; }
const nothingCard = () => card('Nothing here', {}, h('p', { class: 'hint' }, 'You put every box on this page away. They are all still there.'), !ui.tidy && h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', onclick: () => tidyMode(true) }, 'Bring some back')));
const canTidy = v => v !== 'settings' && v !== 'reset' && !/^[pc]-/.test(v);
function tidyMode(on) { ui.tidy = on; if (on) { ui.deco = ui.bedit = false; } render(); $(on ? '#tidy-done' : '#tidy-go')?.focus({ preventScroll: true, focusVisible: false }); }

// After a page is drawn: close the holes, add the button, and in edit mode make the boxes wobble.
function tidyPage(main) {
  main.querySelectorAll('.col').forEach(c => { if (!c.children.length) c.remove(); });
  main.querySelectorAll('.cols:not(.care),.three3,.goalcols,.jcols,.yearcols,.monthtop').forEach(c => { if (c.children.length) c.dataset.n = c.children.length; else c.remove(); });
  drawAdds(main); applyLay(main); Flow.lay(main, ui.enter);
  if (!canTidy(ui.view)) { ui.tidy = false; Grid9.all(); return; }
  if (!ui.tidy) {
    const at = main.querySelector('.head') || main.querySelector('.striprow') || main.querySelector('.focus') || main;
    at.append(h('button', { type: 'button', class: 'mini tidygo', id: 'tidy-go', title: 'Move, resize or put away boxes', onclick: () => tidyMode(true) }, icon('edit'), h('span', {}, 'Edit page'))); Grid9.all(); return;
  }
  const gone = [...new Set(ui.gone || [])], lays = canLay(ui.view);
  main.prepend(h('div', { class: 'tidybar', role: 'region', 'aria-label': 'Edit this page' }, h('div', { class: 'row between' }, h('p', {}, h('b', {}, 'Edit this page'), h('span', {}, canLay(ui.view) ? 'Drag a box to move it, or pull its corner to resize it. The arrow sends it to another page, and the minus puts it away with everything in it.' : 'Tap the minus to put a box away. Everything you saved in it is kept.')), h('div', { class: 'row tbar9' }, Steps.pair('td', () => { }), (S.lay[layKey()] || gone.length > 0) && h('button', { type: 'button', class: 'quiet', id: 'tidy-usual', onclick: () => resetPage(gone) }, 'Reset page'), lays && h('button', { type: 'button', class: 'mini', id: 'tidy-add', onclick: addSection }, icon('plus'), 'Add a section'), stickBtn(), h('button', { type: 'button', class: 'main', id: 'tidy-done', onclick: () => tidyMode(false) }, 'Done'))),
    gone.length > 0 && h('div', { class: 'chips', role: 'group', 'aria-label': 'Bring a box back' }, gone.map(k => h('button', { type: 'button', id: 'back-' + k, onclick: () => unstow(k) }, icon('plus'), boxName(k))))));
  main.querySelectorAll('[data-box]').forEach((e, i) => {
    const k = e.dataset.box; for (const c of e.children) c.inert = true; e.classList.add('wig'); e.style.setProperty('--wa', Math.min(1.1, Math.max(.22, 170 / (e.offsetWidth || 400))).toFixed(2) + 'deg'); e.style.setProperty('--wd', `-${(i * 137 % 300)}ms`);
    e.append(h('button', { type: 'button', class: 'offb', id: 'off-' + k, 'aria-label': `${k.startsWith('b:') ? 'Remove' : 'Put away'} ${boxName(k)}`, title: `${k.startsWith('b:') ? 'Remove' : 'Put away'} ${boxName(k)}`, onclick: () => stow(k) }, icon('minus')));
  });
  layTools(main); Grid9.all();
}
const boxAt = k => $('#main').querySelector(`[data-box="${CSS.escape(k)}"]`);
// The other boxes slide to their new places instead of jumping.
function slide(change) {
  const was = {}, all = () => $('#main').querySelectorAll('[data-box]'); if (lively()) all().forEach(e => was[e.dataset.box] = e.getBoundingClientRect()); change(); if (!lively()) return;
  all().forEach(e => { const a = was[e.dataset.box], b = e.getBoundingClientRect(); if (!a) return e.animate([{ scale: .7, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.3,.4,1)' }); const x = a.left - b.left, y = a.top - b.top; if (Math.abs(x) + Math.abs(y) > 2 && b.top < innerHeight + 400) e.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' }); });
}
async function stow(k) {
  const e = boxAt(k); if (!e || e.dataset.going) return; e.dataset.going = '1';
  if (lively()) try { await e.animate([{ scale: 1, opacity: 1 }, { scale: .55, opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' }).finished; } catch (_) { }
  const l = [...document.querySelectorAll('.offb')].map(b => b.id), i = l.indexOf('off-' + k), next = l[i + 1] || l[i - 1] || 'tidy-done';
  slide(() => undoable(k.startsWith('b:') && addAt(k)?.[1].t !== 'box' ? `${boxName(k)} removed.` : `${boxName(k)} is put away.`, () => setBox(k, false))); document.getElementById(next)?.focus({ preventScroll: true, focusVisible: false });
}
function unstow(k) {
  slide(() => commit(() => setBox(k, true))); const e = boxAt(k); if (!e) return toast(`${boxName(k)} is back. It shows up when it has something to say.`);
  document.getElementById('off-' + k)?.focus({ preventScroll: true, focusVisible: false }); const r = e.getBoundingClientRect(); if (r.top < 90 || r.top > innerHeight - 120) e.scrollIntoView({ block: 'center', behavior: lively() ? 'smooth' : 'auto' });
}
addEventListener('keydown', e => { if (e.key === 'Escape' && ui.tidy && !$('dialog') && !ui.locked && !dragging) { e.preventDefault(); tidyMode(false); } });
// Holding a quiet part of a box starts it too, as on a phone's home screen.
{
  let T, at, fired = 0; const stop = () => { clearTimeout(T); T = 0; };
  addEventListener('pointerdown', e => {
    stop(); if (e.button || !(e.target instanceof Element) || ui.tidy || ui.locked || !e.target.closest('#main [data-box]') || !canTidy(ui.view) || e.target.closest('input,textarea,select,button,a,label,summary,svg,canvas,[tabindex]:not(#main),[role=button],[data-drop],.deco')) return;
    at = [e.clientX, e.clientY]; T = setTimeout(() => { T = 0; if ($('dialog') || String(getSelection()).length) return; fired = Date.now(); navigator.vibrate?.(12); tidyMode(true); }, 650);
  });
  addEventListener('pointermove', e => { if (T && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 9) stop(); }, { passive: true });
  for (const t of ['pointerup', 'pointercancel', 'scroll', 'wheel']) addEventListener(t, stop, { passive: true, capture: true });
  addEventListener('contextmenu', e => { if (Date.now() - fired < 1500 && ui.tidy) e.preventDefault(); });
}
// Settings, Sections: the same switches, gathered by page.
function sectionSwitches() {
  const tick = (k, on, name) => h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: 'sh-' + k, checked: on, onchange: e => { const v = e.target.checked; commit(() => setBox(k, v)); pop('sh-' + k); } }), h('span', {}, name)), named = new Set(Object.values(SECTS).join(' ').split(' ')), rest = Object.keys(EXTRAS).filter(k => !named.has(k));
  return Object.entries(SECTS).map(([page, l]) => { const ks = [...l.split(' '), ...(page === 'Studio' ? S.corners.map(c => 'c:' + c.id) : page === 'Everywhere' ? rest : [])], off = ks.filter(k => !boxShown(k)).length;
    return h('details', { class: 'sectg', open: (ui.sects ||= { Today: true })[page], ontoggle: e => ui.sects[page] = e.target.open }, h('summary', {}, h('b', {}, page), h('small', {}, off ? `${off} put away` : 'All shown')), h('div', { class: 'toggles' }, ks.map(k => tick(k, boxShown(k), boxName(k))))); });
}
