/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { MetaArgs } from 'react-router';
import history from '@content/release-history.json';
import { headFor } from '../head';
import { useLocaleApi } from '../lib/locale';
import { signal } from '../lib/telemetry';
import s from './release-history.module.css';

/**
 * Release history: what changed in each release of the Mac app, newest first.
 *
 * The text is not written here and not in copy.json. `release-history.json` is
 * generated from the product repo's hand-written history, and this page only
 * lays it out. To change a word, change the source and regenerate the file; an
 * edit made to the JSON is overwritten by the next run.
 *
 * Releases are grouped under the month they came out in. The JSON carries the
 * month and the year of a release and nothing finer, so no day can appear on
 * the page, in a tooltip or in the page source.
 *
 * Paging is for reading, not for access: 37 releases is a long scroll, so the
 * list is cut into pages of whole months and the reader moves between them
 * with Newer and Older. It is one URL. The page is carried in the hash
 * (`#page-2`), and a version anchor (`#v2-9-0`) opens the page that version is
 * on. The prerendered HTML holds the first page; the others are shown after
 * hydration, because a hash never reaches the server.
 *
 * A `localized: false` route, like the legal pages: registered for the default
 * locale only.
 */
export const meta = ({ location }: MetaArgs) => headFor(location.pathname);

type Release = (typeof history.releases)[number];
type Item = { lead?: string; text?: string };

/** Consecutive releases that share a month, in the order the file lists them. */
function byMonth(releases: readonly Release[]): { month: string; releases: Release[] }[] {
  const months: { month: string; releases: Release[] }[] = [];
  for (const release of releases) {
    const last = months[months.length - 1];
    if (last && last.month === release.month) {
      last.releases.push(release);
    } else {
      months.push({ month: release.month, releases: [release] });
    }
  }
  return months;
}

type Month = { month: string; releases: Release[] };

/** A page closes at the first month boundary at or past this many releases. */
const PAGE_TARGET = 10;
/** A last page smaller than this joins the page before it. */
const PAGE_MIN = 4;

/**
 * Whole months, never a split one: a month's heading appears on one page only.
 * Months are added to a page until it holds PAGE_TARGET releases, and a short
 * tail is folded into the page before it so the last page is not one release.
 */
function paginate(months: Month[]): Month[][] {
  const pages: Month[][] = [];
  let page: Month[] = [];
  let count = 0;
  for (const month of months) {
    page.push(month);
    count += month.releases.length;
    if (count >= PAGE_TARGET) {
      pages.push(page);
      page = [];
      count = 0;
    }
  }
  if (page.length) {
    if (count < PAGE_MIN && pages.length) {
      pages[pages.length - 1].push(...page);
    } else {
      pages.push(page);
    }
  }
  return pages;
}

/** Anchor id of a release: `2.31.0` becomes `v2-31-0`. */
const anchorOf = (version: string) => `v${version.replace(/\./g, '-')}`;

/** Index of the page a hash names: `#page-2`, or the anchor of a version. */
function pageFor(hash: string, pages: Month[][]): number {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  const numbered = /^page-(\d+)$/.exec(id);
  if (numbered) {
    return Math.min(Math.max(Number(numbered[1]) - 1, 0), pages.length - 1);
  }
  const found = pages.findIndex(page =>
    page.some(month => month.releases.some(release => anchorOf(release.version) === id)),
  );
  return found === -1 ? 0 : found;
}

const PAGES = paginate(byMonth(history.releases));

/** The phrase in the intro that becomes the link to the Privacy page. */
const PRIVACY_PHRASE = 'Privacy page';

export default function ReleaseHistory() {
  const locale = useLocaleApi();
  const { copy } = locale;
  const { hash } = useLocation();

  // The first render has to match the prerendered HTML, which is page one: the
  // server never sees a hash. The hash is read only after hydration.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const current = hydrated ? pageFor(hash, PAGES) : 0;

  // root.tsx scrolls to a hash target on navigation, but on a first load of
  // `#v2-9-0` that target is on a page that is not rendered until the line
  // above flips. Scroll again once it is.
  useEffect(() => {
    if (!hydrated || !hash) return;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hydrated, hash, current]);

  // The page's own path with its trailing slash, as every other link on the
  // site is written. A bare `#page-2` resolves against a slashless pathname.
  const here = locale.path('release-history');
  // Opening the route already sends a page view, and leaving it sends read
  // depth and time on screen (lib/telemetry.ts). Both are keyed on the path, so
  // they cannot see a move between pages, which changes the hash only. This
  // reports that move: which page was opened, of how many, and how the reader
  // got there. Page one on arrival is the page view itself, so it sends nothing.
  const reported = useRef<number | null>(null);
  useEffect(() => {
    if (!hydrated || reported.current === current) return;
    const previous = reported.current;
    reported.current = current;
    if (previous === null && current === 0) return;
    signal('release_history.page', {
      placement: 'release_history_pager',
      page: String(current + 1),
      pages: String(PAGES.length),
      direction: previous === null ? 'direct' : current > previous ? 'older' : 'newer',
    });
  }, [hydrated, current]);

  const pageOf = copy.releaseHistory.pageOf
    .replace('{{page}}', String(current + 1))
    .replace('{{total}}', String(PAGES.length));

  return (
    <app-release-history>
      <article className="container prose">
        <h1 className={s.title}>{copy.releaseHistory.heading}</h1>
        {history.intro.map((para, index) => {
          const at = para.indexOf(PRIVACY_PHRASE);
          return (
            <p key={index}>
              {at === -1 ? (
                para
              ) : (
                <>
                  {para.slice(0, at)}
                  <Link to={locale.path('privacy')}>{PRIVACY_PHRASE}</Link>
                  {para.slice(at + PRIVACY_PHRASE.length)}
                </>
              )}
            </p>
          );
        })}

        <details className={s.terms}>
          <summary>{history.termsLabel}</summary>
          <dl>
            {history.terms.map(term => (
              <Fragment key={term.name}>
                <dt>{term.name}</dt>
                <dd>{term.text}</dd>
              </Fragment>
            ))}
          </dl>
        </details>

        <div id={`page-${current + 1}`} className={s.page}>
        {PAGES[current].map(group => (
          <section key={group.month} className={s.month}>
            <h2>{group.month}</h2>
            {group.releases.map(release => (
              <section
                key={release.version}
                className={s.release}
                id={anchorOf(release.version)}
              >
                <h3 className={s.version}>{release.version}</h3>
                <div className={s.body}>
                  <p className={s.summary}>{release.summary}</p>
                  {release.groups.map(changes => (
                    <Fragment key={changes.label}>
                      <h4 className={s.label}>{changes.label}</h4>
                      <ul>
                        {(changes.items as Item[]).map((item, index) => (
                          <li key={index}>
                            {item.lead ? <strong>{item.lead}</strong> : null}
                            {item.lead && item.text ? ' ' : null}
                            {item.text}
                          </li>
                        ))}
                      </ul>
                    </Fragment>
                  ))}
                </div>
              </section>
            ))}
          </section>
        ))}
        </div>

        <nav className={s.pager} aria-label={copy.releaseHistory.pagerLabel}>
          {current > 0 ? (
            <Link className="button button--ghost" to={`${here}#page-${current}`}>
              {copy.releaseHistory.newer}
            </Link>
          ) : (
            <span />
          )}
          <span className={s.pager__count}>{pageOf}</span>
          {current < PAGES.length - 1 ? (
            <Link className="button button--ghost" to={`${here}#page-${current + 2}`}>
              {copy.releaseHistory.older}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </app-release-history>
  );
}
