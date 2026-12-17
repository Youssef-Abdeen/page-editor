'use client';

import Link from 'next/link';
import { Alert, Box, Button, List, ListItemButton, ListItemText, Paper } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { PageContainer } from '@/platform/ui/PageContainer';
import { PageHeader } from '@/platform/ui/PageHeader';
import { useAdminProducts } from '@/modules/donations/api/adminHooks';
import { PRODUCTS_HREF } from '@/modules/donations/features/admin-products/routes';

/** Demo only: links to the public pages of the active campaigns. The platform has its donate flow here. */
export default function PublicCampaigns() {
  const products = useAdminProducts();
  const active = products.data?.filter((p) => p.status === 'active') ?? [];
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <PageContainer size="form" component="main">
        <PageHeader
          title="Public pages"
          subtitle="Active campaigns, as visitors see them"
          actions={<Button component={Link} href={PRODUCTS_HREF} startIcon={<ArrowBack />}>Back to the admin panel</Button>}
        />
        {products.isError && <Alert severity="error">The campaigns could not be loaded.</Alert>}
        {active.length > 0 && (
          <Paper variant="outlined">
            <List>
              {active.map((p) => (
                <ListItemButton key={p.id} component={Link} href={`/donate/${encodeURIComponent(p.id)}`}>
                  <ListItemText primary={p.name} secondary={p.description} />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        )}
      </PageContainer>
    </Box>
  );
}
