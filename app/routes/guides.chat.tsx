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
import css from './guides.chat.module.css';

/**
 * "Ask your own sessions a question" guide: the Chat tab of the AI sidebar.
 *
 * The route was a draft (`enabled: false` in locales.json) until 2026-12-22.
 * The copy describes the tab as the stills show it.
 *
 * The two figures are crops of the Chat column from full-window stills (the
 * closeness comes from the crop; the app is at its default text size). Each
 * entry in `copy.guides.chat.figures` carries `figureDark` / `figureLight`,
 * the keys the send-to-agent guide uses, and the page follows the site theme
 * the same way: dark while prerendering, swapped on hydration. Only dark
 * stills exist so far, so both keys name the dark crop until light twins are
 * captured. Prose lives in `copy.json` (`guides.chat`).
 */
export const meta = ({ location }: MetaArgs) => headFor(location.pathname);

export default function GuidesChat() {
  const locale = useLocaleApi();
  const { copy } = locale;
  const { siteIsLight } = useTheme();
  const guide = copy.guides.chat;

  return (
    <app-chat-guide>
      <article className="container prose">
        <p className={css.eyebrow}>{guide.eyebrow}</p>
        <h1>{guide.heading}</h1>
        <p>{guide.intro}</p>
        <div className={css.figures}>
          {guide.figures.map(fig => (
            <figure className={css.figure} key={fig.label}>
              <img
                src={asset(siteIsLight ? fig.figureLight : fig.figureDark)}
                alt={fig.figureAlt}
                width={fig.figureWidth}
                height={fig.figureHeight}
                loading="lazy"
                decoding="async" />
              <figcaption>
                <p><strong>{fig.label}</strong> {fig.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        {guide.sections.map(sec => (
          <Fragment key={sec.heading}>
            <h2>{sec.heading}</h2>
            {sec.paragraphs.map((para, $index) => (
              <p key={$index}>{para.text}</p>
            ))}
          </Fragment>
        ))}
        <p className={css['see-also']}>
          <Link to={locale.path(guide.seeAlso.path)}>{guide.seeAlso.label}</Link>
        </p>
      </article>
    </app-chat-guide>
  );
}
