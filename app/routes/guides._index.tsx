/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

import { Fragment } from 'react';
import { Link, type MetaArgs } from 'react-router';
import { headFor } from '../head';
import { asset } from '../lib/asset';
import { useTheme } from '../lib/theme';
import { useLocaleApi } from '../lib/locale';
import { cx } from '../lib/cx';
import { ROUTE_DEFS } from '../../src/content/copy';
import css from './guides._index.module.css';

/**
 * Guides index. Reference material about what the app shows on screen, kept
 * off the marketing pages on purpose. One card per guide, driven by
 * `copy.guides.index.cards`; each card's `path` is a router path relative to
 * the locale prefix so the same list works under `/de/`.
 *
 * Two of those guides already ship an annotated poster, and those two cards
 * run full width with the poster beside the copy — a preview of the page you
 * are about to open, not a marketing hero band. The rest stay compact. The
 * posters are reused as-is through `asset()` and the site theme; prerender
 * has no `window`, so the static HTML carries the dark variant and the light
 * one swaps in on hydration, exactly as the guide pages do. The index image is
 * decorative: the card's own title and body name the link, so a paragraph-long
 * `diagramAlt` would only bury that accessible name. The full alt text still
 * ships on the guide page.
 */
export const meta = ({ location }: MetaArgs) => headFor(location.pathname);

export default function GuidesIndex() {
  const locale = useLocaleApi();
  const { copy } = locale;
  const { siteIsLight } = useTheme();

  // Keyed by the card's `path` so `copy.guides.index.cards` keeps one uniform
  // item shape and no card needs an optional preview key. The intrinsic sizes
  // differ between the two posters, so each entry carries its own.
  const featured: Partial<
    Record<
      string,
      { diagramDark: string; diagramLight: string; width: number; height: number }
    >
  > = {
    'guides/status-monitor': {
      diagramDark: copy.guides.statusMonitor.diagramDark,
      diagramLight: copy.guides.statusMonitor.diagramLight,
      width: 1600,
      height: 1220,
    },
    'guides/ai-usage': {
      diagramDark: copy.guides.aiUsage.diagramDark,
      diagramLight: copy.guides.aiUsage.diagramLight,
      width: 1600,
      height: 1321,
    },
  };

  // A card for a draft route (locales.json `enabled: false`) has no page in a
  // production build, so it is dropped here instead of linking to the 404.
  const liveRoutes = new Set(ROUTE_DEFS.map(def => def.path));

  return (
    <app-guides-index>
      <article className="container prose">
            <p className={css.eyebrow}>{copy.guides.index.eyebrow}</p>
            <h1>{copy.guides.index.heading}</h1>
            <p>{copy.guides.index.intro}</p>
            <div className={css['guide-grid']}>
              {copy.guides.index.cards.filter(card => liveRoutes.has(card.path)).map(card => {
                const preview = featured[card.path];
                return (
      <Fragment key={card.path}>
                {preview ? (
                <Link
                  className={cx("card", css['guide-card'], css['guide-card--featured'])}
                  to={locale.path(card.path)}>
                  <img
                    className={css['guide-card__preview']}
                    src={asset(siteIsLight ? preview.diagramLight : preview.diagramDark)}
                    alt=""
                    width={preview.width}
                    height={preview.height}
                    loading="lazy"
                    decoding="async" />
                  <div className={css['guide-card__text']}>
                    <h2>{card.title}</h2>
                    <p>{card.body}</p>
                    <span className={css['guide-card__cta']}>{card.cta}</span>
                  </div>
                </Link>
                ) : (
                <Link className={cx("card", css['guide-card'])} to={locale.path(card.path)}>
                  <h2>{card.title}</h2>
                  <p>{card.body}</p>
                  <span className={css['guide-card__cta']}>{card.cta}</span>
                </Link>
                )}
              </Fragment>
                );
              })}
            </div>
          </article>
    </app-guides-index>
  );
}
