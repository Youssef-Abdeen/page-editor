import { Alert, Box, Button, Divider, TextField } from '@mui/material';
import type { CampaignDonation } from './useCampaignDonation';

interface GuestAuthSectionProps {
  donation: CampaignDonation;
}

/** Sign in or continue as a guest. The platform opens its sign-in forms here; the demo has no accounts and says so. */
export default function GuestAuthSection({ donation }: GuestAuthSectionProps) {
  const {
    authMode, setAuthMode,
    guestMode, setGuestMode,
    guestEmail, setGuestEmail,
  } = donation;

  return (
    <>
      <Divider sx={{ my: 2 }} />
      {authMode !== null ? (
        <Box>
          <Alert severity="info">Sign-in is not part of this demo.</Alert>
          <Button size="small" onClick={() => setAuthMode(null)} sx={{ mt: 1, color: 'text.secondary' }}>
            ← Back
          </Button>
        </Box>
      ) : guestMode === 'prompt' ? (
        <Box>
          <Button fullWidth variant="outlined" onClick={() => setAuthMode('login')} sx={{ mb: 1 }}>
            Sign in to donate
          </Button>
          <Button fullWidth variant="text" onClick={() => setGuestMode('guest')} sx={{ color: 'text.secondary' }}>
            Continue as guest
          </Button>
        </Box>
      ) : (
        <TextField
          fullWidth
          label="Your Email"
          type="email"
          value={guestEmail}
          onChange={(e) => setGuestEmail(e.target.value)}
          size="small"
          placeholder="you@example.com"
          helperText="Required for your donation receipt"
          sx={{ mb: 1 }}
        />
      )}
    </>
  );
}
