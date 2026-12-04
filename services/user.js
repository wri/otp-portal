import API from 'services/api';
import { fetchApi } from 'services/fetch-api';
import { omitBy, isEmpty } from 'utils/general';
import { logEvent } from 'utils/analytics';
import { parseOperator } from 'services/operator-parsers';

const OPERATOR_FMU_FIELDS = [
  'name',
  'certification-fsc',
  'certification-olb',
  'certification-pefc',
  'certification-pafc',
  'certification-pbn',
  'certification-fsc-cw',
  'certification-tlv',
  'certification-ls',
].join(',');

export function fetchUserOperator(id, locale) {
  return fetchApi(`operators/${id}`, {
    locale,
    auth: true,
    params: { include: 'country,fmus', 'fields[fmus]': OPERATOR_FMU_FIELDS }
  }).then(parseOperator);
}

// The session user: who is logged in, and what they can manage
export function parseCurrentUser(data) {
  return {
    userId: data.id,
    country: data['country-id'],
    observer: data['observer-id'],
    operatorIds: data['operator-ids'] || [],
    role: data['user-permission']?.['user-role'] || 'user'
  };
}

// Server side, with the request's cookie
export function fetchCurrentUser(cookie) {
  return API.get('users/current-user', {}, { cookie }).then(({ data }) => parseCurrentUser(data));
}

// The profile the user edits on their account page
export function parseUserProfile(user) {
  return {
    id: user.id,
    email: user.email,
    firstName: user['first-name'],
    lastName: user['last-name'],
    locale: user.locale,
    organizationAccount: user['organization-account']
  };
}

export function fetchUserProfile(userId) {
  return fetchApi(`users/${userId}`, { auth: true }).then(parseUserProfile);
}

export function login({ body }) {
  return API.post('login', {
    body,
    headers: { 'Content-Type': 'application/json' },
    deserialize: false,
    skipUnauthorizedHandler: true
  }).then(() => {
    localStorage.removeItem('notificationsShown');
    logEvent('login', { method: 'credentials' });
  });
}

export function logout() {
  return API.delete('logout', { deserialize: false }).then(() => {
    window.location.reload();
  });
}

export function resetPassword(attributes) {
  return API.post('users/password', { body: { password: attributes } });
}

export function forgotPassword(email) {
  return API.post('reset-password', { body: { password: { email } } });
}

export function saveUser({ body }) {
  return API.post('register', { body });
}

export function setDownloadCookie() {
  return API.post('sessions/download-session', { deserialize: false });
}

export function updateUserProfile(userId, { attributes }) {
  return API.patch(`users/${userId}`, {
    body: {
      data: {
        id: userId,
        type: 'users',
        attributes: omitBy(attributes, isEmpty)
      }
    }
  });
}
