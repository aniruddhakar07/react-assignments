import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  Database,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearActionLogs,
  getActionLogStats,
  subscribeActionLog,
} from '../store/middleware/analyticsMiddleware';

function formatLogTime(isoString) {
  try {
    const date = new Date(isoString);
    return (
      date.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + `.${String(date.getMilliseconds()).padStart(3, '0')}`
    );
  } catch {
    return '--:--:--';
  }
}

function StoreStateInspector() {
  const normalizedCount = useSelector((state) => state.products.ids.length);
  const productsStatus = useSelector((state) => state.products.status);
  const categories = useSelector((state) => state.products.categories);
  const searchQuery = useSelector((state) => state.products.searchQuery);
  const selectedCategory = useSelector((state) => state.products.selectedCategory);
  const maxPrice = useSelector((state) => state.products.maxPrice);
  const sortBy = useSelector((state) => state.products.sortBy);
  const simulateApiError = useSelector((state) => state.products.simulateApiError);

  const cartItems = useSelector((state) => state.cart.items);
  const promoCode = useSelector((state) => state.cart.promoCode);

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const authStatus = useSelector((state) => state.auth.status);
  const authUser = useSelector((state) => state.auth.user);

  const totalOrders = useSelector((state) => state.orders.items.length);
  const ordersStatus = useSelector((state) => state.orders.status);
  const lastOrderId = useSelector((state) => state.orders.lastOrderId);

  const viewMode = useSelector((state) => state.preferences.viewMode);
  const currency = useSelector((state) => state.preferences.currency);
  const wishlistIds = useSelector((state) => state.preferences.wishlistIds);

  const serializedOverview = useMemo(
    () =>
      JSON.stringify(
        {
          products: {
            normalizedCount,
            status: productsStatus,
            categories,
            filters: {
              searchQuery,
              selectedCategory,
              maxPrice,
              sortBy,
              simulateApiError,
            },
          },
          cart: {
            itemLines: cartItems.length,
            promoCode,
            items: cartItems.map((i) => ({
              id: i.id,
              title: i.title.slice(0, 32),
              qty: i.quantity,
              price: i.price,
            })),
          },
          auth: {
            isAuthenticated,
            status: authStatus,
            user: authUser
              ? {
                  id: authUser.id,
                  name: authUser.name,
                  role: authUser.role,
                }
              : null,
          },
          orders: {
            totalOrders,
            status: ordersStatus,
            lastOrderId,
          },
          preferences: {
            viewMode,
            currency,
            wishlistIds,
          },
        },
        null,
        2
      ),
    [
      normalizedCount,
      productsStatus,
      categories,
      searchQuery,
      selectedCategory,
      maxPrice,
      sortBy,
      simulateApiError,
      cartItems,
      promoCode,
      isAuthenticated,
      authStatus,
      authUser,
      totalOrders,
      ordersStatus,
      lastOrderId,
      viewMode,
      currency,
      wishlistIds,
    ]
  );

  return (
    <div className="drawer-store-view">
      <div className="store-info-banner">
        <span>
          Normalized via <code>createEntityAdapter()</code> &amp; hydrated via{' '}
          <code>localStorage</code>
        </span>
      </div>
      <pre className="store-json-pre mono">{serializedOverview}</pre>
    </div>
  );
}

