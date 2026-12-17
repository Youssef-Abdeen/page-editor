import { describe, expect, it } from 'vitest';
import { campaignStats, goalProgress, resolveMediaUrlWith } from './catalog';

describe('resolveMediaUrlWith', () => {
  it('passes http and data URLs through', () => {
    expect(resolveMediaUrlWith('https://x/y.png', 'https://cdn')).toBe('https://x/y.png');
    expect(resolveMediaUrlWith('data:image/png;base64,AA', undefined)).toBe('data:image/png;base64,AA');
  });

  it('treats a long key as base64 webp', () => {
    const key = 'A'.repeat(201);
    expect(resolveMediaUrlWith(key, 'https://cdn')).toBe(`data:image/webp;base64,${key}`);
  });

  it('prefixes a short key with the media base, and has nothing without one', () => {
    expect(resolveMediaUrlWith('banners/a.webp', 'https://cdn')).toBe('https://cdn/banners/a.webp');
    expect(resolveMediaUrlWith('banners/a.webp', undefined)).toBeNull();
    expect(resolveMediaUrlWith(null, 'https://cdn')).toBeNull();
    expect(resolveMediaUrlWith('', 'https://cdn')).toBeNull();
  });
});

describe('campaignStats', () => {
  it('shows each stat only when above zero', () => {
    expect(campaignStats({ total_raised: 100, donor_count: 0, highest_donation: 0, goal: null })).toMatchObject({
      showRaised: true, showDonors: false, showHighest: false, hasGoal: false, showStats: true, hasStats: true,
    });
  });

  it('a goal alone opens the campaign page block but not the donate page block', () => {
    const s = campaignStats({ total_raised: 0, donor_count: 0, highest_donation: 0, goal: 5000 });
    expect(s.showStats).toBe(false);
    expect(s.hasStats).toBe(true);
  });

  it('handles a missing product', () => {
    expect(campaignStats(null)).toMatchObject({ showStats: false, hasStats: false });
  });

  it('caps goal progress at 100', () => {
    expect(goalProgress(2500, 10000)).toBe(25);
    expect(goalProgress(20000, 10000)).toBe(100);
    // SUSPECT: the campaign page draws this for raised 0, an empty bar
    expect(goalProgress(0, 10000)).toBe(0);
  });
});
