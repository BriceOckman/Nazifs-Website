// Folder-based content model. Every entry is content/<collection>/<slug>/index.md
// plus any files next to it. This module lists those files and works out the
// URL each one gets. Shared by Astro pages, the markdown link plugin and scripts/.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, withBase } from './site.mjs';

export const CONTENT_DIR = path.join(ROOT, 'content');
export const COLLECTIONS = ['blog', 'projects', 'teaching'];

/** Files rendered as their own web page. */
export const PAGE_EXTS = ['.md', '.tex', '.txt'];
export const IMAGE_EXTS = ['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg'];
/** Everything Nazif may put in an entry folder. Anything else fails CI with a hint. */
export const ALLOWED_EXTS = [
  ...PAGE_EXTS,
  ...IMAGE_EXTS,
  '.pdf', '.docx', '.bib', '.zip', '.csv', '.py', '.m', '.ipynb', '.sage', '.nb', '.mp4',
];

/** Folder and file names: lowercase letters, digits, "-", "_" and "." only. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const FILENAME_RE = /^[a-z0-9][a-z0-9._-]*$/;

/** Dotfiles and anything starting with "_" are private scratch files: ignored and never published. */
export function isIgnored(name) {
  return name.startsWith('.') || name.startsWith('_');
}

export function collectionDir(collection) {
  return path.join(CONTENT_DIR, collection);
}

/** Entry folders (slugs) of a collection, in folder order. */
export function listEntrySlugs(collection) {
  const dir = collectionDir(collection);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !isIgnored(d.name))
    .map((d) => d.name)
    .sort();
}

function kindOf(ext) {
  if (PAGE_EXTS.includes(ext)) return 'page';
  if (IMAGE_EXTS.includes(ext)) return 'image';
  if (ext === '.pdf') return 'pdf';
  if (ext === '.docx') return 'docx';
  if (ext === '.bib') return 'bib';
  return 'other';
}

export const naturalCompare = (a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });

/** "hw-01.pdf" -> "Homework 1", "week-02-series.md" -> "Week 2 series", "syllabus.pdf" -> "Syllabus". */
export function humanize(fileName) {
  let s = fileName.replace(/\.[^.]+$/, '');
  s = s.replace(/^(hw|homework)[-_ ]?0*(\d+)/i, 'Homework $2');
  s = s.replace(/[-_]+/g, ' ').replace(/\b0+(\d)/g, '$1').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** URL of the raw file (download / embed). */
export function fileUrl(collection, slug, rel) {
  return withBase(`files/${collection}/${slug}/${rel}`);
}

/** URL of the rendered page for a .md/.tex/.txt file. */
export function docUrl(collection, slug, rel) {
  return withBase(`${collection}/${slug}/${docPath(rel)}/`);
}

/** "notes/week-01.md" -> "notes/week-01" (route parameter for doc pages). */
export function docPath(rel) {
  return rel.replace(/\.[^./]+$/, '');
}

/**
 * All files in an entry folder (recursively), except index.md and ignored files.
 * Each item: { rel, name, ext, abs, size, kind, folder, stem, title }
 *   folder: first sub-folder ('' for files directly in the entry folder)
 */
export function listEntryFiles(collection, slug) {
  const root = path.join(collectionDir(collection), slug);
  const out = [];
  const walk = (dir, relDir) => {
    if (!fs.existsSync(dir)) return;
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (isIgnored(d.name)) continue;
      const rel = relDir ? `${relDir}/${d.name}` : d.name;
      const abs = path.join(dir, d.name);
      if (d.isDirectory()) walk(abs, rel);
      else if (d.isFile()) {
        if (rel === 'index.md') continue;
        const ext = path.extname(d.name).toLowerCase();
        out.push({
          rel,
          name: d.name,
          ext,
          abs,
          size: fs.statSync(abs).size,
          kind: kindOf(ext),
          folder: relDir ? relDir.split('/')[0] : '',
          stem: docPath(rel),
          title: humanize(d.name),
        });
      }
    }
  };
  walk(root, '');
  return out.sort((a, b) => naturalCompare(a.rel, b.rel));
}

/** Every file of every entry: [{ collection, slug, file }]. */
export function listAllFiles() {
  const all = [];
  for (const collection of COLLECTIONS) {
    for (const slug of listEntrySlugs(collection)) {
      for (const file of listEntryFiles(collection, slug)) all.push({ collection, slug, file });
    }
  }
  return all;
}

/**
 * Map an absolute path inside content/<collection>/<slug>/ to its public URL:
 * rendered page for .md/.tex/.txt, raw file otherwise. Returns null if outside an entry.
 */
export function urlForContentPath(absPath) {
  const rel = path.relative(CONTENT_DIR, absPath).split(path.sep);
  if (rel.length < 3 || rel[0] === '..' || !COLLECTIONS.includes(rel[0])) return null;
  const [collection, slug, ...rest] = rel;
  const inner = rest.join('/');
  if (inner === 'index.md') return withBase(`${collection}/${slug}/`);
  const ext = path.extname(inner).toLowerCase();
  if (PAGE_EXTS.includes(ext)) return docUrl(collection, slug, inner);
  return fileUrl(collection, slug, inner);
}

/** Human-readable file size. */
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const MIME = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.tex': 'text/x-tex; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.bib': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
  '.m': 'text/plain; charset=utf-8',
  '.sage': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.zip': 'application/zip',
  '.mp4': 'video/mp4',
};
export function mimeType(ext) {
  return MIME[ext] ?? 'application/octet-stream';
}
