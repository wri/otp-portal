import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import useDocumentationFilters from 'hooks/operators-detail/use-documentation-filters';
import { sortBy, uniqBy } from 'utils/general';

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
