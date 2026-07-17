# MathTools

Fast, private math tools in the browser. Part of the Swiftener suite — [math.swiftener.com](https://math.swiftener.com).

## Run locally

```bash
npm install
PORT=3006 npm start
```

Open:

- [http://localhost:3006/](http://localhost:3006/) — unit converter
- [http://localhost:3006/calculator.html](http://localhost:3006/calculator.html) — scientific calculator
- [http://localhost:3006/tools.html](http://localhost:3006/tools.html) — math toolbox
- [http://localhost:3006/reference.html](http://localhost:3006/reference.html) — formula & concept reference

Override bind address with `HOST` (default `0.0.0.0`) and `PORT` (default `3000` if unset).

Health check: `GET /healthz` → `ok`.

From the platform root:

```bash
npm run dev:math
```

## Features

### Unit converter
- Categories: Length, Mass, Temperature, Volume, Area, Speed, Time, Digital Storage, Energy, Pressure, Angle
- Live conversion on every keystroke (client-side only)
- Swap units, copy result, formula / factor note, popular conversion chips
- Light/dark theme and last category/units remembered in `localStorage`

### Scientific calculator
- Expression evaluation with operator precedence (no `eval`)
- DEG/RAD trig, 2nd functions, factorial, roots, logs, memory, Ans
- Keyboard support and persistent calculation history

### Math toolbox
- Searchable, categorized workbench of small calculators and solvers
- Categories: Algebra, Geometry, Trigonometry, Statistics, Probability, Number theory, Finance, Matrices
- Client-side only; search/category filters persist in `localStorage`

### Formula & concept reference
- Searchable catalog of formulas, laws, identities, theorems, constants, and concepts
- **30 fields of study** spanning mathematics, physics, chemistry, biology, astronomy, earth science, engineering, finance, computer science, and information theory
- 600+ entries with formulas, variable glossaries, notes, tags, and related links
- Filters by field and entry type; copy formula/entry; runs entirely in-browser
- Regenerate data: `npm run build:reference` (Python 3)

> Exhaustive coverage of *every* published formula in every discipline is impossible; the catalog is a broad working reference and continues to grow via `scripts/build_reference_data.py`.

## Structure

```
server.js
scripts/
  build_reference_data.py   # generates public/data/reference.{js,json}
  generate-reference.js     # npm wrapper
public/
  index.html / convert.js / app.js
  calculator.html / .css / .js
  tools.html / .css / .js
  reference.html / .css / reference-app.js
  data/reference.js         # MATHTOOLS_REFERENCE catalog
  styles.css / theme.js
test/
```

## Tests

```bash
npm test
```
