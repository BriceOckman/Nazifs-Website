---
# Copy this folder to content/blog/<your-post-name>/  (lowercase-words-with-dashes)
title: "My post title"
date: 2027-01-15            # YYYY-MM-DD
summary: "One sentence shown on the blog card."
tags: [analysis, teaching]  # free-form; each tag gets its own page
# image: ./cover.jpg       # optional: add cover.jpg to this folder, then remove the "#"
# image_alt: "Describe the image for screen readers"
draft: false                # true = only visible locally with `npm run dev`
---

Write in Markdown. Inline math: $e^{i\pi} + 1 = 0$. Display math:

$$
\int_0^1 x^n \dd x = \frac{1}{n+1}
$$

:::theorem[Optional name]{#thm-main}
A theorem. Numbered automatically.
:::

:::proof
A proof. Ends with ∎ automatically.
:::

Refer to it with an empty link: [](#thm-main) becomes "Theorem 1".

Any other file you drop in this folder (PDF, .docx, .tex, .txt) shows up under
"Files" at the end of the post. Link to one by writing `[the handout](handout.pdf)`.
