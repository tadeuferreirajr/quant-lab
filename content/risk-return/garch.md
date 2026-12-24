Returns are almost uncorrelated, but they are not independent. The sign of tomorrow's move is hard to predict; its size is not.

## Simulation

Set α to zero: the clusters vanish. Then adjust α and the persistence until the red curve approaches the VTI curve.

<div data-sim="garch"></div>

## The model

$$r_t=\sigma_tz_t,\qquad \sigma_t^2=\omega+\alpha r_{t-1}^2+\beta\sigma_{t-1}^2,\qquad z_t\sim\text{i.i.d. }(0,1)$$

Let $u_t=r_t^2-\sigma_t^2$, which has zero conditional mean. Substituting,

$$r_t^2=\omega+(\alpha+\beta)r_{t-1}^2+u_t-\beta u_{t-1}$$

so a GARCH(1,1) is an **ARMA(1,1) in $r_t^2$**. With $p=\alpha+\beta$, it follows that:

- Long-run variance: $\bar\sigma^2=\omega/(1-p)$, if $p<1$.
- Autocorrelation of $r^2$: $\rho_k=p^{\,k-1}\rho_1$, a geometric decay.
- Half-life of a shock: $\ln(1/2)/\ln p$.
- Kurtosis with Normal $z$: $3\,\dfrac{1-p^2}{1-p^2-2\alpha^2}$, if the denominator is positive.

Gaussian shocks produce heavy tails, through the same mixture as in the exercise of the lesson on tails.

## Estimation

```python
import numpy as np, pandas as pd
from scipy.optimize import minimize

p = pd.read_csv("data/vti.csv", index_col="date", parse_dates=True)["close"]
r = (100 * np.log(p).diff().dropna()).to_numpy()
r = r - r.mean()

def sigma2(theta):
    w, a, b = theta
    h = np.empty(len(r))
    h[0] = r.var()
    for t in range(1, len(r)):
        h[t] = w + a * r[t - 1] ** 2 + b * h[t - 1]
    return h

def nll(theta):
    if min(theta) <= 0 or sum(theta[1:]) >= 1:
        return 1e10
    h = sigma2(theta)
    return 0.5 * np.sum(np.log(h) + r**2 / h)

w, a, b = minimize(nll, [0.02, 0.1, 0.88], method="Nelder-Mead").x
z = r / np.sqrt(sigma2([w, a, b]))
kurt = lambda x: np.mean((x - x.mean())**4) / np.var(x)**2
print(f"ω={w:.4f} α={a:.3f} β={b:.3f} α+β={a + b:.3f}")
print(f"kurtosis: returns {kurt(r):.1f}, standardized residuals {kurt(z):.1f}")
assert 0.95 < a + b < 1 and kurt(z) < kurt(r)
```

The standardized residuals still have kurtosis above 3: volatility dynamics explain part of the tail, not all of it. In practice, $z_t$ is therefore given a t distribution.

Symmetric GARCH also ignores that falls raise volatility more than rises do. GJR-GARCH and EGARCH address this.

## Exercise

With $p=0.98$ and tomorrow's variance at 4 times its long-run level, what is the average variance forecast for the next 21 days? Compare it with $\sqrt{21}$ scaling.

<details><summary>Solution</summary>

$\mathbb E_t[\sigma^2_{t+h}]=\bar\sigma^2+p^{h-1}(\sigma^2_{t+1}-\bar\sigma^2)$. The average over $H=21$ days is

$$\bar\sigma^2\left[1+3\cdot\frac{1-p^{21}}{21(1-p)}\right]=\bar\sigma^2\,[1+3\times0.823]\approx3.47\,\bar\sigma^2$$

The square-root-of-time rule uses $4\,\bar\sigma^2$ and overstates volatility over the period by about 7% ($\sqrt{4/3.47}$). In a calm market the error reverses: the rule **understates** risk.

</details>

## Sources

- Ruppert & Matteson, ch. 14 (*GARCH Models*).
- Engle (1982) and Bollerslev (1986), the original ARCH and GARCH papers.
- Code: [bashtage/arch](https://github.com/bashtage/arch).
