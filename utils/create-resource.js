import { useEffect, useSyncExternalStore } from 'react';
import { useIntl } from 'react-intl';

/**
 * A list several components show at once (menus, search, notifications). Fetched once, in the
 * browser, by the first component that asks for it, and shared: reload() and set() update every
 * reader. The server renders it empty, so hydration matches.
 */
export default function createResource(fetcher, initialData = []) {
  const empty = { data: initialData, loading: false, error: false };
  let state = empty;
  let requested = false;
  const listeners = new Set();

  const update = (changes) => {
    state = { ...state, ...changes };
    listeners.forEach((listener) => listener());
  };

  const load = (locale) => {
    requested = true;
    update({ loading: true, error: false });
    return fetcher(locale).then(
      (data) => update({ data, loading: false }),
      (error) => {
        console.error(error);
        update({ loading: false, error: true });
      }
    );
  };

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  // { data, loading, error }; with `enabled` false it reads without fetching
  function useResource(enabled = true) {
    const { locale } = useIntl();
    useEffect(() => {
      if (enabled && !requested) load(locale);
    }, [enabled, locale]);

    return useSyncExternalStore(subscribe, () => state, () => empty);
  }

  return { use: useResource, reload: load, set: (data) => update({ data }) };
}
