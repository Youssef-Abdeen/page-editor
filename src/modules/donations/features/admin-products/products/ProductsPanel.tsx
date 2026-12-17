import React from 'react';
import { Box, Typography, Paper, CircularProgress } from '@mui/material';
import { Inventory } from '@mui/icons-material';
import { emptyFilterMessage, type ProductStatusFilter } from '@/modules/donations/model/adminProducts';
import type { StripeProduct } from '@/types/api';
import ProductsTable from './ProductsTable';
import ProductCards from './ProductCards';

interface Props {
  loading: boolean;
  failed: boolean;
  /** All products, before the status filter. */
  total: number;
  /** The products that pass the status filter. */
  products: StripeProduct[];
  statusFilter: ProductStatusFilter;
  activating: string | null;
  onActivate: (product: StripeProduct) => void;
  onEdit: (product: StripeProduct) => void;
  onDelete: (product: StripeProduct) => void;
}

export default function ProductsPanel({ loading, failed, total, products, statusFilter, activating, onActivate, onEdit, onDelete }: Props) {
  return (
    <Paper variant="outlined" sx={{ borderColor: 'primary.tint.12', overflow: 'hidden' }}>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress role="status" aria-label="Loading products" />
        </Box>
      ) : failed ? null : total === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Inventory fontSize="large" aria-hidden sx={{ color: 'primary.tint.24', mb: 1 }} />
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>No products yet</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>Create your first campaign product to get started</Typography>
        </Box>
      ) : products.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>{emptyFilterMessage(statusFilter)}</Typography>
        </Box>
      ) : (
        <>
          {/* Desktop Table View */}
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <ProductsTable products={products} activating={activating} onActivate={onActivate} onEdit={onEdit} onDelete={onDelete} />
          </Box>

          {/* Mobile Card View */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 2, p: 2 }}>
            <ProductCards products={products} activating={activating} onActivate={onActivate} onEdit={onEdit} onDelete={onDelete} />
          </Box>
        </>
      )}
    </Paper>
  );
}
