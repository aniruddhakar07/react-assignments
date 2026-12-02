import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function computeInitials(name) {
  const parts = String(name || 'FM')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'FM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    await delay(450);

    const email = String(credentials?.email || '').trim().toLowerCase();
    const password = String(credentials?.password || '');
    const mode = credentials?.mode === 'register' ? 'register' : 'login';
    const customName = String(credentials?.name || '').trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return rejectWithValue('Please enter a valid email address.');
    }

    if (password.length < 6) {
      return rejectWithValue('Password must be at least 6 characters long.');
    }

    if (mode === 'register' && customName.length < 2) {
      return rejectWithValue('Please provide your full name (at least 2 characters).');
    }

    const inferredName =
      customName ||
      email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());

    return {
      id: `usr-${Date.now().toString(36)}`,
      name: inferredName,
      email,
      role: email.includes('admin') ? 'Admin' : 'Shopper',
      avatarInitials: computeInitials(inferredName),
      memberSince: new Date().toISOString().slice(0, 10),
    };
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  status: 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload || action.error?.message || 'Authentication failed.';
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
