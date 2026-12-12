'use strict';

/* PoshanPlate student view
   One screen for a hostel mess: today's menu, the best dish for the money,
   a plate that fits your budget, and a one-tap rating.

   Numbers: protein, iron and fibre per typical serving, estimated from
   IFCT 2017 (ICMR-NIN) composition figures for the raw ingredients scaled to
   hostel portion sizes. Estimates, not measurements. Prices are typical
   Bengaluru mess prices and are meant to be edited by whoever runs it. */

const LENSES = [
  { id: 'protein', label: 'Protein', unit: 'g', field: 'protein' },
  { id: 'iron', label: 'Iron', unit: 'mg', field: 'iron' },
  { id: 'fibre', label: 'Fibre', unit: 'g', field: 'fibre' }
];

// 0 = Sunday ... 6 = Saturday
const MENU = {
  0: [
    { id: 'sun-pulao', name: 'Veg pulao', veg: true, price: 40, protein: 7.0, iron: 1.9, fibre: 2.6, kcal: 380 },
    { id: 'sun-paneer', name: 'Paneer butter masala with 2 chapati', veg: true, price: 65, protein: 15.0, iron: 2.6, fibre: 3.2, kcal: 520 },
    { id: 'sun-curd-rice', name: 'Curd rice', veg: true, price: 30, protein: 6.0, iron: 0.6, fibre: 0.9, kcal: 300 },
    { id: 'sun-fruit', name: 'Fruit bowl', veg: true, price: 30, protein: 1.2, iron: 0.6, fibre: 3.5, kcal: 110 },
    { id: 'sun-chicken-biryani', name: 'Chicken biryani', veg: false, price: 85, protein: 24.0, iron: 1.8, fibre: 1.6, kcal: 560 },
    { id: 'sun-egg-curry', name: 'Egg curry, 2 eggs', veg: false, price: 40, protein: 13.5, iron: 2.4, fibre: 0.6, kcal: 290 }
  ],
  1: [
    { id: 'mon-sambar-rice', name: 'Rice with sambar', veg: true, price: 35, protein: 8.5, iron: 1.8, fibre: 2.4, kcal: 420 },
    { id: 'mon-rasam-rice', name: 'Rasam rice', veg: true, price: 20, protein: 4.5, iron: 1.0, fibre: 1.2, kcal: 260 },
    { id: 'mon-cabbage', name: 'Cabbage palya', veg: true, price: 15, protein: 1.8, iron: 0.7, fibre: 2.6, kcal: 90 },
    { id: 'mon-curd-rice', name: 'Curd rice', veg: true, price: 30, protein: 6.0, iron: 0.6, fibre: 0.9, kcal: 300 },
    { id: 'mon-chapati-aloo', name: 'Chapati with aloo curry', veg: true, price: 30, protein: 7.2, iron: 2.1, fibre: 3.6, kcal: 330 },
    { id: 'mon-buttermilk', name: 'Buttermilk, 200 ml', veg: true, price: 10, protein: 3.2, iron: 0.1, fibre: 0.0, kcal: 60 },
    { id: 'mon-egg-curry', name: 'Egg curry, 2 eggs', veg: false, price: 40, protein: 13.5, iron: 2.4, fibre: 0.6, kcal: 290 },
    { id: 'mon-chicken', name: 'Chicken curry, 3 pieces', veg: false, price: 75, protein: 22.0, iron: 1.6, fibre: 0.4, kcal: 340 }
  ],
  2: [
    { id: 'tue-rajma', name: 'Rajma chawal', veg: true, price: 45, protein: 13.0, iron: 3.4, fibre: 7.5, kcal: 470 },
    { id: 'tue-palak-paneer', name: 'Palak paneer with 2 chapati', veg: true, price: 55, protein: 14.0, iron: 3.0, fibre: 3.4, kcal: 420 },
    { id: 'tue-beans', name: 'Beans palya', veg: true, price: 15, protein: 2.2, iron: 1.1, fibre: 3.0, kcal: 95 },
    { id: 'tue-lemon-rice', name: 'Lemon rice', veg: true, price: 25, protein: 4.8, iron: 1.1, fibre: 1.4, kcal: 320 },
    { id: 'tue-curd', name: 'Curd, 150 g', veg: true, price: 15, protein: 5.4, iron: 0.2, fibre: 0.0, kcal: 100 },
    { id: 'tue-chicken', name: 'Chicken curry, 3 pieces', veg: false, price: 75, protein: 22.0, iron: 1.6, fibre: 0.4, kcal: 340 }
  ],
  3: [
    { id: 'wed-dal-rice', name: 'Rice with toor dal', veg: true, price: 35, protein: 9.2, iron: 2.2, fibre: 3.2, kcal: 430 },
    { id: 'wed-kootu', name: 'Kootu with 2 chapati', veg: true, price: 30, protein: 8.0, iron: 2.4, fibre: 4.4, kcal: 320 },
    { id: 'wed-beetroot', name: 'Beetroot palya', veg: true, price: 15, protein: 2.0, iron: 1.3, fibre: 2.8, kcal: 85 },
    { id: 'wed-poha', name: 'Poha', veg: true, price: 25, protein: 4.6, iron: 1.6, fibre: 1.5, kcal: 270 },
    { id: 'wed-curd-rice', name: 'Curd rice', veg: true, price: 30, protein: 6.0, iron: 0.6, fibre: 0.9, kcal: 300 },
    { id: 'wed-egg-bhurji', name: 'Egg bhurji, 2 eggs', veg: false, price: 40, protein: 12.5, iron: 2.2, fibre: 0.3, kcal: 240 },
    { id: 'wed-fish', name: 'Fish curry with rice', veg: false, price: 80, protein: 20.0, iron: 1.4, fibre: 1.2, kcal: 450 }
  ],
  4: [
    { id: 'thu-chana', name: 'Chana masala with rice', veg: true, price: 45, protein: 12.6, iron: 3.8, fibre: 7.0, kcal: 460 },
    { id: 'thu-chole-chapati', name: 'Chole with 2 chapati', veg: true, price: 45, protein: 13.0, iron: 4.0, fibre: 7.2, kcal: 430 },
    { id: 'thu-carrot', name: 'Carrot palya', veg: true, price: 15, protein: 1.6, iron: 0.9, fibre: 3.2, kcal: 80 },
    { id: 'thu-curd-rice', name: 'Curd rice', veg: true, price: 30, protein: 6.0, iron: 0.6, fibre: 0.9, kcal: 300 },
    { id: 'thu-sprouts', name: 'Sprouts sundal', veg: true, price: 20, protein: 7.8, iron: 2.6, fibre: 4.5, kcal: 150 },
    { id: 'thu-egg-curry', name: 'Egg curry, 2 eggs', veg: false, price: 40, protein: 13.5, iron: 2.4, fibre: 0.6, kcal: 290 }
  ],
  5: [
    { id: 'fri-sambar-rice', name: 'Rice with sambar', veg: true, price: 35, protein: 8.5, iron: 1.8, fibre: 2.4, kcal: 420 },
    { id: 'fri-chole-chapati', name: 'Chole with 2 chapati', veg: true, price: 45, protein: 13.0, iron: 4.0, fibre: 7.2, kcal: 430 },
    { id: 'fri-usli', name: 'Beans usli', veg: true, price: 15, protein: 2.4, iron: 1.2, fibre: 3.4, kcal: 100 },
    { id: 'fri-curd-rice', name: 'Curd rice', veg: true, price: 30, protein: 6.0, iron: 0.6, fibre: 0.9, kcal: 300 },
    { id: 'fri-veg-biryani', name: 'Veg biryani', veg: true, price: 50, protein: 8.5, iron: 2.2, fibre: 2.8, kcal: 480 },
    { id: 'fri-chicken', name: 'Chicken curry, 3 pieces', veg: false, price: 75, protein: 22.0, iron: 1.6, fibre: 0.4, kcal: 340 }
  ],
  6: [
    { id: 'sat-rasam-rice', name: 'Rasam rice', veg: true, price: 20, protein: 4.5, iron: 1.0, fibre: 1.2, kcal: 260 },
    { id: 'sat-bisi-bele', name: 'Bisi bele bath', veg: true, price: 40, protein: 9.0, iron: 2.5, fibre: 4.0, kcal: 430 },
    { id: 'sat-chapati-aloo', name: 'Chapati with aloo palya', veg: true, price: 30, protein: 7.2, iron: 2.1, fibre: 3.6, kcal: 330 },
    { id: 'sat-sundal', name: 'Sprouts sundal', veg: true, price: 20, protein: 7.8, iron: 2.6, fibre: 4.5, kcal: 150 },
    { id: 'sat-curd-rice', name: 'Curd rice', veg: true, price: 30, protein: 6.0, iron: 0.6, fibre: 0.9, kcal: 300 },
    { id: 'sat-ragi-mudde', name: 'Ragi mudde with saaru', veg: true, price: 30, protein: 6.5, iron: 3.2, fibre: 4.6, kcal: 340 },
    { id: 'sat-egg-curry', name: 'Egg curry, 2 eggs', veg: false, price: 40, protein: 13.5, iron: 2.4, fibre: 0.6, kcal: 290 },
    { id: 'sat-chicken-biryani', name: 'Chicken biryani', veg: false, price: 85, protein: 24.0, iron: 1.8, fibre: 1.6, kcal: 560 }
  ]
};

