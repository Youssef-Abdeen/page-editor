import { PRESET_AMOUNTS } from '@/modules/donations/model/amount';

/** The preset donation amounts as choices for `ChoiceButtons`: `$25`, `$50` and so on. */
export const AMOUNT_OPTIONS = PRESET_AMOUNTS.map((amount) => ({ value: amount, label: `$${amount}` }));
