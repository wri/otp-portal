import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createApiInitialState } from 'utils/redux-helpers';
import { fetchPartners } from 'services/content';
import { registerReducer } from 'modules/registry';

export const getPartners = createServiceThunk(
  'partners/getPartners',
  () => fetchPartners().then((data) => ({ data }))
);

const partnersSlice = createSlice({
  name: 'partners',
  initialState: createApiInitialState([]),
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getPartners)(builder);
  },
});

registerReducer('partners', partnersSlice.reducer);

export default partnersSlice.reducer;
