import { useCallback } from 'react';

import useRankingState, { FILTER_OPTIONS } from 'hooks/operators/use-ranking-state';

// The /operators sidebar filters: their values, their options, and a setter for one of them
export default function useRankingFilters() {
  const { state, dispatch } = useRankingState();
  const setFilter = useCallback((key, value) => dispatch({ type: 'filter', payload: { [key]: value } }), [dispatch]);

  return { filters: state.filters, options: FILTER_OPTIONS, setFilter };
}
