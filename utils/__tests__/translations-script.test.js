import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { reloadForTranslations } from 'utils/translations-script';

describe('reloadForTranslations', () => {
  let store;
  let reload;

  beforeEach(() => {
    store = {};
    reload = vi.fn();
    vi.stubGlobal('sessionStorage', {
      getItem: (key) => store[key] ?? null,
      setItem: (key, value) => { store[key] = value; }
    });
    vi.stubGlobal('window', { location: { reload } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does nothing when the translations loaded', () => {
    window.OTP_PORTAL_TRANSLATIONS = { name: 'Name' };

    expect(reloadForTranslations()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('reloads when they did not', () => {
    expect(reloadForTranslations()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('reloads only once a session, so a page that keeps failing cannot loop', () => {
    reloadForTranslations();

    expect(reloadForTranslations()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not reload when it cannot keep count', () => {
    vi.stubGlobal('sessionStorage', { getItem: () => { throw new Error('SecurityError'); } });

    expect(reloadForTranslations()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
