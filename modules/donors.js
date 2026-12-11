import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createApiInitialState } from 'utils/redux-helpers';
import { fetchDonors } from 'services/content';
import { registerReducer } from 'modules/registry';

export const getDonors = createServiceThunk(
  'donors/getDonors',
  (_arg, { language }) => fetchDonors(language).then((data) => ({ data }))
);

const donorsSlice = createSlice({
  name: 'donors',
  initialState: createApiInitialState([]),
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getDonors)(builder);
  },
});

registerReducer('donors', donorsSlice.reducer);

export default donorsSlice.reducer;
