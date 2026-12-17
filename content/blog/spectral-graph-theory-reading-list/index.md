---
title: A reading list for spectral graph theory
date: 2026-05-10
summary: Where to start if you want to learn what eigenvalues say about graphs. (Placeholder post.)
tags: [graph theory, reading]
---

> *Placeholder post — the reading list itself is a plain `.txt` file in this folder, which the site turns into its own page.*

The adjacency matrix $A$ of a graph on $n$ vertices is a symmetric $n \times n$ matrix, so it has real eigenvalues
$$
\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n.
$$
A surprising amount of the graph's structure is visible in these numbers. For a $d$-regular graph, $\lambda_1 = d$, and the *spectral gap* $d - \lambda_2$ controls how well the graph mixes.

:::definition{#def-expander}
A family of $d$-regular graphs is an *expander family* if $d - \lambda_2 \ge \eps$ for a fixed $\eps > 0$.
:::

The full list, with short comments, is in the [reading list](reading-list.txt).
