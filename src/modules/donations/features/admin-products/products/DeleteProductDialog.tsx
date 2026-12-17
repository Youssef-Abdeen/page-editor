import React from 'react';
import { Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress } from '@mui/material';
import type { ProductActions } from './useProductActions';

export function DeleteProductDialog({ remove }: { remove: ProductActions['remove'] }) {
  const { product, busy: deleting } = remove;
  return (
    <Dialog aria-labelledby="delete-product-title" open={!!product} onClose={() => remove.setProduct(null)} maxWidth="xs" fullWidth>
      <DialogTitle id="delete-product-title" sx={{ fontWeight: 700, color: 'text.error' }}>Delete Product</DialogTitle>
      <DialogContent>
        <Typography variant="body2">
          Are you sure you want to delete <strong>{product?.name}</strong>?
          It becomes inactive and leaves the public page. You can reactivate it from the Inactive filter.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={() => remove.setProduct(null)} sx={{ color: 'text.secondary' }}>Cancel</Button>
        <Button variant="contained" color="error" onClick={remove.submit} disabled={deleting}
          startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{ fontWeight: 600 }}>
          {deleting ? 'Deleting…' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
