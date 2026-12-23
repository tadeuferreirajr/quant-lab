import { mean, std, normInv, quantileSorted, kupiec, christoffersen } from '../lib/stats.js'
import { nf, pf } from '../lib/plot.js'
import { vti } from '../lib/data.js'
const pv = p => p < .001 ? '< 0.001' : nf(3)(p)
const at = (s, x) => { let a = 0, b = s.length; while (a < b) { const m = a + b >> 1; s[m] < x ? a = m + 1 : b = m } return a }
// VaR for day i uses only returns up to i−1
export function backtest(r, method, conf, W) {
  const q = 1 - conf, zq = normInv(q), START = 1000, v = [], hits = [], win = r.slice(START - W, START).sort((a, b) => a - b)
  let s1 = 0, s2 = 0, ew = std(r.slice(0, 250)) ** 2
  for (let i = START - W; i < START; i++) { s1 += r[i]; s2 += r[i] ** 2 }
  for (let i = 250; i < START; i++) ew = .94 * ew + .06 * r[i] ** 2
  for (let i = START; i < r.length; i++) {
    const m = s1 / W, sd = Math.sqrt((s2 - W * m * m) / (W - 1))
    const lim = method === 'hist' ? quantileSorted(win, q) : method === 'norm' ? m + sd * zq : Math.sqrt(ew) * zq
    v.push(lim); hits.push(r[i] < lim ? 1 : 0)
    const old = r[i - W]; s1 += r[i] - old; s2 += r[i] ** 2 - old ** 2; ew = .94 * ew + .06 * r[i] ** 2
    win.splice(at(win, old), 1); win.splice(at(win, r[i]), 0, r[i])
  }
  return { v, hits, START }
}
export default {
  load: vti,
  controls: [
    { id: 'm', label: 'Method', options: [['norm', 'Normal, rolling window'], ['hist', 'Historical, rolling window'], ['ewma', 'Normal, EWMA (no window)']] },
    { id: 'c', label: 'Confidence', min: .9, max: .995, step: .005, value: .99, fmt: pf(1) },
    { id: 'W', label: 'Window (days)', min: 100, max: 1000, step: 50, value: 250, fmt: nf() }],
  charts: ['VTI daily returns, VaR limit and breaches'],
  run({ m, c, W }, _, { r, years }) {
    const { v, hits, START } = backtest(r, m, c, W), x = hits.reduce((a, b) => a + b), n = hits.length, y = years.slice(START), R = r.slice(START), bad = []
    let loss = 0; hits.forEach((h, i) => { if (h) { bad.push([y[i], R[i]]); loss += R[i] } })
    return {
      stats: [['Breaches', nf()(x), 1], ['Expected', nf(1)(n * (1 - c))], ['Average loss on breaches', pf(1)(-loss / x)], ['Kupiec p-value', pv(kupiec(x, n, 1 - c)), 1], ['Independence p-value', pv(christoffersen(hits))]],
      plots: [{ h: 380, x: [y[0], y[n - 1]], y: [-.13, .13], xf: v => String(Math.round(v)), yf: pf(), marks: [
        { t: 'needles', pts: R.map((a, i) => [y[i], a]), c: 'soft', w: 1 }, { t: 'line', pts: v.map((a, i) => [y[i], a]), w: 1.5 }, { t: 'dots', pts: bad, c: 'red', r: 2.4 }] }]
    }
  }
}
