import { rng, normPdf } from '../lib/stats.js'
import { nf } from '../lib/plot.js'
const big = v => v >= 1000 ? nf()(v) : v >= .01 ? nf(2)(v) : '< 0.01'
export default {
  seeded: true,
  controls: [
    { id: 'k', label: 'Number of steps n', min: 2, max: 12, step: 1, value: 6, fmt: k => nf()(2 ** k) },
    { id: 'H', label: 'Step size Δt^H, exponent H', min: .3, max: 1, step: .05, value: .5, fmt: nf(2) }],
  charts: ['30 walks over T = 1', 'Endpoint of 1,500 walks against N(0, 1)'],
  run({ k, H }, seed) {
    const n = 2 ** k, a = n ** -H, u = rng(seed), paths = [], N = 1500, every = Math.max(1, n / 512), m = Math.max(1, Math.round(.25 / (2 * a))), bw = 2 * a * m, bins = new Map()
    let ss = 0
    for (let w = 0; w < N; w++) {
      let s = 0; const p = w < 30 ? [[0, 0]] : null
      for (let i = 1; i <= n; i++) { s += u() < .5 ? -1 : 1; if (p && i % every === 0) p.push([i / n, s * a]) }
      if (p) paths.push(p)
      ss += (s * a) ** 2
      const b = Math.floor((s + n) / 2 / m); bins.set(b, (bins.get(b) ?? 0) + 1)
    }
    const v = n * a * a, grid = Array.from({ length: 141 }, (_, i) => -3.5 + i / 20)
    return {
      stats: [['Step size', a >= .001 ? nf(3)(a) : '< 0.001'], ['Variance at T, theory', big(v), 1], ['Variance at T, simulated', big(ss / N)], ['Distance travelled', big(n * a)], ['Quadratic variation', big(v), 1]],
      plots: [
        { h: 340, x: [0, 1], y: [-3.5, 3.5], xf: nf(1), xl: 'time', marks: [...paths.slice(1).map(pts => ({ t: 'line', pts, c: 'soft', w: 1 })), { t: 'line', pts: paths[0], c: 'red', w: 2 }] },
        { h: 280, x: [-3.5, 3.5], y: [0, .6], yf: nf(1), xl: 'S(T)', marks: [
          { t: 'bars', bw, pts: [...bins].map(([b, c]) => [(2 * (b * m + (m - 1) / 2) - n) * a, c / N / bw]) }, { t: 'line', w: 2.5, c: 'red', pts: grid.map(x => [x, normPdf(x)]) }] }]
    }
  }
}
