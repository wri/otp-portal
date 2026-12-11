import { useCallback } from 'react';

import { dismissNotification, fetchNotifications } from 'services/notifications';
import createResource from 'utils/create-resource';

const notifications = createResource(fetchNotifications);

// { data, loading, error }. `load` only on the instance that should fetch them; the others
// read the same list.
export default function useNotifications(load = false) {
  return notifications.use(load);
}

// Dismisses them on the API and empties the list
export function useDismissAllNotifications() {
  const { data } = notifications.use(false);
  return useCallback(() => {
    data.forEach((notification) => dismissNotification(notification.id));
    notifications.set([]);
  }, [data]);
}
