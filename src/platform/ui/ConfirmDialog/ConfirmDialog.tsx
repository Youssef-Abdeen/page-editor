'use client';

import { useId, type ReactNode } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

export interface ConfirmDialogProps {
  open: boolean;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger` colours the confirm button as destructive. Default `default`. */
  tone?: 'default' | 'danger';
  /** Disables both buttons while the confirmed action runs. */
  loading?: boolean;
  onConfirm: () => void;
  /** Called for the Cancel button, Escape and a backdrop click. */
  onCancel: () => void;
  /** Called after the exit animation; `useConfirm` clears its options here. */
  onExited?: () => void;
}

/**
 * A small yes / no dialog. Controlled: use it directly when the confirm step
 * needs state of its own (a spinner while a mutation runs); otherwise prefer
 * `useConfirm()`, which wraps it in a promise.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  loading = false,
  onConfirm,
  onCancel,
  onExited,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onCancel}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      slotProps={{ transition: { onExited } }}
    >
      <DialogTitle id={titleId} component="h2">
        {title}
      </DialogTitle>
      {description ? (
        <DialogContent>
          <DialogContentText id={descriptionId}>{description}</DialogContentText>
        </DialogContent>
      ) : null}
      <DialogActions>
        <Button variant="text" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          disabled={loading}
          autoFocus
          // The theme's error button is error.dark with white text and a darker hover.
          color={tone === 'danger' ? 'error' : 'primary'}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
