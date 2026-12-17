// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import rehypeKatex from 'rehype-katex';
import { siteUrl, base, katexOptions } from './src/lib/site.mjs';
import remarkTheorems from './src/lib/markdown/remark-theorems.mjs';
import rehypeSiteLinks from './src/lib/markdown/rehype-site-links.mjs';
import contentFolders from './src/lib/integration.mjs';

// Site URL and base path are NOT hard-coded: see src/lib/site.mjs
// (site.yaml `url`, or detected by the GitHub Pages workflow).
export default defineConfig({
  site: siteUrl,
  base,
  trailingSlash: 'ignore',
  integrations: [sitemap(), contentFolders()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkDirective, remarkTheorems],
      rehypePlugins: [[rehypeKatex, katexOptions()], rehypeSiteLinks],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      wrap: true,
    },
  },
  vite: {
    server: { fs: { allow: ['.'] } },
  },
});
