import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { setFilters } from 'modules/operators-ranking';

// The /operators sidebar filters: their values, their options, and a setter for one of them
export default function useRankingFilters() {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.operatorsRanking.filters.data);
  const options = useSelector((state) => state.operatorsRanking.filters.options);
  const setFilter = useCallback((key, value) => dispatch(setFilters({ [key]: value })), [dispatch]);

  return { filters, options, setFilter };
}
