# scripts/ — CI checks (plain Node ESM, no build step)

- `validate.mjs` — content checks before build: site.yaml, folder/file names and
  types, front matter YAML syntax, homework references, image size/dimensions,
  KaTeX parse of every Markdown math span (same macros/options as rendering),
  theorem block names, `\(`/`\[` misuse, `.tex`/`.docx` conversion + KaTeX,
  PDF headers, UTF-8 `.txt`, stray secret files. Errors exit 1; warnings don't.
- `check-links.mjs` — after build: every internal href/src/srcset in `dist/**.html`
  resolves to a file, and `#anchors` exist. Honors `BASE_PATH`.

Both print `file:line — message` and GitHub `::error` annotations in CI.
Add a check: append to the relevant section, use `err(file, msg, line)` / `warn(...)`.
