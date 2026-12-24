# Quant Lab

Interactive quantitative finance course: simulations, derivations, Python code and solved exercises. Static site, no build step, no server.

## Run locally

```bash
python3 -m http.server 8000   # open http://localhost:8000
npm test                      # site statistics against scipy
python3 tests/test_lessons.py # runs the Python in every lesson
```

## Structure

| Path | Contents |
|---|---|
| `content/catalog.json` | Tracks, anchor books and lessons in study order (those without `file` are planned) |
| `content/<track>/*.md` | Lessons in Markdown with LaTeX |
| `sims/*.js` | One simulation per file |
| `lib/` | Statistics, charts and the simulation frame |
| `data/vti.csv` | VTI adjusted close, 2001 to 2026 (Yahoo Finance) |
| `vendor/` | KaTeX and markdown-it, pinned versions |

Educational material. Not investment advice.
