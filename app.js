'use strict';

/* PoshanPlate, mess view.
   Scores a week of mess menus out of 100 on protein, iron and fibre per rupee,
   flags the weak dishes, suggests like-for-like swaps that score higher for the
   same or a little more money, and shows the week before and after.

   Nutrition: estimates built from IFCT 2017 (ICMR-NIN) raw-ingredient figures at
   hostel portion sizes. Prices: typical Bengaluru mess prices. Neither is
   measured, and the app says so. */

const TARGETS = { protein: 18, iron: 6.3, fibre: 12 };
const WEIGHTS = { protein: 0.4, iron: 0.3, fibre: 0.3 };
const WEAK_BELOW = 35;
const MIN_GAIN = 8;

const DISHES = {
  'rice-sambar':   { name: 'Rice with sambar', cat: 'rice', veg: true, price: 35, protein: 8.5, iron: 1.8, fibre: 2.4 },
  'rasam-rice':    { name: 'Rasam rice', cat: 'rice', veg: true, price: 20, protein: 4.5, iron: 1.0, fibre: 1.2 },
  'lemon-rice':    { name: 'Lemon rice', cat: 'rice', veg: true, price: 25, protein: 4.8, iron: 1.1, fibre: 1.4 },
  'curd-rice':     { name: 'Curd rice', cat: 'rice', veg: true, price: 30, protein: 6.0, iron: 0.6, fibre: 0.9, noSwap: true },
  'veg-pulao':     { name: 'Veg pulao', cat: 'rice', veg: true, price: 40, protein: 7.0, iron: 1.9, fibre: 2.6 },
  'bisi-bele':     { name: 'Bisi bele bath', cat: 'rice', veg: true, price: 40, protein: 9.0, iron: 2.5, fibre: 4.0 },
  'khichdi':       { name: 'Vegetable khichdi', cat: 'rice', veg: true, price: 30, protein: 9.0, iron: 2.6, fibre: 5.0 },
  'rajma-chawal':  { name: 'Rajma chawal', cat: 'rice', veg: true, price: 45, protein: 13.0, iron: 3.4, fibre: 7.5 },
  'chana-rice':    { name: 'Chana masala with rice', cat: 'rice', veg: true, price: 45, protein: 12.6, iron: 3.8, fibre: 7.0 },
  'veg-biryani':   { name: 'Veg biryani', cat: 'rice', veg: true, price: 50, protein: 8.5, iron: 2.2, fibre: 2.8 },
  'dal-khichdi':   { name: 'Dal khichdi', cat: 'rice', veg: true, price: 30, protein: 9.4, iron: 2.7, fibre: 5.2 },
  'tomato-rice':   { name: 'Tomato rice with peanuts', cat: 'rice', veg: true, price: 30, protein: 7.8, iron: 2.2, fibre: 3.8 },
  'chicken-biryani': { name: 'Chicken biryani', cat: 'rice', veg: false, price: 85, protein: 24.0, iron: 1.8, fibre: 1.6 },
  'fish-rice':     { name: 'Fish curry with rice', cat: 'rice', veg: false, price: 80, protein: 20.0, iron: 1.4, fibre: 1.2 },
  'chapati-aloo':  { name: 'Chapati with aloo curry', cat: 'roti', veg: true, price: 30, protein: 7.2, iron: 2.1, fibre: 3.6 },
  'chapati-chole': { name: 'Chapati with chole', cat: 'roti', veg: true, price: 45, protein: 13.0, iron: 4.0, fibre: 7.2 },
  'chapati-paneer':{ name: 'Chapati with palak paneer', cat: 'roti', veg: true, price: 55, protein: 14.0, iron: 3.0, fibre: 3.4 },
  'chapati-kootu': { name: 'Chapati with kootu', cat: 'roti', veg: true, price: 30, protein: 8.0, iron: 2.4, fibre: 4.4 },
  'chapati-mixed': { name: 'Chapati with mixed veg', cat: 'roti', veg: true, price: 30, protein: 7.5, iron: 2.0, fibre: 4.2 },
  'chana-masala':  { name: 'Chana masala', cat: 'curry', veg: true, price: 40, protein: 11.0, iron: 3.2, fibre: 6.0 },
  'palak-paneer':  { name: 'Palak paneer', cat: 'curry', veg: true, price: 50, protein: 12.0, iron: 2.6, fibre: 2.8 },
  'egg-curry':     { name: 'Egg curry, 2 eggs', cat: 'curry', veg: false, price: 40, protein: 13.5, iron: 2.4, fibre: 0.6 },
  'chicken-curry': { name: 'Chicken curry, 3 pieces', cat: 'curry', veg: false, price: 75, protein: 22.0, iron: 1.6, fibre: 0.4 },
  'fish-curry':    { name: 'Fish curry', cat: 'curry', veg: false, price: 60, protein: 18.0, iron: 1.2, fibre: 0.8 },
  'cabbage-palya': { name: 'Cabbage palya', cat: 'side', veg: true, price: 15, protein: 1.8, iron: 0.7, fibre: 2.6 },
  'beans-palya':   { name: 'Beans palya', cat: 'side', veg: true, price: 15, protein: 2.2, iron: 1.1, fibre: 3.0 },
  'beetroot-palya':{ name: 'Beetroot palya', cat: 'side', veg: true, price: 15, protein: 2.0, iron: 1.3, fibre: 2.8 },
  'carrot-palya':  { name: 'Carrot palya', cat: 'side', veg: true, price: 15, protein: 1.6, iron: 0.9, fibre: 3.2 },
  'beans-usli':    { name: 'Beans usli', cat: 'side', veg: true, price: 15, protein: 2.4, iron: 1.2, fibre: 3.4 },
  'sprouts-sundal':{ name: 'Sprouts sundal', cat: 'side', veg: true, price: 20, protein: 7.8, iron: 2.6, fibre: 4.5 },
  'boiled-eggs':   { name: 'Boiled eggs, 2', cat: 'side', veg: false, price: 25, protein: 12.0, iron: 1.8, fibre: 0.0 },
  'green-gram-usli': { name: 'Green gram usli', cat: 'side', veg: true, price: 20, protein: 7.2, iron: 2.3, fibre: 4.2 },
  'peanut-sundal': { name: 'Peanut sundal', cat: 'side', veg: true, price: 20, protein: 6.8, iron: 1.7, fibre: 3.8 },
  'poha':          { name: 'Poha', cat: 'breakfast', veg: true, price: 25, protein: 4.6, iron: 1.6, fibre: 1.5 },
  'upma':          { name: 'Upma', cat: 'breakfast', veg: true, price: 25, protein: 5.0, iron: 1.4, fibre: 2.4 },
  'idli-sambar':   { name: 'Idli with sambar', cat: 'breakfast', veg: true, price: 30, protein: 7.0, iron: 1.8, fibre: 2.2 },
  'masala-dosa':   { name: 'Masala dosa', cat: 'breakfast', veg: true, price: 35, protein: 6.0, iron: 1.5, fibre: 1.8 },
  'ragi-dosa':     { name: 'Ragi dosa with chutney', cat: 'breakfast', veg: true, price: 30, protein: 6.8, iron: 2.2, fibre: 3.0 },
  'bread-omelette':{ name: 'Bread and omelette', cat: 'breakfast', veg: false, price: 35, protein: 12.0, iron: 1.6, fibre: 1.0 },
  'pesarattu':     { name: 'Pesarattu with chutney', cat: 'breakfast', veg: true, price: 35, protein: 9.5, iron: 2.9, fibre: 4.4 },
  'oats-upma':     { name: 'Oats upma with vegetables', cat: 'breakfast', veg: true, price: 30, protein: 7.5, iron: 2.4, fibre: 4.2 },
  'moong-chilla':  { name: 'Moong dal chilla with chutney', cat: 'breakfast', veg: true, price: 35, protein: 9.0, iron: 2.7, fibre: 4.0 },
  'curd':          { name: 'Curd, 150 g', cat: 'extra', veg: true, price: 15, protein: 5.4, iron: 0.2, fibre: 0.0, noSwap: true },
  'buttermilk':    { name: 'Buttermilk, 200 ml', cat: 'extra', veg: true, price: 10, protein: 3.2, iron: 0.1, fibre: 0.0, noSwap: true },
  'fruit-bowl':    { name: 'Fruit bowl', cat: 'extra', veg: true, price: 30, protein: 1.2, iron: 0.6, fibre: 3.5, noSwap: true }
};

