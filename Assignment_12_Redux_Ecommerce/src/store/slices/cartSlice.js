import { createSlice } from '@reduxjs/toolkit';
import { PROMO_CODES } from '../../utils/pricing';
import { placeOrder } from './ordersSlice';

const initialState = {
  items: [],
  promoCode: null,
  promoFeedback: null,
  lastUpdatedAt: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const payload = action.payload || {};
      const product = payload.product || payload;
      const qtyToAdd = Math.max(1, Math.floor(Number(payload.quantity) || 1));

      if (!product || product.id === undefined) return;

      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + qtyToAdd);
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: Number(product.price) || 0,
          image: product.image,
          category: product.category,
          quantity: Math.min(99, qtyToAdd),
        });
      }
      state.lastUpdatedAt = new Date().toISOString();
    },

    updateQuantity(state, action) {
      const { id, quantity } = action.payload || {};
      const nextQty = Number(quantity);
      const index = state.items.findIndex((item) => item.id === id);
      if (index === -1) return;

      if (Number.isNaN(nextQty) || nextQty <= 0) {
        state.items.splice(index, 1);
      } else {
        state.items[index].quantity = Math.min(99, Math.floor(nextQty));
      }
      state.lastUpdatedAt = new Date().toISOString();
    },

    incrementQuantity(state, action) {
      const id = action.payload;
      const existing = state.items.find((item) => item.id === id);
      if (!existing || existing.quantity >= 99) return;
      existing.quantity += 1;
      state.lastUpdatedAt = new Date().toISOString();
    },

    decrementQuantity(state, action) {
      const id = action.payload;
      const index = state.items.findIndex((item) => item.id === id);
      if (index === -1) return;

      if (state.items[index].quantity <= 1) {
        state.items.splice(index, 1);
      } else {
        state.items[index].quantity -= 1;
      }
      state.lastUpdatedAt = new Date().toISOString();
    },

    removeFromCart(state, action) {
      const id = action.payload;
      state.items = state.items.filter((item) => item.id !== id);
      state.lastUpdatedAt = new Date().toISOString();
    },

    clearCart(state) {
      state.items = [];
      state.promoCode = null;
      state.promoFeedback = null;
      state.lastUpdatedAt = new Date().toISOString();
    },

    applyPromoCode(state, action) {
      const rawCode = String(action.payload || '').trim().toUpperCase();
      if (!rawCode) {
        state.promoFeedback = {
          type: 'error',
          message: 'Enter a promo code such as REDUX10, SAVE20, or FREESHIP.',
        };
        return;
      }

      const promo = PROMO_CODES[rawCode];
      if (!promo) {
        state.promoFeedback = {
          type: 'error',
          message: `"${rawCode}" is invalid. Try REDUX10 (10%), SAVE20 (20%), or FREESHIP.`,
        };
        return;
      }

      state.promoCode = promo.code;
      state.promoFeedback = {
        type: 'success',
        message: `Applied ${promo.code} — ${promo.description}.`,
      };
      state.lastUpdatedAt = new Date().toISOString();
    },

    removePromoCode(state) {
      state.promoCode = null;
      state.promoFeedback = null;
      state.lastUpdatedAt = new Date().toISOString();
    },

    clearPromoFeedback(state) {
      state.promoFeedback = null;
    },
  },
  extraReducers: (builder) => {
    // Automatically clear the cart when an async checkout order succeeds
    builder.addCase(placeOrder.fulfilled, (state) => {
      state.items = [];
      state.promoCode = null;
      state.promoFeedback = null;
      state.lastUpdatedAt = new Date().toISOString();
    });
  },
});

export const {
  addToCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  clearCart,
  applyPromoCode,
  removePromoCode,
  clearPromoFeedback,
} = cartSlice.actions;

export default cartSlice.reducer;
