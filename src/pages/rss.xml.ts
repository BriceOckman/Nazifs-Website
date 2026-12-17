import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublished, byDateDesc } from '../lib/content';
import { site, withBase } from '../lib/site.mjs';

export async function GET(context: APIContext) {
  const posts = (await getPublished('blog')).sort(byDateDesc);
  return rss({
    title: `${site.name} — Blog`,
    description: site.description,
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.summary,
      categories: p.data.tags,
      link: withBase(`blog/${p.id}/`),
    })),
  });
}
