# public/ — copied as-is to the site root

- `images/headshots/` — home page photo stack. Images only (.jpg/.png/.webp/.avif),
  ordered by file name; name after the number becomes alt text
  (`02-at-the-board.jpg` → "At the board"). Max 5 MB / 5000 px (CI-enforced).
- `cv.pdf` — linked from the footer "CV" button (path set by `cv:` in site.yaml).
- `favicon.svg`.

Files here are not optimized; prefer entry folders + `image:` front matter for card
images (optimized by Astro). This AGENTS.md is removed from the build output
(src/lib/integration.mjs). Never put private files here — everything is public.
