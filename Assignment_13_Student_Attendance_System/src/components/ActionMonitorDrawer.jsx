import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Clock, Search, Trash2, X } from 'lucide-react';
import {
  clearActionLog,
  getActionLog,
  subscribeActionMonitor,
} from '../store/middleware/actionMonitorMiddleware';

const SLICE_FILTERS = ['ALL', 'students', 'attendance', 'subjects', 'filters'];

const formatLocalTime = (isoTimestamp) => {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return String(isoTimestamp || '');
  return parsed.toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

export const ActionMonitorDrawer = ({ onClose }) => {
  const [actions, setActions] = useState(() => getActionLog());
  const [sliceFilter, setSliceFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    return subscribeActionMonitor(setActions);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const visibleActions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return actions.filter((entry) => {
      if (sliceFilter !== 'ALL' && entry.slice !== sliceFilter) return false;
      if (q) {
        const hay = `${entry.type} ${entry.payloadSummary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [actions, sliceFilter, search]);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="action-drawer glass-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Redux Action Monitor"
      >
        <div className="drawer-header">
          <div className="drawer-title-group">
            <span className="chart-icon icon-indigo">
              <Activity size={17} />
            </span>
            <div>
              <h3>Redux Action Monitor</h3>
              <p>Live stream from custom <code className="mono">actionMonitorMiddleware</code></p>
            </div>
          </div>
          <div className="drawer-header-btns">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={clearActionLog}
              disabled={actions.length === 0}
            >
              <Trash2 size={14} />
              <span>Clear</span>
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close drawer">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="drawer-controls">
          <div className="input-with-icon">
            <Search size={14} className="input-icon" />
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Filter action type or payload..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="slice-pills">
            {SLICE_FILTERS.map((slice) => (
              <button
                key={slice}
                type="button"
                className={`slice-pill mono ${sliceFilter === slice ? 'active' : ''}`}
                onClick={() => setSliceFilter(slice)}
              >
                {slice}
              </button>
            ))}
          </div>
        </div>

        <div className="drawer-list">
          {visibleActions.length === 0 ? (
            <div className="drawer-empty">
              <p>No Redux actions captured yet for this filter.</p>
              <span>Interact with tabs, students, or attendance to observe live dispatches.</span>
            </div>
          ) : (
            visibleActions.map((entry) => (
              <div key={entry.id} className={`action-log-item lifecycle-${entry.lifecycle}`}>
                <div className="action-log-top">
                  <span className="action-seq mono">#{entry.id}</span>
                  <span className="action-type mono">{entry.type}</span>
                  <span className={`lifecycle-badge mono badge-${entry.lifecycle}`}>
                    {entry.lifecycle}
                  </span>
                </div>
                <div className="action-payload mono">{entry.payloadSummary}</div>
                <div className="action-log-meta mono">
                  <span>
                    <Clock size={11} /> {entry.durationMs}ms
                  </span>
                  <span>{formatLocalTime(entry.timestamp)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};

export default ActionMonitorDrawer;
