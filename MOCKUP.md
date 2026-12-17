# Mockup notes — Claude Design "Nazif Nafi Website"

Inspected read-only Dec 16, 2026. Claude may override to modernize (Brice).

## Design system
- Centered single column (~1050px), generous whitespace, hairline rules, section headings above full-width dark rules. No hero banners/gradients.
- Palette: warm cream background (~#FAF7F0), white cards, beige image placeholders (~#EFE6D8), warm taupe hairlines/secondary text, near-black warm ink, single deep maroon accent (~#7A1F2B) for eyebrow, active nav underline, active TOC item, card hover.
- Typography: editorial serif display (Newsreader/Source Serif feel) for wordmark, titles, headings, years, project/blog titles; humanist sans for UI/meta; letter-spaced uppercase eyebrows.
- Dark mode via header moon toggle (charcoal bg, cream text).
- Header: "Nazif Nafi" wordmark left; nav Home, Teaching, Projects, Blog, Hobby; dark-mode toggle. Footer: "PhD student @ Texas A&M University" left; LinkedIn, Instagram, Email icons + CV pill right.
- Cards: white, thin warm-gray border, ~8px radius, beige image top; hover lift + maroon border/title.
- Detail template (Class, Project): square thumbnail left of title, narrow TOC block with left hairline (not sticky), stacked sections below. Blog post: ~720px reading column.

## Pages
- Home: maroon eyebrow "PHD STUDENT · TEXAS A&M UNIVERSITY", huge serif name, bio; right a rotated polaroid photo stack, click to cycle 4 photos; below, explanation H2 + two serif text columns.
- Teaching: grouped by year (large serif year + full-width rule), 3-col class cards, 60% image / 40% text (class number + name), card links to class page.
- Class page (Math 152 — Calc II for Engineers): thumbnail, number + name same size; TOC Description / Syllabus / Notes (sections + subsections) / Homework (HW 1-3); body sections in that order.
- Projects: "Ongoing projects" 2 large cards, "Past projects" 3 smaller cards; image, name, short description, status.
- Project page: thumbnail, title, authors, italic affiliation; TOC Abstract + numbered sections/subsections; abstract paragraph then sections.
- Blog: post rows (4:3 image with date pill overlapping bottom, serif title with inline tag pills, summary), right rail "TOPICS" tag filter list.
- Blog post: back link, serif title, date + tags metadata right, body unspecified (placeholder block).

## Open comments (all Brice, Oct 8, 2026; Claude replies say done, design reflects them)
1. Teaching year headings bigger + long underline across page.
2. Teaching cards 60% image / 40% writing.
3. Class page: "Math 152" font same size as class name.

## Gaps
- Hobby is in nav on every page but has no artboard (dead link).
- No mobile/responsive artboards. Blog post body typography unspecified.
- All content placeholder except name, PhD/Texas A&M affiliation, nav, Math 152 example, years 2025/2026, structural labels, 4-photo concept, footer link labels. No real photos/text yet.
