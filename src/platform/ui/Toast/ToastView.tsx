'use client';

import CloseIcon from '@mui/icons-material/Close';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Snackbar, { type SnackbarCloseReason } from '@mui/material/Snackbar';
import type { SyntheticEvent } from 'react';
import type { ToastItem } from './ToastProvider';

export interface ToastViewProps {
  toast: ToastItem;
  open: boolean;
  closeLabel: string;
  onClose: () => void;
  onExited: () => void;
}

/** The snackbar for the toast at the head of the queue. Loaded on demand by `ToastProvider`. */
export default function ToastView({ toast, open, closeLabel, onClose, onExited }: ToastViewProps) {
  const handleClose = (_event?: Event | SyntheticEvent, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') return;
    onClose();
  };
  return (
    <Snackbar
      key={toast.id}
      open={open}
      autoHideDuration={toast.duration}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={toast.bottomOffset === undefined ? undefined : { bottom: toast.bottomOffset }}
      slotProps={{ transition: { onExited } }}
    >
      <Alert
        severity={toast.severity}
        variant="filled"
        action={
          <>
            {toast.action}
            <IconButton size="small" color="inherit" aria-label={closeLabel} onClick={() => onClose()}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </>
        }
      >
        {toast.message}
      </Alert>
    </Snackbar>
  );
}
