# Extending Quant Lab

The site is in English. New lesson = 1 Markdown file + 1 line in `content/catalog.json` + (optional) 1 file in `sims/`. `catalog.json` lists tracks in study order, grouped by `phase` and following the CQF module order (`module` is its number; primers and electives have none); a lesson without `file` is planned. Keep existing lesson `id`s: they are public URLs. No need to read `lib/` or `app.js`.

**Lesson** (`content/<track>/<file>.md`): opens with a paragraph stating the conclusion (no title, it comes from the catalog). Then `##` Simulation, derived math, Python, Exercise with `<details><summary>Solution</summary>` (blank line before and after the content), Sources with the anchor book's chapter. Formulas: `$...$` and `$$...$$`. Simulation: `<div data-sim="name"></div>`.

**Simulation** (`sims/<name>.js`): exports `{ controls, charts, seeded?, load?, run(p, seed, data) -> { stats: [[label, value, highlight?]], plots: [...] } }`. Simplest model: `sims/estimation.js`. Available marks are listed at the top of `lib/plot.js`.

**Rules**
- Every number quoted in the text must come from the lesson's code or from a test.
- Python with numpy, pandas and scipy only; paths from the root (`data/vti.csv`).
- A new statistical function in `lib/stats.js` needs a reference value in `tests/ref.py`.
- No look-ahead in backtests. State assumptions and limits.
- No long passages copied from books: explain in your own words and cite the chapter.
- The CQF only inspires the sequence: never use its lecture notes, labs, exams or logo.
- Clean screens, no superfluous explanatory notes.
- Before committing: `npm test && python3 tests/test_lessons.py`.
