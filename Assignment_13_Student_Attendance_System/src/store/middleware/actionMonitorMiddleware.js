const MAX_LOG_ENTRIES = 150;

let actionHistory = [];
let sequenceCounter = 0;
const subscribers = new Set();

const notifySubscribers = () => {
  const snapshot = [...actionHistory];
  subscribers.forEach((listener) => {
    try {
      listener(snapshot);
    } catch {
      // Ignore listener errors to avoid disrupting Redux dispatch pipeline
    }
  });
};

export const getActionLog = () => [...actionHistory];

export const getActionCount = () => actionHistory.length;

export const getActionLogSnapshot = () => actionHistory;

export const clearActionLog = () => {
  actionHistory = [];
  notifySubscribers();
};

export const subscribeActionMonitor = (listener) => {
  subscribers.add(listener);
  listener([...actionHistory]);
  return () => {
    subscribers.delete(listener);
  };
};

export const subscribeActionMonitorEvents = (listener) => {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
};

const summarizePayload = (action) => {
  if (action.error?.message) {
    return `Error: ${action.error.message}`;
  }
  const payload = action.payload;
  if (payload === undefined) return '—';
  if (payload === null) return 'null';
  if (typeof payload === 'string' || typeof payload === 'number' || typeof payload === 'boolean') {
    return String(payload).slice(0, 90);
  }
  if (Array.isArray(payload)) {
    return `Array(${payload.length} items)`;
  }
  if (typeof payload === 'object') {
    if (payload.meta?.subject && payload.meta?.date) {
      return `${payload.meta.count} records (${payload.meta.subject} · ${payload.meta.date})`;
    }
    if (payload.student?.id) {
      return `${payload.mode || 'save'}: ${payload.student.id} (${payload.student.name})`;
    }
    if (payload.studentId && payload.status) {
      return `${payload.studentId} → ${payload.status} (${payload.subject || 'session'})`;
    }
    if (payload.message) {
      return String(payload.message).slice(0, 90);
    }
    const keys = Object.keys(payload);
    if (keys.length === 0) return '{}';
    const preview = keys
      .slice(0, 3)
      .map((k) => {
        const val = payload[k];
        const formatted =
          typeof val === 'object' && val !== null
            ? Array.isArray(val)
              ? `[${val.length}]`
              : '{…}'
            : String(val);
        return `${k}: ${formatted}`;
      })
      .join(', ');
    return keys.length > 3 ? `{ ${preview}, +${keys.length - 3} }` : `{ ${preview} }`;
  }
  return 'payload';
};

const getLifecycleTag = (type = '') => {
  if (type.endsWith('/pending')) return 'pending';
  if (type.endsWith('/fulfilled')) return 'fulfilled';
  if (type.endsWith('/rejected')) return 'rejected';
  return 'sync';
};

const nowMs = () =>
  typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();

const isTestEnv = () =>
  (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test') ||
  (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test');

/**
 * Custom Redux Middleware: Logs every dispatched action with timestamp,
 * payload metadata, and reducer execution duration to console AND feeds
 * the live Redux Action Monitor Drawer.
 */
export const actionMonitorMiddleware = () => (next) => (action) => {
  if (!action || typeof action.type !== 'string') {
    return next(action);
  }

  const start = nowMs();
  const result = next(action);
  const durationMs = Number((nowMs() - start).toFixed(2));
  const timestamp = new Date().toISOString();

  const entry = {
    id: ++sequenceCounter,
    type: action.type,
    slice: action.type.split('/')[0] || 'root',
    lifecycle: getLifecycleTag(action.type),
    timestamp,
    durationMs,
    payloadSummary: summarizePayload(action),
  };

  actionHistory = [entry, ...actionHistory].slice(0, MAX_LOG_ENTRIES);
  notifySubscribers();

  if (!isTestEnv() && typeof console !== 'undefined' && console.info) {
    console.info(
      `%c[Redux]%c ${entry.type} %c(${entry.durationMs}ms)%c — ${entry.payloadSummary}`,
      'color: #818cf8; font-weight: 700;',
      'color: #f8fafc; font-weight: 600;',
      'color: #10b981;',
      'color: #94a3b8;'
    );
  }

  return result;
};
