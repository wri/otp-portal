import API from 'services/api';
import { fetchApi } from 'services/fetch-api';

// A document expiry notification for one of the user's operators
export function parseNotification(notification) {
  return {
    id: notification.id,
    operatorId: notification['operator-id'],
    operatorName: notification['operator-name'],
    operatorDocumentId: notification['operator-document-id'],
    operatorDocumentName: notification['operator-document-name'],
    fmuName: notification['fmu-name'],
    expirationDate: notification['expiration-date'],
  };
}

export function dismissNotification(id) {
  return API.put(`notifications/${id}/dismiss`);
}

// The signed-in user's notifications
export function fetchNotifications(locale) {
  return fetchApi('notifications', { locale, auth: true }).then((data) => data.map(parseNotification));
}
