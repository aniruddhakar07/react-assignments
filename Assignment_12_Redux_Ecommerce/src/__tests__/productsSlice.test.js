import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAppStore } from '../store/store';
import {
  fetchProductById,
  fetchProducts,
  resetFilters,
  selectAllProducts,
  selectProductById,
  selectProductIds,
  setMaxPrice,
  setSearchQuery,
  setSelectedCategory,
  setSimulateApiError,
  setSortBy,
} from '../store/slices/productsSlice';
import { selectFilteredSortedProducts } from '../store/selectors';
import { setCurrency } from '../store/slices/preferencesSlice';

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 109.95,
    description: 'Durable everyday pack for laptops and travel.',
    category: "men's clothing",
    image: 'https://example.com/1.png',
  },
  {
    id: 2,
    title: 'Solid Gold Petite Micropave Ring',
    price: 168.0,
    description: 'Elegant gold jewelry band crafted for everyday wear.',
    category: 'jewelery',
    image: 'https://example.com/2.png',
  },
  {
    id: 3,
    title: 'WD 2TB Portable External Hard Drive',
    price: 64.0,
    description: 'USB 3.0 fast data transfers and high-capacity laptop storage.',
    category: 'electronics',
    image: 'https://example.com/3.png',
  },
  {
    id: 4,
    title: 'Samsung 49-Inch Curved Gaming Monitor',
    price: 999.99,
    description: 'Super ultrawide QLED 144Hz monitor for gaming and productivity.',
    category: 'electronics',
    image: 'https://example.com/4.png',
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('productsSlice (createEntityAdapter, createAsyncThunk, selectFilteredSortedProducts)', () => {
  it('handles fetchProducts pending -> fulfilled and normalizes entities via createEntityAdapter', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => MOCK_PRODUCTS,
    });

    const store = createAppStore();
    const pendingPromise = store.dispatch(fetchProducts());

    // Pending state immediately set
    expect(store.getState().products.status).toBe('loading');

    await pendingPromise;

    const state = store.getState();
    expect(state.products.status).toBe('succeeded');
    expect(state.products.error).toBeNull();
    expect(selectProductIds(state)).toEqual([1, 2, 3, 4]);
    expect(selectAllProducts(state)).toHaveLength(4);
    expect(selectProductById(state, 3)?.title).toBe(
      'WD 2TB Portable External Hard Drive'
    );
    expect(selectProductById(state, 3)?.image).toBe('/products/product-3.jpg');
    expect(state.products.categories).toContain('electronics');
  });

  it('handles fetchProducts rejected state on API error and simulateApiError toggle', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    });

    const store = createAppStore();
    await store.dispatch(fetchProducts());

    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toContain('500');

    // Also test simulateApiError flag
    store.dispatch(setSimulateApiError(true));
    await store.dispatch(fetchProducts({ skipDelay: true }));
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toContain('Simulated Fake Store API outage');
  });

  it('upserts a single product into entity adapter cache via fetchProductById', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      text: async () => JSON.stringify(MOCK_PRODUCTS[1]),
    });

    const store = createAppStore();
    await store.dispatch(fetchProductById(2));

    expect(store.getState().products.detailStatus).toBe('succeeded');
    expect(selectProductById(store.getState(), 2)?.price).toBe(168);
  });

  it('handles Fake Store API empty-body 200 OK response in fetchProductById cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      text: async () => '',
    });

    const store = createAppStore();
    await store.dispatch(fetchProductById(999));

    expect(store.getState().products.detailStatus).toBe('failed');
    expect(store.getState().products.detailError).toContain('Product #999 was not found');
    expect(selectProductById(store.getState(), 999)).toBeUndefined();
  });

  it('filters and sorts normalized products via memoized selectFilteredSortedProducts', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => MOCK_PRODUCTS,
    });

    const store = createAppStore();
    await store.dispatch(fetchProducts());

    // Filter by category
    store.dispatch(setSelectedCategory('electronics'));
    let results = selectFilteredSortedProducts(store.getState());
    expect(results.map((p) => p.id)).toEqual([3, 4]);

    // Price sort descending
    store.dispatch(setSortBy('price-desc'));
    results = selectFilteredSortedProducts(store.getState());
    expect(results.map((p) => p.id)).toEqual([4, 3]);

    // Price sort ascending
    store.dispatch(setSortBy('price-asc'));
    results = selectFilteredSortedProducts(store.getState());
    expect(results.map((p) => p.id)).toEqual([3, 4]);

    // Reset & search across title + description ("laptop" matches ID 1 & ID 3)
    store.dispatch(resetFilters());
    store.dispatch(setSearchQuery('laptop'));
    results = selectFilteredSortedProducts(store.getState());
    expect(results.map((p) => p.id)).toEqual([1, 3]);

    // Combine maxPrice & category filter
    store.dispatch(resetFilters());
    store.dispatch(setSelectedCategory('electronics'));
    store.dispatch(setMaxPrice(200));
    results = selectFilteredSortedProducts(store.getState());
    expect(results.map((p) => p.id)).toEqual([3]);
  });

  it('preserves memoized reference identity in selectFilteredSortedProducts across unrelated slice updates', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => MOCK_PRODUCTS,
    });

    const store = createAppStore();
    await store.dispatch(fetchProducts());

    const firstSnapshot = selectFilteredSortedProducts(store.getState());
    store.dispatch(setCurrency('USD'));
    const secondSnapshot = selectFilteredSortedProducts(store.getState());

    expect(secondSnapshot).toBe(firstSnapshot);
  });
});
