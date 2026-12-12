# PoshanPlate (student view)

One screen for a hostel mess. Open it on your phone at dinner time and it tells you:

- today's menu, with the dish that gives you the most **protein, iron or fibre for the money**,
- a suggested plate that fits a budget you set with a slider,
- a one-tap rating per dish (Good / Meh), kept on your phone.

Live: https://amruthak-bot.github.io/poshanplate-student/

This is the student-facing side of PoshanPlate. The mess-manager side (menu planning, swap suggestions, feedback review) is the existing PoshanPlate app; this repo is a separate build for the student's own phone.

Built for **Rack It Up 2026** (11-13 Dec 2026), theme **Student Life & Learning**. Every line of code in this repo was written during the event: no code was copied from PoshanPlate or any other project. No frameworks, no build step, no backend, no paid services.

## Run it

It is a static site. Open `index.html` in a browser, or:

```bash
python3 -m http.server 8000
```

## Files

- `index.html`: the screen.
- `styles.css`: mobile-first styles, one column, from 390 px up.
- `app.js`: the 7-day menu data, the ranking maths, the budget plate, the ratings.

## How the numbers are made

Each dish carries protein (g), iron (mg) and fibre (g) for one typical mess serving. Those are **estimates**: IFCT 2017 (ICMR-NIN Indian Food Composition Tables) figures for the raw ingredients, scaled to normal hostel portion sizes and rounded to one decimal. They are not lab measurements of anyone's actual food, and a cook's ladle will not match them. The app says this on screen too, under "How these numbers are made".

Prices are typical Bengaluru hostel mess prices. They live in `MENU` in `app.js`; change them and the rankings and the budget plate follow.

The ranking is value per rupee (`nutrient / price`), shown as nutrient per Rs 10 so it stays readable. The plate suggestion is a greedy pick: best value first, up to three dishes, stop at the budget. It is a suggestion, not an optimum.

Ratings are stored in `localStorage`, per dish per day. There is no server, so no other student sees your rating. A shared tally would need a backend (a free Supabase table would do it) and is not in this build.

## Data model

```js
{ id: 'tue-rajma', name: 'Rajma chawal', veg: true, price: 45,
  protein: 13.0, iron: 3.4, fibre: 7.5, kcal: 470 }
```

Adding a dish is one object in the right weekday array. Nothing else needs to change.
