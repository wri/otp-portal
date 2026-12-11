import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createNestedApiInitialState } from 'utils/redux-helpers';
import { fetchFaqs, fetchHowtos, fetchTools, fetchTutorials } from 'services/content';
import { registerReducer } from 'modules/registry';

const helpThunk = (typePrefix, fetch) => createServiceThunk(
  typePrefix,
  (_arg, { language }) => fetch(language).then((data) => ({ data }))
);

export const getHowtos = helpThunk('help/getHowtos', fetchHowtos);
export const getTools = helpThunk('help/getTools', fetchTools);
export const getFAQs = helpThunk('help/getFAQs', fetchFaqs);
export const getTutorials = helpThunk('help/getTutorials', fetchTutorials);

const initialState = createNestedApiInitialState(['howtos', 'tools', 'faqs', 'tutorials']);

const helpSlice = createSlice({
  name: 'help',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getHowtos, 'howtos')(builder);
    addApiCases(getTools, 'tools')(builder);
    addApiCases(getFAQs, 'faqs')(builder);
    addApiCases(getTutorials, 'tutorials')(builder);
  },
});

registerReducer('help', helpSlice.reducer);

export default helpSlice.reducer;
