import { useCallback, useMemo } from 'react';
import { useIntl } from 'react-intl';

import { fetchReusableDocuments } from 'services/documents';
import useApi from 'hooks/use-api';
import useDocumentationFilters from 'hooks/operators-detail/use-documentation-filters';
import { useOperatorDetail } from 'hooks/operators-detail/use-operator';
import { sortBy, uniqBy } from 'utils/general';

const NO_DOC = {};
const NO_DOCUMENTS = [];

// The FMUs the operator has documents for, which the FMU filter offers
export function getHistoricFmus(documents) {
  return sortBy(uniqBy(documents.filter((d) => d.fmu).map((d) => d.fmu), 'id'), 'name');
}

export function filterByFmu(documents, fmu) {
  if (!fmu) return documents;
  return documents.filter((doc) => doc.fmu?.id === fmu.id);
}

// The operator's documents at the URL's date, narrowed to its fmuId
export default function useOperatorDocumentation() {
  const { documentation, timeline } = useOperatorDetail();
  const { data } = documentation;
  const { date, fmuId } = useDocumentationFilters();

  const fmus = useMemo(() => getHistoricFmus(data), [data]);
  const fmu = fmus.find((f) => f.id === fmuId) || null;
  const documents = useMemo(() => filterByFmu(data, fmu), [data, fmu]);

  return { documents, fmus, fmu, date, timeline: timeline.data };
}

// The operator's publication authorization document; {} unless loaded, which only happens for
// users who can manage the operator
export function usePublicationAuthorization() {
  return useOperatorDetail().publicationAuthorization || NO_DOC;
}

// After a document change. The options are fixed here: the callback is handed to onChange props.
export function useReloadOperatorDocumentation({ withPublicationAuthorization = false } = {}) {
  const { reloadDocumentation } = useOperatorDetail();
  return useCallback(
    () => reloadDocumentation({ withPublicationAuthorization }),
    [reloadDocumentation, withPublicationAuthorization]
  );
}

// Documents of these operators that an upload can reuse instead of a new file, grouped by
// operator and category (services/documents.js). The requests are cached for the session.
export function useReusableDocuments(operatorIds) {
  const { locale } = useIntl();
  const key = operatorIds?.length
    ? `reusable:${locale}:${[...operatorIds].map(Number).sort((a, b) => a - b).join(',')}`
    : null;
  const { data = NO_DOCUMENTS, loading } = useApi(key, () => fetchReusableDocuments(operatorIds, locale));

  return { data, loading };
}
