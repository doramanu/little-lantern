'use strict';
/* Your year as a story: when a month ends, its best day, pictures, moods and finished things become one page.
   Nothing is copied. Each page is put together from what is already saved, and only your own changes to it are kept, in S.tale.
   Loaded before app.js; it only defines things. */
EXTRAS.tale9 = 'Your story of the year'; SECTS.Year = 'tale9 ' + SECTS.Year;

const TPARTS = { best: 'The best day', pics: 'Pictures', moods: 'How it felt', ends: 'What you finished', good: 'Good things', kept: 'What you kept up', own: 'In your own words' };
const TPAPER = { '': ['Cream', '#fffaf0', '#3a2430', '#7a5f68', '#b3223c'], sky: ['Sky', '#eef5fc', '#1f2c45', '#586a86', '#2f62a8'], rose: ['Rose', '#fdeff1', '#45202c', '#855e6a', '#b13a5d'], sage: ['Sage', '#eff5ea', '#24341f', '#5d6e56', '#3f7040'], lilac: ['Lilac', '#f4effb', '#30224a', '#6d5f86', '#7446ae'], night: ['Night', '#1d2140', '#f6f1ff', '#bfc0e0', '#ffd08a'] };
const isMo9 = m => typeof m === 'string' && /^(19|20|21)\d\d-(0[1-9]|1[0-2])$/.test(m);
function taleSaved(o) {
  const out = {}, txt = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', isDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
  for (const [m, q] of Object.entries(o.tale && typeof o.tale === 'object' && !Array.isArray(o.tale) ? o.tale : {})) {
    if (!isMo9(m) || !q || typeof q !== 'object') continue; const x = {};
    if (txt(q.t, 80)) x.t = txt(q.t, 80); if (txt(q.w, 4000)) x.w = txt(q.w, 4000); if (isDay(q.d) && q.d.startsWith(m)) x.d = q.d; if (Object.hasOwn(TPAPER, String(q.c)) && q.c) x.c = q.c; if (q.seen === true) x.seen = true;
    const off = Array.isArray(q.off) ? Object.keys(TPARTS).filter(k => q.off.includes(k)) : [], no = Array.isArray(q.no) ? [...new Set(q.no.filter(v => typeof v === 'string').map(v => v.slice(0, 40)))].slice(0, 300) : [];
    if (off.length) x.off = off; if (no.length) x.no = no; if (Object.keys(x).length) out[m] = x;
  }
  return { tale: out };
}
// Goals did not remember when they were reached. From now on the day is written down the moment one is ticked off.
const goalDay = x => x.done ? { dn: typeof x.dn === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.dn) ? x.dn : '' } : {};
function stampGoals() { for (const g of S.goals) { if (g.done && g.dn === undefined) g.dn = today(); else if (!g.done && g.dn !== undefined) delete g.dn; } }
const taleSet = (m, fn) => { const q = { ...S.tale[m] }; fn(q); for (const k of Object.keys(q)) if (q[k] === '' || q[k] === undefined || Array.isArray(q[k]) && !q[k].length) delete q[k]; if (Object.keys(q).length) S.tale[m] = q; else delete S.tale[m]; };
const moName = (m, y) => fmt(m + '-01', y ? { month: 'long', year: 'numeric' } : { month: 'long' }), moHop = (m, n) => { const d = date(m + '-01'); return key(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7); };
const daysOf9 = m => Array.from({ length: new Date(+m.slice(0, 4), +m.slice(5), 0).getDate() }, (_, i) => add(m + '-01', i));

