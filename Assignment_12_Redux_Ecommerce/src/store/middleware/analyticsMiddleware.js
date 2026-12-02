const MAX_LOG_ENTRIES = 100;

let actionLogEntries = [];
let logIdCounter = 0;
let totalDispatchedCount = 0;
let totalFulfilledCount = 0;
let totalRejectedCount = 0;
let totalDurationMs = 0;
const subscribers = new Set();

function nowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function classifyActionStatus(actionType) {
  if (typeof actionType !== 'string') return 'sync';
  if (actionType.endsWith('/pending')) return 'pending';
  if (actionType.endsWith('/fulfilled')) return 'fulfilled';
  if (actionType.endsWith('/rejected')) return 'rejected';
  return 'sync';
}

function summarizePayload(payload) {
  if (payload === undefined) return 'undefined';
  if (payload === null) return 'null';
  if (Array.isArray(payload)) {
    return `Array(${payload.length})`;
  }
  if (typeof payload === 'object') {
    try {
      const json = JSON.stringify(payload);
      return json.length > 220 ? `${json.slice(0, 220)}…` : json;
    } catch {
      return '[Object]';
    }
  }
  return String(payload);
}

export function getActionLogStats() {
  return {
    totalCount: totalDispatchedCount,
    bufferedCount: actionLogEntries.length,
    fulfilledCount: totalFulfilledCount,
    rejectedCount: totalRejectedCount,
    avgMs:
      totalDispatchedCount > 0
        ? (totalDurationMs / totalDispatchedCount).toFixed(2)
        : '0.00',
  };
}

function notifySubscribers() {
  const snapshot = [...actionLogEntries];
  const stats = getActionLogStats();
  subscribers.forEach((listener) => listener(snapshot, stats));
}

export function getActionLogs() {
  return [...actionLogEntries];
}

export function clearActionLogs() {
  actionLogEntries = [];
  totalDispatchedCount = 0;
  totalFulfilledCount = 0;
  totalRejectedCount = 0;
  totalDurationMs = 0;
  notifySubscribers();
}

export function subscribeActionLog(listener) {
  subscribers.add(listener);
  listener(getActionLogs(), getActionLogStats());
  return () => subscribers.delete(listener);
}

/**
 * Custom Redux Middleware: analyticsMiddleware
 * Intercepts every dispatched action, records lifecycle status (sync/pending/fulfilled/rejected),
 * measures execution latency in milliseconds, logs to the browser console, and publishes
 * live entries to the in-app Redux Action Logger Drawer.
 */
export const analyticsMiddleware = () => (next) => (action) => {
  if (!action || typeof action.type !== 'string') {
    return next(action);
  }

  const start = nowMs();
  const result = next(action);
  const durationMs = Number((nowMs() - start).toFixed(2));

  const status = classifyActionStatus(action.type);
  const slice = action.type.includes('/') ? action.type.split('/')[0] : 'app';

  logIdCounter += 1;
  totalDispatchedCount += 1;
  totalDurationMs += durationMs;
  if (status === 'fulfilled') totalFulfilledCount += 1;
  if (status === 'rejected') totalRejectedCount += 1;

  const entry = {
    id: `act-${logIdCounter}`,
    type: action.type,
    slice,
    status,
    timestamp: new Date().toISOString(),
    durationMs,
    payloadPreview: summarizePayload(action.payload),
    error:
      status === 'rejected'
        ? action.payload || action.error?.message || 'Action rejected'
        : null,
  };

  actionLogEntries = [entry, ...actionLogEntries].slice(0, MAX_LOG_ENTRIES);
  notifySubscribers();

  if (typeof console !== 'undefined' && typeof console.debug === 'function') {
    const badge = `[RTK ${status.toUpperCase()}]`;
    console.debug(`${badge} ${action.type} (${durationMs}ms)`, {
      payload: action.payload,
      error: entry.error,
    });
  }

  return result;
};
