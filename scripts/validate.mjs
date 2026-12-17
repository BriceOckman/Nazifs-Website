#!/usr/bin/env node
// Strict content checks, run by CI before every build (and by `npm run validate`).
// Every problem names the file (and line where possible) and says how to fix it.
// Exit code 1 = at least one error = the site is NOT deployed.
//
// Checks: site.yaml, folder layout, file names/types, YAML front matter syntax,
// homework references, image sizes, KaTeX parsing of every math span in .md files,
// .tex/.docx conversion with Pandoc (+ KaTeX for the converted math), PDF/.txt sanity,
// and stray secret files. Front matter *schemas* are checked by `astro sync`.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import { visit } from 'unist-util-visit';

const errors = [];
const warnings = [];
const ROOT = process.cwd();
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const err = (file, message, line) => errors.push({ file: rel(file), line, message });
const warn = (file, message, line) => warnings.push({ file: rel(file), line, message });

// site.yaml is validated on import; report its error nicely.
let site, entries, pandoc, math, THEOREM_TYPES;
try {
  ({ site } = await import('../src/lib/site.mjs'));
  entries = await import('../src/lib/entries.mjs');
  pandoc = await import('../src/lib/pandoc.mjs');
  math = await import('../src/lib/math.mjs');
  ({ THEOREM_TYPES } = await import('../src/lib/markdown/remark-theorems.mjs'));
} catch (e) {
  console.error(`✖ ${e.message}`);
  process.exit(1);
}
const { CONTENT_DIR, COLLECTIONS, SLUG_RE, FILENAME_RE, ALLOWED_EXTS, IMAGE_EXTS, PAGE_EXTS, isIgnored, listEntrySlugs, listEntryFiles, collectionDir } = entries;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_SIDE = 5000;
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const DOC_FILES = new Set(['AGENTS.md', 'README.md']);

// ------------------------------------------------------------ helpers
function splitFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: null, body: src, bodyLine: 1 };
  return { yaml: m[1], body: src.slice(m[0].length), bodyLine: m[0].split('\n').length };
}

function parseFrontmatter(file, src, { required = true } = {}) {
  const fm = splitFrontmatter(src);
  if (fm.yaml === undefined) {
    if (required) err(file, 'missing front matter: the file must start with a "---" block (copy it from templates/).', 1);
    return { data: {}, ...fm };
  }
  const doc = YAML.parseDocument(fm.yaml);
  if (doc.errors.length) {
    for (const e of doc.errors) {
      const line = (e.linePos?.[0]?.line ?? 0) + 1;
      err(file, `front matter is not valid YAML: ${e.message.split('\n')[0]}. Tip: put text containing ":" or "#" in "quotes".`, line);
    }
    return { data: {}, ...fm };
  }
  return { data: doc.toJS() ?? {}, ...fm };
}

const mdProcessor = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkDirective);

