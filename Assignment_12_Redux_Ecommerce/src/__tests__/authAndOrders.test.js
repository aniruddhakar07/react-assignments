import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppStore } from '../store/store';
import { loginUser, logout } from '../store/slices/authSlice';
import {
  addToCart,
  applyPromoCode,
  clearPromoFeedback,
  incrementQuantity,
  updateQuantity,
} from '../store/slices/cartSlice';
import { placeOrder } from '../store/slices/ordersSlice';
import {
  clearWishlist,
  resetPreferences,
  setCurrency,
  setViewMode,
  toggleWishlist,
} from '../store/slices/preferencesSlice';
import { setSearchQuery } from '../store/slices/productsSlice';
import { selectOrdersSummary } from '../store/selectors';
import {
  clearActionLogs,
  getActionLogStats,
  getActionLogs,
} from '../store/middleware/analyticsMiddleware';
import { STORAGE_KEY, loadPersistedState } from '../store/storage';

const SAMPLE_PRODUCT = {
  id: 10,
  title: 'Mechanical Keyboard Pro',
  price: 120,
  image: 'https://example.com/kb.png',
  category: 'electronics',
};

const VALID_SHIPPING = {
  fullName: 'Alex Rivera',
  email: 'alex.rivera@fluxmart.dev',
  phone: '+1 415-555-0192',
  address: '742 Evergreen Terrace',
  city: 'San Francisco',
  state: 'CA',
  postalCode: '94107',
  country: 'United States',
};

const VALID_PAYMENT = {
  method: 'card',
  cardName: 'Alex Rivera',
  cardNumber: '4242 4242 4242 4242',
};

beforeEach(() => {
  clearActionLogs();
});

