# templates/ — copy-paste starters (not built into the site)

| Template | Copy to |
| --- | --- |
| `blog-post/` | `content/blog/<slug>/` |
| `project/` | `content/projects/<slug>/` |
| `course/` (with `notes/`, `homework/`) | `content/teaching/<slug>/` |
| `note.md` | any entry folder, as an extra page |
| `paper.tex` | a project folder, as the full-text paper |

Each template must pass `npm run ci` when copied verbatim (optional image lines are
commented out for that reason). When a schema field changes in
`src/content.config.ts`, update the matching template.
