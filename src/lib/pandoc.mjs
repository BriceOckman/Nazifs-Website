// Build-time conversion of .tex and .docx files to HTML with Pandoc, then
// server-side KaTeX for every math span. Used by doc pages and scripts/validate.mjs.
//
// Pandoc is not lossless for arbitrary LaTeX (see GRILL.md). This module:
//   - numbers display equations that carry a \label and resolves \eqref/\ref to them
//   - styles theorem/definition/proof environments like Markdown theorem blocks
//   - uses a .bib file in the same folder for citations, else shows [key]
//   - reports dropped diagrams (TikZ etc.) and every KaTeX error so CI can flag them
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { renderMath, unescapeHtml } from './math.mjs';
import { ROOT } from './site.mjs';

const TEMPLATE = path.join(ROOT, 'src', 'lib', 'pandoc-template.html');

/** Environments Pandoc silently drops. Mention them so Nazif knows to export an image. */
const DROPPED_ENVS = ['tikzpicture', 'tikzcd', 'pgfpicture', 'axis', 'circuitikz', 'xy', 'asy'];

const cache = new Map();

let pandocChecked = false;
export function assertPandoc() {
  if (pandocChecked) return;
  const r = spawnSync('pandoc', ['--version'], { encoding: 'utf8' });
  if (r.error || r.status !== 0) {
    throw new Error(
      'Pandoc is required to convert .tex/.docx files but was not found. Install it from https://pandoc.org/installing.html and restart the terminal.',
    );
  }
  pandocChecked = true;
}

function between(html, key) {
  const m = html.match(new RegExp(`<!--meta:${key}-->([\\s\\S]*?)<!--/meta:${key}-->`));
  return m ? m[1].trim() : '';
}

const stripTags = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/**
 * Convert a .tex or .docx file.
 * @param {string} absPath
 * @param {{ resolveAsset?: (rel: string) => string | null }} opts maps relative image/link paths to URLs
 * @returns {{ title: string, titleText: string, authors: string[], date: string, abstract: string,
 *             html: string, headings: {depth:number, slug:string, text:string}[],
 *             warnings: string[], mathErrors: {tex:string, message:string}[] }}
 */
export function convertDocument(absPath, opts = {}) {
  const stat = fs.statSync(absPath);
  const dir = path.dirname(absPath);
  const bibs = fs.readdirSync(dir).filter((f) => f.endsWith('.bib') && !f.startsWith('_') && !f.startsWith('.'));
  const key = `${absPath}:${stat.mtimeMs}:${bibs.join(',')}`;
  if (cache.has(key)) return cache.get(key);

  assertPandoc();
  const ext = path.extname(absPath).toLowerCase();
  const from = ext === '.docx' ? 'docx' : 'latex';
  const args = ['-f', from, '-t', 'html5', '--mathjax', '--wrap=none', '-s', '--template', TEMPLATE, '--metadata', 'pagetitle=document'];
  if (from === 'latex') args.push('--number-sections');
  if (from === 'docx') args.push('--embed-resources');
  if (bibs.length) {
    args.push('--citeproc', '--metadata', 'link-citations=true');
    for (const b of bibs) args.push('--bibliography', b);
  }
  args.push(path.basename(absPath));

  const r = spawnSync('pandoc', args, { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw r.error;
  if (r.status !== 0) {
    throw new Error(`Pandoc could not convert ${path.relative(ROOT, absPath)}:\n${(r.stderr || '').trim()}`);
  }

  const warnings = (r.stderr || '')
    .split('\n')
    .filter((l) => l.startsWith('[WARNING]'))
    .map((l) => l.replace(/^\[WARNING\]\s*/, ''));

  if (from === 'latex') {
    const src = fs.readFileSync(absPath, 'utf8');
    for (const env of DROPPED_ENVS) {
      if (src.includes(`\\begin{${env}}`)) {
        warnings.push(
          `\\begin{${env}} is not supported on the web page and was left out. Export the diagram as an image and use \\includegraphics{figure.png} (the PDF download keeps the original).`,
        );
      }
    }
  }

  // \section becomes <h1>; the page title is the only <h1>, so shift every heading down a level.
  const out = shiftHeadings(between(r.stdout, 'body'));
  const mathErrors = [];
  const ctx = { labels: new Map(), eq: 0, mathErrors, resolveAsset: opts.resolveAsset };

  // Equations must be numbered before references to them are resolved.
  let body = numberEquations(out, ctx);
  const titleRaw = between(r.stdout, 'title');
  const abstractRaw = between(r.stdout, 'abstract');
  body = postProcess(body, ctx);
  // Bibliography generated from a .bib file gets a heading (and a TOC entry).
  body = body.replace(/<div id="refs"/, '<h2 id="references">References</h2>\n<div id="refs"');

  const result = {
    title: postProcess(titleRaw, ctx),
    titleText: stripTags(titleRaw),
    authors: between(r.stdout, 'author')
      .split('<!--sep-->')
      .map((a) => stripTags(a))
      .filter(Boolean),
    date: stripTags(between(r.stdout, 'date')),
    abstract: postProcess(abstractRaw, ctx),
    html: body,
    headings: extractHeadings(body),
    warnings,
    mathErrors,
  };
  cache.set(key, result);
  return result;
}

/** Replace \label{X} in display math with \tag{n}; remember X -> n. */
function numberEquations(html, ctx) {
  return html.replace(/<span class="math display">\\\[([\s\S]*?)\\\]<\/span>/g, (whole, inner) => {
    let tex = unescapeHtml(inner);
    const labels = [...tex.matchAll(/\\label\{([^}]*)\}/g)].map((m) => m[1]);
    if (!labels.length) return whole;
    if (/\\begin\{aligned\}/.test(tex) && labels.length > 1) {
      // Row-wise numbering: align* allows one \tag per row in KaTeX.
      tex = tex.replace(/\\begin\{aligned\}/, '\\begin{align*}').replace(/\\end\{aligned\}/, '\\end{align*}');
      tex = tex.replace(/\\(nonumber|notag)\b/g, '');
      tex = tex.replace(/\\label\{([^}]*)\}/g, (_, id) => {
        ctx.labels.set(id, ++ctx.eq);
        return `\\tag{${ctx.eq}}`;
      });
    } else {
      const n = ++ctx.eq;
      labels.forEach((id) => ctx.labels.set(id, n));
      tex = tex.replace(/\\label\{[^}]*\}/g, '');
      if (!/\\tag\b/.test(tex)) tex += `\\tag{${n}}`;
    }
    const anchors = labels.map((id) => `<span id="${id}" class="eq-anchor"></span>`).join('');
    return `${anchors}<span class="math display">\\[${tex.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\\]</span>`;
  });
}