/* ---------- gathering a month ---------- */
// Locked pages give nothing here, not even a mood.
const heldDay = k => { const d = S.days[k]; return d && !d.lk && !d.ag && !S.bk[k.slice(0, 4)]?.hide?.some(x => x.startsWith('d:' + k)) ? d : null; };
const sayOf9 = d => [d.joy, d.line, d.entry].map(x => (x || '').trim()).find(Boolean) || '';
const cut9 = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t;
function gather9(m) {
  const now = today(), q = S.tale[m] || {}, ds = daysOf9(m).filter(k => k <= now), D = dated(), map = {}; S.tasks.forEach(t => { if (t.date?.startsWith(m)) (map[t.date] ||= []).push(t); });
  const open = ds.filter(heldDay), rec = open.filter(k => { const d = S.days[k]; return Object.keys(d).some(f => f !== 'habits') || Object.keys(d.habits).length; });
  const val = k => { const d = S.days[k], v = score(k, map[k] || []) || 0; return (d.mood || 3) * 2 + v * 3 + (sayOf9(d) ? 2.5 : 0) + (d.pics?.length ? 2 : 0) + (d.joy ? 1 : 0); };
  const fine = rec.filter(k => !(S.days[k].mood < 3) && (sayOf9(S.days[k]) || S.days[k].pics?.length || S.days[k].mood >= 4)), best = q.d && heldDay(q.d) ? q.d : fine.sort((a, b) => val(b) - val(a) || (a < b ? -1 : 1))[0] || '';
  const all = open.flatMap(k => (S.days[k].pics || []).map(p => ({ ...p, k }))), pics = all.filter(p => !(q.no || []).includes(p.id));
  const ends = []; const put = (what, t, k = '') => ends.push({ what, t, k });
  S.goals.forEach(g => g.done && g.dn?.startsWith(m) && put('Goal reached', g.name, g.dn)); (S.months[m]?.aims || []).forEach(a => a.done && put('Aim for the month', a.text));
  for (const k of open) for (const x of S.days[k].did || []) { const w = { seen: 'Watched to the end', built: 'Built', skill: 'Learned', bingo: 'Bingo square', move: 'Now feels smooth' }[x.k]; if (w) put(w, x.name, k); }
  S.books.forEach(b => b.done?.startsWith(m) && put('Finished reading', b.title, b.done)); S.trips.forEach(t => t.from?.startsWith(m) && t.from <= now && put('Went to', t.place, t.from));
  const good = []; for (const k of open) { const d = S.days[k]; if (d.mood < 3) continue; for (const t of [d.joy, ...goodOf(d), ...((S.book.out || []).includes('jars') ? [] : d.jar || []).filter(n => !n.lk && !n.ag).map(n => n.t)]) { const w = (t || '').trim(); if (w && !good.some(g => g.t.toLowerCase() === w.toLowerCase())) good.push({ t: cut9(w, 130), k }); } }
  const step = Math.max(1, good.length / 5), some = good.length > 5 ? Array.from({ length: 5 }, (_, i) => good[Math.floor(i * step)]) : good;
  const nights = open.filter(k => S.days[k].sleep), sum = f => open.reduce((a, k) => a + (S.days[k][f] || 0), 0), kept = S.habits.map(x => [ds.filter(k => peek(k).habits[x.id]).length, x.name]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
  const stars = ds.filter(k => score(k, map[k] || []) >= GOOD).length, tasks = ds.reduce((a, k) => a + (map[k] || []).filter(t => t.done && !t.cal).length, 0);
  const facts = [stars && [stars, stars === 1 ? 'good day' : 'good days'], tasks && [tasks, tasks === 1 ? 'task done' : 'tasks done'], nights.length && [hours(Math.round(sum('sleep') / nights.length * 2) / 2), 'sleep a night'], sum('read') && [sum('read'), 'pages read'], sum('focus') >= 30 && [hours(Math.round(sum('focus')) / 60), 'of focus'], sum('move') && [hours(Math.round(sum('move') / 6) / 10), 'of moving']].filter(Boolean);
  const wrote = open.filter(k => sayOf9(S.days[k])).length, moods = ds.map(k => [k, heldDay(k)?.mood || 0]), felt = moods.filter(x => x[1]);
  return { m, q, ds, rec, best, all, pics, ends, good: some, kept, facts, wrote, moods, felt, full: ds.length === daysOf9(m).length && m < now.slice(0, 7), any: rec.length > 0 };
}
const hasTale = m => gather9(m).rec.length >= 3;
// The opening lines, in words instead of numbers alone.
function opening9(g) {
  const name = moName(g.m), l = [], top = {}; g.felt.forEach(x => top[x[1]] = (top[x[1]] || 0) + 1); const most = +(Object.entries(top).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] || 0);
  l.push(g.wrote ? `You left words on ${plural(g.wrote, 'day')} of ${name}.` : `${name} went by quietly on paper, and it still counts.`);
  if (most && g.felt.length > 2) l.push({ 1: 'Many days felt heavy, and you carried them all the same.', 2: 'It ran a little low, and you kept going anyway.', 3: 'Most days were steady.', 4: 'Most days felt bright.', 5: 'It was a radiant one.' }[most]);
  if (g.kept[0]?.[0] > 2) l.push(`“${g.kept[0][1]}” came along on ${plural(g.kept[0][0], 'day')}.`); const n = g.ends.length; if (n) l.push(n === 1 ? `And one thing was finished: ${g.ends[0].t}.` : `And ${n} things reached their end.`);
  return l.join(' ');
}

