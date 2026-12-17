// The product shapes of the platform's API contract, as far as the campaign page needs them.

export type PaymentMode = 'payment' | 'subscription';
export type ProductInterval = 'day' | 'week' | 'month' | 'year';
export type ProductStatus = 'draft' | 'active' | 'inactive';
export type ProductVisibility = 'public' | 'members' | 'hidden';

export interface Price {
  price_in_cents: number;
  mode: PaymentMode;
  currency?: string;
  interval?: ProductInterval | null;
}

/** One campaign. Every amount is in cents. */
export interface StripeProduct {
  id: string;
  name: string;
  product_type: 'stripe';
  account_name: string;
  /** The short description, shown under the title and in lists. */
  description?: string | null;
  /** The storage key of the banner, not a URL (see docs/IMAGE_UPLOADS.md). */
  banner_image_key?: string | null;
  /** The page content: a JSON string of BlockNote blocks (see docs/CONTENT_FORMAT.md). */
  long_description?: string | null;
  category?: string | null;
  featured: boolean;
  visibility: ProductVisibility;
  status: ProductStatus;
  goal?: number | null;
  close_on_goal_completion?: boolean | null;
  partner_ids?: string[] | null;
  price_in_cents: number;
  mode: PaymentMode;
  currency: string;
  interval?: ProductInterval | null;
  default_price_id: string;
  total_raised: number;
  donor_count: number;
  highest_donation: number;
}

export interface StripeProductCreateRequest {
  name: string;
  account_name: string;
  price_in_cents: number;
  mode: PaymentMode;
  currency?: string;
  interval?: ProductInterval | null;
  description?: string | null;
  banner_image_key?: string | null;
  long_description?: string | null;
  featured?: boolean;
  visibility?: ProductVisibility;
  status?: ProductStatus;
  category?: string | null;
  goal?: number | null;
  close_on_goal_completion?: boolean | null;
  partner_ids?: string[] | null;
}

export interface StripeProductCreateResponse {
  product_id: string;
  product_name: string;
}

/** A PATCH body: only the fields sent are changed, and `null` is ignored. */
export interface ProductUpdateRequest {
  name?: string | null;
  description?: string | null;
  banner_image_key?: string | null;
  long_description?: string | null;
  category?: string | null;
  featured?: boolean | null;
  visibility?: ProductVisibility | null;
  status?: ProductStatus | null;
  partner_ids?: string[] | null;
  goal?: number | null;
  close_on_goal_completion?: boolean | null;
  price_in_cents?: number | null;
  mode?: PaymentMode | null;
  currency?: string | null;
  interval?: ProductInterval | null;
}

/** The answer of `POST /v1/products/banner/upload-url`. */
export interface BannerUploadUrlResponse {
  upload_url: string;
  banner_key: string;
  expires_in: number;
}
