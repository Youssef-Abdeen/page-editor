'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Stack, Button, Alert, ToggleButton, ToggleButtonGroup, useTheme, useMediaQuery } from '@mui/material';
import { Add } from '@mui/icons-material';
import { PageHeader } from '@/platform/ui/PageHeader';
import { useToast } from '@/platform/ui/Toast';
import { useAdminProducts } from '@/modules/donations/api/adminHooks';
import { filterProductsByStatus, PRODUCT_STATUS_FILTERS, type ProductStatusFilter } from '@/modules/donations/model/adminProducts';
import ProductsPanel from './products/ProductsPanel';
import { DeleteProductDialog } from './products/DeleteProductDialog';
import { useProductActions } from './products/useProductActions';
import { loadCreateDialog, loadEditDialog, preloadCreateDialog } from './products/preloadDialogs';
import { useProductFilterUrl } from './products/useProductFilterUrl';
import { failedWithoutData } from '@/platform/query/firstLoad';
import { useMountedOnce } from '@/platform/ui/useMountedOnce';
import { campaignPageHref } from './routes';

const CreateProductDialog = dynamic(loadCreateDialog, { ssr: false });
const EditProductDialog = dynamic(loadEditDialog, { ssr: false });

/** The admin product list: where a campaign is created, gets its banner, and is opened in the page editor. */
export default function ProductsTab() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const productsQuery = useAdminProducts();
  const products = productsQuery.data ?? [];
  const [statusFilter, setStatusFilter] = useProductFilterUrl();
  const shownProducts = filterProductsByStatus(products, statusFilter);
  const productsFailed = failedWithoutData(productsQuery);
  const loading = productsQuery.data === undefined && !productsFailed;

  const toast = useToast();
  const showSnackbar = (message: string, severity: 'success' | 'error' = 'success') => toast.show(message, { severity });

  const product = useProductActions(showSnackbar, (productId) =>
    toast.success('Product created successfully', {
      duration: 10000,
      action: (
        <Button component={Link} href={campaignPageHref(productId)} prefetch={false} color="inherit" size="small">
          Design its page
        </Button>
      ),
    }),
  );

  const createMounted = useMountedOnce(product.create.open);
  const editMounted = useMountedOnce(!!product.edit.product);

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Products"
        subtitle="Manage campaign products"
        actions={
          <Button
            variant="contained" startIcon={<Add />}
            onClick={product.create.start}
            onMouseEnter={preloadCreateDialog}
            onFocus={preloadCreateDialog}
          >
            New Product
          </Button>
        }
      />

      {!loading && !productsFailed && products.length > 0 && (
        <ToggleButtonGroup
          exclusive
          size="small"
          value={statusFilter}
          onChange={(_, next: ProductStatusFilter | null) => { if (next) setStatusFilter(next); }}
          aria-label="Filter products by status"
          sx={{ alignSelf: 'flex-start' }}
        >
          {PRODUCT_STATUS_FILTERS.map((f) => (
            <ToggleButton key={f.value} value={f.value}>{f.label}</ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}

      {productsFailed && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => productsQuery.refetch()}>
              Retry
            </Button>
          }
        >
          Failed to load products. Please try again.
        </Alert>
      )}

      <ProductsPanel
        loading={loading}
        failed={productsFailed}
        total={products.length}
        products={shownProducts}
        statusFilter={statusFilter}
        activating={product.activating}
        onActivate={product.activate}
        onEdit={product.edit.start}
        onDelete={product.remove.setProduct}
      />

      {createMounted && <CreateProductDialog create={product.create} bannerUploading={product.bannerUploading} isMobile={isMobile} />}
      {editMounted && <EditProductDialog edit={product.edit} bannerUploading={product.bannerUploading} isMobile={isMobile} />}
      <DeleteProductDialog remove={product.remove} />
    </Stack>
  );
}
