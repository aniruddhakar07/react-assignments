export const PROMO_CODES = {
  REDUX10: {
    code: 'REDUX10',
    type: 'percent',
    rate: 0.1,
    label: 'Promo REDUX10 (10%)',
    description: '10% off your cart subtotal',
  },
  SAVE20: {
    code: 'SAVE20',
    type: 'percent',
    rate: 0.2,
    label: 'Promo SAVE20 (20%)',
    description: '20% off your cart subtotal',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'shipping',
    rate: 0,
    label: 'Promo FREESHIP',
    description: 'Free shipping on any order total',
  },
};

export const GST_RATE = 0.18;
export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_COST = 9.99;
export const BULK_DISCOUNT_RATE = 0.05;
export const BULK_ITEM_THRESHOLD = 5;
export const BULK_SUBTOTAL_THRESHOLD = 250;

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', rate: 84, locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', rate: 1, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, locale: 'de-DE' },
};

const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export function computeCartPricing(items = [], promoCode = null) {
  const safeItems = Array.isArray(items) ? items : [];
  const uniqueItems = safeItems.length;
  const itemCount = safeItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const rawSubtotal = safeItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const subtotal = roundCurrency(rawSubtotal);

  const normalizedPromo = promoCode ? String(promoCode).trim().toUpperCase() : null;
  const promoMeta = normalizedPromo ? PROMO_CODES[normalizedPromo] || null : null;

  let discountRate = 0;
  let discountLabel = null;

  if (promoMeta && promoMeta.type === 'percent') {
    discountRate = promoMeta.rate;
    discountLabel = promoMeta.label;
  } else if (
    itemCount >= BULK_ITEM_THRESHOLD ||
    subtotal >= BULK_SUBTOTAL_THRESHOLD
  ) {
    discountRate = BULK_DISCOUNT_RATE;
    discountLabel = 'Bulk Tier Discount (5%)';
  }

  const discountAmount = roundCurrency(subtotal * discountRate);
  const taxableAmount = roundCurrency(Math.max(0, subtotal - discountAmount));
  const taxAmount = roundCurrency(taxableAmount * GST_RATE);

  const hasFreeShippingPromo = promoMeta?.code === 'FREESHIP';
  const qualifiesForFreeShipping =
    uniqueItems === 0 || subtotal >= FREE_SHIPPING_THRESHOLD || hasFreeShippingPromo;
  const shippingCost = qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_COST;
  const amountToFreeShipping = qualifiesForFreeShipping
    ? 0
    : roundCurrency(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal));

  const finalTotal =
    uniqueItems === 0 ? 0 : roundCurrency(taxableAmount + taxAmount + shippingCost);

  return {
    itemCount,
    uniqueItems,
    subtotal,
    discountRate,
    discountAmount,
    discountLabel,
    taxableAmount,
    taxRate: GST_RATE,
    taxAmount,
    shippingCost,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountToFreeShipping,
    hasFreeShippingPromo,
    finalTotal,
  };
}

const PRICE_FORMATTERS = new Map();

function getPriceFormatter(cfg) {
  let formatter = PRICE_FORMATTERS.get(cfg.code);
  if (!formatter) {
    formatter = new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    PRICE_FORMATTERS.set(cfg.code, formatter);
  }
  return formatter;
}

export function formatPrice(usdAmount, currencyCode = 'INR') {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const converted = (Number(usdAmount) || 0) * cfg.rate;
  return getPriceFormatter(cfg).format(converted);
}

const CATEGORY_LABEL_OVERRIDES = {
  all: 'All Products',
  jewelery: 'Jewelry',
};

export function formatCategoryLabel(category) {
  if (!category || category === 'all') return 'All Products';
  const normalized = String(category).trim().toLowerCase();
  if (CATEGORY_LABEL_OVERRIDES[normalized]) {
    return CATEGORY_LABEL_OVERRIDES[normalized];
  }
  return normalized
    .replace(/-/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
