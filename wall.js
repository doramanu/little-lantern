'use strict';
/* A theme as a moving wallpaper: index.html?wallpaper=noel shows only the painted scene, the weekday and a clock. It never reads or saves the planner. Loaded before app.js. */
const WALLS = Object.keys(FOCUSPICS), wallAsked = () => { const v = new URLSearchParams(location.search).get('wallpaper'); return v === null ? '' : WALLS.includes(v) ? v : 'cloud'; };
const wallLink = th => location.href.split(/[?#]/)[0].replace(/index\.html$/, '') + '?wallpaper=' + th;
function wallpaper(th) {
  locked = true; S = normalise({ theme: th, motion: true, dark: 'off' }); Object.assign(ui, { day: today(), view: 'focus' }); document.documentElement.classList.add('wall9'); document.title = 'Little Lantern wallpaper';
  Scene.init($('#bg'), $('#ambient'), $('#fx')); const main = $('#main'); main.className = 'focus v-focus';
  const now = () => { const d = new Date(), t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s*[ap]\.?m\.?/i, ''), w = d.toLocaleDateString('en', { weekday: 'long' }); if ($('#time').textContent !== t) $('#time').textContent = t; if ($('#wday').textContent !== w) $('#wday').textContent = w;
    const f = Math.max(.035, (d.getHours() * 60 + d.getMinutes()) / 1440); $('#lit').setAttribute('d', phase(f, 150)); $('#cakering').style.strokeDasharray = `${(f * 100).toFixed(2)} 100`; };   // the moon fills as the day goes by
  applyTheme(); main.replaceChildren(focusStage(h('h1', { id: 'wday' }, ''), h('div', { class: 'moonwrap' }, moonDial(), h('div', { id: 'time' }, '')), null)); now(); setInterval(now, 1000);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
}
let wallPick = '';
function wallCard() {
  if (!/^https?:$/.test(location.protocol) || !matchMedia('(pointer:fine)').matches) return null; const th = wallPick || (WALLS.includes(S.theme) ? S.theme : 'cloud');
  return card('Moving wallpaper', { class: 'span wallc' }, h('p', {}, 'Put a theme behind your desktop icons, moving, with the day and time in it. It shows nothing you have written.'),
    h('div', { class: 'row' }, h('select', { id: 'wl-t', 'aria-label': 'Theme for the wallpaper', onchange: e => { wallPick = e.target.value; render(); } }, WALLS.map(k => h('option', { value: k, selected: k === th }, THEMES[k]))), h('a', { class: 'mini', id: 'wl-see', href: wallLink(th), target: '_blank', rel: 'noopener' }, 'See it'), h('button', { type: 'button', class: 'main', id: 'wl-copy', onclick: async () => { try { await navigator.clipboard.writeText(wallLink(th)); toast('Copied. Paste it into Lively Wallpaper.'); } catch (_) { toast('This browser did not allow copying. Press “See it” and copy the address.'); } } }, 'Copy the link')),
    h('details', { class: 'wishes9' }, h('summary', {}, 'How to set it on Windows'), h('ol', { class: 'howto9' }, ['Install Lively Wallpaper, free, from the Microsoft Store.', 'Press the plus in Lively and paste the link.', 'Press OK, then click the new picture in its library.'].map(t => h('li', {}, t)))));
}
