// Archivo, self-hosted (the CSP allows fonts from 'self' only): the plan's lettering. Geist and
// Geist Mono come with Folio's tokens.
import './fonts.css';
import './app.css';
// Folio's shared elements (vendor/ewo); each defines itself once.
import { EwoSheet } from '../vendor/ewo/elements/sheet.js';
import '../vendor/ewo/elements/segmented.js';
import '../vendor/ewo/elements/switch.js';
import '../vendor/ewo/elements/field.js';
import '../vendor/ewo/elements/emblem.js';
import '../vendor/ewo/elements/toaster.js';
import '../vendor/ewo/elements/guide.js';
// Every tap answers on a phone (Folio's pressFeedback); a plan is a quiet thing, so: calm.
import { pressFeedback } from '../vendor/ewo/elements/press.js';

import { mount } from 'svelte';
import App from './App.svelte';
import { loadCensus } from './lib/census';

pressFeedback({ preset: 'calm' });

// What app.css can't reach inside Folio's sheet, added before the first one is made: the backdrop
// starts below the clock's strip (--edge).
const strip = new CSSStyleSheet();
strip.replaceSync('dialog::backdrop { top: var(--edge); }');
(EwoSheet as unknown as { styles: CSSStyleSheet[] }).styles.push(strip);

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
