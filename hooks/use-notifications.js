import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { dismissAll, getNotifications } from 'modules/notifications';

// { data, loading, error }. `load` only on the instance that should fetch them; the others
// read the same list.
export default function useNotifications(load = false) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (load) dispatch(getNotifications());
  }, [load, dispatch]);

  return useSelector((state) => state.notifications);
}

// Dismisses them on the API and empties the list
export function useDismissAllNotifications() {
  const dispatch = useDispatch();
  return useCallback(() => dispatch(dismissAll()), [dispatch]);
}
