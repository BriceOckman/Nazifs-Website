# .github/workflows/

`deploy.yml` — runs on every push, PR and manual dispatch:
1. checkout, Node (version from `.nvmrc`), Pandoc (apt), `npm ci`
2. `configure-pages` (main pushes only) → provides `SITE_URL`/`BASE_PATH`
3. `npm run validate` → `npx astro sync` (schemas) → `npm run build` → `npm run check-links`
4. upload `dist/` and deploy to GitHub Pages — only for pushes/dispatches on `main`
   and only if every step passed (job `deploy` needs `build`).

Requires repo Settings → Pages → Source: "GitHub Actions". No secrets are used;
deploy auth is the built-in OIDC token (`id-token: write`, `pages: write` on the
deploy job only). Keep action versions pinned to major tags.
