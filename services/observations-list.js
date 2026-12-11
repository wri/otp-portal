import { fetchApi } from 'services/fetch-api';
import { parseObservations } from 'services/observations';
import { getApiFiltersParams, parseObjectSelectOptions } from 'utils/general';

// The /observations page's requests. Apart from services/observations.js, which the operator
// pages load for its parsers.

// The /observations list, up to 3000 rows for the filters picked
const OBSERVATION_LIST_INCLUDE = [
  'country',
  'subcategory',
  'subcategory.category',
  'operator',
  'severity',
  'fmu',
  'observation-report',
  'observers',
  'observation-documents',
  'relevant-operators'
].join(',');

export function fetchObservationList(filters, locale) {
  return fetchApi('observations', {
    locale,
    params: {
      'page[size]': 3000,
      include: OBSERVATION_LIST_INCLUDE,
      'fields[fmus]': 'name',
      'fields[operators]': 'name,slug,operator-type,fa-id,is-active',
      'fields[severities]': 'details,level',
      'fields[subcategories]': 'name,category',
      'fields[categories]': 'name',
      'fields[countries]': 'iso,name',
      'fields[observers]': 'name,observer-type,public-info,address,information-email,information-name,information-phone,data-email,data-name,data-phone',
      'fields[observation-reports]': 'attachment,title,publication-date,mission-type',
      'fields[observation-documents]': 'attachment,name',
      ...getApiFiltersParams(filters)
    }
  }).then(parseObservations);
}

// `hidden` isn't in the API's tree: the list can ask for hidden observations too
const FRONTEND_FILTERS = {
  hidden: [{ id: 'all', name: 'all' }]
};

export function fetchObservationFilterOptions(locale) {
  return fetchApi('observation_filters_tree', { locale, deserialize: false, cache: true })
    .then((data) => parseObjectSelectOptions({ ...data, ...FRONTEND_FILTERS }));
}
