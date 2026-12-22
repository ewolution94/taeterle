// Archivo, self-hosted (the CSP allows fonts from 'self' only): the plan's lettering. Geist and
// Geist Mono come with Folio's tokens.
import './fonts.css';
import './app.css';
// Folio's shared elements (vendor/ewo); each defines itself once.
import { EwoSheet } from '../vendor/ewo/elements/sheet.js';
import { EwoSettingsButton } from '../vendor/ewo/elements/settings-button.js';
import '../vendor/ewo/elements/segmented.js';
import '../vendor/ewo/elements/switch.js';
import '../vendor/ewo/elements/emblem.js';
import '../vendor/ewo/elements/toaster.js';
// Every tap answers on a phone (Folio's pressFeedback); a plan is a quiet thing, so: calm.
import { pressFeedback } from '../vendor/ewo/elements/press.js';

import { mount } from 'svelte';
import App from './App.svelte';
import { loadCensus } from './lib/census';

pressFeedback({ preset: 'calm' });

// Two things app.css can't reach inside Folio's elements, added before the first one is made: the
// sheets' shade comes in from the top (--shade), and under a finger the settings button gets the same
// round spot of light as its neighbour, instead of a grey pill that stays.
function extend(element: unknown, css: string) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  (element as { styles: CSSStyleSheet[] }).styles.push(sheet);
}
extend(EwoSheet, 'dialog::backdrop { -webkit-mask-image: var(--shade); mask-image: var(--shade); }');
extend(
  EwoSettingsButton,
  `@media (hover: none) {
    button { position: relative; isolation: isolate; }
    button, button:hover { background: none; color: var(--ewo-fg-2); }
    button::before {
      content: ''; position: absolute; z-index: -1; left: 50%; top: 50%; width: 38px; height: 38px;
      margin: -19px 0 0 -19px; border-radius: 50%; background: var(--spot); opacity: 0; scale: 0.55;
      transition: opacity 360ms ease-out, scale 360ms ease-out;
    }
    button[data-pressed]::before { opacity: 1; scale: 1; transition-duration: 90ms; }
  }`,
);

function start() {
  mount(App, { target: document.getElementById('app')! });
  requestAnimationFrame(() => dispatchEvent(new Event('splash:ready')));
  loadCensus();
}

// Installed, the app opens on the splash screen (index.html, switched on by public/boot.js; written
// by development/plans/splash-rollout). iOS fades its launch image into the page as soon as the page
// has laid out, so the splash has to be on screen before the app's first render takes the main
// thread, or the fade goes through a blank white web view. It lifts a frame after the app mounts.
if (document.documentElement.classList.contains('splash')) {
  let started = false;
  const once = () => {
    if (started) return;
    started = true;
    start();
  };
  requestAnimationFrame(() => setTimeout(once));
  setTimeout(once, 100);
} else {
  start();
}

/**
 * The offline shell (see public/sw.js). Production only: a worker in front of the dev server
 * would cache the modules Vite is trying to hot-replace.
 */
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
