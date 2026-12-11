import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authApi } from '../api/services';
import { clearSession, loadSession, saveSession, updateSession } from '../utils/tokenStorage';

const savedSession = loadSession();

const initialState = {
  user: savedSession?.user || null,
  accessToken: savedSession?.accessToken || null,
  refreshToken: savedSession?.refreshToken || null,
  status: 'idle', // idle | loading
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ username, password, remember }, { rejectWithValue }) => {
    try {
      const { data } = await authApi.login({ username, password });
      const { offlineMode, ...session } = data;
      saveSession(session, remember);
      return { ...session, offlineMode };
    } catch (error) {
      return rejectWithValue({
        message: error.response?.data?.message || (error.code === 'ERR_NETWORK' ? 'Could not connect to the server' : 'Login failed'),
        fieldErrors: error.response?.data?.errors || {},
      });
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    await authApi.logout();
  } catch (error) {
    // Clear the local session even if the server-side logout fails
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    tokensRefreshed(state, action) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.user = action.payload.user;
      updateSession(action.payload);
    },
    userUpdated(state, action) {
      state.user = action.payload;
      updateSession({ user: action.payload });
    },
    sessionExpired(state) {
      Object.assign(state, { user: null, accessToken: null, refreshToken: null, status: 'idle' });
      clearSession();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
      })
      .addCase(loginUser.rejected, (state) => {
        state.status = 'idle';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        Object.assign(state, { user: null, accessToken: null, refreshToken: null, status: 'idle' });
        clearSession();
      });
  },
});

export const { tokensRefreshed, userUpdated, sessionExpired } = authSlice.actions;
export default authSlice.reducer;
