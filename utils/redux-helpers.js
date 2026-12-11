/**
 * Redux Toolkit helper utilities to reduce boilerplate in API reducers
 */
import { createAsyncThunk } from '@reduxjs/toolkit';

/**
 * Creates standard API extra reducers for fetch operations
 * @param {Object} action - The async thunk action
 * @param {string} stateKey - Optional nested state key (e.g., 'filters' for state.filters.data)
 */
export function addApiCases(action, stateKey = null) {
  return (builder) => {
    const setState = (state, key, value) => {
      if (stateKey) {
        if (!state[stateKey]) {
          state[stateKey] = {};
        }
        state[stateKey][key] = value;
      } else {
        state[key] = value;
      }
    }
    const getState = (state, key) => {
      if (stateKey) return state[stateKey][key];
      return state[key]
    }

    builder
      .addCase(action.pending, (state, action) => {
        setState(state, 'loading', true);
        setState(state, 'error', false);
        setState(state, 'requestId', action.meta.requestId)
      })
      .addCase(action.fulfilled, (state, action) => {
        if (notLatestAction(getState(state, 'requestId'), action)) return;
        Object.assign(stateKey ? state[stateKey] : state, action.payload) // assign whole payload
        setState(state, 'loading', false);
        setState(state, 'error', false);
      })
      .addCase(action.rejected, (state, action) => {
        if (notLatestAction(getState(state, 'requestId'), action)) return;
        setState(state, 'error', true);
        setState(state, 'loading', false);
      });
  };
}

export function notLatestAction(stateRequestId, action) {
  if (stateRequestId !== action.meta.requestId) {
    if (process.env.ENV !== 'production') {
      console.warn('Not latest action: skipping', { type: action.type, meta: action.meta });
    }
    return true;
  }

  return false;
}

/**
 * Creates multiple API extra reducers at once
 * @param {Array} configs - Array of {action, stateKey} objects
 */
export function createMultipleApiExtraReducers(configs) {
  return (builder) => {
    configs.forEach(({ action, stateKey }) => {
      addApiCases(action, stateKey)(builder);
    });
  };
}

/**
 * Wraps a service call as a thunk: `fn(arg, state)` resolves with the payload.
 * @param {string} typePrefix - The action type prefix
 * @param {Function} fn - Returns a promise of the payload
 */
export function createServiceThunk(typePrefix, fn) {
  return createAsyncThunk(
    typePrefix,
    async (arg, { getState, rejectWithValue }) => {
      try {
        return await fn(arg, getState());
      } catch (err) {
        console.error(err);
        return rejectWithValue(err.message);
      }
    },
  );
}

/**
 * Creates initial state for nested API resources
 * @param {Array} keys - Array of state keys (e.g., ['howtos', 'tools', 'faqs'])
 * @param {*} initialData - Initial data value (default: [])
 * @param {*} dataKey - Data key (default: data)
 */
export function createNestedApiInitialState(keys, initialData = [], dataKey = 'data') {
  const state = {};
  keys.forEach(key => {
    state[key] = createApiInitialState(initialData, dataKey)
  });
  return state;
}

export function createApiInitialState(initialData = [], dataKey = 'data') {
  return {
    [dataKey]: initialData,
    loading: false,
    error: false
  }
}
