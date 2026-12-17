import { describe, expect, it } from 'vitest';
import {
  campaignButtonLabel,
  campaignFrequencyLabel,
  campaignPrice,
  initialCampaignInterval,
  intervalLabel,
  isCampaignEmailValid,
} from './checkout';

describe('campaign page', () => {
  it('labels intervals', () => {
    expect(intervalLabel('day')).toBe('daily');
    expect(intervalLabel('week')).toBe('weekly');
    expect(intervalLabel('month')).toBe('monthly');
    expect(intervalLabel('year')).toBe('yearly');
    expect(intervalLabel(null)).toBe('one-time');
    expect(intervalLabel('decade')).toBe('one-time');
  });

  it('the frequency label ignores the interval for a one-time donation', () => {
    expect(campaignFrequencyLabel('payment', 'week')).toBe('one-time');
    expect(campaignFrequencyLabel('subscription', 'week')).toBe('weekly');
  });

  it('keeps the current interval unless the product has one the page offers', () => {
    expect(initialCampaignInterval('year', 'month')).toBe('year');
    expect(initialCampaignInterval('day', 'month')).toBe('month');
    expect(initialCampaignInterval(null, 'week')).toBe('week');
  });

  it('builds the checkout price, with an interval only for a subscription', () => {
    const product = { currency: 'cad' };
    expect(campaignPrice(product, 25, 'payment', 'year')).toEqual({
      price_in_cents: 2500, mode: 'payment', currency: 'cad', interval: null,
    });
    expect(campaignPrice(product, 25, 'subscription', 'year')).toEqual({
      price_in_cents: 2500, mode: 'subscription', currency: 'cad', interval: 'year',
    });
  });

  it('has no price before the product loads or without an amount', () => {
    expect(campaignPrice(null, 25, 'payment', 'month')).toBeNull();
    expect(campaignPrice({ currency: 'cad' }, null, 'payment', 'month')).toBeNull();
    expect(campaignPrice({ currency: 'cad' }, 0, 'payment', 'month')).toBeNull();
    expect(campaignPrice({ currency: 'cad' }, NaN, 'payment', 'month')).toBeNull();
  });

  it('validates the guest email only in guest mode', () => {
    expect(isCampaignEmailValid(true, 'prompt', '')).toBe(true);
    expect(isCampaignEmailValid(false, 'prompt', 'a@b.co')).toBe(false);
    expect(isCampaignEmailValid(false, 'guest', 'a@b.co')).toBe(true);
    expect(isCampaignEmailValid(false, 'guest', 'a@b')).toBe(false);
    expect(isCampaignEmailValid(false, 'guest', 'a b@c.d')).toBe(false);
  });

  it('picks the button text in order', () => {
    const base = {
      canProceed: false,
      amountValid: false,
      signedIn: false,
      guestMode: 'prompt' as const,
      amount: null,
      frequencyName: 'monthly',
    };
    expect(campaignButtonLabel(base)).toBe('Select an amount');
    expect(campaignButtonLabel({ ...base, amountValid: true, amount: 25 })).toBe('Sign in or continue as guest');
    expect(campaignButtonLabel({ ...base, amountValid: true, amount: 25, guestMode: 'guest' })).toBe('Enter your email');
    expect(campaignButtonLabel({ ...base, amountValid: true, amount: 25, canProceed: true })).toBe('Donate $25 · monthly');
  });
});
