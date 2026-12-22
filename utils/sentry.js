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
const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

const IGNORE_ERRORS = [
  'ResizeObserver loop limit exceeded',
  'ResizeObserver loop completed with undelivered notifications.',
  'ResizeObserver is not defined',
  "Can't find variable: ResizeObserver",
  'Could not load image blob:'
];

// Our code is all served from /_next/; GTM tags, consent banners and extensions are not ours to fix.
const ALLOW_URLS = [/\/_next\//];

const hasSourceFrame = ({ stacktrace }) => (stacktrace?.frames || [])
  .some(({ filename }) => filename && filename !== '<anonymous>' && filename !== '[native code]');

// allowUrls lets through errors with no source frame; those come from scripts injected inline
const dropStacklessErrors = (event) => (
  !event.exception?.values?.length || event.exception.values.some(hasSourceFrame) ? event : null
);

let sentryPromise = null;
let sentry = null;
let user = null;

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
            allowUrls: ALLOW_URLS,
            beforeSend: dropStacklessErrors,
            // Adjust this value in production, or use tracesSampler for greater control
            tracesSampleRate: 0.2
          });
          if (user) mod.setUser(user);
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

/** Browser only: on the server a module-level user would leak between requests. */
export function setUser(nextUser) {
  if (typeof window === 'undefined') return;
  user = nextUser;
  if (sentry) sentry.setUser(nextUser);
}

export function captureException(error, context) {
  return loadSentry().then((mod) => mod && mod.captureException(error, context));
}
