import React from 'react';
import Link from 'next/link';
import { Box, Typography, Button, Card, CardContent, Chip, CircularProgress } from '@mui/material';
import { Article, Edit, Delete, PlayArrow } from '@mui/icons-material';
import {
  formatProductMode,
  formatProductPrice,
  productStatusChip,
  statusAction,
} from '@/modules/donations/model/adminProducts';
import type { StripeProduct } from '@/types/api';
import { EMPTY_VALUE } from '@/platform/utils';
import { campaignPageHref } from '../routes';
import { preloadEditDialog } from './preloadDialogs';

interface Props {
  products: StripeProduct[];
  activating: string | null;
  onActivate: (product: StripeProduct) => void;
  onEdit: (product: StripeProduct) => void;
  onDelete: (product: StripeProduct) => void;
}

export default function ProductCards({ products, activating, onActivate, onEdit, onDelete }: Props) {
  return (
    <>
      {products.map((p) => {
        const statusChip = productStatusChip(p.status);
        const action = statusAction(p.status);
        const actionLabel = action === 'reactivate' ? 'Reactivate' : 'Activate';
        return (
          <Card key={p.id} variant="outlined" sx={{ borderColor: 'primary.tint.16' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography id={`product-card-name-${p.id}`} variant="subtitle1" fontWeight={700} sx={{ color: 'primary.dark' }}>{p.name}</Typography>
              {p.description && (
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>{p.description}</Typography>
              )}
              {(p.partner_ids?.length ?? 0) > 0 && (
                <Typography variant="caption" sx={{ color: 'primary.dark', display: 'block' }}>Partner product</Typography>
              )}
              {p.featured && (
                <Chip label="Featured" size="small" sx={{ mt: 0.5, bgcolor: 'primary.tint.12', color: 'primary.dark' }} />
              )}

              <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Account</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'right' }}>{p.account_name ?? EMPTY_VALUE}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Category</Typography>
                  {p.category ? (
                    <Chip label={p.category} size="small" sx={{ bgcolor: 'primary.tint.8', color: 'primary.dark' }} />
                  ) : (
                    <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'right' }}>{EMPTY_VALUE}</Typography>
                  )}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Mode</Typography>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize', textAlign: 'right' }}>
                    {formatProductMode(p)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Price</Typography>
                  <Typography variant="body2" sx={{ textAlign: 'right' }}>
                    {formatProductPrice(p)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Status</Typography>
                  <Chip label={statusChip.label} color={statusChip.color} size="small" sx={{ fontWeight: 600 }} />
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
                {action && (
                  <Button size="small" variant="outlined" color="success"
                    aria-describedby={`product-card-name-${p.id}`}
                    startIcon={activating === p.id ? <CircularProgress size={16} color="inherit" role="status" aria-label={`${actionLabel} in progress`} /> : <PlayArrow fontSize="small" />}
                    onClick={() => onActivate(p)} disabled={activating === p.id}>
                    {actionLabel}
                  </Button>
                )}
                <Button size="small" variant="outlined" startIcon={<Edit fontSize="small" />}
                  aria-describedby={`product-card-name-${p.id}`}
                  onClick={() => onEdit(p)} onMouseEnter={preloadEditDialog} onFocus={preloadEditDialog}
                  color="primary">
                  Edit
                </Button>
                <Button size="small" variant="outlined" startIcon={<Article fontSize="small" />}
                  aria-describedby={`product-card-name-${p.id}`}
                  component={Link} href={campaignPageHref(p.id)} prefetch={false}
                  color="primary">
                  Edit page
                </Button>
                <Button size="small" variant="outlined" color="error" startIcon={<Delete fontSize="small" />}
                  aria-describedby={`product-card-name-${p.id}`}
                  onClick={() => onDelete(p)}>
                  Delete
                </Button>
              </Box>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}
