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
import css from './guides.story.module.css';

/**
 * "The six parts of a spoken story" guide: what the Mac's Story mode looks for,
 * and what it sends. The hero is the annotated poster from
 * `doc/assets/story-guide-annotated/` in the app repo (copied to
 * `public/assets/guides/`), shipped as SVG so the text stays crisp at any
 * width, and the tallest of the posters (1600x1890) because it carries three
 * figures. Two variants exist; the page follows the site theme. Prerender has
 * no browser, so the static HTML ships the dark figure and the light one is
 * swapped in after hydration, exactly as the recorder-badge guide does. Prose
 * lives in `copy.json` (`guides.story`).
 *
 */
export const meta = ({ location }: MetaArgs) => headFor(location.pathname);

export default function GuidesStory() {
  const locale = useLocaleApi();
  const { copy } = locale;
  const { siteIsLight } = useTheme();
  const guide = copy.guides.story;

  const diagramSrc = siteIsLight ? guide.diagramLight : guide.diagramDark;

  return (
    <app-story-guide>
      <article className="container prose">
        <p className={css.eyebrow}>{guide.eyebrow}</p>
        <h1>{guide.heading}</h1>
        <p>{guide.intro}</p>
        <figure className={css.diagram}>
          <img
            src={asset(diagramSrc)}
            alt={guide.diagramAlt}
            width="1600"
            height="1890"
            loading="lazy"
            decoding="async" />
        </figure>
        {guide.sections.map(sec => (
          <Fragment key={sec.heading}>
            <h2>{sec.heading}</h2>
            {sec.paragraphs.map((para, $index) => (
              <Fragment key={$index}>
                <p>{para.text}</p>
              </Fragment>
            ))}
          </Fragment>
        ))}
        <p className={css['see-also']}>
          <Link to={locale.path(guide.seeAlso.path)}>{guide.seeAlso.label}</Link>
        </p>
      </article>
    </app-story-guide>
  );
}
