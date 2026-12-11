import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createNestedApiInitialState } from 'utils/redux-helpers';
import { fetchSearchFmus } from 'services/operator-lists';

// Fetched lazily on first search modal open
export const getSearchFmus = createServiceThunk(
  'search/getSearchFmus',
  (_arg, { language }) => fetchSearchFmus(language).then((data) => ({ data }))
);

const searchSlice = createSlice({
  name: 'search',
  initialState: createNestedApiInitialState(['fmus']),
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getSearchFmus, 'fmus')(builder);
  }
});

export default searchSlice.reducer;
