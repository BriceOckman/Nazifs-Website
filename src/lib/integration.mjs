// Small Astro integration for the folder-based content model.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_YAML } from './site.mjs';
import { CONTENT_DIR } from './entries.mjs';

export default function contentFolders() {
  return {
    name: 'content-folders',
    hooks: {
      'astro:config:setup': ({ addWatchFile }) => {
        // Editing site.yaml restarts the dev server so new settings/macros apply.
        addWatchFile(SITE_YAML);
      },
      'astro:server:setup': ({ server, logger }) => {
        // New or deleted attachments (.pdf, .tex, homework files...) change the list of
        // routes; reload the browser so the change shows without restarting.
        server.watcher.add(CONTENT_DIR);
        const onChange = (file) => {
          if (!file.startsWith(CONTENT_DIR) || file.endsWith('.md')) return;
          logger.info(`content changed: ${path.relative(CONTENT_DIR, file)}`);
          server.ws.send({ type: 'full-reload' });
        };
        server.watcher.on('add', onChange);
        server.watcher.on('unlink', onChange);
        server.watcher.on('change', onChange);
      },
      'astro:build:done': ({ dir }) => {
        // Agent docs in public/ are for people browsing the repo, not for the website.
        const out = fileURLToPath(dir);
        for (const f of ['AGENTS.md']) fs.rmSync(path.join(out, f), { force: true });
      },
    },
  };
}
