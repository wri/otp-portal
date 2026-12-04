import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createApiThunk, createApiInitialState } from 'utils/redux-helpers';
import { registerReducer } from 'modules/registry';
import { parseGovDocument } from 'services/documents';

// The country page: its texts and its parsed gov documents
function parseCountryDetail(country) {
  return {
    id: country.id,
    name: country.name,
    overview: country.overview,
    vpaOverview: country['vpa-overview'],
    documents: (country['required-gov-documents'] || []).map(parseGovDocument)
  };
}

export const getCountry = createApiThunk(
  'countriesDetail/getCountry',
  (id) => `countries/${id}`,
  {
    auth: true,
    params: {
      include: [
        'governments',
        'required-gov-documents',
        'required-gov-documents.required-gov-document-group',
        'required-gov-documents.required-gov-document-group.parent',
        'required-gov-documents.gov-documents'
      ].join(',')
    },
    transformResponse: (data) => ({ data: parseCountryDetail(data) })
  }
);

export const getCountryLinks = createApiThunk(
  'countriesDetail/getCountryLinks',
  'country-links',
  {
    auth: true,
    params: (id) => ({
      country: id
    })
  }
);

export const getCountryVPAs = createApiThunk(
  'countriesDetail/getCountryVPAs',
  'country-vpas',
  {
    auth: true,
    params: (id) => ({
      country: id
    })
  }
);

const countriesDetailSlice = createSlice({
  name: 'countriesDetail',
  initialState: {
    ...createApiInitialState({}),
    documentation: createApiInitialState({}),
    links: createApiInitialState([]),
    vpas: createApiInitialState([])
  },
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getCountry)(builder);
    addApiCases(getCountryLinks, 'links')(builder);
    addApiCases(getCountryVPAs, 'vpas')(builder);
  },
});

registerReducer('countriesDetail', countriesDetailSlice.reducer);

export default countriesDetailSlice.reducer;
