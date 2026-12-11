import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';

import { fetchCountryDetail } from 'services/country-detail';
import { sortBy } from 'utils/general';

const CountryContext = createContext(null);
export const CountryProvider = CountryContext.Provider;

// The country page's state, from its page props ({ data, error } each). A document change
// reloads the country, kept until the page shows another one.
export function useCountryState({ country, links, vpas }) {
  const { locale } = useIntl();
  const [reloaded, setReloaded] = useState(null);
  const [loading, setLoading] = useState(false);
  const data = reloaded && reloaded.id === country.data.id ? reloaded : country.data;
  const { id } = country.data;

  const reload = useCallback(() => {
    setLoading(true);
    return fetchCountryDetail(id, locale, { cache: 'reload' })
      .then(setReloaded, (error) => console.error(error))
      .finally(() => setLoading(false));
  }, [id, locale]);

  return useMemo(
    () => ({ data, loading, error: country.error, links: links.data, vpas: vpas.data, reload }),
    [data, loading, country.error, links.data, vpas.data, reload]
  );
}

// { data, loading, error } like the list hooks
export default function useCountry() {
  const { data, loading, error } = useContext(CountryContext);
  return useMemo(() => ({ data, loading, error }), [data, loading, error]);
}

// The overview tab: the country's text, and its VPAs and links in their set order
export function useCountryOverview() {
  const { data, vpas: vpaList, links: linkList } = useContext(CountryContext);
  const vpas = useMemo(() => sortBy(vpaList, 'position'), [vpaList]);
  const links = useMemo(() => sortBy(linkList, 'position'), [linkList]);

  return { overview: data.overview, vpas, links };
}

// After a change to one of the country's documents
export function useReloadCountry() {
  return useContext(CountryContext).reload;
}
