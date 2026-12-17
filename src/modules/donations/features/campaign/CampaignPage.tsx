'use client';

import { Alert, Box, Button, CircularProgress } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useRouter, useParams } from 'next/navigation';
import { PageContainer } from '@/platform/ui/PageContainer';
import { useCampaign } from '@/modules/donations/api/hooks';
import CampaignDetail from './campaign/CampaignDetail';
import { useCampaignDonation } from '@/modules/donations/components/useCampaignDonation';

/** Names the page while there is no campaign title to name it. */
const HIDDEN_SX = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const;

export default function CampaignPage() {
  const routeParams = useParams();
  const id = routeParams.id as string;
  const router = useRouter();

  const campaign = useCampaign(id);
  const product = campaign.data ?? null;
  const loading = campaign.isPending;
  const error = campaign.notFound
    ? 'This campaign could not be found.'
    : campaign.failed
      ? 'We could not load this campaign.'
      : null;

  const donation = useCampaignDonation(id, product);
  const { showCheckout, setShowCheckout } = donation;

  const content = (
    <PageContainer size="page" component="main">
      {!product && <Box component="h1" sx={HIDDEN_SX}>Campaign</Box>}
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => { if (showCheckout) { setShowCheckout(false); } else { router.back(); } }}
          sx={{ color: 'text.secondary' }}
        >
          {showCheckout ? 'Change amount' : 'Back'}
        </Button>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress role="status" aria-label="Loading the campaign" />
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          action={campaign.failed ? (
            <Button color="inherit" size="small" onClick={() => { void campaign.refetch(); }}>Try again</Button>
          ) : undefined}
        >
          {error}
        </Alert>
      )}

      {!loading && product && <CampaignDetail product={product} donation={donation} />}
    </PageContainer>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {content}
    </Box>
  );
}
