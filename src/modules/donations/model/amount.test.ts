import { describe, expect, it } from 'vitest';

import {
  MAX_DONATION,
  MIN_DONATION,
  customAmountError,
  dollarsToCents,
  isValidAmount,
  progressPercent,
  resolveAmount,
} from './amount';

describe('resolveAmount', () => {
  it('uses the preset when nothing is typed', () => {
    expect(resolveAmount('', 50)).toBe(50);
    expect(resolveAmount('', null)).toBeNull();
  });

  it('a typed amount wins over a preset', () => {
    expect(resolveAmount('30', 50)).toBe(30);
  });

  it('an unparseable typed amount is NaN, not the preset', () => {
    expect(resolveAmount('abc', 50)).toBeNaN();
  });
});

describe('isValidAmount', () => {
  it('accepts amounts from the minimum to the maximum only', () => {
    expect(isValidAmount(MIN_DONATION)).toBe(true);
    expect(isValidAmount(MAX_DONATION)).toBe(true);
    expect(isValidAmount(0.5)).toBe(false);
    expect(isValidAmount(MAX_DONATION + 1)).toBe(false);
    expect(isValidAmount(1e9)).toBe(false);
    expect(isValidAmount(Infinity)).toBe(false);
    expect(isValidAmount(0)).toBe(false);
    expect(isValidAmount(-5)).toBe(false);
    expect(isValidAmount(NaN)).toBe(false);
    expect(isValidAmount(null)).toBe(false);
  });

  it('accepts cents and rejects a third decimal', () => {
    expect(isValidAmount(12.35)).toBe(true);
    expect(isValidAmount(0.1 + 1)).toBe(true);
    expect(isValidAmount(1.005)).toBe(false);
    expect(isValidAmount(12.345)).toBe(false);
  });

  it('explains a bad custom amount and says nothing for empty or valid', () => {
    expect(customAmountError('')).toBeNull();
    expect(customAmountError('25')).toBeNull();
    expect(customAmountError('12.345')).toMatch(/at most 2 decimals/);
    expect(customAmountError('0')).toContain('$1 to $100,000');
    expect(customAmountError('abc')).not.toBeNull();
    expect(customAmountError('200000')).not.toBeNull();
  });
});

describe('cents helpers', () => {
  it('rounds dollars to whole cents', () => {
    expect(dollarsToCents(25)).toBe(2500);
    expect(dollarsToCents(0.1 + 0.2)).toBe(30);
  });

  it('caps goal progress at 100', () => {
    expect(progressPercent(50, 200)).toBe(25);
    expect(progressPercent(500, 200)).toBe(100);
    expect(progressPercent(0, 200)).toBe(0);
  });
});