const STORE_KEY = 'poshanplate-student.v1';

const state = loadState();

function loadState() {
  const base = { lens: 'protein', vegOnly: false, budget: 70, ratings: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      lens: LENSES.some((l) => l.id === saved.lens) ? saved.lens : base.lens,
      vegOnly: Boolean(saved.vegOnly),
      budget: Number.isFinite(saved.budget) ? saved.budget : base.budget,
      ratings: saved.ratings && typeof saved.ratings === 'object' ? saved.ratings : {}
    };
  } catch (err) {
    return base;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    /* private mode: the app still works, ratings just do not persist */
  }
}

function dayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function lens() {
  return LENSES.find((l) => l.id === state.lens) || LENSES[0];
}

function valueOf(dish, l = lens()) {
  return dish[l.field];
}

function perRupee(dish, l = lens()) {
  return dish.price > 0 ? valueOf(dish, l) / dish.price : 0;
}

function perTen(dish, l = lens()) {
  return perRupee(dish, l) * 10;
}

function fmt(n, digits = 1) {
  const rounded = Number(n.toFixed(digits));
  return rounded % 1 === 0 ? String(rounded) : rounded.toFixed(digits);
}

function todayMenu() {
  const list = MENU[new Date().getDay()] || [];
  return state.vegOnly ? list.filter((d) => d.veg) : list.slice();
}

