import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getCountry } from 'modules/countries-detail';
import { sortBy } from 'utils/general';

// { data, loading, error } like the list hooks; picked one by one, as the slice also holds the
// country's links and VPAs
export default function useCountry() {
  const data = useSelector((state) => state.countriesDetail.data);
  const loading = useSelector((state) => state.countriesDetail.loading);
  const error = useSelector((state) => state.countriesDetail.error);
  return useMemo(() => ({ data, loading, error }), [data, loading, error]);
}

// The overview tab: the country's text, and its VPAs and links in their set order
export function useCountryOverview() {
  const { overview } = useCountry().data;
  const vpaList = useSelector((state) => state.countriesDetail.vpas.data);
  const linkList = useSelector((state) => state.countriesDetail.links.data);
  const vpas = useMemo(() => sortBy(vpaList, 'position'), [vpaList]);
  const links = useMemo(() => sortBy(linkList, 'position'), [linkList]);

  return { overview, vpas, links };
}

// After a change to one of the country's documents
export function useReloadCountry() {
  const dispatch = useDispatch();
  const { id } = useCountry().data;
  return useCallback(() => dispatch(getCountry(id)), [dispatch, id]);
}
