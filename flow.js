'use strict';
/* Keeps every page level: boxes are measured, shared out so the columns come out as even as they can, and the last few pixels are spread between them so all columns end on the same line. Loaded before app.js. */
const Flow = (() => {
  const WHERE = '.cols:not(.two2):not(.resetc),.goalcols,.jcols', GAP = 16, kept = {};
  const elastic = e => e.classList.contains('jall') ? 460 : 0;
  // The fairest way to share boxes between n columns. Up to nine boxes every way is tried; beyond that, tallest first.
  function share(hs, n) {
    const m = hs.length, best = { cost: Infinity, at: null }, cost = c => { const top = Math.max(...c); return top * 4 + c.reduce((a, q) => a + (top - q) ** 2, 0) / Math.max(1, top); };
    if (n ** (m - 1) <= 60000) { const at = Array(m).fill(0), c = Array(n).fill(-GAP); (function go(i, used) { if (i === m) { const q = cost(c); if (q < best.cost - .5) { best.cost = q; best.at = at.slice(); } return; } for (let k = 0; k < Math.min(n, used + 1); k++) { at[i] = k; c[k] += hs[i] + GAP; go(i + 1, Math.max(used, k + 1)); c[k] -= hs[i] + GAP; } })(0, 0); return best; }
    const c = Array(n).fill(-GAP), at = Array(m); hs.map((q, i) => [q, i]).sort((a, b) => b[0] - a[0]).forEach(([q, i]) => { const k = c.indexOf(Math.min(...c)); at[i] = k; c[k] += q + GAP; }); return { at, cost: cost(c) };
  }
  const build = (c, boxes, at, n) => { const cols = Array.from({ length: n }, () => h('div', { class: 'col' })); boxes.forEach((b, i) => cols[at[i]].append(b)); c.style.setProperty('--n', n); c.replaceChildren(...cols); return cols; };
  function one(c, i, fresh) {
    const boxes = c.flowed ||= [...c.children].flatMap(e => e.classList.contains('col') ? [...e.children] : [e]); if (!boxes.length) return c.remove(); c.classList.add('flow9'); boxes.forEach(b => b.style.height = '');
    const W = c.clientWidth, least = c.classList.contains('goalcols') ? 380 : 288, most = clamp(Math.floor((W + GAP) / (least + GAP)), 1, Math.min(W > 1480 ? 4 : 3, boxes.length)), name = ui.view + i + '|' + most + '|' + boxes.map((b, j) => b.dataset.box || b.id || j).join();
    if (most === 1) { build(c, boxes, boxes.map(() => 0), 1); return; }
    let plan = !fresh && kept[ui.view + i]; if (!plan || plan.name !== name) {
      plan = null; for (let n = most; n > 1; n--) { build(c, boxes, boxes.map(() => 0), n); const hs = boxes.map(b => { const q = b.offsetHeight; return elastic(b) ? Math.min(q, elastic(b)) : q; }), r = share(hs, n), tot = hs.reduce((a, q) => a + q + GAP, 0), c9 = Array(n).fill(-GAP); r.at.forEach((k, j) => c9[k] += hs[j] + GAP); const top = Math.max(...c9), waste = 1 - tot / (top * n) + (most - n) * .13; if (!plan || waste < plan.waste) plan = { n, at: r.at, waste }; }
      plan.name = name; kept[ui.view + i] = plan;
    }
    const cols = build(c, boxes, plan.at, plan.n);
    for (const b of boxes) if (elastic(b)) { const col = b.parentElement; b.style.height = elastic(b) + 'px'; b.style.flexGrow = 0; const want = Math.max(...cols.map(q => [...q.children].reduce((a, e) => a + e.offsetHeight + GAP, -GAP))), have = [...col.children].reduce((a, e) => a + e.offsetHeight + GAP, -GAP); b.style.height = Math.max(elastic(b), b.offsetHeight + want - have) + 'px'; }
  }
  const lay = (main, fresh) => main.querySelectorAll(WHERE).forEach((c, i) => one(c, i, fresh));
  let T, W = innerWidth; addEventListener('resize', () => { if (innerWidth === W) return; W = innerWidth; clearTimeout(T); T = setTimeout(() => { const m = document.getElementById('main'); if (m && typeof S === 'object' && S && !ui.locked && !dragging) lay(m, true); }, 120); });
  return { lay, share };
})();
