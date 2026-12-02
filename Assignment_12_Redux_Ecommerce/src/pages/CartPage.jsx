import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  applyPromoCode,
  clearCart,
  clearPromoFeedback,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  removePromoCode,
} from '../store/slices/cartSlice';
import { selectCartSummary } from '../store/selectors';
import { PROMO_CODES, formatCategoryLabel, formatPrice } from '../utils/pricing';
import { emitToast } from '../utils/toastBus';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector((state) => state.cart.items);
  const promoCode = useSelector((state) => state.cart.promoCode);
  const promoFeedback = useSelector((state) => state.cart.promoFeedback);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const currency = useSelector((state) => state.preferences.currency);
  const summary = useSelector(selectCartSummary);

  const [promoInput, setPromoInput] = useState(promoCode || '');

  useEffect(
    () => () => {
      dispatch(clearPromoFeedback());
    },
    [dispatch]
  );

  const handleApplyPromo = (e) => {
    e.preventDefault();
    dispatch(applyPromoCode(promoInput));
  };

  const handleQuickPromo = (code) => {
    setPromoInput(code);
    dispatch(applyPromoCode(code));
  };

  const handleRemoveItem = (item) => {
    dispatch(removeFromCart(item.id));
    emitToast({
      title: 'Removed from cart',
      description: item.title.slice(0, 50),
      variant: 'info',
    });
  };

  const handleClearCart = () => {
    dispatch(clearCart());
    setPromoInput('');
    emitToast({
      title: 'Cart cleared',
      description: 'All items removed from your shopping bag.',
      variant: 'info',
    });
  };

  const freeShippingProgress = Math.min(
    100,
    Math.round((summary.subtotal / summary.freeShippingThreshold) * 100)
  );

  if (items.length === 0) {
    return (
      <section className="page-container">
        <div className="state-card empty-cart-card">
          <div className="state-icon-circle">
            <ShoppingBag size={30} />
          </div>
          <h2>Your Shopping Cart is Empty</h2>
          <p>
            Explore our catalog to add products. Items, promo codes, and display preferences
            persist automatically in <code>localStorage</code> via Redux middleware.
          </p>
          <div className="state-actions">
            <Link to="/" className="btn-primary">
              <ShoppingBag size={16} />
              <span>Browse Product Catalog</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <h1>Shopping Cart</h1>
          <p className="page-subtitle">
            {summary.itemCount} item{summary.itemCount === 1 ? '' : 's'} ({summary.uniqueItems}{' '}
            unique product{summary.uniqueItems === 1 ? '' : 's'}) · Live memoized{' '}
            <code>selectCartSummary</code>
          </p>
        </div>
        <button type="button" onClick={handleClearCart} className="btn-danger-ghost">
          <Trash2 size={15} />
          <span>Clear Cart</span>
        </button>
      </div>

      {/* Free shipping progress banner */}
      <div className="shipping-progress-card">
        <div className="shipping-progress-top">
          <div className="shipping-progress-text">
            <Truck size={17} />
            {summary.shippingCost === 0 ? (
              <span>
                <strong className="text-emerald">FREE Express Shipping unlocked!</strong>{' '}
                {summary.hasFreeShippingPromo
                  ? '(Applied via promo code FREESHIP)'
                  : `(Order qualifies above ${formatPrice(summary.freeShippingThreshold, currency)})`}
              </span>
            ) : (
              <span>
                Add{' '}
                <strong className="mono text-cyan">
                  {formatPrice(summary.amountToFreeShipping, currency)}
                </strong>{' '}
                more for <strong>FREE shipping</strong> — or apply code{' '}
                <code className="mono">FREESHIP</code>.
              </span>
            )}
          </div>
          <span className="mono shipping-pct">
            {summary.shippingCost === 0 ? '100%' : `${freeShippingProgress}%`}
          </span>
        </div>
        <div className="progress-track">
          <div
            className={`progress-fill ${summary.shippingCost === 0 ? 'complete' : ''}`}
            style={{ width: `${summary.shippingCost === 0 ? 100 : freeShippingProgress}%` }}
          />
        </div>
      </div>

      <div className="cart-layout-grid">
        {/* Cart Items Column */}
        <div className="cart-items-col">
          {items.map((item) => (
            <div key={item.id} className="cart-item-row">
              <Link to={`/product/${item.id}`} className="cart-item-thumb">
                <img
                  src={item.image}
                  alt={item.title}
                  width={92}
                  height={92}
                  loading="lazy"
                  decoding="async"
                />
              </Link>

              <div className="cart-item-info">
                <span className="cart-item-cat">
                  {formatCategoryLabel(item.category)}
                </span>
                <Link to={`/product/${item.id}`} className="cart-item-title">
                  {item.title}
                </Link>
                <div className="cart-item-unit-price mono">
                  {formatPrice(item.price, currency)} each
                </div>
              </div>

              <div className="cart-item-controls">
                <div className="qty-picker qty-picker-sm">
                  <button
                    type="button"
                    onClick={() => dispatch(decrementQuantity(item.id))}
                    aria-label={`Decrease quantity for ${item.title}`}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="mono">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => dispatch(incrementQuantity(item.id))}
                    disabled={item.quantity >= 99}
                    aria-label={`Increase quantity for ${item.title}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="cart-line-total mono">
                  {formatPrice(item.price * item.quantity, currency)}
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveItem(item)}
                  className="btn-remove-item"
                  aria-label={`Remove ${item.title}`}
                  title="Remove item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Sticky Order Summary Column */}
        <aside className="summary-card">
          <h2>Order Summary</h2>

          {/* Promo Code Form */}
          <div className="promo-section">
            <label htmlFor="promo-code-input" className="promo-label">
              <Tag size={14} />
              <span>Promo Code</span>
            </label>
            <form onSubmit={handleApplyPromo} className="promo-form">
              <input
                id="promo-code-input"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Enter code (e.g. REDUX10)"
                className="mono"
              />
              <button type="submit" className="btn-secondary-sm">
                Apply
              </button>
            </form>

            {/* Quick clickable promo hints */}
            <div className="promo-hints">
              {Object.values(PROMO_CODES).map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => handleQuickPromo(p.code)}
                  className={`promo-hint-chip mono ${promoCode === p.code ? 'active' : ''}`}
                  title={p.description}
                >
                  {p.code}
                </button>
              ))}
            </div>

            {promoCode && (
              <div className="active-promo-pill">
                <span>
                  <Sparkles size={13} /> Active: <strong className="mono">{promoCode}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    dispatch(removePromoCode());
                    setPromoInput('');
                  }}
                  aria-label="Remove promo code"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {promoFeedback && (
              <p className={`promo-feedback feedback-${promoFeedback.type}`}>
                {promoFeedback.message}
              </p>
            )}
          </div>

          {/* Pricing Breakdown */}
          <div className="summary-breakdown">
            <div className="summary-line">
              <span>Subtotal ({summary.itemCount} items)</span>
              <span className="mono">{formatPrice(summary.subtotal, currency)}</span>
            </div>

            {summary.discountAmount > 0 && (
              <div className="summary-line summary-discount">
                <span>{summary.discountLabel}</span>
                <span className="mono">
                  − {formatPrice(summary.discountAmount, currency)}
                </span>
              </div>
            )}

            <div className="summary-line">
              <span>Shipping</span>
              <span className={`mono ${summary.shippingCost === 0 ? 'text-emerald' : ''}`}>
                {summary.shippingCost === 0
                  ? 'FREE'
                  : formatPrice(summary.shippingCost, currency)}
              </span>
            </div>

            <div className="summary-line">
              <span>Tax (18% GST)</span>
              <span className="mono">{formatPrice(summary.taxAmount, currency)}</span>
            </div>

            <div className="summary-divider" />

            <div className="summary-line summary-total">
              <span>Final Total</span>
              <strong className="mono">{formatPrice(summary.finalTotal, currency)}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="btn-primary btn-full"
          >
            {!isAuthenticated && <Lock size={15} />}
            <span>Proceed to Checkout</span>
            <ArrowRight size={16} />
          </button>

          {!isAuthenticated && (
            <p className="checkout-auth-hint">
              Protected route: you will sign in first and return directly to checkout.
            </p>
          )}

          <Link to="/" className="continue-shopping-link">
            ← Continue Shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}
