import React from 'react';
import {
  Feather,
  Plus,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  RefreshCw
} from 'lucide-react';

export default function Navbar({
  totalBlogs,
  apiMode,
  simulateError,
  onToggleSimulateError,
  onOpenCreate,
  onRefresh,
  isRefreshing,
  apiLogsCount,
  showApiInspector,
  onToggleApiInspector,
  onResetView
}) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand Identity */}
        <div
          className="brand-group"
          onClick={onResetView}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onResetView()}
        >
          <div className="brand-icon">
            <Feather size={20} />
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-name">PulsePress</span>
              <span className="brand-badge">CRUD STUDIO</span>
            </div>
            <p className="brand-subtitle">
              React 19 &bull; Axios REST Client &bull; JSON Server API
            </p>
          </div>
        </div>

        {/* Center Server Telemetry Pill */}
        <div className="navbar-status-cluster">
          <div
            className={`api-status-pill ${
              simulateError
                ? 'status-error'
                : apiMode === 'live'
                ? 'status-live'
                : 'status-offline'
            }`}
          >
            {simulateError ? (
              <>
                <AlertTriangle size={14} />
                <span>Simulated 503 API Outage</span>
              </>
            ) : apiMode === 'live' ? (
              <>
                <span className="pulse-dot" />
                <CheckCircle2 size={14} />
                <span>JSON Server :3001 Connected</span>
              </>
            ) : (
              <>
                <Database size={14} />
                <span>Offline Backup Store</span>
              </>
            )}
          </div>

          <span className="post-count-pill">
            <strong>{totalBlogs}</strong> {totalBlogs === 1 ? 'Article' : 'Articles'}
          </span>
        </div>

        {/* Right Actions */}
        <div className="navbar-actions">
          <button
            type="button"
            className={`btn-nav-tool ${simulateError ? 'active-danger' : ''}`}
            onClick={onToggleSimulateError}
            title="Toggle simulated Axios REST API error to test error handling UI"
          >
            <AlertTriangle size={15} />
            <span>{simulateError ? 'Stop Error Sim' : 'Simulate API Error'}</span>
          </button>

          <button
            type="button"
            className={`btn-nav-tool ${showApiInspector ? 'active-tool' : ''}`}
            onClick={onToggleApiInspector}
            title="View live Axios CRUD request logs"
          >
            <Activity size={15} />
            <span>API Log</span>
            <span className="log-counter">{apiLogsCount}</span>
          </button>

          <button
            type="button"
            className="btn-icon-only"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Re-fetch blogs via GET /blogs"
          >
            <RefreshCw size={16} className={isRefreshing ? 'spin-anim' : ''} />
          </button>

          <button type="button" className="btn-primary-cta" onClick={onOpenCreate}>
            <Plus size={17} />
            <span>Publish Blog</span>
          </button>
        </div>
      </div>
    </header>
  );
}
