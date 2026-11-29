/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

import { useEffect, useRef, useState } from 'react';
import {
  MAX_LICENSE_KEY_CHARS,
  MAX_MESSAGE_CHARS,
  MAX_REPLY_TO_CHARS,
  MIN_ELAPSED_MS,
  type ContactDraft,
  type ContactTopic,
  type InvalidReason,
  type Outcome,
  buildPayload,
  countChars,
  localProblem,
  stateForResponse,
} from '../lib/contact-form';
import { useLocaleApi } from '../lib/locale';
import s from '../routes/contact.module.css';

/**
 * The one form behind both contact pages.
 *
 * - `support`, on `/contact/` under the Community block: a message and an
 *   email address, and the address is required. There is no topic menu and no
 *   licence-key field; the topic on the wire is always `support`, which the
 *   service refuses without a `reply_to`.
 * - `privacy`, on `/contact/privacy/`, where the Privacy Policy links: a topic
 *   menu of the two privacy requests, an optional address and the licence key
 *   that finds the records.
 *
 * Both post to the same route, which mails the message and stores nothing. The
 * site publishes no address of ours — `scripts/check-repo-hygiene.mjs` refuses
 * one in any published file — which is why contact is a form at all.
 *
 * ## It needs JavaScript, and that is a feature here
 *
 * Every page on this site is prerendered to static HTML and there is no server
 * to post a form to, so the submission has to be a `fetch`. That rules out the
 * no-script case, which the `<noscript>` block below sends to the Community —
 * and it is also the cheapest spam filter on offer, since the bots that scrape
 * forms out of HTML do not run the page.
 *
 * ## Nothing here is measured
 *
 * There is **no telemetry call in this form at all**, deliberately. Elsewhere
 * `cta.*` signals measure intent; a signal fired from a form that carries a
 * privacy request would be the one place on the site where measuring it is at
 * odds with what the page says. Not "the payload excludes the fields" — no
 * call.
 */
export type ContactFormVariant = 'support' | 'privacy';

/** The only topic the support form sends. */
const SUPPORT_TOPIC: ContactTopic = 'support';

