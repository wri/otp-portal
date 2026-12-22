import { useEffect } from "react";

import { setDownloadCookie } from 'services/user';

export function useDownloadSession(enabled) {
  useEffect(() => {
    function updateDownloadCookie() {
      // a failed refresh (offline, asleep, API down) is retried next minute; left unhandled it
      // reported once a minute for as long as the tab stayed open
      if (enabled) setDownloadCookie().catch(() => {});
    }
    updateDownloadCookie();
    const intervalId = setInterval(updateDownloadCookie, 1000 * 60);
    return () => clearInterval(intervalId);
  }, [enabled]);
}
