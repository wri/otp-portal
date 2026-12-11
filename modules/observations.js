import { createSlice } from '@reduxjs/toolkit';

// Utils
import { encode, decode } from 'utils/general';
import { setUrlParam } from 'utils/url';
import { addApiCases, createServiceThunk } from 'utils/redux-helpers';
import { registerReducer } from 'modules/registry';
import { fetchObservationFilterOptions, fetchObservationList } from 'services/observations-list';

export const getObservations = createServiceThunk(
  'observations/getObservations',
  (_arg, { observations, language }) => fetchObservationList(observations.filters.data, language)
    .then((data) => ({ data }))
);

export const getFilters = createServiceThunk(
  'observations/getFilters',
  (_arg, { language }) => fetchObservationFilterOptions(language).then((options) => ({ options }))
);

const observationsSlice = createSlice({
  name: 'observations',
  initialState: {
    data: [],
    loading: false,
    error: false,
    map: {
      zoom: 5,
      latitude: -1.45,
      longitude: 15
    },
    cluster: {},
    filters: {
      data: {},
      options: {},
      loading: false,
      error: false
    },
    columns: ['date', 'country', 'operator', 'category', 'observation', 'level', 'fmu', 'report']
  },
  reducers: {
    setFiltersObservations: (state, action) => {
      state.filters.data = action.payload;
    },
    setActiveColumnsObservations: (state, action) => {
      state.columns = action.payload;
    },
    setObservationsMapLocation: (state, action) => {
      state.map = action.payload;
    },
    setObservationsMapCluster: (state, action) => {
      state.cluster = action.payload;
    },
  },
  extraReducers: (builder) => {
    addApiCases(getFilters, 'filters')(builder);
    addApiCases(getObservations)(builder);
  },
});

export const { setFiltersObservations, setActiveColumnsObservations, setObservationsMapLocation, setObservationsMapCluster } = observationsSlice.actions;

export function setActiveColumns(activeColumns) {
  return (dispatch) => {
    dispatch(setActiveColumnsObservations(activeColumns));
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
    const newFilters = { ...getState().observations.filters.data };
    Object.keys(filter).forEach((key) => {
      newFilters[key] = filter[key];
    });
    setUrlFilters(newFilters);
  };
}

export function getObservationsUrl(url) {
  return (dispatch) => {
    const filters = url.query.filters;
    let payload = {};
    if (filters) {
      payload = {
        ...decode(url.query.filters),
      };
    }
    dispatch(setFiltersObservations(payload));
  };
}

registerReducer('observations', observationsSlice.reducer);

export default observationsSlice.reducer;
