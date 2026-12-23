Test enough useless strategies and one of them will look excellent. Without knowing **how many** were tried, a backtest Sharpe ratio cannot be interpreted.

## Simulation

No strategy here has any skill. Even so, look at the best Sharpe and compare the naive p-value with the corrected one.

<div data-sim="multiple-testing"></div>

## The maximum of N trials

With a true Sharpe of zero, $\widehat{SR}\approx N(0,1/T)$ in annualized terms. For $N$ independent trials,

$$\mathbb E\Big[\max_i\widehat{SR}_i\Big]\approx\frac{1}{\sqrt T}\left[(1-\gamma)\,\Phi^{-1}\!\Big(1-\tfrac1N\Big)+\gamma\,\Phi^{-1}\!\Big(1-\tfrac1{Ne}\Big)\right]$$

with $\gamma\approx0.577$. The maximum grows roughly like $\sqrt{2\ln N/T}$: slowly in $N$, but without bound.

## Corrections

| Method | Controls | Rejects if |
|---|---|---|
| Bonferroni | P(any false positive) | $p_i\le\alpha/N$ |
| Šidák | The same, under independence | $p_i\le1-(1-\alpha)^{1/N}$ |
| Benjamini-Hochberg | Expected share of false discoveries | $p_{(k)}\le\alpha k/N$ |

Raise the correlation in the simulation. The effective number of trials falls, and Šidák, computed as if they were independent, becomes too conservative.

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
N, T = 200, 5
r = rng.normal(0, 0.01, (T * 252, N))
sr = r.mean(0) / r.std(0, ddof=1) * 252**0.5
p = stats.norm.sf(sr * T**0.5)

def bh(p, a=0.05):
    s = np.sort(p)
    k = np.flatnonzero(s <= a * np.arange(1, len(p) + 1) / len(p))
    return 0 if k.size == 0 else k[-1] + 1

print(f"best Sharpe {sr.max():.2f}")
print(f"naive {(p < 0.05).sum()}  Bonferroni {(p < 0.05 / N).sum()}  BH {bh(p)}")
```

No correction fixes a **wrong count**. Every parameter you tuned, asset you dropped and period you chose is a trial, including the ones you did not write down.

## Exercise

You tested 45 independent variations on 5 years of data, and the best had a Sharpe of 1.0. What should you conclude?

<details><summary>Solution</summary>

The term in brackets is 2.24 for $N=45$, and $2.24/\sqrt5\approx1.0$. The result is exactly what **zero skill** would be expected to produce.

The naive p-value is $P(Z>\sqrt5)=1.3\%$. The Šidák one is $1-(1-0.0127)^{45}\approx44\%$.

</details>

## Sources

- Bailey & López de Prado (2014), *The Deflated Sharpe Ratio*.
- Harvey, Liu & Zhu (2016), *… and the Cross-Section of Expected Returns*.
- Lo (2002), *The Statistics of Sharpe Ratios*.
