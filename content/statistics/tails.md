On March 16, 2020, VTI fell 11.4%, a 10-standard-deviation event. Under the Normal distribution, that should not happen even once in the age of the universe. The problem is not the market; it is the model.

## Simulation

Look for the ν that tracks the bars. Then compare, at the −4σ threshold, what was observed with what each model expects.

<div data-sim="tails"></div>

## Student's t

$$f_\nu(x)\propto\left(1+\frac{x^2}{\nu}\right)^{-\frac{\nu+1}{2}}\;\Rightarrow\;P(|X|>x)\sim C\,x^{-\nu}$$

The Normal density decays like $e^{-x^2/2}$. The t decays like a power, and that limits which moments exist: $\mathbb E|X|^k<\infty$ only if $k<\nu$.

- $\nu\le2$: infinite variance. Sample volatility estimates nothing.
- $\nu\le4$: infinite kurtosis. Sample kurtosis is finite, but it grows with the sample and does not converge.

The variance of the standard t is $\nu/(\nu-2)$, not 1. Comparing the t with the Normal without rescaling is a frequent error.

## Maximum likelihood fit

```python
import numpy as np, pandas as pd
from scipy import stats

p = pd.read_csv("data/vti.csv", index_col="date", parse_dates=True)["close"]
r = np.log(p).diff().dropna()

nu, loc, scale = stats.t.fit(r)
z = (r - r.mean()) / r.std()
print(f"ν = {nu:.2f}, sample excess kurtosis = {stats.kurtosis(r):.1f}")
print(f"days below −4σ: {(z < -4).sum()}; Normal expects {len(z) * stats.norm.cdf(-4):.2f}")

aic = lambda ll, k: 2 * k - 2 * ll
print("AIC Normal", round(aic(stats.norm.logpdf(r, *stats.norm.fit(r)).sum(), 2)))
print("AIC t     ", round(aic(stats.t.logpdf(r, nu, loc, scale).sum(), 3)))
assert 2 < nu < 4
```

The fit gives $\nu\approx2.7$. Under this model the population kurtosis is infinite, so the sample value of 11.1 **should not be reported as an estimate** of anything.

One important caveat: this ν treats the data as i.i.d. and mixes calm periods with crises. Part of the tail comes from volatility changing over time. Estimators that look only at the tail, such as Hill's, usually give indices between 3 and 5 for equities.

## Exercise

Let $r=\sqrt V\,Z$, with $Z\sim N(0,1)$ independent of $V>0$. Show that $r$ has excess kurtosis whenever $V$ is not constant.

<details><summary>Solution</summary>

$\mathbb E[r^2]=\mathbb E[V]$ and $\mathbb E[r^4]=3\,\mathbb E[V^2]$. Then

$$\frac{\mathbb E[r^4]}{\mathbb E[r^2]^2}-3=3\,\frac{\operatorname{Var}(V)}{\mathbb E[V]^2}>0$$

Uncertain volatility is enough to generate excess kurtosis, with no jumps and with Gaussian shocks. Student's t is the case where $V$ follows an inverse gamma.

</details>

## Sources

- Ruppert & Matteson, chs. 4 (*Exploratory Data Analysis*) and 5 (*Modeling Univariate Distributions*).
- Cont (2001), *Empirical properties of asset returns: stylized facts and statistical issues*.
