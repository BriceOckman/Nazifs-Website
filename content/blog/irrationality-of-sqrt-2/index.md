---
title: "Why √2 is irrational, three ways"
date: 2026-11-20
summary: Three short proofs of a classic fact — by parity, by descent, and by the rational root theorem. (Placeholder post.)
tags: [number theory, proofs]
image: ./cover.jpg
image_alt: Abstract placeholder art with a square and its diagonal
---

> *Placeholder post — it shows how theorem blocks, numbering and math look. Replace or delete it.*

Few facts in mathematics have been proved as many times as this one. Here are three proofs, each showing a different idea. Throughout, $\Q$ denotes the rational numbers.

:::theorem[Irrationality of the square root of two]{#thm-sqrt2}
There is no $q \in \Q$ with $q^2 = 2$.
:::

## Proof by parity

The classical argument uses only the fact that the square of an odd number is odd.

:::lemma{#lem-parity}
If $n \in \Z$ and $n^2$ is even, then $n$ is even.
:::

:::proof
If $n = 2k+1$ is odd then $n^2 = 4k^2 + 4k + 1 = 2(2k^2+2k) + 1$ is odd.
:::

:::proof[Proof of Theorem 1]
Suppose $\sqrt 2 = p/q$ in lowest terms. Then $p^2 = 2q^2$, so $p^2$ is even, and by [](#lem-parity) $p = 2r$ is even. Substituting,
$$
4r^2 = 2q^2 \quad\Longrightarrow\quad q^2 = 2r^2,
$$
so $q$ is even too — contradicting that $p/q$ was in lowest terms.
:::

## Proof by infinite descent

:::definition
A positive integer $n$ is a *witness* if $n\sqrt{2}$ is an integer.
:::

If $\sqrt2$ were rational, witnesses would exist; let $n$ be the smallest. Then $m = n(\sqrt 2 - 1)$ is a smaller positive integer with $m\sqrt2 = 2n - n\sqrt 2 \in \Z$, which is impossible.

## Proof by the rational root theorem

:::example
The polynomial $x^2 - 2$ has integer coefficients and leading coefficient $1$, so any rational root must be an integer dividing $2$. None of $\pm 1, \pm 2$ squares to $2$.
:::

:::remark
The same argument shows $\sqrt{n}$ is irrational unless $n$ is a perfect square.
:::

Of the three, the descent proof generalises in the most surprising directions. As [](#thm-sqrt2) shows, even the simplest statements reward a second look.
