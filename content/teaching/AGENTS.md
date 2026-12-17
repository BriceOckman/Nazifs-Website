# content/teaching/

One folder per course offering: `<slug>/index.md`, e.g. `math-152-spring-2026`.
Template: `templates/course/`.

Front matter: `number`, `name`, `year`, `term` (Spring|Summer|Fall|Winter) required;
`role`, `summary`, `image` + `image_alt`, `homework` [{file, title, due}], `draft`.

Folder → class page sections:
- body of index.md → Description (its `##` headings go in the contents list)
- `syllabus.pdf` (or syllabus.md/.tex) → Syllabus
- `notes/` → Notes (.md/.tex pages, PDFs listed)
- `homework/` → Homework (`homework:` entries override titles/due dates; validated)
- anything else → Files
Listing groups by `year` (newest first), then term.
