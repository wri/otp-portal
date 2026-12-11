import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createApiInitialState } from 'utils/redux-helpers';
import { fetchOperatorList } from 'services/operator-lists';

export const getOperators = createServiceThunk(
  'operators/getOperators',
  (_arg, { language }) => fetchOperatorList(language).then((data) => ({ data }))
);

const operatorsSlice = createSlice({
  name: 'operators',
  initialState: createApiInitialState([]),
  reducers: {},
  extraReducers: (builder) => {
    addApiCases(getOperators)(builder);
  },
});

export default operatorsSlice.reducer;
