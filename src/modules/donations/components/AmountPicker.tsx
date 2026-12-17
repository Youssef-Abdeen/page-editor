import { Box, InputAdornment, TextField, Typography } from '@mui/material';
import { AMOUNT_OPTIONS } from '@/modules/donations/components/amountOptions';
import ChoiceButtons from '@/modules/donations/components/ChoiceButtons';
import { MAX_DONATION, MIN_DONATION, customAmountError } from '@/modules/donations/model/amount';

interface AmountPickerProps {
  selectedAmount: number | null;
  setSelectedAmount: (v: number | null) => void;
  customAmount: string;
  setCustomAmount: (v: string) => void;
}

const LABEL_ID = 'campaign-amount-label';

/** Preset amounts and the custom amount field. */
export default function AmountPicker({ selectedAmount, setSelectedAmount, customAmount, setCustomAmount }: AmountPickerProps) {
  return (
    <>
      <Typography id={LABEL_ID} variant="label" sx={{ display: 'block', color: 'text.secondary', mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Select Amount
      </Typography>
      <Box sx={{ mb: 1.5 }}>
        <ChoiceButtons
          labelledBy={LABEL_ID}
          options={AMOUNT_OPTIONS}
          value={customAmount === '' ? selectedAmount : null}
          onChange={(amount) => { setSelectedAmount(amount); setCustomAmount(''); }}
          columns={{ xs: 2, sm: 4 }}
        />
      </Box>

      <TextField
        fullWidth
        label="Custom Amount"
        type="number"
        value={customAmount}
        onChange={(e) => { setCustomAmount(e.target.value); setSelectedAmount(null); }}
        placeholder="Enter any amount"
        size="small"
        error={customAmountError(customAmount) !== null}
        helperText={customAmountError(customAmount)}
        slotProps={{
          htmlInput: { min: MIN_DONATION, max: MAX_DONATION, step: 0.01 },
          input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
        }}
        sx={{
          mb: 2,
          '& input[type=number]': { MozAppearance: 'textfield' },
          '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 },
        }}
      />
    </>
  );
}
