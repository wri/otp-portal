import { createSlice } from '@reduxjs/toolkit';

// Utils
import { encode, decode, parseObjectSelectOptions, getApiFiltersParams } from 'utils/general';
import { setUrlParam } from 'utils/url';
import { addApiCases, createApiThunk } from 'utils/redux-helpers';
import { registerReducer } from 'modules/registry';
import { parseDatabaseDocument } from 'services/documents';

export const getDocumentsDatabase = createApiThunk(
  'database/getDocumentsDatabase',
  'operator-documents',
  {
    params: (_arg, { database }) => {
       const includes = [
        'operator',
        'operator.country',
        'fmu',
        'operator-document-annexes',
        'required-operator-document',
        'required-operator-document.required-operator-document-group',
      ];
      const filters = database.filters.data;
      const { page, pageSize } = database;

      return {
        'page[number]': page + 1,
        'page[size]': pageSize,
        include: includes.join(','),
        'fields[fmus]': 'name,forest-type',
        'fields[operators]': 'name,slug,country,fa-id,is-active',
        'fields[countries]': 'name,iso',
        ...getApiFiltersParams(filters)
      }
    },
    transformResponse: (data, response) => ({
      data: data
        .filter((doc) => !doc['required-operator-document']['contract-signature'])
        .map(parseDatabaseDocument),
      pageCount: response.meta['page-count']
    })
  }
)

export const getFilters = createApiThunk('database/getFilters', 'operator_document_filters_tree', {
  requestOptions: { deserialize: false },
  transformResponse: (data) => ({ options: parseObjectSelectOptions(data) })
});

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
