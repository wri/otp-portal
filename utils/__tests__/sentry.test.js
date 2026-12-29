import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const sdk = vi.hoisted(() => ({ init: vi.fn(), captureException: vi.fn() }));
vi.mock('utils/sentry-browser', () => sdk);

const frame = (filename) => ({ filename, lineno: 1, colno: 1 });
const errorEvent = (...frames) => ({
  exception: { values: [{ type: 'ReferenceError', value: 'x is not defined', stacktrace: { frames } }] }
});

async function loadModule() {
  vi.resetModules();
  return import('utils/sentry');
}

describe('utils/sentry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('window', {});
    vi.stubEnv('SENTRY_DSN', 'https://key@o0.ingest.sentry.io/0');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  describe('third-party errors', () => {
    let options;

    beforeEach(async () => {
      const { loadSentry } = await loadModule();
      await loadSentry();
      [[options]] = sdk.init.mock.calls;
    });

    // frame shapes taken from real events in this project, outermost first
    const OURS = 'https://opentimberportal.org/_next/static/chunks/pages/_app-1a2b.js';
    // what the Next.js SDK rewrites our frames to
    const REACT = 'app:///_next/static/chunks/framework-1a2b.js';
    const GTM = 'https://www.googletagmanager.com/gtm.js?id=GTM-PZG6N3Z';
    const OSANO = 'https://cmp.osano.com/AzyfddTRtqi1560Dk/852e437c/osano.js';
    const ONETRUST = 'https://cdn.cookielaw.org/scripttemplates/otSDKStub.js';
    const TRACKER = 'https://collent.detik.com/loganalysistracker/detikBigDataSdk3.min.js';

    it('keeps errors thrown by our code', () => {
      const event = errorEvent(frame(REACT), frame(OURS), frame('<anonymous>'));

      expect(options.beforeSend(event)).toBe(event);
    });

    it("keeps React's errors that went through Osano's DOM wrappers", () => {
      const event = errorEvent(frame(REACT), frame(REACT), frame(OSANO));

      expect(options.beforeSend(event)).toBe(event);
    });

    it('drops errors thrown by GTM tags, even when Osano inserted them', () => {
      expect(options.beforeSend(errorEvent(frame(GTM), frame(GTM), frame(OSANO), frame('<anonymous>')))).toBeNull();
    });

    it('drops GTM tag errors that went through our translation guard', () => {
      expect(options.beforeSend(errorEvent(frame(GTM), frame(GTM), frame(OURS), frame('<anonymous>')))).toBeNull();
    });

    it("drops third-party errors caught by the SDK's own wrappers in our bundle", () => {
      // OneTrust's XHR callback, and a tracker's request failing inside the SDK's fetch
      expect(options.beforeSend(errorEvent(frame(OURS), frame(ONETRUST), frame('<anonymous>')))).toBeNull();
      expect(options.beforeSend(errorEvent(frame(OSANO), frame(GTM), frame(TRACKER), frame(OURS)))).toBeNull();
    });

    it('drops errors without a source frame, as thrown by inline injected scripts', () => {
      expect(options.beforeSend(errorEvent())).toBeNull();
      expect(options.beforeSend(errorEvent(frame('<anonymous>')))).toBeNull();
      expect(options.beforeSend(errorEvent(frame(OSANO), frame('<anonymous>')))).toBeNull();
      expect(options.beforeSend({ exception: { values: [{ type: 'ReferenceError', value: 'jQuery is not defined' }] } }))
        .toBeNull();
    });

    it('keeps events that are not errors', () => {
      const message = { message: 'hello' };

      expect(options.beforeSend(message)).toBe(message);
    });
  });
});