const MEALS = [['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner']];

const WEEK = [
  { day: 'Mon', b: ['poha', 'buttermilk'], l: ['rice-sambar', 'cabbage-palya', 'curd'], d: ['chapati-aloo', 'rasam-rice', 'buttermilk'] },
  { day: 'Tue', b: ['upma', 'buttermilk'], l: ['rajma-chawal', 'carrot-palya', 'curd'], d: ['chapati-kootu', 'curd-rice', 'buttermilk'] },
  { day: 'Wed', b: ['idli-sambar', 'buttermilk'], l: ['rasam-rice', 'beetroot-palya', 'curd'], d: ['chapati-mixed', 'lemon-rice', 'buttermilk'] },
  { day: 'Thu', b: ['masala-dosa', 'buttermilk'], l: ['rice-sambar', 'beans-usli', 'curd'], d: ['chapati-chole', 'veg-pulao', 'buttermilk'] },
  { day: 'Fri', b: ['upma', 'curd'], l: ['veg-biryani', 'cabbage-palya', 'buttermilk'], d: ['chapati-aloo', 'egg-curry', 'curd'] },
  { day: 'Sat', b: ['ragi-dosa', 'buttermilk'], l: ['bisi-bele', 'carrot-palya', 'curd'], d: ['chapati-kootu', 'chicken-curry', 'buttermilk'] },
  { day: 'Sun', b: ['idli-sambar', 'fruit-bowl'], l: ['veg-pulao', 'sprouts-sundal', 'curd'], d: ['chapati-paneer', 'rasam-rice', 'buttermilk'] }
];

