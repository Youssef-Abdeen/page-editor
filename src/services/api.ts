// The only file that knows the API's routes. The screens reach it through the hooks in
// src/modules/donations/api. On the platform each request also carries the Cognito token and is
// retried when throttled; here it is a plain fetch to this app's own /v1 routes.

import type {
  BannerUploadUrlResponse,
  ProductUpdateRequest,
  StripeProduct,
  StripeProductCreateRequest,
  StripeProductCreateResponse,
} from '@/types/api';

export class ApiError extends Error {
  override readonly name = 'ApiError';
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    cache: 'no-store',
    ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const data = (await res.json().catch(() => null)) as { message?: string } | null;
  if (!res.ok) throw new ApiError(res.status, data?.message ?? `Request failed: ${res.status}`);
  return data as T;
}

const productPath = (id: string) => `/v1/products/${encodeURIComponent(id)}`;

export const productApi = {
  getAllProducts: async () => (await request<{ items: StripeProduct[] }>('GET', '/v1/products')).items,

  getProduct: (id: string) => request<StripeProduct>('GET', productPath(id)),

  createStripeProduct: (data: StripeProductCreateRequest) => request<StripeProductCreateResponse>('POST', '/v1/products/stripe', data),

  updateProduct: (id: string, data: ProductUpdateRequest) =>
    request<{ product_id: string; updated_fields: string[] }>('PATCH', productPath(id), data),

  /** A soft delete: the product becomes `inactive`. */
  deleteProduct: (id: string) => request<{ message: string }>('DELETE', productPath(id)),

  getUploadUrl: async (params: { content_type: string }): Promise<{ upload_url: string; s3_key: string }> => {
    const data = await request<BannerUploadUrlResponse>('POST', '/v1/products/banner/upload-url', params);
    return { upload_url: data.upload_url, s3_key: data.banner_key };
  },
};
