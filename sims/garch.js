import { rng, normal, acf } from '../lib/stats.js'
import { nf, pf } from '../lib/plot.js'
import { vti } from '../lib/data.js'
const K = 60, sq = a => a.map(x => x * x)
export default {
  seeded: true,
  load: async () => { const { r } = await vti(); return acf(sq(r), K) },
  controls: [
    { id: 'a', label: 'Reaction α', min: 0, max: .3, step: .01, value: .1, fmt: nf(2) },
    { id: 'p', label: 'Persistence α + β', min: .3, max: .995, step: .005, value: .98, fmt: nf(3) }],
  charts: ['2,500 simulated daily returns', 'Autocorrelation by lag (days)'],
  run({ a, p }, seed, real) {
    a = Math.min(a, p); const b = p - a, s2 = .012 ** 2, w = s2 * (1 - p), z = normal(rng(seed)), r = []
    let h = s2
    for (let i = -500; i < 2500; i++) { const e = Math.sqrt(h) * z(); if (i >= 0) r.push(e); h = w + a * e * e + b * h }
    const den = 1 - p * p - 2 * a * a, lim = Math.max(.05, ...r.map(Math.abs)) * 1.05, A = acf(r, K), B = acf(sq(r), K), pts = x => x.map((y, i) => [i + 1, y]), band = 1.96 / Math.sqrt(2500)
    return {
      stats: [['β', nf(2)(b)], ['Shock half-life', nf(1)(Math.log(.5) / Math.log(p)) + ' days', 1], ['Long-run volatility', pf(1)(Math.sqrt(s2 * 252))], ['Theoretical kurtosis', den > 0 ? nf(1)(3 * (1 - p * p) / den) : 'infinite', 1]],
      plots: [
        { h: 240, x: [0, 2500], y: [-lim, lim], yf: pf(), xl: 'day', marks: [{ t: 'needles', pts: pts(r), w: 1 }] },
        { h: 300, x: [0, K + 1], y: [-.1, .5], yf: nf(1), xl: 'lag', marks: [
          { t: 'rule', y: 0, w: 1 }, { t: 'rule', y: band, c: 'mute', dash: 1, w: 1 }, { t: 'rule', y: -band, c: 'mute', dash: 1, w: 1 }, { t: 'needles', pts: pts(A), w: 3, c: 'mute' }, { t: 'line', pts: pts(B), c: 'red', w: 2.5 }, { t: 'line', pts: pts(real), w: 1.5 },
          { t: 'text', x: K, y: .47, a: 'end', s: 'VTI r²' }, { t: 'text', x: K, y: .43, a: 'end', c: 'red', s: 'simulated r²' }, { t: 'text', x: K, y: .39, a: 'end', c: 'mute', s: 'simulated r' }] }]
    }
  }
}
