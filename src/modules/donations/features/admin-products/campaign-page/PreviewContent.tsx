import React from 'react';
import type { Block } from '@blocknote/core';
import { Box } from '@mui/material';
import { PageContainer } from '@/platform/ui/PageContainer';
import CampaignInfo, { type CampaignInfoData } from '@/modules/donations/components/campaign-page/CampaignInfo';
import CampaignLayout from '@/modules/donations/components/campaign-page/CampaignLayout';
import { campaignFrequencyLabel } from '@/modules/donations/model/checkout';
import DonationCard from '@/modules/donations/components/DonationCard';
import type { CampaignDonation } from '@/modules/donations/components/useCampaignDonation';

export interface PreviewData {
  name: string;
  shortDescription: string;
  bannerPreview: string | null;
  goal?: number;
  totalRaised?: number;
  donorCount?: number;
  highestDonation?: number;
}

/** The form values as the public page's product fields (amounts back in cents). */
function previewProduct(previewData: PreviewData, blocks: Block[]): CampaignInfoData {
  const cents = (dollars: number | undefined) => Math.round((dollars ?? 0) * 100);
  return {
    name: previewData.name || 'Campaign Title',
    description: previewData.shortDescription || null,
    long_description: blocks.length ? JSON.stringify(blocks) : null,
    goal: cents(previewData.goal) || null,
    total_raised: cents(previewData.totalRaised),
    donor_count: previewData.donorCount ?? 0,
    highest_donation: cents(previewData.highestDonation),
  };
}

const noop = () => {};

/**
 * The donation card's state as a visitor first sees it (signed out, no amount yet), fixed: every
 * setter does nothing, so the card cannot open the sign-in forms or start a payment, and makes no
 * request.
 */
const PREVIEW_DONATION: CampaignDonation = {
  user: null,
  selectedAmount: null, setSelectedAmount: noop,
  customAmount: '', setCustomAmount: noop,
  checkoutFailed: false, setCheckoutFailed: noop,
  checkoutAttempt: 0, setCheckoutAttempt: noop,
  guestEmail: '', setGuestEmail: noop,
  guestMode: 'prompt', setGuestMode: noop,
  authMode: null, setAuthMode: noop,
  registeredEmail: '', setRegisteredEmail: noop,
  showCheckout: false, setShowCheckout: noop,
  donationMode: 'payment', setDonationMode: noop,
  donationInterval: 'month', setDonationInterval: noop,
  resolvedAmount: null, amountValid: false, canProceed: false,
  donorEmail: '', isRecurring: false, freqLabel: campaignFrequencyLabel('payment', 'month'), customPrice: null,
};

/**
 * The campaign page as a visitor sees it: the public page's layout, left column and content renderer,
 * with the public page's donation card on the right, inert (read-only: no focus, no clicks).
 */
export default function PreviewContent({ blocks, previewData }: { blocks: Block[]; previewData: PreviewData }) {
  const product = previewProduct(previewData, blocks);
  return (
    <PageContainer size="page">
      <CampaignLayout
        banner={previewData.bannerPreview}
        bannerAlt={product.name}
        info={<CampaignInfo product={product} />}
        aside={<Box inert><DonationCard donation={PREVIEW_DONATION} /></Box>}
      />
    </PageContainer>
  );
}
