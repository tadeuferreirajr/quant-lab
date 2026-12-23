import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as S from '../lib/stats.js'
import { backtest } from '../sims/var.js'
const ref = JSON.parse(readFileSync('tests/ref.json')), near = (a, b, tol = 1e-8) => assert.ok(Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b)) + 1e-14, `${a} != ${b}`)
for (const f of ['normCdf', 'normInv', 'tCdf', 'tPdf', 'tInv']) test(f, () => ref[f].forEach(r => near(S[f](...r.slice(0, -1)), r.at(-1))))
test('chi2', () => ref.chi2.forEach(([x, y]) => near(S.chi2sf1(x), y)))
test('expectedMax: approximation within 2% of the exact value', () => ref.emax.forEach(([N, y]) => near(S.expectedMax(N), y, .02)))
test('normal(): moments', () => { const z = S.normal(S.rng(1)), a = Array.from({ length: 2e5 }, z); near(S.std(a), 1, .01); assert.ok(Math.abs(S.mean(a)) < .01) })
const r = S.logReturns(readFileSync('data/vti.csv', 'utf8').trim().split('\n').slice(1).map(l => +l.split(',')[1]))
test('VaR has no look-ahead: changing the future leaves past limits intact', () => {
  for (const m of ['norm', 'hist', 'ewma']) { const f = r.slice(); f[3000] = -.5; const a = backtest(r, m, .99, 250), b = backtest(f, m, .99, 250); for (let i = 0; i <= 3000 - a.START; i++) assert.equal(a.v[i], b.v[i]); assert.notEqual(a.v[3001 - a.START], b.v[3001 - a.START]) }
})
test('incremental VaR = direct computation', () => {
  const { v, START } = backtest(r, 'hist', .99, 250), w = backtest(r, 'norm', .99, 250).v
  for (const i of [START, 2500, r.length - 1]) { const a = r.slice(i - 250, i); near(v[i - START], S.quantile(a, .01), 1e-9); near(w[i - START], S.mean(a) + S.std(a) * S.normInv(.01), 1e-6) }
})
test('kupiec/christoffersen', () => { near(S.kupiec(10, 1000, .01), 1, 1e-6); assert.ok(S.kupiec(30, 1000, .01) < 1e-5); const h = Array(1000).fill(0); for (let i = 500; i < 520; i++) h[i] = 1; assert.ok(S.christoffersen(h) < 1e-10) })
