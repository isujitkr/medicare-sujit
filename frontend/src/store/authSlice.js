import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { errorMessage } from '../api/client';

const authThunk = (name, url) =>
  createAsyncThunk(name, async (form, { rejectWithValue }) => {
    try {
      const { data } = await api.post(url, form);
      localStorage.setItem('token', data.token);
      return data.user;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  });

export const login = authThunk('auth/login', '/auth/login');
export const register = authThunk('auth/register', '/auth/register');
export const loadUser = createAsyncThunk('auth/me', async () => (await api.get('/auth/me')).data);

const authSlice = createSlice({
  name: 'auth',
  // loading is true while a saved token is being checked
  initialState: { user: null, loading: Boolean(localStorage.getItem('token')) },
  reducers: {
    logout(state) {
      localStorage.removeItem('token');
      state.user = null;
      state.loading = false;
    },
    setUser(state, action) {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    for (const thunk of [login, register, loadUser]) {
      builder.addCase(thunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      });
    }
    builder.addCase(loadUser.rejected, (state) => {
      state.loading = false;
    });
  },
});

export const { logout, setUser } = authSlice.actions;
export default authSlice.reducer;
