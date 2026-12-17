// Donation amount rules shared by the donate flow and the campaign page.
// Amounts are dollars typed by the donor; the checkout takes cents.

import { defaultLocale } from '@/platform/utils';

export const PRESET_AMOUNTS = [25, 50, 100, 250];

/** A typed custom amount wins over a preset, even when it does not parse (then NaN). */
export function resolveAmount(customAmount: string, selectedAmount: number | null): number | null {
  return customAmount !== '' ? parseFloat(customAmount) : selectedAmount;
}

/** Smallest and largest single donation, in dollars. */
export const MIN_DONATION = 1;
export const MAX_DONATION = 100000;

/** A whole number of cents between the minimum and the maximum donation. */
export function isValidAmount(amount: number | null): amount is number {
  if (amount === null || !Number.isFinite(amount)) return false;
  if (amount < MIN_DONATION || amount > MAX_DONATION) return false;
  return Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-6;
}

/** Helper text for the custom amount field: null while empty or valid. */
export function customAmountError(customAmount: string): string | null {
  if (customAmount === '') return null;
  return isValidAmount(parseFloat(customAmount))
    ? null
    : `Enter an amount from $${MIN_DONATION} to $${MAX_DONATION.toLocaleString(defaultLocale())}, with at most 2 decimals.`;
}

export function dollarsToCents(amount: number): number {
  return Math.round(amount * 100);
}

export function progressPercent(raised: number, goal: number): number {
  return Math.min(100, (raised / goal) * 100);
}
