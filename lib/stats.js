// Pure functions, no DOM. Validated against scipy in tests/stats.test.js
export const rng = seed => () => {            // mulberry32
  seed = (seed + 0x6D2B79F5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const normal = u => () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u())

export const sum = a => { let s = 0; for (const x of a) s += x; return s }
export const mean = a => sum(a) / a.length
export const std = a => { const m = mean(a); let s = 0; for (const x of a) s += (x - m) ** 2; return Math.sqrt(s / (a.length - 1)) }
export const quantileSorted = (s, p) => { const h = (s.length - 1) * p, i = Math.floor(h); return s[i] + (h - i) * ((s[i + 1] ?? s[i]) - s[i]) }
export const sorted = a => Float64Array.from(a).sort()
export const quantile = (a, p) => quantileSorted(sorted(a), p)
export const logReturns = p => p.slice(1).map((x, i) => Math.log(x / p[i]))
export const acf = (a, K) => {
  const m = mean(a), d = a.map(x => x - m), v = sum(d.map(x => x * x)), out = []
  for (let k = 1; k <= K; k++) { let s = 0; for (let i = k; i < d.length; i++) s += d[i] * d[i - k]; out.push(s / v) }
  return out
}

export const normPdf = x => Math.exp(-(x ** 2) / 2) / Math.sqrt(2 * Math.PI)
export const lnGamma = x => {                 // Lanczos
  const c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]
  if (x < .5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x)
  x--; let a = .99999999999980993; const t = x + 7.5
  c.forEach((v, i) => a += v / (x + i + 1))
  return .5 * Math.log(2 * Math.PI) + (x + .5) * Math.log(t) - t + Math.log(a)
}
// Upper regularized incomplete gamma Q(a,x); gives the normal tail with relative precision
const gammaQ = (a, x) => {
  if (x <= 0) return 1
  const f = Math.exp(-x + a * Math.log(x) - lnGamma(a))
  if (x < a + 1) { let s = 1 / a, d = s, n = a; do { d *= x / ++n; s += d } while (d > s * 1e-16); return 1 - s * f }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d
  for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = 1 / (an * d + b); c = b + an / c; const q = d * c; h *= q; if (Math.abs(q - 1) < 1e-15) break }
  return f * h
}
export const normCdf = x => { const q = gammaQ(.5, x * x / 2) / 2; return x < 0 ? q : 1 - q }
export const chi2sf1 = x => gammaQ(.5, x / 2)
export const normInv = p => {                 // bisection + Newton
  if (p <= 0) return -Infinity; if (p >= 1) return Infinity
  let lo = -40, hi = 40
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; normCdf(m) < p ? lo = m : hi = m }
  const x = (lo + hi) / 2; return x - (normCdf(x) - p) / normPdf(x)
}
const betaCF = (a, b, x) => {
  let c = 1, d = 1 / (1 - (a + b) * x / (a + 1)), h = d
  for (let m = 1; m < 500; m++) {
    let n = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m))
    d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c
    n = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))
    d = 1 / (1 + n * d); c = 1 + n / c; const q = d * c; h *= q
    if (Math.abs(q - 1) < 1e-14) break
  }
  return h
}
export const betaInc = (a, b, x) => {
  if (x <= 0) return 0; if (x >= 1) return 1
  const f = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  return x < (a + 1) / (a + b + 2) ? f * betaCF(a, b, x) / a : 1 - f * betaCF(b, a, 1 - x) / b
}
export const tPdf = (x, v) => Math.exp(lnGamma((v + 1) / 2) - lnGamma(v / 2) - (v + 1) / 2 * Math.log(1 + x * x / v)) / Math.sqrt(v * Math.PI)
export const tCdf = (x, v) => { const q = betaInc(v / 2, .5, v / (v + x * x)) / 2; return x < 0 ? q : 1 - q }
export const tInv = (p, v) => {
  let lo = -1e4, hi = 1e4
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; tCdf(m, v) < p ? lo = m : hi = m }
  return (lo + hi) / 2
}
// E[max] of N independent standard normals (Bailey & López de Prado, 2014)
export const expectedMax = N => { const g = .5772156649015329; return (1 - g) * normInv(1 - 1 / N) + g * normInv(1 - 1 / (N * Math.E)) }

const xlogy = (x, y) => x === 0 ? 0 : x * Math.log(y)
export const kupiec = (x, n, p) => {          // unconditional coverage
  const q = x / n, lr = 2 * (xlogy(n - x, 1 - q) + xlogy(x, q) - xlogy(n - x, 1 - p) - xlogy(x, p))
  return chi2sf1(Math.max(0, lr))
}
export const christoffersen = hits => {       // independence of breaches
  const n = [[0, 0], [0, 0]]
  for (let i = 1; i < hits.length; i++) n[hits[i - 1]][hits[i]]++
  const [[a, b], [c, d]] = n, p0 = b / (a + b), p1 = c + d ? d / (c + d) : 0, p = (b + d) / (a + b + c + d)
  const lr = 2 * (xlogy(a, 1 - p0) + xlogy(b, p0) + xlogy(c, 1 - p1) + xlogy(d, p1) - xlogy(a + c, 1 - p) - xlogy(b + d, p))
  return chi2sf1(Math.max(0, lr))
}

// Black-Scholes, European option, no dividends. sign: 1 call, -1 put. T in years.
export const blackScholes = (S, K, T, r, s, sign = 1) => {
  const q = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r + s * s / 2) * T) / q, d2 = d1 - q, D = Math.exp(-r * T), N = x => normCdf(sign * x)
  return {
    price: sign * (S * N(d1) - K * D * N(d2)), delta: sign * N(d1), gamma: normPdf(d1) / (S * q), vega: S * normPdf(d1) * Math.sqrt(T),
    theta: -S * normPdf(d1) * s / (2 * Math.sqrt(T)) - sign * r * K * D * N(d2), pITM: N(d2)
  }
}
