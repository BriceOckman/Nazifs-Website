# Nazif Nafi — personal website

Static academic website (Astro, hosted free on GitHub Pages). You add content by
putting files in folders; you never need to edit code. Everything currently on the
site is **placeholder content** — replace or delete it.

Design notes: [SPEC.md](SPEC.md) (authoritative), [GRILL.md](GRILL.md), [MOCKUP.md](MOCKUP.md).

## One-time setup

1. Install **Node.js 22 or newer** (LTS) from <https://nodejs.org>.
2. Install **Pandoc** from <https://pandoc.org/installing.html> (turns `.tex` and `.docx` into web pages).
3. Install **Git**, clone this repository, then in its folder run:

```bash
npm install
```

## Preview locally

```bash
npm run dev
```

Open <http://localhost:4321>. The page reloads when you save a file. Stop with `Ctrl+C`.

Before pushing, you can run exactly what GitHub will check:

```bash
npm run ci
```

## Where things go

| What | Where |
| --- | --- |
| Home page bio + "about" text | `content/home.md` (text before the first `##` is the bio) |
| Name, eyebrow, footer, email, social links, CV, math macros | `site.yaml` |
| Blog post | `content/blog/<post-name>/index.md` + any files |
| Paper or talk | `content/projects/<project-name>/index.md` + `paper.tex`, `paper.pdf`, `slides.pdf`… |
| Course | `content/teaching/<course-name>/index.md` + `syllabus.pdf`, `notes/`, `homework/` |
| Home page photos | `public/images/headshots/` (shown in file-name order: `01-…jpg`, `02-…jpg`) |
| CV | `public/cv.pdf` |
| Copy-paste starting points | `templates/` |

**Folder and file names:** lowercase letters, digits and `-` only (e.g. `math-152-spring-2027`,
`hw-01.pdf`). The folder name becomes the web address.

## Add content

**Blog post** — copy `templates/blog-post/` to `content/blog/my-post-name/`, edit the
top block (title, date, summary, tags), write below it. Files you drop in the folder
(PDF, Word, `.tex`, `.txt`) appear under "Files" at the end of the post.

**Paper or talk** — copy `templates/project/` to `content/projects/my-paper/`. Set
`type: publication` or `type: talk`, and `status: ongoing` or `status: past`.
Add `paper.tex` + `paper.pdf` (+ `references.bib`, figures) for a "Read full text"
page; add `slides.pdf` for talks. See `templates/paper.tex` for what converts well
(TikZ does not — export diagrams as PNG/SVG; the PDF always keeps the original).

**Course** — copy `templates/course/` to `content/teaching/math-152-spring-2027/`.
Put `syllabus.pdf` in the folder, lecture notes (`.md`, `.tex` or `.pdf`) in `notes/`,
homework (`.pdf`, `.md` or `.tex`) in `homework/`. They are listed automatically;
optional titles and due dates go in the `homework:` list in `index.md`.

**Photos** — put JPEGs in `public/images/headshots/`. Name them `01-…`, `02-…` to set
the order; the rest of the name becomes the description (`02-at-the-board.jpg`).
Portrait photos work best; keep each under 5 MB.

**Cover images** — put `cover.jpg` in an entry folder and add `image: ./cover.jpg`
(and `image_alt:`) to its top block. Without one, a neutral placeholder is shown.

**Drafts** — add `draft: true` to the top block: visible in `npm run dev`, never published.
Files or folders starting with `_` (e.g. `_scratch.tex`) are ignored completely.

## Writing math

- Inline `$x^2$`, display `$$ … $$` on their own lines. Not `\( \)` or `\[ \]`.
- Theorem-style blocks (numbered automatically):

  ```markdown
  :::theorem[Optional name]{#thm-main}
  Statement.
  :::

  :::proof
  Proof.
  :::
  ```

  Also: `lemma`, `proposition`, `corollary`, `definition`, `example`, `exercise`, `remark`,
  `solution`, `note`. Write `[](#thm-main)` to get "Theorem 1" as a link.
- Number an equation with `\tag{1}` inside `$$ … $$`.
- Shortcuts like `\R`, `\norm{v}` are defined in `site.yaml` under `math: macros:`.

## Publish

```bash
git add -A
git commit -m "Add post on generating functions"
git push
```

GitHub then checks and builds the site. If everything passes, the live site
updates in about two minutes. Nothing is published until you push.

## What GitHub checks (and what a failure means)

Every push runs **Validate, build and deploy** (repository → **Actions** tab):

1. **Content** — folder/file names, supported file types, image sizes (≤ 5 MB, ≤ 5000 px),
   every formula parses, `.tex`/`.docx` convert, PDFs are real PDFs, homework entries
   match files, no secret files.
2. **Front matter** — the top block of each `index.md` has the right fields and types.
3. **Build** — the site compiles.
4. **Links** — every internal link, image, file and `#anchor` exists.

A red ❌ means **nothing was published**; the live site stays on the last good version.
Open the failed run: each error names the file (and line) and how to fix it. Fix it,
commit, push again. Run `npm run ci` locally to see the same errors before pushing.
Yellow warnings (e.g. a TikZ diagram left out of the web version) do not block publishing.

## Hosting setup (once, by the repository owner)

- Repository **Settings → Pages → Source: GitHub Actions**. On a free GitHub plan the
  repository must be public.
- While placeholder content is live, `noindex: true` in `site.yaml` keeps search
  engines from indexing the site. Set it to `false` when the real content lands.
- Only pushes to `main` are published. The site address and base path are detected
  automatically, so renaming or transferring the repository needs no changes.
  A custom domain on Pages is detected too; only for hosting elsewhere set `url:` in `site.yaml`.
