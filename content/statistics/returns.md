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

Expand the log return to second order:

$$r=\ln(1+R)\approx R-\tfrac12R^2\quad\Rightarrow\quad\mathbb E[r]\approx\mathbb E[R]-\tfrac12\sigma^2$$

for small returns, whatever their distribution. If log returns are also i.i.d. Normal, the result is exact. Let $\ln(P_T/P_0)\sim N(gT,\sigma^2T)$. The exponential of a Normal has median $e^{gT}$ and mean

$$\mathbb E\!\left[\frac{P_T}{P_0}\right]=e^{gT+\sigma^2T/2}=e^{\mu T},\qquad \mu=g+\tfrac{\sigma^2}{2}$$

so the mean grows at $\mu$ and the median at $g=\mu-\sigma^2/2$.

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

## Sources

- Ruppert & Matteson, ch. 2 (*Returns*).
- Kelly (1956), *A New Interpretation of Information Rate*.
