An asset can have a positive average return and still make almost everyone who holds it poorer. The gap between the average and what the typical investor earns is, to a good approximation, half the variance.

## Two returns, two uses

$$R_t=\frac{P_t}{P_{t-1}}-1,\qquad r_t=\ln\frac{P_t}{P_{t-1}}=\ln(1+R_t)$$

| | Simple $R$ | Log $r$ |
|---|---|---|
| Adds across assets | Yes: $R_p=\sum_i w_iR_i$ | No |
| Adds over time | No: it compounds | Yes: $r_{1:T}=\sum_t r_t$ |
| Support | $[-1,\infty)$ | $(-\infty,\infty)$ |

A common mistake is to take a weighted sum of log returns as the portfolio return. The log of a sum is not the sum of the logs.

## Simulation

Raise σ to 60% and watch: the mean does not move, while the median collapses.

<div data-sim="returns"></div>

## Where σ²/2 comes from

Suppose the price follows $dP/P=\mu\,dt+\sigma\,dW$. By Itô's lemma,

$$d\ln P=\left(\mu-\tfrac{\sigma^2}{2}\right)dt+\sigma\,dW$$

so $P_T/P_0$ is lognormal, with

$$\mathbb E\!\left[\frac{P_T}{P_0}\right]=e^{\mu T},\qquad \operatorname{median}\!\left[\frac{P_T}{P_0}\right]=e^{(\mu-\sigma^2/2)T}$$

A few enormous paths hold up the mean. By the law of large numbers, the growth rate of **a single** path converges to $\mu-\sigma^2/2$, not to $\mu$.

With leverage $L$ and a zero risk-free rate, growth is $g(L)=L\mu-L^2\sigma^2/2$. It peaks at $L^*=\mu/\sigma^2$, the Kelly criterion. Beyond $2L^*$, growth is negative even though $\mu>0$.

## In VTI

```python
import numpy as np, pandas as pd

p = pd.read_csv("data/vti.csv", index_col="date", parse_dates=True)["close"]
R = p.pct_change().dropna()
r = np.log(p).diff().dropna()

mu, g, var = R.mean() * 252, r.mean() * 252, r.var() * 252
print(f"arithmetic {mu:.2%}  log {g:.2%}  gap {mu - g:.2%}  σ²/2 {var / 2:.2%}")
assert abs((mu - g) - var / 2) < 5e-4
```

The observed gap, 1.81% a year, matches $\sigma^2/2$.

## Exercise

An asset returns +50% or −40% each period, with probability ½ each. Should you leave all your wealth in it for 100 periods?

<details><summary>Solution</summary>

The arithmetic mean is +5% per period. Growth, however, is $\sqrt{1.5\times0.6}-1=-5.1\%$. After 100 periods, the median is $0.9^{50}\approx0.5\%$ of the initial capital.

The expected value, $1.05^{100}\approx132\times$, is real, but it comes from extremely rare paths. The right answer is not "don't invest" but **don't invest everything**: maximizing $\tfrac12\ln(1+0.5f)+\tfrac12\ln(1-0.4f)$ gives $f^*=25\%$.

</details>

## Sources

- Ruppert & Matteson, ch. 2 (*Returns*).
- Kelly (1956), *A New Interpretation of Information Rate*.
