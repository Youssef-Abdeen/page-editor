import React from 'react';
import { Dialog, DialogTitle, IconButton } from '@mui/material';
import { Close } from '@mui/icons-material';
import type { ProductActions } from './useProductActions';
import EditProductBody from './EditProductBody';

export interface EditBodyProps {
  edit: ProductActions['edit'];
  bannerUploading: boolean;
}

interface Props extends EditBodyProps {
  isMobile: boolean;
}

export default function EditProductDialog({ isMobile, ...body }: Props) {
  const { edit } = body;
  return (
    <Dialog aria-labelledby="edit-product-title" open={!!edit.product} onClose={() => edit.setProduct(null)} maxWidth="md" fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ fontWeight: 700, color: 'primary.dark', pb: 1 }}>
        <span id="edit-product-title">Edit Product</span>
        <IconButton aria-label="Close" onClick={() => edit.setProduct(null)} sx={{ position: 'absolute', right: 12, top: 12 }}><Close /></IconButton>
      </DialogTitle>

      <EditProductBody {...body} />
    </Dialog>
  );
}