function rankedMenu() {
  return todayMenu().sort((a, b) => perRupee(b) - perRupee(a) || a.price - b.price);
}

/* Greedy plate: best value first, stop at the budget or three dishes.
   Deliberately simple and readable, and the app says so. */
function plateUnderBudget(ranked, budget) {
  const picks = [];
  let total = 0;
  for (const dish of ranked) {
    if (picks.length >= 3) break;
    if (total + dish.price <= budget) {
      picks.push(dish);
      total += dish.price;
    }
  }
  return { picks, total };
}

function render() {
  const l = lens();
  const ranked = rankedMenu();
  const now = new Date();

  document.getElementById('today').textContent = now.toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short'
  });

  renderHero(ranked, l);
  renderTabs(l);
  renderPlate(ranked, l);
  renderMenu(ranked, l);

  const vegToggle = document.getElementById('veg-toggle');
  vegToggle.setAttribute('aria-pressed', String(state.vegOnly));
  document.getElementById('budget').value = String(state.budget);
  document.getElementById('budget-val').textContent = String(state.budget);
}

function renderHero(ranked, l) {
  const best = ranked[0];
  const eyebrow = document.getElementById('pick-eyebrow');
  const name = document.getElementById('pick-name');
  const line = document.getElementById('pick-line');
  const stats = document.getElementById('pick-stats');

  if (!best) {
    eyebrow.textContent = 'Today';
    name.textContent = 'No dishes match this filter';
    line.textContent = 'Turn off Veg only to see the full menu.';
    stats.innerHTML = '';
    return;
  }

  eyebrow.textContent = `Best ${l.label.toLowerCase()} for your rupee`;
  name.textContent = best.name;
  line.textContent = `${fmt(valueOf(best, l))} ${l.unit} of ${l.label.toLowerCase()} for ₹${best.price}. That is ${fmt(perTen(best, l), 2)} ${l.unit} per ₹10, the best on today's menu.`;

  const rows = [
    ['Protein', `${fmt(best.protein)} g`],
    ['Iron', `${fmt(best.iron)} mg`],
    ['Fibre', `${fmt(best.fibre)} g`],
    ['Price', `₹${best.price}`]
  ];
  stats.innerHTML = rows
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('');
}

