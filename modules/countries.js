import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createApiInitialState } from 'utils/redux-helpers';
import { fetchCountryList } from 'services/countries';

export const getCountries = createServiceThunk(
  'countries/getCountries',
  (_arg, { language }) => fetchCountryList(language).then((data) => ({ data }))
);

const countriesSlice = createSlice({
  name: 'countries',
  initialState: createApiInitialState([]),
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getCountries)(builder);
  },
});

export default countriesSlice.reducer;
