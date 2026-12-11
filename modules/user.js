import { createSlice } from '@reduxjs/toolkit';
import { addApiCases, createServiceThunk, createNestedApiInitialState } from 'utils/redux-helpers';
import { fetchUserOperator, fetchUserProfile } from 'services/user';

export const getUserOperator = createServiceThunk(
  'user/getUserOperator',
  (id, { language }) => fetchUserOperator(id, language).then((data) => ({ data }))
);

export const getUserProfile = createServiceThunk(
  'user/getUserProfile',
  (_arg, { user }) => fetchUserProfile(user.userId).then((data) => ({ data }))
);

const userSlice = createSlice({
  name: 'user',
  initialState: createNestedApiInitialState(['userProfile', 'userOperator'], {}),
  reducers: {
    setUser: (state, action) => {
      return { ...state, ...action.payload };
    },
    setUserAgent: (state, action) => {
      state.userAgent = action.payload;
    },
    removeUser: (state) => ({ userAgent: state.userAgent }),
  },
  extraReducers: (builder) => {
    addApiCases(getUserProfile, 'userProfile')(builder);
    addApiCases(getUserOperator, 'userOperator')(builder);
  },
});

export const { setUser, setUserAgent, removeUser } = userSlice.actions;

export default userSlice.reducer;
