import { Suspense } from 'react';
import AdminProductsPage from '@/modules/donations/features/admin-products/AdminProductsPage';

/** Suspense: the list keeps its status filter in the URL, which is not known when the page is built. */
export default function Page() {
  return (
    <Suspense>
      <AdminProductsPage />
    </Suspense>
  );
}
