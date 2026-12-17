---
title: "Week 1: Integration by parts"
summary: The product rule, run backwards
---

*Placeholder lecture notes.*

## The formula

Integrating the product rule $(uv)' = u'v + uv'$ gives

:::theorem[Integration by parts]{#ibp}
If $u$ and $v$ are continuously differentiable on $[a,b]$, then
$$
\int_a^b u\,v' \dd x = \bigl[u v\bigr]_a^b - \int_a^b u'\,v \dd x.
$$
:::

## Choosing $u$

A useful mnemonic is LIATE: **L**ogarithms, **I**nverse trig, **A**lgebraic, **T**rig, **E**xponential — pick $u$ from the earliest category present.

:::example
Compute $\int x e^x \dd x$. Take $u = x$, $v' = e^x$. Then by [](#ibp)
$$
\int x e^x \dd x = x e^x - \int e^x \dd x = (x - 1)e^x + C.
$$
:::

## Repeated integration by parts

:::exercise
Show that $\int x^2 \sin x \dd x = -x^2\cos x + 2x\sin x + 2\cos x + C$.
:::
