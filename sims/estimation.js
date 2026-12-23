import { rng, normal } from '../lib/stats.js'
import { nf, pf } from '../lib/plot.js'
export default {
  seeded: true,
  controls: [
    { id: 'mu', label: 'True premium μ', min: .01, max: .15, step: .005, value: .06, fmt: pf(1) },
    { id: 'sig', label: 'Volatility σ', min: .05, max: .5, step: .01, value: .19, fmt: pf() },
    { id: 'T', label: 'Years of data', min: 1, max: 100, step: 1, value: 25, fmt: nf() }],
  charts: ['100 possible histories of the same asset: 95% interval for μ'],
  run({ mu, sig, T }, seed) {
    const z = normal(rng(seed)), se = sig / Math.sqrt(T), ok = [], miss = [], dots = []
    let zero = 0
    for (let i = 0; i < 100; i++) { const m = mu + se * z(), a = m - 1.96 * se, b = m + 1.96 * se; (a <= mu && mu <= b ? ok : miss).push([a, b, i + 1]); dots.push([m, i + 1]); if (a <= 0 && b >= 0) zero++ }
    const w = 4.6 * se
    return {
      stats: [['Standard error σ/√T', pf(1)(se), 1], ['Years until t = 2', nf()((2 * sig / mu) ** 2), 1], ['Intervals containing μ', ok.length + ' of 100'], ['Intervals containing zero', zero + ' of 100']],
      plots: [{ h: 420, x: [Math.min(mu - w, -.01), mu + w], y: [0, 101], xf: pf(), yl: 'history', marks: [
        { t: 'seg', pts: ok, c: 'mute', w: 1.5 }, { t: 'seg', pts: miss, c: 'red', w: 2.5 }, { t: 'dots', pts: dots, r: 1.6 }, { t: 'rule', x: mu, w: 2 }, { t: 'rule', x: 0, dash: 1, w: 1 }] }]
    }
  }
}
