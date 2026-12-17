'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';

export type ToastSeverity = 'success' | 'info' | 'warning' | 'error';

export interface ToastOptions {
  severity?: ToastSeverity;
  /** Milliseconds before it hides itself. `null` keeps it until dismissed. Default 5000 (8000 for errors). */
  duration?: number | null;
  /** Shown beside the message, e.g. an Undo button. */
  action?: ReactNode;
  /** Called once when the toast hides: timeout, Close, `dismiss`, or removed while still queued. */
  onClose?: () => void;
  /** Distance from the bottom edge (CSS length, or a responsive map), e.g. to clear a sticky action bar on phones. */
  bottomOffset?: string | Record<string, string>;
}

export interface ToastApi {
  /** Queue a toast; returns its id. An identical message already last in the queue is not added twice. */
  show: (message: ReactNode, options?: ToastOptions) => string;
  success: (message: ReactNode, options?: Omit<ToastOptions, 'severity'>) => string;
  info: (message: ReactNode, options?: Omit<ToastOptions, 'severity'>) => string;
  warning: (message: ReactNode, options?: Omit<ToastOptions, 'severity'>) => string;
  error: (message: ReactNode, options?: Omit<ToastOptions, 'severity'>) => string;
  /** Hide one toast by id, or the one on screen when called without an id. */
  dismiss: (id?: string) => void;
}

export interface ToastItem {
  id: string;
  message: ReactNode;
  severity: ToastSeverity;
  duration: number | null;
  action?: ReactNode;
  bottomOffset?: string | Record<string, string>;
}

const DEFAULT_DURATION_MS = 5000;
const ERROR_DURATION_MS = 8000;

// The view (Snackbar, Alert) loads on first use, so the provider adds no MUI to a route's first load.
const loadView = () => import('./ToastView');
const ToastView = dynamic(loadView, { ssr: false });

const ToastContext = createContext<ToastApi | null>(null);

/** The toast API, or null when no `ToastProvider` is mounted. For platform components that may toast. */
export function useOptionalToast(): ToastApi | null {
  return useContext(ToastContext);
}

/** The toast API. Throws when no `ToastProvider` is mounted above. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast must be used inside <ToastProvider>.');
  return api;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Accessible label of the close button. Default "Close". */
  closeLabel?: string;
}

/**
 * One snackbar queue for the whole app: toasts show one at a time, in order.
 * Mount once, inside the theme provider.
 */
export function ToastProvider({ children, closeLabel = 'Close' }: ToastProviderProps) {
  // `closing` is true while the head of the queue plays its exit animation; it is removed when that ends.
  const [{ queue, closing }, setState] = useState<{ queue: ToastItem[]; closing: boolean }>({ queue: [], closing: false });
  const counter = useRef(0);
  // Pending onClose callbacks by toast id; each runs once, then is removed.
  const closeCallbacks = useRef(new Map<string, () => void>());
  const headId = useRef<string | undefined>(undefined);

  const finish = useCallback((id: string | undefined) => {
    if (id === undefined) return;
    const callback = closeCallbacks.current.get(id);
    if (!callback) return;
    closeCallbacks.current.delete(id);
    callback();
  }, []);

  const show = useCallback((message: ReactNode, options: ToastOptions = {}) => {
    const severity = options.severity ?? 'info';
    counter.current += 1;
    const id = `toast-${counter.current}`;
    const duration = options.duration === undefined ? (severity === 'error' ? ERROR_DURATION_MS : DEFAULT_DURATION_MS) : options.duration;
    setState((s) => {
      const last = s.queue[s.queue.length - 1];
      if (last && last.message === message && last.severity === severity) return s;
      if (options.onClose) closeCallbacks.current.set(id, options.onClose);
      return { ...s, queue: [...s.queue, { id, message, severity, duration, action: options.action, bottomOffset: options.bottomOffset }] };
    });
    return id;
  }, []);

  const dismiss = useCallback((id?: string) => {
    finish(id ?? headId.current);
    setState((s) => {
      if (s.queue.length === 0) return s;
      if (id === undefined || id === s.queue[0].id) return { ...s, closing: true };
      return { ...s, queue: s.queue.filter((t) => t.id !== id) };
    });
  }, [finish]);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (message, options) => show(message, { ...options, severity: 'success' }),
      info: (message, options) => show(message, { ...options, severity: 'info' }),
      warning: (message, options) => show(message, { ...options, severity: 'warning' }),
      error: (message, options) => show(message, { ...options, severity: 'error' }),
      dismiss,
    }),
    [show, dismiss],
  );

  // Fetch the view when the browser is idle so the first toast does not wait for the network.
  useEffect(() => {
    const idle = typeof window.requestIdleCallback === 'function';
    const handle = idle ? window.requestIdleCallback(() => void loadView()) : window.setTimeout(() => void loadView(), 2000);
    return () => (idle ? window.cancelIdleCallback(handle) : window.clearTimeout(handle));
  }, []);

  const current = queue[0];
  headId.current = current?.id;

  const handleClose = () => {
    finish(current?.id);
    setState((s) => ({ ...s, closing: true }));
  };

  const handleExited = () => {
    setState((s) => ({ queue: s.queue.slice(1), closing: false }));
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      {current ? <ToastView toast={current} open={!closing} closeLabel={closeLabel} onClose={handleClose} onExited={handleExited} /> : null}
    </ToastContext.Provider>
  );
}
