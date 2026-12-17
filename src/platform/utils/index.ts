import { demoConfig } from '@/platform/config/demoConfig';

/** Number locale (BCP 47). */
export const defaultLocale = (): string => demoConfig.locale;

/** ISO 4217 currency, upper case. */
export const defaultCurrency = (): string => demoConfig.currency;

/** Shown on screen where a value is empty or unknown: an en dash. */
export const EMPTY_VALUE = '\u2013';
