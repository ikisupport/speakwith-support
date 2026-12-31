/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import s from './Footer.module.css';
import { useLocaleApi } from '../lib/locale';
import { ROUTE_DEFS } from '../../src/content/copy';

/** The year of the build, set by `define` in vite.config.ts. */
declare const __BUILD_YEAR__: number;

/**
 * Shared footer: the secondary link row, the tagline, the build credits and the
 * copyright line.
 *
 * The locale switcher used to live here. It now sits in the sticky header
 * beside the appearance menu (`Navbar.tsx`), and there is exactly one of it —
 * a second copy here would double the crawlable alternates for every page.
 */
export function Footer() {
  const locale = useLocaleApi();
  const { copy } = locale;

  // The prerendered page carries the year it was built in, and hydration keeps
  // that HTML. Starting from the same build year and then moving to the
  // visitor's year is what makes React write the line again; starting from
  // `new Date()` would change no state and leave the old year on the page.
  const [year, setYear] = useState(__BUILD_YEAR__);
  useEffect(() => setYear(new Date().getFullYear()), []);

  const copyright = copy.app.footer.copyrightHtml
    .replace('{{year}}', String(year))
    .replace('{{ikiSystemsHome}}', copy.links.ikiSystemsHome);

  // The link follows the route. If release-history is ever set back to a draft
  // (locales.json `enabled: false`), a production build has no page for it, and
  // the link is left out instead of leading to the 404.
  const releaseHistoryLive = ROUTE_DEFS.some(def => def.path === 'release-history');

  return (
    <footer className={s.footer}>
      <div className={`container ${s.footer__inner}`}>
        <nav className={s.footer__links} aria-label="Footer">
          <Link to={locale.path('')}>{copy.app.footer.links.home}</Link>
          <Link to={locale.path('automation')}>{copy.app.footer.links.automation}</Link>
          <Link to={locale.path('guides')}>{copy.app.footer.links.guides}</Link>
          {releaseHistoryLive && (
            <Link to={locale.path('release-history')}>{copy.app.footer.links.releaseHistory}</Link>
          )}
          <Link to={locale.path('privacy')}>{copy.app.footer.links.privacy}</Link>
          <Link to={locale.path('terms')}>{copy.app.footer.links.terms}</Link>
          {/* On-site, not straight to the Community: its sign-in gate is a dead
              end on a phone, and /contact/ offers it first with a private form
              underneath. */}
          <Link to={locale.path('contact')}>{copy.app.footer.links.contact}</Link>
        </nav>
        <p>{copy.app.footer.tagline}</p>

        <p className={s.footer__credits}>
          <span className={s['footer__credits-label']}>{copy.app.footer.builtOn.label}</span>
          {copy.app.footer.builtOn.components}
        </p>
        <p className={s.footer__credits}>
          <span className={s['footer__credits-label']}>{copy.app.footer.builtOn.researchLabel}</span>
          <a href={copy.app.footer.builtOn.ctaUrl} target="_blank" rel="noopener noreferrer">
            {copy.app.footer.builtOn.citation}
          </a>
        </p>
        <p className={s.footer__fine} dangerouslySetInnerHTML={{ __html: copyright }} />
      </div>
    </footer>
  );
}
