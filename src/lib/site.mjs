// Site settings (site.yaml) + the single source of truth for site URL and base path.
// Plain .mjs so astro.config.mjs and the Node scripts in scripts/ can import it too.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { z } from 'astro/zod';

export const ROOT = process.cwd();
export const SITE_YAML = path.join(ROOT, 'site.yaml');

const socialIcons = ['linkedin', 'instagram', 'github', 'scholar', 'orcid', 'x', 'mastodon', 'link'];

const siteSchema = z.object({
  name: z.string().min(1),
  eyebrow: z.string().default(''),
  description: z.string().default(''),
  footer: z.string().default(''),
  email: z.union([z.literal(''), z.email()]).default(''),
  cv: z.string().default(''),
  social: z
    .array(
      z.object({
        label: z.string().min(1),
        icon: z.enum(socialIcons).default('link'),
        url: z.url(),
      }),
    )
    .default([]),
  url: z.union([z.literal(''), z.url()]).default(''),
  noindex: z.boolean().default(false),
  math: z
    .object({ macros: z.record(z.string().regex(/^\\[A-Za-z]+$/, 'macro names look like \\R'), z.string()).default({}) })
    .default({ macros: {} }),
});

/** Parse and validate site.yaml. Throws an Error naming the problem. */
export function loadSiteConfig() {
  let raw;
  try {
    raw = YAML.parse(fs.readFileSync(SITE_YAML, 'utf8')) ?? {};
  } catch (err) {
    throw new Error(`site.yaml: could not be read as YAML — ${err.message}`);
  }
  const result = siteSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n');
    throw new Error(`site.yaml has invalid settings:\n${issues}`);
  }
  return result.data;
}

export const site = loadSiteConfig();

function normalizeBase(p) {
  let b = (p || '/').trim();
  if (!b.startsWith('/')) b = '/' + b;
  if (!b.endsWith('/')) b += '/';
  return b.replace(/\/{2,}/g, '/');
}

/**
 * Where the site lives. Priority:
 *   1. site.yaml `url` (explicit override, e.g. custom hosting)
 *   2. SITE_URL / BASE_PATH env vars (set automatically by the GitHub Pages deploy workflow)
 *   3. local defaults (http://localhost:4321, base "/")
 */
function resolveLocation() {
  if (site.url) {
    const u = new URL(site.url);
    return { siteUrl: u.origin, base: normalizeBase(u.pathname) };
  }
  return {
    siteUrl: process.env.SITE_URL?.trim() || 'http://localhost:4321',
    base: normalizeBase(process.env.BASE_PATH),
  };
}

export const { siteUrl, base } = resolveLocation();

/** Prefix an internal path with the base path: withBase('blog/') -> '/Repo-Name/blog/'. */
export function withBase(p = '') {
  return base + String(p).replace(/^\/+/, '');
}

/** KaTeX options shared by Markdown rendering, .tex rendering and CI validation. */
export function katexOptions(extra = {}) {
  return {
    macros: { ...site.math.macros },
    strict: 'ignore',
    trust: false,
    ...extra,
  };
}
