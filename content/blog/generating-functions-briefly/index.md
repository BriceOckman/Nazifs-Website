---
title: Generating functions, briefly
date: 2026-02-14
summary: Turning a recurrence into algebra — Fibonacci numbers in one page, with a few lines of Python to check. (Placeholder post.)
tags: [combinatorics, proofs]
image: ./cover.jpg
image_alt: Abstract placeholder art of a spiral
---

> *Placeholder post — it shows code blocks, inline math and numbered equations with `\tag`.*

The Fibonacci numbers satisfy $F_0 = 0$, $F_1 = 1$ and $F_{n} = F_{n-1} + F_{n-2}$. Packing them into a power series
$$
F(x) = \sum_{n \ge 0} F_n x^n \tag{1}
$$
and using the recurrence gives $F(x) = x + xF(x) + x^2 F(x)$, so

$$
F(x) = \frac{x}{1 - x - x^2}. \tag{2}
$$

:::proposition[Binet's formula]
With $\varphi = \frac{1+\sqrt5}{2}$ and $\psi = \frac{1-\sqrt5}{2}$, we have $F_n = \dfrac{\varphi^n - \psi^n}{\sqrt 5}$.
:::

:::proof
Partial fractions on (2), then expand each term as a geometric series.
:::

A quick numerical check:

```python
from math import sqrt

phi, psi = (1 + sqrt(5)) / 2, (1 - sqrt(5)) / 2
fib = [0, 1]
for _ in range(20):
    fib.append(fib[-1] + fib[-2])

assert all(round((phi**n - psi**n) / sqrt(5)) == f for n, f in enumerate(fib))
print("Binet checks out for n <= 21")
```
