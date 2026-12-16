import API from 'services/api';
import { fetchApi } from 'services/fetch-api';

// 2024-03-04T00:00:00Z -> 2024/03/04; throws on a missing date
const formatDocDate = (date) => new Date(date).toJSON().slice(0, 10).replace(/-/g, '/');

// A country's required gov document and its first gov document, as the country doc cards use it
export function parseGovDocument(requiredDoc) {
  const doc = requiredDoc['gov-documents'][0];
  const docType = requiredDoc['document-type'];
  const group = requiredDoc['required-gov-document-group'];
  const parentGroup = group.parent;
  let url;
  if (docType === 'link' || docType === 'stats') url = doc.link;
  if (docType === 'file') url = doc.attachment?.url;

  return {
    id: doc.id,
    docId: doc.id,
    docType: docType,
    requiredDocId: requiredDoc.id,
    url,
    type: doc.type,
    title: requiredDoc.name,
    explanation: requiredDoc.explanation,
    position: requiredDoc.position,
    category: parentGroup ? parentGroup.name : group.name,
    categoryPosition: parentGroup ? parentGroup.position : group.position,
    subCategory: parentGroup ? group.name : null,
    subCategoryPosition: parentGroup ? group.position : null,
    status: doc.status,
    reason: doc.reason,
    startDate: formatDocDate(doc['start-date']),
    expireDate: doc['expire-date'] ? formatDocDate(doc['expire-date']) : null,
    link: doc.link,
    units: doc.units,
    value: doc.value
  };
}

// An operator document annex; the dates stay as the API sends them
function parseAnnex(annex) {
  return {
    id: annex.id,
    name: annex.name,
    status: annex.status,
    attachment: annex.attachment,
    invalidationReason: annex['invalidation-reason'],
    startDate: annex['start-date'],
    expireDate: annex['expire-date'],
  };
}

// An operator document (or history entry) as the document cards and tables use it
export function parseDocument(doc) {
  if (!doc) return null;
  const required = doc['required-operator-document'];
  const group = required['required-operator-document-group'];

  return {
    id: doc.id,
    docId: doc['operator-document-id'] || doc.id,
    fmu: doc.fmu,
    requiredDocId: required.id,
    url: doc.attachment?.url,
    type: doc.type,
    source: doc['source-type'],
    sourceInfo: doc['source-info'],
    title: required.name,
    publiclyVisible: doc['publicly-visible'],
    // the document's own public flag: public even without a publication authorization
    markedPublic: doc.public,
    explanation: required.explanation,
    position: required.position,
    category: group.name,
    categoryPosition: group.position,
    status: doc.status,
    reason: doc.reason,
    adminComment: doc['admin-comment'],
    startDate: formatDocDate(doc['start-date']),
    expireDate: formatDocDate(doc['expire-date']),
    annexes: (doc['operator-document-annexes'] || []).map(parseAnnex),
  };
}

// A row of the documents database table; the keys are the table's column ids
export function parseDatabaseDocument(doc) {
  const required = doc['required-operator-document'];
  const { operator, fmu } = doc;

  return {
    id: doc.id,
    status: doc.status,
    country: operator.country && operator.country.name,
    operator: operator.name,
    operatorSlug: (operator['fa-id']?.length && operator['is-active']) ? operator.slug : null,
    forestType: fmu && fmu['forest-type'],
    fmu: fmu || '',
    startDate: doc['start-date'],
    expireDate: doc['expire-date'],
    source: doc['source-type'],
    sourceInfo: doc['source-info'],
    document: doc.attachment,
    reason: doc.reason || '',
    annexes: (doc['operator-document-annexes'] || []).map(parseAnnex),
    documentName: required?.name || '',
    legalCategory: required?.['required-operator-document-group']?.name || '',
  };
}

const INCLUDE = [
  'operator',
  'required-operator-document',
  'required-operator-document.required-operator-document-group',
  'operator-document-annexes',
  'fmu',
].join(',');


// Documents with a file, from every operator the user manages, for reusing one as another's.
// Flat, one entry per document with its operatorId and operatorName.
export async function fetchReusableDocuments(operatorIds, locale) {
  const responses = await Promise.all(
    operatorIds.map((operatorId) => fetchApi('operator-documents', {
      locale,
      // no session on purpose: only published documents can be reused
      cache: true,
      params: {
        include: INCLUDE,
        'page[size]': 1000,
        'fields[fmus]': 'name',
        'fields[operators]': 'name',
        'filter[operator-id]': operatorId,
      }
    }).then((data) => ({ operatorId, data })))
  );

  const data = [];
  responses.forEach(({ operatorId, data: docs }) => {
    (docs || []).forEach((doc) => {
      try {
        if (!doc.attachment?.url) return;
        const parsed = parseDocument(doc);
        if (!parsed) return;
        const operator = doc.operator || null;
        data.push({
          ...parsed,
          operatorId: operator?.id || operatorId,
          operatorName: operator?.name || null,
        });
      } catch (e) {
        // skip malformed doc
      }
    });
  });

  return data;
}

// `url` is the document's own endpoint, e.g. gov-documents/:id
export function saveDocument({ url, body }) {
  return API.patch(url, { body });
}

export function deleteDocument(id, path = 'operator-documents') {
  return API.delete(`${path}/${id}`);
}

export function addAnnex({ body }) {
  return API.post('operator-document-annexes', { body });
}

export function editAnnex({ id, body }) {
  return API.patch(`operator-document-annexes/${id}`, { body });
}

export function deleteAnnex(id) {
  return API.delete(`operator-document-annexes/${id}`);
}