function postProcess(html, ctx) {
  if (!html) return '';
  let s = html;

  // Cross references to numbered equations.
  s = s.replace(
    /<a href="#([^"]*)" data-reference-type="(eqref|ref)" data-reference="[^"]*">([\s\S]*?)<\/a>/g,
    (whole, id, type, text) => {
      if (ctx.labels.has(id)) {
        const n = ctx.labels.get(id);
        return `<a href="#${id}" class="eq-ref">${type === 'eqref' ? `(${n})` : n}</a>`;
      }
      return `<a href="#${id}" class="xref">${text}</a>`;
    },
  );

  // Math -> KaTeX.
  s = s.replace(/<span class="math (inline|display)">(?:\\\(|\\\[)([\s\S]*?)(?:\\\)|\\\])<\/span>/g, (_, mode, inner) => {
    const tex = unescapeHtml(inner).replace(/\\label\{[^}]*\}/g, '');
    const { html: out, error } = renderMath(tex, mode === 'display');
    if (error) ctx.mathErrors.push({ tex, message: error });
    return out;
  });

  // Theorem-like environments -> same classes as Markdown theorem blocks.
  s = s.replace(/<div( id="[^"]*")? class="([A-Za-z*]+)">(\s*<p>(?:<strong>|<em>Proof))/g, (whole, id, cls, rest) => {
    const type = cls.replace('*', '').toLowerCase();
    if (type === 'footnotes') return whole;
    return `<div${id || ''} class="thm thm-${type}">${rest}`;
  });
  s = s.replace(/(<div[^>]*class="thm[^"]*">\s*<p>)<strong>([^<]*)<\/strong>/g, '$1<strong class="thm-label">$2</strong>');

  // Citations without a .bib file: show the key(s).
  s = s.replace(/<span class="citation" data-cites="([^"]*)"><\/span>/g, (_, keys) => `<span class="citation">[${keys.split(' ').join(', ')}]</span>`);

  // Images need alt text: use the figure caption, otherwise mark as decorative.
  s = s.replace(/<figure>([\s\S]*?)<\/figure>/g, (whole, inner) => {
    const cap = stripTags((inner.match(/<figcaption>([\s\S]*?)<\/figcaption>/) || [])[1] || '').replace(/"/g, '&quot;');
    return whole.replace(/<img\b(?![^>]*\balt=)/g, `<img alt="${cap}"`);
  });
  s = s.replace(/<img\b(?![^>]*\balt=)/g, '<img alt=""');

  // Relative images and links -> URLs of files in the entry folder.
  if (ctx.resolveAsset) {
    s = s.replace(/(<img[^>]*?\ssrc=")([^"]+)"/g, (whole, pre, src) => {
      if (/^(?:[a-z]+:|\/|#|data:)/i.test(src)) return whole;
      const url = ctx.resolveAsset(src);
      return url ? `${pre}${url}" loading="lazy" decoding="async"` : whole;
    });
    s = s.replace(/(<a[^>]*?\shref=")([^"#][^"]*)"/g, (whole, pre, href) => {
      if (/^(?:[a-z]+:|\/)/i.test(href)) return whole;
      const url = ctx.resolveAsset(href);
      return url ? `${pre}${url}"` : whole;
    });
  }
  return s;
}

function shiftHeadings(html) {
  return html.replace(/<(\/?)h([1-5])\b/g, (_, slash, n) => `<${slash}h${Number(n) + 1}`);
}

function extractHeadings(html) {
  const out = [];
  for (const m of html.matchAll(/<h([23])\b[^>]*\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
    out.push({ depth: Number(m[1]), slug: m[2], text: stripTags(m[3].replace(/<span class="header-section-number">[^<]*<\/span>/, '')), number: (m[3].match(/<span class="header-section-number">([^<]*)<\/span>/) || [])[1] });
  }
  return out;
}

