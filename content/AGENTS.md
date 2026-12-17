# content/ — everything shown on the site

- `home.md` — home page. Text before the first `##` = hero bio; the rest = two-column section.
- `blog/`, `projects/`, `teaching/` — one folder per entry: `<slug>/index.md` (+ files).
  The folder name is the URL slug (`^[a-z0-9]+(-[a-z0-9]+)*$`).

Inside an entry folder
- `index.md` front matter drives the card; schema in `src/content.config.ts`.
- Other `.md`, `.tex`, `.txt` → own page at `/<collection>/<slug>/<path-without-ext>/`.
- `x.pdf` next to `x.tex`/`x.md` → that page's PDF download; other PDFs → embedded viewer.
- `.docx` → converted preview + download. Images/`.bib` → assets (not listed).
- All files are also served raw at `/files/<collection>/<slug>/<path>`.
- Names: lowercase, digits, `-`, `_`, `.`; allowed extensions in `src/lib/entries.mjs`.
- `_name` or `.name` files/folders are ignored; `draft: true` hides an entry in production.
- Relative links in Markdown (`[x](slides.pdf)`, `[x](notes.md)`) are rewritten to the right URL.

Doc files here (AGENTS.md, README.md) are ignored by the site and the validator.
Current content is placeholder; keep it obviously fake (example.com, "Placeholder").