/* ---------- the page itself ---------- */
const TALECSS = `
.tl9{--tp:#fffaf0;--ti:#3a2430;--ts:#7a5f68;--ta:#b3223c;position:relative;box-sizing:border-box;max-width:760px;margin:0 auto;padding:0 0 34px;background:var(--tp);color:var(--ti);border-radius:18px;overflow:hidden;font:400 17px/1.55 'Palatino Linotype',Constantia,Georgia,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;box-shadow:0 10px 34px rgba(30,15,30,.22)}
.tl9 *{box-sizing:border-box}.tl9 :is(h2,h3,p,figure,ul){margin:0;padding:0;font-weight:400}.tl9 ul{list-style:none}
.tl9 .top{position:relative;height:230px;overflow:hidden;background:var(--ta)}.tl9 .top img{width:100%;height:100%;object-fit:cover;display:block}.tl9 .top::after{content:'';position:absolute;inset:auto 0 0;height:60%;background:linear-gradient(transparent,var(--tp))}
.tl9 .name{position:relative;z-index:1;margin:-58px 40px 0;text-align:center}.tl9 .name h2{font:400 60px/1 Gabriola,'Snell Roundhand','Palatino Linotype',serif;color:var(--ti);overflow-wrap:anywhere;text-shadow:0 0 14px var(--tp),0 0 6px var(--tp),0 0 3px var(--tp)}.tl9 .name small{display:block;font-size:15px;color:var(--ts);margin-top:2px}
.tl9 .in{padding:18px 44px 0;display:grid;gap:26px}.tl9 .say{font-size:20px;line-height:1.5;text-align:center;max-width:34em;justify-self:center}
.tl9 h3{font:400 30px/1.1 Gabriola,'Snell Roundhand','Palatino Linotype',serif;color:var(--ta);margin-bottom:8px;break-after:avoid}.tl9 section{break-inside:avoid;min-width:0}
.tl9 .best{display:grid;grid-template-columns:auto minmax(0,1fr);gap:22px;align-items:center;padding:18px 22px;background:color-mix(in srgb,var(--ta) 8%,var(--tp));border-radius:14px}.tl9 .best.no{grid-template-columns:minmax(0,1fr)}.tl9 .best b{display:block;font-size:16px}.tl9 .best p{margin-top:6px;white-space:pre-line;overflow-wrap:anywhere}
.tl9 .pol{background:#fff;padding:8px 8px 10px;box-shadow:0 4px 13px rgba(40,20,30,.24);rotate:var(--r,-2deg);width:100%;margin:0;color:#4b3a3f;font-size:13.5px;line-height:1.25;text-align:center;break-inside:avoid;position:relative}.tl9 .pol img{display:block;width:100%;aspect-ratio:1;object-fit:cover;margin-bottom:7px;background:#eee4da}.tl9 .best .pol{width:170px}.tl9 .pol::before{content:'';position:absolute;top:-9px;left:50%;width:62px;height:18px;margin-left:-31px;background:color-mix(in srgb,var(--ta) 38%,#fff);opacity:.8;rotate:-3deg}
.tl9 .pols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 20px;padding:10px 6px 4px}.tl9 .pols.p1{grid-template-columns:minmax(0,260px);justify-content:center}.tl9 .pols.p2,.tl9 .pols.p4{grid-template-columns:repeat(2,minmax(0,230px));justify-content:center}
.tl9 .days{display:flex;flex-wrap:wrap;gap:6px}.tl9 .days span{width:32px;display:grid;justify-items:center;font-size:11px;line-height:1.2;color:var(--ts)}.tl9 .days i{width:26px;height:26px;border-radius:50%;border:1.5px dashed color-mix(in srgb,var(--ts) 45%,transparent)}.tl9 .days svg{width:28px;height:28px;display:block}
.tl9 .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 32px}.tl9 li{padding:6px 0;border-bottom:1px solid color-mix(in srgb,var(--ts) 28%,transparent);overflow-wrap:anywhere}.tl9 li:last-child{border:0}.tl9 li small{display:block;color:var(--ts);font-size:13.5px}
.tl9 .facts9{display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:center;text-align:center}.tl9 .facts9 b{display:block;font:400 34px/1 Gabriola,'Snell Roundhand','Palatino Linotype',serif;color:var(--ta)}.tl9 .facts9 span{font-size:14.5px;color:var(--ts)}
.tl9 .own{white-space:pre-wrap;overflow-wrap:anywhere;font:500 19px/1.6 'Segoe Print','Ink Free','Bradley Hand',cursive}.tl9 .none{color:var(--ts);text-align:center}
@media(max-width:620px){.tl9 .top{height:150px}.tl9 .name{margin:-40px 16px 0}.tl9 .name h2{font-size:44px}.tl9 .in{padding:14px 18px 0;gap:22px}.tl9 .say{font-size:18px}.tl9 .two{grid-template-columns:minmax(0,1fr)}.tl9 .best{grid-template-columns:minmax(0,1fr);justify-items:center;padding:20px 16px}.tl9 .best>div{width:100%}.tl9 .pols:not(.p1){grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}}`;
// Each month's painting, and which part of it to look at.
const TALEART = { academy: 78, alpine: 92, book: 88, cloud: 76, coast: 80, dear: 88, dear2: 86, garden: 72, hollow: 78, hour: 88, ink: 74, lagoon: 60, noel: 94, quest: 92, sunny: 66, treat: 62, wish: 78 };
const talePic = (m, o) => { const t = monthLook9(m); return h('img', { src: `art/${t}.webp`, alt: '', draggable: 'false', style: `object-position:${TALEART[t]}% 50%`, ...o }); };
// Each month wears the theme chosen for it, or a painted one close to it.
function monthLook9(m) { const i = +m.slice(5) - 1, t = S.mt.map[i], look = v => TALEART[v] ? v : { sakura: 'dear2', paper: 'cloud', mono: 'ink' }[v]; return look(t) || look(MONTHWORLDS[i]) || 'cloud'; }
const pol9 = (p, i) => h('figure', { class: 'pol', style: `--r:${[-2.2, 1.6, -1, 2.4, -1.7, 1.1][i % 6]}deg` }, picImg(p), (p.note || '').trim() || fmt(p.k, { month: 'long', day: 'numeric' }));
function talePage(m, g = gather9(m)) {
  const q = g.q, on = k => !(q.off || []).includes(k), P = TPAPER[q.c || ''], d = g.best ? peek(g.best) : null, own = (q.w || '').trim(), first = on('best') && d ? g.pics.find(p => p.k === g.best) : null, rest = g.pics.filter(p => p !== first), n = Math.min(6, rest.length), stepN = Math.max(1, rest.length / 6), show = rest.length > 6 ? Array.from({ length: 6 }, (_, i) => rest[Math.floor(i * stepN)]) : rest, day9 = k => fmt(k, { month: 'long', day: 'numeric' });
  const sec = (k, t, ...kids) => on(k) && kids.flat().some(Boolean) && h('section', { 'data-part': k }, h('h3', {}, t), kids), words = d ? [(d.entry || '').trim() || sayOf9(d), (d.joy || '').trim()].filter((x, i, a) => x && a.indexOf(x) === i).join('\n') : '';
  return h('article', { class: 'tl9', 'data-m': m, style: `--tp:${P[1]};--ti:${P[2]};--ts:${P[3]};--ta:${P[4]}` }, h('div', { class: 'top' }, talePic(m)), h('div', { class: 'name' }, h('h2', {}, q.t || moName(m)), h('small', {}, q.t ? moName(m, true) : m.slice(0, 4))),
    h('div', { class: 'in' }, h('p', { class: 'say' }, g.any ? opening9(g) : m > today().slice(0, 7) ? `${moName(m)} is still unwritten.` : `Nothing was written in ${moName(m)}.`),
      on('best') && d && h('section', { class: 'best' + (first ? '' : ' no'), 'data-part': 'best' }, first && pol9(first, 0), h('div', {}, h('h3', {}, 'The best day'), h('b', {}, fmt(g.best, { weekday: 'long', month: 'long', day: 'numeric' }) + (d.mood ? `, ${MOODS[d.mood - 1].toLowerCase()}` : '')), words && h('p', {}, cut9(words, 420)))),
      n > 0 && sec('pics', 'Moments', h('div', { class: 'pols p' + n }, show.map(pol9))),
      g.felt.length > 0 && sec('moods', 'How it felt', h('div', { class: 'days' }, g.moods.map(([k, v]) => h('span', { title: v ? `${day9(k)}: ${MOODS[v - 1]}` : day9(k) }, v ? face9(v - 1) : h('i'), +k.slice(8))))),
      h('div', { class: 'two' }, g.ends.length > 0 && sec('ends', 'What you finished', h('ul', {}, g.ends.slice(0, 9).map(x => h('li', {}, x.t, h('small', {}, x.k ? `${x.what}, ${day9(x.k)}` : x.what))), g.ends.length > 9 && h('li', {}, `And ${g.ends.length - 9} more.`))),
        g.good.length > 0 && sec('good', 'Good things', h('ul', {}, g.good.map(x => h('li', {}, x.t, h('small', {}, day9(x.k))))))),
      (g.kept.length > 0 || g.facts.length > 0) && sec('kept', 'What you kept up', h('div', { class: 'facts9' }, g.facts.map(([a, b]) => h('span', {}, h('b', {}, a), b)), g.kept.slice(0, 3).map(([a, b]) => h('span', {}, h('b', {}, a === 1 ? '1 day' : a + ' days'), b)))),
      own && sec('own', 'In your own words', h('p', { class: 'own' }, own))));
}
function tidyTwo(root) { root.querySelectorAll('.two').forEach(t => { if (!t.children.length) t.remove(); else if (t.children.length === 1) t.style.gridTemplateColumns = 'minmax(0,1fr)'; }); return root; }

