import { readFile } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
// @ts-expect-error plain ESM module shared with the production server
import { createCensus } from './server/census.mjs';
// @ts-expect-error the same
import { createSeasons } from './server/seasons.mjs';

// The same Census forwarder the production server uses (with no target it counts nothing), so
// dev and prod answer /_e.js and /_e alike.
function census(): Plugin {
  const handle = createCensus({ site: 'taeterle' });
  const middleware = async (req: any, res: any, next: (error?: unknown) => void) => {
    try {
      if (await handle(req, res)) return;
      next();
    } catch (error) {
      next(error);
    }
  };
  return {
    name: 'taeterle-census',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  };
}

// The island's door for the dev server: the code there is "insel" (server/seasons.mjs).
function seasons(): Plugin {
  const door = createSeasons({ config: { get: () => ({ values: {} }) }, code: process.env.TAETERLE_ISLAND_CODE ?? 'insel' });
  return {
    name: 'taeterle-seasons',
    apply: 'serve',
    transformIndexHtml: (html) => door.inject(html),
    configureServer: (server) =>
      void server.middlewares.use((req, res, next) => {
        door.handle(req, res).then((done: boolean) => done || next(), next);
      }),
  };
}

// public/boot.js runs before the first paint (the theme, the splash). As a file it would put a network round trip in
// front of the first pixel, which an installed app shows as a white screen, so the build writes it into the page
// (Fundus's pattern). The server allows it by its hash (server/server.mjs).
function inlineBoot(): Plugin {
  return {
    name: 'taeterle-inline-boot',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        const tag = '<script src="/boot.js"></script>';
        if (!html.includes(tag)) throw new Error('index.html no longer loads /boot.js the same way');
        const code = await readFile('public/boot.js', 'utf8');
        if (/<\/script/i.test(code)) throw new Error('boot.js holds a </script and cannot be inlined');
        return html.replace(tag, () => `<script>\n${code.trimEnd()}\n    </script>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [svelte(), census(), seasons(), inlineBoot()],
  // 8200 is the NAS port; locally the app runs beside it.
  server: { port: 8210, strictPort: true },
  preview: { port: 8211, strictPort: true },
  build: {
    target: 'es2022',
    cssTarget: ['chrome123', 'safari17.5', 'firefox120'],
  },
});
