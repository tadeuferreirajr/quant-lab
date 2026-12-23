import { rng, normal, normCdf } from '../lib/stats.js'
import { nf, pf } from '../lib/plot.js'
export default {
  seeded: true,
  controls: [
    { id: 'mu', label: 'Arithmetic return μ', min: 0, max: .2, step: .005, value: .08, fmt: pf(1) },
    { id: 'sig', label: 'Volatility σ', min: .05, max: .8, step: .01, value: .4, fmt: pf() },
    { id: 'T', label: 'Horizon (years)', min: 1, max: 40, step: 1, value: 30, fmt: nf() }],
  charts: ['60 paths of 1 unit invested, log scale'],
  run({ mu, sig, T }, seed) {
    const z = normal(rng(seed)), g = mu - sig ** 2 / 2, n = 120, dt = T / n, paths = []
    for (let k = 0; k < 60; k++) { let x = 0; const p = [[0, 1]]; for (let i = 1; i <= n; i++) { x += g * dt + sig * Math.sqrt(dt) * z(); p.push([i * dt, Math.exp(x)]) } paths.push(p) }
    const s = 2.3 * sig * Math.sqrt(T), curve = r => [[0, 1], [T, Math.exp(r * T)]]
    const hi = Math.max(Math.exp(g * T + s), Math.exp(mu * T) * 1.5), lo = Math.min(Math.exp(g * T - s), .7)
    return {
      stats: [['Drag σ²/2', pf(1)(sig ** 2 / 2) + '/yr'], ['Median growth μ − σ²/2', pf(1)(g) + '/yr', 1], ['Mean at T', nf(2)(Math.exp(mu * T)) + '×'], ['Median at T', nf(2)(Math.exp(g * T)) + '×', 1], ['P(losing money)', pf()(normCdf(-g * Math.sqrt(T) / sig))]],
      plots: [{ h: 360, x: [0, T], y: [lo, hi], logY: true, xl: 'years', yf: v => v >= 1 ? nf()(v) : nf(Math.ceil(-Math.log10(v) - 1e-9))(v), marks: [
        ...paths.map(pts => ({ t: 'line', pts, c: 'soft', w: 1 })), { t: 'line', pts: curve(mu), w: 2.5, dash: 1 }, { t: 'line', pts: curve(g), c: 'red', w: 3 },
        { t: 'text', x: T, y: Math.exp(mu * T), dx: -4, dy: -8, a: 'end', s: 'mean' }, { t: 'text', x: T, y: Math.exp(g * T), dx: -4, dy: 18, a: 'end', c: 'red', s: 'median' }] }]
    }
  }
}
