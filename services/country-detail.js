import { fetchApi, CONTENT_MAX_AGE } from 'services/fetch-api';
import { parseGovDocument } from 'services/documents';

// The country page's requests. Apart from services/countries.js, which every page loads for the
// menus, so the document parsers stay off pages without a country.

const COUNTRY_INCLUDE = [
  'governments',
  'required-gov-documents',
  'required-gov-documents.required-gov-document-group',
  'required-gov-documents.required-gov-document-group.parent',
  'required-gov-documents.gov-documents'
].join(',');

// The country page: its texts and its parsed gov documents
export function parseCountryDetail(country) {
  return {
    id: country.id,
    name: country.name,
    overview: country.overview,
    vpaOverview: country['vpa-overview'],
    documents: (country['required-gov-documents'] || []).map(parseGovDocument)
  };
}

// `cache: 'reload'` after a document change, so the next getInitialProps gets the new copy too
export function fetchCountryDetail(id, locale, { cache = CONTENT_MAX_AGE } = {}) {
  return fetchApi(`countries/${id}`, { locale, auth: true, cache, params: { include: COUNTRY_INCLUDE } })
    .then(parseCountryDetail);
}

export function fetchCountryLinks(id, locale) {
  return fetchApi('country-links', { locale, auth: true, cache: CONTENT_MAX_AGE, params: { country: id } });
}

export function fetchCountryVpas(id, locale) {
  return fetchApi('country-vpas', { locale, auth: true, cache: CONTENT_MAX_AGE, params: { country: id } });
}
