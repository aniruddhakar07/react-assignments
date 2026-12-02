import React from 'react';
import { Terminal, Trash2, X, Server } from 'lucide-react';
import { API_BASE_URL } from '../api/blogApi';

export default function ApiInspectorDrawer({
  isOpen,
  onClose,
  logs,
  onClearLogs,
  apiMode
}) {
  if (!isOpen) return null;

  return (
    <section className="api-inspector-banner" aria-label="Axios REST API Telemetry Log">
      <div className="api-inspector-header">
        <div className="api-inspector-title">
          <Terminal size={16} className="text-accent" />
          <span>Axios HTTP Interceptor Log</span>
          <code className="endpoint-badge">{API_BASE_URL}/blogs</code>
          <span className="mode-tag">
            Mode: {apiMode === 'live' ? 'Live JSON Server' : 'Local Fallback Store'}
          </span>
        </div>

        <div className="api-inspector-actions">
          <button
            type="button"
            className="btn-xs-outline"
            onClick={onClearLogs}
            disabled={logs.length === 0}
          >
            <Trash2 size={13} />
            <span>Clear Log</span>
          </button>
          <button type="button" className="btn-xs-close" onClick={onClose}>
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="api-log-list">
        {logs.length === 0 ? (
          <div className="api-log-empty">
            <Server size={15} />
            <span>No Axios requests recorded in this session yet. Perform a CRUD action to inspect traffic.</span>
          </div>
        ) : (
          logs.map((item) => (
            <div
              key={item.id}
              className={`api-log-row ${item.ok ? 'log-ok' : 'log-fail'}`}
            >
              <span className={`http-method method-${item.method.toLowerCase()}`}>
                {item.method}
              </span>
              <code className="http-endpoint">
                {API_BASE_URL}
                {item.endpoint}
              </code>
              <span className={`http-status ${item.ok ? 'status-200' : 'status-500'}`}>
                {item.status} {item.statusText}
              </span>
              <span className="http-latency">{item.durationMs} ms</span>
              <span className="http-time">{item.timestamp}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
