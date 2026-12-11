import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createApiInitialState } from 'utils/redux-helpers';
import { fetchAboutPage } from 'services/content';
import { registerReducer } from 'modules/registry';

export const getAbout = createServiceThunk(
  'about/getAbout',
  (_arg, { language }) => fetchAboutPage(language).then((data) => ({ data }))
);

const aboutSlice = createSlice({
  name: 'about',
  initialState: createApiInitialState(null),
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getAbout)(builder);
  },
});

registerReducer('about', aboutSlice.reducer);

export default aboutSlice.reducer;
