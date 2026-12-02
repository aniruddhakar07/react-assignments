import { useState, useEffect } from 'react';

/**
 * Custom debounce hook that delays updating the debounced value until after
 * `delay` milliseconds have elapsed since the last change to `value`.
 * Also exposes `isDebouncing` for real-time search telemetry feedback.
 *
 * @param {any} value - The rapidly changing input value
 * @param {number} delay - Debounce delay in milliseconds (default 450ms)
 * @returns {{ debouncedValue: any, isDebouncing: boolean }}
 */
export function useDebounce(value, delay = 450) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const [isDebouncing, setIsDebouncing] = useState(false);

  useEffect(() => {
    if (value === debouncedValue) {
      setIsDebouncing(false);
      return;
    }

    setIsDebouncing(true);
    const timer = setTimeout(() => {
      setDebouncedValue(value);
      setIsDebouncing(false);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay, debouncedValue]);

  return { debouncedValue, isDebouncing };
}
