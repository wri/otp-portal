import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getReusableDocuments } from 'modules/document-reuse';
import { reloadOperatorDocumentation } from 'modules/operators-detail';
import useDocumentationFilters from 'hooks/operators-detail/use-documentation-filters';
import useOperator from 'hooks/operators-detail/use-operator';
import { sortBy, uniqBy } from 'utils/general';

const NO_DOC = {};

// The FMUs the operator has documents for, which the FMU filter offers
export function getHistoricFmus(documents) {
  return sortBy(uniqBy(documents.filter((d) => d.fmu).map((d) => d.fmu), 'id'), 'name');
}

export function filterByFmu(documents, fmu) {
  if (!fmu) return documents;
  return documents.filter((doc) => doc.fmu?.id === fmu.id);
}

// The operator's documents at the URL's date, narrowed to its fmuId. loadedDate is the date
// the documents in the store were fetched for, so the page can tell when to refetch.
export default function useOperatorDocumentation() {
  const data = useSelector((state) => state.operatorsDetail.documentation.data);
  const loadedDate = useSelector((state) => state.operatorsDetail.documentation.date);
  const timeline = useSelector((state) => state.operatorsDetail.timeline.data);
  const { date, fmuId } = useDocumentationFilters();

  const fmus = useMemo(() => getHistoricFmus(data), [data]);
  const fmu = fmus.find((f) => f.id === fmuId) || null;
  const documents = useMemo(() => filterByFmu(data, fmu), [data, fmu]);

  return { documents, fmus, fmu, date, loadedDate, timeline };
}

// The operator's publication authorization document; {} unless loaded, which only happens for
// users who can manage the operator
export function usePublicationAuthorization() {
  // no fallback inside the selector: a new {} each time would re-render on every dispatch
  return useSelector((state) => state.operatorsDetail.publicationAuthorization) || NO_DOC;
}

// After a document change. The options are fixed here: the callback is handed to onChange props.
export function useReloadOperatorDocumentation({ withPublicationAuthorization = false } = {}) {
  const dispatch = useDispatch();
  const { id } = useOperator().data;
  return useCallback(
    () => dispatch(reloadOperatorDocumentation(id, { withPublicationAuthorization })),
    [dispatch, id, withPublicationAuthorization]
  );
}

// Documents of these operators that an upload can reuse instead of a new file, grouped by
// operator and category (services/documents.js); fetched once per set of operators
export function useReusableDocuments(operatorIds) {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.documentReuse.data);
  const loading = useSelector((state) => state.documentReuse.loading);

  useEffect(() => {
    if (operatorIds?.length) dispatch(getReusableDocuments(operatorIds));
  }, [dispatch, operatorIds]);

  return { data, loading };
}
