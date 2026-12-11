import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getOperator } from 'modules/operators-detail';

// { data, loading, error } like the list hooks; picked one by one, as the slice also holds the
// operator's documents and observations
export default function useOperator() {
  const data = useSelector((state) => state.operatorsDetail.data);
  const loading = useSelector((state) => state.operatorsDetail.loading);
  const error = useSelector((state) => state.operatorsDetail.error);
  return useMemo(() => ({ data, loading, error }), [data, loading, error]);
}

// After a change to the operator's own record, e.g. its contract signature
export function useReloadOperator() {
  const dispatch = useDispatch();
  const { id } = useOperator().data;
  return useCallback(() => dispatch(getOperator(id)), [dispatch, id]);
}
