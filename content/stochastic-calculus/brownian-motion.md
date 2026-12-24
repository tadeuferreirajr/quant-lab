Shrink the time step of a coin-tossing walk and there is only one way to size the steps so that something interesting survives: they must scale with the square root of time. Smaller, and the walk freezes. Larger, and it explodes. The survivor is Brownian motion.

## Simulation

Keep the exponent at 0.5 and increase the number of steps: the spread stays put and the histogram becomes Normal. Then move the exponent to 0.6 or 0.4 and refine again.

<div data-sim="brownian"></div>

## Why the square root

Split $[0,T]$ into $n=T/\Delta t$ steps. At each one, a fair coin moves the walk by $+a$ or $-a$, independently. Variances of independent steps add up, so

$$\operatorname{Var}[S(T)]=n\,a^2=\frac{T}{\Delta t}\,a^2$$

Let $a=\Delta t^H$. Then $\operatorname{Var}[S(T)]=T\,\Delta t^{\,2H-1}$, and as $\Delta t\to0$:

| Step size | Variance at $T$ | Limit |
|---|---|---|
| $H>\tfrac12$, such as $a=\Delta t$ | $\to0$ | A constant: no randomness left |
| $H=\tfrac12$, $a=\sqrt{\Delta t}$ | $=T$ | Brownian motion |
| $H<\tfrac12$ | $\to\infty$ | No limit |

With $a=\sqrt{\Delta t}$, the central limit theorem gives $S(T)\to N(0,T)$. Donsker's theorem says more: the **whole path** converges in distribution, not just its endpoint. The coin does not matter either. Any i.i.d. steps with zero mean and variance $\Delta t$ lead to the same limit.

## The definition

Standard Brownian motion $W$ satisfies:

- $W(0)=0$, and its paths are continuous with probability 1.
- Increments over disjoint intervals are independent.
- $W(t)-W(s)\sim N(0,\,t-s)$ for $s<t$.

It follows that $\operatorname{Cov}[W(s),W(t)]=\min(s,t)$.

## Rough paths, and why $(dW)^2=dt$

Measure one path of the walk in two ways as $\Delta t\to0$:

$$\sum_i|\Delta S_i|=\frac{T}{\Delta t}\sqrt{\Delta t}=\frac{T}{\sqrt{\Delta t}}\to\infty,\qquad \sum_i(\Delta S_i)^2=\frac{T}{\Delta t}\,\Delta t=T$$

The distance travelled is infinite. The **quadratic variation** is finite and equals $T$. For a differentiable function it would be zero.

For Brownian motion the increments are Gaussian, so the second sum is random, with mean $T$ and variance $2T^2/n$. That variance vanishes, so the sum converges to $T$. This is what the shorthand $(dW)^2=dt$ means. It is a statement about sums, not about a single increment: $(\Delta W)^2$ has mean $\Delta t$ but is itself random.

This surviving second-order term is where the $\sigma^2/2$ of volatility drag comes from.

```python
import numpy as np

rng = np.random.default_rng(0)
T = 1
for n in (252, 2_520, 25_200, 252_000):
    dW = rng.normal(0, np.sqrt(T / n), n)
    print(f"n = {n:>7,}  sum|dW| = {np.abs(dW).sum():6.1f}  sum dW² = {(dW**2).sum():.3f}")
assert abs((dW**2).sum() - T) < 5 * np.sqrt(2 / n)
```

## Do prices behave this way?

If log prices follow a random walk, the variance over $q$ days is $q$ times the daily variance, and the **variance ratio** is 1. The statistic $z$ below is robust to changing volatility.

```python
import numpy as np, pandas as pd

p = pd.read_csv("data/vti.csv", index_col="date", parse_dates=True)["close"]
x = np.log(p).to_numpy()
e = np.diff(x) - np.diff(x).mean()
n = len(e)

def variance_ratio(q):
    d = x[q:] - x[:-q] - q * np.diff(x).mean()
    vr = (d**2).sum() / (q * (n - q + 1) * (1 - q / n)) / ((e**2).sum() / (n - 1))
    delta = [(e[j:]**2 * e[:-j]**2).sum() / (e**2).sum()**2 for j in range(1, q)]
    weight = [(2 * (q - j) / q)**2 for j in range(1, q)]
    return vr, (vr - 1) / np.sqrt(np.dot(weight, delta))

for q in (5, 21, 63):
    print("q = {:>2}  VR = {:.2f}  z = {:.1f}".format(q, *variance_ratio(q)))
```

The ratios fall from 0.86 at one week to 0.73 at one quarter, which looks like mean reversion. The evidence is weak. Only the weekly ratio passes $|z|>1.96$, and with three horizons tested the Bonferroni threshold is 2.39, so none survives. The test also relies on finite fourth moments, which VTI's tails put in doubt.

Failing to reject is not proof of a random walk. It means 25 years of data cannot settle the question.

Remember also that Brownian motion has Gaussian, independent increments. VTI's heavy tails and volatility clustering reject both. It is the foundation that better models modify, not a description of prices.

## Exercise

Let $Z\sim N(0,1)$ be drawn once, and define $B(t)=\sqrt t\,Z$. For every $t$, $B(t)\sim N(0,t)$, exactly like $W(t)$, and its paths are continuous. Is $B$ a Brownian motion?

<details><summary>Solution</summary>

No. For $s<t$,

$$\operatorname{Var}[B(t)-B(s)]=(\sqrt t-\sqrt s)^2\neq t-s\quad(s>0)$$

The increments are not independent either: once you see $B(s)$, you know $Z$ and therefore the whole future. The path is a smooth curve for $t>0$, with zero quadratic variation.

The lesson: matching the distribution at **each date** does not pin down a process. The joint distribution across dates does. This matters in practice, since two models calibrated to the same European options can price path-dependent options differently.

</details>

## Sources

- Shreve, *Stochastic Calculus for Finance II*, ch. 3 (*Brownian Motion*).
- Iyer, [*Stochastic Calculus for Finance*](https://www.math.cmu.edu/~gautam/sj/teaching/2017-18/944-scalc-finance1/pdfs/notes-tablet.pdf), Carnegie Mellon, ch. 2 and ch. 3, sections 1 to 3 (open access).
- Lo & MacKinlay (1988), *Stock Market Prices Do Not Follow Random Walks*.
