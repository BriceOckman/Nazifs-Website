---
# An extra page inside any entry folder (blog post, project or course),
# e.g. content/projects/my-paper/appendix.md -> its own page, listed on the entry.
title: "Page title"
summary: "Optional one-liner shown in the file list"
---

## Theorem-style blocks

Available: theorem, lemma, proposition, corollary, conjecture, claim,
definition, example, exercise, problem, remark (numbered) and
proof, solution, note (not numbered).

:::lemma[Name]{#lem-key}
Statement.
:::

:::proof[Proof of Lemma 1]
Optional custom label in brackets.
:::

:::remark{unnumbered}
Add {unnumbered} to skip the number.
:::

Cross-reference: [](#lem-key). Numbered display equation (put $$ on their own lines):

$$
a^2+b^2=c^2 \tag{1}
$$

Macros from site.yaml work everywhere: $\R$, $\norm{v}$, $\abs{x}$.
