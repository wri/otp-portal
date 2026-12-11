import { createSlice } from '@reduxjs/toolkit';

// Utils
import { encode, decode } from 'utils/general';
import { setUrlParam } from 'utils/url';
import { addApiCases, createServiceThunk } from 'utils/redux-helpers';
import { registerReducer } from 'modules/registry';
import { fetchDatabaseDocuments, fetchDatabaseFilterOptions } from 'services/documents-database';

// { data, pageCount }
export const getDocumentsDatabase = createServiceThunk(
  'database/getDocumentsDatabase',
  (_arg, { database, language }) => fetchDatabaseDocuments(
    database.filters.data, database.page, database.pageSize, language
  )
);

export const getFilters = createServiceThunk(
  'database/getFilters',
  (_arg, { language }) => fetchDatabaseFilterOptions(language).then((options) => ({ options }))
);

const databaseSlice = createSlice({
  name: 'database',
  initialState: {
    data: [],
    page: 0,
    pageSize: 30,
    pageCount: -1, // react-table needs -1 by default
    loading: false,
    error: false,
    filters: {
      data: {},
      options: {},
      loading: false,
      error: false,
    },
    columns: ['country', 'document', 'forestType', 'documentName', 'status', 'operator', 'fmu'],
  },
  reducers: {
    // Other filters start again from the first, empty page, in the same update: the page's fetch
    // effect then runs once, instead of once for the filters and again for the page reset.
    // The URL sets the same filters again on every navigation; those change nothing.
    setFiltersDocuments: (state, action) => {
      if (JSON.stringify(action.payload) === JSON.stringify(state.filters.data)) return;
      state.filters.data = action.payload;
      state.data = [];
      state.page = 0;
      state.pageCount = -1;
    },
    setActiveColumnsDocuments: (state, action) => {
      state.columns = action.payload;
    },
    setPage: (state, action) => {
      state.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    addApiCases(getFilters, 'filters')(builder);
    addApiCases(getDocumentsDatabase)(builder);
  },
});

export const { setFiltersDocuments, setActiveColumnsDocuments, setPage } = databaseSlice.actions;

export function setActiveColumns(activeColumns) {
  return (dispatch) => {
    dispatch(setActiveColumnsDocuments(activeColumns));
  };
}

function setUrlFilters(filters) {
  const queryFiltersObj = {};

  Object.keys(filters).forEach((key) => {
    if (filters[key] && filters[key].length) queryFiltersObj[key] = filters[key];
  });

  setUrlParam('filters', Object.keys(queryFiltersObj).length ? encode(queryFiltersObj) : null);
}

export function setFilters(filter) {
  return (dispatch, getState) => {
    const newFilters = { ...getState().database.filters.data };
    Object.keys(filter).forEach((key) => {
      newFilters[key] = filter[key];
    });
    setUrlFilters(newFilters);
  };
}

export function getDocumentsDatabaseUrl(url) {
  return (dispatch) => {
    const filters = url.query.filters;
    let payload = {};
    if (filters) {
      payload = {
        ...decode(url.query.filters),
      };
    }
    dispatch(setFiltersDocuments(payload));
  };
}

registerReducer('database', databaseSlice.reducer);

export default databaseSlice.reducer;
