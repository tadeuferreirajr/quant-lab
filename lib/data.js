import { logReturns } from './stats.js'
let cache
export const vti = () => cache ??= fetch('data/vti.csv').then(r => { if (!r.ok) throw Error('data/vti.csv: ' + r.status); return r.text() }).then(t => {
  const rows = t.trim().split(/\r?\n/).slice(1).map(l => l.split(','))
  const r = logReturns(rows.map(x => +x[1])), dates = rows.slice(1).map(x => x[0])
  const years = dates.map(d => +d.slice(0, 4) + (+d.slice(5, 7) - 1) / 12 + (+d.slice(8) - 1) / 365)
  return { r, dates, years }
})
