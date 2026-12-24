'use strict';
/* Small movements: a lantern light that follows the cursor, boxes that rise as you reach them, tiles that lean towards you, and blossom shaken from the tree. All of it rests when motion is off. Loaded before app.js. */
const Glow = (() => {
  let lamp, x = 0, y = 0, tx = 0, ty = 0, loop = 0, io = null, lean = null, shook = 0;
  const plain = () => ['cafe', 'ink', 'paper'].includes(S.theme), LEAN = '.htile,.view9,.bk9,.pnote';
  const step = () => { x += (tx - x) * .14; y += (ty - y) * .14; lamp.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; loop = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(step) : 0; };
  const level9 = () => { if (lean) { lean.style.removeProperty('--lx'); lean.style.removeProperty('--ly'); lean = null; } };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || typeof S !== 'object' || !S || !lively()) return;
    if (!plain()) { if (!lamp) { lamp = h('i', { id: 'lamp', 'aria-hidden': 'true' }); document.body.append(lamp); x = e.clientX; y = e.clientY; } tx = e.clientX; ty = e.clientY; lamp.classList.add('lit'); if (!loop) loop = requestAnimationFrame(step); } else lamp?.classList.remove('lit');
    const t = e.target.closest?.(LEAN); if (t !== lean) level9();
    if (t && !ui.tidy) { lean = t; const r = t.getBoundingClientRect(); t.style.setProperty('--lx', ((.5 - (e.clientY - r.top) / r.height) * 9).toFixed(1) + 'deg'); t.style.setProperty('--ly', (((e.clientX - r.left) / r.width - .5) * 9).toFixed(1) + 'deg'); }
    if (e.target.closest?.('.treeb') && Math.abs(e.movementX) + Math.abs(e.movementY) > 3 && e.timeStamp - shook > 140) { shook = e.timeStamp; Scene.burst(e.clientX, e.clientY, 3); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { lamp?.classList.remove('lit'); level9(); });
  return {
    // Boxes below the fold rise when they come into view. They are never hidden beforehand, so nothing can stay invisible.
    rise(main) { io?.disconnect(); if (!lively() || !window.IntersectionObserver) return; io = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); if (lively()) e.target.animate([{ opacity: .25, transform: 'translateY(34px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)' }); })); main.querySelectorAll('.card,.pnote,.jcard').forEach(c => { if (c.getBoundingClientRect().top > innerHeight) io.observe(c); }); },
    get on() { return !!lamp?.classList.contains('lit'); }
  };
})();
