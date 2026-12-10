import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getSearchFmus } from 'modules/search';

// Checks the store itself, so the effect doesn't depend on the list and re-run when it changes
const loadOnce = (dispatch, getState) => {
  const { fmus } = getState().search;
  if (!fmus.data.length && !fmus.loading) dispatch(getSearchFmus());
};

// { data, loading, error }. Only the search modal needs them, so they load on its first open.
export default function useSearchFmus(load = false) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (load) dispatch(loadOnce);
  }, [load, dispatch]);

  return useSelector((state) => state.search.fmus);
}
