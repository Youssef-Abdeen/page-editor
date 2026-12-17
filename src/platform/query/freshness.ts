/**
 * Named freshness presets.
 * Spread one into a query hook: `useQuery({ ...freshness.reference, queryKey, queryFn })`.
 * Freshness belongs on the hook, so every screen using the same data gets the same rules.
 */
export const freshness = {
  /** Programs, schedules, terms, categories. Changes rarely; invalidated by admin mutations. */
  static: { staleTime: 60 * 60_000, refetchOnWindowFocus: false },
  /** The user record, payment accounts, teachers. */
  reference: { staleTime: 5 * 60_000, refetchOnWindowFocus: true },
  /** Classrooms, students, applications, campaigns. */
  working: { staleTime: 30_000, refetchOnWindowFocus: true },
  /** Seating mid-placement, checkout status. Always refetch on mount. */
  live: { staleTime: 0 },
} as const;

export type FreshnessPreset = keyof typeof freshness;
