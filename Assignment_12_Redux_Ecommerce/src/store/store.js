import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './slices/productsSlice';
import cartReducer from './slices/cartSlice';
import authReducer from './slices/authSlice';
import ordersReducer from './slices/ordersSlice';
import preferencesReducer from './slices/preferencesSlice';
import { analyticsMiddleware } from './middleware/analyticsMiddleware';
import { persistenceMiddleware } from './middleware/persistenceMiddleware';
import { loadPersistedState } from './storage';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer,
      preferences: preferencesReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: true,
      }).concat(analyticsMiddleware, persistenceMiddleware),
  });
}

export const store = createAppStore(loadPersistedState());

export default store;