/** KaTeX-parse every math span; check theorem block names and LaTeX-style delimiters. */
function checkMarkdown(file, src) {
  const { body, bodyLine } = splitFrontmatter(src);
  const offset = bodyLine - 1;
  const tree = mdProcessor.parse(body);
  visit(tree, (node) => {
    const line = (node.position?.start.line ?? 0) + offset;
    if (node.type === 'inlineMath' || node.type === 'math') {
      const { error } = math.renderMath(node.value, node.type === 'math');
      if (error) err(file, `math does not parse in KaTeX: ${error}  (in: ${node.value.trim().slice(0, 80)})`, line);
    }
    if (node.type === 'containerDirective' && !THEOREM_TYPES[node.name.toLowerCase()]) {
      err(file, `unknown block ":::${node.name}". Use one of: ${Object.keys(THEOREM_TYPES).join(', ')}.`, line);
    }
  });
  // \( \) and \[ \] are LaTeX delimiters that Markdown silently eats.
  const lines = body.split('\n');
  let inFence = false;
  lines.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) inFence = !inFence;
    if (inFence) return;
    const noCode = l.replace(/`[^`]*`/g, '');
    if (/\\\(|\\\)|\\\[|\\\]/.test(noCode)) {
      err(file, 'uses \\( \\) or \\[ \\] for math. In Markdown write $...$ for inline math and $$...$$ for display math.', i + 1 + offset);
    }
  });
}

function checkSummary(file, data) {
  for (const key of ['summary', 'title']) {
    if (typeof data[key] === 'string' && /\$[^$]+\$/.test(data[key])) {
      warn(file, `"${key}" contains $...$ math, which is shown as plain text on cards. Use words or Unicode (e.g. √2).`);
    }
  }
}

async function checkImage(file, { headshot = false } = {}) {
  const size = fs.statSync(file).size;
  if (size > MAX_IMAGE_BYTES) {
    err(file, `image is ${(size / 1024 / 1024).toFixed(1)} MB (limit ${MAX_IMAGE_BYTES / 1024 / 1024} MB). Resize it (e.g. 2000 px wide) or export as JPEG/WebP.`);
  }
  if (path.extname(file).toLowerCase() === '.svg') return;
  try {
    const { default: sharp } = await import('sharp');
    const meta = await sharp(file).metadata();
    if (Math.max(meta.width ?? 0, meta.height ?? 0) > MAX_IMAGE_SIDE) {
      err(file, `image is ${meta.width}×${meta.height} px (limit ${MAX_IMAGE_SIDE} px on the long side). Resize it.`);
    }
    if (headshot && meta.width && meta.height && meta.width > meta.height * 1.2) {
      warn(file, 'headshot is landscape; the photo stack is portrait (4:5) so the sides will be cropped.');
    }
  } catch (e) {
    err(file, `image could not be read (${e.message}). Re-export it as JPEG, PNG or WebP.`);
  }
}

function checkPdf(file) {
  const fd = fs.openSync(file, 'r');
  const buf = Buffer.alloc(5);
  fs.readSync(fd, buf, 0, 5, 0);
  fs.closeSync(fd);
  if (buf.toString('latin1') !== '%PDF-') err(file, 'is not a valid PDF (it does not start with %PDF-). Re-export it.');
}

function checkConversion(file, collection, slug) {
  try {
    const out = pandoc.convertDocument(file, {
      resolveAsset: (r) => {
        const abs = path.resolve(path.dirname(file), decodeURIComponent(r));
        const candidates = [abs, ...['.png', '.jpg', '.jpeg', '.svg', '.webp', '.pdf'].map((e) => abs + e)];
        const hit = candidates.find((c) => fs.existsSync(c));
        if (!hit) {
          err(file, `refers to "${r}", which is not in the folder ${rel(path.dirname(file))}/.`);
          return null;
        }
        if (hit.endsWith('.pdf')) warn(file, `includes "${r}" as a PDF image; browsers cannot show PDF images inline. Export it as PNG or SVG.`);
        return `/files/${collection}/${slug}/${r}`;
      },
    });
    for (const m of out.mathErrors) err(file, `math does not parse in KaTeX after conversion: ${m.message}  (in: ${m.tex.trim().slice(0, 80)})`);
    for (const w of out.warnings) warn(file, `Pandoc: ${w}`);
    const unresolved = [...out.html.matchAll(/class="xref">\[([^\]]*)\]/g)].map((m) => m[1]);
    if (unresolved.length) warn(file, `references to unknown labels: ${[...new Set(unresolved)].join(', ')}`);
  } catch (e) {
    err(file, e.message);
  }
}

function checkName(file, name) {
  if (!FILENAME_RE.test(name)) {
    const suggestion = name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+/, '');
    err(file, `file/folder name "${name}" is not allowed: use lowercase letters, digits, "-", "_" and "." only (no spaces). Rename to "${suggestion}".`);
    return false;
  }
  return true;
}

// ------------------------------------------------------------ checks
// 1. home.md
const homeFile = path.join(CONTENT_DIR, 'home.md');
if (!fs.existsSync(homeFile)) err(homeFile, 'is missing. It holds the home page bio; copy it back from git history or templates/.');
else {
  const src = fs.readFileSync(homeFile, 'utf8');
  parseFrontmatter(homeFile, src, { required: false });
  checkMarkdown(homeFile, src);
}

// 2. Collections
for (const collection of COLLECTIONS) {
  const dir = collectionDir(collection);
  if (!fs.existsSync(dir)) continue;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (isIgnored(d.name) || DOC_FILES.has(d.name)) continue;
    const p = path.join(dir, d.name);
    if (!d.isDirectory()) {
      err(p, `files directly in content/${collection}/ are not published. Make a folder for it: content/${collection}/<name>/index.md (see templates/).`);
      continue;
    }
    if (!SLUG_RE.test(d.name)) {
      err(p, `folder name "${d.name}" becomes the page URL: use lowercase words joined by "-", e.g. "${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}".`);
    }
    if (collection === 'blog' && d.name === 'tags') err(p, '"tags" is reserved for tag pages. Rename this folder.');
  }

  for (const slug of listEntrySlugs(collection)) {
    const entryDir = path.join(dir, slug);
    const index = path.join(entryDir, 'index.md');
    if (!fs.existsSync(index)) {
      err(entryDir, `has no index.md. Every entry needs one (copy templates/${collection === 'blog' ? 'blog-post' : collection === 'projects' ? 'project' : 'course'}/index.md).`);
      continue;
    }
    const src = fs.readFileSync(index, 'utf8');
    const { data } = parseFrontmatter(index, src);
    checkSummary(index, data);
    checkMarkdown(index, src);

    // Walk the folder, checking names of folders too.
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (isIgnored(e.name)) continue;
        const p = path.join(d, e.name);
        if (!checkName(p, e.name)) continue;
        if (e.isDirectory()) walk(p);
      }
    };
    walk(entryDir);

    const files = listEntryFiles(collection, slug);
    const stems = new Map();
    for (const f of files) {
      if (!FILENAME_RE.test(f.name)) continue;
      if (!ALLOWED_EXTS.includes(f.ext)) {
        const hint = { '.doc': 'Save it as .docx or PDF.', '.heic': 'Export it as JPEG.', '.pages': 'Export it as PDF.', '.key': 'Export it as PDF.', '.pptx': 'Export it as PDF.' }[f.ext] ?? '';
        err(f.abs, `file type "${f.ext || '(none)'}" is not supported. ${hint} Allowed: ${ALLOWED_EXTS.join(' ')}`);
        continue;
      }
      if (f.size > MAX_FILE_BYTES) err(f.abs, `file is ${(f.size / 1024 / 1024).toFixed(0)} MB; files over 50 MB break GitHub pushes. Compress it or link to it instead.`);
      if (PAGE_EXTS.includes(f.ext)) {
        if (stems.has(f.stem)) err(f.abs, `has the same name as ${stems.get(f.stem)}; both would become the same page. Rename one.`);
        stems.set(f.stem, f.rel);
      }
      if (f.ext === '.md') {
        const s = fs.readFileSync(f.abs, 'utf8');
        const { data: dd } = parseFrontmatter(f.abs, s, { required: false });
        checkSummary(f.abs, dd);
        checkMarkdown(f.abs, s);
      } else if (f.ext === '.tex' || f.ext === '.docx') {
        checkConversion(f.abs, collection, slug);
      } else if (f.ext === '.pdf') {
        checkPdf(f.abs);
      } else if (f.ext === '.txt') {
        try {
          new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(f.abs));
        } catch {
          err(f.abs, 'is not UTF-8 text. Re-save it with UTF-8 encoding.');
        }
      } else if (IMAGE_EXTS.includes(f.ext)) {
        await checkImage(f.abs);
      }
    }

    if (collection === 'teaching' && Array.isArray(data.homework)) {
      for (const h of data.homework) {
        if (!h?.file) continue;
        const ok = files.some((f) => f.rel === h.file || f.rel === `homework/${h.file}`);
        if (!ok) err(index, `homework entry "${h.file}" does not match any file in homework/.`);
      }
    }
  }
}

// 3. public/ images and CV
const publicImages = path.join(ROOT, 'public', 'images');
const walkImages = async (d) => {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || DOC_FILES.has(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) await walkImages(p);
    else {
      const ext = path.extname(e.name).toLowerCase();
      const isHeadshot = d.endsWith(path.join('images', 'headshots'));
      if (!IMAGE_EXTS.includes(ext)) {
        if (isHeadshot) err(p, `is not a supported image (${ext}). Headshots must be .jpg, .png, .webp or .avif.`);
        continue;
      }
      checkName(p, e.name);
      await checkImage(p, { headshot: isHeadshot });
    }
  }
};
await walkImages(publicImages);
if (site.cv && !fs.existsSync(path.join(ROOT, 'public', site.cv))) {
  err(path.join(ROOT, 'site.yaml'), `cv: "${site.cv}" does not exist in public/. Add the file or set cv: "".`);
}

// 4. Secrets must never be committed.
const SECRET_NAMES = /^(\.env(\..+)?|.*\.pem|.*\.key|id_rsa.*|credentials\.json|.*\.p12)$/i;
const walkSecrets = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', '.astro'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walkSecrets(p);
    else if (SECRET_NAMES.test(e.name) && e.name !== '.env.example') err(p, 'looks like a secrets file. Never commit secrets: delete it from the repository.');
  }
};
walkSecrets(ROOT);

// ------------------------------------------------------------ report
const gh = !!process.env.GITHUB_ACTIONS;
const fmt = (x) => `${x.file}${x.line ? `:${x.line}` : ''}`;
for (const w of warnings) {
  console.warn(`⚠ ${fmt(w)} — ${w.message}`);
  if (gh) console.log(`::warning file=${w.file}${w.line ? `,line=${w.line}` : ''}::${w.message}`);
}
for (const e of errors) {
  console.error(`✖ ${fmt(e)} — ${e.message}`);
  if (gh) console.log(`::error file=${e.file}${e.line ? `,line=${e.line}` : ''}::${e.message}`);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s), ${warnings.length} warning(s). Fix the errors above; the site was not published.`);
  process.exit(1);
}
console.log(`✔ Content OK (${warnings.length} warning(s)).`);
