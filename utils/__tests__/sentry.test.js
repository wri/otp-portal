import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const sdk = vi.hoisted(() => ({ init: vi.fn(), setUser: vi.fn(), captureException: vi.fn() }));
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

    it('allows only frames served from /_next/', () => {
      const [allowed] = options.allowUrls;

      expect(allowed.test('https://opentimberportal.org/_next/static/chunks/pages/_app-1a2b.js')).toBe(true);
      // what the Next.js SDK rewrites our frames to
      expect(allowed.test('app:///_next/static/chunks/framework-1a2b.js')).toBe(true);
      expect(allowed.test('https://www.googletagmanager.com/gtm.js?id=GTM-PZG6N3Z')).toBe(false);
      expect(allowed.test('https://cmp.osano.com/AzyfddTRtqi1560Dk/osano.js')).toBe(false);
    });

    it('drops errors without a source frame, as thrown by inline injected scripts', () => {
      expect(options.beforeSend(errorEvent())).toBeNull();
      expect(options.beforeSend(errorEvent(frame('<anonymous>')))).toBeNull();
      expect(options.beforeSend({ exception: { values: [{ type: 'ReferenceError', value: 'jQuery is not defined' }] } }))
        .toBeNull();
    });

    it('keeps errors with a source frame, and events that are not errors', () => {
      const own = errorEvent(frame('https://opentimberportal.org/_next/static/chunks/main.js'), frame('<anonymous>'));
      const message = { message: 'hello' };

      expect(options.beforeSend(own)).toBe(own);
      expect(options.beforeSend(message)).toBe(message);
    });
  });

  describe('setUser', () => {
    it('applies a user set before the SDK loaded once it has', async () => {
      const { loadSentry, setUser } = await loadModule();
      setUser({ id: '42' });
      expect(sdk.setUser).not.toHaveBeenCalled();

      await loadSentry();

      expect(sdk.setUser).toHaveBeenCalledWith({ id: '42' });
      expect(sdk.init.mock.invocationCallOrder[0]).toBeLessThan(sdk.setUser.mock.invocationCallOrder[0]);
    });

    it('passes changes straight through after the SDK loaded', async () => {
      const { loadSentry, setUser } = await loadModule();
      await loadSentry();

      setUser(null);

      expect(sdk.setUser).toHaveBeenCalledWith(null);
    });
  });
});
