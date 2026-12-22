import { describe, it, expect, afterEach, vi } from 'vitest';

import { describeTranslationsScript } from 'utils/translations-script';

const SRC = 'https://opentimberportal.org/es/translations.js?v=build1';

function stubPage({ script = true, entries = [] } = {}) {
  vi.stubGlobal('document', { querySelector: () => (script ? { src: SRC } : null) });
  vi.stubGlobal('performance', { getEntriesByName: (name) => (name === SRC ? entries : []) });
}

describe('describeTranslationsScript', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('says when the page has no translations script', () => {
    stubPage({ script: false });

    expect(describeTranslationsScript()).toBe('no script tag');
  });

  it('says when the request never completed', () => {
    stubPage();

    expect(describeTranslationsScript()).toBe('/es/translations.js: no network entry');
  });

  it('describes a request that came back', () => {
    stubPage({ entries: [{ responseStatus: 200, transferSize: 9000, encodedBodySize: 47369, duration: 120.4 }] });

    expect(describeTranslationsScript()).toBe('/es/translations.js: status 200, body 47369 B, 120 ms');
  });

  it('says when the script came from the browser cache', () => {
    stubPage({ entries: [{ responseStatus: 200, transferSize: 0, encodedBodySize: 47369, duration: 2 }] });

    expect(describeTranslationsScript()).toBe('/es/translations.js: status 200, body 47369 B, cached, 2 ms');
  });

  it('marks the status unknown where the browser does not report it', () => {
    stubPage({ entries: [{ transferSize: 0, encodedBodySize: 0, duration: 30000 }] });

    expect(describeTranslationsScript()).toBe('/es/translations.js: status ?, body 0 B, 30000 ms');
  });

  it('never throws from inside the error path', () => {
    vi.stubGlobal('document', { querySelector: () => { throw new Error('boom'); } });

    expect(describeTranslationsScript()).toBe('unknown');
  });
});
