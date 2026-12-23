/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

// Resolve which locales are active for THIS build.
//
// Production truth is the committed `enabled` flag in locales.json (false for
// every non-default locale today). A per-machine override, SPEAKWITH_LOCALES,
// switches locales on locally: a comma list of codes, or `all`. It is read
// from the process environment first, then from the git-ignored .env at the
// repo root, so it can never reach the GitHub Actions build.
//
// Routes carry the same kind of flag, inverted: a route is live unless it says
// `enabled: false`, which marks a draft page (a guide for a feature customers
// cannot open yet). SPEAKWITH_ROUTES switches drafts on locally the same way:
// a comma list of route paths, or `all`. Because every consumer of the matrix
// comes through here, a draft has no page, no prerendered HTML, no sitemap
// entry and no asset check in a production build.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(here, '../..');
export const MATRIX_PATH = resolve(ROOT, 'src/app/content/locales.json');

function readDotEnv(name) {
  const file = resolve(ROOT, '.env');
  if (!existsSync(file)) return undefined;
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m && m[1] === name) return m[2].replace(/^(['"])(.*)\1$/, '$2').trim();
  }
  return undefined;
}

export function resolveActiveLocales() {
  const matrix = JSON.parse(readFileSync(MATRIX_PATH, 'utf8'));
  const raw = process.env['SPEAKWITH_LOCALES'] ?? readDotEnv('SPEAKWITH_LOCALES') ?? '';
  const override = raw.split(',').map(s => s.trim()).filter(Boolean);
  const all = override.includes('all');
  const known = new Set(matrix.locales.map(l => l.code));
  const unknown = override.filter(c => c !== 'all' && !known.has(c));
  if (unknown.length) {
    throw new Error(`SPEAKWITH_LOCALES names locale(s) not in locales.json: ${unknown.join(', ')}`);
  }
  const active = matrix.locales.filter(
    l => l.code === matrix.defaultLocale || l.enabled === true || all || override.includes(l.code),
  );
  const source = override.length ? `SPEAKWITH_LOCALES=${raw}` : 'committed enabled flags';

  const rawRoutes = process.env['SPEAKWITH_ROUTES'] ?? readDotEnv('SPEAKWITH_ROUTES') ?? '';
  const routeOverride = rawRoutes.split(',').map(s => s.trim().replace(/^\/|\/$/g, '')).filter(Boolean);
  const allRoutes = routeOverride.includes('all');
  const drafts = new Set(matrix.routes.filter(r => r.enabled === false).map(r => r.path));
  const unknownRoutes = routeOverride.filter(p => p !== 'all' && !drafts.has(p));
  if (unknownRoutes.length) {
    throw new Error(`SPEAKWITH_ROUTES names path(s) that are not draft routes in locales.json: ${unknownRoutes.join(', ')}`);
  }
  const routes = matrix.routes.filter(
    r => r.enabled !== false || allRoutes || routeOverride.includes(r.path),
  );
  const draftRoutes = routes.filter(r => r.enabled === false).map(r => r.path);

  return {
    ...matrix,
    locales: active,
    routes,
    source,
    overridden: override.length > 0,
    draftRoutes,
    draftSource: draftRoutes.length ? `SPEAKWITH_ROUTES=${rawRoutes}` : '',
  };
}