describe('authSlice, ordersSlice & custom middleware (analytics + persistence)', () => {
  it('authenticates via loginUser async thunk, rejects invalid credentials, and logs out', async () => {
    const store = createAppStore();

    // Rejects invalid email
    await store.dispatch(
      loginUser({ email: 'not-an-email', password: 'password123' })
    );
    expect(store.getState().auth.status).toBe('failed');
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.error).toContain('valid email');

    // Rejects short password
    await store.dispatch(
      loginUser({
        email: 'shopper@example.com',
        password: '123',
      })
    );
    expect(store.getState().auth.status).toBe('failed');

    // Succeeds with valid credentials
    const loginPromise = store.dispatch(
      loginUser({
        mode: 'register',
        name: 'Alex Rivera',
        email: 'shopper@example.com',
        password: 'password123',
      })
    );
    expect(store.getState().auth.status).toBe('loading');
    await loginPromise;

    expect(store.getState().auth.status).toBe('succeeded');
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user?.name).toBe('Alex Rivera');
    expect(store.getState().auth.user?.role).toBe('Shopper');

    // Logout resets auth state
    store.dispatch(logout());
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();

    // Failed login after a valid session clears stale user
    await store.dispatch(
      loginUser({ email: 'shopper@example.com', password: 'password123' })
    );
    expect(store.getState().auth.user).not.toBeNull();
    await store.dispatch(loginUser({ email: 'invalid', password: 'password123' }));
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
  });

  it('completes placeOrder async checkout flow, creates order snapshot, and auto-clears cart', async () => {
    const store = createAppStore();

    await store.dispatch(
      loginUser({
        email: 'admin@example.com',
        password: 'password123',
      })
    );

    store.dispatch(addToCart({ product: SAMPLE_PRODUCT, quantity: 2 })); // $240
    store.dispatch(applyPromoCode('REDUX10')); // -$24 -> $216 taxable + $38.88 GST = $254.88

    const orderPromise = store.dispatch(
      placeOrder({ shipping: VALID_SHIPPING, payment: VALID_PAYMENT })
    );
    expect(store.getState().orders.status).toBe('loading');

    const resultAction = await orderPromise;
    expect(placeOrder.fulfilled.match(resultAction)).toBe(true);

    const createdOrder = resultAction.payload;
    expect(createdOrder.id).toMatch(/^ORD-/);
    expect(createdOrder.items).toHaveLength(1);
    expect(createdOrder.pricing.finalTotal).toBe(254.88);
    expect(createdOrder.payment.last4).toBe('4242');

    // Cart was cleared automatically via cartSlice extraReducers
    expect(store.getState().cart.items).toHaveLength(0);
    expect(store.getState().cart.promoCode).toBeNull();

    // Memoized selectOrdersSummary reflects placed order
    const summary = selectOrdersSummary(store.getState());
    expect(summary.totalOrders).toBe(1);
    expect(summary.totalSpent).toBe(254.88);
    expect(summary.totalItemsOrdered).toBe(2);
    expect(summary.recentOrders[0].id).toBe(createdOrder.id);
  });

  it('logs sync and async action lifecycles via custom analyticsMiddleware', async () => {
    const store = createAppStore();

    store.dispatch(addToCart({ product: SAMPLE_PRODUCT, quantity: 1 }));
    await store.dispatch(loginUser({ email: 'bad', password: '123' }));

    const logs = getActionLogs();
    const types = logs.map((entry) => entry.type);

    expect(types).toContain('cart/addToCart');
    expect(types).toContain('auth/loginUser/pending');
    expect(types).toContain('auth/loginUser/rejected');

    const rejectedEntry = logs.find(
      (entry) => entry.type === 'auth/loginUser/rejected'
    );
    expect(rejectedEntry?.status).toBe('rejected');
    expect(typeof rejectedEntry?.durationMs).toBe('number');
    expect(rejectedEntry?.error).toBeTruthy();
  });

  it('persists cart and preferences to localStorage via persistenceMiddleware and hydrates cleanly', () => {
    const memoryStore = new Map();
    globalThis.localStorage = {
      getItem: (key) => (memoryStore.has(key) ? memoryStore.get(key) : null),
      setItem: (key, val) => memoryStore.set(key, String(val)),
      removeItem: (key) => memoryStore.delete(key),
    };

    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_PRODUCT, quantity: 3 }));
    store.dispatch(setCurrency('EUR'));

    expect(memoryStore.has(STORAGE_KEY)).toBe(true);

    const hydrated = loadPersistedState();
    const reloadedStore = createAppStore(hydrated);

    expect(reloadedStore.getState().cart.items).toHaveLength(1);
    expect(reloadedStore.getState().cart.items[0].quantity).toBe(3);
    expect(reloadedStore.getState().preferences.currency).toBe('EUR');

    delete globalThis.localStorage;
  });

  it('skips redundant localStorage writes in persistenceMiddleware for no-op and unpersisted actions', () => {
    const memoryStore = new Map();
    const setItemSpy = vi.fn((key, val) => memoryStore.set(key, String(val)));
    globalThis.localStorage = {
      getItem: (key) => (memoryStore.has(key) ? memoryStore.get(key) : null),
      setItem: setItemSpy,
      removeItem: (key) => memoryStore.delete(key),
    };

    const store = createAppStore();

    // Unpersisted slice mutation should not trigger write
    store.dispatch(setSearchQuery('keyboard'));
    expect(setItemSpy).toHaveBeenCalledTimes(0);

    // No-op preference update (default is already INR) should not write
    store.dispatch(setCurrency('INR'));
    expect(setItemSpy).toHaveBeenCalledTimes(0);

    // Invalid promo code only changes promoFeedback (not persisted) -> no write
    store.dispatch(applyPromoCode('INVALID_CODE'));
    store.dispatch(clearPromoFeedback());
    expect(setItemSpy).toHaveBeenCalledTimes(0);

    // Real persisted change triggers exactly 1 write
    store.dispatch(addToCart({ product: SAMPLE_PRODUCT, quantity: 1 }));
    expect(setItemSpy).toHaveBeenCalledTimes(1);

    // Cap at 99 then no-op incrementQuantity should not write again
    store.dispatch(updateQuantity({ id: SAMPLE_PRODUCT.id, quantity: 99 }));
    expect(setItemSpy).toHaveBeenCalledTimes(2);
    store.dispatch(incrementQuantity(SAMPLE_PRODUCT.id));
    expect(setItemSpy).toHaveBeenCalledTimes(2);

    delete globalThis.localStorage;
  });

  it('handles preferencesSlice reducers (viewMode, currency, wishlist, resetPreferences)', () => {
    const store = createAppStore();

    expect(store.getState().preferences).toEqual({
      viewMode: 'grid',
      currency: 'INR',
      wishlistIds: [],
    });

    store.dispatch(setViewMode('list'));
    expect(store.getState().preferences.viewMode).toBe('list');
    store.dispatch(setViewMode('invalid'));
    expect(store.getState().preferences.viewMode).toBe('grid');

    store.dispatch(setCurrency('USD'));
    expect(store.getState().preferences.currency).toBe('USD');
    store.dispatch(setCurrency('GBP'));
    expect(store.getState().preferences.currency).toBe('USD');

    store.dispatch(toggleWishlist(5));
    store.dispatch(toggleWishlist(9));
    expect(store.getState().preferences.wishlistIds).toEqual([5, 9]);
    store.dispatch(toggleWishlist(5));
    expect(store.getState().preferences.wishlistIds).toEqual([9]);

    store.dispatch(clearWishlist());
    expect(store.getState().preferences.wishlistIds).toEqual([]);

    store.dispatch(setViewMode('list'));
    store.dispatch(toggleWishlist(3));
    store.dispatch(resetPreferences());
    expect(store.getState().preferences).toEqual({
      viewMode: 'grid',
      currency: 'INR',
      wishlistIds: [],
    });
  });

  it('preserves blank country in placeOrder and tracks total action count past 100 in analyticsMiddleware', async () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_PRODUCT, quantity: 1 }));

    const result = await store.dispatch(
      placeOrder({
        shipping: { ...VALID_SHIPPING, country: '' },
        payment: { method: 'cod' },
      })
    );
    expect(placeOrder.fulfilled.match(result)).toBe(true);
    expect(result.payload.shipping.country).toBe('');

    clearActionLogs();
    for (let i = 0; i < 105; i += 1) {
      store.dispatch(setSearchQuery(`q-${i}`));
    }
    expect(getActionLogs()).toHaveLength(100);
    expect(getActionLogStats().totalCount).toBe(105);
  });
});
