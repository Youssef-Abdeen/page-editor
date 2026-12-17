import type { UseQueryResult } from '@tanstack/react-query';

/** What the first-load rules read from a query result. */
type ReadState = Pick<UseQueryResult<unknown>, 'data' | 'isError' | 'errorUpdateCount'>;

/**
 * Failed while there is no data. Stays true while a query that has only ever
 * failed is fetched again (TanStack Query puts it back to `pending` and drops
 * its error during the refetch, but `errorUpdateCount` stays), so a screen
 * does not flash its spinner. False once there is data: a failed background
 * refetch keeps the data.
 */
export function failedWithoutData(query: ReadState): boolean {
  return query.data === undefined && (query.isError || query.errorUpdateCount > 0);
}

