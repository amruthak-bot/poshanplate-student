# PoshanPlate (mess view)

PoshanPlate for the person who plans a hostel mess menu. Open it and the week's menu is scored out of 100, the weak dishes are flagged, and every weak dish comes with a like-for-like swap that scores higher for the same money or a little more. Apply the swaps and the same screen shows the week before and after: score, and cost per plate.

Live: https://amruthak-bot.github.io/poshanplate-student/

This is the mess-manager side of PoshanPlate. It is a separate build in its own repo, written from scratch during Rack It Up 2026 (11-13 Dec 2026), theme **Student Life & Learning**. No code was copied from the earlier PoshanPlate apps. No frameworks, no build step, no backend, no paid services.

## What it does

- **Poshan Score.** Each dish scores 0 to 100 on how much of a per-meal target it covers: protein 18 g, iron 6.3 mg, fibre 12 g, weighted 40 / 30 / 30. The targets are one third of adult daily needs in ICMR-NIN 2020, with iron set for women aged 19 to 29.
- **Weak signal.** Anything under 35 is flagged on the menu, so a manager can see the soft spots without reading numbers.
- **Swaps.** For each weak dish, the app looks for a dish in the same category (rice for rice, side for side) that scores at least 8 points higher, costs no more than the allowance you set (default ₹10 a plate), and is not already in that meal. A veg dish only gets veg swaps. Curd rice, curd, buttermilk and fruit are never swapped. Weak dishes are worked through from the lowest score up, the best candidate wins, and no single dish is suggested more than twice in a week or twice in one day, so the list reads as a menu of changes rather than one swap repeated.
- **Before and after.** The week's average dish score, the average cost of one meal, and per-day numbers, update as you apply swaps. Poshan Score averages the dishes that carry a score; cost per plate adds up the dish prices in a meal, extras included, so both numbers can be checked against the rows below them. Each swap is applied or undone on its own.
- **Veg-only mode** hides non-veg dishes and their swaps; the numbers recompute on what is left.

## How the numbers are made

Nutrition values are **estimates**: IFCT 2017 (ICMR-NIN Indian Food Composition Tables) figures for the raw ingredients, scaled to normal hostel portion sizes and rounded to one decimal. They are not lab measurements of any kitchen's food.

Prices are **typical Bengaluru mess prices**, not any one mess's rates. They live in `DISHES` in `app.js`; edit them and every score, swap and total follows.

Nothing here has been measured in a real mess. There is no pilot data behind it yet.

## Run it

Static site. Open `index.html`, or:

```bash
python3 -m http.server 8000
```

## Files

- `index.html`: the screen.
- `styles.css`: mobile-first styles; the same layout works on a laptop.
- `app.js`: dish data, the week's menu, scoring, swap search, before and after, localStorage.

## Data model

```js
DISHES['rajma-chawal'] = { name: 'Rajma chawal', cat: 'rice', veg: true, price: 45,
                           protein: 13.0, iron: 3.4, fibre: 7.5 };

WEEK[0] = { day: 'Mon', b: ['poha', 'buttermilk'],
            l: ['rice-sambar', 'cabbage-palya', 'curd'],
            d: ['chapati-aloo', 'rasam-rice', 'buttermilk'] };
```

Swap state is kept in `localStorage`, so a manager's decisions survive a refresh on that device. Shared across devices would need a small table (a free Supabase tier would do it) and is the next step.
