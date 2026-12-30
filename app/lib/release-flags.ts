/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

/**
 * Copy that describes an app change no customer has yet.
 *
 * `onDeviceLive` gates everything the site says about the Mac toolbar's
 * Cloud / On device switch: the home band (`home.onDevice`), the three
 * `…OneSwitch` variants of older passages (`home.moments.heroPointsLead`,
 * the `Local` item of `home.moat`, the "run locally" FAQ answer), and the
 * "Switch with one press" section of the Ollama guide.
 *
 * The switch is in no release: v2.30.0 does not carry it. Set this to `true`
 * in the same change that publishes the first Mac release after v2.30.0 that
 * does. At that point the `…OneSwitch` strings can replace the ones they
 * stand in for, and this flag can go.
 */
export const onDeviceLive: boolean = true;
