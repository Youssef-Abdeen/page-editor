'use client';

/**
 * Writes for the admin product list and the page editor.
 *
 * A banner is uploaded first, to a key that does not depend on the record, and
 * the record is then written once with that key. If the upload fails nothing is
 * written; if the write fails an unused upload is left behind (harmless).
 * Nothing here retries.
 *
 * Each write invalidates the shared keys (the admin list and the public page).
 * A write whose re-read then fails is still a success: the refresh is best effort.
 *
 * Platform limitation: the product PATCH handler drops `null`, so a cleared field
 * is ignored by the server. The local API behaves the same way.
 */

import { useMutation, useQueryClient, type QueryClient, type QueryKey } from '@tanstack/react-query';
import { productApi } from '@/services/api';
import type {
  ProductUpdateRequest,
  StripeProductCreateRequest,
  StripeProductCreateResponse,
} from '@/types/api';
import { donationKeys } from './keys';
import { uploadImage } from './uploadImage';

/** Invalidates every key and waits for the re-reads; a failed re-read never fails the write. */
async function refresh(queryClient: QueryClient, keys: readonly QueryKey[]): Promise<void> {
  await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey }).catch(() => undefined)));
}

function productKeys() {
  return [donationKeys.adminProducts(), donationKeys.campaigns()];
}

export interface CreateProductInput {
  /** From `buildCreateProductBody`; its `banner_image_key` is replaced when a file is given. */
  body: StripeProductCreateRequest;
  bannerFile?: File | null;
}

/** Uploads the banner (if any), then one `POST /v1/products/stripe` carrying `banner_image_key`. */
export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation<StripeProductCreateResponse, Error, CreateProductInput>({
    mutationFn: async ({ body, bannerFile }) => {
      const bannerKey = bannerFile ? await uploadImage('product', bannerFile) : null;
      return productApi.createStripeProduct(bannerKey ? { ...body, banner_image_key: bannerKey } : body);
    },
    onSuccess: () => refresh(queryClient, productKeys()),
  });
}

export interface UpdateProductInput {
  productId: string;
  /** From `buildProductUpdate`; its `banner_image_key` is replaced when a file is given. */
  update: ProductUpdateRequest;
  bannerFile?: File | null;
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, UpdateProductInput>({
    mutationFn: async ({ productId, update, bannerFile }) => {
      const bannerKey = bannerFile ? await uploadImage('product', bannerFile) : null;
      return productApi.updateProduct(productId, bannerKey ? { ...update, banner_image_key: bannerKey } : update);
    },
    onSuccess: () => refresh(queryClient, productKeys()),
  });
}

/** Sets `status: active` (publishes a draft or reactivates an inactive product). */
export function useActivateProduct() {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, string>({
    mutationFn: (productId) => productApi.updateProduct(productId, { status: 'active' }),
    onSuccess: () => refresh(queryClient, productKeys()),
  });
}

/** The server deactivates the product in Stripe and sets it `inactive` (a soft delete). */
export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, string>({
    mutationFn: (productId) => productApi.deleteProduct(productId),
    onSuccess: () => refresh(queryClient, productKeys()),
  });
}
