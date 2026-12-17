'use client';

/** Reads for the admin product list and the page editor, which finds its product in the same list. */

import { useQuery } from '@tanstack/react-query';
import { freshness } from '@/platform/query';
import { productApi } from '@/services/api';
import type { StripeProduct } from '@/types/api';
import { donationKeys } from './keys';

/** Every product, any status (so an inactive product can be found and reactivated). */
export function useAdminProducts() {
  return useQuery<StripeProduct[]>({
    queryKey: donationKeys.adminProducts(),
    queryFn: () => productApi.getAllProducts(),
    ...freshness.working,
    retryOnMount: false,
  });
}
