import { savePersistedState } from '../storage';

/**
 * Custom Redux Middleware: persistenceMiddleware
 * Automatically synchronizes cart, auth, orders, and preferences slices
 * to localStorage only when a persisted state reference actually changes.
 */
export const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const prevState = storeApi.getState();
  const prevCartItems = prevState.cart?.items;
  const prevPromoCode = prevState.cart?.promoCode;
  const prevAuthUser = prevState.auth?.user;
  const prevIsAuthenticated = prevState.auth?.isAuthenticated;
  const prevOrdersItems = prevState.orders?.items;
  const prevPreferences = prevState.preferences;

  const result = next(action);
  const nextState = storeApi.getState();

  const hasPersistedChange =
    prevCartItems !== nextState.cart?.items ||
    prevPromoCode !== nextState.cart?.promoCode ||
    prevAuthUser !== nextState.auth?.user ||
    prevIsAuthenticated !== nextState.auth?.isAuthenticated ||
    prevOrdersItems !== nextState.orders?.items ||
    prevPreferences !== nextState.preferences;

  if (hasPersistedChange) {
    savePersistedState(nextState);
  }

  return result;
};
