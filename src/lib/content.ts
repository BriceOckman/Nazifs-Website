// Page-facing helpers: published entries, tags, and the documents/attachments
// that live in each entry folder.
import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  listEntryFiles,
  docUrl,
  fileUrl,
  urlForContentPath,
  collectionDir,
  humanize,
  formatSize,
} from './entries.mjs';
import { convertDocument } from './pandoc.mjs';
import { withBase } from './site.mjs';

export type Collection = 'blog' | 'projects' | 'teaching';
export type EntryFile = ReturnType<typeof listEntryFiles>[number];

/** Entries of a collection, without drafts in production builds. */
export async function getPublished<C extends Collection>(collection: C): Promise<CollectionEntry<C>[]> {
  const all = await getCollection(collection);
  return all.filter((e) => import.meta.env.DEV || !(e.data as { draft?: boolean }).draft);
}

export const byDateDesc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.valueOf() - a.data.date.valueOf();

const TERM_ORDER = { Winter: 0, Spring: 1, Summer: 2, Fall: 3 } as const;
export const byTermDesc = (a: CollectionEntry<'teaching'>, b: CollectionEntry<'teaching'>) =>
  b.data.year - a.data.year ||
  TERM_ORDER[b.data.term] - TERM_ORDER[a.data.term] ||
  a.data.number.localeCompare(b.data.number, 'en', { numeric: true });

// ------------------------------- Tags -------------------------------

export function tagSlug(tag: string) {
  return tag
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function tagUrl(tag: string) {
  return withBase(`blog/tags/${tagSlug(tag)}/`);
}

/** All tags with counts, most used first. Tags differing only in case are merged. */
export function collectTags(posts: CollectionEntry<'blog'>[]) {
  const map = new Map<string, { slug: string; label: string; count: number }>();
  for (const p of posts) {
    for (const t of p.data.tags) {
      const slug = tagSlug(t);
      const cur = map.get(slug) ?? { slug, label: t, count: 0 };
      cur.count++;
      map.set(slug, cur);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

// ------------------------- Entry documents -------------------------

export interface DocPage {
  collection: Collection;
  slug: string;
  file: EntryFile;
  title: string;
  url: string;
  /** Same-named PDF next to a .tex/.md file, e.g. paper.tex + paper.pdf. */
  pdf?: EntryFile;
  summary?: string;
}

/** Turns a relative path used inside a document into a URL, trying common image extensions. */
export function assetResolver(collection: Collection, slug: string, sourceAbs: string) {
  return (rel: string) => {
    const clean = decodeURIComponent(rel.split('#')[0]);
    const base = path.resolve(path.dirname(sourceAbs), clean);
    const candidates = [base, ...['.png', '.jpg', '.jpeg', '.svg', '.webp', '.pdf'].map((e) => base + e)];
    const hit = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    if (!hit) return null;
    const inside = path.relative(path.join(collectionDir(collection), slug), hit);
    if (inside.startsWith('..')) return urlForContentPath(hit);
    return fileUrl(collection, slug, inside.split(path.sep).join('/'));
  };
}

/** Title of a .md/.tex/.txt document. */
async function docTitle(collection: Collection, slug: string, file: EntryFile) {
  if (file.ext === '.md') {
    const docs = await getCollection('docs');
    const doc = docs.find((d) => d.id === `${collection}/${slug}/${file.stem}`);
    return { title: doc?.data.title ?? file.title, summary: doc?.data.summary, draft: doc?.data.draft ?? false };
  }
  if (file.ext === '.tex') {
    const out = convertDocument(file.abs, { resolveAsset: assetResolver(collection, slug, file.abs) });
    return { title: out.titleText || file.title, summary: undefined, draft: false };
  }
  return { title: file.title, summary: undefined, draft: false };
}

/** Rendered-page documents (.md/.tex/.txt) in an entry folder. */
export async function getDocPages(collection: Collection, slug: string): Promise<DocPage[]> {
  const files = listEntryFiles(collection, slug);
  const pdfs = new Map(files.filter((f) => f.kind === 'pdf').map((f) => [f.stem, f]));
  const out: DocPage[] = [];
  for (const file of files) {
    if (file.kind !== 'page') continue;
    const { title, summary, draft } = await docTitle(collection, slug, file);
    if (draft && !import.meta.env.DEV) continue;
    out.push({ collection, slug, file, title, summary, url: docUrl(collection, slug, file.rel), pdf: pdfs.get(file.stem) });
  }
  return out;
}

export interface Attachment {
  file: EntryFile;
  title: string;
  url: string;
  size: string;
  kind: 'pdf' | 'docx' | 'other';
  /** HTML preview for .docx files. */
  preview?: string;
}

/**
 * Downloadable files in an entry folder: PDFs (not paired with a .tex/.md page),
 * .docx (with a converted preview), and anything else. Images and .bib files are
 * assets used by documents, so they are not listed.
 */
export function getAttachments(collection: Collection, slug: string, opts: { folder?: string; exclude?: string[] } = {}): Attachment[] {
  const files = listEntryFiles(collection, slug);
  const pageStems = new Set(files.filter((f) => f.kind === 'page').map((f) => f.stem));
  return files
    .filter((f) => (opts.folder === undefined ? true : f.folder === opts.folder))
    .filter((f) => !opts.exclude?.includes(f.folder))
    .filter((f) => f.kind === 'pdf' || f.kind === 'docx' || f.kind === 'other')
    .filter((f) => !(f.kind === 'pdf' && pageStems.has(f.stem)))
    .map((file) => {
      const a: Attachment = {
        file,
        title: file.title,
        url: fileUrl(collection, slug, file.rel),
        size: formatSize(file.size),
        kind: file.kind === 'pdf' ? 'pdf' : file.kind === 'docx' ? 'docx' : 'other',
      };
      if (file.kind === 'docx') {
        a.preview = convertDocument(file.abs, { resolveAsset: assetResolver(collection, slug, file.abs) }).html;
      }
      return a;
    });
}

export { humanize, fileUrl, docUrl, formatSize };
