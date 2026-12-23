import { rng, normal, normCdf, expectedMax } from '../lib/stats.js'
import { nf } from '../lib/plot.js'
const pv = p => p < .001 ? '< 0.001' : nf(3)(p)
export default {
  seeded: true,
  controls: [
    { id: 'N', label: 'Strategies tested', min: 5, max: 1000, step: 5, value: 200, fmt: nf() },
    { id: 'T', label: 'Backtest years', min: 1, max: 30, step: 1, value: 5, fmt: nf() },
    { id: 'rho', label: 'Correlation between them', min: 0, max: .95, step: .05, value: 0, fmt: nf(2) }],
  charts: ['Annualized Sharpe of strategies whose true Sharpe is zero'],
  run({ N, T, rho }, seed) {
    const z = normal(rng(seed)), se = 1 / Math.sqrt(T), f = z(), sr = Array.from({ length: N }, () => se * (Math.sqrt(rho) * f + Math.sqrt(1 - rho) * z()))
    const best = Math.max(...sr), em = se * Math.sqrt(1 - rho) * expectedMax(N), p1 = normCdf(-best / se), lim = 4.5 * se, bw = lim / 22, bins = new Map()
    for (const s of sr) { const b = Math.round(s / bw); bins.set(b, (bins.get(b) ?? 0) + 1) }
    return {
      stats: [['Best Sharpe', nf(2)(best), 1], ['Best expected by luck', nf(2)(em)], ['Naive p-value', pv(p1)], ['Šidák p-value', pv(-Math.expm1(N * Math.log1p(-p1))), 1], ['"Significant" at 5%', nf()(sr.filter(s => s > 1.6449 * se).length)]],
      plots: [{ h: 320, x: [-lim, lim], y: [0, Math.max(...bins.values()) * 1.18], xf: nf(1), xl: 'Annualized Sharpe', yl: 'strategies', marks: [
        { t: 'bars', bw, pts: [...bins].map(([b, m]) => [b * bw, m]) }, { t: 'rule', x: 0, w: 1.5 }, { t: 'rule', x: em, w: 1.5, dash: 1 }, { t: 'rule', x: best, c: 'red', w: 3 },
        { t: 'text', x: best, y: 'top', dx: best > em ? 6 : -6, a: best > em ? 'start' : 'end', c: 'red', s: 'best' }, { t: 'text', x: em, y: 'top', dx: best > em ? -6 : 6, a: best > em ? 'end' : 'start', s: 'expected' }] }]
    }
  }
}