export default function ActionLoggerDrawer({ onClose }) {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(() => getActionLogStats());
  const [activeTab, setActiveTab] = useState('actions'); // 'actions' | 'store'
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'async' | 'sync' | 'rejected'
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState({});

  useEffect(() => {
    return subscribeActionLog((entries, nextStats) => {
      setLogs(entries);
      setStats(nextStats);
    });
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((entry) => {
      if (filterMode === 'sync' && entry.status !== 'sync') return false;
      if (
        filterMode === 'async' &&
        !['pending', 'fulfilled', 'rejected'].includes(entry.status)
      ) {
        return false;
      }
      if (filterMode === 'rejected' && entry.status !== 'rejected') return false;
      if (
        q &&
        !entry.type.toLowerCase().includes(q) &&
        !entry.slice.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [logs, filterMode, query]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleClearLogs = () => {
    clearActionLogs();
    setExpandedIds({});
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="presentation">
      <aside
        className="devtools-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Redux Toolkit Action Logger and Store Inspector"
      >
        <div className="drawer-header">
          <div className="drawer-title-wrap">
            <div className="drawer-icon">
              <Activity size={18} />
            </div>
            <div>
              <h2>Redux Middleware Inspector</h2>
              <p className="mono">analyticsMiddleware + persistenceMiddleware</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-icon-subtle"
            aria-label="Close inspector"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="drawer-tabs">
          <button
            type="button"
            className={`drawer-tab ${activeTab === 'actions' ? 'active' : ''}`}
            onClick={() => setActiveTab('actions')}
          >
            <Activity size={14} />
            <span>Action Stream ({stats.totalCount})</span>
          </button>
          <button
            type="button"
            className={`drawer-tab ${activeTab === 'store' ? 'active' : ''}`}
            onClick={() => setActiveTab('store')}
          >
            <Database size={14} />
            <span>Live Store State</span>
          </button>
        </div>

        {activeTab === 'actions' ? (
          <>
            {/* KPI strip */}
            <div className="drawer-kpis">
              <div className="drawer-kpi">
                <span className="drawer-kpi-label">Dispatched</span>
                <strong className="mono">{stats.totalCount}</strong>
              </div>
              <div className="drawer-kpi">
                <span className="drawer-kpi-label">Fulfilled</span>
                <strong className="mono text-emerald">{stats.fulfilledCount}</strong>
              </div>
              <div className="drawer-kpi">
                <span className="drawer-kpi-label">Rejected</span>
                <strong className="mono text-rose">{stats.rejectedCount}</strong>
              </div>
              <div className="drawer-kpi">
                <span className="drawer-kpi-label">Avg Time</span>
                <strong className="mono text-cyan">{stats.avgMs}ms</strong>
              </div>
            </div>

            {/* Filter controls */}
            <div className="drawer-controls">
              <div className="drawer-search">
                <Search size={14} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter action type or slice..."
                />
              </div>
              <div className="drawer-filter-row">
                <div className="drawer-filter-pills">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'async', label: 'Async' },
                    { id: 'sync', label: 'Sync' },
                    { id: 'rejected', label: 'Errors' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilterMode(tab.id)}
                      className={`mini-pill ${filterMode === tab.id ? 'active' : ''}`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleClearLogs}
                  className="btn-clear-logs"
                  disabled={stats.totalCount === 0}
                >
                  <Trash2 size={13} />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Log Feed */}
            <div className="drawer-log-list">
              {filteredLogs.length === 0 ? (
                <div className="drawer-empty">
                  <Activity size={24} />
                  <p>No matching Redux actions logged yet.</p>
                  <span>
                    Interact with filters, cart, or checkout to stream live middleware events.
                  </span>
                </div>
              ) : (
                filteredLogs.map((entry) => {
                  const isOpen = Boolean(expandedIds[entry.id]);
                  return (
                    <div
                      key={entry.id}
                      className={`log-item log-status-${entry.status}`}
                    >
                      <button
                        type="button"
                        className="log-item-head"
                        onClick={() => toggleExpand(entry.id)}
                      >
                        <div className="log-item-left">
                          {isOpen ? (
                            <ChevronDown size={14} />
                          ) : (
                            <ChevronRight size={14} />
                          )}
                          <span className={`lifecycle-pill pill-${entry.status} mono`}>
                            {entry.status}
                          </span>
                          <span className="log-action-type mono">{entry.type}</span>
                        </div>
                        <div className="log-item-right mono">
                          <span className="log-duration">{entry.durationMs}ms</span>
                          <span className="log-time">
                            {formatLogTime(entry.timestamp)}
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="log-item-body">
                          <div className="log-meta-row">
                            <span>Slice:</span>
                            <code className="mono">{entry.slice}</code>
                          </div>
                          <div className="log-payload-box">
                            <span className="log-payload-label">Payload Preview</span>
                            <pre className="mono">{entry.payloadPreview}</pre>
                          </div>
                          {entry.error && (
                            <div className="log-error-box">
                              <span className="log-payload-label">Error</span>
                              <p>{String(entry.error)}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <StoreStateInspector />
        )}
      </aside>
    </div>
  );
}
