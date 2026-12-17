// Content collections: every index.md is validated against these schemas at
// build time. A wrong or missing field fails the build (and CI) with the file name.
// To add a field: add it here, then use it in the page under src/pages/.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Folder name = URL slug: content/blog/my-post/index.md -> id "my-post". */
const entryId = ({ entry }: { entry: string }) => entry.split('/')[0];

const common = {
  /** true = only visible in `npm run dev`, never published. */
  draft: z.boolean().default(false),
};

const blog = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './content/blog', generateId: entryId }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      summary: z.string().min(1, 'summary is shown on the blog card; write one sentence'),
      tags: z.array(z.string().min(1)).default([]),
      image: image().optional(),
      image_alt: z.string().default(''),
      ...common,
    }),
});

const link = z.object({ label: z.string().min(1), url: z.url() });

const projects = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './content/projects', generateId: entryId }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      type: z.enum(['publication', 'talk']),
      status: z.enum(['ongoing', 'past']),
      authors: z.array(z.string().min(1)).min(1, 'list at least one author/speaker'),
      affiliation: z.string().optional(),
      /** Journal / arXiv / "In preparation" for publications. */
      venue: z.string().optional(),
      /** Conference or seminar name for talks. */
      event: z.string().optional(),
      location: z.string().optional(),
      date: z.coerce.date(),
      summary: z.string().min(1, 'summary is shown on the project card; write one sentence'),
      links: z.array(link).default([]),
      image: image().optional(),
      image_alt: z.string().default(''),
      ...common,
    }),
});

const teaching = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './content/teaching', generateId: entryId }),
  schema: ({ image }) =>
    z.object({
      number: z.string().min(1), // "MATH 152"
      name: z.string().min(1), // "Calculus II for Engineers"
      year: z.number().int().min(2000).max(2100),
      term: z.enum(['Spring', 'Summer', 'Fall', 'Winter']),
      role: z.string().optional(), // "Teaching Assistant", "Instructor"
      summary: z.string().optional(),
      image: image().optional(),
      image_alt: z.string().default(''),
      /** Optional titles/due dates for files in homework/. Unlisted files still appear. */
      homework: z
        .array(
          z.object({
            file: z.string().min(1),
            title: z.string().optional(),
            due: z.coerce.date().optional(),
          }),
        )
        .default([]),
      ...common,
    }),
});

/** Extra Markdown documents inside entry folders (notes, handouts, appendices...). */
const docs = defineCollection({
  loader: glob({
    pattern: ['blog/*/**/*.md', 'projects/*/**/*.md', 'teaching/*/**/*.md', '!**/index.md', '!**/_*', '!**/_*/**'],
    base: './content',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string().optional(),
    summary: z.string().optional(),
    date: z.coerce.date().optional(),
    ...common,
  }),
});

const home = defineCollection({
  loader: glob({ pattern: 'home.md', base: './content', generateId: () => 'home' }),
  schema: z.object({
    title: z.string().default('Home'),
  }),
});

export const collections = { blog, projects, teaching, docs, home };