const STORE_KEY = 'poshanplate-mess.v1';

function loadState() {
  const base = { diet: 'all', cap: 10, swaps: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      diet: saved.diet === 'veg' ? 'veg' : 'all',
      cap: Number.isFinite(saved.cap) ? saved.cap : base.cap,
      swaps: saved.swaps && typeof saved.swaps === 'object' ? saved.swaps : {}
    };
  } catch (err) {
    return base;
  }
}

const state = loadState();
state.showAll = false;

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* private mode */ }
}

function fmt(n, digits) {
  const d = digits === undefined ? 0 : digits;
  const r = Number(n.toFixed(d));
  return d > 0 ? r.toFixed(d) : String(Math.round(r));
}

function scoreOf(id) {
  const d = DISHES[id];
  if (!d) return 0;
  const part =
    WEIGHTS.protein * Math.min(1, d.protein / TARGETS.protein) +
    WEIGHTS.iron * Math.min(1, d.iron / TARGETS.iron) +
    WEIGHTS.fibre * Math.min(1, d.fibre / TARGETS.fibre);
  return Math.round(part * 100);
}

function scored(id) { return DISHES[id].cat !== 'extra'; }

function tier(score) {
  if (score >= 50) return 'strong';
  if (score >= WEAK_BELOW) return 'ok';
  return 'weak';
}

function visible(id) {
  return state.diet === 'all' || DISHES[id].veg;
}

function slotKey(d, meal, i) { return d + '-' + meal + '-' + i; }

function slots() {
  const out = [];
  WEEK.forEach(function (day, di) {
    MEALS.forEach(function (m) {
      (day[m[0]] || []).forEach(function (id, i) {
        if (visible(id)) out.push({ key: slotKey(di, m[0], i), dayIndex: di, meal: m[0], index: i, id: id });
      });
    });
  });
  return out;
}

