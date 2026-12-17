import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { productFilterFromParam, queryWithProductFilter, type ProductStatusFilter } from '@/modules/donations/model/adminProducts';

/** The product list's status filter, kept in the URL (`?status=`). A change replaces the URL (no history entry, no scroll jump). */
export function useProductFilterUrl(): [ProductStatusFilter, (next: ProductStatusFilter) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const filter = productFilterFromParam(searchParams.get('status'));

  const change = useCallback(
    (next: ProductStatusFilter) => {
      const nextQuery = queryWithProductFilter(query, next);
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
    },
    [query, pathname, router],
  );

  return [filter, change];
}
