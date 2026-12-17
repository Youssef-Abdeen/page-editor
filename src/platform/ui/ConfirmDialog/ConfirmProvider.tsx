'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmDialogProps['tone'];
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

/**
 * `const confirm = useConfirm(); if (await confirm({ title: 'Delete?' })) remove();`
 *
 * Resolves `true` on confirm and `false` on cancel, Escape or backdrop click.
 * Asking again while a dialog is open resolves the earlier question `false`.
 * Throws when no `ConfirmProvider` is mounted above.
 */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used inside <ConfirmProvider>.');
  return confirm;
}

export interface ConfirmProviderProps {
  children: ReactNode;
  /** Default button labels, so an app (or a language) sets them once. */
  confirmLabel?: string;
  cancelLabel?: string;
}

/** Hosts the one dialog behind `useConfirm()`. Mount once, inside the theme provider. */
export function ConfirmProvider({ children, confirmLabel, cancelLabel }: ConfirmProviderProps) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [open, setOpen] = useState(false);
  const resolver = useRef<((answer: boolean) => void) | null>(null);

  const settle = useCallback((answer: boolean) => {
    resolver.current?.(answer);
    resolver.current = null;
  }, []);

  const confirm = useCallback<ConfirmFn>(
    (next) => {
      settle(false);
      setOptions(next);
      setOpen(true);
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
      });
    },
    [settle],
  );

  // A provider that unmounts with a question open must not leave its caller waiting forever.
  useEffect(() => () => settle(false), [settle]);

  const answer = (value: boolean) => {
    setOpen(false);
    settle(value);
  };

  const dialogLabels = useMemo(
    () => ({ confirmLabel: options?.confirmLabel ?? confirmLabel, cancelLabel: options?.cancelLabel ?? cancelLabel }),
    [options, confirmLabel, cancelLabel],
  );

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmDialog
        open={open}
        title={options?.title}
        description={options?.description}
        tone={options?.tone}
        {...dialogLabels}
        onConfirm={() => answer(true)}
        onCancel={() => answer(false)}
        // Keep the text on screen while the dialog fades out.
        onExited={() => setOptions(null)}
      />
    </ConfirmContext.Provider>
  );
}
