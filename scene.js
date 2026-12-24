'use strict';
/* Paints the world behind the planner: a still picture per theme, plus drifting lights. */
const Scene = (() => {
  let bg, amb, fx, theme = 'noel', motion = true, W = 0, H = 0, dpr = 1;
  let motes = [], sparks = [], meteor = null, last = 0, running = false, dirty = false, sprites = {};

  // Seeded so the forest is the same forest every time you open it.
  const rng = seed => () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const vgrad = (c, y0, y1, stops) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([p, col]) => g.addColorStop(p, col));
    return g;
  };
  const glow = (c, x, y, r, col, a = 1) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`);
    g.addColorStop(.35, `rgba(${col},${a * .35})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const stars = (c, R, n, maxY, col) => {
    for (let i = 0; i < n; i++) {
      const x = R() * W, y = Math.pow(R(), 1.3) * maxY, r = .4 + R() * 1.2;
      c.globalAlpha = .3 + R() * .7; c.fillStyle = col;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      if (R() > .94) twinkle(c, x, y, 4 + R() * 5, col);
    }
    c.globalAlpha = 1;
  };
  const twinkle = (c, x, y, r, col) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
  };

  /* ---------- Moonlit Enchanted Forest ---------- */
  function pine(c, x, base, h, w, R) {
    const tiers = 6 + Math.floor(R() * 3), top = base - h;
    c.beginPath(); c.moveTo(x, top);
    for (let i = 1; i <= tiers; i++) {
      const y = top + h * .94 * i / tiers, half = w * .5 * Math.pow(i / tiers, .85) * (.86 + R() * .28);
      c.quadraticCurveTo(x + half * .35, y - h / tiers * .35, x + half, y + h * .018);
      c.quadraticCurveTo(x + half * .6, y - h * .012, x + half * .34, y - h * .01);
    }
    c.lineTo(x + w * .05, base); c.lineTo(x - w * .05, base);
    for (let i = tiers; i >= 1; i--) {
      const y = top + h * .94 * i / tiers, half = w * .5 * Math.pow(i / tiers, .85) * (.86 + R() * .28);
      c.lineTo(x - half * .34, y - h * .01);
      c.quadraticCurveTo(x - half * .6, y - h * .012, x - half, y + h * .018);
      c.quadraticCurveTo(x - half * .35, y - h / tiers * .35, x, top + h * .94 * (i - 1) / tiers);
    }
    c.fill();
  }
  function oldTree(c, x, dir, s) {
    // A leaning trunk at the edge of the picture; dir = 1 leans right.
    const p = (dx, dy) => [x + dx * s * dir, H + 20 + dy * s];
    const shape = (pts) => { c.beginPath(); c.moveTo(...p(...pts[0])); for (let i = 1; i < pts.length; i += 3) c.bezierCurveTo(...p(...pts[i]), ...p(...pts[i + 1]), ...p(...pts[i + 2])); c.fill(); };
    c.fillStyle = '#021014';
    shape([[-120, 0], [-40, -40], [-60, -330], [-80, -560], [-90, -760], [-110, -900], [-130, -1100], [-20, -1100], [20, -1100], [30, -1100], [10, -900], [0, -760], [6, -560], [14, -330], [40, -70], [130, 0]]);
    shape([[-20, -640], [50, -700], [130, -690], [210, -780], [130, -730], [50, -760], [-10, -740]]);
    shape([[-10, -420], [50, -470], [90, -480], [130, -545], [80, -510], [40, -520], [-10, -500]]);
    c.fillStyle = 'rgba(94,190,170,.20)'; // moonlit edge
    shape([[6, -560], [14, -330], [40, -70], [130, 0], [60, -60], [16, -300], [-2, -560]]);
    shape([[8, -1000], [6, -860], [0, -760], [4, -600], [-6, -720], [-2, -860], [2, -1000]]);
  }
  function mushroom(c, x, y, s, hue) {
    const cap = { teal: ['#d5fff0', '#54d6b5', '#14786f', '127,240,208'], rose: ['#ffe9f3', '#f093bd', '#94406f', '244,160,200'], gold: ['#fff6d5', '#f1c56b', '#96682a', '247,212,130'] }[hue];
    glow(c, x, y - 26 * s, 80 * s, cap[3], .42);
    c.fillStyle = '#cfe8d8'; c.beginPath(); c.moveTo(x - 5 * s, y);
    c.quadraticCurveTo(x - 2 * s, y - 14 * s, x - 4 * s, y - 27 * s); c.lineTo(x + 5 * s, y - 27 * s);
    c.quadraticCurveTo(x + 3 * s, y - 12 * s, x + 7 * s, y); c.fill();
    c.fillStyle = 'rgba(10,50,55,.45)'; c.beginPath(); c.ellipse(x, y - 25 * s, 9 * s, 5 * s, 0, 0, 7); c.fill();
    const g = c.createLinearGradient(x + 14 * s, y - 50 * s, x - 14 * s, y - 20 * s);
    g.addColorStop(0, cap[0]); g.addColorStop(.4, cap[1]); g.addColorStop(1, cap[2]);
    c.fillStyle = g; c.beginPath(); c.moveTo(x - 24 * s, y - 24 * s);
    c.bezierCurveTo(x - 22 * s, y - 60 * s, x + 22 * s, y - 60 * s, x + 24 * s, y - 24 * s);
    c.quadraticCurveTo(x, y - 33 * s, x - 24 * s, y - 24 * s); c.fill();
    c.fillStyle = 'rgba(255,255,255,.72)';
    [[-10, -36, 3], [2, -44, 3.6], [12, -34, 2.6]].forEach(([a, b, r]) => { c.beginPath(); c.ellipse(x + a * s, y + b * s, r * s, r * .75 * s, 0, 0, 7); c.fill(); });
  }
  function bellflower(c, x, y, h, lean) {
    c.strokeStyle = '#2f8574'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x, y - h * .7, x + lean, y - h); c.stroke();
    for (let i = 0; i < 3; i++) {
      const t = .55 + i * .22, bx = x + lean * t * t + (i % 2 ? 9 : -5), by = y - h * t + 8;
      glow(c, bx, by, 24, '196,180,255', .5);
      c.fillStyle = i % 2 ? '#d9ccff' : '#b7a5f4'; c.beginPath(); c.moveTo(bx, by - 8);
      c.bezierCurveTo(bx + 8, by - 6, bx + 5, by + 3, bx + 9, by + 8); c.quadraticCurveTo(bx, by + 4, bx - 9, by + 8);
      c.bezierCurveTo(bx - 5, by + 3, bx - 8, by - 6, bx, by - 8); c.fill();
    }
  }
  function fern(c, x, y, s, dir, col) {
    c.strokeStyle = col; c.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI / 2 + dir * (.15 + k * .32), L = s * (1 - k * .12);
      for (let i = 0; i < 12; i++) {
        const t = i / 12, px = x + Math.cos(a) * L * t + dir * t * t * L * .25, py = y + Math.sin(a) * L * t + t * t * L * .3;
        const l = (1 - t) * L * .2 + 3; c.lineWidth = 2.4 * (1 - t) + .8;
        c.beginPath(); c.moveTo(px - l, py - l * .3); c.quadraticCurveTo(px, py, px + l, py - l * .3); c.stroke();
      }
    }
  }
  function forest(c) {
    const R = rng(27), h = H;
    c.fillStyle = vgrad(c, 0, h, [[0, '#041526'], [.28, '#0a3444'], [.52, '#1c6a68'], [.72, '#0c3b40'], [1, '#031317']]);
    c.fillRect(0, 0, W, h);
    stars(c, R, Math.round(W * h / 5200), h * .5, '#eafff4');
    glow(c, W * .8, h * .16, Math.max(W, h) * .55, '190,240,214', .34);
    const layers = [['#2b7b76', .50, .20, 46], ['#1a5c5c', .60, .29, 66], ['#0e4246', .72, .38, 96], ['#072b30', .87, .50, 142]];
    layers.forEach(([col, base, size, gap], i) => {
      c.fillStyle = col;
      for (let x = -gap; x < W + gap; x += gap * (.55 + R() * .6)) {
        const ph = h * size * (.58 + R() * .6);
        pine(c, x, h * base + 12, ph, Math.min(ph * .5, gap * 2.1), R);
      }
      const by = h * base, q = h * .022 * (i % 2 ? 1 : -1);
      c.beginPath(); c.moveTo(0, h); c.lineTo(0, by); c.bezierCurveTo(W * .3, by - q, W * .35, by + q, W * .55, by); c.bezierCurveTo(W * .75, by - q, W * .85, by + q, W, by); c.lineTo(W, h); c.fill();
      c.fillStyle = vgrad(c, h * (base - .14), h * (base + .1), [[0, 'rgba(120,215,195,0)'], [.6, `rgba(120,215,195,${.17 - i * .035})`], [1, 'rgba(120,215,195,0)']]);
      c.fillRect(0, h * (base - .14), W, h * .24);
    });
    const s = Math.min(1.1, Math.max(.6, h / 900));
    if (W > 760) { oldTree(c, 0, 1, s); oldTree(c, W, -1, s * .92); }
    c.fillStyle = '#021014'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .93);
    c.bezierCurveTo(W * .2, h * .885, W * .34, h * .985, W * .55, h * .955); c.bezierCurveTo(W * .75, h * .93, W * .85, h * .9, W, h * .925);
    c.lineTo(W, h); c.fill();
    for (let i = 0; i < 9; i++) fern(c, W * (.04 + i * .118) + R() * 40, h * .985, 46 + R() * 40, R() > .5 ? 1 : -1, i % 2 ? '#0b4a48' : '#0a3a3c');
    [[.035, .965, 1.25, 'teal'], [.075, .985, .8, 'gold'], [.118, .97, 1.0, 'rose'], [.42, .99, .7, 'teal'], [.7, .985, .8, 'rose'], [.9, .965, 1.2, 'gold'], [.945, .985, .85, 'teal']]
      .forEach(([x, y, z, k]) => mushroom(c, W * x, h * y, z * s * 1.15, k));
    [[.155, .985, 74, 14], [.3, .995, 56, -10], [.56, .995, 58, 12], [.83, .99, 82, -16], [.975, .97, 64, -9]].forEach(([x, y, l, k]) => bellflower(c, W * x, h * y, l * s, k));
  }

  /* ---------- Celestial Palace ---------- */
  function cloudBank(c, y, size, col, edge, R) {
    for (const [dx, dy, fill] of [[3, -4, edge], [0, 0, col]]) {
      const r2 = rng(Math.round(y) + 9); c.fillStyle = fill; c.beginPath(); c.rect(0, y + 6, W, H - y);
      for (let x = -size; x < W + size; x += size * .72) {
        const r = size * (.4 + r2() * .52); c.moveTo(x + dx + r, y + dy + 10); c.arc(x + dx, y + dy + 10, r, 0, 7);
      }
      c.fill();
    }
  }
  function tower(c, x, base, w, h, body, shade, roof) {
    c.fillStyle = body; c.fillRect(x - w / 2, base - h, w, h);
    c.fillStyle = shade; c.fillRect(x - w / 2, base - h, w * .42, h);
    c.fillStyle = body; c.fillRect(x - w * .62, base - h - w * .1, w * 1.24, w * .16);
    const ty = base - h - w * .1; c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .6, ty);
    c.bezierCurveTo(x - w * .72, ty - w * .85, x - w * .1, ty - w * .8, x, ty - w * 1.9);
    c.bezierCurveTo(x + w * .1, ty - w * .8, x + w * .72, ty - w * .85, x + w * .6, ty); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x + w * .1, ty - w * .2);
    c.bezierCurveTo(x + w * .3, ty - w * .7, x + w * .1, ty - w * .8, x, ty - w * 1.7); c.bezierCurveTo(x + w * .16, ty - w * .8, x + w * .5, ty - w * .8, x + w * .46, ty - w * .2); c.fill();
    twinkle(c, x, ty - w * 2.05, w * .22, '#fff8df');
    for (let y = base - h + w * .5; y < base - w * .5; y += w * .85) {
      glow(c, x + w * .1, y + w * .1, w * .5, '255,226,160', .55);
      c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(x + w * .1, y, w * .11, Math.PI, 0); c.rect(x - w * .01, y, w * .22, w * .26); c.fill();
    }
  }
  /* ---------- Fairy Rose Garden ---------- */
  function rose(c, x, y, r, pal) {
    c.fillStyle = 'rgba(110,30,66,.20)'; c.beginPath(); c.arc(x - r * .12, y + r * .16, r * 1.04, 0, 7); c.fill();
    c.fillStyle = pal[0];
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3; c.beginPath(); c.arc(x + Math.cos(a) * r * .48, y + Math.sin(a) * r * .48, r * .56, 0, 7); c.fill(); }
    c.fillStyle = pal[1];
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; c.beginPath(); c.arc(x + r * .05 + Math.cos(a) * r * .3, y - r * .04 + Math.sin(a) * r * .3, r * .42, 0, 7); c.fill(); }
    c.fillStyle = pal[2]; c.beginPath(); c.arc(x + r * .04, y - r * .03, r * .38, 0, 7); c.fill();
    c.strokeStyle = pal[3]; c.lineWidth = Math.max(1, r * .09); c.lineCap = 'round'; c.beginPath();
    for (let t = 0; t < 11; t += .3) { const q = r * .032 * t; c.lineTo(x + r * .04 + Math.cos(t) * q, y - r * .03 + Math.sin(t) * q); } c.stroke();
  }
  function garden(c) {
    const R = rng(14), h = H;
    c.fillStyle = vgrad(c, 0, h, [[0, '#f6c6d4'], [.32, '#fbdcd9'], [.55, '#fdeee2'], [.75, '#eab3bd'], [1, '#b7657f']]);
    c.fillRect(0, 0, W, h);
    glow(c, W * .8, h * .16, Math.max(W, h) * .5, '255,252,240', .85);
    const hill = (y, amp, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * y); c.bezierCurveTo(W * .25, h * (y - amp), W * .4, h * (y + amp), W * .6, h * y); c.bezierCurveTo(W * .75, h * (y - amp), W * .9, h * (y - amp * .4), W, h * (y + amp * .3)); c.lineTo(W, h); c.fill(); };
    hill(.55, .06, '#e8b9c1'); hill(.64, .05, '#cf98a6');
    c.fillStyle = '#b98293'; for (let i = 0; i < 26; i++) { const x = R() * W, y = h * (.6 + R() * .05), r = 18 + R() * 30; c.beginPath(); c.ellipse(x, y, r * .55, r * 1.3, 0, 0, 7); c.fill(); }
    hill(.76, .04, '#a8707f'); hill(.87, .03, '#6f5563');
    const pals = [['#d8557f', '#ea7c9d', '#f6a6bb', '#b53a63'], ['#f3b6c4', '#fbd0d6', '#ffe6e4', '#d98b9f'], ['#fff1ea', '#fffaf4', '#fff', '#e4bfae'], ['#b8325f', '#cf4c77', '#e2779a', '#8a1f45']];
    const bush = (cx, cy, rx, ry, n, z) => {
      for (let i = 0; i < n * 3; i++) { const a = R() * 6.283, q = Math.sqrt(R()); c.fillStyle = ['#557a62', '#436651', '#6b9273'][i % 3]; c.save(); c.translate(cx + Math.cos(a) * rx * q * 1.08, cy + Math.sin(a) * ry * q * 1.08); c.rotate(R() * 6); c.beginPath(); c.ellipse(0, 0, 17 * z, 8 * z, 0, 0, 7); c.fill(); c.restore(); }
      for (let i = 0; i < n; i++) { const a = R() * 6.283, q = Math.sqrt(R()); rose(c, cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, (13 + R() * 12) * z, pals[Math.floor(R() * 4)]); }
    };
    // Rose arch in the distance
    const ax = W * .52, ay = h * .8, ar = Math.min(W * .2, h * .24);
    c.strokeStyle = '#fff7f0'; c.lineWidth = 7; [ar, ar * .84].forEach(r => { c.beginPath(); c.moveTo(ax - r, ay); c.lineTo(ax - r, ay - ar * .9); c.arc(ax, ay - ar * .9, r, Math.PI, 0); c.lineTo(ax + r, ay); c.stroke(); });
    for (let i = 0; i <= 26; i++) { const a = Math.PI + Math.PI * i / 26, r = ar * .92; bush(ax + Math.cos(a) * r, ay - ar * .9 + Math.sin(a) * r, 17, 15, 3, .62); }
    for (let i = 0; i < 7; i++) { bush(ax - ar * .92, ay - i * ar * .14, 15, 15, 3, .62); bush(ax + ar * .92, ay - i * ar * .14, 15, 15, 3, .62); }
    if (W > 760) { bush(20, h * .84, 120, h * .2, 54, 1.25); bush(W - 10, h * .8, 100, h * .26, 54, 1.25); }
    for (let x = 0; x < W + 60; x += 74) bush(x, h * 1.0, 60, 30, 9, 1);
  }

  /* ---------- Enchanted Christmas ---------- */
  const RED = '#a5172f', DEEP = '#6f0f22', GOLD = '#d9a245', PALE = '#f8dfa6';
  const foil = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); [[0, '#fff1c4'], [.35, '#e7b65a'], [.6, '#c98a2e'], [.8, '#f3d48a'], [1, '#b97a26']].forEach(([p, k]) => g.addColorStop(p, k)); return g; };
  function flake(c, r, col, lw = r * .09) {
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r);
      [[.42, .2], [.64, .26], [.84, .14]].forEach(([a, b]) => { c.moveTo(-r * b, -r * (a + b * .8)); c.lineTo(0, -r * a); c.lineTo(r * b, -r * (a + b * .8)); }); c.stroke(); c.restore(); }
  }
  function leafSprig(c, z) {
    [[-1, '#a9b8a0', '#c6d0ba'], [1, '#9aac94', '#bac7b0']].forEach(([d, a, b]) => { c.save(); c.scale(d * z, z); c.rotate(-.35); c.fillStyle = a; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -9, 12, -7); c.quadraticCurveTo(17, -13, 23, -9); c.quadraticCurveTo(29, -12, 36, -5); c.quadraticCurveTo(29, -1, 25, 3); c.quadraticCurveTo(18, 1, 14, 6); c.quadraticCurveTo(8, 2, 0, 0); c.fill(); c.strokeStyle = b; c.lineWidth = 1.4; c.beginPath(); c.moveTo(2, -1); c.lineTo(32, -5); c.stroke(); c.restore(); });
    [[-5, 3], [5, 4], [0, -4]].forEach(([x, y]) => { c.fillStyle = RED; c.beginPath(); c.arc(x * z, y * z, 5.4 * z, 0, 7); c.fill(); c.fillStyle = '#f2a0a0'; c.beginPath(); c.arc((x + 1.6) * z, (y - 1.8) * z, 1.5 * z, 0, 7); c.fill(); });
  }
  function bowKnot(c, z, col = RED, dark = DEEP) {
    c.save(); c.scale(z, z);
    c.fillStyle = dark; [[-1], [1]].forEach(([d]) => { c.beginPath(); c.moveTo(0, 2); c.bezierCurveTo(d * 6, 14, d * 8, 24, d * 18, 36); c.lineTo(d * 20, 27); c.lineTo(d * 28, 29); c.bezierCurveTo(d * 17, 18, d * 13, 8, 0, 0); c.fill(); });
    [-1, 1].forEach(d => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(d * 10, -20, d * 34, -24, d * 34, -6); c.bezierCurveTo(d * 36, 12, d * 14, 12, 0, 0); c.fill(); c.fillStyle = dark; c.beginPath(); c.moveTo(d * 5, -1); c.bezierCurveTo(d * 14, -11, d * 26, -13, d * 27, -5); c.bezierCurveTo(d * 26, 3, d * 14, 4, d * 5, -1); c.fill(); });
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(2, -3, 2.4, 3, 0, 0, 7); c.fill(); c.restore();
  }
  // Ornaments hang from (0,0) downward.
  const HANG = {
    bauble(c, k) {
      const [base, top, r] = [['#e6b155', RED, 30], ['#f3e4cf', '#d9828a', 26], ['#b41f38', '#f0cf8a', 34]][k];
      c.fillStyle = foil(c, -7, 0, 7, 10); c.fillRect(-7, 2, 14, 10); c.save(); c.translate(0, r + 10);
      const g = c.createRadialGradient(r * .35, -r * .4, r * .1, 0, 0, r * 1.15); g.addColorStop(0, '#fff6df'); g.addColorStop(.35, base); g.addColorStop(1, k === 1 ? '#d8b9a4' : k === 2 ? '#5d0c1d' : '#a96c1f'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
      c.save(); c.clip(); c.fillStyle = top; c.globalAlpha = .92; c.beginPath(); c.moveTo(-r - 2, -r - 2); c.lineTo(-r - 2, -2); for (let i = 0; i < 5; i++) { const x = -r + i * r * .4; c.quadraticCurveTo(x + r * .1, (i % 2 ? .52 : .3) * r, x + r * .2, (i % 2 ? .2 : .06) * r); c.quadraticCurveTo(x + r * .3, -r * .22, x + r * .4, -r * .02); } c.lineTo(r + 2, -r - 2); c.fill(); c.globalAlpha = 1;
      c.fillStyle = 'rgba(70,8,24,.20)'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.arc(r * .3, -r * .24, r * .98, 0, 7, true); c.fill('evenodd'); c.restore();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(r * .4, -r * .45, r * .13, r * .24, .7, 0, 7); c.fill(); c.restore();
    },
    bells(c) {
      [[-15, .32, .92], [13, -.24, 1]].forEach(([x, a, z]) => { c.save(); c.translate(x * .5, 10); c.rotate(a); c.scale(z, z); c.fillStyle = '#8b5a18'; c.beginPath(); c.arc(0, 55, 6.500, 0, 7); c.fill(); c.fillStyle = foil(c, 24, 0, -24, 50); c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-24, 6, -16, 34, -29, 46); c.quadraticCurveTo(0, 60, 29, 46); c.bezierCurveTo(16, 34, 24, 6, 6, 0); c.fill(); c.fillStyle = 'rgba(120,64,10,.35)'; c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-24, 6, -16, 34, -29, 46); c.quadraticCurveTo(-18, 51, -10, 52); c.bezierCurveTo(-8, 34, -14, 14, -6, 0); c.fill(); c.strokeStyle = '#fff0bd'; c.lineWidth = 2; c.beginPath(); c.moveTo(-23, 41); c.quadraticCurveTo(0, 52, 23, 41); c.stroke(); c.restore(); });
      c.save(); c.translate(0, 10); leafSprig(c, .85); c.restore();
    },
    bow(c) { c.translate(0, 18); bowKnot(c, 1); },
    cane(c) { const p = () => { c.beginPath(); c.moveTo(8, 84); c.lineTo(8, 22); c.bezierCurveTo(8, -2, -26, -2, -26, 22); c.lineTo(-26, 28); }; c.translate(9, 0); c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = '#fffaf0'; p(); c.stroke(); c.lineCap = 'butt'; c.lineWidth = 12; c.strokeStyle = RED; c.setLineDash([8, 9]); p(); c.stroke(); c.setLineDash([]); c.lineCap = 'round'; c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.65)'; c.translate(3, 0); p(); c.stroke(); c.translate(-3, 58); bowKnot(c, .55, GOLD, '#a8701f'); },
    flake(c) { c.translate(0, 34); flake(c, 32, foil(c, -30, -30, 30, 30), 3.200); },
    star(c) { c.translate(0, 34); glow(c, 0, 0, 34, '240,180,80', .5); twinkle(c, 0, 0, 32, foil(c, -20, -24, 20, 24)); c.rotate(Math.PI / 4); twinkle(c, 0, 0, 17, '#f7dc9a'); }
  };
  function deer(c, x, y, z, col, run, flip) {
    c.save(); c.translate(x, y); c.scale(flip ? -z : z, z); c.fillStyle = c.strokeStyle = col; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-38, -62); c.bezierCurveTo(-20, -72, 8, -68, 24, -66); c.bezierCurveTo(34, -66, 40, -80, 47, -93); c.bezierCurveTo(51, -100, 60, -99, 66, -93); c.lineTo(79, -86); c.quadraticCurveTo(81, -80, 74, -80); c.lineTo(63, -78); c.bezierCurveTo(57, -68, 52, -52, 41, -46); c.bezierCurveTo(20, -40, -14, -43, -30, -42); c.bezierCurveTo(-43, -44, -47, -56, -38, -62); c.fill();
    c.beginPath(); c.moveTo(-38, -60); c.quadraticCurveTo(-52, -66, -50, -54); c.quadraticCurveTo(-46, -50, -40, -52); c.fill(); c.beginPath(); c.ellipse(46, -95, 9, 3.6, .5, 0, 7); c.fill();
    const legs = run ? [[-34, -50, -52, -36, -72, -32], [-28, -48, -42, -28, -60, -16], [34, -50, 56, -42, 60, -24], [40, -52, 66, -50, 80, -38]] : [[-36, -50, -42, -28, -37, 0], [-27, -48, -29, -26, -26, 0], [31, -48, 32, -24, 30, 0], [40, -50, 44, -26, 41, 0]];
    legs.forEach(l => { c.lineWidth = 8; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo((l[0] + l[2]) / 2, (l[1] + l[3]) / 2); c.stroke(); c.lineWidth = 4.4; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.lineTo(l[4], l[5]); c.stroke(); });
    c.lineWidth = 3.200; [[55, -98, 44, -114, 42, -126, 51, -142], [59, -98, 60, -112, 68, -122, 79, -134]].forEach(a => { c.beginPath(); c.moveTo(a[0], a[1]); c.bezierCurveTo(...a.slice(2)); c.stroke(); });
    c.lineWidth = 2.6; [[48, -110, 34, -118], [45, -122, 34, -134], [61, -110, 73, -112], [67, -121, 65, -136]].forEach(a => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.stroke(); }); c.restore();
  }
  function gift(c, x, y, w, h2, a, b) {
    c.fillStyle = 'rgba(110,40,40,.16)'; c.beginPath(); c.ellipse(x - w * .06, y, w * .62, w * .1, 0, 0, 7); c.fill();
    c.fillStyle = a[0]; c.fillRect(x - w / 2, y - h2, w, h2); c.fillStyle = a[1]; c.fillRect(x - w / 2, y - h2, w * .3, h2);
    c.fillStyle = b; c.fillRect(x - w * .09, y - h2, w * .18, h2); c.fillStyle = a[0]; c.fillRect(x - w * .56, y - h2 - w * .14, w * 1.12, w * .2); c.fillStyle = 'rgba(60,0,10,.16)'; c.fillRect(x - w * .5, y - h2 + w * .06, w, w * .05); c.fillStyle = b; c.fillRect(x - w * .1, y - h2 - w * .14, w * .2, w * .2);
    c.save(); c.translate(x, y - h2 - w * .17); bowKnot(c, w / 88, b, b === GOLD ? '#a8701f' : DEEP); c.restore();
  }
  function santa(c, x, y, z) {
    c.save(); c.translate(x, y); c.scale(z, z);
    c.fillStyle = '#eed3c2'; c.beginPath(); c.moveTo(-46, 4); c.bezierCurveTo(-56, 46, -36, 84, -2, 104); c.bezierCurveTo(36, 84, 58, 46, 48, 4); c.fill();
    c.fillStyle = '#fffaf3'; c.beginPath(); c.moveTo(-42, 2); c.bezierCurveTo(-50, 44, -30, 78, 2, 100); c.bezierCurveTo(38, 80, 56, 44, 47, 2); c.fill();
    c.fillStyle = '#f6c8ad'; c.beginPath(); c.ellipse(1, 0, 35, 29, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(224,110,100,.38)'; [[-20, 9], [23, 9]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 8, 0, 7); c.fill(); });
    c.fillStyle = '#4a1420'; [[-13, -3], [15, -3]].forEach(([a, b]) => { c.beginPath(); c.ellipse(a, b, 3, 3.8, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(a + 1, b - 1.4, 1, 0, 7); c.fill(); c.fillStyle = '#4a1420'; });
    c.strokeStyle = '#fffaf3'; c.lineWidth = 5; c.lineCap = 'round'; [[-20, -12, -13, -16, -6, -12], [8, -12, 15, -16, 22, -12]].forEach(a => { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(...a.slice(2)); c.stroke(); });
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1, 14); c.bezierCurveTo(12, 6, 32, 14, 38, 27); c.bezierCurveTo(22, 32, 8, 28, 1, 20); c.bezierCurveTo(-6, 28, -20, 32, -36, 27); c.bezierCurveTo(-30, 14, -10, 6, 1, 14); c.fill(); c.strokeStyle = '#eed3c2'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#e8958a'; c.beginPath(); c.ellipse(1, 9, 8, 7, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(4, 6, 2, 0, 7); c.fill();
    c.fillStyle = RED; c.beginPath(); c.moveTo(-40, -20); c.bezierCurveTo(-36, -66, 0, -88, 34, -70); c.bezierCurveTo(54, -58, 60, -40, 62, -22); c.bezierCurveTo(52, -38, 46, -42, 38, -44); c.lineTo(41, -20); c.fill();
    c.fillStyle = DEEP; c.beginPath(); c.moveTo(-40, -20); c.bezierCurveTo(-36, -58, -14, -76, 4, -78); c.bezierCurveTo(-14, -58, -18, -40, -16, -20); c.fill();
    c.fillStyle = '#fffaf3'; c.beginPath(); c.roundRect(-46, -30, 94, 17, 9); c.fill(); c.fillStyle = 'rgba(214,170,150,.4)'; c.beginPath(); c.roundRect(-46, -20, 94, 7, 5); c.fill(); c.fillStyle = '#fffaf3'; c.beginPath(); c.arc(62, -16, 10, 0, 7); c.fill(); c.restore();
  }
  function house(c, x, y, z, wall) {
    c.save(); c.translate(x, y); c.scale(z, z); glow(c, 0, -26, 95, '255,190,90', .45);
    c.fillStyle = wall[0]; c.fillRect(-36, -46, 72, 48); c.fillStyle = wall[1]; c.fillRect(-36, -46, 22, 48); c.fillStyle = '#8c4b46'; c.fillRect(15, -92, 12, 30); c.fillStyle = '#fffaf2'; c.fillRect(12, -95, 18, 7);
    c.fillStyle = '#c98b84'; c.beginPath(); c.moveTo(-46, -42); c.lineTo(0, -88); c.lineTo(46, -42); c.fill(); c.fillStyle = '#fffaf2'; c.beginPath(); c.moveTo(-50, -40); c.quadraticCurveTo(-20, -70, 0, -94); c.quadraticCurveTo(20, -70, 50, -40); c.quadraticCurveTo(40, -36, 34, -46); c.quadraticCurveTo(26, -44, 22, -56); c.quadraticCurveTo(12, -56, 0, -74); c.quadraticCurveTo(-12, -56, -22, -56); c.quadraticCurveTo(-26, -44, -34, -46); c.quadraticCurveTo(-40, -36, -50, -40); c.fill();
    c.fillStyle = '#ffd77f'; c.beginPath(); c.roundRect(-27, -34, 16, 18, [8, 8, 0, 0]); c.roundRect(12, -34, 16, 18, [8, 8, 0, 0]); c.fill(); c.fillStyle = RED; c.beginPath(); c.roundRect(-7, -30, 14, 32, [7, 7, 0, 0]); c.fill(); c.strokeStyle = wall[1]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-19, -34); c.lineTo(-19, -16); c.moveTo(20, -34); c.lineTo(20, -16); c.stroke(); c.restore();
  }
  function noel(c) {
    const R = rng(25), h = H, big = W > 760;
    c.fillStyle = vgrad(c, 0, h, [[0, '#dc9c93'], [.2, '#efc0aa'], [.42, '#fbe0bd'], [.62, '#fff0da'], [1, '#f3d2c2']]); c.fillRect(0, 0, W, h);
    glow(c, W * .8, h * .16, Math.max(W, h) * .52, '255,244,214', .95); glow(c, W * .42, h * .6, W * .5, '255,226,160', .5);
    for (let i = 0; i < W * h / 9000; i++) { const x = R() * W, y = R() * h * .5; c.globalAlpha = .35 + R() * .6; twinkle(c, x, y, 1.6 + R() * R() * 7, R() > .5 ? '#fff8e6' : '#d1953f'); } c.globalAlpha = 1;
    const drift = (y, amp, a, b) => { c.fillStyle = vgrad(c, h * (y - .05), h * (y + .2), [[0, a], [1, b]]); c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * y); c.bezierCurveTo(W * .2, h * (y - amp), W * .34, h * (y + amp), W * .55, h * y); c.bezierCurveTo(W * .75, h * (y - amp), W * .88, h * (y + amp * .5), W, h * (y - amp * .4)); c.lineTo(W, h); c.fill(); };
    const wood = (y, sz, gap, cols) => { for (let x = -gap; x < W + gap; x += gap * (.6 + R() * .8)) { const ph = h * sz * (.55 + R() * .65); c.fillStyle = cols[Math.floor(R() * cols.length)]; pine(c, x, h * y + 14, ph, ph * .52, R); } };
    wood(.53, .2, 58, ['#efc6b5', '#f3d2bf', '#e9bcb0']); drift(.53, .03, '#fdeedb', '#f6d6c6');
    wood(.64, .25, 104, ['#d9dfd6', '#e4b4ab', '#d3dbd4']);
    [[.27, .60, .62, 0], [.73, .585, .56, 1], [.345, .612, .42, 0]].forEach(([x, y, z, f]) => deer(c, W * x, h * y + 12, z * h / 900, '#cf948d', false, f));
    drift(.64, .032, '#fff5e8', '#f3cdbf');
    const u = Math.max(.7, h / 900) * (big ? 1.05 : .7); [[.2, .755, 1, 0], [.29, .775, .8, 1], [.66, .76, .9, 1], [.8, .775, 1.12, 0]].forEach(([x, y, z, k]) => house(c, W * x, h * y, z * u, k ? ['#f0c9a4', '#d9a585'] : ['#eab6a5', '#cf8f84']));
    drift(.77, .026, '#fffaf1', '#f2cabd');
    [[.46, .84, .95, 0], [.545, .85, .78, 1]].forEach(([x, y, z, f]) => deer(c, W * x, h * y, z * h / 900, '#b8656a', false, f));
    c.fillStyle = '#c9d3ca'; [[.36, .3], [.62, .24]].forEach(([x, z]) => pine(c, W * x, h * .87, h * z, h * z * .54, R));
    drift(.89, .03, '#fffdf8', '#fbe3d6');
    const g = Math.max(.75, h / 900) * (big ? 1 : .62), Y = h * .985;
    c.save(); c.translate(W * .985 - 62 * g, Y - 66 * g); const im = santaImage(() => { if (theme === 'noel') paint(); }); if (im) c.drawImage(im, -78 * g, -92 * g, 158 * g, 158 * g); else { c.rotate(-.06); santa(c, 0, 0, g * 1.02); } c.restore();
    [[.012, 1.2, -.12], [.128, 1, .1]].forEach(([x, z, a]) => { c.save(); c.translate(W * x + 20 * g, Y - 78 * g * z); c.rotate(a); c.scale(z * g, z * g); HANG.cane(c); c.restore(); });
    gift(c, W * .045 + 26 * g, Y, 66 * g, 58 * g, [RED, '#86132a'], GOLD); gift(c, W * .045 + 86 * g, Y + 4, 50 * g, 42 * g, ['#f6e3c3', '#e3c39d'], RED); gift(c, W * .045 + 46 * g, Y - 66 * g, 40 * g, 32 * g, ['#e2a7a0', '#c98580'], '#fff6e4');
    c.fillStyle = '#fffdf8'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .965); c.bezierCurveTo(W * .1, h * .985, W * .16, h * .955, W * .3, h * .985); c.lineTo(W * .7, h * .99); c.bezierCurveTo(W * .84, h * .955, W * .93, h * .985, W, h * .962); c.lineTo(W, h); c.fill();
    [[.2, .985], [.5, .99], [.86, .975]].forEach(([x, y]) => { c.save(); c.translate(W * x, h * y); leafSprig(c, 1.05 * g); c.restore(); });
  }
  let hung = [], sleigh = null, nextSleigh = 3, dust = [], art = {};
  const stamp = (name, w, h2, ox, oy, fn) => art[name] ||= (() => { const s = document.createElement('canvas'); s.width = w * 2; s.height = h2 * 2; const c = s.getContext('2d'); c.scale(2, 2); c.translate(ox, oy); fn(c); return Object.assign(s, { w, h2, ox, oy }); })();
  const place = (c, s, z = 1) => c.drawImage(s, -s.ox * z, -s.oy * z, s.w * z, s.h2 * z);
  function hangUp() {
    const list = W > 1000 ? [[.012, 96, 'bauble', 2], [.052, 178, 'flake'], [.09, 70, 'bells'], [.13, 142, 'bauble', 0], [.475, 62, 'bow'], [.513, 146, 'bauble', 1], [.552, 84, 'bells'], [.592, 184, 'star'], [.63, 104, 'bauble', 2], [.668, 56, 'cane'], [.703, 168, 'flake'], [.915, 128, 'bauble', 0], [.948, 58, 'bow'], [.982, 176, 'bells']] : W > 700 ? [[.6, 40, 'bauble', 0], [.66, 96, 'flake'], [.95, 60, 'bells']] : [];
    hung = list.map(([x, l, k, v], i) => ({ x: x * W, l: l * Math.min(1.1, H / 860), s: stamp(k + (v ?? ''), 110, 120, 55, 8, c => HANG[k](c, v)), p: i * 1.7, w: .5 + (i % 4) * .11 }));
  }
  const SLEIGH = c => {
    c.scale(.36, .36); const col = '#8c1a30'; [[560, 118, 1], [430, 126, 1], [300, 134, 1]].forEach(([x, y, z]) => deer(c, x, y + 40, z, col, true)); c.strokeStyle = '#c98a2e'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 80); c.quadraticCurveTo(320, 130, 620, 98); c.stroke();
    const im = santaImage(); if (im) c.drawImage(im, 26, -48, 158, 158);
    c.fillStyle = '#b9762a'; c.beginPath(); c.moveTo(20, 74); c.bezierCurveTo(-10, 30, 40, 0, 66, 34); c.bezierCurveTo(78, 54, 40, 72, 30, 76); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(8, 60); c.bezierCurveTo(6, 100, 20, 132, 60, 132); c.lineTo(138, 132); c.bezierCurveTo(168, 130, 176, 100, 164, 80); c.bezierCurveTo(152, 104, 120, 98, 98, 92); c.bezierCurveTo(60, 88, 40, 86, 26, 58); c.fill();
    c.strokeStyle = '#c98a2e'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 152); c.lineTo(150, 152); c.bezierCurveTo(190, 150, 196, 118, 176, 116); c.moveTo(48, 132); c.lineTo(44, 152); c.moveTo(126, 132); c.lineTo(130, 152); c.stroke();
    if (im) return;
    c.fillStyle = '#a5172f'; c.beginPath(); c.moveTo(84, 98); c.bezierCurveTo(78, 60, 92, 44, 110, 44); c.bezierCurveTo(132, 46, 138, 74, 136, 100); c.fill(); c.fillStyle = '#f6c8ad'; c.beginPath(); c.arc(114, 34, 13, 0, 7); c.fill(); c.fillStyle = '#fffaf3'; c.beginPath(); c.ellipse(119, 47, 13, 14, 0, 0, 7); c.fill(); c.fillStyle = '#a5172f'; c.beginPath(); c.moveTo(100, 28); c.quadraticCurveTo(104, 4, 82, 8); c.quadraticCurveTo(112, -10, 128, 25); c.fill(); c.fillStyle = '#fffaf3'; c.beginPath(); c.arc(82, 10, 6, 0, 7); c.fill(); c.fillRect(99, 23, 30, 7);
  };
  function drawNoel(c, dt, t) {
    // Fairy lights strung along the top
    const n = Math.max(2, Math.round(W / 330)), seg = W / n, dip = W > 700 ? 34 : 20; c.strokeStyle = 'rgba(120,60,50,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 3); for (let i = 0; i < n; i++) c.quadraticCurveTo((i + .5) * seg, dip * 2, (i + 1) * seg, 3); c.stroke();
    const cols = ['255,190,80', '214,50,66', '255,236,190', '232,128,120']; let q = 0;
    for (let i = 0; i < n; i++) for (let k = 1; k < 9; k++, q++) { const f = k / 9, x = (i + f) * seg, y = 3 + 4 * f * (1 - f) * (dip - 1.500), col = cols[q % 4], a = .45 + .55 * Math.pow(.5 + .5 * Math.sin(t * 1.3 + q * 2.1), 2); c.globalAlpha = a; c.drawImage(sprite(col), x - 24, y - 16, 48, 48); c.globalAlpha = 1; c.fillStyle = `rgb(${col})`; c.beginPath(); c.ellipse(x, y + 7, 3.600, 5.600, 0, 0, 7); c.fill(); c.fillStyle = '#b97a26'; c.fillRect(x - 2.200, y - 1, 4.400, 4); }
    for (const o of hung) { const a = Math.sin(t * o.w + o.p) * .075; c.save(); c.translate(o.x, -4); c.rotate(a); c.strokeStyle = '#c4913f'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, o.l + 4); c.stroke(); c.translate(0, o.l); c.rotate(a * 1.4); place(c, o.s); c.restore(); }
    // The sleigh passes now and then, leaving gold dust
    if (dt && !sleigh && (nextSleigh -= dt) < 0) sleigh = { x: -260, y: H * (.09 + Math.random() * .1) };
    if (sleigh) { sleigh.x += dt * Math.max(90, W / 13); const y = sleigh.y + Math.sin(sleigh.x / 150) * 16; if (Math.random() < .9) dust.push({ x: sleigh.x + 4, y: y + 34 + Math.random() * 14, r: 5 + Math.random() * 9, l: 1, v: 6 + Math.random() * 16 }); c.save(); c.translate(sleigh.x, y); c.rotate(Math.cos(sleigh.x / 150) * .09); place(c, stamp(santaImage() ? 'sleigh2' : 'sleigh', 250, 90, 6, 22, SLEIGH)); c.restore(); if (sleigh.x > W + 60) { sleigh = null; nextSleigh = 22 + Math.random() * 18; } }
    dust = dust.filter(d => (d.l -= dt / 2.600) > 0); for (const d of dust) { d.y += d.v * dt; c.globalAlpha = d.l * (.6 + .4 * Math.sin(t * 9 + d.x)); const r = d.r * (.5 + d.l * .6); c.drawImage(sprite('226,160,50'), d.x - r, d.y - r, r * 2, r * 2); } c.globalAlpha = 1;
    // Gold and white snow
    const gold = stamp('gold', 64, 64, 32, 32, k => flake(k, 28, foil(k, -26, -26, 26, 26), 3)), soft = sprite('255,255,255');
    motes.forEach((m, i) => { m.y += dt * (13 + 20 * m.z) * (.6 + m.s * .5); m.x += dt * Math.sin(t * .6 + m.p) * 14; if (m.y > H + 24) { m.y = -24; m.x = Math.random() * W; }
      if (i % 5 < 2) { c.save(); c.translate(m.x, m.y); c.rotate(t * .35 * (i % 2 ? 1 : -1) * m.s + m.p); c.globalAlpha = .45 + .55 * Math.pow(Math.abs(Math.sin(t * m.s + m.a)), 2); place(c, gold, .22 + m.z * .3); c.restore(); } else { const r = 7 + 9 * m.z; c.globalAlpha = .9; c.drawImage(soft, m.x - r, m.y - r, r * 2, r * 2); } c.globalAlpha = 1; });
  }

  /* ---------- Bubble Dream ---------- */
  function bubble(c) {
    const h = H; c.fillStyle = vgrad(c, 0, h, [[0, '#5d0a4c'], [.4, '#b5156f'], [.75, '#ee4f9b'], [1, '#ffa3cb']]); c.fillRect(0, 0, W, h);
    glow(c, W * .8, h * .16, Math.max(W, h) * .5, '255,214,238', .5); glow(c, W * .1, h * .9, W * .45, '255,190,226', .4);
    [[.24, .13, '#8f1160', '#d93a92'], [.4, .16, '#c21c78', '#f56fb0'], [.58, .13, '#a5136a', '#ef59a2'], [.74, .15, '#e14391', '#ff9bcb'], [.9, .12, '#c92b7f', '#ff86bd']].forEach(([y, a, k, l], i) => {
      const p = o => { c.beginPath(); c.moveTo(0, h * (y + (i % 2 ? .05 : -.04)) + o); c.bezierCurveTo(W * .25, h * (y - a) + o, W * .4, h * (y + a) + o, W * .62, h * y + o); c.bezierCurveTo(W * .78, h * (y - a * .8) + o, W * .9, h * (y + a * .3) + o, W, h * (y - .05) + o); };
      p(0); c.lineTo(W, h); c.lineTo(0, h); const g = c.createLinearGradient(0, h * (y - a), W * .5, h * (y + .35)); g.addColorStop(0, l); g.addColorStop(.35, k); g.addColorStop(1, 'rgba(160,18,104,.25)'); c.globalAlpha = .62; c.fillStyle = g; c.fill(); c.globalAlpha = .8; c.strokeStyle = 'rgba(255,226,242,.7)'; c.lineWidth = 1.6; p(1); c.stroke(); c.globalAlpha = 1; });
    const R = rng(5); stars(c, R, 90, h, '#fff');
  }
  const ORB = c => { const g = c.createRadialGradient(0, 0, 40, 0, 0, 96); g.addColorStop(0, 'rgba(255,220,240,.05)'); g.addColorStop(.72, 'rgba(255,190,226,.16)'); g.addColorStop(.93, 'rgba(255,214,238,.6)'); g.addColorStop(1, 'rgba(255,240,250,.12)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 96, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.ellipse(40, -50, 12, 26, .85, 0, 7); c.fill(); c.beginPath(); c.arc(64, -22, 5, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,205,150,.65)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 80, 2, 3.1); c.stroke(); c.strokeStyle = 'rgba(196,170,255,.6)'; c.beginPath(); c.arc(0, 0, 84, 3.4, 4.2); c.stroke(); };
  function orbs(c, dt, t, big, v) {
    const s = stamp('orb', 200, 200, 100, 100, ORB);
    motes.forEach((m, i) => { const r = i < big ? 26 + m.z * 62 : 5 + m.z * 12; m.y -= dt * (v + 340 / r) * m.s; m.x += dt * Math.sin(t * .6 + m.p) * 12; if (m.y < -r * 2) { m.y = H + r * 2; m.x = Math.random() * W; } c.save(); c.translate(m.x, m.y); const q = Math.sin(t * 1.4 + m.p) * .035; c.scale(1 + q, 1 - q); c.globalAlpha = .9; place(c, s, r / 100); c.restore(); }); c.globalAlpha = 1;
  }

  /* ---------- Frozen Star Lake ---------- */
  function frost(c) {
    const h = H, R = rng(42), L = h * .7; c.fillStyle = vgrad(c, 0, L, [[0, '#0d1445'], [.45, '#33459b'], [.8, '#8ba6ea'], [1, '#e6d9f7']]); c.fillRect(0, 0, W, L); stars(c, R, Math.round(W * h / 4200), h * .5, '#fff'); glow(c, W * .8, h * .16, Math.max(W, h) * .5, '214,226,255', .42);
    const ridge = (base, amp, n, a, b, snow) => { const pts = []; for (let i = 0; i <= n; i++) pts.push([W * (i + (R() - .5) * .5) / n, h * (base - (i % 2 ? amp * (.6 + R() * .5) : amp * .16 * R()))]); pts[0][0] = -20; pts[n][0] = W + 20;
      c.fillStyle = a; c.beginPath(); c.moveTo(-20, L); pts.forEach(p => c.lineTo(...p)); c.lineTo(W + 20, L); c.fill();
      for (let i = 1; i < n; i += 2) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], d = h * amp; c.fillStyle = b; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.lineTo(x2, L); c.lineTo(x + d * .1, L); c.quadraticCurveTo(x - d * .1, y + d * .5, x, y); c.fill(); c.fillStyle = snow; c.beginPath(); c.moveTo(x, y); const f = .42, [x0, y0] = pts[i - 1]; c.lineTo(x + (x2 - x) * f, y + (y2 - y) * f); c.lineTo(x + (x2 - x) * f * .5, y + d * .26); c.lineTo(x + d * .02, y + d * .5); c.lineTo(x - (x - x0) * f * .5, y + d * .24); c.lineTo(x - (x - x0) * f, y + (y0 - y) * f); c.fill(); } };
    ridge(.66, .26, 8, '#6d83cf', '#94aae8', '#f4f7ff'); ridge(.69, .19, 11, '#4a5cb0', '#6f86d6', '#e4ecff');
    c.save(); c.translate(0, L * 2); c.scale(1, -1); c.globalAlpha = .55; c.drawImage(c.canvas, 0, (L - (h - L)) * dpr, W * dpr, (h - L) * dpr, 0, L - (h - L), W, h - L); c.restore();
    c.fillStyle = vgrad(c, L, h, [[0, 'rgba(210,216,255,.35)'], [.4, 'rgba(60,76,160,.55)'], [1, 'rgba(12,20,72,.92)']]); c.fillRect(0, L, W, h - L); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 46; i++) { const y = L + Math.pow(R(), 1.6) * (h - L); c.fillRect(R() * W, y, 20 + R() * 90, 1.200); }
    c.fillStyle = '#23307e'; for (let i = 0; i < 26; i++) { const x = i < 13 ? R() * W * .26 : W - R() * W * .26; pine(c, x, L + 6, h * (.07 + R() * .1), h * .055, R); }
    const shard = (x, y, w, l, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#7f9ff0'; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w * .8, -l * .72); c.lineTo(0, -l); c.lineTo(w * .8, -l * .72); c.lineTo(w, 0); c.fill(); c.fillStyle = '#dfeaff'; c.beginPath(); c.moveTo(w * .15, 0); c.lineTo(0, -l); c.lineTo(w * .8, -l * .72); c.lineTo(w, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(-w * .5, 0); c.lineTo(-w * .4, -l * .7); c.lineTo(0, -l); c.lineTo(-w * .1, 0); c.fill(); c.restore(); };
    const g = Math.max(.6, h / 900); [[0, 26, 170, .28], [44, 20, 120, .12], [84, 15, 78, -.1], [-20, 22, 110, .5], [122, 11, 50, .2]].forEach(([x, w, l, a]) => { shard(x * g, h + 8, w * g, l * g, a); shard(W - x * g, h + 8, w * g, l * g * 1.15, -a); });
  }
  function drawFrost(c, dt, t) {
    const band = (n, col) => stamp(n, 4, 200, 0, 0, k => { const g = k.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.7, `rgba(${col},.5)`); g.addColorStop(.92, `rgba(${col},.85)`); g.addColorStop(1, `rgba(${col},0)`); k.fillStyle = g; k.fillRect(0, 0, 4, 200); });
    [[band('au1', '214,140,240'), .27, 0], [band('au2', '130,190,255'), .34, 2.4]].forEach(([s, y, p]) => { for (let x = 0; x < W; x += 9) { const u = x / W * 7 + p, a = .5 + .5 * Math.sin(u * .9 + t * .22), hh = H * (.14 + .1 * Math.sin(u * 1.7 - t * .3)), yy = H * y + Math.sin(u + t * .25) * H * .06 + Math.sin(u * 2.7 - t * .4) * 9; c.globalAlpha = .1 + a * .34; c.drawImage(s, x, yy - hh, 10, hh); } }); c.globalAlpha = 1;
    const soft = sprite('255,255,255'); motes.forEach((m, i) => { m.y += dt * (10 + 22 * m.z); m.x += dt * Math.sin(t * .5 + m.p) * 14; if (m.y > H + 20) { m.y = -20; m.x = Math.random() * W; } const r = 5 + 9 * m.z; c.globalAlpha = .8; if (i % 7) c.drawImage(soft, m.x - r, m.y - r, r * 2, r * 2); else { c.save(); c.translate(m.x, m.y); c.rotate(t * .3 + m.p); place(c, stamp('ice', 64, 64, 32, 32, k => flake(k, 28, '#eaf2ff', 2.600)), .2 + m.z * .22); c.restore(); } }); c.globalAlpha = 1;
  }

  /* ---------- Dragon's Ember ---------- */
  function ember(c) {
    const h = H, R = rng(66); c.fillStyle = vgrad(c, 0, h, [[0, '#24081a'], [.3, '#661626'], [.52, '#c9472a'], [.66, '#f7a551'], [.8, '#8f2a26'], [1, '#26091a']]); c.fillRect(0, 0, W, h); stars(c, R, 160, h * .32, '#ffe3c0'); glow(c, W * .8, h * .16, Math.max(W, h) * .5, '255,196,130', .4);
    for (let i = 0; i < 9; i++) { const x = R() * W, y = h * (.2 + R() * .3), w = 120 + R() * 260; c.fillStyle = i % 2 ? 'rgba(255,170,100,.20)' : 'rgba(110,24,40,.42)'; c.beginPath(); for (let k = 0; k < 6; k++) c.ellipse(x + (k - 2.500) * w * .2, y + Math.sin(k * 2) * 7, w * .17, 9 + R() * 13, 0, 0, 7); c.fill(); }
    const crag = (base, amp, step, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = -step; x <= W + step; x += step) { const y = h * (base - amp * R()); c.lineTo(x, y); c.lineTo(x + step * .3, y + h * amp * .2); c.lineTo(x + step * .55, y - h * amp * .22 * R()); } c.lineTo(W, h); c.fill(); };
    crag(.62, .1, 90, '#b04a38'); const vx = W * .27, vy = h * .42; glow(c, vx, vy, h * .34, '255,190,90', .8); c.fillStyle = '#6d1f2c'; c.beginPath(); c.moveTo(vx - h * .5, h * .8); c.bezierCurveTo(vx - h * .2, h * .66, vx - h * .1, h * .5, vx - h * .055, vy); c.quadraticCurveTo(vx, vy + 14, vx + h * .055, vy); c.bezierCurveTo(vx + h * .1, h * .5, vx + h * .22, h * .66, vx + h * .5, h * .8); c.fill();
    c.lineCap = 'round'; [['#ff7a35', 10], ['#ffe0a0', 3.500]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; [[0, .02, -.03, .05], [.02, .08, .03, .12], [-.03, -.06, -.09, -.12]].forEach(l => { c.beginPath(); c.moveTo(vx + l[0] * h, vy + 7); c.bezierCurveTo(vx + l[1] * h, h * .52, vx + l[2] * h, h * .6, vx + l[3] * h, h * .72); c.stroke(); }); });
    crag(.74, .1, 74, '#561827'); const u = Math.max(20, h / 26), cx = W * .74; c.fillStyle = '#3a0f20'; c.beginPath(); c.moveTo(cx - u * 9, h); c.bezierCurveTo(cx - u * 7, h * .82, cx - u * 5.500, h * .72, cx - u * 4, h * .69); c.lineTo(cx + u * 4.200, h * .69); c.bezierCurveTo(cx + u * 6, h * .74, cx + u * 7, h * .84, cx + u * 9, h); c.fill();
    [[-3.200, .8, 3.600], [3.300, .8, 4], [-1.700, 1, 5.200], [1.800, 1, 5.600], [0, 1.300, 7]].forEach(([d, w, t]) => tower(c, cx + d * u, h * .7, w * u, t * u, '#5a1a2c', '#3a0f20', '#7d2433')); c.fillStyle = '#4a1526'; c.fillRect(cx - 3.900 * u, h * .7 - 1.500 * u, 7.800 * u, 1.900 * u);
    crag(.9, .08, 66, '#2e0b1b'); crag(.98, .06, 48, '#1c0612'); for (let i = 0; i < 12; i++) glow(c, R() * W, h * (.92 + R() * .08), 40 + R() * 60, '255,120,50', .3);
  }
  function dragon(c, f) {
    const w = Math.sin(f), T = y => y * (.35 + .65 * w), body = '#3a0c1e', skin = '#8f2a2c', edge = '#ffb35c';
    const wing = (ox, k, fill) => { c.beginPath(); c.moveTo(ox + 14, -4); c.quadraticCurveTo(ox + 4, T(-46) * k, ox - 18, T(-84) * k); c.quadraticCurveTo(ox - 26, T(-54) * k, ox - 44, T(-58) * k); c.quadraticCurveTo(ox - 38, T(-32) * k, ox - 54, T(-26) * k); c.quadraticCurveTo(ox - 32, T(-14) * k, ox - 22, 0); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = edge; c.lineWidth = 1.4; c.stroke(); c.beginPath(); for (const [x, y] of [[-18, -84], [-44, -58], [-54, -26]]) { c.moveTo(ox + 10, -4); c.lineTo(ox + x, T(y) * k); } c.lineWidth = 1; c.stroke(); };
    c.lineJoin = 'round'; wing(12, .86, '#6b1c28');
    c.beginPath(); c.moveTo(44, -10); c.quadraticCurveTo(24, -12, 0, -9); c.quadraticCurveTo(-34, -8, -60, 6); c.quadraticCurveTo(-78, 14, -92, 2); c.lineTo(-104, -6); c.lineTo(-98, 8); c.lineTo(-108, 16); c.lineTo(-90, 12); c.quadraticCurveTo(-72, 24, -50, 14); c.quadraticCurveTo(-20, 12, 6, 11); c.quadraticCurveTo(30, 10, 46, -2); c.closePath(); c.fillStyle = body; c.fill(); c.strokeStyle = edge; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.moveTo(38, -8); c.quadraticCurveTo(48, -26, 60, -28); c.lineTo(52, -38); c.lineTo(66, -31); c.lineTo(86, -22); c.lineTo(84, -17); c.lineTo(68, -17); c.quadraticCurveTo(58, -14, 46, 2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(14, 9); c.lineTo(6, 21); c.lineTo(14, 19); c.lineTo(22, 8); c.moveTo(-22, 11); c.lineTo(-32, 21); c.lineTo(-24, 20); c.lineTo(-14, 11); c.fill();
    c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(68, -25, 2, 0, 7); c.fill(); wing(0, 1, skin);
  }
  let flyer = null, nextFly = 2;
  function drawEmber(c, dt, t) {
    if (dt && !flyer && (nextFly -= dt) < 0) flyer = { x: W + 160, y: H * (.12 + Math.random() * .16), z: .7 + Math.random() * .6 };
    if (flyer) { flyer.x -= dt * W / 15; const y = flyer.y + Math.sin(t * .7) * 26; c.save(); c.translate(flyer.x, y + Math.sin(t * 5) * -5); c.scale(-flyer.z, flyer.z); dragon(c, t * 5); c.restore(); if (Math.random() < .5) dust.push({ x: flyer.x - 66 * flyer.z, y: y - 12, r: 6 + Math.random() * 10, l: 1, v: 14 + Math.random() * 20 }); if (flyer.x < -180) { flyer = null; nextFly = 14 + Math.random() * 12; } }
    dust = dust.filter(d => (d.l -= dt / 1.500) > 0); for (const d of dust) { d.y += d.v * dt; c.globalAlpha = d.l; c.drawImage(sprite('255,150,60'), d.x - d.r, d.y - d.r, d.r * 2, d.r * 2); }
    for (const m of motes) { m.y -= dt * (22 + 44 * m.z) * m.s; m.x += dt * (Math.sin(t * 1.3 + m.p) * 22 + 6); if (m.y < -20) { m.y = H + 20; m.x = Math.random() * W; } c.globalAlpha = (.35 + .65 * Math.abs(Math.sin(t * 2.200 * m.s + m.a))) * clamp1(m.y / (H * .4)); const r = 4 + 11 * m.z; c.drawImage(sprite(m.col), m.x - r, m.y - r, r * 2, r * 2); } c.globalAlpha = 1;
  }
  const clamp1 = v => Math.max(0, Math.min(1, v));

  /* ---------- Mermaid Lagoon ---------- */
  function coral(c, x, y, l, a, w, col, R, n = 0) {
    const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + (R() - .5) * l * .5, (y + y2) / 2, x2, y2); c.stroke(); if (n > 4) return; const k = n < 2 ? 3 : 2; for (let i = 0; i < k; i++) coral(c, x2, y2, l * (.62 + R() * .22), a + (i - (k - 1) / 2) * .62 + (R() - .5) * .3, w * .7, col, R, n + 1);
  }
  // The painted reef. Until it has loaded, the drawn one below stands in.
  let reefPic = null;
  function lagoon(c) {
    if (!reefPic) { reefPic = new Image(); reefPic.onload = () => { if (theme === 'lagoon' && bg) paint(); }; reefPic.src = 'art/bg-lagoon.webp'; }
    if (reefPic.complete && reefPic.naturalWidth) { const k = Math.max(W / reefPic.width, H / reefPic.height); c.drawImage(reefPic, (W - reefPic.width * k) / 2, H - reefPic.height * k, reefPic.width * k, reefPic.height * k); return; }
    const h = H, R = rng(33); c.fillStyle = vgrad(c, 0, h, [[0, '#8fb4f7'], [.16, '#5a78dd'], [.5, '#3538a3'], [1, '#17134f']]); c.fillRect(0, 0, W, h); glow(c, W * .8, h * .1, Math.max(W, h) * .6, '226,236,255', .6);
    for (let i = 0; i < 9; i++) { const x = W * (.1 + i * .115) + R() * 50, w = 24 + R() * 80; const g = c.createLinearGradient(0, 0, 0, h * .85); g.addColorStop(0, 'rgba(230,240,255,.30)'); g.addColorStop(1, 'rgba(230,240,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w * .5, 0); c.lineTo(x - h * .25 + w * 1.700, h * .85); c.lineTo(x - h * .25, h * .85); c.fill(); }
    c.fillStyle = '#3d43b4'; const ax = W * .5, ay = h * .92; [-3, -1.800, 1.800, 3].forEach((d, i) => { const w = h * .035, t = h * [.36, .5, .46, .3][i]; c.fillRect(ax + d * h * .13 - w / 2, ay - t, w, t); c.fillRect(ax + d * h * .13 - w, ay - t - w * .5, w * 2, w * .6); }); c.lineWidth = h * .03; c.strokeStyle = '#3d43b4'; c.beginPath(); c.arc(ax, ay - h * .47, h * .234, Math.PI, 0); c.stroke();
    const reef = (y, col, amp) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * y); c.bezierCurveTo(W * .2, h * (y - amp), W * .35, h * (y + amp), W * .55, h * y); c.bezierCurveTo(W * .75, h * (y - amp), W * .9, h * (y + amp * .5), W, h * (y - amp)); c.lineTo(W, h); c.fill(); };
    for (let i = 0; i < 9; i++) coral(c, W * i / 8 + R() * 40, h * .86, h * .055, -Math.PI / 2, 11, ['#6a55c4', '#8a5fc9', '#5a5fd0'][i % 3], R); reef(.84, '#4a3aa8', .03);
    [[.03, .1, '#ff9aa8'], [.115, .072, '#ffc3a4'], [.2, .055, '#e58fd4'], [.8, .06, '#ffb7a6'], [.89, .085, '#e58fd4'], [.97, .11, '#ff8fa6'], [.42, .04, '#ffb7c8'], [.62, .042, '#c79bff']].forEach(([x, l, k]) => { coral(c, W * x, h * .97, h * l, -Math.PI / 2, h * l * .2, k, R); }); reef(.95, '#cdb0e8', .016); reef(.975, '#e9cfe6', .012);
    const sx = W * .3, sy = h * .965, z = h / 900; c.fillStyle = '#ffd9cf'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(sx + i * 13 * z, sy - 26 * z + Math.abs(i) * 5 * z, 11 * z, 31 * z, i * .27, 0, 7); c.fill(); c.strokeStyle = '#e59ea6'; c.lineWidth = 1.500; c.stroke(); } glow(c, sx, sy, 40 * z, '255,255,255', .8); c.fillStyle = '#fff'; c.beginPath(); c.arc(sx, sy - 4 * z, 11 * z, 0, 7); c.fill();
  }
  function drawLagoon(c, dt, t) {
    [[.2, .62, .5, '190,180,255'], [.985, .8, .62, '255,190,205'], [.55, .12, .42, '200,205,255']].forEach(([x, y, z, k], i) => {
      const p = t * 1.500 + i * 1.900, q = Math.sin(p), X = W * x + Math.sin(t * .23 + i) * 26, Y = H * y + Math.sin(t * .31 + i * 2) * 40 - q * 6; c.save(); c.translate(X, Y); c.scale(z, z); c.drawImage(sprite(k), -110, -110, 220, 220); c.strokeStyle = `rgba(${k},.75)`; c.lineCap = 'round';
      for (let j = -3; j <= 3; j++) { c.lineWidth = j % 2 ? 1.600 : 3.200; c.beginPath(); c.moveTo(j * 9, 6); c.bezierCurveTo(j * 10 + Math.sin(p + j) * 10, 34, j * 9 - Math.sin(p + j + 1) * 14, 62, j * 11 + Math.sin(p + j * 2) * 16, 90 + (j % 2) * 16 - q * 9); c.stroke(); }
      const w = 38 - q * 5, hh = 40 + q * 5; c.fillStyle = `rgba(${k},.72)`; c.beginPath(); c.moveTo(-w, 6); c.bezierCurveTo(-w, -hh * 1.200, w, -hh * 1.200, w, 6); for (let j = 3; j >= -3; j--) c.quadraticCurveTo((j - .1) * w / 3.500 + 4, 14, (j - .5) * w / 3.500, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(w * .35, -hh * .45, 6, 12, -.6, 0, 7); c.fill(); c.restore(); });
    const fx0 = ((t * 34) % (W + 400)) - 200; c.fillStyle = 'rgba(206,216,255,.75)'; for (let i = 0; i < 13; i++) { const x = fx0 - (i % 5) * 34 - Math.floor(i / 5) * 18, y = H * .27 + Math.floor(i / 5) * 24 + Math.sin(t * 1.400 + i) * 8, s2 = 1 + (i % 3) * .2; c.beginPath(); c.moveTo(x + 11 * s2, y); c.quadraticCurveTo(x, y - 7 * s2, x - 9 * s2, y); c.lineTo(x - 16 * s2, y - 5 * s2 + Math.sin(t * 9 + i) * 2); c.lineTo(x - 15 * s2, y + 5 * s2); c.lineTo(x - 9 * s2, y); c.quadraticCurveTo(x, y + 7 * s2, x + 11 * s2, y); c.fill(); }
    orbs(c, dt, t, 0, 16);
  }

  /* ---------- Sakura Lantern Night ---------- */
  function sakura(c) {
    const h = H, R = rng(77); c.fillStyle = vgrad(c, 0, h, [[0, '#28184f'], [.32, '#5d3a8c'], [.58, '#c375ae'], [.72, '#ffc1bd'], [1, '#5b3679']]); c.fillRect(0, 0, W, h); stars(c, R, Math.round(W * h / 6000), h * .46, '#fff3f8'); glow(c, W * .8, h * .16, Math.max(W, h) * .5, '255,222,234', .45);
    const hill = (y, amp, col, s2) => { const q = rng(s2); c.fillStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * y); let x = 0; while (x < W) { const w = W * (.12 + q() * .16), p = h * (y - amp * (.4 + q() * .6)); c.quadraticCurveTo(x + w / 2, p - h * amp * .5, x + w, h * (y - amp * .1 * q())); x += w; } c.lineTo(W, h); c.fill(); };
    hill(.68, .12, '#b678b4', 3); hill(.74, .1, '#8f5aa3', 8); const px = W * .56, py = h * .8, u = h / 30; c.fillStyle = '#4c2b70'; for (let i = 0; i < 5; i++) { const w = u * (4.600 - i * .62), y = py - i * u * 2.300; c.fillStyle = '#5b3480'; c.fillRect(px - w * .56, y - u * 1.500, w * 1.120, u * 1.600); c.fillStyle = '#ffd99a'; for (let k = -1; k <= 1; k++) c.fillRect(px + k * w * .32 - u * .2, y - u * 1.100, u * .4, u * .75); c.fillStyle = '#42245f'; c.beginPath(); c.moveTo(px - w * 1.150, y - u * 1.250); c.quadraticCurveTo(px - w * .7, y - u * 1.500, px - w * .4, y - u * 2.350); c.lineTo(px + w * .4, y - u * 2.350); c.quadraticCurveTo(px + w * .7, y - u * 1.500, px + w * 1.150, y - u * 1.250); c.quadraticCurveTo(px, y - u * 1.550, px - w * 1.150, y - u * 1.250); c.fill(); } c.fillRect(px - u * .12, py - u * 14, u * .24, u * 2.600);
    hill(.84, .05, '#5e3682', 12); hill(.93, .04, '#3a2059', 20);
    const tips = [], limb = (x, y, l, a, w, n) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.strokeStyle = '#2a1340'; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + (R() - .5) * l * .4, (y + y2) / 2 + (R() - .5) * l * .3, x2, y2); c.stroke(); if (n < 3) tips.push([x2, y2, 9 + R() * 12], [(x + x2) / 2 + (R() - .5) * 20, (y + y2) / 2 + (R() - .5) * 20, 8 + R() * 9]); if (!n) return; limb(x2, y2, l * (.7 + R() * .18), a - .3 - R() * .3, w * .66, n - 1); limb(x2, y2, l * (.6 + R() * .2), a + .3 + R() * .34, w * .6, n - 1); };
    if (W > 700) { limb(-10, h * 1.020, h * .32, -1.360, h * .06, 6); limb(W + 10, h * 1.020, h * .29, -1.800, h * .055, 6); } limb(W * .37, -14, h * .085, 1.100, h * .013, 4); 
    const petal = ['#ffd3e2', '#ffb3cf', '#ff98bf', '#fff0f5']; tips.forEach(([x, y, r]) => { for (let k = 0; k < 3; k++) { const fx2 = x + (R() - .5) * 26, fy = y + (R() - .5) * 24, q = r * (.5 + R() * .4), a0 = R() * 6; c.fillStyle = petal[Math.floor(R() * 4)]; for (let i = 0; i < 5; i++) { const a = a0 + i * 1.257; c.beginPath(); c.ellipse(fx2 + Math.cos(a) * q * .5, fy + Math.sin(a) * q * .5, q * .5, q * .36, a, 0, 7); c.fill(); } c.fillStyle = '#e8608f'; c.beginPath(); c.arc(fx2, fy, q * .16, 0, 7); c.fill(); } });
  }
  function drawSakura(c, dt, t) {
    const L = stamp('lantern', 90, 110, 45, 50, k => { glow(k, 0, 0, 45, '255,190,120', .9); const g = k.createLinearGradient(0, -20, 0, 24); g.addColorStop(0, '#ff9f7a'); g.addColorStop(1, '#fff0b8'); k.fillStyle = g; k.beginPath(); k.moveTo(-12, -20); k.bezierCurveTo(-21, -8, -18, 14, -11, 22); k.lineTo(11, 22); k.bezierCurveTo(18, 14, 21, -8, 12, -20); k.fill(); k.strokeStyle = 'rgba(190,70,70,.45)'; k.lineWidth = 1.200; [-10, 0, 11].forEach(y => { k.beginPath(); k.moveTo(-17, y); k.quadraticCurveTo(0, y + 5, 17, y); k.stroke(); }); k.fillStyle = '#7d2f55'; k.fillRect(-9, -24, 18, 5); k.fillRect(-9, 21, 18, 4); });
    motes.forEach((m, i) => { if (i < 13) { m.y -= dt * (8 + 13 * m.z); m.x += dt * Math.sin(t * .3 + m.p) * 9; if (m.y < -60) { m.y = H + 60; m.x = Math.random() * W; } c.save(); c.translate(m.x, m.y); c.rotate(Math.sin(t * .8 + m.p) * .08); c.globalAlpha = .82 + .18 * Math.sin(t * 3 + m.p); place(c, L, .35 + m.z * .62); c.restore(); } else petalMote(c, m, dt, t); }); c.globalAlpha = 1;
  }
  function petalMote(c, m, dt, t) {
    m.y += dt * 22 * m.s; m.x += dt * (Math.sin(t * .7 + m.p) * 18 + 5); if (m.y > H + 20) { m.y = -20; m.x = Math.random() * W; }
    c.save(); c.translate(m.x, m.y); c.rotate(t * m.s + m.p); c.scale(1, .45 + .5 * Math.abs(Math.sin(t * m.s + m.a))); c.fillStyle = `rgba(${m.col},.88)`; c.beginPath(); c.moveTo(0, -9 * m.z); c.bezierCurveTo(9 * m.z, -7 * m.z, 7 * m.z, 6 * m.z, 0, 9 * m.z); c.bezierCurveTo(-7 * m.z, 6 * m.z, -9 * m.z, -7 * m.z, 0, -9 * m.z); c.fill(); c.restore();
  }

  /* ---------- Moving lights ---------- */
  const FAR = { cloud: ['#f3f8ff', '#dfebfb', '255,255,255'], academy: ['#f5e7cf', '#ead3ae', '255,206,120'], hollow: ['#5c4183', '#8a68a8', '255,170,80'], treat: ['#33261d', '#231913', '255,150,60'], wish: ['#fff0f2', '#fde2e8', '255,255,255'], hour: ['#0e0809', '#070405', '255,60,50'], sunny: ['#fffaec', '#fdefcf', '255,214,110'], book: ['#12352b', '#0a211b', '255,190,100'], garden: ['#1b1335', '#120c22', '190,140,255'], coast: ['#e4f3f2', '#c6e2e2', '255,255,255'], alpine: ['#0a1842', '#050b24', '120,165,240'], paper: ['#fcf6ea', '#f8efdf', '120,150,210'], ink: ['#ffffff', '#ffffff', '0,0,0'], dear: ['#fff1e2', '#fbe4d2', '226,90,110'] };
  // The same skies in their evening look.
  const FARE = { cloud: ['#16223f', '#0c1428', '150,190,255'], academy: ['#161c34', '#0c1020', '255,190,96'], hollow: ['#22123a', '#120920', '255,150,60'], treat: ['#15100d', '#0b0807', '255,140,50'], wish: ['#2f1420', '#1d0b14', '255,170,150'], hour: ['#070405', '#020101', '255,50,40'], sunny: ['#2f1d0d', '#1d1207', '255,200,100'], book: ['#0a1f19', '#04100c', '255,180,90'], garden: ['#100a20', '#090513', '170,120,240'], coast: ['#13263f', '#081424', '255,226,160'], alpine: ['#050a20', '#02040f', '255,180,90'], ink: ['#0d0d0d', '#0d0d0d', '255,255,255'], dear: ['#33101b', '#1c070e', '240,120,130'] }, lit = {};
  let look = {};
  const far = () => look.far || (look.eve && FARE[theme]) || FAR[theme], soft = () => theme === 'coast' && !look.eve;
  function world(c) { const [a, b, g] = far(); c.fillStyle = vgrad(c, 0, H, [[0, a], [1, b]]); c.fillRect(0, 0, W, H); if (theme === 'own' && look.pic) return ownWorld(c); if (theme !== 'ink' && theme !== 'paper') { glow(c, W * .9, H * .85, W * .32, g, soft() ? .5 : .1); glow(c, W * .35, H * .2, W * .4, g, soft() ? .4 : .06); } }
  let floats = []; const isOwn = () => theme === 'own', themeNow = () => theme;
  // Your own photo behind the pages, under a veil of the page colour so words stay readable.
  function ownWorld(c) {
    c.imageSmoothingQuality = 'high'; if (look.bk === 'clear') cover9(c, look.pic, 0, 0, W, H, look.x, look.y); else { let from = look.pic, x = look.x, y = look.y; for (const n of [220, 64, 200]) { const q = document.createElement('canvas'); q.width = n; q.height = Math.max(1, Math.round(n * H / W)); const g = q.getContext('2d'); g.imageSmoothingQuality = 'high'; cover9(g, from, 0, 0, q.width, q.height, x, y); from = q; } c.drawImage(from, 0, 0, W, H); }
    c.globalAlpha = look.veil[1]; c.fillStyle = look.veil[0]; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  }
  // Little lanterns drift up behind the cards, with rain, snow or fireflies to match the picture.
  function drawWorld(c, dt, t) {
    const own = isOwn(), theme = own ? look.as : themeNow(), tint = look.tint;
    c.lineCap = 'round'; for (const m of motes) {
      if (look.px) { m.y -= dt * 14 * m.s; m.x += dt * Math.sin(t * .5 + m.p) * 8; if (m.y < -12) { m.y = H + 12; m.x = Math.random() * W; } const q = 3 * Math.round(1 + m.z * 1.6); c.globalAlpha = .12 + .5 * (Math.sin(t * m.s * 1.6 + m.p) > 0 ? 1 : .3); c.fillStyle = `rgb(${look.px})`; c.fillRect(Math.round(m.x / 3) * 3, Math.round(m.y / 3) * 3, q, q); c.globalAlpha = 1; }
      else if (theme === 'dear' || theme === 'hollow' || theme === 'treat' || theme === 'wish') petalMote(c, m, dt, t);
      else if (theme === 'cloud') { m.y += dt * 150 * m.s; if (m.y > H + 20) { m.y = -20; m.x = Math.random() * W; } c.strokeStyle = look.eve ? 'rgba(170,205,255,.22)' : 'rgba(90,140,205,.20)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x, m.y - 12 * m.z); c.stroke(); }
      else if (theme === 'book') { m.y += dt * 620 * m.s; m.x -= dt * 26; if (m.y > H + 30) { m.y = -30; m.x = Math.random() * (W + 60); } c.strokeStyle = `rgba(${tint || '200,225,215'},${(.10 + m.z * .12).toFixed(2)})`; c.lineWidth = 1; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + 1, m.y - 20 * m.z); c.stroke(); }
      else if (theme === 'alpine') { m.y += dt * 30 * m.s; m.x += dt * Math.sin(t * .6 + m.p) * 14; if (m.y > H + 10) { m.y = -10; m.x = Math.random() * W; } c.fillStyle = `rgba(${tint || '255,255,255'},${(.25 + m.z * .45).toFixed(2)})`; c.beginPath(); c.arc(m.x, m.y, 1 + m.z * 2, 0, 7); c.fill(); }
      else if (theme === 'hour' || theme === 'sunny' || theme === 'garden' || theme === 'coast' || theme === 'academy' || (look.eve && theme !== 'ink')) { m.a += dt * Math.sin(t * .4 + m.p); m.x += Math.cos(m.a) * 9 * m.s * dt; m.y += Math.sin(m.a) * 9 * m.s * dt - 3 * dt; if (m.y < -20) m.y = H + 20; if (m.x < -30) m.x = W + 30; if (m.x > W + 30) m.x = -30; c.globalAlpha = .1 + .7 * Math.pow(.5 + .5 * Math.sin(t * m.s * 1.4 + m.p), 2); const r = 22 * m.z; c.drawImage(sprite(m.col), m.x - r, m.y - r, r * 2, r * 2); c.globalAlpha = 1; }
    }
    if (look.px) return; const n = theme === 'ink' ? 'mono' : own ? lanOf(S.theme) : lanOf(theme), im = lit[n] ||= Object.assign(new Image(), { src: `art/lantern-${n}.webp` }); if (!im.complete || !im.naturalWidth) return;
    if (!floats.length) floats = Array.from({ length: W < 700 ? 3 : 7 }, (_, i) => ({ x: Math.random(), y: Math.random() * 1.2, z: .35 + Math.random() * .5, p: i * 2.1 }));
    for (const f of floats) { f.y -= dt * (.012 + f.z * .012); if (f.y < -.15) { f.y = 1.12; f.x = Math.random(); } const s = 74 * f.z, x = f.x * W + Math.sin(t * .35 + f.p) * 26, y = f.y * H; c.globalAlpha = theme === 'ink' || theme === 'paper' ? .5 : .85; if (theme !== 'ink') { const r = s * 1.3; c.drawImage(sprite('255,190,110'), x - r, y - r + s * .3, r * 2, r * 2); } c.drawImage(im, x - s / 2, y - s / 2, s, s); }
    c.globalAlpha = 1;
  }
  const LOOK = {
    cloud: { n: 46, cols: ['120,170,230', '120,170,230'], burst: ['120,175,240', '255,236,190', '190,215,250'] }, academy: { n: 26, cols: ['214,160,70', '236,196,120'], burst: ['226,176,86', '255,226,160', '120,140,200'] }, hollow: { n: 20, cols: ['224,104,30', '236,160,50'], burst: ['240,130,40', '255,206,110', '190,130,230'] }, wish: { n: 18, cols: ['246,176,192', '255,214,224'], burst: ['226,96,124', '255,206,150', '255,200,214'] }, treat: { n: 18, cols: ['224,104,30', '196,72,20'], burst: ['240,120,30', '255,214,130', '255,240,214'] },
    hour: { n: 34, cols: ['255,70,50', '200,20,30'], burst: ['255,60,60', '255,150,90', '236,220,204'] }, sunny: { n: 30, cols: ['255,200,70', '255,224,130'], burst: ['255,200,70', '255,236,170', '240,170,60'] },
    book: { n: 70, cols: ['200,225,215', '200,225,215'], burst: ['255,206,130', '246,224,180', '150,200,170'] }, garden: { n: 26, cols: ['255,214,130', '206,170,255'], burst: ['255,206,130', '206,150,255', '255,240,214'] },
    coast: { n: 20, cols: ['255,255,255', '255,240,200'], burst: ['255,220,150', '120,200,200', '255,255,255'] }, alpine: { n: 90, cols: ['255,255,255', '255,255,255'], burst: ['255,206,120', '255,255,255', '170,205,255'] },
    paper: { n: 0, cols: ['60,98,173', '60,98,173'], burst: ['60,98,173', '130,160,220', '240,190,110'] }, ink: { n: 0, cols: ['0,0,0', '0,0,0'], burst: ['0,0,0', '90,90,90', '160,160,160'] },
    dear: { n: 16, cols: ['168,20,48', '236,160,168'], burst: ['168,20,48', '240,170,176', '236,180,100'] },
    noel: { n: 70, cols: ['226,160,50', '255,255,255'], burst: ['226,160,50', '206,40,60', '255,214,120'] },
    forest: { n: 46, cols: ['255,226,138', '176,255,206'], burst: ['255,226,138', '176,255,206', '255,190,220'] },
    bubble: { n: 34, cols: ['255,220,240', '255,190,226'], burst: ['255,255,255', '255,190,226', '255,214,160'] },
    frost: { n: 70, cols: ['255,255,255', '200,220,255'], burst: ['255,255,255', '170,200,255', '236,170,250'] },
    ember: { n: 64, cols: ['255,140,60', '255,206,120'], burst: ['255,140,60', '255,214,130', '255,90,60'] },
    lagoon: { n: 34, cols: ['220,232,255', '255,200,214'], burst: ['255,190,180', '200,214,255', '255,255,255'] },
    sakura: { n: 46, cols: ['255,190,214', '255,226,236'], burst: ['255,160,196', '255,214,150', '255,255,255'] },
    rose: { n: 30, cols: ['236,120,152', '255,214,220'], burst: ['216,70,118', '240,180,80', '255,170,190'] }
  };
  const sprite = col => sprites[col] ||= (() => { const s = document.createElement('canvas'); s.width = s.height = 64; const c = s.getContext('2d'); glow(c, 32, 32, 32, col, 1); c.fillStyle = `rgba(${col},1)`; c.beginPath(); c.arc(32, 32, 3.4, 0, 7); c.fill(); return s; })();
  function seed() {
    const L = LOOK[theme], more = look.eve && theme !== 'noel' && L.n ? Math.round(L.n * 1.5) : L.n; motes = [];
    for (let i = 0; i < more; i++) motes.push({ x: Math.random() * W, y: H * (.15 + Math.random() * .85), z: .35 + Math.random() * .8, p: Math.random() * 7, s: .4 + Math.random() * .9, a: Math.random() * 7, col: L.cols[i % 2] });
  }
  function drawAmbient(c, dt, t) {
    c.clearRect(0, 0, W, H);
    const own = { noel: drawNoel, bubble: (a, b, d) => orbs(a, b, d, 13, 6), frost: drawFrost, ember: drawEmber, lagoon: drawLagoon, sakura: drawSakura, book: drawWorld, garden: drawWorld, coast: drawWorld, alpine: drawWorld, paper: drawWorld, ink: drawWorld, dear: drawWorld, cloud: drawWorld, academy: drawWorld, hollow: drawWorld, quest: drawWorld, treat: drawWorld, wish: drawWorld, hour: drawWorld, sunny: drawWorld, own: drawWorld }[theme]; if (own) return own(c, dt, t);
    for (const m of motes) {
      if (theme === 'rose') {
        m.y += dt * 22 * m.s; m.x += dt * Math.sin(t * .7 + m.p) * 18; if (m.y > H + 20) { m.y = -20; m.x = Math.random() * W; }
        c.save(); c.translate(m.x, m.y); c.rotate(t * m.s + m.p); c.scale(1, .45 + .5 * Math.abs(Math.sin(t * m.s + m.a)));
        c.fillStyle = `rgba(${m.col},.85)`; c.beginPath(); c.moveTo(0, -9 * m.z); c.bezierCurveTo(9 * m.z, -7 * m.z, 7 * m.z, 6 * m.z, 0, 9 * m.z); c.bezierCurveTo(-7 * m.z, 6 * m.z, -9 * m.z, -7 * m.z, 0, -9 * m.z); c.fill(); c.restore();
      } else {
        m.a += dt * (Math.sin(t * .4 + m.p) * .9); const sp = theme === 'forest' ? 13 : 5;
        m.x += Math.cos(m.a) * sp * m.s * dt; m.y += Math.sin(m.a) * sp * m.s * dt;
        if (m.x < -30) m.x = W + 30; if (m.x > W + 30) m.x = -30; if (m.y < H * .08) m.y = H + 20; if (m.y > H + 30) m.y = H * .1;
        c.globalAlpha = .15 + .85 * Math.pow(.5 + .5 * Math.sin(t * m.s * 1.5 + m.p), 2);
        const r = 26 * m.z; c.drawImage(sprite(m.col), m.x - r, m.y - r, r * 2, r * 2); c.globalAlpha = 1;
      }
    }
  }
  function drawSparks(c, dt) {
    c.clearRect(0, 0, W, H);
    sparks = sparks.filter(s => (s.life -= dt / s.ttl) > 0);
    for (const s of sparks) {
      s.vx *= .97; s.vy = s.vy * .97 - 14 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      c.globalAlpha = Math.min(1, s.life * 1.6); const r = s.r * (.5 + s.life * .5); c.drawImage(sprite(s.col), s.x - r, s.y - r, r * 2, r * 2);
    }
    c.globalAlpha = 1;
  }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (now - last < 30) return;                      // about 30 frames a second is plenty
    const dt = Math.min(.08, (now - last) / 1000); last = now;
    if (motion) lean();
    if (motion) drawAmbient(amb.getContext('2d'), dt, now / 1000);
    if (sparks.length || dirty) { drawSparks(fx.getContext('2d'), dt); dirty = sparks.length > 0; }
  }
  let still = false;   // rests while something covers the whole page
  const rest = v => { still = v; start(); };
  function start() { const want = motion && !document.hidden && !still; if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } if (!want) running = false; }
  const PAINT = { noel, bubble, sakura, lagoon, frost, ember, rose: garden, forest, cloud: world, academy: world, hollow: world, quest: world, treat: world, wish: world, hour: world, sunny: world, book: world, garden: world, coast: world, alpine: world, paper: world, ink: world, dear: world, own: world };
  // Depth: the picture leans a little toward the pointer.
  let px = 0, py = 0, sx = 0, sy = 0, lastTrail = [0, 0];
  function lean() { sx += (px - sx) * .06; sy += (py - sy) * .06; bg.style.transform = `scale(1.035) translate(${(-sx * 11).toFixed(2)}px,${(-sy * 7).toFixed(2)}px)`; amb.style.transform = `scale(1.035) translate(${(-sx * 22).toFixed(2)}px,${(-sy * 14).toFixed(2)}px)`; }
  function thumb(name, out) {
    // A true miniature of a world, for the theme picker.
    const keep = [W, H, theme, motes, hung, dpr], c = out.getContext('2d'); W = 960; H = 600; theme = name; dpr = out.width / 960; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    PAINT[name](c); if (name === 'noel') hangUp(); seed(); const layer = document.createElement('canvas'); layer.width = out.width; layer.height = out.height; const l = layer.getContext('2d'); l.setTransform(dpr, 0, 0, dpr, 0, 0); const k = [sleigh, flyer, dust]; sleigh = flyer = null; dust = []; drawAmbient(l, 0, 3); [sleigh, flyer, dust] = k; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0);
    [W, H, theme, motes, hung, dpr] = keep;
  }
  function paint() {
    W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    [bg, amb, fx].forEach(c => { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
    PAINT[theme](bg.getContext('2d')); sleigh = flyer = null; dust = [];
    if (theme === 'noel') hangUp();
    seed(); drawAmbient(amb.getContext('2d'), 0, 3);
  }
  return {
    init(a, b, c) { bg = a; amb = b; fx = c; let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (Math.abs(innerWidth - W) > 1 || Math.abs(innerHeight - H) > 120) paint(); }, 160); }); document.addEventListener('visibilitychange', start);
      addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; if (!motion || e.pointerType === 'touch' || Math.hypot(e.clientX - lastTrail[0], e.clientY - lastTrail[1]) < 46) return; lastTrail = [e.clientX, e.clientY]; const L = LOOK[theme].burst; sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 26, vy: 16 + Math.random() * 18, r: 5 + Math.random() * 6, ttl: .9, life: 1, col: L[Math.floor(Math.random() * 3)] }); }, { passive: true }); },
    thumb, rest,
    set(t, m, k = {}) { const re = t !== theme || !W || k.key !== look.key; look = k; if (t === 'own') LOOK.own = k.look; if (k.px) LOOK[t] = { n: 34, cols: [k.px, k.px], burst: [k.px, '255,255,255', k.px] }; theme = LOOK[t] ? t : 'paper'; if (re) floats = []; motion = m; if (!m && bg) bg.style.transform = amb.style.transform = ''; if (re) paint(); start(); },
    burst(x, y, n = 12) {
      if (!motion) return; const L = LOOK[theme].burst;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 130; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: 7 + Math.random() * 12, ttl: .7 + Math.random() * .8, life: 1, col: L[i % L.length] }); }
      if (sparks.length > 400) sparks.splice(0, sparks.length - 400);
    }
  };
})();
