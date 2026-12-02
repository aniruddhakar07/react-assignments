import { createSelector } from '@reduxjs/toolkit';
import { selectAllProducts } from './slices/productsSlice';
import { computeCartPricing } from '../utils/pricing';

// Input selectors
const selectSearchQuery = (state) => state.products.searchQuery;
const selectSelectedCategory = (state) => state.products.selectedCategory;
const selectMaxPrice = (state) => state.products.maxPrice;
const selectSortBy = (state) => state.products.sortBy;
const selectCartItems = (state) => state.cart.items;
const selectPromoCode = (state) => state.cart.promoCode;
const selectOrderItems = (state) => state.orders.items;
const selectWishlistIds = (state) => state.preferences.wishlistIds;

/**
 * Memoized Selector: selectFilteredSortedProducts
 * Filters normalized entity-adapter products by category, keyword query
 * (title + description + category), maxPrice, and applies sorting.
 */
export const selectFilteredSortedProducts = createSelector(
  [
    selectAllProducts,
    selectSearchQuery,
    selectSelectedCategory,
    selectMaxPrice,
    selectSortBy,
  ],
  (products, searchQuery, selectedCategory, maxPrice, sortBy) => {
    const normalizedQuery = String(searchQuery || '').trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (
        selectedCategory &&
        selectedCategory !== 'all' &&
        product.category !== selectedCategory
      ) {
        return false;
      }

      if (typeof maxPrice === 'number' && product.price > maxPrice) {
        return false;
      }

      if (normalizedQuery) {
        const haystack = `${product.title || ''} ${product.description || ''} ${
          product.category || ''
        }`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'title-asc':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'featured':
      default:
        filtered.sort((a, b) => a.id - b.id);
        break;
    }

    return filtered;
  }
);

/**
 * Memoized Selector: selectCartSummary
 * Computes itemCount, uniqueItems, subtotal, discountRate, discountAmount,
 * taxAmount (18% GST), shippingCost (free >= $100 or FREESHIP), and finalTotal.
 */
export const selectCartSummary = createSelector(
  [selectCartItems, selectPromoCode],
  (items, promoCode) => computeCartPricing(items, promoCode)
);

/**
 * Memoized Selector: selectOrdersSummary
 * Computes totalOrders, totalSpent, totalItemsOrdered, and recentOrders sorted newest-first.
 */
export const selectOrdersSummary = createSelector([selectOrderItems], (orders) => {
  const recentOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const totalOrders = recentOrders.length;
  const totalSpent = Number(
    recentOrders
      .reduce((sum, order) => sum + (order.pricing?.finalTotal || 0), 0)
      .toFixed(2)
  );
  const totalItemsOrdered = recentOrders.reduce(
    (sum, order) => sum + (order.pricing?.itemCount || 0),
    0
  );

  return {
    totalOrders,
    totalSpent,
    totalItemsOrdered,
    recentOrders,
  };
});

/**
 * Memoized Selector: selectCatalogPriceBounds
 * Returns min and max prices across normalized products for dynamic filter UI.
 */
export const selectCatalogPriceBounds = createSelector([selectAllProducts], (products) => {
  if (!products.length) return { min: 0, max: 1000 };
  const prices = products.map((p) => Number(p.price) || 0);
  return {
    min: Math.floor(Math.min(...prices)),
    max: Math.max(100, Math.ceil(Math.max(...prices) / 50) * 50),
  };
});

/**
 * Memoized Selector: selectCartQuantityMap
 * Fast O(1) lookup map from productId -> quantity currently in cart.
 */
export const selectCartQuantityMap = createSelector([selectCartItems], (items) => {
  const map = {};
  for (const item of items) {
    map[item.id] = item.quantity;
  }
  return map;
});

/**
 * Memoized Selector: selectWishlistLookup
 * Returns a lookup map of wishlisted product IDs.
 */
export const selectWishlistLookup = createSelector([selectWishlistIds], (ids) => {
  const map = {};
  for (const id of ids) {
    map[id] = true;
  }
  return map;
});

/**
 * Parameterized Memoized Selector: selectRelatedProducts
 */
export const selectRelatedProducts = createSelector(
  [selectAllProducts, (_, currentProduct) => currentProduct],
  (products, currentProduct) => {
    if (!currentProduct) return [];
    const sameCategory = products.filter(
      (p) => p.category === currentProduct.category && p.id !== currentProduct.id
    );
    if (sameCategory.length >= 4) return sameCategory.slice(0, 4);
    const others = products.filter(
      (p) => p.id !== currentProduct.id && p.category !== currentProduct.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }
);
