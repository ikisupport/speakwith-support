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
 * The privacy request form.
 *
 * The Privacy Policy links here instead of naming a mailbox. Two topics only:
 * delete the records for a purchase, or a privacy question. The email address
 * is optional, since a deletion request needs no answer, and the licence key
 * is what finds the records.
 *
 * General support is `/contact/`, which leads with the Community. Keeping the
 * two apart is what stops someone with an ordinary question from being greeted
 * by "Delete the records for my purchase".
 *
 * `localized: false`, so `/de/contact/privacy/` is a 404 rather than an
 * untranslated page about a legal right.
 */
export const meta = ({ location }: MetaArgs) => headFor(location.pathname);

export default function ContactPrivacy() {
  const { copy, path } = useLocaleApi();
  const c = copy.contact;

  return (
    <app-contact>
      <article className="container prose">
        <h1>{c.privacy.heading}</h1>
        <p className={s.meta}>{c.privacy.meta}</p>

        <ContactForm variant="privacy" />

        <p className={s.hint}>
          <Link to={path('privacy')}>{copy.nav.links.privacy}</Link>
        </p>
        <p className={s.hint}>
          <Link to={path('contact')}>{c.privacy.supportLinkLabel}</Link>
        </p>
      </article>
    </app-contact>
  );
}
