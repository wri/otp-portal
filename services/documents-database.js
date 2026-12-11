import { fetchApi } from 'services/fetch-api';
import { parseDatabaseDocument } from 'services/documents';
import { getApiFiltersParams, parseObjectSelectOptions } from 'utils/general';

// The documents database page's requests. Apart from services/documents.js, which the operator
// pages load for its parsers.

// One page of the documents database for the filters picked: { data, pageCount }
export function fetchDatabaseDocuments(filters, page, pageSize, locale) {
  return fetchApi('operator-documents', {
    locale,
    meta: true,
    params: {
      'page[number]': page + 1,
      'page[size]': pageSize,
      include: [
        'operator',
        'operator.country',
        'fmu',
        'operator-document-annexes',
        'required-operator-document',
        'required-operator-document.required-operator-document-group',
      ].join(','),
      'fields[fmus]': 'name,forest-type',
      'fields[operators]': 'name,slug,country,fa-id,is-active',
      'fields[countries]': 'name,iso',
      ...getApiFiltersParams(filters)
    }
  }).then(({ data, meta }) => ({
    data: data
      .filter((doc) => !doc['required-operator-document']['contract-signature'])
      .map(parseDatabaseDocument),
    pageCount: meta['page-count']
  }));
}

export function fetchDatabaseFilterOptions(locale) {
  return fetchApi('operator_document_filters_tree', { locale, deserialize: false, cache: true })
    .then(parseObjectSelectOptions);
}
