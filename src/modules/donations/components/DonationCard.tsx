import { Box, Button, Paper, Typography } from '@mui/material';
import { ArrowForward, Favorite } from '@mui/icons-material';
import ChoiceButtons from './ChoiceButtons';
import StepHeader from './StepHeader';
import { campaignButtonLabel } from '@/modules/donations/model/checkout';
import AmountPicker from './AmountPicker';
import GuestAuthSection from './GuestAuthSection';
import type { CampaignDonation } from './useCampaignDonation';

interface DonationCardProps {
  donation: CampaignDonation;
}

const MODES = [
  { value: 'payment', label: 'One-time' },
  { value: 'subscription', label: 'Recurring' },
] as const;

const INTERVALS = [
  { value: 'month', label: 'Monthly' },
  { value: 'week', label: 'Weekly' },
  { value: 'year', label: 'Yearly' },
] as const;

/** The "Make a Donation" card: mode, interval, amount, auth and the proceed button. */
export default function DonationCard({ donation }: DonationCardProps) {
  const {
    user,
    selectedAmount, setSelectedAmount,
    customAmount, setCustomAmount,
    guestMode, setShowCheckout,
    donationMode, setDonationMode,
    donationInterval, setDonationInterval,
    resolvedAmount, amountValid, canProceed,
    isRecurring, freqLabel,
  } = donation;

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 }, borderColor: 'primary.tint.16' }}>
      <Box sx={{ mb: 2 }}>
        <StepHeader icon={<Favorite fontSize="small" />} title="Make a Donation" subtitle="Secure · Encrypted · Receipted" />
      </Box>

      <Box sx={{ mb: 2 }}>
        <ChoiceButtons label="Donation type" options={MODES} value={donationMode} onChange={setDonationMode} />
      </Box>

      {isRecurring && (
        <Box sx={{ mb: 2 }}>
          <ChoiceButtons label="Billing interval" options={INTERVALS} value={donationInterval} onChange={setDonationInterval} />
        </Box>
      )}

      <AmountPicker
        selectedAmount={selectedAmount} setSelectedAmount={setSelectedAmount}
        customAmount={customAmount} setCustomAmount={setCustomAmount}
      />

      {/* Auth section for unauthenticated users */}
      {!user && <GuestAuthSection donation={donation} />}

      <Button
        fullWidth
        variant="contained"
        size="large"
        disabled={!canProceed}
        endIcon={<ArrowForward />}
        onClick={() => setShowCheckout(true)}
      >
        {campaignButtonLabel({
          canProceed,
          amountValid,
          signedIn: !!user,
          guestMode,
          amount: resolvedAmount,
          frequencyName: freqLabel,
        })}
      </Button>

      <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 1.5, color: 'text.secondary' }}>
        Powered by Stripe · 256-bit SSL encryption
      </Typography>
    </Paper>
  );
}
