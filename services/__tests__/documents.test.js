import { describe, it, expect } from 'vitest';

import { parseDatabaseDocument, parseDocument, parseGovDocument } from '../documents';

const govDoc = (overrides = {}) => ({
  id: '100',
  type: 'gov-documents',
  status: 'doc_valid',
  reason: null,
  link: 'https://example.org/doc',
  units: null,
  value: null,
  'start-date': '2024-03-04T00:00:00Z',
  'expire-date': null,
  ...overrides
});

const requiredDoc = (overrides = {}) => ({
  id: '1',
  name: 'Forest law',
  explanation: 'The law in force',
  position: 1,
  'document-type': 'link',
  'gov-documents': [govDoc()],
  'required-gov-document-group': { name: 'Legal', position: 2, parent: null },
  ...overrides
});

describe('parseGovDocument', () => {
  it('flattens a required document and its first gov document', () => {
    const doc = parseGovDocument(requiredDoc());

    expect(doc).toEqual({
      id: '100',
      docId: '100',
      docType: 'link',
      requiredDocId: '1',
      url: 'https://example.org/doc',
      type: 'gov-documents',
      title: 'Forest law',
      explanation: 'The law in force',
      position: 1,
      category: 'Legal',
      categoryPosition: 2,
      subCategory: null,
      subCategoryPosition: null,
      status: 'doc_valid',
      reason: null,
      startDate: '2024/03/04',
      expireDate: null,
      link: 'https://example.org/doc',
      units: null,
      value: null
    });
  });

  it('takes the url from the attachment for file documents', () => {
    const file = requiredDoc({
      'document-type': 'file',
      'gov-documents': [govDoc({ attachment: { url: 'https://example.org/file.pdf' } })]
    });
    const missing = requiredDoc({ 'document-type': 'file' });

    expect(parseGovDocument(file).url)
      .toBe('https://example.org/file.pdf');
    expect(parseGovDocument(missing).url).toBeUndefined();
  });

  it('uses the parent group as the category and the group itself as the subcategory', () => {
    const nested = requiredDoc({
      'required-gov-document-group': { name: 'Permits', position: 3, parent: { name: 'Legal', position: 1 } }
    });

    expect(parseGovDocument(nested)).toMatchObject({
      category: 'Legal',
      categoryPosition: 1,
      subCategory: 'Permits',
      subCategoryPosition: 3
    });
  });

  it('formats the expiry date when there is one', () => {
    const expiring = requiredDoc({ 'gov-documents': [govDoc({ 'expire-date': '2027-12-31T00:00:00Z' })] });

    expect(parseGovDocument(expiring).expireDate).toBe('2027/12/31');
  });
});

const operatorDoc = (overrides = {}) => ({
  id: '200',
  type: 'operator-document-histories',
  'operator-document-id': '20',
  status: 'doc_valid',
  reason: null,
  public: false,
  'publicly-visible': true,
  'source-type': 'company',
  'source-info': null,
  'admin-comment': null,
  fmu: { id: '5', name: 'FMU 5' },
  attachment: { url: 'https://example.org/doc.pdf' },
  'start-date': '2024-03-04T00:00:00Z',
  'expire-date': '2027-12-31T00:00:00Z',
  'operator-document-annexes': [{ id: '9', name: 'Map', status: 'doc_valid', attachment: { url: 'https://example.org/map.pdf' }, 'invalidation-reason': null, 'start-date': '2024-03-04', 'expire-date': null }],
  'required-operator-document': {
    id: '2',
    name: 'Harvest permit',
    explanation: 'Yearly',
    position: 4,
    'required-operator-document-group': { name: 'Harvesting', position: 3 }
  },
  ...overrides
});

describe('parseDocument', () => {
  it('flattens an operator document and its required document', () => {
    expect(parseDocument(operatorDoc())).toEqual({
      id: '200',
      docId: '20',
      fmu: { id: '5', name: 'FMU 5' },
      requiredDocId: '2',
      url: 'https://example.org/doc.pdf',
      type: 'operator-document-histories',
      source: 'company',
      sourceInfo: null,
      title: 'Harvest permit',
      publiclyVisible: true,
      markedPublic: false,
      explanation: 'Yearly',
      position: 4,
      category: 'Harvesting',
      categoryPosition: 3,
      status: 'doc_valid',
      reason: null,
      adminComment: null,
      startDate: '2024/03/04',
      expireDate: '2027/12/31',
      annexes: [{
        id: '9',
        name: 'Map',
        status: 'doc_valid',
        attachment: { url: 'https://example.org/map.pdf' },
        invalidationReason: null,
        startDate: '2024-03-04',
        expireDate: null
      }]
    });
  });

  it('falls back to its own id and no annexes', () => {
    const doc = parseDocument(operatorDoc({ 'operator-document-id': null, 'operator-document-annexes': undefined }));

    expect(doc.docId).toBe('200');
    expect(doc.annexes).toEqual([]);
  });
});

describe('parseDatabaseDocument', () => {
  const row = (overrides = {}) => parseDatabaseDocument(operatorDoc({
    operator: { name: 'AFRIWOOD', slug: 'afriwood', 'fa-id': 'fa-9', 'is-active': true, country: { name: 'Congo' } },
    fmu: { id: '5', name: 'Nkola', 'forest-type': 'fmu' },
    ...overrides
  }));

  it('flattens a document into a table row', () => {
    expect(row()).toMatchObject({
      id: '200',
      country: 'Congo',
      operator: 'AFRIWOOD',
      operatorSlug: 'afriwood',
      forestType: 'fmu',
      startDate: '2024-03-04T00:00:00Z',
      expireDate: '2027-12-31T00:00:00Z',
      source: 'company',
      documentName: 'Harvest permit',
      legalCategory: 'Harvesting'
    });
    expect(row().annexes[0]).toMatchObject({ id: '9', name: 'Map' });
  });

  it('links the operator only when it is active with a forest atlas id', () => {
    const inactive = { name: 'X', slug: 'x', 'fa-id': 'fa-1', 'is-active': false };
    expect(row({ operator: inactive }).operatorSlug).toBeNull();
  });
});
