// What the browser saw of the translations script, for the error report when it never ran
export function describeTranslationsScript() {
  try {
    const script = document.querySelector('script[src*="translations.js"]');
    if (!script) return 'no script tag';

    const path = new URL(script.src).pathname;
    const [entry] = performance.getEntriesByName(script.src, 'resource');
    if (!entry) return `${path}: no network entry`;

    const cached = entry.transferSize === 0 && entry.encodedBodySize > 0 ? ', cached' : '';
    return `${path}: status ${entry.responseStatus ?? '?'}, body ${entry.encodedBodySize} B${cached}, ${Math.round(entry.duration)} ms`;
  } catch {
    return 'unknown';
  }
}
