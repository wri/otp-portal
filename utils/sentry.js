/**
 * Lazy Sentry loader.
 *
 * The browser SDK is ~55 kB gzipped and lives in main-*.js, which is the single largest
 * consumer of main-thread time on first load. Importing it dynamically keeps it out of
 * the startup path: instrumentation-client.js warms it once the page is idle, and the
 * helpers here pull it in immediately if something throws before that happens.
 *
 * Client init lives here rather than in instrumentation-client.js so that whichever of
 * those two paths runs first, the SDK is configured exactly once.
 *
 * On the server the SDK is already initialised by instrumentation.js, so we only import.
 */
import { NO_TRANSLATIONS } from 'utils/translations-script';

const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

const IGNORE_ERRORS = [
  'ResizeObserver loop limit exceeded',
  'ResizeObserver loop completed with undelivered notifications.',
  'ResizeObserver is not defined',
  "Can't find variable: ResizeObserver",
  'Could not load image blob:',
  // a request we cancelled on purpose, e.g. deck.gl dropping off-screen tiles
  /^AbortError: /,
  // the visitor's connection lost translations.js even after a reload
  NO_TRANSLATIONS
];

// Our code is all served from /_next/; GTM tags, consent banners and extensions are not ours to fix.
const OWN_CODE = /\/_next\//;
// Osano only wraps the DOM methods React calls, so its frame says nothing about whose error it is
const TRANSPARENT = /osano\.js/;

const isSourceFrame = ({ filename }) => (
  !!filename && filename !== '<anonymous>' && filename !== '[native code]' && !TRANSPARENT.test(filename)
);

// Ours only if our code is on the stack and nobody else's is: wrappers (the translation guard, the
// SDK's fetch) sit between a third-party caller and the throw. No frames means an inline script.
const thrownByOwnCode = ({ stacktrace }) => {
  const frames = (stacktrace?.frames || []).filter(isSourceFrame);
  return frames.length > 0 && frames.every(({ filename }) => OWN_CODE.test(filename));
};

const keepOwnErrors = (event) => (
  !event.exception?.values?.length || event.exception.values.some(thrownByOwnCode) ? event : null
);

let sentryPromise = null;
let sentry = null;

export function loadSentry() {
  if (!sentryPromise) {
    // The browser gets only the functions named in utils/sentry-browser.js; a whole-namespace
    // import can't be tree-shaken. The server SDK is already loaded there, and lacks some of them.
    sentryPromise = (typeof window === 'undefined' ? import('@sentry/nextjs') : import('utils/sentry-browser'))
      .then((mod) => {
        if (typeof window !== 'undefined' && SENTRY_DSN) {
          mod.init({
            dsn: SENTRY_DSN,
            environment: process.env.ENV,
            ignoreErrors: IGNORE_ERRORS,
            beforeSend: keepOwnErrors,
            // Adjust this value in production, or use tracesSampler for greater control
            tracesSampleRate: 0.2
          });
        }

        sentry = mod;
        return mod;
      })
      .catch(() => {
        // a failed chunk load (flaky network) must not disable Sentry for the whole
        // session - drop the memo so the next capture attempt retries the import
        sentryPromise = null;
        return null;
      });
  }

  return sentryPromise;
}

/** Synchronous accessor. Null until the chunk has actually loaded. */
export function getSentry() {
  return sentry;
}

export function captureException(error, context) {
  return loadSentry().then((mod) => mod && mod.captureException(error, context));
}
