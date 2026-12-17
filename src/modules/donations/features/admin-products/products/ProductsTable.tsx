import React from 'react';
import Link from 'next/link';
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  CircularProgress,
  Tooltip,
} from '@mui/material';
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

export default function ProductsTable({ products, activating, onActivate, onEdit, onDelete }: Props) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: 'primary.tint.4' }}>
            {['Name', 'Account', 'Category', 'Mode', 'Price', 'Status', 'Actions'].map((h) => (
              <TableCell key={h} sx={{ typography: 'label', color: 'primary.dark', py: 1.5 }}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {products.map((p) => {
            const statusChip = productStatusChip(p.status);
            const action = statusAction(p.status);
            const actionLabel = action === 'reactivate' ? 'Reactivate' : 'Activate';
            return (
              <TableRow key={p.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                <TableCell component="th" scope="row" sx={{ fontWeight: 'inherit' }}>
                  <Typography id={`product-name-${p.id}`} variant="body2" sx={{ fontWeight: 600, color: 'primary.dark' }}>{p.name}</Typography>
                  {p.description && (
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>{p.description}</Typography>
                  )}
                  {(p.partner_ids?.length ?? 0) > 0 && (
                    <Typography variant="caption" sx={{ color: 'text.brand', display: 'block' }}>Partner product</Typography>
                  )}
                  {p.featured && (
                    <Chip label="Featured" size="small" sx={{ mt: 0.5, bgcolor: 'primary.tint.12', color: 'primary.dark' }} />
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>{p.account_name ?? EMPTY_VALUE}</Typography>
                </TableCell>
                <TableCell>
                  {p.category ? (
                    <Chip label={p.category} size="small" sx={{ bgcolor: 'primary.tint.8', color: 'primary.dark' }} />
                  ) : (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>{EMPTY_VALUE}</Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {formatProductMode(p)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatProductPrice(p)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={statusChip.label} color={statusChip.color} size="small" sx={{ fontWeight: 600 }} />
                </TableCell>
                <TableCell>
                  {action && (
                    <Tooltip title={actionLabel}>
                      <span>
                        <IconButton size="small" aria-label={`${actionLabel} ${p.name}`} onClick={() => onActivate(p)} disabled={activating === p.id} sx={{ color: 'success.dark' }}>
                          {activating === p.id ? <CircularProgress size={16} color="inherit" role="status" aria-label={`${actionLabel} in progress`} /> : <PlayArrow fontSize="small" />}
                        </IconButton>
                      </span>
                    </Tooltip>
                  )}
                  <Tooltip title="Edit">
                    <IconButton size="small" aria-label={`Edit ${p.name}`} onClick={() => onEdit(p)} onMouseEnter={preloadEditDialog} onFocus={preloadEditDialog} sx={{ color: 'primary.dark' }}>
                      <Edit fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit page">
                    <IconButton size="small" component={Link} href={campaignPageHref(p.id)} prefetch={false} aria-label={`Edit page ${p.name}`} sx={{ color: 'primary.dark' }}>
                      <Article fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" aria-label={`Delete ${p.name}`} onClick={() => onDelete(p)} sx={{ color: 'error.dark' }}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
