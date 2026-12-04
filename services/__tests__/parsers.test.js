import { describe, it, expect } from 'vitest';

import { parseCurrentUser, parseUserProfile } from '../user';
import { parseNotification } from '../notifications';
import { parseCountry } from '../countries';
import { parseNewsletter } from '../content';

describe('parseCurrentUser', () => {
  it('reads the role and the operators the user manages', () => {
    expect(parseCurrentUser({
      id: '3',
      'country-id': 7,
      'observer-id': null,
      'operator-ids': [1, 2],
      'user-permission': { 'user-role': 'holding' }
    })).toEqual({ userId: '3', country: 7, observer: null, operatorIds: [1, 2], role: 'holding' });
  });

  it('defaults to a plain user with no operators', () => {
    expect(parseCurrentUser({ id: '3' })).toMatchObject({ operatorIds: [], role: 'user' });
  });
});

describe('parseUserProfile', () => {
  it('camelCases the editable fields', () => {
    expect(parseUserProfile({
      id: '3',
      email: 'a@example.org',
      'first-name': 'Ada',
      'last-name': 'Lovelace',
      locale: 'fr',
      'organization-account': false
    })).toEqual({
      id: '3', email: 'a@example.org', firstName: 'Ada', lastName: 'Lovelace', locale: 'fr', organizationAccount: false
    });
  });
});

describe('parseNotification', () => {
  it('camelCases the notification', () => {
    expect(parseNotification({
      id: '9',
      'operator-id': 1,
      'operator-name': 'AFRIWOOD',
      'operator-document-id': 20,
      'operator-document-name': 'Tax clearance',
      'fmu-name': 'Nkola',
      'expiration-date': '2027-01-01'
    })).toEqual({
      id: '9',
      operatorId: 1,
      operatorName: 'AFRIWOOD',
      operatorDocumentId: 20,
      operatorDocumentName: 'Tax clearance',
      fmuName: 'Nkola',
      expirationDate: '2027-01-01'
    });
  });
});

describe('parseCountry', () => {
  it('flags countries with gov documents', () => {
    expect(parseCountry({ id: '7', name: 'Congo', iso: 'COG', 'required-gov-documents': [{ id: '1' }] }))
      .toEqual({ id: '7', name: 'Congo', iso: 'COG', hasGovDocuments: true });
    expect(parseCountry({ id: '8', name: 'Gabon', iso: 'GAB' }).hasGovDocuments).toBe(false);
  });
});

describe('parseNewsletter', () => {
  it('camelCases the short description', () => {
    expect(parseNewsletter({ id: '1', title: 'May', 'short-description': 'News' }))
      .toMatchObject({ id: '1', title: 'May', shortDescription: 'News' });
  });
});
