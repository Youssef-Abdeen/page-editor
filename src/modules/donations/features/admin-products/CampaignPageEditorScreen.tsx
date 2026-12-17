'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Alert, Box, Button, CircularProgress } from '@mui/material';
import { ArrowBack, SearchOff } from '@mui/icons-material';
import { EmptyState } from '@/platform/ui/EmptyState';
import { PageContainer } from '@/platform/ui/PageContainer';
import { PageHeader } from '@/platform/ui/PageHeader';
import { failedWithoutData } from '@/platform/query/firstLoad';
import { useAdminProducts } from '@/modules/donations/api/adminHooks';
import CampaignPageWorkspace from './campaign-page/CampaignPageWorkspace';
import { PRODUCTS_HREF } from './routes';

/** /admin-panel/products/[id]/page: the campaign page editor for one product, from the admin products list. */
export default function CampaignPageEditorScreen() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === 'string' ? params.id : '';
  const productsQuery = useAdminProducts();
  const failed = failedWithoutData(productsQuery);
  const product = productsQuery.data?.find((p) => p.id === id);

  if (product) return <CampaignPageWorkspace key={product.id} product={product} />;

  const back = (
    <Button component={Link} href={PRODUCTS_HREF} prefetch={false} startIcon={<ArrowBack />} variant="outlined">
      Back to products
    </Button>
  );
  return (
    <PageContainer size="page">
      <PageHeader title="Campaign page" />
      <Box sx={{ mt: 3 }}>
        {failed ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => productsQuery.refetch()}>
                Retry
              </Button>
            }
          >
            Failed to load the campaign. Please try again.
          </Alert>
        ) : productsQuery.data === undefined ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress role="status" aria-label="Loading campaign" />
          </Box>
        ) : (
          <EmptyState
            icon={<SearchOff />}
            title="Campaign not found"
            description="This campaign does not exist or has been removed."
            action={back}
          />
        )}
      </Box>
    </PageContainer>
  );
}
