An option's price depends on where the stock might go, not on where you think it will go. Volatility and time set the price. The expected return of the stock does not enter.

<div data-sim="options"></div>

## What to look for

- **Time decay.** Reduce the days to expiry: the red curve falls onto the black one. That gap is time value, and an option buyer usually loses it day by day.
- **Volatility.** Raise it and both calls and puts become more expensive. Losses are capped at the premium, so wider moves help the buyer.
- **Selling.** Switch to *Sell a call*: the gain is limited to the premium, while the loss has no limit.
- **Gamma near expiry.** Put the strike at the stock price and cut the days to 5. Delta now flips quickly around the strike, which makes hedging hard.

## The formula

For a European option without dividends, with $N$ the Normal distribution function:

$$C=S\,N(d_1)-Ke^{-rT}N(d_2),\qquad P=Ke^{-rT}N(-d_2)-S\,N(-d_1)$$

$$d_1=\frac{\ln(S/K)+(r+\sigma^2/2)T}{\sigma\sqrt T},\qquad d_2=d_1-\sigma\sqrt T$$

It assumes constant volatility, continuous trading, no costs and no jumps. Under those assumptions a hedger can replicate the option by trading the stock, so its price is the cost of that hedge. This is why the stock's expected return is absent.

The simulation reaches the same number another way. It lets the stock grow at the risk-free rate, averages the payoff and discounts it. The *chance of exercise* is $N(d_2)$ for a call. It belongs to this risk-neutral world and is not a forecast.

```python
import numpy as np
from scipy.stats import norm

def call(S, K, T, r, s):
    d1 = (np.log(S / K) + (r + s**2 / 2) * T) / (s * T**0.5)
    return S * norm.cdf(d1) - K * np.exp(-r * T) * norm.cdf(d1 - s * T**0.5)

S, K, T, r, s = 100, 105, 90 / 365, 0.04, 0.25
z = np.random.default_rng(0).standard_normal(1_000_000)
end = S * np.exp((r - s**2 / 2) * T + s * T**0.5 * z)
pay = np.exp(-r * T) * np.maximum(end - K, 0)
se = pay.std() / len(z)**0.5
print(f"formula {call(S, K, T, r, s):.3f}   simulation {pay.mean():.3f} ± {1.96 * se:.3f}")
assert abs(pay.mean() - call(S, K, T, r, s)) < 4 * se
```

## Where it breaks: real VTI returns

Take every 21-day return of VTI since 2001, remove the drift, and compute what one-month puts would have paid on average. Then find the volatility that Black-Scholes needs to match each payoff.

```python
import numpy as np, pandas as pd
from scipy.optimize import brentq
from scipy.stats import norm

p = pd.read_csv("data/vti.csv")["close"].to_numpy()
g = p[21:] / p[:-21]
g = g / g.mean()
T = 21 / 252

def put(k, s):
    d1 = (np.log(1 / k) + s**2 / 2 * T) / (s * T**0.5)
    return k * norm.cdf(s * T**0.5 - d1) - norm.cdf(-d1)

vol = np.log(g).std() / T**0.5
print(f"average volatility {vol:.1%}")
for k in (0.85, 0.90, 0.95, 1.00, 1.05):
    paid = np.maximum(k - g, 0).mean()
    needed = brentq(lambda s: put(k, s) - paid, 0.01, 2)
    print(f"strike {k:.0%}  paid {100 * paid:.3f}  Black-Scholes {100 * put(k, vol):.3f}  volatility needed {needed:.1%}")
```

With a single 17.0% volatility, Black-Scholes values the 90% put at 0.026, while history paid 0.146, almost six times more. At the money the error reverses: 1.956 against 1.688. Matching history takes 28.0% volatility at the 85% strike and 13.8% at 105%.

That slope is a **volatility skew**, and it comes from the shape of the returns alone: rare, violent falls around a calm center. Real option markets show the same slope, usually steeper, since buyers also pay for protection.

This is a historical average, not a market quote. The windows overlap, and the far strikes depend on a few crises.

## Sources

- Hull, *Options, Futures, and Other Derivatives*, chapters on Black-Scholes-Merton and the Greeks.
- Haugh, [*The Black-Scholes Model*](https://martin-haugh.github.io/files/FoundationsFE/BlackScholes.pdf), Columbia University (open access).
- Black & Scholes (1973), *The Pricing of Options and Corporate Liabilities*.
