import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import Fuse from 'fuse.js';

import { SEARCH_OPTIONS } from 'constants/general';
import { HELPERS_DOC } from 'utils/documentation';
import searchFMUs from 'utils/search-fmus';

// The ranking operators that pass the sidebar filters, as table rows
export function buildOperatorsTable(operators, filters) {
  const { country, certification, operator, fmu } = filters;
  let rows = operators;

  if (country.length) {
    rows = rows.filter((o) => country.includes(Number(o.country.id)));
  }

  if (certification.length) {
    rows = rows.filter((o) => o.fmus.some((f) => certification.some((c) => f.certifications.includes(c))));
  }

  if (operator.length) {
    rows = new Fuse(rows, SEARCH_OPTIONS).search(operator).map((r) => r.item);
  }

  if (fmu.length) {
    rows = searchFMUs(rows, fmu, 'fmus.name');
  }

  return rows.map((o) => ({
    id: o.id,
    name: o.name,
    slug: o.slug,
    ranking: o.ranking,
    score: o.score || 0,
    observations: o.observations,
    obsPerVisit: o.obsPerVisit,
    documentation: HELPERS_DOC.getPercentage(o),
    fmus: o.fmus,
    fmusLenght: o.fmus ? o.fmus.length : 0,
    country: o.country.name
  }));
}

export default function useOperatorsTable() {
  const operators = useSelector((state) => state.operatorsRanking.data);
  const loading = useSelector((state) => state.operatorsRanking.loading);
  const filters = useSelector((state) => state.operatorsRanking.filters.data);
  const rows = useMemo(() => buildOperatorsTable(operators, filters), [operators, filters]);

  return { rows, loading, filters };
}
