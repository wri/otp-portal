import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createApiInitialState } from 'utils/redux-helpers';
import { registerReducer } from 'modules/registry';
import { fetchCountryDetail, fetchCountryLinks, fetchCountryVpas } from 'services/country-detail';

// no browser cache: getInitialProps refetches only for another country, and after a document
// change the page needs the new copy
export const getCountry = createServiceThunk(
  'countriesDetail/getCountry',
  (id, { language }) => fetchCountryDetail(id, language, { cache: false }).then((data) => ({ data }))
);

export const getCountryLinks = createServiceThunk(
  'countriesDetail/getCountryLinks',
  (id, { language }) => fetchCountryLinks(id, language).then((data) => ({ data }))
);

export const getCountryVPAs = createServiceThunk(
  'countriesDetail/getCountryVPAs',
  (id, { language }) => fetchCountryVpas(id, language).then((data) => ({ data }))
);

const countriesDetailSlice = createSlice({
  name: 'countriesDetail',
  initialState: {
    ...createApiInitialState({}),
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
