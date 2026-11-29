/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

import { Link, type MetaArgs } from 'react-router';
import { ContactForm } from '../components/ContactForm';
import { headFor } from '../head';
import { useLocaleApi } from '../lib/locale';
import s from './contact.module.css';

/**
 * Contact support: where the footer's "Contact support" lands.
 *
 * A chooser, in this order on purpose. The Community comes first and carries
 * the page's one filled button, because an answer there helps the next person
 * too. The private form sits underneath and is quieter: a message and a
 * required email address, for what someone would rather not post.
 *
 * The footer used to open the Community's own about page directly, which on a
 * phone is a bare sign-in gate with no way back to this site. Landing here
 * first means the private route is always one scroll away.
 *
 * Privacy requests have their own screen, `/contact/privacy/`, which is where
 * the Privacy Policy links. This page only points at it.
 *
 * `localized: false`, beside Privacy and Terms, so `/de/contact/` is a 404
 * rather than an untranslated page.
 */
export const meta = ({ location }: MetaArgs) => headFor(location.pathname);

export default function Contact() {
  const { copy, path } = useLocaleApi();
  const c = copy.contact;

  return (
    <app-contact>
      <article className="container prose">
        <h1>{c.heading}</h1>
        <p className={s.meta}>{c.meta}</p>

        <section className={s.community}>
          <h2>{c.community.heading}</h2>
          <p>{c.community.body}</p>
          <p>
            <a
              className={s.primary}
              href={copy.links.supportContactUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {c.community.cta}
            </a>
          </p>
        </section>

        <section className={s.private}>
          <h2>{c.support.heading}</h2>
          <ContactForm variant="support" />
          <p className={s.hint}>
            <Link to={path('contact/privacy')}>{c.support.privacyLinkLabel}</Link>
          </p>
        </section>
      </article>
    </app-contact>
  );
}
