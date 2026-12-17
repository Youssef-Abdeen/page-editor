// The donation card's rules and labels. Payment itself (Stripe) is not part of this demo.

import type { Price, StripeProduct } from '@/types/api';
import { dollarsToCents } from './amount';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type CampaignMode = 'payment' | 'subscription';
export type CampaignInterval = 'month' | 'week' | 'year';

export function intervalLabel(interval: string | null | undefined): string {
  switch (interval) {
    case 'day':   return 'daily';
    case 'week':  return 'weekly';
    case 'month': return 'monthly';
    case 'year':  return 'yearly';
    default:      return 'one-time';
  }
}

/** The campaign page's price: the donor can switch mode and interval away from the product's. */
export function campaignPrice(
  product: Pick<StripeProduct, 'currency'> | null,
  amount: number | null,
  mode: CampaignMode,
  interval: CampaignInterval,
): Price | null {
  if (!product || !amount) return null;
  return {
    price_in_cents: dollarsToCents(amount),
    mode,
    currency: product.currency,
    interval: mode === 'subscription' ? interval : null,
  };
}

/** The interval the campaign page starts on: the product's, when it is one the page offers. */
export function initialCampaignInterval(
  productInterval: string | null | undefined,
  current: CampaignInterval,
): CampaignInterval {
  return productInterval === 'month' || productInterval === 'week' || productInterval === 'year'
    ? productInterval
    : current;
}

export function campaignFrequencyLabel(mode: CampaignMode, interval: CampaignInterval): string {
  return mode === 'subscription' ? intervalLabel(interval) : 'one-time';
}

/** Signed-in donors need no email; a guest needs a well-formed one and to have chosen guest mode. */
export function isCampaignEmailValid(signedIn: boolean, guestMode: 'prompt' | 'guest', guestEmail: string): boolean {
  return signedIn || (guestMode === 'guest' && EMAIL_PATTERN.test(guestEmail));
}

/** Text of the campaign page's main button, in the order the checks apply. */
export function campaignButtonLabel(s: {
  canProceed: boolean;
  amountValid: boolean;
  signedIn: boolean;
  guestMode: 'prompt' | 'guest';
  amount: number | null;
  frequencyName: string;
}): string {
  if (s.canProceed) return `Donate $${s.amount} · ${s.frequencyName}`;
  if (!s.amountValid) return 'Select an amount';
  if (!s.signedIn && s.guestMode === 'prompt') return 'Sign in or continue as guest';
  return 'Enter your email';
}