/* ---------- reading and changing it ---------- */
function taleDialog(m0) {
  let m = m0, edit = false; const seen = () => { if (m < today().slice(0, 7) && !S.tale[m]?.seen) { taleSet(m, q => q.seen = true); save(); } };
  dialog(`Your ${m.slice(0, 4)} story`, (close, draw) => {
    seen(); const g = gather9(m), q = g.q, now = today().slice(0, 7), put = fn => { commit(() => taleSet(m, fn)); draw(); }, hop = n => { m = moHop(m, n); draw(); $('.taledlg .dbody')?.scrollTo?.(0, 0); $('.taledlg')?.scrollTo(0, 0); }, off = q.off || [], can = g.rec.filter(k => sayOf9(S.days[k]) || S.days[k].pics?.length || S.days[k].mood);
    return [h('style', {}, TALECSS), h('div', { class: 'row between tlbar' }, h('div', { class: 'row' }, iconBtn('left', 'Earlier month', () => hop(-1), { id: 'tl-l' }), h('b', { 'aria-live': 'polite' }, moName(m, true)), iconBtn('right', 'Later month', () => hop(1), { id: 'tl-r', disabled: m >= now })),
      h('div', { class: 'row' }, h('button', { type: 'button', class: 'mini', id: 'tl-edit', 'aria-pressed': String(edit), onclick: () => { edit = !edit; draw(); } }, icon('edit'), edit ? 'Close changes' : 'Change this page'), h('button', { type: 'button', class: 'mini', id: 'tl-print', onclick: () => printTale([m]) }, 'Print or save as PDF'))),
      m === now && g.any && h('p', { class: 'hint tlnow' }, `${moName(m)} is still being written. This page grows until the month ends.`),
      edit && h('div', { class: 'tledit' }, h('div', { class: 'grid2' }, field('Its title', h('input', { id: 'tl-t', maxlength: 80, value: q.t || '', placeholder: moName(m), onchange: e => { const v = e.target.value.trim(); put(x => x.t = v); } })),
        can.length > 0 && field('The best day', h('select', { id: 'tl-d', onchange: e => { const v = e.target.value; put(x => x.d = v); } }, h('option', { value: '', selected: !q.d }, 'Let the planner choose'), can.map(k => h('option', { value: k, selected: q.d === k }, cut9(`${fmt(k, { month: 'short', day: 'numeric' })}${sayOf9(S.days[k]) ? ': ' + sayOf9(S.days[k]) : ''}`, 60)))))),
        field('In your own words', h('textarea', { id: 'tl-w', rows: 4, maxlength: 4000, value: q.w || '', placeholder: 'What do you want to remember about this month?', onchange: e => { const v = e.target.value; put(x => x.w = v.trim() ? v : ''); } })),
        h('div', { class: 'field' }, h('span', {}, 'What it shows'), h('div', { class: 'chips' }, Object.entries(TPARTS).map(([k, n]) => h('button', { type: 'button', id: 'tl-p-' + k, 'aria-pressed': String(!off.includes(k)), onclick: () => put(x => x.off = off.includes(k) ? off.filter(y => y !== k) : [...off, k]) }, n)))),
        h('div', { class: 'field' }, h('span', {}, 'Paper'), choice('tl-c', Object.entries(TPAPER).map(([k, v]) => [k, v[0]]), q.c || '', v => put(x => x.c = v), 'Paper')),
        g.all.length > 0 && h('div', { class: 'field' }, h('span', {}, 'Pictures, tap one to leave it out'), h('div', { class: 'tlpics' }, g.all.map(p => { const out = (q.no || []).includes(p.id); return h('button', { type: 'button', id: 'tl-i-' + p.id, class: out ? 'out' : '', 'aria-pressed': String(!out), 'aria-label': p.note || `Picture from ${fmt(p.k, { month: 'long', day: 'numeric' })}`, onclick: () => put(x => x.no = out ? x.no.filter(y => y !== p.id) : [...(x.no || []), p.id]) }, picImg(p)); }))),
        h('div', { class: 'row end' }, Object.keys(q).some(k => k !== 'seen') && h('button', { type: 'button', class: 'quiet', id: 'tl-reset', onclick: () => confirmDialog('Put this page back?', `Your title, words and choices for ${moName(m)} go. Your days and pictures stay as they are.`, 'Put it back', () => put(x => { for (const k of Object.keys(x)) if (k !== 'seen') delete x[k]; })) }, 'Reset this page'))),
      tidyTwo(talePage(m, g))];
  }, 'wide taledlg', () => render());
}
async function printTale(ms) {
  $('#printer')?.remove(); const f = h('iframe', { id: 'printer', title: 'Your story, ready to print', 'aria-hidden': 'true', tabindex: -1, style: 'position:fixed;left:-9999px;top:0;width:900px;height:1200px;border:0' }); document.body.append(f); const d = f.contentDocument;
  d.open(); d.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><base href="${document.baseURI.replace(/[?#].*$/, '')}"><title>My story</title><style>@page{size:A4;margin:9mm}body{margin:0;background:#fff}${TALECSS}.tl9{box-shadow:none;break-after:page;max-width:none;min-height:275mm}.tl9:last-child{break-after:auto}</style></head><body></body></html>`); d.close();
  for (const m of ms) { const g = gather9(m); await Promise.all(g.pics.map(p => getPic(p.id).catch(() => null))); d.body.append(d.adoptNode(tidyTwo(talePage(m, g)))); } d.title = ms.length > 1 ? `My ${ms[0].slice(0, 4)} story` : `My ${moName(ms[0], true)}`;
  await Promise.all([...d.images].map(i => i.decode?.().catch(() => { }))); await new Promise(r => setTimeout(r, 200)); f.contentWindow.addEventListener('afterprint', () => setTimeout(() => f.remove(), 500)); f.contentWindow.focus(); f.contentWindow.print();
}

/* ---------- on the Year page, and a word when a month is ready ---------- */
function taleCard(y = ui.year) {
  const now = today().slice(0, 7), ms = Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`), got = new Set(Object.keys(S.days).concat(S.tasks.filter(t => t.done && t.date).map(t => t.date)).map(k => k.slice(0, 7))), ready = ms.filter(m => m < now && got.has(m) && hasTale(m));
  return card(`Your ${y} story`, { class: 'talec', side: ready.length > 1 && h('button', { type: 'button', class: 'mini', id: 'tl-all', onclick: () => printTale(ready) }, 'Print them all') }, h('p', { class: 'hint' }, ready.length ? `${plural(ready.length, 'month')} written so far.` : 'When a month ends, its best day, pictures, moods and finished goals become a page here.'),
    h('div', { class: 'talegrid' }, ms.map(m => { const st = m > now ? 'later' : m === now ? 'now' : ready.includes(m) ? 'ready' : 'empty', q = S.tale[m] || {}; return h('button', { type: 'button', id: 'tale-' + m, class: 'tm9 tm-' + st, disabled: st === 'later' || st === 'empty', 'aria-label': `${moName(m)}, ${{ later: 'still to come', now: 'being written', ready: 'ready to read', empty: 'nothing written' }[st]}`, onclick: () => taleDialog(m) }, talePic(m, { loading: 'lazy' }), h('span', {}, h('b', {}, q.t || moName(m)), h('small', {}, { later: 'Still to come', now: 'Being written', ready: q.seen ? 'Read it again' : 'Ready to read', empty: 'Nothing written' }[st])));
    })));
}
// The newest finished month nobody has opened yet, for its first ten days.
function freshTale() { const k = today(), m = moHop(k.slice(0, 7), -1); return +k.slice(8) <= 10 && shown('tale9') && !S.tale[m]?.seen && hasTale(m) ? m : ''; }
function freshTaleCard() { const m = freshTale(); return m ? h('section', { class: 'card talenew' }, talePic(m), h('div', {}, h('h2', {}, `Your ${moName(m)} page is ready`), h('p', { class: 'hint' }, 'The best day, your pictures and everything you finished, on one page.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'main', id: 'tale-open', onclick: () => taleDialog(m) }, 'Read it'), h('button', { type: 'button', class: 'quiet', id: 'tale-later', onclick: () => { commit(() => taleSet(m, q => q.seen = true)); toast('It is kept on the Year page.', ['Open it', () => taleDialog(m)]); } }, 'Not now')))) : null; }
