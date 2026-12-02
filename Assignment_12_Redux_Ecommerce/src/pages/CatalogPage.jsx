import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  Database,
  Filter,
  Heart,
  LayoutGrid,
  List,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  fetchCategories,
  fetchProducts,
  resetFilters,
  selectTotalProducts,
  setMaxPrice,
  setSearchQuery,
  setSelectedCategory,
  setSimulateApiError,
  setSortBy,
} from '../store/slices/productsSlice';
import { setViewMode } from '../store/slices/preferencesSlice';
import {
  selectCartQuantityMap,
  selectCatalogPriceBounds,
  selectFilteredSortedProducts,
  selectWishlistLookup,
} from '../store/selectors';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { CatalogSkeletonGrid } from '../components/ProductSkeleton';
import { formatCategoryLabel, formatPrice } from '../utils/pricing';
import { emitToast } from '../utils/toastBus';

export default function CatalogPage() {
  const dispatch = useDispatch();

  const status = useSelector((state) => state.products.status);
  const error = useSelector((state) => state.products.error);
  const categories = useSelector((state) => state.products.categories);
  const searchQuery = useSelector((state) => state.products.searchQuery);
  const selectedCategory = useSelector((state) => state.products.selectedCategory);
  const maxPrice = useSelector((state) => state.products.maxPrice);
  const sortBy = useSelector((state) => state.products.sortBy);
  const simulateApiError = useSelector((state) => state.products.simulateApiError);

  const totalNormalized = useSelector(selectTotalProducts);
  const filteredProducts = useSelector(selectFilteredSortedProducts);
  const priceBounds = useSelector(selectCatalogPriceBounds);
  const cartQtyMap = useSelector(selectCartQuantityMap);
  const wishlistLookup = useSelector(selectWishlistLookup);
  const viewMode = useSelector((state) => state.preferences.viewMode);
  const currency = useSelector((state) => state.preferences.currency);
  const wishlistCount = useSelector((state) => state.preferences.wishlistIds.length);

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const handleOpenQuickView = useCallback((product) => {
    setQuickViewProduct(product);
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
      dispatch(fetchCategories());
    }
  }, [dispatch, status]);

  const displayedProducts = useMemo(() => {
    if (!wishlistOnly) return filteredProducts;
    return filteredProducts.filter((p) => Boolean(wishlistLookup[p.id]));
  }, [filteredProducts, wishlistOnly, wishlistLookup]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'all' ||
    maxPrice < priceBounds.max ||
    sortBy !== 'featured' ||
    wishlistOnly;

  const handleToggleSimulateError = () => {
    const nextValue = !simulateApiError;
    dispatch(setSimulateApiError(nextValue));
    dispatch(fetchProducts({ forceError: nextValue }));
    emitToast({
      title: nextValue ? 'API Error Simulation Enabled' : 'API Error Simulation Disabled',
      description: nextValue
        ? 'Triggered createAsyncThunk rejected state for evaluation.'
        : 'Re-fetching live products from Fake Store API.',
      variant: nextValue ? 'error' : 'success',
    });
  };

  const handleRetryFetch = (disableSimulationFirst = false) => {
    if (disableSimulationFirst && simulateApiError) {
      dispatch(setSimulateApiError(false));
      dispatch(fetchProducts({ forceError: false }));
      dispatch(fetchCategories());
      return;
    }
    dispatch(fetchProducts());
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
  };

  const handleResetAll = () => {
    dispatch(resetFilters());
    setWishlistOnly(false);
  };

  return (
    <section className="page-container">
      {/* Hero & RTK Telemetry Strip */}
      <div className="catalog-hero">
        <div className="catalog-hero-copy">
          <div className="hero-kicker mono">
            <Sparkles size={13} />
            <span>Fake Store API · Normalized Entity Store</span>
          </div>
          <h1>Curated Modern Storefront</h1>
          <p>
            Powered by <strong>Redux Toolkit</strong> (<code>configureStore</code>,{' '}
            <code>createEntityAdapter</code>, <code>createAsyncThunk</code>, memoized{' '}
            <code>createSelector</code>, and custom middleware with live{' '}
            <code>localStorage</code> persistence).
          </p>
        </div>

        <div className="hero-controls-card">
          <div className="telemetry-pills">
            <span className="telemetry-pill mono">
              <Database size={13} />
              <span>Entities: {totalNormalized}</span>
            </span>
            <span className="telemetry-pill telemetry-pill-cyan mono">
              <Filter size={13} />
              <span>Visible: {displayedProducts.length}</span>
            </span>
            <span className="telemetry-pill telemetry-pill-emerald mono">
              <span className="status-dot status-dot-emerald" />
              <span>Storage Sync</span>
            </span>
          </div>

          <div className="hero-action-row">
            <button
              type="button"
              onClick={handleToggleSimulateError}
              className={`btn-sim-error ${simulateApiError ? 'active' : ''}`}
              title="Toggle simulated API failure to verify thunk rejected state & Retry UI"
            >
              <WifiOff size={14} />
              <span>{simulateApiError ? 'Error Sim: ON' : 'Simulate API Error'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleRetryFetch(false)}
              className="btn-secondary-sm"
              disabled={status === 'loading'}
            >
              <RefreshCw size={14} className={status === 'loading' ? 'spin' : ''} />
              <span>Refresh API</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="category-tabs-bar" role="tablist" aria-label="Product categories">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          className={`category-tab ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => dispatch(setSelectedCategory('all'))}
        >
          All Products
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedCategory(cat))}
          >
            {formatCategoryLabel(cat)}
          </button>
        ))}
      </div>

      {/* Search, Price, Sort & View Controls */}
      <div className="filter-panel">
        <div className="filter-top-row">
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search products by title, description, or category..."
              aria-label="Search products"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => dispatch(setSearchQuery(''))}
                aria-label="Clear search query"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="sort-and-view-group">
            <label className="sort-select-wrap">
              <SlidersHorizontal size={14} />
              <select
                value={sortBy}
                onChange={(e) => dispatch(setSortBy(e.target.value))}
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="title-asc">Title: A → Z</option>
              </select>
            </label>

            <button
              type="button"
              className={`btn-wishlist-filter ${wishlistOnly ? 'active' : ''}`}
              onClick={() => setWishlistOnly((prev) => !prev)}
              title="Show wishlisted products only"
            >
              <Heart size={14} fill={wishlistOnly ? 'currentColor' : 'none'} />
              <span>Saved ({wishlistCount})</span>
            </button>

            <div className="view-toggle" role="group" aria-label="Catalog layout">
              <button
                type="button"
                className={viewMode === 'grid' ? 'active' : ''}
                onClick={() => dispatch(setViewMode('grid'))}
                aria-label="Grid view"
                title="Grid view"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={viewMode === 'list' ? 'active' : ''}
                onClick={() => dispatch(setViewMode('list'))}
                aria-label="List view"
                title="List view"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="filter-bottom-row">
          <div className="price-range-control">
            <div className="price-range-head">
              <span>Max Price</span>
              <strong className="mono">{formatPrice(maxPrice, currency)}</strong>
            </div>
            <input
              type="range"
              min={20}
              max={Math.max(100, priceBounds.max)}
              step={10}
              value={Math.min(maxPrice, Math.max(100, priceBounds.max))}
              onChange={(e) => dispatch(setMaxPrice(Number(e.target.value)))}
              aria-label="Maximum price filter"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetAll}
              className="btn-reset-filters"
            >
              <RotateCcw size={13} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Async State Views */}
      {status === 'loading' ? (
        <CatalogSkeletonGrid count={8} />
      ) : status === 'failed' ? (
        <div className="state-card state-card-error" role="alert">
          <div className="state-icon-circle state-icon-danger">
            <AlertTriangle size={28} />
          </div>
          <h2>Failed to Load Products</h2>
          <p>{error || 'An unexpected error occurred while querying Fake Store API.'}</p>
          <div className="state-actions">
            {simulateApiError && (
              <button
                type="button"
                onClick={() => handleRetryFetch(true)}
                className="btn-primary"
              >
                <RefreshCw size={15} />
                <span>Disable Error Sim &amp; Retry</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleRetryFetch(false)}
              className={simulateApiError ? 'btn-secondary' : 'btn-primary'}
            >
              <RefreshCw size={15} />
              <span>Retry Request</span>
            </button>
          </div>
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="state-card">
          <div className="state-icon-circle">
            <Search size={26} />
          </div>
          <h2>No Matching Products Found</h2>
          <p>
            {wishlistOnly
              ? 'None of your saved wishlist items match the active catalog filters.'
              : 'Try broadening your search keyword, raising the max price slider, or selecting another category.'}
          </p>
          <div className="state-actions">
            <button type="button" onClick={handleResetAll} className="btn-primary">
              <RotateCcw size={15} />
              <span>Clear All Filters</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className={
            viewMode === 'list' ? 'products-list-layout' : 'products-grid'
          }
        >
          {displayedProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              quantityInCart={cartQtyMap[product.id] || 0}
              isWishlisted={Boolean(wishlistLookup[product.id])}
              viewMode={viewMode}
              priority={index < 4}
              onQuickView={handleOpenQuickView}
            />
          ))}
        </div>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={handleCloseQuickView}
        />
      )}
    </section>
  );
}
