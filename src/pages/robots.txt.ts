import type { APIContext } from 'astro';
import { withBase } from '../lib/site.mjs';

export function GET(context: APIContext) {
  const sitemap = new URL(withBase('sitemap-index.xml'), context.site);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
