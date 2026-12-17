---
title: "Week 2: Trigonometric substitution"
summary: Circles, triangles and square roots
---

*Placeholder lecture notes.*

## Three substitutions

| Expression | Substitution | Identity used |
| --- | --- | --- |
| $\sqrt{a^2 - x^2}$ | $x = a\sin\theta$ | $1 - \sin^2\theta = \cos^2\theta$ |
| $\sqrt{a^2 + x^2}$ | $x = a\tan\theta$ | $1 + \tan^2\theta = \sec^2\theta$ |
| $\sqrt{x^2 - a^2}$ | $x = a\sec\theta$ | $\sec^2\theta - 1 = \tan^2\theta$ |

## The area of a circle

:::example
The area of the disk of radius $r$ is
$$
4\int_0^r \sqrt{r^2 - x^2}\dd x = 4 r^2 \int_0^{\pi/2} \cos^2\theta \dd\theta = \pi r^2.
$$
:::
