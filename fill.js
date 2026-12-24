'use strict';
/* As you type, the rest of something you have written before appears in pale letters. Tab, or a tap on the small key, fills it in.
   With nothing suggested, Tab moves to the next box as always. Everything comes from this planner; private boxes like the PIN and letters are never used. */

Object.assign(EXTRAS, { fill: 'Suggestions as you type' });
const FILLS = {
  task: 'Call mum;Call the doctor;Book the dentist;Pay the rent;Pay the bills;Buy groceries;Do the laundry;Clean the kitchen;Clean my room;Water the plants;Wash the dishes;Take out the trash;Reply to emails;Meal prep;Go for a walk;Go to the gym;Change the bed sheets;Back up my phone;Plan the week;Tidy my desk;Study for an hour;Pick up the parcel;Order a gift;Renew my passport'.split(';'),
  shop: 'Milk;Bread;Eggs;Butter;Cheese;Yogurt;Paneer;Rice;Pasta;Flour;Sugar;Salt;Pepper;Olive oil;Cooking oil;Oats;Cereal;Honey;Jam;Peanut butter;Tea;Coffee;Chicken;Fish;Tofu;Lentils;Chickpeas;Beans;Potatoes;Onions;Garlic;Ginger;Tomatoes;Carrots;Spinach;Cucumber;Broccoli;Cauliflower;Mushrooms;Coriander;Lemons;Bananas;Apples;Oranges;Grapes;Strawberries;Mangoes;Avocado;Chocolate;Biscuits;Ice cream;Noodles;Soy sauce;Shampoo;Conditioner;Soap;Toothpaste;Toilet paper;Tissues;Washing powder;Dish soap;Bin bags'.split(';'),
  self: 'Face mask;Long bath;Read in bed;Early night;Journal;Nails;Hair oil;Tea in silence;Favourite playlist;Walk in the sun;Call a friend;Breathe slowly;Dance to one song'.split(';'),
  supp: 'Vitamin D;Vitamin C;Vitamin B12;Multivitamin;Magnesium;Iron;Calcium;Zinc;Omega 3;Biotin;Collagen;Folic acid;Probiotic;Creatine;Protein'.split(';'),
  quit: 'Scrolling in bed;Smoking;Biting my nails;Skipping breakfast;Late-night snacks;Impulse shopping;Fizzy drinks;Junk food;Procrastinating;Snoozing the alarm;Too much coffee'.split(';'),
  goal: 'Health;Work I love;Travel;Money;Love;Learning;Home;Friends;Save money;Get stronger;Learn a language;Read more books;Learn to cook;Start a business;Change career;Travel somewhere new;Buy a home;Run a 5k;Finish my degree;Get a new job'.split(';'),
  skill: 'Drawing;Painting;Photography;Cooking;Baking;Guitar;Piano;Singing;Coding;Knitting;Crochet;Pottery;Calligraphy;Swimming;Driving;Public speaking;Video editing;Sewing;Gardening;Chess'.split(';'),
  meal: 'Oatmeal;Omelette;Toast and eggs;Pancakes;Smoothie;Yogurt and fruit;Cereal;Salad;Sandwich;Soup;Pasta;Fried rice;Curry and rice;Dal and rice;Noodles;Pizza;Burger;Wrap;Stir fry;Fruit;Nuts'.split(';'),
  cat: 'Documentaries;Reality shows;True crime;Thriller;Mystery;Comedy;Action;Sci-fi;Musicals;Sports;C-drama;J-drama;Thai drama;Turkish drama;Tollywood;Historical;Superhero;Rewatch;With family'.split(';'),
  spend: 'Groceries;Rent;Eating out;Coffee;Transport;Fuel;Electricity;Water;Internet;Phone;Clothes;Gifts;Medicine;Books;Gym;Subscriptions;Salary;Savings'.split(';'),
  count: 'My birthday;Mum’s birthday;Holiday;The wedding;Exam;The concert;New Year;Graduation'.split(';'),
  want: 'Jeans;White shirt;Black dress;Trainers;Sandals;Winter coat;Raincoat;Handbag;Backpack;Sunglasses;Headphones;Phone case;Laptop stand;Desk lamp;Water bottle;Candles;Bed sheets;Pillow;Rug;Curtains;Moisturiser;Sunscreen;Lipstick;Mascara;Perfume;Hair dryer;Notebook;Pens;Yoga mat;Birthday gift'.split(';'),
  place: 'Paris;London;Rome;Tokyo;Kyoto;Seoul;Bali;Dubai;Istanbul;New York;Santorini;Venice;Barcelona;Amsterdam;Singapore;Bangkok;Phuket;Maldives;Sri Lanka;Goa;Jaipur;Udaipur;Manali;Shimla;Kerala;Ladakh;Kashmir;Rishikesh;Mumbai;Delhi;Darjeeling;Switzerland;Iceland;Scotland;Vietnam;Prague;Vienna;Lisbon;Edinburgh;Hawaii;California'.split(';'),
  see: 'Watch the sunset;Watch the sunrise;Old town walk;Local market;Street food;Museum;Boat ride;Night market;Breakfast in a cafe;Beach day;Viewpoint;Botanical garden;Castle;Temple;Bookshop;Shopping street'.split(';'),
  skin: 'Cleanser;Double cleanse;Micellar water;Toner;Essence;Vitamin C serum;Hyaluronic acid;Niacinamide;Retinol;Eye cream;Moisturiser;Sunscreen;Lip balm;Face oil;Sheet mask;Clay mask;Exfoliate;Gua sha;Spot treatment'.split(';'),
  product: 'Cleanser;Micellar water;Toner;Essence;Vitamin C serum;Hyaluronic acid serum;Niacinamide serum;Retinol;Eye cream;Moisturiser;Sunscreen;Lip balm;Face oil;Clay mask;Exfoliator;Mascara;Foundation;Concealer;Lipstick;Body lotion'.split(';'),
  save: 'A holiday;A new phone;A new laptop;A camera;A car;A home;Rainy days;A course;The wedding;A gift'.split(';'), group: 'Shoes;Books;Skincare;Makeup;Kitchen;Stationery;For work;For the kids;Pets;Animals;Smells;Memories;Seasons;Films;Hobbies'.split(';'),
  gift: 'Flowers;A handwritten letter;Perfume;A book;A framed photo;Chocolates;A scarf;A watch;Earrings;A necklace;A cake;A candle;A mug;A dinner out;Concert tickets;A spa day;A plant;A photo album;A board game;Headphones;A wallet'.split(';'), who: 'Mum;Dad;Grandma;Grandpa;My sister;My brother;My best friend;Our wedding;Our first date;Mum and Dad’s anniversary'.split(';'),
  when: 'today;tonight;tomorrow;Monday;Tuesday;Wednesday;Thursday;Friday;Saturday;Sunday;every day;every week;every month;every year;next week'.split(';')
};
const freshDays = n => Object.keys(S.days).sort().reverse().slice(0, n).map(k => S.days[k]);
const taskPool = () => [...[...S.tasks].filter(t => !t.cal).slice(-1500).reverse().map(t => t.text), ...S.repeats.map(r => r.text), ...S.self.map(x => x.name), ...FILLS.task];
const lessOf = (l, used) => { const u = new Set(used.map(x => String(x).toLowerCase())); return l.filter(x => !u.has(String(x).toLowerCase())); };
const POOLS = [
  [/^(qa|addtask|addtop|addtom|t-text|step-.+|so-\d+)$/, taskPool],
  [/^find$/, () => [...S.books, ...S.watch].map(x => x.title).concat(S.songs.flatMap(x => [x.title, x.artist]), S.notes.map(x => x.title), S.goals.map(x => x.name), S.boards.map(x => x.name), liveHabits().map(x => x.name), taskPool().slice(0, 1500))],
  [/^newhabit$/, () => lessOf([...S.habits.map(x => x.name), ...IDEAS, ...FILLS.self], liveHabits().map(x => x.name))],
  [/^(g-name|addaim|addmap|mp-n|mo-w)$/, () => [...S.goals.map(x => x.name), ...Object.values(S.months).flatMap(m => m.aims.map(a => a.text)), ...MAPIDEAS, ...FILLS.goal]],
  [/^addshop$/, () => lessOf(FILLS.shop, S.shop.map(x => x.name))], [/^addself$/, () => lessOf(FILLS.self, S.self.map(x => x.name))], [/^addsupp$/, () => lessOf(FILLS.supp, S.supps.map(x => x.name))], [/^addquit$/, () => lessOf(FILLS.quit, S.quits.map(x => x.name))], [/^addskill$/, () => lessOf(FILLS.skill, S.skills.map(x => x.name))],
  [/^ml-/, () => [...freshDays(200).flatMap(d => Object.values(d.meals || {})), ...FILLS.meal]], [/^tw-/, () => freshDays(200).flatMap(d => Object.values(d.thanks || {})).filter(v => typeof v === 'string' && v.length < 90)],
  [/^b-a$/, () => S.books.map(b => b.author)], [/^sg-a$/, () => S.songs.map(x => x.artist)], [/^wc-new$/, () => lessOf([...Object.values(WCATS), ...FILLS.cat], S.wcats.map(c => c.name))], [/^mn$/, () => [...S.money.items.slice(-400).reverse().map(x => x.note), ...FILLS.spend]], [/^sd-g$/, () => [...S.sdays.flatMap(x => x.given.map(g => g.t)), ...FILLS.gift]], [/^(sn-n|sd-n)$/, () => FILLS.who], [/^addwant$/, () => lessOf(FILLS.want, S.wants.map(x => x.name))], [/^(addtrip|td-w)$/, () => FILLS.place], [/^tk-new$/, () => [...S.trips.flatMap(t => t.pack.map(p => p.t)), ...Object.values(PACKS).flatMap(x => x.split(';'))]], [/^tp-new$/, () => [...S.trips.flatMap(t => t.plan.map(p => p.t)), ...FILLS.see]], [/^(addskin|sd-n)$/, () => [...S.skin.shelf.map(x => x.name), ...FILLS.skin]], [/^sp-new$/, () => lessOf(FILLS.product, S.skin.shelf.map(x => x.name))], [/^lt-when$/, () => WHENS9], [/^pt-n$/, () => FILLS.save], [/^gp-new$/, () => FILLS.group], [/^cn$/, () => FILLS.count], [/^lt-to$/, () => S.letters.map(l => l.to)]
];
// The longer text to offer for what has been typed, or nothing.
function fillFor(id, v) {
  if (v.trim().length < 2) return null; const low = v.toLowerCase();
  if (id === 'addsong') { const i = v.indexOf(','); if (i < 1) return null; const head = v.slice(0, i + 1) + ' ', part = v.slice(i + 1).trimStart(), a = part && S.songs.map(x => x.artist).find(x => x && x.length > part.length && x.toLowerCase().startsWith(part.toLowerCase())); return a ? v + a.slice(part.length) : null; }
  const pool = POOLS.find(p => p[0].test(id)); if (!pool) return null;
  const best = pool[1]().find(x => x && x.length > v.length && x.length < 200 && !x.includes('\n') && x.toLowerCase().startsWith(low)); if (best) return v + best.slice(v.length);
  if (!/^(qa|addtask)$/.test(id)) return null; const m = /\s((?:every |next )?[a-z]{2,})$/i.exec(v), w = m && m[1].toLowerCase(), t = w && (w.length > 2 || /^(tu|we|th|fr|sa)$/.test(w) && w.length > 2) && FILLS.when.find(x => x.length > w.length && x.toLowerCase().startsWith(w)); return t ? v + t.slice(w.length) : null;
}
let fillAt = null, fillFrame = 0, fillBox = null;
const makeFill = () => h('div', { id: 'fillin', popover: 'manual' }, h('i', { 'aria-hidden': 'true' }), h('button', { type: 'button', tabindex: -1, onpointerdown: e => { e.preventDefault(); takeFill(); } }, 'Tab'), h('span', { class: 'sr', role: 'status' }));
function hideFill() { fillAt = null; cancelAnimationFrame(fillFrame); if (fillBox?.isConnected) { try { fillBox.hidePopover(); } catch (_) { } fillBox.remove(); } }
function takeFill() { if (!fillAt) return; const { el, full } = fillAt; hideFill(); el.value = full; el.setSelectionRange(full.length, full.length); el.dispatchEvent(new Event('input', { bubbles: true })); hideFill(); }
function showFill(el) {
  const v = el.value, full = shown('fill') && !ui.locked && el.selectionStart === v.length && (el.maxLength < 0 || v.length < el.maxLength) ? fillFor(el.id, v) : null; if (!full || el.maxLength > 0 && full.length > el.maxLength) return hideFill();
  const cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth); MEASURE.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const used = MEASURE.measureText(v).width + (parseFloat(cs.letterSpacing) || 0) * v.length, room = el.clientWidth - pad * 2 - used; if (room < 60) return hideFill();
  fillBox ||= makeFill(); const [ghost, , says] = fillBox.children; ghost.textContent = full.slice(v.length); says.textContent = `Tab fills in ${full}`; Object.assign(fillBox.style, { font: MEASURE.font, letterSpacing: cs.letterSpacing, color: cs.color, maxWidth: room + 'px' });
  const host = el.closest('dialog') || document.body; if (fillBox.parentNode !== host) { hideFill(); host.append(fillBox); fillBox.showPopover(); } fillAt = { el, full, v, used, pad }; cancelAnimationFrame(fillFrame);
  // Follows the box while the page scrolls, and leaves as soon as the box does.
  const follow = () => { if (!fillAt) return; const { el, v, used, pad } = fillAt; if (!el.isConnected || document.activeElement !== el || el.value !== v || el.selectionStart !== v.length) return hideFill(); const r = el.getBoundingClientRect(); fillBox.style.transform = `translate(${r.left + pad + used}px,${r.top}px)`; fillBox.style.height = r.height + 'px'; fillFrame = requestAnimationFrame(follow); }; follow();
}
document.addEventListener('input', e => { const el = e.target; if (el instanceof HTMLInputElement && /^(text|search|)$/.test(el.type) && el.id && !e.isComposing && !/^delete/.test(e.inputType || '')) showFill(el); else hideFill(); });
document.addEventListener('keydown', e => { if (!fillAt || e.isComposing) return; if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && e.target === fillAt.el) { e.preventDefault(); e.stopPropagation(); takeFill(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hideFill(); } }, true);
