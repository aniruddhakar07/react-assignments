import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { subscribeToasts } from '../utils/toastBus';

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timerId = timersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    const unsubscribe = subscribeToasts((toast) => {
      setToasts((prev) => {
        if (prev.length >= 4) {
          const evicted = prev.slice(0, prev.length - 3);
          evicted.forEach((oldToast) => {
            const oldTimer = timers.get(oldToast.id);
            if (oldTimer !== undefined) {
              window.clearTimeout(oldTimer);
              timers.delete(oldToast.id);
            }
          });
        }
        return [...prev.slice(-3), toast];
      });

      const timerId = window.setTimeout(() => {
        timers.delete(toast.id);
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, toast.duration || 3200);
      timers.set(toast.id, timerId);
    });

    return () => {
      unsubscribe();
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-host" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-card toast-${toast.variant}`}>
          <div className="toast-icon">
            {toast.variant === 'success' ? (
              <CheckCircle2 size={17} />
            ) : toast.variant === 'error' ? (
              <AlertCircle size={17} />
            ) : (
              <Info size={17} />
            )}
          </div>
          <div className="toast-body">
            <strong>{toast.title}</strong>
            {toast.description && <p>{toast.description}</p>}
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
