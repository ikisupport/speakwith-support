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
import { signal } from '../lib/telemetry';
import { withGumroadUtm } from '../lib/gumroad-utm';
import { cx } from '../lib/cx';
import { onDeviceLive } from '../lib/release-flags';
import { ROUTE_DEFS } from '../../src/content/copy';
import { FlowLoop } from '../components/FlowLoop';
import { SoundLoop } from '../components/SoundLoop';
import css from './home.module.css';

/**
 * Home / landing page. Hero, moments strip, Type into app demo band,
 * live-edit frames, platforms, technical-moat row, feature blocks, value-prop bands, FAQ, download CTA.
 *
 * The moments hero ships dark and light captures; the page follows the site
 * theme the same way the guide pages do. Prerender emits the dark frame.
 */
export const meta = ({ location }: MetaArgs) => headFor(location.pathname);

export default function Home() {
  const locale = useLocaleApi();
  const { copy } = locale;
  const { siteIsLight } = useTheme();

  /**
   * The hero and the iOS card ship a dark and a light capture each.
   *
   * Angular read `matchMedia` in the constructor, so it could choose on the
   * first render. React cannot: the prerender has no browser, and the static
   * HTML and React's first client render must agree or hydration keeps the
   * wrong DOM without saying so. Both therefore start dark -- which is what
   * the Angular page prerenders too -- and the light asset is swapped in one
   * frame later, once `siteIsLight` is real.
   */
  const heroImageSrc = siteIsLight
    ? copy.home.moments.heroImageLight
    : copy.home.moments.heroImageDark;

  /**
   * The membership legend under the hero figure. One copy, because the dark
   * branch hands it to `SoundLoop` as its footer and the light branch puts it in
   * its own `figcaption`.
   */
  const heroLegend = (
    <>
      <p className={css.heroshot__lead}>{copy.home.moments.heroCaption}</p>
      <div className={css.heroshot__plan}>
        <p className="eyebrow eyebrow--accent">{copy.home.moments.heroPointsHeading}</p>
        <p className={css['heroshot__plan-lead']}>{onDeviceLive ? copy.home.moments.heroPointsLeadOneSwitch : copy.home.moments.heroPointsLead}</p>
        <ul className={css.heroshot__points}>
          {copy.home.moments.heroPoints.map((point) => (
            <li key={point.label} className={css.heroshot__point}>
              <p className={css['heroshot__point-label']}>{point.label}</p>
              <p className={css['heroshot__point-body']}>{point.body}</p>
            </li>
          ))}
        </ul>
        <Link className={css['heroshot__plan-cta']} to={locale.path('pricing')}
           onClick={() => signal('cta.pricing', { placement: 'heroshot' })}>{copy.home.moments.heroPointsCta}</Link>
      </div>
    </>
  );

  /**
   * Chat on the homepage follows its guide. The homepage has no draft flag of
   * its own, so the hero sentence and the Chat band both hang on the
   * `guides/chat` route: mark that route `enabled: false` in locales.json and
   * a production build renders neither, which also keeps the band's link from
   * pointing at a 404. The route is live as of 2026-12-22.
   */
  const chatLive = ROUTE_DEFS.some(def => def.path === copy.home.chat.morePath);

  /** Mocha for a dark page, Latte when the iOS card has a light twin. */
  const platformImageSrc = (item: { src: string; srcLight?: string }): string =>
    siteIsLight && item.srcLight ? item.srcLight : item.src;

  /** Mac gallery under /assets/screenshots/, plus the iPhone band below it. */
  const showScreenshots = true;

  /** The Voice Examples band; its frame is assets/screenshots/voice-examples.png. */
  const showVoiceExamples = true;

  return (
    <app-home>
      {/* Hero */}
          <section className={css.hero}>
            <div className={cx("container", css.hero__inner)}>
              <p className="eyebrow">{copy.home.hero.eyebrow}</p>
              <h1>{copy.home.hero.headline}</h1>
              <p className={css.hero__lead}>{copy.home.hero.lead}</p>
              {copy.home.hero.leadSecondary && (<>
                <p className={cx(css.hero__lead, css['hero__lead--secondary'])}>
                  {copy.home.hero.leadSecondary}
                  {chatLive && <> {copy.home.hero.leadSecondaryChat}</>}
                </p>
              </>)}
              <div className={css.hero__actions}>
                <Link className="button button--primary" to={locale.path('pricing')}
                   onClick={() => signal('cta.pricing', { placement: 'hero' })}>{copy.home.hero.ctaPrimary}</Link>
                <a className="button button--ghost" href="#moments">{copy.home.hero.ctaGhost}</a>
                {showScreenshots && (<>
                  <a className="button button--ghost" href="#ios-screenshots"
                     onClick={() => signal('cta.ios_gallery', { placement: 'hero' })}>{copy.home.hero.ctaIos}</a>
                </>)}
                <a className="button button--ghost" href={'#' + copy.home.typeIntoApp.id}>{copy.home.hero.ctaDemo}</a>
              </div>
              <p className={css.hero__note}>{copy.home.hero.note}</p>
            </div>
          </section>

          {/* Hero screenshot */}
          <section id="moments" className={css.heroshot}>
            <div className="container home-band home-band--center">
              <h2 className={css.heroshot__title}>{copy.home.moments.title}</h2>
              {/* Dark gets the take: a silent loop on arrival, and one button that
                  plays it from the top with sound and keeps it looping there until
                  the same button is pressed again (components/SoundLoop). Light keeps
                  the still -- there is no latte film. Either way one figure, and the
                  same legend under it. */}
              {siteIsLight ? (
                <figure className={css.heroshot__figure}>
                  <div className="shot-alpha">
                    <img className={css.heroshot__image} src={asset(heroImageSrc)}
                         alt={copy.home.moments.heroAlt} loading="lazy" />
                  </div>
                  <figcaption className={css.heroshot__legend}>{heroLegend}</figcaption>
                </figure>
              ) : (
                <SoundLoop
                  clip={copy.home.moments}
                  className={css.heroshot__figure}
                  videoClassName={css.heroshot__video}
                  frameClassName="shot-alpha"
                  captionClassName={css.heroshot__legend}
                  footer={heroLegend} />
              )}
            </div>
          </section>

          <section id={copy.home.translate.id} className={css.translate}>
            <div className="container home-narrow">
              <p className="eyebrow eyebrow--accent">{copy.home.translate.eyebrow}</p>
              <h2>{copy.home.translate.heading}</h2>
              <p>{copy.home.translate.p1}</p>
              <p>{copy.home.translate.p2}</p>
              <p className={css.translate__more}>
                <Link to={locale.path(copy.home.translate.morePath)}>{copy.home.translate.moreLabel}</Link>
              </p>
            </div>
          </section>

          {/* Two apps band: Mac studio + iOS companion as peers */}
          <section id="platforms" className={css.platforms}>
            <div className="container home-band home-band--center">
              <p className="eyebrow eyebrow--accent">{copy.home.platforms.eyebrow}</p>
              <h2 className={css.platforms__title}>{copy.home.platforms.title}</h2>
              <p className={css.platforms__sub}>{copy.home.platforms.sub}</p>
              <div className={css.platforms__grid}>
                {copy.home.platforms.items.map((p, $index) => (
      <Fragment key={p.name}>
                  <article className={cx('card', 'platform', !!p.src && css['platform--shot'])}>
                    <div className="platform__text">
                      <p className={css.platform__tag}>{p.tag}</p>
                      <h3 className={css.platform__name}>{p.name}</h3>
                      <p className={css.platform__body}>{p.body}</p>
                      <ul className={css.platform__points}>
                        {p.points.map((point, $index) => (
      <Fragment key={point}>
                          <li>{point}</li>
                        </Fragment>
      ))}
                      </ul>
                    </div>
                    {p.src && (<>
                      <figure className={css.platform__figure}>
                        <img className={css.platform__image} src={asset(platformImageSrc(p))} alt={p.ariaLabel}
                             width="660" height="1434" loading="lazy" />
                      </figure>
                    </>)}
                  </article>
                </Fragment>
      ))}
              </div>
            </div>
          </section>

          {/* Type into app demo: separate band with stable #type-into-app anchor */}
          <section id={copy.home.typeIntoApp.id} className={css.typedemo}>
            <div className="container home-band home-band--center">
              <p className="eyebrow eyebrow--accent">{copy.home.typeIntoApp.eyebrow}</p>
              <h2 className={css.heroshot__title}>{copy.home.typeIntoApp.heading}</h2>
              <p className={css.typedemo__lead}>{copy.home.typeIntoApp.lead}</p>
              {/* The same player as the hero, so the same behaviour: a silent
                  loop on arrival, and one button that plays the full take from the top
                  with sound and leaves it looping (components/SoundLoop). */}
              <SoundLoop
                clip={copy.home.typeIntoApp}
                className={css.heroshot__figure}
                videoClassName={css.typedemo__video}
                captionClassName={css.heroshot__caption} />

            </div>
          </section>

          {/* Send to agent: the looping walk-through. Straight after Type into app,
              because the two answer one question, where your words go: into the app
              you are in, or to a coding agent, and only the topics you check. Both
              earlier places were too far down: after the band about what you share
              with an AI (four fifths of the way), then after Corrections (half way). */}
          <section id={copy.home.sendToAgent.id} className={css.typedemo}>
            <div className="container home-band home-band--center">
              <p className="eyebrow eyebrow--accent">{copy.home.sendToAgent.eyebrow}</p>
              <h2 className={css.heroshot__title}>{copy.home.sendToAgent.heading}</h2>
              <p className={css.typedemo__lead}>{copy.home.sendToAgent.lead}</p>
              <FlowLoop flow={copy.home.sendToAgent} className={css.agentflow} />
              <p className={css.liveedit__more}>
                <Link to={locale.path(copy.home.sendToAgent.morePath)}>{copy.home.sendToAgent.moreLabel}</Link>
              </p>
            </div>
          </section>

          {/* Chat: ask what you dictated. After Send to agent, because both are a
              later use of words already spoken. Gated: see `chatLive`. */}
          {chatLive && (
            <section id={copy.home.chat.id} className={css.typedemo}>
              <div className={`container home-band ${css.chatband}`}>
                <div className={css.chatband__head}>
                  <p className="eyebrow eyebrow--accent">{copy.home.chat.eyebrow}</p>
                  <h2 className={css.chatband__title}>{copy.home.chat.heading}</h2>
                  <p className={css.chatband__lead}>{copy.home.chat.lead}</p>
                  <ul className={css.chatband__points}>
                    {copy.home.chat.points.map((point) => (
                      <li key={point.title} className={css.chatband__point}>
                        <h3 className={css['chatband__point-title']}>{point.title}</h3>
                        <p className={css['chatband__point-body']}>{point.body}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <figure className={css.chatshot}>
                  <img
                    className={css.chatshot__image}
                    src={asset(siteIsLight ? copy.home.chat.figureLight : copy.home.chat.figureDark)}
                    alt={copy.home.chat.figureAlt}
                    width={copy.home.chat.figureWidth}
                    height={copy.home.chat.figureHeight}
                    loading="lazy"
                    decoding="async" />
                  <figcaption className={css.chatshot__caption}>{copy.home.chat.caption}</figcaption>
                </figure>
                <p className={css.chatband__more}>
                  <Link to={locale.path(copy.home.chat.morePath)}>{copy.home.chat.moreLabel}</Link>
                </p>
              </div>
            </section>
          )}

          {/* On device: the toolbar switch that moves Session AI between the cloud
              and a model on this Mac. After Chat, because a Chat answer is one of
              the things it moves. Gated on the app release: see `onDeviceLive`. */}
          {onDeviceLive && (
            <section id={copy.home.onDevice.id} className={css.typedemo}>
              <div className={cx('container', 'home-band', css.chatband, css['chatband--diagram'])}>
                <div className={css.chatband__head}>
                  <p className="eyebrow eyebrow--accent">{copy.home.onDevice.eyebrow}</p>
                  <h2 className={css.chatband__title}>{copy.home.onDevice.heading}</h2>
                  <p className={css.chatband__lead}>{copy.home.onDevice.lead}</p>
                  <ul className={css.chatband__points}>
                    {copy.home.onDevice.points.map((point) => (
                      <li key={point.title} className={css.chatband__point}>
                        <h3 className={css['chatband__point-title']}>{point.title}</h3>
                        <p className={css['chatband__point-body']}>{point.body}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <figure className={css.chatshot}>
                  <img
                    className={css.chatshot__image}
                    src={asset(siteIsLight ? copy.home.onDevice.figureLight : copy.home.onDevice.figureDark)}
                    alt={copy.home.onDevice.figureAlt}
                    width={copy.home.onDevice.figureWidth}
                    height={copy.home.onDevice.figureHeight}
                    loading="lazy"
                    decoding="async" />
                  <figcaption className={css.chatshot__caption}>{copy.home.onDevice.caption}</figcaption>
                </figure>
                <p className={css.chatband__more}>
                  <Link to={locale.path(copy.home.onDevice.morePath)}>{copy.home.onDevice.moreLabel}</Link>
                </p>
              </div>
            </section>
          )}

          {/* Live edit: fix or remove lines while recording */}
          <section id={copy.home.liveEdit.id} className={css.liveedit}>
            <div className="container home-band home-band--center">
              <p className="eyebrow eyebrow--accent">{copy.home.liveEdit.eyebrow}</p>
              <h2 className={css.liveedit__title}>{copy.home.liveEdit.heading}</h2>
              <p className={css.liveedit__lead}>{copy.home.liveEdit.lead}</p>
              <div className={css.liveedit__grid}>
                {copy.home.liveEdit.items.map((s, $index) => (
      <Fragment key={s.src}>
                  <figure className={css.liveedit__figure}>
                    <div className={css.liveedit__frame}>
                      <img className={css.liveedit__image} src={asset(platformImageSrc(s))} alt={s.ariaLabel} loading="lazy" />
                    </div>
                    <figcaption className={css.liveedit__caption}>{s.caption}</figcaption>
                  </figure>
                </Fragment>
      ))}
              </div>
            </div>
          </section>

          {/* Voice examples: record readings of a tricky term so it is easier to spot. */}
          {showVoiceExamples && (<>
            <section id={copy.home.voiceExamples.id} className={css.typedemo}>
              <div className="container home-band home-band--center">
                <p className="eyebrow eyebrow--accent">{copy.home.voiceExamples.eyebrow}</p>
                <h2 className={css.liveedit__title}>{copy.home.voiceExamples.heading}</h2>
                <p className={css.liveedit__lead}>{copy.home.voiceExamples.intro}</p>
                <div className={css.vemethods}>
                  <div className={css.vemethod}>
                    <h3 className={css.vemethod__title}>{copy.home.voiceExamples.exampleTitle}</h3>
                    <p className={css.vemethod__body}>{copy.home.voiceExamples.lead}</p>
                    <figure className={css.vemethod__figure}>
                      <div className="shot-alpha">
                        <img
                          className={css.liveedit__image}
                          src={asset(copy.home.voiceExamples.item.src)}
                          alt={copy.home.voiceExamples.item.ariaLabel}
                          loading="lazy" />
                      </div>
                      <figcaption className={css.liveedit__caption}>{copy.home.voiceExamples.item.caption}</figcaption>
                    </figure>
                  </div>
                  {copy.home.voiceExamples.methods.map((m, $index) => (
      <Fragment key={m.title}>
                    <div className={css.vemethod}>
                      <h3 className={css.vemethod__title}>{m.title}</h3>
                      <p className={css.vemethod__body}>{m.body}</p>
                    </div>
                  </Fragment>
      ))}
                </div>
                <p className={css.liveedit__more}>
                  <Link to={locale.path(copy.home.voiceExamples.morePath)}>{copy.home.voiceExamples.moreLabel}</Link>
                </p>
              </div>
            </section>
          </>)}

          {/* Screenshots gallery: the actual product, 16:10 composed frames.
               Phase 2: the five referenced images under /assets/screenshots/ are not
               captured yet, so this section is hidden to avoid broken frames. Flip
               showScreenshots to true once the real shots are dropped in. */}
          {showScreenshots && (<>
            <section id="screenshots" className={css.shots}>
              <div className="container home-band">
                <h2 className={css.shots__title}>{copy.home.screenshots.title}</h2>
                <p className={css.shots__subtitle}>{copy.home.screenshots.subtitle}</p>
                <div className={css.shots__list}>
                  {copy.home.screenshots.items.map((s, $index) => (
      <Fragment key={s.src}>
                    <figure className={css.shot}>
                      <div className={css.shot__frame}>
                        <img className={css.shot__image} src={asset(platformImageSrc(s))} alt={s.ariaLabel} loading="lazy" />
                      </div>
                      <figcaption className={css.shot__caption}>{s.caption}</figcaption>
                    </figure>
                  </Fragment>
      ))}
                </div>
              </div>
            </section>
            <section id="ios-screenshots" className={cx(css.shots, css['shots--phone'])}>
              <div className="container home-band">
                <h2 className={css.shots__title}>{copy.home.iosScreenshots.title}</h2>
                <p className={css.shots__subtitle}>{copy.home.iosScreenshots.subtitle}</p>
                <div className={css.shots__list}>
                  {copy.home.iosScreenshots.items.map((s) => (
                    <Fragment key={s.src}>
                      <figure className={css.shot}>
                        <div className={css.shot__frame}>
                          <img className={css.shot__image} src={asset(platformImageSrc(s))} alt={s.ariaLabel}
                               width={400} height={830} loading="lazy" />
                        </div>
                        <figcaption className={css.shot__caption}>{s.caption}</figcaption>
                      </figure>
                    </Fragment>
                  ))}
                </div>
              </div>
            </section>
          </>)}

          {/* Your recordings stay on your Mac. */}
          <section className={css.moat}>
            <div className="container home-band home-band--moat">
              <h2 className={css.moat__title}>{copy.home.moat.title}</h2>
              <div className={css.moat__grid}>
                {copy.home.moat.items.map((item, $index) => (
      <Fragment key={item.label}>
                  <div className={css.moat__item}>
                    <p className={css.moat__label}>{item.label}</p>
                    {item.isHtml ? (<>
                      <p className={css.moat__copy} dangerouslySetInnerHTML={{ __html: item.body }}></p>
                    </>) : (<>
                      <p className={css.moat__copy}>{onDeviceLive && 'bodyOneSwitch' in item ? item.bodyOneSwitch : item.body}</p>
                    </>)}
                  </div>
                </Fragment>
      ))}
              </div>
            </div>
          </section>

          {/* Inclusive band: your words, and whether they go to an AI, are yours to decide */}
          <section className={cx(css.band, "band--inclusive")}>
            <div className="container home-narrow">
              <p className="eyebrow eyebrow--accent">{copy.home.inclusive.eyebrow}</p>
              <h2>{copy.home.inclusive.heading}</h2>
              <p>{copy.home.inclusive.p1}</p>
              <p dangerouslySetInnerHTML={{ __html: copy.home.inclusive.p2Html }}></p>
              {copy.home.inclusive.points.map((p) => (
                <Fragment key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </Fragment>
              ))}
            </div>
          </section>

          {/* Feature blocks */}
          <section className={cx("container", css.section)}>
            <h2 className={css.section__title}>{copy.home.features.title}</h2>
            <div className={css.features}>
              {copy.home.features.items.map((f, $index) => (
      <Fragment key={f.title}>
                <article className={cx('card', css.feature, f.wide && css['feature--wide'])}>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </article>
              </Fragment>
      ))}
            </div>
          </section>

          {/* Parallel-input value prop (Part C) */}
          <section className={css.band}>
            <div className="container home-narrow">
              <p className="eyebrow eyebrow--accent">{copy.home.parallel.eyebrow}</p>
              <h2>{copy.home.parallel.heading}</h2>
              <p dangerouslySetInnerHTML={{ __html: copy.home.parallel.p1Html }}></p>
              <p>{copy.home.parallel.p2}</p>
            </div>
          </section>

          {/* Speaking rhythm / training effect */}
          <section className={css.rhythm}>
            <div className="container home-narrow">
              <p className="eyebrow eyebrow--accent">{copy.home.rhythm.eyebrow}</p>
              <h2>{copy.home.rhythm.heading}</h2>
              <p>{copy.home.rhythm.p1}</p>
              <p>{copy.home.rhythm.p2}</p>
            </div>
          </section>

          {/* Home base across parallel work */}
          <section className={css.band}>
            <div className="container home-narrow">
              <p className="eyebrow eyebrow--accent">{copy.home.homebase.eyebrow}</p>
              <h2>{copy.home.homebase.heading}</h2>
              <p>{copy.home.homebase.p1}</p>
              <p>{copy.home.homebase.p2}</p>
            </div>
          </section>

          {/* Speech metrics: four denominators, then the volume totals. */}
          <section className={cx("container", css.section)}>
            <p className="eyebrow eyebrow--accent">{copy.home.metrics.eyebrow}</p>
            <h2>{copy.home.metrics.heading}</h2>
            <p className={css.metrics__lead} dangerouslySetInnerHTML={{ __html: copy.home.metrics.leadHtml }}></p>
            <div className={css.features}>
              {copy.home.metrics.items.map((item, $index) => (
      <Fragment key={item.title}>
                <article className={cx("card", css.feature)}>
                  <h3>{item.title}</h3>
                  {item.isHtml ? (<>
                    <p dangerouslySetInnerHTML={{ __html: item.body }}></p>
                  </>) : (<>
                    <p>{item.body}</p>
                  </>)}
                </article>
              </Fragment>
      ))}
            </div>
            <p className={css.metrics__totals}>{copy.home.metrics.totals}</p>
            <p className={css.metrics__more}>
              <Link to={locale.path(copy.home.metrics.guide.path)}>{copy.home.metrics.guide.label}</Link>
            </p>
          </section>

          {/* FAQ */}
          <section className={cx("container", css.section)}>
            <h2 className={css.section__title}>{copy.home.faq.title}</h2>
            <div className={css.faq}>
              {copy.home.faq.items.map((item, $index) => (
      <Fragment key={item.q}>
                <details>
                  <summary>{item.q}</summary>
                  <p>{onDeviceLive && 'aOneSwitch' in item ? item.aOneSwitch : item.a}</p>
                  {item.morePath && (<>
                    <p><Link to={locale.path(item.morePath)}>{item.moreLabel}</Link></p>
                  </>)}
                  {item.moreUrl && (<>
                    <p><a href={item.moreUrl} target="_blank" rel="noopener noreferrer">{item.moreLabel}</a></p>
                  </>)}
                </details>
              </Fragment>
      ))}
            </div>
          </section>

          {/* Download CTA */}
          <section id="download" className={cx("container", css.section, "download")}>
            <div className={cx("card", css.download__card)}>
              <h2>{copy.home.download.heading}</h2>
              <p>{copy.home.download.body}</p>
              <div className={css.hero__actions}>
                <a className="button button--primary" href={withGumroadUtm(copy.links.subscribeMacGumroad, 'home-subscribe')}
                   target="_blank" rel="noopener noreferrer"
                   onClick={() => signal('cta.subscribe_gumroad', { placement: 'home_download' })}>{copy.home.download.ctaPrimary}</a>
              </div>
              <p className={cx(css.download__links, css['download__buy-once'])}>
                <a href={withGumroadUtm(copy.links.buyMacGumroad, 'home-buy')} target="_blank" rel="noopener noreferrer"
                   onClick={() => signal('cta.buy_gumroad', { placement: 'home_download' })}>{copy.home.download.ctaBuyOnce}</a>
              </p>
              <p className={css.download__links}>
                <Link to={locale.path('privacy')}>Privacy Policy</Link>
                <span aria-hidden="true">·</span>
                <Link to={locale.path('terms')}>Terms of Service</Link>
              </p>
            </div>
          </section>
    </app-home>
  );
}
