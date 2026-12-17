# content/blog/

One folder per post: `<slug>/index.md`. Template: `templates/blog-post/`.

Front matter: `title`, `date`, `summary` (required); `tags` (free-form list; each tag
gets `/blog/tags/<tag-slug>/`), `updated`, `image` + `image_alt`, `draft`.
Sorted newest first. The slug `tags` is reserved. Extra files in the folder are
listed under "Files" on the post. RSS: `/rss.xml` (src/pages/rss.xml.ts).
