# AGENTS.md — repository guide

Static academic site for Nazif Nafi (Astro 7, GitHub Pages). Content = folders of
Markdown/LaTeX/files; adding content must never require code edits. SPEC.md is the
authoritative spec; README.md is the owner's how-to.

## Commands
- `npm run dev` — local preview (needs Pandoc on PATH)
- `npm run validate` — content checks (scripts/validate.mjs)
- `npm run build` / `npm run check-links` — build to dist/, then verify internal links
- `npm run ci` — everything CI runs, in order

## Map
| Path | Purpose |
| --- | --- |
| `content/` | All site content (see content/AGENTS.md) |
| `site.yaml` | Site settings + KaTeX macros, validated in src/lib/site.mjs |
| `src/` | Code: pages, components, libs (see src/AGENTS.md) |
| `public/` | Copied verbatim to the site root (headshots, cv.pdf, favicon) |
| `templates/` | Copy-paste starters for each content type |
| `scripts/` | CI checks (validate, check-links) |
| `.github/workflows/deploy.yml` | Validate → build → link check → deploy (main only) |

## Invariants (do not break)
- **No hard-coded owner, URL or base path.** Internal URLs go through `withBase()`
  (src/lib/site.mjs). Site URL/base come from `site.yaml` `url` or the
  `SITE_URL`/`BASE_PATH` env vars set by the Pages workflow.
- **Rendering and validation must agree.** Math uses `katexOptions()`; Markdown
  plugins live in src/lib/markdown and are mirrored in scripts/validate.mjs.
- **Public repo.** No secrets, tokens, real emails/phones/links, or personal data
  beyond the intended public profile. Placeholders use example.com.
- Strict CI: any validation/build/link error blocks deploy. Keep error messages
  actionable (file, line, fix).

## Extending
- New content field: schema in `src/content.config.ts` → template in `templates/` → page.
- New section (e.g. Hobby): new collection in content.config.ts + `content/<name>/`
  + pages under `src/pages/<name>/` (copy blog) + `COLLECTIONS` in src/lib/entries.mjs
  + nav item in src/components/Header.astro.
