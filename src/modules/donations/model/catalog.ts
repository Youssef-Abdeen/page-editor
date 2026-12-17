// Where a campaign's pictures come from, and the numbers shown on its page.

import type { StripeProduct } from '@/types/api';
import { progressPercent } from './amount';

export function resolveMediaUrlWith(key: string | null | undefined, base: string | undefined): string | null {
  if (!key) return null;
  if (key.startsWith('http') || key.startsWith('data:')) return key;
  if (key.length > 200) return `data:image/webp;base64,${key}`;
  if (base) return `${base}/${key}`;
  return null;
}

type StatsInput = Pick<StripeProduct, 'total_raised' | 'donor_count' | 'highest_donation' | 'goal'>;

export interface CampaignStats {
  showRaised: boolean;
  showDonors: boolean;
  showHighest: boolean;
  hasGoal: boolean;
  /** The donate page's stats block: a goal alone does not open it. */
  showStats: boolean;
  /** The campaign page's stats block: a goal alone does open it. */
  hasStats: boolean;
}

export function campaignStats(p: Partial<StatsInput> | null | undefined): CampaignStats {
  const showRaised = (p?.total_raised ?? 0) > 0;
  const showDonors = (p?.donor_count ?? 0) > 0;
  const showHighest = (p?.highest_donation ?? 0) > 0;
  const hasGoal = (p?.goal ?? 0) > 0;
  return {
    showRaised,
    showDonors,
    showHighest,
    hasGoal,
    showStats: showRaised || showDonors || showHighest,
    hasStats: showRaised || showDonors || showHighest || hasGoal,
  };
}

/** Goal bar fill, capped at 100. The bar shows for any goal, so with nothing raised it is an empty bar. */
export function goalProgress(totalRaised: number, goal: number): number {
  return progressPercent(totalRaised, goal);
}
