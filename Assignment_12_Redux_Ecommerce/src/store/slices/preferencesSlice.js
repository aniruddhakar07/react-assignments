import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  viewMode: 'grid', // 'grid' | 'list'
  currency: 'INR', // 'INR' | 'USD' | 'EUR'
  wishlistIds: [],
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setViewMode(state, action) {
      state.viewMode = action.payload === 'list' ? 'list' : 'grid';
    },
    setCurrency(state, action) {
      if (['USD', 'EUR', 'INR'].includes(action.payload)) {
        state.currency = action.payload;
      }
    },
    toggleWishlist(state, action) {
      const productId = action.payload;
      if (state.wishlistIds.includes(productId)) {
        state.wishlistIds = state.wishlistIds.filter((id) => id !== productId);
      } else {
        state.wishlistIds.push(productId);
      }
    },
    clearWishlist(state) {
      state.wishlistIds = [];
    },
    resetPreferences() {
      return initialState;
    },
  },
});

export const {
  setViewMode,
  setCurrency,
  toggleWishlist,
  clearWishlist,
  resetPreferences,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
