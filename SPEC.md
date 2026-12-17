# Nazif's Website — build spec

Finalized Dec 17, 2026 after design grill (see GRILL.md; mockup notes in MOCKUP.md).

## What this is
Static personal academic website for Nazif Nafi, Math doctoral student at Texas A&M.
Design follows the Claude Design mockup "Nazif Nafi Website" (warm cream, editorial
serif, maroon accent, hairline rules, dark-mode toggle); modernizing overrides allowed.
No Hobby page for now. No backend, no auth, no database, no edit-in-place UI.

## Stack and hosting
- Astro, content collections with frontmatter schema validation, image optimization.
- GitHub Pages via GitHub Actions. Free hosting requires a public repo at launch;
  repo stays private under BriceOckman during build, transfers to Nazif when finished.
- Transfer-proof: no hardcoded owner/URL/base path; relative links; one config value
  to change on transfer/rename. Custom domain possible later, none now.
- Nazif's workflow: move files into folders locally, preview locally
  (`npm run dev`, Node + Pandoc installed once), git push when ready. Drafts stay
  local; push = publish.

## Content model
Every entry is a folder. `index.md` frontmatter drives the card; document files in
the same folder render as pages/attachments automatically. Adding content = adding
a folder/file, never editing code.

```text
content/
  home.md                 bio + explanation text
  blog/<slug>/index.md    + attachments
  projects/<slug>/index.md + paper.tex / paper.pdf / attachments
  teaching/<course>/index.md + syllabus.pdf + homework/ + notes
public/images/headshots/  photo stack, ordered by filename, click to cycle
site.yaml                 name, eyebrow, footer, social links, email
templates/                copy-paste templates per content type
```

- Pages: Home, Teaching (year-grouped class cards, 60/40 image/text), Class page
  (Description / Syllabus / Notes / Homework), Projects (Ongoing/Past groups,
  type pill publication/talk), Project detail (authors, affiliation, abstract),
  Blog (tag pills + Topics filter rail), Blog post (narrow reading column).
- Page structure for documents: card -> detail page -> full rendered document page.
- Blog: free-form tags in frontmatter, tag filter pages, RSS, no comments, no search.
- Projects frontmatter: title, type, status, authors, venue/event, date, links, image.
- Teaching frontmatter: number, name, year/term, image. `syllabus.pdf` auto-linked,
  `homework/` files auto-listed, notes as .md/.tex pages.
- Placeholder content matching the mockup seeds every page type.
- README written for Nazif: folder rules, templates, preview command, push workflow.

## File types
- `.md` renders as a page (Markdown + KaTeX math, theorem/definition/proof/example
  blocks with numbering, custom macros from config).
- `.tex` renders as a full-text page, converted at build time with Pandoc;
  original .tex and PDF (if present) downloadable. Conversion is not lossless for
  arbitrary LaTeX (TikZ, packages, cross-refs, citations) — see GRILL.md research.
  Diagrams become images; PDF attachment is the source of truth.
- `.txt` renders as a simple page.
- `.pdf` / `.docx` in an entry folder render as part of that page (PDF embedded
  viewer + download; .docx converted preview + download) and are downloadable.

## CI/CD guardrails (strict)
Every push runs GitHub Actions: validate frontmatter schemas, filenames, image
sizes, internal links; convert .tex; check every math span parses in KaTeX; build.
Any failure blocks deploy — live site stays on the last good version, error names
the file and problem. Deploy to Pages only on full success.

## Design defaults
Mockup look and layout; dark mode kept; mobile layout designed fresh (mockup is
desktop-only); basic SEO/social previews; no analytics.
