const listeners = new Set();
let toastCounter = 0;

export function emitToast({ title, description = '', variant = 'info', duration = 3200 }) {
  toastCounter += 1;
  const toast = {
    id: `toast-${toastCounter}-${Date.now()}`,
    title,
    description,
    variant,
    duration,
  };
  listeners.forEach((listener) => listener(toast));
  return toast.id;
}

export function subscribeToasts(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
