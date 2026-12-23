import { mean, std, sorted, normPdf, normCdf, tPdf, tCdf, tInv } from '../lib/stats.js'
import { nf } from '../lib/plot.js'
import { vti } from '../lib/data.js'
const few = v => v >= 10 ? nf()(v) : v >= .1 ? nf(1)(v) : v >= .001 ? nf(3)(v) : '< 0.001'
export default {
  load: async () => { const { r } = await vti(), m = mean(r), s = std(r); return sorted(r.map(x => (x - m) / s)) },
  controls: [
    { id: 'v', label: 'Degrees of freedom ν', min: 2.1, max: 30, step: .1, value: 4, fmt: nf(1) },
    { id: 'k', label: 'Tail threshold (σ)', min: 2, max: 8, step: .5, value: 4, fmt: v => '−' + nf(1)(v) + 'σ' }],
  charts: ['Density of standardized VTI daily returns, log scale', 'QQ plot: VTI quantiles against Student t quantiles'],
  run({ v, k }, _, z) {
    const n = z.length, c = Math.sqrt(v / (v - 2)), bw = .4, bins = new Map()       // t rescaled to unit variance
    for (const x of z) { const b = Math.round(x / bw); bins.set(b, (bins.get(b) ?? 0) + 1) }
    const grid = Array.from({ length: 221 }, (_, i) => -11 + i / 10), qq = []
    for (let i = 0; i < n; i += (i < 150 || i >= n - 150) ? 1 : 60) qq.push([tInv((i + .5) / n, v) / c, z[i]])
    const obs = z.findIndex(x => x >= -k)
    return {
      stats: [[`VTI days below −${nf(1)(k)}σ`, nf()(obs), 1], ['Expected, Normal', few(n * normCdf(-k))], [`Expected, t(${nf(1)(v)})`, few(n * tCdf(-k * c, v))], ['Excess kurtosis of the t', v > 4 ? nf(1)(6 / (v - 4)) : 'infinite']],
      plots: [
        { h: 320, x: [-11, 11], y: [1e-5, 1], logY: true, xl: 'standard deviations', yf: v => v === 1 ? '1' : nf(Math.round(-Math.log10(v)))(v), marks: [
          { t: 'bars', bw, pts: [...bins].map(([b, m]) => [b * bw, m / n / bw]) }, { t: 'line', w: 2, dash: 1, pts: grid.map(x => [x, normPdf(x)]) }, { t: 'line', w: 2.5, c: 'red', pts: grid.map(x => [x, tPdf(x * c, v) * c]) },
          { t: 'text', x: 3.6, y: 1.5e-3, s: 'Normal', dx: 4, dy: -30 }, { t: 'text', x: 6, y: tPdf(6 * c, v) * c, dy: -12, c: 'red', s: 'Student t' }] },
        { h: 320, x: [-11, 11], y: [-11, 11], xl: 'theoretical quantile', yl: 'observed quantile', marks: [{ t: 'line', c: 'mute', dash: 1, pts: [[-11, -11], [11, 11]] }, { t: 'dots', c: 'red', r: 2.2, pts: qq }] }]
    }
  }
}
