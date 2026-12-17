# src/ — site code

| Path | What |
| --- | --- |
| `content.config.ts` | Content collections + Zod schemas (blog, projects, teaching, docs, home) |
| `lib/site.mjs` | Loads/validates `site.yaml`; computes `siteUrl`/`base`; `withBase()`; `katexOptions()` |
| `lib/entries.mjs` | Folder model: lists entry files, kinds, URLs (`fileUrl`, `docUrl`), naming rules |
| `lib/content.ts` | Page helpers: published entries (drafts hidden in prod), tags, doc pages, attachments |
| `lib/pandoc.mjs` | `.tex`/`.docx` → HTML via Pandoc + server-side KaTeX, equation numbering, cite/ref fixes |
| `lib/math.mjs` | `renderMath()` shared by pandoc.mjs and scripts/validate.mjs |
| `lib/markdown/` | remark/rehype plugins: theorem blocks, link rewriting |
| `lib/integration.mjs` | Astro hooks: dev reload on attachment changes, strip AGENTS.md from dist |
| `layouts/BaseLayout.astro` | `<head>` (SEO/OG, fonts, theme script), header, footer |
| `components/` | UI pieces (cards, PhotoStack, Toc, Attachments, DocList, DocumentView, Icon) |
| `pages/` | Routes. `<collection>/[slug]/[...doc].astro` renders extra .md/.tex/.txt files; `files/[...path].ts` serves raw files |
| `styles/global.css` | Design tokens (light/dark), typography, prose, theorem blocks, cards |

Conventions
- `.mjs` files in lib are imported by Node scripts too — keep them free of `astro:*` imports.
- Plain CSS with custom properties; component styles scoped in `.astro` files. Colors only via tokens.
- Accessibility: 44px touch targets, visible focus, `prefers-reduced-motion` respected, AA contrast in both themes.
- Markdown pipeline is configured in `astro.config.mjs` (`unified()` processor: remark-math, remark-directive, theorem plugin, rehype-katex, link plugin).
