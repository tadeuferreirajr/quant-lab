One year of data is enough to estimate volatility well. For expected returns, even a century is not enough. Many failures in portfolio optimization start with this asymmetry.

## Simulation

Each line is an alternative history of the same asset. Red marks the intervals that miss the true μ. Find how many years it takes for almost no interval to include zero.

<div data-sim="estimation"></div>

## Daily data does not help the mean

With i.i.d. log returns, $n$ observations per year and $T$ years, the annualized mean is

$$\hat\mu=\frac{1}{T}\sum_{t=1}^{nT}r_t=\frac{\ln P_T-\ln P_0}{T}$$

The sum telescopes: only the **first and last prices** matter. Hence

$$\operatorname{SE}(\hat\mu)=\frac{\sigma}{\sqrt T},\qquad \operatorname{SE}(\hat\sigma)\approx\frac{\sigma}{\sqrt{2nT}}$$

The frequency $n$ appears in the second standard error but not in the first. The formula for $\hat\sigma$ assumes normality; heavy tails make the error larger.

Requiring $t=\hat\mu\sqrt T/\sigma\ge2$ gives $T\ge(2\sigma/\mu)^2$. With a 6% premium and 19% volatility, that is 40 years.

## In VTI

```python
import numpy as np, pandas as pd

p = pd.read_csv("data/vti.csv", index_col="date", parse_dates=True)["close"]
for name, n, q in [("daily", 252, p), ("monthly", 12, p.resample("ME").last())]:
    r = np.log(q).diff().dropna()
    T = len(r) / n
    mu, sig = r.mean() * n, r.std() * n**0.5
    se = sig / T**0.5
    print(f"{name}: μ = {mu:.1%} ± {1.96 * se:.1%}   σ = {sig:.1%} ± {1.96 * sig / (2 * n * T)**0.5:.1%}")
```

With 25 years of daily data, the 95% interval for the annual log return runs from 1.8% to 16.6%. An optimizer cannot do anything useful with that.

Note that annualized monthly volatility (15.3%) is well below the daily figure (19.0%). If returns were i.i.d., the two would agree up to sampling error. The $\sqrt T$ rule is an assumption, not a fact. But the gap is not proof of mean reversion either: the variance ratio test in [From random walk to Brownian motion](#brownian-motion) shows how weak the evidence is.

The correct reading is that 95% of intervals **built this way** contain μ. It is not "there is a 95% probability that μ is in this interval"; that statement requires a Bayesian prior.

## Exercise

A manager has a true Sharpe ratio of 0.5. How many years of track record are needed to reject zero skill with 80% power, in a one-sided 5% test?

<details><summary>Solution</summary>

The $t$ statistic has mean $0.5\sqrt T$ and standard deviation 1. We need $0.5\sqrt T=z_{0.95}+z_{0.80}=1.645+0.842$, which gives

$$T=\left(\frac{2.487}{0.5}\right)^2\approx24.7\text{ years}$$

With $T=(1.645/0.5)^2\approx10.8$ years, power is only 50%. Using "t = critical value" as a sample-size rule means accepting that you will be wrong half the time.

</details>

## Sources

- Merton (1980), *On Estimating the Expected Return on the Market*.
- Ruppert & Matteson, chs. 5, 6 (*Resampling*) and 16 (*Portfolio Selection*).
