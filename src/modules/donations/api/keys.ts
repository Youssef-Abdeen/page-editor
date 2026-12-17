/**
 * Query keys for the donations module. Hierarchical, so `campaigns()` reaches every `campaign(id)`.
 */

const all = ['donations'] as const;

export const donationKeys = {
  all,
  /** Every product the admin list shows (any status). */
  adminProducts: () => [...all, 'admin', 'products'] as const,
  /** Every campaign entry: invalidate to reach all of them. */
  campaigns: () => [...all, 'campaign'] as const,
  /** One product by id, for the public page. */
  campaign: (id: string) => [...all, 'campaign', id] as const,
};
