import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import {
  addToCart,
  applyPromoCode,
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  removePromoCode,
  updateQuantity,
} from '../store/slices/cartSlice';
import { setSearchQuery } from '../store/slices/productsSlice';
import { selectCartSummary } from '../store/selectors';

const SAMPLE_HEADPHONES = {
  id: 1,
  title: 'Studio Wireless Headphones',
  price: 40,
  image: 'https://example.com/headphones.png',
  category: 'electronics',
};

const SAMPLE_JACKET = {
  id: 2,
  title: 'Technical Shell Jacket',
  price: 80,
  image: 'https://example.com/jacket.png',
  category: "men's clothing",
};

describe('cartSlice & memoized selectCartSummary', () => {
  it('adds items, increments existing items, updates quantities, and removes items', () => {
    const store = createAppStore();

    store.dispatch(addToCart({ product: SAMPLE_HEADPHONES, quantity: 1 }));
    store.dispatch(addToCart({ product: SAMPLE_HEADPHONES, quantity: 2 }));
    store.dispatch(addToCart({ product: SAMPLE_JACKET, quantity: 1 }));

    expect(store.getState().cart.items).toHaveLength(2);
    expect(store.getState().cart.items[0].quantity).toBe(3);

    store.dispatch(incrementQuantity(2));
    expect(store.getState().cart.items[1].quantity).toBe(2);

    store.dispatch(decrementQuantity(2));
    expect(store.getState().cart.items[1].quantity).toBe(1);

    store.dispatch(updateQuantity({ id: 1, quantity: 4 }));
    expect(store.getState().cart.items[0].quantity).toBe(4);

    // Updating quantity to 0 removes the item
    store.dispatch(updateQuantity({ id: 2, quantity: 0 }));
    expect(store.getState().cart.items).toHaveLength(1);

    store.dispatch(removeFromCart(1));
    expect(store.getState().cart.items).toHaveLength(0);
  });

  it('calculates subtotal, shipping (< $100), 18% GST tax, and finalTotal accurately', () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_HEADPHONES, quantity: 2 })); // $80

    const summary = selectCartSummary(store.getState());
    expect(summary.itemCount).toBe(2);
    expect(summary.uniqueItems).toBe(1);
    expect(summary.subtotal).toBe(80);
    expect(summary.discountAmount).toBe(0);
    expect(summary.shippingCost).toBe(9.99);
    expect(summary.taxAmount).toBe(14.4); // 18% of 80
    expect(summary.finalTotal).toBe(104.39); // 80 + 14.4 + 9.99
  });

  it('applies valid promo codes (REDUX10, SAVE20, FREESHIP) and rejects invalid codes', () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_HEADPHONES, quantity: 2 })); // $80 subtotal

    // Invalid code
    store.dispatch(applyPromoCode('NOTACODE'));
    expect(store.getState().cart.promoCode).toBeNull();
    expect(store.getState().cart.promoFeedback?.type).toBe('error');

    // FREESHIP waives shipping under $100
    store.dispatch(applyPromoCode('freeship'));
    expect(store.getState().cart.promoCode).toBe('FREESHIP');
    let summary = selectCartSummary(store.getState());
    expect(summary.shippingCost).toBe(0);
    expect(summary.finalTotal).toBe(94.4); // 80 + 14.4 + 0

    // REDUX10 applies 10% discount
    store.dispatch(applyPromoCode('REDUX10'));
    summary = selectCartSummary(store.getState());
    expect(summary.discountRate).toBe(0.1);
    expect(summary.discountAmount).toBe(8);
    expect(summary.taxableAmount).toBe(72);
    expect(summary.taxAmount).toBe(12.96); // 18% of 72
    expect(summary.shippingCost).toBe(9.99);
    expect(summary.finalTotal).toBe(94.95); // 72 + 12.96 + 9.99

    // SAVE20 on >= $100 subtotal unlocks free shipping + 20% discount
    store.dispatch(addToCart({ product: SAMPLE_JACKET, quantity: 1 })); // subtotal $160
    store.dispatch(applyPromoCode('SAVE20'));
    summary = selectCartSummary(store.getState());
    expect(summary.subtotal).toBe(160);
    expect(summary.discountRate).toBe(0.2);
    expect(summary.discountAmount).toBe(32);
    expect(summary.shippingCost).toBe(0);
    expect(summary.taxAmount).toBe(23.04); // 18% of 128
    expect(summary.finalTotal).toBe(151.04);

    // Removing promo code clears promo state
    store.dispatch(removePromoCode());
    expect(store.getState().cart.promoCode).toBeNull();
  });

  it('applies automatic 5% bulk tier discount when cart reaches 5+ items or $250+ without percentage promo', () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_JACKET, quantity: 4 })); // $320 subtotal

    const summary = selectCartSummary(store.getState());
    expect(summary.discountRate).toBe(0.05);
    expect(summary.discountAmount).toBe(16);
    expect(summary.discountLabel).toContain('Bulk Tier');
    expect(summary.shippingCost).toBe(0);

    store.dispatch(clearCart());
    expect(selectCartSummary(store.getState()).finalTotal).toBe(0);
  });

  it('memoizes selectCartSummary across unrelated slice mutations', () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_HEADPHONES, quantity: 1 }));

    const firstResult = selectCartSummary(store.getState());
    // Mutate products slice (unrelated to cart)
    store.dispatch(setSearchQuery('headphones'));
    const secondResult = selectCartSummary(store.getState());

    expect(secondResult).toBe(firstResult);
  });

  it('floors fractional quantities in addToCart and stops incrementQuantity at 99 without mutating lastUpdatedAt', () => {
    const store = createAppStore();

    store.dispatch(addToCart({ product: SAMPLE_HEADPHONES, quantity: 2.9 }));
    expect(store.getState().cart.items[0].quantity).toBe(2);

    store.dispatch(updateQuantity({ id: 1, quantity: 99 }));
    const timestampAtCap = store.getState().cart.lastUpdatedAt;
    const itemsRefAtCap = store.getState().cart.items;

    store.dispatch(incrementQuantity(1));
    expect(store.getState().cart.items[0].quantity).toBe(99);
    expect(store.getState().cart.lastUpdatedAt).toBe(timestampAtCap);
    expect(store.getState().cart.items).toBe(itemsRefAtCap);
  });
});
