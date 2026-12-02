import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  CreditCard,
  DollarSign,
  Euro,
  ExternalLink,
  IndianRupee,
  Package,
  ShoppingBag,
  ShoppingCart,
} from 'lucide-react';
import { selectOrdersSummary } from '../store/selectors';
import { formatPrice } from '../utils/pricing';

export default function OrdersPage() {
  const { totalOrders, totalSpent, totalItemsOrdered, recentOrders } =
    useSelector(selectOrdersSummary);
  const user = useSelector((state) => state.auth.user);
  const currency = useSelector((state) => state.preferences.currency);

  const [expandedOrderIds, setExpandedOrderIds] = useState({});

  const CurrencyIcon =
    currency === 'INR' ? IndianRupee : currency === 'EUR' ? Euro : DollarSign;

  const toggleOrder = (orderId) => {
    setExpandedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <h1>Order History</h1>
          <p className="page-subtitle">
            Signed in as <strong>{user?.name}</strong> ({user?.role}) · Derived via memoized{' '}
            <code>selectOrdersSummary</code>
          </p>
        </div>
        <Link to="/" className="btn-primary-sm">
          <ShoppingBag size={15} />
          <span>Shop Catalog</span>
        </Link>
      </div>

      {/* KPI Summary Strip */}
      <div className="orders-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon kpi-indigo">
            <Package size={20} />
          </div>
          <div>
            <span className="kpi-label">Total Orders</span>
            <strong className="kpi-value mono">{totalOrders}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon kpi-emerald">
            <CurrencyIcon size={20} />
          </div>
          <div>
            <span className="kpi-label">Total Spent</span>
            <strong className="kpi-value mono">
              {formatPrice(totalSpent, currency)}
            </strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon kpi-cyan">
            <ShoppingCart size={20} />
          </div>
          <div>
            <span className="kpi-label">Items Ordered</span>
            <strong className="kpi-value mono">{totalItemsOrdered}</strong>
          </div>
        </div>
      </div>

      {/* Orders List or Empty State */}
      {recentOrders.length === 0 ? (
        <div className="state-card">
          <div className="state-icon-circle">
            <Package size={30} />
          </div>
          <h2>No Orders Placed Yet</h2>
          <p>
            Once you complete checkout, your itemized receipts, tracking summary, and
            pricing breakdowns will appear here and persist across browser refreshes.
          </p>
          <div className="state-actions">
            <Link to="/" className="btn-primary">
              <ShoppingBag size={16} />
              <span>Start Shopping</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="orders-list">
          {recentOrders.map((order) => {
            const isExpanded = Boolean(expandedOrderIds[order.id]);
            const formattedDate = new Date(order.createdAt).toLocaleString('en-US', {
              dateStyle: 'medium',
              timeStyle: 'short',
            });

            return (
              <article key={order.id} className="order-history-card">
                <div className="order-card-header">
                  <div className="order-card-id-block">
                    <div className="order-id-row">
                      <strong className="mono order-id-text">{order.id}</strong>
                      <span className="status-pill status-pill-emerald">
                        <span className="status-dot status-dot-emerald" />
                        {order.status}
                      </span>
                      {order.promoCode && (
                        <span className="status-pill status-pill-indigo mono">
                          {order.promoCode}
                        </span>
                      )}
                    </div>
                    <div className="order-meta-inline">
                      <span>
                        <Calendar size={13} /> {formattedDate}
                      </span>
                      <span>
                        <CreditCard size={13} /> {order.payment?.label}
                        {order.payment?.last4 ? ` (•••• ${order.payment.last4})` : ''}
                      </span>
                      <span>Est. Delivery: {order.estimatedDelivery}</span>
                    </div>
                  </div>

                  <div className="order-card-right">
                    <div className="order-total-col">
                      <span>{order.pricing.itemCount} items</span>
                      <strong className="mono">
                        {formatPrice(order.pricing.finalTotal, currency)}
                      </strong>
                    </div>

                    <div className="order-card-actions">
                      <button
                        type="button"
                        onClick={() => toggleOrder(order.id)}
                        className="btn-secondary-sm"
                      >
                        {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        <span>{isExpanded ? 'Hide Items' : 'View Items'}</span>
                      </button>

                      <Link
                        to={`/order-confirmation/${order.id}`}
                        className="btn-secondary-sm"
                        title="Open full printable receipt"
                      >
                        <span>Receipt</span>
                        <ExternalLink size={13} />
                      </Link>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="order-card-expanded">
                    <div className="order-expanded-items">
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
                            <Link
                              to={`/product/${item.id}`}
                              className="receipt-item-title"
                            >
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

                    <div className="order-expanded-footer">
                      <div className="order-ship-summary">
                        <span>Ship to:</span>
                        <strong>
                          {order.shipping.fullName} — {order.shipping.address},{' '}
                          {order.shipping.city} {order.shipping.postalCode}
                        </strong>
                      </div>
                      <div className="order-price-pills mono">
                        <span>
                          Subtotal: {formatPrice(order.pricing.subtotal, currency)}
                        </span>
                        {order.pricing.discountAmount > 0 && (
                          <span className="text-emerald">
                            Discount: −{formatPrice(order.pricing.discountAmount, currency)}
                          </span>
                        )}
                        <span>GST: {formatPrice(order.pricing.taxAmount, currency)}</span>
                        <span>
                          Shipping:{' '}
                          {order.pricing.shippingCost === 0
                            ? 'FREE'
                            : formatPrice(order.pricing.shippingCost, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
