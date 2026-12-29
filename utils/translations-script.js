// In the browser this only means the visitor's connection dropped translations.js: utils/sentry.js ignores it
export const NO_TRANSLATIONS = 'No translations found';

const RELOADED = 'otp-translations-reloaded';

// translations.js runs before our scripts, so a missing global means its download failed and a
// reload usually gets it. Once per session, and only where that can be counted, so it can't loop.
export function reloadForTranslations() {
  if (window.OTP_PORTAL_TRANSLATIONS) return false;

  try {
    if (sessionStorage.getItem(RELOADED)) return false;
    sessionStorage.setItem(RELOADED, '1');
  } catch {
    return false;
  }

  window.location.reload();
  return true;
}
