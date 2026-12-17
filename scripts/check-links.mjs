#!/usr/bin/env node
// Checks every internal link, image and file reference in the built site (dist/),
// including #anchors. Run after `npm run build`. Exit code 1 = broken links.
import fs from 'node:fs';
import path from 'node:path';
import { base } from '../src/lib/site.mjs';

const DIST = path.resolve('dist');
if (!fs.existsSync(DIST)) {
  console.error('✖ dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = [];
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) htmlFiles.push(p);
  }
};
walk(DIST);

const idCache = new Map();
const idsOf = (file) => {
  if (!idCache.has(file)) {
    const html = fs.readFileSync(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idCache.get(file);
};

/** dist file that serves a URL path, or null. */
function resolveTarget(urlPath) {
  const p = decodeURIComponent(urlPath);
  const candidates = p.endsWith('/') ? [path.join(DIST, p, 'index.html')] : [path.join(DIST, p), path.join(DIST, p, 'index.html'), path.join(DIST, `${p}.html`)];
  return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) ?? null;
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const broken = [];
let checked = 0;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const pageUrl = '/' + path.relative(DIST, file).split(path.sep).join('/').replace(/index\.html$/, '');
  const refs = [];
  for (const m of html.matchAll(/\s(href|src)="([^"]*)"/g)) refs.push(decode(m[2]));
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) for (const part of m[1].split(',')) refs.push(decode(part.trim().split(/\s+/)[0]));

  for (const ref of refs) {
    if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) continue; // external, mailto:, data:
    checked++;
    const [beforeHash, hash] = ref.split('#');
    const pathPart = beforeHash.split('?')[0];
    let target;
    if (pathPart === '') target = file;
    else {
      let urlPath;
      if (pathPart.startsWith('/')) {
        if (!pathPart.startsWith(base)) {
          broken.push({ file, ref, why: `does not start with the base path "${base}" (write links relative or starting with /, the site adds the base)` });
          continue;
        }
        urlPath = '/' + pathPart.slice(base.length);
      } else {
        urlPath = new URL(pathPart, `http://x${pageUrl}`).pathname;
      }
      target = resolveTarget(urlPath);
      if (!target) {
        broken.push({ file, ref, why: 'points to a page or file that does not exist' });
        continue;
      }
    }
    if (hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(hash))) {
      broken.push({ file, ref, why: `anchor #${hash} does not exist on the target page` });
    }
  }
}

const gh = !!process.env.GITHUB_ACTIONS;
for (const b of broken) {
  const where = path.relative(DIST, b.file);
  console.error(`✖ dist/${where}: "${b.ref}" ${b.why}`);
  if (gh) console.log(`::error title=Broken link::dist/${where}: "${b.ref}" ${b.why}`);
}
if (broken.length) {
  console.error(`\n${broken.length} broken link(s) in ${htmlFiles.length} pages. The site was not published.`);
  process.exit(1);
}
console.log(`✔ Links OK (${checked} internal references in ${htmlFiles.length} pages).`);