function renderTabs(l) {
  const wrap = document.getElementById('lens-tabs');
  wrap.innerHTML = LENSES.map(
    (item) =>
      `<button type="button" data-lens="${item.id}" aria-pressed="${item.id === l.id}">${item.label}</button>`
  ).join('');
}

function renderPlate(ranked, l) {
  const { picks, total } = plateUnderBudget(ranked, state.budget);
  const list = document.getElementById('plate-list');
  const totalEl = document.getElementById('plate-total');

  if (!picks.length) {
    list.innerHTML = '<li><span class="p-name">Nothing fits that budget.</span><span class="p-val">Raise it a little</span></li>';
    totalEl.textContent = '';
    return;
  }

  const nutrient = picks.reduce((sum, d) => sum + valueOf(d, l), 0);
  list.innerHTML = picks
    .map(
      (d) =>
        `<li><span class="p-name">${d.name}</span><span class="p-val">₹${d.price} · ${fmt(valueOf(d, l))} ${l.unit}</span></li>`
    )
    .join('');
  totalEl.textContent = `₹${total} · ${fmt(nutrient)} ${l.unit} ${l.label.toLowerCase()}`;
}

function renderMenu(ranked, l) {
  const wrap = document.getElementById('menu');
  const count = document.getElementById('menu-count');
  const dateKey = dayKey(new Date());
  const topScore = ranked.length ? perRupee(ranked[0], l) : 0;

  count.textContent = ranked.length ? `${ranked.length} dishes` : '';

  wrap.innerHTML = ranked
    .map((dish, index) => {
      const rating = state.ratings[`${dateKey}:${dish.id}`];
      const width = topScore > 0 ? Math.max(6, Math.round((perRupee(dish, l) / topScore) * 100)) : 0;
      const bestTag = index === 0 ? '<span class="tag best">Best value</span>' : '';
      return `
        <li class="dish${index === 0 ? ' best' : ''}">
          <div class="dish-row">
            <h3 class="dish-name">${dish.name}</h3>
            <span class="dish-price">₹${dish.price}</span>
          </div>
          <div class="tags">
            <span class="tag ${dish.veg ? 'veg' : 'nonveg'}">${dish.veg ? 'Veg' : 'Non-veg'}</span>
            ${bestTag}
          </div>
          <div class="bar${index === 0 ? '' : ' dim'}" aria-hidden="true"><span style="width:${width}%"></span></div>
          <div class="nums">
            <span><b>${fmt(dish.protein)}</b> g protein</span>
            <span><b>${fmt(dish.iron)}</b> mg iron</span>
            <span><b>${fmt(dish.fibre)}</b> g fibre</span>
          </div>
          <div class="rate-line">
            <span class="rate-q">${rating ? 'You rated this today' : 'Was it good today?'}</span>
            <span class="rate">
              <button type="button" class="up" data-rate="up" data-dish="${dish.id}" aria-pressed="${rating === 'up'}" aria-label="Rate ${dish.name} good">Good</button>
              <button type="button" class="down" data-rate="down" data-dish="${dish.id}" aria-pressed="${rating === 'down'}" aria-label="Rate ${dish.name} not good">Meh</button>
            </span>
          </div>
        </li>`;
    })
    .join('');
}

let toastTimer = null;
function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

document.addEventListener('click', (event) => {
  const lensBtn = event.target.closest('[data-lens]');
  if (lensBtn) {
    state.lens = lensBtn.dataset.lens;
    saveState();
    render();
    return;
  }

  const rateBtn = event.target.closest('[data-rate]');
  if (rateBtn) {
    const dish = (MENU[new Date().getDay()] || []).find((d) => d.id === rateBtn.dataset.dish);
    if (!dish) return;
    const key = `${dayKey(new Date())}:${dish.id}`;
    const next = rateBtn.dataset.rate;
    if (state.ratings[key] === next) {
      delete state.ratings[key];
      toast('Rating removed');
    } else {
      state.ratings[key] = next;
      toast(next === 'up' ? `Thanks. Saved ${dish.name} as good.` : `Thanks. Saved ${dish.name} as meh.`);
    }
    saveState();
    render();
  }
});

document.getElementById('veg-toggle').addEventListener('click', () => {
  state.vegOnly = !state.vegOnly;
  saveState();
  render();
});

document.getElementById('budget').addEventListener('input', (event) => {
  state.budget = Number(event.target.value);
  document.getElementById('budget-val').textContent = String(state.budget);
  saveState();
  render();
});

render();