function suggestions() {
  const usage = {};
  const perDay = {};
  const pool = [];
  WEEK.forEach(function (day, di) {
    MEALS.forEach(function (meal) {
      const m = meal[0];
      const ids = day[m] || [];
      ids.forEach(function (id, i) {
        const dish = DISHES[id];
        if (!visible(id) || dish.noSwap) return;
        const base = scoreOf(id);
        if (base >= WEAK_BELOW) return;
        const cands = [];
        Object.keys(DISHES).forEach(function (candId) {
          if (candId === id) return;
          const cand = DISHES[candId];
          if (cand.cat !== dish.cat || cand.noSwap) return;
          if (!visible(candId)) return;
          if (dish.veg && !cand.veg) return;
          if (ids.indexOf(candId) !== -1) return;
          if (cand.price - dish.price > state.cap) return;
          if (scoreOf(candId) - base < MIN_GAIN) return;
          cands.push(candId);
        });
        if (cands.length) {
          pool.push({ key: slotKey(di, m, i), day: day.day, dayIndex: di, meal: meal[1], from: id, base: base, cands: cands });
        }
      });
    });
  });

  /* Weakest dish first, so the best swaps land where the menu needs them most.
     Repeats are discouraged rather than forbidden: a target already used twice this
     week, or once today, is penalised, so the list stays varied but a genuinely
     better swap is still allowed through. */
  const MAX_REPEAT = 2;
  const REPEAT_COST = 10;
  pool.sort(function (a, b) { return a.base - b.base || a.dayIndex - b.dayIndex || a.key.localeCompare(b.key); });

  pool.forEach(function (slot) {
    const usedToday = perDay[slot.dayIndex] || {};
    const usable = slot.cands.filter(function (c) { return (usage[c] || 0) < MAX_REPEAT; });
    const ranked = (usable.length ? usable : slot.cands).slice().sort(function (x, y) {
      const vx = scoreOf(x) - REPEAT_COST * (usage[x] || 0) - (usedToday[x] ? 6 : 0);
      const vy = scoreOf(y) - REPEAT_COST * (usage[y] || 0) - (usedToday[y] ? 6 : 0);
      return vy - vx || DISHES[x].price - DISHES[y].price || x.localeCompare(y);
    });
    const pick = ranked[0];
    usage[pick] = (usage[pick] || 0) + 1;
    usedToday[pick] = true;
    perDay[slot.dayIndex] = usedToday;
    slot.to = pick;
  });

  return pool.map(function (s) {
    return {
      key: s.key, day: s.day, dayIndex: s.dayIndex, meal: s.meal,
      from: s.from, to: s.to, gain: scoreOf(s.to) - s.base,
      extra: DISHES[s.to].price - DISHES[s.from].price,
      accepted: state.swaps[s.key] === s.to
    };
  }).sort(function (a, b) { return b.gain - a.gain || a.dayIndex - b.dayIndex; });
}

/* An applied swap must be one the app is still suggesting, otherwise the week
   totals would include a change the manager cannot see in the list. */
function pruneSwaps() {
  const valid = {};
  suggestions().forEach(function (s) { valid[s.key] = s.to; });
  let changed = false;
  Object.keys(state.swaps).forEach(function (k) {
    if (valid[k] !== state.swaps[k]) { delete state.swaps[k]; changed = true; }
  });
  if (changed) save();
}

function effectiveId(slot) {
  const sw = state.swaps[slot.key];
  if (sw && DISHES[sw] && visible(sw)) return sw;
  return slot.id;
}

function weekStats() {
  const list = slots();
  if (!list.length) return { before: 0, after: 0, costBefore: 0, costAfter: 0 };
  let bScore = 0, aScore = 0, bCost = 0, aCost = 0, meals = 0;
  WEEK.forEach(function (day, di) {
    MEALS.forEach(function (meal) {
      const m = meal[0];
      const ids = (day[m] || []).filter(visible);
      if (!ids.length) return;
      meals += 1;
      ids.forEach(function (id, i) {
        bCost += DISHES[id].price;
        aCost += DISHES[effectiveId({ key: slotKey(di, m, i), id: id })].price;
      });
    });
  });
  let n = 0;
  list.forEach(function (slot) {
    if (!scored(slot.id)) return;
    bScore += scoreOf(slot.id);
    aScore += scoreOf(effectiveId(slot));
    n += 1;
  });
  const div = n || 1;
  return {
    before: bScore / div,
    after: aScore / div,
    costBefore: bCost / meals,
    costAfter: aCost / meals
  };
}

