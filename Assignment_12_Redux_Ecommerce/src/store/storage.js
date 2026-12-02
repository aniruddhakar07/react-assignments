export const STORAGE_KEY = 'fluxmart_rtk_state_v7';

function getSafeStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadPersistedState() {
  const storage = getSafeStorage();
  if (!storage) return undefined;

  try {
    const serialized = storage.getItem(STORAGE_KEY);
    if (!serialized) return undefined;
    const parsed = JSON.parse(serialized);
    if (!parsed || typeof parsed !== 'object') return undefined;

    const preloaded = {};

    if (parsed.cart && Array.isArray(parsed.cart.items)) {
      preloaded.cart = {
        items: parsed.cart.items,
        promoCode: parsed.cart.promoCode || null,
        promoFeedback: null,
        lastUpdatedAt: parsed.cart.lastUpdatedAt || null,
      };
    }

    if (parsed.auth && typeof parsed.auth === 'object') {
      preloaded.auth = {
        user: parsed.auth.user || null,
        isAuthenticated: Boolean(parsed.auth.isAuthenticated && parsed.auth.user),
        status: 'idle',
        error: null,
      };
    }

    if (parsed.orders && Array.isArray(parsed.orders.items)) {
      preloaded.orders = {
        items: parsed.orders.items,
        status: 'idle',
        error: null,
        lastOrderId: parsed.orders.lastOrderId || null,
      };
    }

    if (parsed.preferences && typeof parsed.preferences === 'object') {
      preloaded.preferences = {
        viewMode: parsed.preferences.viewMode === 'list' ? 'list' : 'grid',
        currency: ['INR', 'USD', 'EUR'].includes(parsed.preferences.currency)
          ? parsed.preferences.currency
          : 'INR',
        wishlistIds: Array.isArray(parsed.preferences.wishlistIds)
          ? parsed.preferences.wishlistIds
          : [],
      };
    }

    return Object.keys(preloaded).length > 0 ? preloaded : undefined;
  } catch {
    return undefined;
  }
}

export function savePersistedState(state) {
  const storage = getSafeStorage();
  if (!storage || !state) return;

  try {
    const payload = {
      cart: state.cart
        ? {
            items: state.cart.items,
            promoCode: state.cart.promoCode,
            lastUpdatedAt: state.cart.lastUpdatedAt,
          }
        : undefined,
      auth: state.auth
        ? {
            user: state.auth.user,
            isAuthenticated: state.auth.isAuthenticated,
          }
        : undefined,
      orders: state.orders
        ? {
            items: state.orders.items,
            lastOrderId: state.orders.lastOrderId,
          }
        : undefined,
      preferences: state.preferences
        ? {
            viewMode: state.preferences.viewMode,
            currency: state.preferences.currency,
            wishlistIds: state.preferences.wishlistIds,
          }
        : undefined,
    };

    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors safely
  }
}

export function clearPersistedState() {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}
