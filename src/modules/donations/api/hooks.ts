'use client';

/** The public page's read. */

import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { freshness } from '@/platform/query';
import { failedWithoutData } from '@/platform/query/firstLoad';
import { ApiError, productApi } from '@/services/api';
import type { StripeProduct } from '@/types/api';
import { donationKeys } from './keys';

const statusOf = (error: unknown) => (error instanceof ApiError ? error.status : undefined);

/**
 * One product by id. `notFound`: the first read answered 404. `failed`: the first
 * read failed for any other reason. Both are false once there is data, so a failed
 * refocus never replaces the page. A 404 is not retried.
 */
export function useCampaign(id: string) {
  const query = useQuery<StripeProduct>({
    queryKey: donationKeys.campaign(id),
    queryFn: () => productApi.getProduct(id),
    enabled: id !== '',
    ...freshness.working,
    retry: (failureCount, error) => statusOf(error) !== 404 && failureCount < 1,
    retryOnMount: false,
  });
  // A refetch after a failed first read clears `error` while it runs; keep the last one.
  const lastError = useRef<unknown>(null);
  useEffect(() => {
    if (query.error) lastError.current = query.error;
  }, [query.error]);
  const noData = failedWithoutData(query);
  const status = statusOf(query.error ?? lastError.current);
  return { ...query, notFound: noData && status === 404, failed: noData && status !== 404 };
}
