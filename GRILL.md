# Nazif personal website — design grill

Started Dec 16, 2026. Hours count under Brice's "Personal website" category.

## Known requirements (Brice, Dec 16, 2026)
- Follow the Claude Design mockup "Nazif Nafi Website" (7 artboards: Home, Teaching, Math 152 class page, Projects, Project page, Blog, Blog post). Claude has permission to override design choices to make it more modern.
- Earlier chat version also had a Hobby page; mockup artboards do not list one — confirm scope in grill.
- Main feature: edit in place. Nazif logs in and edits the site directly.
- Auth: only Nazif can log in, allowlist of maybe two emails. No public accounts.
- Nazif is a Math doctoral student; he needs to write LaTeX on most pages.
- He needs to add different things (content types TBD in grill) and write blogs.
- Blog posts are taggable.
- Drag-and-drop for the headshot pictures on the home page (photo stack): upload/replace/reorder via UI (Brice, Dec 16, 2026).
- Nazif must never need to interface with code. Anything that would need to be editable must have a UI interface (Brice, Dec 16, 2026). Exact editable-surface inventory (content, images, links, CV, settings) TBD in grill.

## Grill decisions
- Repo: BriceOckman/Nazifs-Website (private, main at ad835f5 initial commit, stub README only). Push README + this spec after the grill is done, not before (Brice, Dec 16, 2026). Local copies in ~/workspace/nazif-personal-website/.
- Q1 editor model (Dec 16, 2026): Markdown + LaTeX source with live preview. Not WYSIWYG.
- Q2 content types (Dec 16, 2026): Blog posts, courses (Teaching), and Projects — where Projects is for his publications/talks (not a separate publications section). Hobby is still undecided in content but will be another blog-style page. No free-form pages decided.
- Q3 Projects organization (Dec 16, 2026): Ongoing/Past groups (per mockup) + type pill (publication/talk) with type-specific fields.
- Q4 editable surface (Dec 16, 2026): content + settings via UI (links, CV upload, eyebrow/footer, captions, ordering, drag-and-drop images); design system fixed. (Brice initially tapped content-only, then corrected to content + settings.)
- Q5 auth (Dec 16, 2026): email magic link with allowlist (maybe two emails; addresses TBD, server config only, never in repo). No passwords, no Google sign-in.
- Q6 hosting (Dec 16, 2026): free tiers, accept the limits. Architecture must be free-tier-friendly (server + DB + file storage + magic-link email). Domain ownership/purchase still unanswered.
- Q7 content storage (Dec 16, 2026): database as source of truth + automatic Markdown export to the Nazifs-Website GitHub repo for backup/version history/portability.
- Q8 LaTeX scope (Dec 16, 2026): KaTeX math + Theorem/Definition/Proof/Example blocks with numbering + custom macros. Not full LaTeX compilation, no TikZ.
- Q9 publish model (Dec 16, 2026): autosave draft + explicit Publish everywhere; public sees last published version.
- Q10 class page structure (Dec 16, 2026): hybrid — syllabus PDF field + structured homework list (title/due date/file, reorderable) + Markdown Description/Notes with auto TOC. Project pages: abstract field + Markdown body (assumed, unchallenged).

## Paused at (Dec 16, 2026, evening)
- Q11 asked, unanswered: Blog vs Hobby — one engine with two sections and separate tags (recommended), one engine with shared tags, or Hobby as just a blog category. Resume here; do not re-ask unprompted, and do not push to Nazifs-Website until the grill is done.

