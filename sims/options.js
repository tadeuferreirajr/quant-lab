import { rng, normal, blackScholes } from '../lib/stats.js'
import { nf, pf } from '../lib/plot.js'
const M = 20000, SHOWN = 80
export default {
  seeded: true,
  controls: [
    { id: 'pos', label: 'Position', options: [['1,1', 'Buy a call'], ['-1,1', 'Sell a call'], ['1,-1', 'Buy a put'], ['-1,-1', 'Sell a put']] },
    { id: 'S', label: 'Stock price', min: 50, max: 150, step: 1, value: 100, fmt: nf() },
    { id: 'K', label: 'Strike', min: 50, max: 150, step: 1, value: 105, fmt: nf() },
    { id: 'd', label: 'Days to expiry', min: 1, max: 365, step: 1, value: 90, fmt: nf() },
    { id: 's', label: 'Volatility', min: .05, max: 1, step: .01, value: .25, fmt: pf() },
    { id: 'r', label: 'Interest rate', min: 0, max: .15, step: .005, value: .04, fmt: pf(1) }],
  charts: ['Profit or loss by stock price', '80 simulated paths, with those that finish in the money in red'],
  run({ pos, S, K, d, s, r }, seed) {
    const [side, sign] = pos.split(',').map(Number), T = d / 365, o = blackScholes(S, K, T, r, s, sign), z = normal(rng(seed)), pay = x => Math.max(0, sign * (x - K))
    const m = (r - s * s / 2), n = Math.min(d, 90), dt = T / n, itm = [], otm = []
    let a = 0, b = 0
    for (let i = 0; i < M; i++) { const y = Math.exp(-r * T) * pay(S * Math.exp(m * T + s * Math.sqrt(T) * z())); a += y; b += y * y }
    const mc = a / M, se = Math.sqrt((b / M - mc * mc) / M)
    for (let i = 0; i < SHOWN; i++) { let x = Math.log(S); const p = [[0, S]]; for (let j = 1; j <= n; j++) { x += m * dt + s * Math.sqrt(dt) * z(); p.push([j * dt * 365, Math.exp(x)]) } (pay(p[n][1]) > 0 ? itm : otm).push(p) }
    const w = Math.max(.12, Math.min(.75, 3 * s * Math.sqrt(T))), lo = Math.min(S, K) * (1 - w), hi = Math.max(S, K) * (1 + w), xs = [...Array.from({ length: 161 }, (_, i) => lo + (hi - lo) * i / 160), K].sort((p, q) => p - q)
    const end = xs.map(x => [x, side * (pay(x) - o.price)]), now = xs.map(x => [x, side * (blackScholes(x, K, T, r, s, sign).price - o.price)]), ys = [...end, ...now].map(p => p[1]), pad = Math.max(.5, (Math.max(...ys) - Math.min(...ys)) * .08)
    const f = nf(2), u = side * o.vega / 100, th = side * o.theta / 365
    return {
      stats: [['Black-Scholes price', f(o.price), 1], ['Simulated price', `${f(mc)} ± ${f(1.96 * se)}`], ['Breakeven at expiry', f(K + sign * o.price)], ['Chance of exercise', pf()(o.pITM)], ['Delta', f(side * o.delta)], ['Gamma', nf(3)(side * o.gamma)], ['Vega, per vol point', f(u)], ['Theta, per day', nf(3)(th)]],
      plots: [
        { h: 340, x: [lo, hi], y: [Math.min(...ys) - pad, Math.max(...ys) + 2.8 * pad], xl: 'stock price', marks: [
          { t: 'rule', y: 0, w: 1 }, { t: 'rule', x: S, c: 'mute', dash: 1, w: 1.5 }, { t: 'line', pts: end, w: 2.5 }, { t: 'line', pts: now, c: 'red', w: 2.5 },
          { t: 'text', x: S, y: 'top', dx: 6, c: 'mute', s: 'stock today' }, { t: 'text', x: lo, y: 'top', dx: 6, s: 'at expiry' }, { t: 'text', x: lo, y: 'top', dx: 6, dy: 18, c: 'red', s: 'today' }] },
        { h: 340, x: [0, d], y: [lo, hi], xf: nf(d < 4 ? 1 : 0), xl: 'days', marks: [
          ...otm.map(pts => ({ t: 'line', pts, c: 'soft', w: 1 })), ...itm.map(pts => ({ t: 'line', pts, c: 'red', w: 1 })), { t: 'rule', y: K, w: 2, dash: 1 }, { t: 'text', x: 0, y: K, dx: 6, dy: -7, s: 'strike' }] }]
    }
  }
}
