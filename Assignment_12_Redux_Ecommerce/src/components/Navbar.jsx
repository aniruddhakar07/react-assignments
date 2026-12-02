import { memo, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Activity,
  LogIn,
  LogOut,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
} from 'lucide-react';
import { selectCartSummary } from '../store/selectors';
import { logout } from '../store/slices/authSlice';
import { setCurrency } from '../store/slices/preferencesSlice';
import {
  getActionLogStats,
  subscribeActionLog,
} from '../store/middleware/analyticsMiddleware';
import { formatPrice } from '../utils/pricing';
import { emitToast } from '../utils/toastBus';

const DevtoolsToggleButton = memo(function DevtoolsToggleButton({
  devtoolsOpen,
  onOpenDevtools,
}) {
  const [actionCount, setActionCount] = useState(() => getActionLogStats().totalCount);

  useEffect(() => {
    return subscribeActionLog((_entries, stats) => {
      setActionCount(stats.totalCount);
    });
  }, []);

  return (
    <button
      type="button"
      onClick={onOpenDevtools}
      className={`btn-devtools ${devtoolsOpen ? 'active' : ''}`}
      title="Inspect Redux Middleware Action Log & Store State"
    >
      <Activity size={15} />
      <span>RTK Log</span>
      <span className="devtools-count mono">{actionCount}</span>
    </button>
  );
});

function Navbar({ onOpenDevtools, devtoolsOpen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartSummary = useSelector(selectCartSummary);
  const totalOrders = useSelector((state) => state.orders.items.length);
  const user = useSelector((state) => state.auth.user);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const currency = useSelector((state) => state.preferences.currency);
  const simulateApiError = useSelector((state) => state.products.simulateApiError);

  const handleLogout = () => {
    dispatch(logout());
    emitToast({
      title: 'Signed out',
      description: 'Your session ended safely. Your cart & preferences remain saved.',
      variant: 'info',
    });
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="brand-group" aria-label="FluxMart Home">
          <div className="brand-icon">
            <ShoppingBag size={20} strokeWidth={2.3} />
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-name">FluxMart</span>
              <span className="brand-badge">RTK v2</span>
            </div>
            <p className="brand-subtitle">Redux Toolkit Commerce</p>
          </div>
        </Link>

        {/* Primary Nav Links */}
        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Store size={16} />
            <span>Catalog</span>
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Package size={16} />
            <span>Orders</span>
            {totalOrders > 0 && (
              <span className="nav-pill mono">{totalOrders}</span>
            )}
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) => `nav-link nav-link-cart ${isActive ? 'active' : ''}`}
          >
            <ShoppingCart size={16} />
            <span>Cart</span>
            <span className={`nav-pill mono ${cartSummary.itemCount > 0 ? 'pill-accent' : ''}`}>
              {cartSummary.itemCount}
            </span>
            {cartSummary.itemCount > 0 && (
              <span className="nav-cart-total mono">
                {formatPrice(cartSummary.finalTotal, currency)}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Utilities & Auth */}
        <div className="navbar-actions">
          {simulateApiError && (
            <span className="status-pill status-pill-danger" title="Simulated API Error mode is active">
              <span className="status-dot status-dot-danger" />
              API Error Sim
            </span>
          )}

          {/* Currency selector (persisted in preferencesSlice) */}
          <label className="currency-select-wrap" aria-label="Display currency">
            <select
              className="currency-select mono"
              value={currency}
              onChange={(e) => {
                dispatch(setCurrency(e.target.value));
                emitToast({
                  title: `Currency switched to ${e.target.value}`,
                  description: 'Saved automatically via persistenceMiddleware.',
                  variant: 'info',
                });
              }}
            >
              <option value="INR">INR ₹</option>
              <option value="USD">USD $</option>
              <option value="EUR">EUR €</option>
            </select>
          </label>

          {/* Redux Action Logger Drawer Toggle (isolated subscriber) */}
          <DevtoolsToggleButton
            devtoolsOpen={devtoolsOpen}
            onOpenDevtools={onOpenDevtools}
          />

          {/* Auth User / Sign In */}
          {isAuthenticated && user ? (
            <div className="auth-chip-group">
              <Link to="/orders" className="user-chip" title={`${user.name} (${user.role})`}>
                <span className="user-avatar mono">{user.avatarInitials}</span>
                <span className="user-meta">
                  <span className="user-name">{user.name}</span>
                  <span className="user-role">{user.role}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-icon-subtle"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary-sm">
              <LogIn size={15} />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default memo(Navbar);
