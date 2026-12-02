import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';
import { clearOrderError, placeOrder } from '../store/slices/ordersSlice';
import { selectCartSummary } from '../store/selectors';
import { formatPrice } from '../utils/pricing';
import { emitToast } from '../utils/toastBus';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CARD_EXPIRY_REGEX = /^(0[1-9]|1[0-2])\/\d{2}$/;
const CARD_CVV_REGEX = /^\d{3,4}$/;
const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector((state) => state.cart.items);
  const promoCode = useSelector((state) => state.cart.promoCode);
  const user = useSelector((state) => state.auth.user);
  const status = useSelector((state) => state.orders.status);
  const error = useSelector((state) => state.orders.error);
  const currency = useSelector((state) => state.preferences.currency);
  const summary = useSelector(selectCartSummary);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardName, setCardName] = useState(user?.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [validationError, setValidationError] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(
    () => () => {
      dispatch(clearOrderError());
    },
    [dispatch]
  );

  if (orderPlaced) {
    return null;
  }

  if (items.length === 0) {
    return (
      <section className="page-container">
        <div className="state-card">
          <div className="state-icon-circle">
            <ShoppingBag size={28} />
          </div>
          <h2>No Items Ready for Checkout</h2>
          <p>Your cart is currently empty. Add products from the catalog to check out.</p>
          <div className="state-actions">
            <Link to="/" className="btn-primary">
              Return to Catalog
            </Link>
            <Link to="/orders" className="btn-secondary">
              View Order History
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const clearCheckoutErrors = () => {
    if (validationError) setValidationError('');
    if (error) dispatch(clearOrderError());
  };

  const updateShippingField = (field, value) => {
    setShipping((prev) => ({ ...prev, [field]: value }));
    clearCheckoutErrors();
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (
      !shipping.fullName.trim() ||
      !shipping.email.trim() ||
      !shipping.address.trim() ||
      !shipping.city.trim() ||
      !shipping.postalCode.trim()
    ) {
      setValidationError('Please fill out all required shipping fields marked with *.');
      return;
    }

    if (!EMAIL_REGEX.test(shipping.email.trim())) {
      setValidationError('Please enter a valid email address for order confirmation.');
      return;
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || digits.length > 19) {
        setValidationError('Please provide a valid 12–19 digit card number.');
        return;
      }
      if (!CARD_EXPIRY_REGEX.test(cardExpiry.trim())) {
        setValidationError('Please enter a valid card expiry date in MM/YY format (month 01–12).');
        return;
      }
      if (!CARD_CVV_REGEX.test(cardCvv.trim())) {
        setValidationError('Please enter a valid 3–4 digit numeric CVV.');
        return;
      }
    }

    if (paymentMethod === 'upi' && !UPI_ID_REGEX.test(upiId.trim())) {
      setValidationError('Please enter a valid UPI ID (example: name@upi).');
      return;
    }

    const resultAction = await dispatch(
      placeOrder({
        shipping,
        payment: {
          method: paymentMethod,
          cardName,
          cardNumber,
          upiId,
        },
      })
    );

    if (placeOrder.fulfilled.match(resultAction)) {
      const createdOrder = resultAction.payload;
      setOrderPlaced(true);
      emitToast({
        title: `Order ${createdOrder.id} confirmed!`,
        description: 'Cart cleared automatically via cartSlice extraReducers.',
        variant: 'success',
        duration: 4200,
      });
      navigate(`/order-confirmation/${createdOrder.id}`, { replace: true });
    }
  };

  const displayError = validationError || error;

  return (
    <section className="page-container">
      <div className="breadcrumb-bar">
        <Link to="/cart" className="back-link">
          <ArrowLeft size={15} />
          <span>Back to Cart</span>
        </Link>
        <span className="status-pill status-pill-emerald mono">
          <ShieldCheck size={13} />
          Protected Checkout
        </span>
      </div>

      <div className="page-header-row">
        <div>
          <h1>Secure Checkout</h1>
          <p className="page-subtitle">
            Async <code>placeOrder</code> thunk creates an immutable order snapshot and clears
            your Redux cart upon fulfillment.
          </p>
        </div>
      </div>

      {displayError && (
        <div className="form-error-banner checkout-error" role="alert">
          <AlertCircle size={17} />
          <span>{displayError}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="checkout-layout-grid" noValidate>
        {/* Left: Shipping & Payment */}
        <div className="checkout-forms-col">
          {/* Section 1: Shipping */}
          <div className="checkout-section-card">
            <div className="checkout-section-head">
              <span className="step-badge mono">01</span>
              <div>
                <h2>Shipping Information</h2>
                <p>Where should we deliver your order?</p>
              </div>
              <MapPin size={18} className="section-head-icon" />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="ship-name">Full Name *</label>
                <input
                  id="ship-name"
                  type="text"
                  value={shipping.fullName}
                  onChange={(e) => updateShippingField('fullName', e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="ship-email">Email Address *</label>
                <input
                  id="ship-email"
                  type="email"
                  value={shipping.email}
                  onChange={(e) => updateShippingField('email', e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="ship-phone">Phone Number</label>
                <input
                  id="ship-phone"
                  type="tel"
                  value={shipping.phone}
                  onChange={(e) => updateShippingField('phone', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="ship-country">Country</label>
                <input
                  id="ship-country"
                  type="text"
                  value={shipping.country}
                  onChange={(e) => updateShippingField('country', e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="ship-address">Street Address *</label>
              <input
                id="ship-address"
                type="text"
                value={shipping.address}
                onChange={(e) => updateShippingField('address', e.target.value)}
                required
              />
            </div>

            <div className="form-grid-3">
              <div className="form-field">
                <label htmlFor="ship-city">City *</label>
                <input
                  id="ship-city"
                  type="text"
                  value={shipping.city}
                  onChange={(e) => updateShippingField('city', e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="ship-state">State / Province</label>
                <input
                  id="ship-state"
                  type="text"
                  value={shipping.state}
                  onChange={(e) => updateShippingField('state', e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="ship-zip">Postal Code *</label>
                <input
                  id="ship-zip"
                  type="text"
                  value={shipping.postalCode}
                  onChange={(e) => updateShippingField('postalCode', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="ship-notes">Delivery Instructions (Optional)</label>
              <input
                id="ship-notes"
                type="text"
                value={shipping.notes}
                onChange={(e) => updateShippingField('notes', e.target.value)}
                placeholder="e.g., Leave package with front desk concierge"
              />
            </div>
          </div>

          {/* Section 2: Payment Method */}
          <div className="checkout-section-card">
            <div className="checkout-section-head">
              <span className="step-badge mono">02</span>
              <div>
                <h2>Payment Method</h2>
                <p>Select how you would like to complete this simulated order</p>
              </div>
              <CreditCard size={18} className="section-head-icon" />
            </div>

            <div className="payment-methods-grid">
              {[
                {
                  id: 'card',
                  title: 'Credit / Debit Card',
                  subtitle: 'Visa, Mastercard, Amex',
                  icon: CreditCard,
                },
                {
                  id: 'upi',
                  title: 'Instant UPI / Wallet',
                  subtitle: 'Zero-fee instant transfer',
                  icon: Smartphone,
                },
                {
                  id: 'cod',
                  title: 'Cash on Delivery',
                  subtitle: 'Pay when delivered',
                  icon: Banknote,
                },
              ].map((option) => {
                const Icon = option.icon;
                const active = paymentMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(option.id);
                      clearCheckoutErrors();
                    }}
                    className={`payment-option-card ${active ? 'active' : ''}`}
                  >
                    <Icon size={18} />
                    <div>
                      <strong>{option.title}</strong>
                      <span>{option.subtitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'card' && (
              <div className="payment-subform">
                <div className="form-field">
                  <label htmlFor="card-name">Cardholder Name</label>
                  <input
                    id="card-name"
                    type="text"
                    value={cardName}
                    onChange={(e) => {
                      setCardName(e.target.value);
                      clearCheckoutErrors();
                    }}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="card-number">Card Number</label>
                  <input
                    id="card-number"
                    type="text"
                    className="mono"
                    value={cardNumber}
                    onChange={(e) => {
                      setCardNumber(e.target.value);
                      clearCheckoutErrors();
                    }}
                    placeholder="Enter 16-digit card number"
                  />
                </div>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label htmlFor="card-expiry">Expiry (MM/YY)</label>
                    <input
                      id="card-expiry"
                      type="text"
                      className="mono"
                      value={cardExpiry}
                      onChange={(e) => {
                        setCardExpiry(e.target.value);
                        clearCheckoutErrors();
                      }}
                      placeholder="MM/YY"
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="card-cvv">CVV</label>
                    <input
                      id="card-cvv"
                      type="password"
                      className="mono"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(e.target.value);
                        clearCheckoutErrors();
                      }}
                      placeholder="CVV"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="payment-subform">
                <div className="form-field">
                  <label htmlFor="upi-id">UPI Handle / Virtual Payment Address</label>
                  <input
                    id="upi-id"
                    type="text"
                    className="mono"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      clearCheckoutErrors();
                    }}
                    placeholder="yourname@upi"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="payment-cod-note">
                <Banknote size={16} />
                <span>
                  No upfront payment required. Pay exact total upon delivery confirmation.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Review & Place Order */}
        <aside className="summary-card checkout-summary-card">
          <h2>Order Review ({summary.itemCount})</h2>

          <div className="checkout-items-preview">
            {items.map((item) => (
              <div key={item.id} className="checkout-preview-row">
                <div className="checkout-thumb">
                  <img
                    src={item.image}
                    alt={item.title}
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="thumb-qty mono">{item.quantity}</span>
                </div>
                <div className="checkout-preview-info">
                  <span className="checkout-preview-title">{item.title}</span>
                  <span className="mono checkout-preview-unit">
                    {formatPrice(item.price, currency)} × {item.quantity}
                  </span>
                </div>
                <strong className="mono checkout-preview-line">
                  {formatPrice(item.price * item.quantity, currency)}
                </strong>
              </div>
            ))}
          </div>

          <div className="summary-breakdown">
            <div className="summary-line">
              <span>Subtotal</span>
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

            {promoCode && (
              <div className="summary-line">
                <span>Promo Applied</span>
                <span className="mono text-cyan">{promoCode}</span>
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
              <span>Total Due</span>
              <strong className="mono">{formatPrice(summary.finalTotal, currency)}</strong>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Processing Order…</span>
              </>
            ) : (
              <>
                <Lock size={15} />
                <span>
                  Place Order · {formatPrice(summary.finalTotal, currency)}
                </span>
              </>
            )}
          </button>

          <p className="checkout-auth-hint">
            Simulated async transaction (650ms). No real card charges are made.
          </p>
        </aside>
      </form>
    </section>
  );
}
