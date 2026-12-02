import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { computeCartPricing } from '../../utils/pricing';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const PAYMENT_LABELS = {
  card: 'Credit / Debit Card',
  upi: 'Instant UPI / Wallet',
  cod: 'Cash on Delivery',
};

function computeEstimatedDelivery(daysAhead = 4) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ shipping, payment }, { getState, rejectWithValue }) => {
    await delay(650);

    const state = getState();
    const cartItems = state?.cart?.items || [];
    const promoCode = state?.cart?.promoCode || null;
    const authUser = state?.auth?.user || null;

    if (cartItems.length === 0) {
      return rejectWithValue('Your cart is empty. Add products before placing an order.');
    }

    if (
      !shipping?.fullName?.trim() ||
      !shipping?.email?.trim() ||
      !shipping?.address?.trim() ||
      !shipping?.city?.trim() ||
      !shipping?.postalCode?.trim()
    ) {
      return rejectWithValue('Please complete all required shipping address fields.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email.trim())) {
      return rejectWithValue('Please enter a valid shipping email address.');
    }

    const paymentMethod = payment?.method || 'card';
    if (paymentMethod === 'card') {
      const digits = String(payment?.cardNumber || '').replace(/\D/g, '');
      if (digits.length < 12 || digits.length > 19) {
        return rejectWithValue('Please enter a valid 12–19 digit card number.');
      }
    } else if (paymentMethod === 'upi') {
      if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(String(payment?.upiId || '').trim())) {
        return rejectWithValue('Please enter a valid UPI ID (e.g., name@upi).');
      }
    }

    const pricing = computeCartPricing(cartItems, promoCode);
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const timeSegment = Date.now().toString(36).toUpperCase().slice(-5);
    const orderId = `ORD-${timeSegment}-${randomSuffix}`;

    const sanitizedDigits = String(payment?.cardNumber || '').replace(/\D/g, '');

    const orderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      estimatedDelivery: computeEstimatedDelivery(4),
      status: 'Confirmed',
      userId: authUser?.id || 'guest',
      customerName: shipping.fullName.trim(),
      customerEmail: shipping.email.trim(),
      items: cartItems.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        image: item.image,
        category: item.category,
        quantity: item.quantity,
      })),
      promoCode,
      pricing,
      shipping: {
        fullName: shipping.fullName.trim(),
        email: shipping.email.trim(),
        phone: String(shipping.phone || '').trim(),
        address: shipping.address.trim(),
        city: shipping.city.trim(),
        state: String(shipping.state || '').trim(),
        postalCode: shipping.postalCode.trim(),
        country: String(shipping.country || '').trim(),
        notes: String(shipping.notes || '').trim(),
      },
      payment: {
        method: paymentMethod,
        label: PAYMENT_LABELS[paymentMethod] || 'Card Payment',
        last4: paymentMethod === 'card' ? sanitizedDigits.slice(-4) : null,
        upiId: paymentMethod === 'upi' ? String(payment.upiId || '').trim() : null,
      },
    };

    return orderRecord;
  }
);

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  lastOrderId: null,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderError(state) {
      state.error = null;
    },
    clearOrders(state) {
      state.items = [];
      state.lastOrderId = null;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
        state.items.unshift(action.payload);
        state.lastOrderId = action.payload.id;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.payload || action.error?.message || 'Unable to place order.';
      });
  },
});

export const { clearOrderError, clearOrders } = ordersSlice.actions;

export default ordersSlice.reducer;
