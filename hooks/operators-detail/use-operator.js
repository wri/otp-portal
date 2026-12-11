import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useIntl } from 'react-intl';

import {
  fetchOperatorBySlug,
  fetchOperatorDocumentation,
  fetchOperatorPublicationAuthorization,
  fetchOperatorTimeline
} from 'services/operators';
import useDocumentationFilters from 'hooks/operators-detail/use-documentation-filters';

const OperatorDetailContext = createContext(null);
export const OperatorDetailProvider = OperatorDetailContext.Provider;

// What the operator detail layout provides (see useOperatorDetailState); the hooks below read it
export const useOperatorDetail = () => useContext(OperatorDetailContext);

/**
 * The operator detail pages' state, from the layout's page props: { data, documentation,
 * timeline, observations, publicationAuthorization }. Reset whenever getInitialProps produced new
 * props; until then, loads what the tab asks for and reloads after the user changed something.
 */
export function useOperatorDetailState(initial) {
  const { locale } = useIntl();
  const router = useRouter();
  const { date } = useDocumentationFilters();
  const [shown, setShown] = useState(initial);
  const [detail, setDetail] = useState(initial);
  if (shown !== initial) {
    setShown(initial);
    setDetail(initial);
  }
  const [loading, setLoading] = useState(false);

  const operator = detail.data;
  const tab = router.pathname.split('/').pop();
  const loadedDate = detail.documentation.date;

  // the date filter changes ?date= shallowly, so getInitialProps doesn't load it
  useEffect(() => {
    if (tab !== 'documentation' || loadedDate === date) return undefined;

    let current = true;
    fetchOperatorDocumentation(operator.id, date, { locale }).then((data) => {
      if (current) setDetail((d) => ({ ...d, documentation: { data, date } }));
    }, console.error);
    return () => { current = false; };
  }, [tab, date, loadedDate, operator.id, locale]);

  // the FMU tab draws the FMUs, whose geometries the other tabs leave out
  useEffect(() => {
    if (tab !== 'fmus' || operator.loadedFMUS) return undefined;

    let current = true;
    fetchOperatorBySlug(operator.slug, { locale, loadFmus: true }).then((data) => {
      if (current) setDetail((d) => ({ ...d, data }));
    }, console.error);
    return () => { current = false; };
  }, [tab, operator.slug, operator.loadedFMUS, locale]);

  // after a change to the operator's own record, e.g. its contract signature
  const reloadOperator = useCallback(() => {
    setLoading(true);
    return fetchOperatorBySlug(operator.slug, { locale, loadFmus: !!operator.loadedFMUS, cache: 'reload' })
      .then((data) => setDetail((d) => ({ ...d, data })), console.error)
      .finally(() => setLoading(false));
  }, [operator.slug, operator.loadedFMUS, locale]);

  // after a document change: the operator's completeness, its documents at the date they were
  // shown for and the timeline all move
  const reloadDocumentation = useCallback(({ withPublicationAuthorization = false } = {}) => {
    const options = { locale, cache: 'reload' };
    setLoading(true);
    return Promise.all([
      fetchOperatorBySlug(operator.slug, { ...options, loadFmus: !!operator.loadedFMUS }),
      fetchOperatorDocumentation(operator.id, loadedDate, options),
      fetchOperatorTimeline(operator.id, options),
      withPublicationAuthorization && fetchOperatorPublicationAuthorization(operator.id, options).catch(() => null)
    ])
      .then(([data, documents, timeline, publicationAuthorization]) => setDetail((d) => ({
        ...d,
        data,
        documentation: { data: documents, date: loadedDate },
        timeline: { data: timeline },
        ...(withPublicationAuthorization && { publicationAuthorization })
      })), console.error)
      .finally(() => setLoading(false));
  }, [operator.slug, operator.id, operator.loadedFMUS, loadedDate, locale]);

  return useMemo(() => ({
    ...detail,
    loading,
    reloadOperator,
    reloadDocumentation
  }), [detail, loading, reloadOperator, reloadDocumentation]);
}

// { data, loading, error } like the list hooks. getInitialProps answers 404 without an operator,
// so there is no error to show here.
export default function useOperator() {
  const { data, loading } = useOperatorDetail();
  return useMemo(() => ({ data, loading, error: false }), [data, loading]);
}

export function useReloadOperator() {
  return useOperatorDetail().reloadOperator;
}
