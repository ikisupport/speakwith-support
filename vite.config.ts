/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

import { reactRouter } from '@react-router/dev/vite';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { type Plugin, defineConfig, searchForWorkspaceRoot } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import { CONTENT_DIR, PUBLIC_DIR, SUPPORT_SITE_DIR, assertSupportSite } from './scripts/lib/site-content.mjs';

// Fails with the path it looked for if the content tree is not where
// SUPPORT_SITE_DIR says, rather than as a module-not-found deeper in the build.
assertSupportSite();

/**
 * Dev server only: `GET /__local/branch` answers which git branch and commit
 * this checkout is on, for the "LOCAL ONLY" label (app/components/LocalOnlyBadge.tsx).
 *
 * `apply: 'serve'` keeps it out of `vite build` entirely, so the endpoint does
 * not exist on the published site. Git is asked on every request rather than
 * once at startup, because a `git checkout` under a running server is the case
 * the label is for.
 */
function localBranchEndpoint(): Plugin {
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: process.cwd(), encoding: 'utf8' }).trim();

  return {
    name: 'speakwith-local-branch',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__local/branch', (_request, response) => {
        let body: { branch: string; commit: string };
        try {
          body = {
            // Empty on a detached HEAD, which is worth saying rather than hiding.
            branch: git('branch', '--show-current') || 'detached',
            commit: git('rev-parse', '--short', 'HEAD'),
          };
        } catch {
          body = { branch: 'unknown', commit: '' };
        }
        response.setHeader('content-type', 'application/json');
        response.setHeader('cache-control', 'no-store');
        response.end(JSON.stringify(body));
      });
    },
  };
}

export default defineConfig({
  plugins: [reactRouter(), tsconfigPaths(), localBranchEndpoint()],

  // The year the prerendered footer shows; app/components/Footer.tsx starts from
  // it and corrects it in the browser.
  define: { __BUILD_YEAR__: new Date().getFullYear() },

  // Favicons, screenshots, videos and the og-image, served at the site root.
  publicDir: PUBLIC_DIR,

  resolve: {
    // Both of these are resolved through SUPPORT_SITE_DIR rather than written
    // as relative imports, so a build can be pointed at a content tree
    // elsewhere. tsconfig.json mirrors them for the type checker.
    alias: {
      // copy.json, copy.<locale>.json, locales.json — the site's text.
      '@content': CONTENT_DIR,
      // styles.css, the theme sources, telemetry.config.ts.
      '@site': resolve(SUPPORT_SITE_DIR, 'src'),
    },
  },

  server: {
    // No port is pinned here: pass `--port` to choose one, otherwise Vite's
    // default applies. strictPort makes a collision on whichever port was
    // asked for fail loudly, instead of quietly sliding to the next free one
    // and leaving a bookmark on a dead port.
    strictPort: true,
    fs: {
      // Setting `allow` REPLACES Vite's default list, so the workspace root has
      // to be restated or the project's own files stop being servable.
      allow: [searchForWorkspaceRoot(process.cwd()), SUPPORT_SITE_DIR],
    },
  },
});
