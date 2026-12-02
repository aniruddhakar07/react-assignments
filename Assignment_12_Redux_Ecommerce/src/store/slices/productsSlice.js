import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';

const API_BASE_URL = 'https://fakestoreapi.com';

export const STUDIO_PRODUCT_IMAGES = Object.fromEntries(
  Array.from({ length: 20 }, (_, i) => [i + 1, `/products/product-${i + 1}.jpg`])
);

export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
});

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeProduct(raw) {
  const numericId = Number(raw.id);
  const studioImage = STUDIO_PRODUCT_IMAGES[numericId] || null;
  return {
    id: numericId,
    title: raw.title,
    price: Number(raw.price) || 0,
    description: raw.description || '',
    category: raw.category,
    image: studioImage || raw.image || '',
  };
}

function computeCatalogCeiling(products) {
  if (!Array.isArray(products) || products.length === 0) return 1000;
  const highest = Math.max(...products.map((item) => Number(item.price) || 0));
  return Math.max(100, Math.ceil(highest / 50) * 50);
}

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (options = {}, { getState, rejectWithValue }) => {
    const state = getState();
    const shouldFail = Boolean(options?.forceError ?? state?.products?.simulateApiError);

    if (shouldFail) {
      await delay(options?.skipDelay ? 0 : 220);
      return rejectWithValue(
        'Simulated Fake Store API outage (HTTP 503). Disable "Simulate API Error" and click Retry to restore live catalog data.'
      );
    }

    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (!response.ok) {
        return rejectWithValue(
          `Fake Store API responded with HTTP ${response.status} (${response.statusText || 'Error'}).`
        );
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        return rejectWithValue('Unexpected API payload format while loading products.');
      }
      return data.map(normalizeProduct);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Network error while connecting to Fake Store API.'
      );
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId, { getState, rejectWithValue }) => {
    const state = getState();
    if (state?.products?.simulateApiError) {
      await delay(200);
      return rejectWithValue(
        'Simulated API outage prevented fetching product details. Turn off "Simulate API Error" and retry.'
      );
    }

    try {
      const response = await fetch(`${API_BASE_URL}/products/${productId}`);
      if (!response.ok) {
        return rejectWithValue(
          `Could not load product #${productId} (HTTP ${response.status}).`
        );
      }
      const text = await response.text();
      const data = text ? JSON.parse(text) : null;
      if (!data || !data.id) {
        return rejectWithValue(`Product #${productId} was not found in the catalog.`);
      }
      return normalizeProduct(data);
    } catch (error) {
      return rejectWithValue(
        error?.message || `Network error while loading product #${productId}.`
      );
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { getState, rejectWithValue }) => {
    const state = getState();
    if (state?.products?.simulateApiError) {
      return rejectWithValue('Simulated category fetch failure.');
    }

    try {
      const response = await fetch(`${API_BASE_URL}/products/categories`);
      if (!response.ok) {
        return rejectWithValue(`Failed to load categories (HTTP ${response.status}).`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error?.message || 'Failed to fetch categories.');
    }
  }
);

const initialState = productsAdapter.getInitialState({
  status: 'idle',
  error: null,
  detailStatus: 'idle',
  detailError: null,
  categories: [],
  categoriesStatus: 'idle',
  searchQuery: '',
  selectedCategory: 'all',
  catalogMaxPrice: 1000,
  maxPrice: 1000,
  sortBy: 'featured',
  simulateApiError: false,
  lastFetchedAt: null,
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setSelectedCategory(state, action) {
      state.selectedCategory = action.payload;
    },
    setMaxPrice(state, action) {
      state.maxPrice = Number(action.payload);
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
    },
    toggleSimulateApiError(state) {
      state.simulateApiError = !state.simulateApiError;
    },
    setSimulateApiError(state, action) {
      state.simulateApiError = Boolean(action.payload);
    },
    resetFilters(state) {
      state.searchQuery = '';
      state.selectedCategory = 'all';
      state.maxPrice = state.catalogMaxPrice || 1000;
      state.sortBy = 'featured';
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchProducts lifecycle
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        const products = action.payload;
        state.status = 'succeeded';
        state.error = null;
        productsAdapter.setAll(state, products);
        state.lastFetchedAt = new Date().toISOString();

        const ceiling = computeCatalogCeiling(products);
        state.catalogMaxPrice = ceiling;
        state.maxPrice = ceiling;

        if (state.categories.length === 0) {
          state.categories = Array.from(
            new Set(products.map((item) => item.category).filter(Boolean))
          );
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.payload || action.error?.message || 'Unable to fetch products.';
      })
      // fetchProductById lifecycle
      .addCase(fetchProductById.pending, (state) => {
        state.detailStatus = 'loading';
        state.detailError = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.detailError = null;
        productsAdapter.upsertOne(state, action.payload);
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.detailError =
          action.payload || action.error?.message || 'Unable to load product details.';
      })
      // fetchCategories lifecycle
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesStatus = 'loading';
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesStatus = 'succeeded';
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.categoriesStatus = 'failed';
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  setMaxPrice,
  setSortBy,
  toggleSimulateApiError,
  setSimulateApiError,
  resetFilters,
} = productsSlice.actions;

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectIds: selectProductIds,
  selectEntities: selectProductEntities,
  selectTotal: selectTotalProducts,
} = productsAdapter.getSelectors((state) => state.products);

export default productsSlice.reducer;
