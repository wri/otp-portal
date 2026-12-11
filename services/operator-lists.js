import { fetchApi } from 'services/fetch-api';

// The operator and FMU lists of the menus and search, which every page can show. Apart from
// services/operators.js, whose document and observation parsers these don't need.

export function fetchOperatorList(locale) {
  return fetchApi('operators', {
    locale,
    params: {
      include: 'country',
      'page[size]': 3000,
      'filter[country]': process.env.OTP_COUNTRIES_IDS,
      'filter[fa]': true,
      'fields[operators]': 'name,slug,country',
      'fields[countries]': 'name',
    }
  });
}

// The API has no free-text filter for FMUs, so the search indexes them client-side like producers
export function fetchSearchFmus(locale) {
  return fetchApi('fmus', {
    locale,
    params: {
      include: 'operator,country',
      'filter[country]': process.env.OTP_COUNTRIES_IDS,
      'fields[fmus]': 'name,operator,country',
      'fields[operators]': 'name,slug',
      'fields[countries]': 'name'
    }
  });
}
