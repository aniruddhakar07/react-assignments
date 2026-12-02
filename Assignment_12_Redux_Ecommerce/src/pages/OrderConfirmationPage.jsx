import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
} from 'lucide-react';
import { formatPrice } from '../utils/pricing';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const orders = useSelector((state) => state.orders.items);
  const currency = useSelector((state) => state.preferences.currency);

  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <section className="page-container">
        <div className="state-card">
          <div className="state-icon-circle state-icon-danger">
            <AlertCircle size={28} />
          </div>
          <h2>Order Receipt Not Found</h2>
          <p>
            We couldn&apos;t locate order <code className="mono">{orderId}</code> in your
            local Redux store history.
          </p>
          <div className="state-actions">
            <Link to="/orders" className="btn-primary">
              View Order History
            </Link>
            <Link to="/" className="btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const placedDate = new Date(order.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <section className="page-container confirmation-page-wrap">
      {/* Success Hero Banner */}
      <div className="confirmation-hero">
        <div className="confirmation-check-circle">
          <CheckCircle2 size={36} />
        </div>
        <span className="status-pill status-pill-emerald mono">Order {order.status}</span>
        <h1>Thank You for Your Order!</h1>
        <p>
          Your order <strong className="mono text-cyan">{order.id}</strong> has been confirmed
          and saved to your persistent Redux order history.
        </p>

        <div className="confirmation-meta-strip">
          <div>
            <span>Order Number</span>
            <strong className="mono">{order.id}</strong>
          </div>
          <div>
            <span>Placed On</span>
            <strong>{placedDate}</strong>
          </div>
          <div>
            <span>Estimated Delivery</span>
            <strong className="text-emerald">
              <Calendar size={14} /> {order.estimatedDelivery}
            </strong>
          </div>
          <div>
            <span>Total Paid</span>
            <strong className="mono">
              {formatPrice(order.pricing.finalTotal, currency)}
            </strong>
          </div>
        </div>
      </div>

      {/* Receipt Grid */}
      <div className="confirmation-grid">
        {/* Itemized Receipt */}
        <div className="receipt-card">
          <h2>Itemized Receipt ({order.pricing.itemCount} items)</h2>
          <div className="receipt-items-list">
            {order.items.map((item) => (
              <div key={item.id} className="receipt-item-row">
                <div className="receipt-thumb">
                  <img
                    src={item.image}
                    alt={item.title}
                    width={52}
                    height={52}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="receipt-item-details">
                  <Link to={`/product/${item.id}`} className="receipt-item-title">
                    {item.title}
                  </Link>
                  <span className="mono receipt-item-sub">
                    Qty {item.quantity} × {formatPrice(item.price, currency)}
                  </span>
                </div>
                <strong className="mono">
                  {formatPrice(item.price * item.quantity, currency)}
                </strong>
              </div>
            ))}
          </div>

          <div className="summary-breakdown receipt-totals">
            <div className="summary-line">
              <span>Subtotal</span>
              <span className="mono">
                {formatPrice(order.pricing.subtotal, currency)}
              </span>
            </div>
            {order.pricing.discountAmount > 0 && (
              <div className="summary-line summary-discount">
                <span>{order.pricing.discountLabel}</span>
                <span className="mono">
                  − {formatPrice(order.pricing.discountAmount, currency)}
                </span>
              </div>
            )}
            <div className="summary-line">
              <span>Shipping</span>
              <span
                className={`mono ${
                  order.pricing.shippingCost === 0 ? 'text-emerald' : ''
                }`}
              >
                {order.pricing.shippingCost === 0
                  ? 'FREE'
                  : formatPrice(order.pricing.shippingCost, currency)}
              </span>
            </div>
            <div className="summary-line">
              <span>Tax (18% GST)</span>
              <span className="mono">
                {formatPrice(order.pricing.taxAmount, currency)}
              </span>
            </div>
            <div className="summary-divider" />
            <div className="summary-line summary-total">
              <span>Final Total</span>
              <strong className="mono">
                {formatPrice(order.pricing.finalTotal, currency)}
              </strong>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Info */}
        <div className="receipt-side-col">
          <div className="receipt-card">
            <div className="receipt-side-head">
              <MapPin size={16} />
              <h3>Shipping Destination</h3>
            </div>
            <div className="receipt-address-lines">
              <strong>{order.shipping.fullName}</strong>
              <span>{order.shipping.email}</span>
              {order.shipping.phone && <span>{order.shipping.phone}</span>}
              <span>{order.shipping.address}</span>
              <span>
                {order.shipping.city}
                {order.shipping.state ? `, ${order.shipping.state}` : ''}{' '}
                {order.shipping.postalCode}
              </span>
              {order.shipping.country && <span>{order.shipping.country}</span>}
              {order.shipping.notes && (
                <p className="delivery-note">Note: {order.shipping.notes}</p>
              )}
            </div>
          </div>

          <div className="receipt-card">
            <div className="receipt-side-head">
              <CreditCard size={16} />
              <h3>Payment Details</h3>
            </div>
            <div className="receipt-address-lines">
              <strong>{order.payment.label}</strong>
              {order.payment.last4 && (
                <span className="mono">Card ending in •••• {order.payment.last4}</span>
              )}
              {order.payment.upiId && (
                <span className="mono">UPI ID: {order.payment.upiId}</span>
              )}
              {order.promoCode && (
                <span className="mono text-cyan">Promo Code: {order.promoCode}</span>
              )}
            </div>
          </div>

          <div className="confirmation-actions">
            <Link to="/orders" className="btn-primary btn-full">
              <Package size={16} />
              <span>View Order History</span>
            </Link>
            <Link to="/" className="btn-secondary btn-full">
              <ShoppingBag size={16} />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