function dayStats(di) {
  const day = WEEK[di];
  const b = [], a = [];
  let bc = 0, ac = 0;
  MEALS.forEach(function (meal) {
    const m = meal[0];
    const ids = (day[m] || []).filter(visible);
    if (!ids.length) return;
    ids.forEach(function (id, i) {
      const key = slotKey(di, m, i);
      bc += DISHES[id].price;
      ac += DISHES[effectiveId({ key: key, id: id })].price;
      if (scored(id)) {
        b.push(scoreOf(id));
        a.push(scoreOf(effectiveId({ key: key, id: id })));
      }
    });
  });
  const avg = function (xs) { return xs.length ? xs.reduce(function (s, x) { return s + x; }, 0) / xs.length : 0; };
  return { before: avg(b), after: avg(a), costBefore: bc, costAfter: ac };
}

function render() {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const dm = function (d) { return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
  document.getElementById('week-label').textContent = dm(monday) + ' to ' + dm(sunday);

  const stats = weekStats();
  document.getElementById('score-before').textContent = fmt(stats.before);
  document.getElementById('score-after').textContent = fmt(stats.after);
  document.getElementById('cost-before').textContent = fmt(stats.costBefore);
  document.getElementById('cost-after').textContent = fmt(stats.costAfter);

  document.getElementById('cap').value = String(state.cap);
  document.getElementById('cap-val').textContent = String(state.cap);

  document.querySelectorAll('#diet-tabs button').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.dataset.diet === state.diet));
  });

  pruneSwaps();
  renderSwaps();
  renderMenu();
}

function renderSwaps() {
  const list = suggestions();
  const wrap = document.getElementById('swaps');
  const count = document.getElementById('swaps-count');
  const open = list.filter(function (s) { return !s.accepted; }).length;
  count.textContent = list.length ? list.length + ' suggested, ' + open + ' not applied' : '';
  document.getElementById('apply-all').disabled = open === 0;
  document.getElementById('undo-all').disabled = !list.some(function (s) { return s.accepted; });

  if (!list.length) {
    wrap.innerHTML = '<li class="empty">No weak dish has a like-for-like swap inside your limit. Raise the allowance above, or edit the prices.</li>';
    return;
  }

  const shown = state.showAll ? list : list.slice(0, 8);
  wrap.innerHTML = shown.map(function (s) {
    const from = DISHES[s.from], to = DISHES[s.to];
    const cost = s.extra === 0 ? 'same price' : s.extra > 0 ? '+' + s.extra + ' rupees a plate' : (-s.extra) + ' rupees cheaper';
    return '<li class="swap' + (s.accepted ? ' done' : '') + '">' +
      '<p class="swap-where">' + s.day + ' ' + s.meal.toLowerCase() + (s.accepted ? ' · applied' : '') + '</p>' +
      '<p class="swap-move"><span class="from">' + from.name + '</span><span aria-hidden="true">→</span><span class="to">' + to.name + '</span></p>' +
      '<p class="swap-meta"><span>Score <b>' + scoreOf(s.from) + '</b> → <b>' + scoreOf(s.to) + '</b></span>' +
      '<span>₹' + from.price + ' → ₹' + to.price + ' (' + cost + ')</span>' +
      '<span>' + (to.veg ? 'Veg' : 'Non-veg') + '</span></p>' +
      '<div class="swap-foot">' +
      '<div class="swap-actions"><button type="button" class="btn small ' + (s.accepted ? '' : 'primary') + '" data-swap="' + s.key + '" data-to="' + s.to + '" data-accepted="' + s.accepted + '">' + (s.accepted ? 'Undo this swap' : 'Swap it') + '</button></div></div>' +
      '</li>';
  }).join('') + (list.length > 8 ? '<li><button type="button" class="btn show-more" id="show-more">' + (state.showAll ? 'Show fewer' : 'Show all ' + list.length + ' suggestions') + '</button></li>' : '');
}

