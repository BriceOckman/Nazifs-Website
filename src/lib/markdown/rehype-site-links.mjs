// Makes links written in Markdown work wherever the site is hosted:
//   [x](/blog/)          -> prefixed with the base path (repo name on GitHub Pages)
//   [x](slides.pdf)      -> URL of that file in the same entry folder
//   [x](notes/week-1.md) -> URL of the rendered page for that file
// Also wraps tables in a horizontally scrollable box for small screens.
import fs from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';
import { withBase } from '../site.mjs';
import { urlForContentPath } from '../entries.mjs';

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i;

export default function rehypeSiteLinks() {
  return (tree, file) => {
    const sourceDir = file.path ? path.dirname(file.path) : null;

    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'a' && typeof node.properties?.href === 'string') {
        const href = node.properties.href;
        if (EXTERNAL.test(href)) return;
        if (href.startsWith('/')) {
          node.properties.href = withBase(href);
          return;
        }
        if (!sourceDir) return;
        const [target, hash = ''] = href.split('#');
        const abs = path.resolve(sourceDir, decodeURIComponent(target));
        if (!fs.existsSync(abs)) return; // left as-is; scripts/check-links.mjs reports it
        const url = urlForContentPath(abs);
        if (url) node.properties.href = url + (hash ? `#${hash}` : '');
        return;
      }
      if (node.tagName === 'table' && parent && index !== undefined && !parent.properties?.className?.includes?.('table-wrap')) {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrap'] },
          children: [node],
        };
      }
    });
  };
}
