import { Alert, Paper } from '@mui/material';
import type { StripeProduct } from '@/types/api';
import { resolveMediaUrl } from '@/modules/donations/model/media';
import CampaignInfo from '@/modules/donations/components/campaign-page/CampaignInfo';
import CampaignLayout from '@/modules/donations/components/campaign-page/CampaignLayout';
import DonationCard from '@/modules/donations/components/DonationCard';
import type { CampaignDonation } from '@/modules/donations/components/useCampaignDonation';

interface CampaignDetailProps {
  product: StripeProduct;
  donation: CampaignDonation;
}

/** Banner, campaign info (left) and the donation widget (right). */
export default function CampaignDetail({ product, donation }: CampaignDetailProps) {
  return (
    <CampaignLayout
      banner={resolveMediaUrl(product.banner_image_key)}
      bannerAlt={product.name}
      info={<CampaignInfo product={product} />}
      aside={donation.showCheckout ? (
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderColor: 'primary.tint.16' }}>
          <Alert severity="info">The Stripe payment step opens here on the platform. This demo takes no payments.</Alert>
        </Paper>
      ) : (
        <DonationCard donation={donation} />
      )}
    />
  );
}
