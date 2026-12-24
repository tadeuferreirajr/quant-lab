"""Generates tests/ref.json with scipy reference values."""
import json, numpy as np
from scipy import stats as s, integrate
emax = lambda N: integrate.quad(lambda x: x * N * s.norm.pdf(x) * s.norm.cdf(x) ** (N - 1), -10, 12)[0]
def bs(S, K, T, r, v, sign):  # discounted payoff integrated over the lognormal, independent of the closed form
    m, q = np.log(S) + (r - v * v / 2) * T, v * T**.5
    z0 = (np.log(K) - m) / q
    a, b = (z0, 40) if sign > 0 else (-40, z0)
    pts = [p for p in (0, q) if a < p < b]
    return np.exp(-r * T) * integrate.quad(lambda z: sign * (np.exp(m + q * z) - K) * s.norm.pdf(z), max(a, -12), min(b, 12), epsabs=1e-13, epsrel=1e-12, limit=400)[0]
json.dump({
    "bs": [[*x, bs(*x)] for x in ((100, 105, .25, .04, .25, 1), (100, 105, .25, .04, .25, -1), (80, 100, 1, 0, .6, 1), (120, 100, .02, .1, .15, -1))],
    "normCdf": [[x, s.norm.cdf(x)] for x in (-8, -4, -1.96, 0, .5, 3)],
    "normInv": [[p, s.norm.ppf(p)] for p in (1e-6, .01, .5, .975, .999)],
    "tCdf": [[x, v, s.t.cdf(x, v)] for x in (-10, -3, -.2, 0, 2) for v in (2.1, 4, 30)],
    "tPdf": [[x, v, s.t.pdf(x, v)] for x in (-6, 0, 1.5) for v in (2.1, 4, 30)],
    "tInv": [[p, v, s.t.ppf(p, v)] for p in (1e-4, .05, .7) for v in (2.1, 4, 30)],
    "chi2": [[x, s.chi2.sf(x, 1)] for x in (.1, 3.84, 25)],
    "emax": [[N, emax(N)] for N in (20, 200, 1000)],
}, open("tests/ref.json", "w"), indent=1)