function renderMenu() {
  const wrap = document.getElementById('menu');
  const count = document.getElementById('menu-count');
  let dishes = 0;
  wrap.innerHTML = WEEK.map(function (day, di) {
    const ds = dayStats(di);
    const meals = MEALS.map(function (meal) {
      const m = meal[0];
      const ids = (day[m] || []).filter(visible);
      if (!ids.length) return '';
      let cost = 0;
      const rows = ids.map(function (id, i) {
        const key = slotKey(di, m, i);
        const effId = effectiveId({ key: key, id: id });
        const dish = DISHES[effId];
        const swapped = effId !== id;
        const sc = scoreOf(effId);
        const extra = dish.cat === 'extra';
        const t = extra ? 'neutral' : tier(sc);
        cost += dish.price;
        dishes += 1;
        const per10 = dish.price > 0 ? (dish.protein / dish.price) * 10 : 0;
        return '<div class="dish">' +
          '<div class="dish-name">' + dish.name +
            '<span class="tag ' + (dish.veg ? 'veg' : 'nonveg') + '">' + (dish.veg ? 'Veg' : 'Non-veg') + '</span>' +
            (!extra && t === 'weak' ? '<span class="tag weak-flag">Weak</span>' : '') +
            (swapped ? '<span class="tag swapped">Swapped</span>' : '') +
            (swapped ? '<span class="was"><s>was ' + DISHES[id].name + '</s></span>' : '') +
          '</div>' +
          '<div class="dish-right"><span class="dish-price">₹' + dish.price + '</span><span class="chip ' + t + '">' + sc + '</span></div>' +
          '<div class="dish-detail">' + fmt(dish.protein, 1) + ' g protein · ' + fmt(dish.iron, 1) + ' mg iron · ' + fmt(dish.fibre, 1) + ' g fibre · ₹10 buys ' + fmt(per10, 1) + ' g protein</div>' +
        '</div>';
      }).join('');
      return '<div class="meal"><div class="meal-head"><span class="meal-name">' + meal[1] + '</span><span class="meal-total">₹' + cost + '</span></div>' + rows + '</div>';
    }).join('');
    return '<section class="day">' +
      '<div class="day-head"><span class="day-name">' + day.day + '</span>' +
      '<span class="day-stats">score <b>' + fmt(ds.before) + '</b> → <b>' + fmt(ds.after) + '</b> · ₹' + ds.costBefore + ' → ₹' + ds.costAfter + ' a day</span></div>' +
      meals +
      '</section>';
  }).join('');
  count.textContent = dishes + ' dishes';
}

let toastTimer = null;
function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2000);
}

document.addEventListener('click', function (event) {
  const dietBtn = event.target.closest('[data-diet]');
  if (dietBtn) {
    state.diet = dietBtn.dataset.diet;
    save();
    render();
    return;
  }
  const swapBtn = event.target.closest('[data-swap]');
  if (swapBtn) {
    const key = swapBtn.dataset.swap;
    const to = swapBtn.dataset.to;
    if (swapBtn.dataset.accepted === 'true') {
      delete state.swaps[key];
      toast('Swap undone');
    } else {
      state.swaps[key] = to;
      toast('Swapped in ' + DISHES[to].name);
    }
    save();
    render();
  }
});

document.getElementById('apply-all').addEventListener('click', function () {
  const list = suggestions();
  let n = 0;
  list.forEach(function (s) {
    if (!s.accepted) { state.swaps[s.key] = s.to; n += 1; }
  });
  save();
  render();
  if (n) {
    toast(n + ' swap' + (n === 1 ? '' : 's') + ' applied, here is the week now');
    const week = document.getElementById('menu-heading');
    if (week) week.scrollIntoView({ block: 'start' });
  }
});

document.getElementById('undo-all').addEventListener('click', function () {
  state.swaps = {};
  save();
  render();
  toast('All swaps undone');
});

document.addEventListener('click', function (event) {
  if (event.target.id === 'show-more') {
    state.showAll = !state.showAll;
    render();
  }
});

document.getElementById('cap').addEventListener('input', function (event) {
  document.getElementById('cap-val').textContent = event.target.value;
});

document.getElementById('cap').addEventListener('change', function (event) {
  state.cap = Number(event.target.value);
  save();
  render();
});

render();
