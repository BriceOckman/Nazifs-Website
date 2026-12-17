// Serves every file inside entry folders at /files/<collection>/<slug>/<path>,
// so PDFs, .tex sources, homework, images used by .tex files etc. are downloadable.
// Files of draft entries are not published.
import fs from 'node:fs';
import type { APIRoute, GetStaticPaths } from 'astro';
import { listEntryFiles, mimeType, COLLECTIONS } from '../../lib/entries.mjs';
import { getPublished, type Collection } from '../../lib/content';

export const getStaticPaths = (async () => {
  const paths = [];
  for (const collection of COLLECTIONS as Collection[]) {
    for (const entry of await getPublished(collection)) {
      for (const file of listEntryFiles(collection, entry.id)) {
        paths.push({ params: { path: `${collection}/${entry.id}/${file.rel}` }, props: { abs: file.abs, ext: file.ext } });
      }
    }
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { abs, ext } = props as { abs: string; ext: string };
  return new Response(fs.readFileSync(abs), { headers: { 'Content-Type': mimeType(ext) } });
};
