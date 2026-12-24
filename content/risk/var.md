A VaR model makes a testable forecast: how often it will be breached. Most fail in one of two ways, with too many breaches or with breaches clustered in crises.

## Definitions

For a loss $L$ and confidence level $c$:

$$\operatorname{VaR}_c=\inf\{\ell:P(L\le\ell)\ge c\},\qquad \operatorname{ES}_c=\frac{1}{1-c}\int_c^1\operatorname{VaR}_u\,du$$

VaR is **not** the maximum loss, nor the expected loss on a bad day. It is the threshold exceeded on a fraction $1-c$ of days. ES is the average loss beyond it.

## Simulation

Each limit uses past data only. Compare the three methods at 99%.

<div data-sim="var"></div>

With a 250-day window at 99%:

- **Normal**: almost three times the expected number of breaches.
- **Historical**: better coverage, but it reacts slowly and concentrates breaches in crises.
- **EWMA** ($\lambda=0.94$): reacts fast and removes much of the clustering, but is still breached too often because it keeps the Normal tail.

Both problems must be handled together: dynamic volatility **and** heavy tails. That is what filtered historical simulation does.

## The tests

**Kupiec** checks frequency. With $x$ breaches in $n$ days and $\hat q=x/n$,

$$LR=-2\ln\frac{(1-q)^{n-x}q^x}{(1-\hat q)^{n-x}\hat q^x}\;\xrightarrow{d}\;\chi^2_1,\qquad q=1-c$$

**Christoffersen** checks independence: the probability of a breach today must not depend on whether there was one yesterday. It only detects dependence from one day to the next.

A high p-value does not prove the model right. With 250 days at 99%, 2.5 breaches are expected, and the test has little power.

## 95% is misleading

```python
import numpy as np, pandas as pd
from scipy import stats

p = pd.read_csv("data/vti.csv", index_col="date", parse_dates=True)["close"]
r = np.log(p).diff().dropna()

for c in (0.95, 0.99):
    var_n = -(r.mean() + r.std() * stats.norm.ppf(1 - c))
    es_n = -(r.mean() - r.std() * stats.norm.pdf(stats.norm.ppf(c)) / (1 - c))
    var_h = -r.quantile(1 - c)
    es_h = -r[r <= -var_h].mean()
    print(f"{c:.0%}  VaR normal {var_n:.2%} historical {var_h:.2%} | ES normal {es_n:.2%} historical {es_h:.2%}")
```

Over the full sample, Normal VaR at 95% is **higher** than historical VaR (1.94% against 1.81%); at 99% it is lower (2.75% against 3.42%). Heavy tails come with a more concentrated center, and the curves cross. Validating a model only at 95% can hide exactly the risk that matters.

## Exercise

Two independent bonds each lose 100 with probability 4% and zero otherwise. Compute the 95% VaR and ES of each one, and of the portfolio holding both.

<details><summary>Solution</summary>

**Individually:** $P(L=0)=96\%\ge95\%$, so VaR = 0. $\text{ES}=(0.04\times100)/0.05=80$.

**Portfolio:** $P(L=0)=0.96^2=92.2\%<95\%$, so VaR = 100. For ES, the worst 5% consists of 0.16% with a loss of 200 and 4.84% with a loss of 100: $\text{ES}=(0.32+4.84)/0.05=103.2$.

The portfolio VaR (100) exceeds the sum of the individual ones (0): it penalizes diversification. VaR is **not subadditive** in general. ES is: $103.2\le160$.

</details>

## Sources

- Ruppert & Matteson, ch. 19 (*Risk Management*).
- McNeil, Frey & Embrechts, *Quantitative Risk Management*.
- Artzner et al. (1999), *Coherent Measures of Risk*; Kupiec (1995); Christoffersen (1998).
