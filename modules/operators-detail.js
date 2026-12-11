import { createSlice } from '@reduxjs/toolkit';

import {
  fetchOperatorBySlug,
  fetchOperator,
  fetchOperatorDocumentation,
  fetchOperatorObservations,
  fetchOperatorPublicationAuthorization,
  fetchOperatorTimeline
} from 'services/operators';
import { addApiCases, createApiInitialState, createServiceThunk, createNestedApiInitialState } from 'utils/redux-helpers';
import { registerReducer } from 'modules/registry';

// The slice keeps its own copy, so these always refetch (reloadOperatorDocumentation relies on it)
const NO_CACHE = { cache: false };

export const getOperatorBySlug = createServiceThunk(
  'operatorsDetail/getOperatorBySlug',
  ({ slug, loadFmus = false }, { language }) => fetchOperatorBySlug(slug, { locale: language, loadFmus, ...NO_CACHE })
    .then((data) => ({ data }))
);

export const getOperator = createServiceThunk(
  'operatorsDetail/getOperator',
  (id, { language }) => fetchOperator(id, { locale: language }).then((data) => ({ data }))
);

// Keeps the operator and date the documents are for, so callers can tell when to refetch
export const getOperatorDocumentation = createServiceThunk(
  'operatorsDetail/getOperatorDocumentation',
  ({ operatorId, date }, { language }) => fetchOperatorDocumentation(
    operatorId,
    date,
    { locale: language, ...NO_CACHE }
  ).then((data) => ({ data, operatorId, date }))
);

export const getOperatorObservations = createServiceThunk(
  'operatorsDetail/getOperatorObservations',
  (operatorId, { language }) => fetchOperatorObservations(operatorId, { locale: language, ...NO_CACHE })
    .then((data) => ({ data, operatorId }))
);

export const getOperatorPublicationAuthorization = createServiceThunk(
  'operatorsDetail/getOperatorPublicationAuthorization',
  (id, { language }) => fetchOperatorPublicationAuthorization(id, { locale: language, ...NO_CACHE })
    .then((data) => ({ data }))
);

export const getOperatorTimeline = createServiceThunk(
  'operatorsDetail/getOperatorTimeline',
  (id, { language }) => fetchOperatorTimeline(id, { locale: language, ...NO_CACHE }).then((data) => ({ data }))
);

const operatorsDetailSlice = createSlice({
  name: 'operatorsDetail',
  initialState: {
    ...createApiInitialState({}),
    ...createNestedApiInitialState(['observations', 'documentation', 'timeline']),
    publicationAuthorization: null
  },
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getOperator)(builder);
    addApiCases(getOperatorBySlug)(builder);
    addApiCases(getOperatorTimeline, 'timeline')(builder);
    addApiCases(getOperatorDocumentation, 'documentation')(builder)
    addApiCases(getOperatorObservations, 'observations')(builder)

    builder
      // getOperatorPublicationAuthorization
      .addCase(getOperatorPublicationAuthorization.fulfilled, (state, action) => {
        state.publicationAuthorization = action.payload.data;
      })
      .addCase(getOperatorPublicationAuthorization.rejected, (state) => {
        state.publicationAuthorization = null;
      })
  },
});

// After a document change: the operator's completeness, its documents and the timeline all move.
// The documents reload at the date they were shown for.
export const reloadOperatorDocumentation = (id, { withPublicationAuthorization = false } = {}) => (dispatch, getState) => {
  dispatch(getOperator(id));
  dispatch(getOperatorDocumentation({ operatorId: id, date: getState().operatorsDetail.documentation.date }));
  dispatch(getOperatorTimeline(id));
  if (withPublicationAuthorization) dispatch(getOperatorPublicationAuthorization(id));
};

registerReducer('operatorsDetail', operatorsDetailSlice.reducer);

export default operatorsDetailSlice.reducer;
