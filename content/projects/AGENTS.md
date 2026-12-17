# content/projects/

One folder per paper or talk: `<slug>/index.md`. Template: `templates/project/`.

Front matter: `title`, `type` (publication|talk), `status` (ongoing|past), `authors`,
`date`, `summary` (required); `affiliation`, `venue` (publications), `event`/`location`
(talks), `links` [{label, url}], `image` + `image_alt`, `draft`.

Body: start with `## Abstract`; later `##`/`###` headings are numbered automatically.
Full text: first `.tex` file (e.g. `paper.tex`) becomes "Read full text"; same-named
`paper.pdf` is its download; `references.bib` enables citations; figures via
`\includegraphics`. Listing groups by status (ongoing → 2-col large, past → 3-col).