export function ContactForm({ variant }: { variant: ContactFormVariant }) {
  const { copy } = useLocaleApi();
  const c = copy.contact;
  const isPrivacy = variant === 'privacy';

  const [topic, setTopic] = useState<string>(isPrivacy ? c.privacy.topics[0].value : SUPPORT_TOPIC);
  const [message, setMessage] = useState('');
  const [replyTo, setReplyTo] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  /**
   * When the form became interactive, as `Date.now()`.
   *
   * **Set in an effect, not at module load and not in the initial state**, and
   * that is the whole reason this is a ref with an effect rather than a
   * constant. Every route here is prerendered through Node at build time, so a
   * clock captured outside an effect is the *build's* clock: the elapsed time
   * would read as however long ago the site was built — hours or days — and the
   * service's fill-time floor would be satisfied by a bot that never waited.
   * An effect runs only in the browser, on hydration.
   */
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const elapsedMs = () => (startedAt.current === null ? 0 : Date.now() - startedAt.current);

  const draft = (): ContactDraft => ({
    topic,
    message,
    replyTo,
    // The support form has no such field, so there is nothing to send.
    licenseKey: isPrivacy ? licenseKey : '',
    website,
    elapsedMs: elapsedMs(),
  });

  const remaining = MAX_MESSAGE_CHARS - countChars(message.trim());

  /** Which `invalid` reason maps to which line of copy. */
  function invalidBody(reason: InvalidReason): string {
    switch (reason) {
      case 'tooLong':
        return c.tooLongBody;
      case 'missingMessage':
        return c.missingMessageBody;
      case 'missingReplyTo':
        return c.support.missingReplyToBody;
      case 'badReplyTo':
        return isPrivacy ? c.privacy.badReplyToBody : c.support.badReplyToBody;
      case 'longLicenseKey':
        return c.privacy.longLicenseKeyBody;
    }
  }

  /** The request itself. Only ever called once the draft has passed its bounds. */
  async function post() {
    try {
      const response = await fetch(copy.links.contactEndpoint, {
        method: 'POST',
        // The service refuses anything else with a 415, and this exact value is
        // what its `Access-Control-Allow-Headers` names.
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(buildPayload(draft())),
      });
      // The 413 carries no body at all — it comes from the service's body-limit
      // layer, before its handler runs — so a parse failure is an expected
      // path and not an error. `stateForResponse` takes `unknown` for this.
      const body = await response.json().catch(() => null);
      setOutcome(stateForResponse(response.status, body));
    } catch {
      // A network failure, or — the case that matters before the service is
      // configured — a cross-origin response the browser will not let us read.
      // A dark deployment answers `503 contact_not_configured` with **no**
      // CORS header, because it has no configured origin to advertise, so the
      // `unavailable` outcome is unreachable from here and this is what the
      // sender actually gets. That is why `failed` also offers the Community.
      setOutcome({ kind: 'failed' });
    } finally {
      setSending(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    const problem = localProblem(draft());

    if (problem === 'tooFast') {
      // **Wait the floor out rather than refusing.** The sender did nothing
      // wrong — they pasted a message and pressed Send — and the service
      // answers a too-fast submission with the byte-identical `200` an
      // accepted one gets, so posting now would report success for a message
      // that was thrown away. Saying "too fast" would instead hand a bot the
      // threshold, so the form just takes a moment.
      setOutcome(null);
      setSending(true);
      const remainingWait = MIN_ELAPSED_MS - elapsedMs();
      // A small margin over the floor: the service compares `>=`, and the
      // value is computed again inside `post()` a few milliseconds later.
      await new Promise(resolve => setTimeout(resolve, Math.max(0, remainingWait) + 100));
      await post();
      return;
    }

    if (problem === 'unknownTopic') {
      // Unreachable from the select; only a tampered DOM gets here. Not the
      // sender's mistake to explain, so it reads as a plain failure rather
      // than as advice they cannot act on.
      setOutcome({ kind: 'failed' });
      return;
    }

    if (problem) {
      setOutcome({ kind: 'invalid', reason: problem });
      return;
    }

    setOutcome(null);
    setSending(true);
    await post();
  }

  if (outcome?.kind === 'sent') {
    return (
      <div className={s.notice} role="status">
        <h2>{c.sentHeading}</h2>
        <p>{c.sentBody}</p>
      </div>
    );
  }

  return (
    <>
      <p>{isPrivacy ? c.privacy.intro : c.support.intro}</p>
      <p className={s.privacyNote}>{isPrivacy ? c.privacy.carrierNote : c.support.carrierNote}</p>

      <noscript>
        <p className={s.notice} dangerouslySetInnerHTML={{ __html: c.noscriptHtml }} />
      </noscript>

      {outcome && (
        <div className={s.notice} role="alert">
          <h2>
            {outcome.kind === 'busy'
              ? c.busyHeading
              : outcome.kind === 'unavailable'
                ? c.unavailableHeading
                : outcome.kind === 'invalid'
                  ? c.invalidHeading
                  : c.failedHeading}
          </h2>
          <p>
            {outcome.kind === 'busy'
              ? c.busyBody
              : outcome.kind === 'unavailable'
                ? c.unavailableBody
                : outcome.kind === 'invalid'
                  ? invalidBody(outcome.reason)
                  : c.failedBody}
          </p>
          {/*
            **On `failed` too, and that is the important one.** Whenever the
            service cannot be read by the browser at all — the route is not
            deployed yet, or it answers dark with no CORS header — `fetch`
            throws and this is a `failed`. It is also what a `support`
            submission gets from a service that predates that topic
            (`400 unknown_topic`). Without the link here, the form would be a
            dead end for exactly those periods.

            `invalid` is the one case that gets no link: the sender can fix it
            themselves, and offering the forum instead would be sending them
            away from a form that is about to work.
          */}
          {outcome.kind !== 'invalid' && (
            <p>
              <a href={copy.links.supportContactUrl} target="_blank" rel="noopener noreferrer">
                {c.communityLinkLabel}
              </a>
            </p>
          )}
        </div>
      )}

      <form className={s.form} onSubmit={submit} noValidate>
        {isPrivacy && (
          <label className={s.field}>
            <span className={s.label}>{c.privacy.topicLabel}</span>
            <select
              className={s.control}
              value={topic}
              onChange={event => setTopic(event.target.value)}
            >
              {c.privacy.topics.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className={s.field}>
          <span className={s.label}>{c.messageLabel}</span>
          <textarea
            className={s.control}
            rows={isPrivacy ? 8 : 6}
            value={message}
            required
            onChange={event => setMessage(event.target.value)}
          />
          <span className={s.hint}>
            {c.messageHint}
            {/* Only once they are close to it; a running count on an empty
                field reads as a demand rather than as help. */}
            {remaining <= 500 && ` (${remaining})`}
          </span>
        </label>

        <label className={s.field}>
          <span className={s.label}>{isPrivacy ? c.privacy.replyToLabel : c.support.replyToLabel}</span>
          <input
            className={s.control}
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={MAX_REPLY_TO_CHARS}
            value={replyTo}
            // A star on the input is not the gate: `localProblem` refuses a
            // blank address here, and the service refuses it again.
            required={!isPrivacy}
            onChange={event => setReplyTo(event.target.value)}
          />
          <span className={s.hint}>{isPrivacy ? c.privacy.replyToHint : c.support.replyToHint}</span>
        </label>

        {isPrivacy && (
          <label className={s.field}>
            <span className={s.label}>{c.privacy.licenseKeyLabel}</span>
            <input
              className={s.control}
              type="text"
              // Off deliberately: a licence key is not something a browser
              // should be invited to remember or offer on another site.
              autoComplete="off"
              maxLength={MAX_LICENSE_KEY_CHARS}
              value={licenseKey}
              onChange={event => setLicenseKey(event.target.value)}
            />
            <span className={s.hint}>{c.privacy.licenseKeyHint}</span>
          </label>
        )}

        {/*
          The honeypot.

          Hidden by CSS rather than by `type="hidden"`, because a form
          filler reads the DOM and skips hidden inputs — the point is that
          it looks fillable to a script and is unreachable for a person.
          `aria-hidden` on the wrapper keeps a screen reader out of it,
          `tabIndex={-1}` keeps the keyboard out, and `autoComplete="off"`
          stops a browser helpfully filling it in and getting a real
          sender silently dropped. The name `website` is chosen because it
          is the field name form fillers most want to populate.

          Never `display: none` — see the stylesheet.
        */}
        <div className={s.honeypot} aria-hidden="true">
          <label>
            {c.honeypotLabel}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={event => setWebsite(event.target.value)}
            />
          </label>
        </div>

        <div className={s.actions}>
          {/* Quiet on the support page: the Community button above it is that
              page's primary action, and two filled buttons would compete. */}
          <button
            className={isPrivacy ? s.submit : `${s.submit} ${s.submitQuiet}`}
            type="submit"
            disabled={sending}
          >
            {sending ? c.sending : outcome ? c.retryLabel : c.submit}
          </button>
        </div>
      </form>
    </>
  );
}