## Pivot (Brice, Dec 17, 2026) — scrap the dynamic app
- Scrap edit-in-place UI, auth/magic-link allowlist, database, autosave/publish UI, drag-and-drop UI, and settings UI. Supersedes Q1 (editor), Q4 (editable surface), Q5 (auth), Q6 (backend free tiers), Q7 (DB + export), Q9 (publish model).
- New direction: host free on GitHub (GitHub Pages, static). Nazif adds content by moving LaTeX/Markdown files into proper folders, with maybe a little code/config for cards, names, etc.
- Kept: mockup design (modernizing overrides allowed), Q2 content types (blog, courses, Projects = publications/talks, Hobby blog-style), Q3 Ongoing/Past + type pill, Q8 KaTeX + theorem/proof blocks + macros, Q10 hybrid class pages adapted to folders, taggable blogs. Q11 Blog/Hobby relationship still open.
- Constraint: GitHub Pages on GitHub Free requires a public repository; Nazifs-Website is currently private, so free Pages hosting means making it public (or a paid plan). Site itself is public either way.
- Card metadata (title/date/tags/image/status/type) should come from file frontmatter so adding a card = adding one file, no code edit.
- Public repo is fine (Brice, Dec 17, 2026): drafts stay on Nazif's local machine; he only pushes/uploads when ready. No draft UI needed.
- File types (Brice, Dec 17, 2026): both Markdown posts and LaTeX files, and maybe text/document files too.
- File behavior (Brice, Dec 17, 2026): .md, .tex, and .txt render as pages. PDFs and .docx are downloadable attachments, but when placed with a page they also render as part of that page (interpreted: auto-attachment section; PDF embedded viewer + download, .docx converted preview + download — confirm in build spec).
- CI/CD (Brice, Dec 17, 2026): GitHub Actions workflows on upload/push to automatically build/update the site and guard against breakage — validate content, build, deploy to Pages only on success.
- Upload workflow (Brice, Dec 17, 2026): Nazif works locally — moves files into folders on his machine, previews the site locally, pushes with git when it looks good, GitHub workflow builds/deploys. He's smart and willing to learn git. Local preview must be one simple command.
- Ownership (Brice, Dec 17, 2026): build under BriceOckman/Nazifs-Website for now, transfer to Nazif later when finished; he hasn't given his GitHub details yet and won't until it's done. Design for transfer: no hardcoded owner/URL/base path, relative links, one config value to change on transfer/rename.
- Hobby scrapped for now (Brice, Dec 17, 2026): Nazif hasn't fleshed out what he wants for it. No Hobby page/nav in MVP; folder architecture should make adding it later trivial. Resolves Q11 by removal.
- Stack (Dec 17, 2026): Astro (content collections for frontmatter validation, image optimization, GitHub Actions deploy to Pages). Nazif installs Node once; local preview via npm run dev.
- Conversion research (Dec 17, 2026): .tex -> Markdown is NOT 100% lossless in general. Pandoc's own guide: conversions from formats more expressive than Markdown "can be expected to be lossy." Local test (pandoc 3.9): simple prose/math/lists convert cleanly; custom macros expand, theorem becomes a div, footnote survives; but tikz-cd diagram dropped silently, \label/\eqref pass through in forms KaTeX cannot render, \cite becomes a placeholder needing bibliography data, multicolumn table flattened. KaTeX is a math subset: no \label/\ref/\eqref, no TikZ/packages. AI conversion can map structure to site conventions better than raw Pandoc but cannot guarantee fidelity and can silently alter math; needs verification (math-span comparison, KaTeX parse check in CI, visual check vs PDF) and keeping the original .tex/PDF as attachment. Brice proposal pending: Markdown-only site, AI converts text files before upload.
- Revised .tex model (Brice, Dec 17, 2026): keep .tex files. A Markdown file carries the card/metadata (and summary) and links out to the .tex file rendered as the next/detail page. Conversion at build time (Pandoc in CI; original .tex/PDF downloadable).
- Page structure (Dec 17, 2026): card .md -> detail page (abstract/authors/summary per mockup) -> full rendered .tex page. Entry = folder with index.md + document files + attachments.
- CI strictness (Dec 17, 2026): strict — bad content (frontmatter, conversion, KaTeX parse, broken links, oversized images) blocks deploy; live site stays on last good version.
- Defaults bundle accepted (Brice, Dec 17, 2026): home.md + site.yaml settings, headshots folder click-to-cycle, teaching folder per course with auto syllabus/homework, blog free-form tags + RSS + no comments/search, projects frontmatter fields, dark mode kept, mobile fresh, SEO basics, no analytics, placeholder seeding, templates + Nazif README, repo private under Brice during build. GRILL DONE. Consolidated spec: SPEC.md.

## Open question queue (remaining, after Q11)
1. Tags in detail: free-form with autocomplete vs fixed list, tag rename/merge/delete, tag pages/filtering behavior.
2. Blog/Hobby extras: comments, RSS, search, dates/slugs/permalinks, scheduled posts.
3. Media: upload types and size limits (photos, syllabus/homework PDFs, CV), where files live on free tiers, image resizing.
4. Teaching detail: per-semester course pages vs one page per course, announcements, office hours.
5. Domain: does Nazif have one, or is buying one (~$12/yr) in scope? Who owns the hosting/domain accounts.
6. Allowlist detail: which two emails (server config only), who can change the allowlist, lockout recovery.
7. Public extras: CV page vs PDF only, contact form vs email link, analytics, SEO/social previews.
8. Ordering/deletion: how cards/posts are reordered, archive vs delete, undo beyond the GitHub export.
9. Handover: repo ownership, Brice's admin access after launch, who maintains it.
