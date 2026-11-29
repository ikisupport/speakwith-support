/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

import { useEffect, useState } from 'react';
import s from './LocalOnlyBadge.module.css';

/**
 * "LOCAL ONLY" label for the dev server, naming the git branch being served.
 *
 * This checkout moves between `main` (private work) and `mirror` (the public
 * snapshot), and the two can differ by whole pages. Without a label, a page
 * that "is not there" on localhost is indistinguishable from a page that was
 * never built.
 *
 * ## It cannot reach the published site, twice over
 *
 * `root.tsx` mounts it behind `import.meta.env.DEV`, which a production build
 * replaces with `false`, so the component and this module are dropped from the
 * bundle. And the endpoint it reads, `/__local/branch`, exists only as dev
 * server middleware (`vite.config.ts`, `apply: 'serve'`): there is no such
 * file in a build.
 *
 * ## The branch is read live, not baked in at startup
 *
 * A `git checkout` under a running dev server is the exact case this exists
 * for, so the label asks again when the window regains focus and every few
 * seconds while it is visible. It renders nothing until the first answer,
 * which also keeps it out of the server HTML and so out of hydration.
 */
interface LocalState {
  branch: string;
  commit: string;
}

const POLL_MS = 5000;

export function LocalOnlyBadge() {
  const [state, setState] = useState<LocalState | null>(null);

  useEffect(() => {
    let alive = true;

    async function read() {
      if (document.visibilityState !== 'visible') return;
      try {
        const response = await fetch('/__local/branch', { cache: 'no-store' });
        if (!response.ok) return;
        const next = (await response.json()) as LocalState;
        if (alive) setState(next);
      } catch {
        // The dev server is restarting. Keep the last answer on screen.
      }
    }

    read();
    const timer = setInterval(read, POLL_MS);
    window.addEventListener('focus', read);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener('focus', read);
    };
  }, []);

  if (!state) return null;

  return (
    // `data-branch` lets the stylesheet colour `main` and `mirror` differently,
    // so the two are told apart at a glance and not only by reading.
    <div className={s.badge} data-branch={state.branch} role="note">
      <span className={s.badge__tag}>Local only</span>
      <span className={s.badge__branch}>{state.branch}</span>
      <span className={s.badge__commit}>{state.commit}</span>
    </div>
  );
}
