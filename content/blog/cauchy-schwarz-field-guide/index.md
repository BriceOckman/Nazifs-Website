---
title: A field guide to Cauchy–Schwarz
date: 2026-10-02
summary: One inequality, four disguises — sums, integrals, probability and linear algebra. Comes with a printable handout. (Placeholder post.)
tags: [analysis, inequalities]
image: ./cover.jpg
image_alt: Abstract placeholder art with two vectors and the angle between them
---

> *Placeholder post — it also demonstrates attachments: the PDF handout and the Word document below are rendered automatically because they sit in this post's folder.*

The Cauchy–Schwarz inequality says that for vectors $u, v$ in an inner product space,
$$
\abs{\inner{u}{v}} \le \norm{u}\,\norm{v}.
$$

:::theorem[Cauchy–Schwarz]{#cs}
For real numbers $a_1,\dots,a_n$ and $b_1,\dots,b_n$,
$$
\left(\sum_{i=1}^n a_i b_i\right)^2 \le \left(\sum_{i=1}^n a_i^2\right)\left(\sum_{i=1}^n b_i^2\right).
$$
:::

:::proof
The quadratic $t \mapsto \sum_i (a_i t + b_i)^2$ is non-negative, so its discriminant is $\le 0$.
:::

## Four disguises

| Setting | Statement |
| --- | --- |
| Sums | $\left(\sum a_i b_i\right)^2 \le \sum a_i^2 \sum b_i^2$ |
| Integrals | $\left(\int fg\right)^2 \le \int f^2 \int g^2$ |
| Probability | $\mathbb{E}[XY]^2 \le \mathbb{E}[X^2]\,\mathbb{E}[Y^2]$ |
| Matrices | $\abs{\operatorname{tr}(A^{\mathsf T}B)} \le \norm{A}_F \norm{B}_F$ |

:::exercise
Use [](#cs) to show that $\left(\sum_{i=1}^n x_i\right)^2 \le n \sum_{i=1}^n x_i^2$.
:::

The handout below collects the exercises with hints; the Word file has worked solutions.
