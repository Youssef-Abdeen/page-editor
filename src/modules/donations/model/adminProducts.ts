// Pure rules behind the admin Products tab (product list, create and edit forms).
// Odd behaviour is marked SUSPECT and pinned by adminProducts.test.ts.

import { EMPTY_VALUE, defaultCurrency } from '@/platform/utils';
import type {
  PaymentMode,
  ProductInterval,
  ProductStatus,
  ProductUpdateRequest,
  ProductVisibility,
  StripeProduct,
  StripeProductCreateRequest,
} from '@/types/api';

export type ProductChipColor = 'success' | 'warning' | 'error' | 'default';

const STATUS_CHIP: Record<string, { label: string; color: ProductChipColor }> = {
  active: { label: 'Active', color: 'success' },
  draft: { label: 'Draft', color: 'default' },
  inactive: { label: 'Inactive', color: 'warning' },
};

/** Chip for a product status; an unknown status shows as its own text, neutral. */
export function productStatusChip(status: string): { label: string; color: ProductChipColor } {
  return STATUS_CHIP[status] ?? { label: status, color: 'default' };
}

export interface ProductCreateForm {
  name: string;
  account_name: string;
  description: string;
  long_description: string;
  mode: PaymentMode;
  price_dollars: string;
  currency: string;
  interval: ProductInterval | '';
  status: ProductStatus;
  visibility: ProductVisibility;
  featured: boolean;
  goal: string;
  close_on_goal_completion: boolean;
  category: string;
}

export interface ProductEditForm {
  name: string;
  description: string;
  long_description: string;
  mode: PaymentMode;
  price_dollars: string;
  currency: string;
  interval: ProductInterval | '';
  status: ProductStatus;
  visibility: ProductVisibility;
  featured: boolean;
  goal: string;
  close_on_goal_completion: boolean;
  category: string;
}

export const EMPTY_CREATE_FORM: ProductCreateForm = {
  name: '',
  // The platform asks which Stripe account the money goes to; the demo has one fixed name.
  account_name: 'Demo account',
  description: '',
  long_description: '',
  mode: 'payment',
  price_dollars: '',
  currency: defaultCurrency().toLowerCase(),
  interval: '',
  status: 'active',
  visibility: 'public',
  featured: false,
  goal: '',
  close_on_goal_completion: false,
  category: '',
};

export const EMPTY_EDIT_FORM: ProductEditForm = {
  name: '',
  description: '',
  long_description: '',
  mode: 'payment',
  price_dollars: '',
  currency: defaultCurrency().toLowerCase(),
  interval: '',
  status: 'active',
  visibility: 'public',
  featured: false,
  goal: '',
  close_on_goal_completion: false,
  category: '',
};

/** Dollars typed in a field to whole cents; an empty field is 0. */
export function dollarsToCents(value: string): number {
  return value ? Math.round(parseFloat(value) * 100) : 0;
}

/** The goal field to cents; empty means no goal (null). */
export function goalToCents(value: string): number | null {
  return value ? Math.round(parseFloat(value) * 100) : null;
}

/** The create body for `POST /v1/products/stripe`. */
export function buildCreateProductBody(form: ProductCreateForm, partnerId: string): StripeProductCreateRequest {
  return {
    name: form.name,
    account_name: form.account_name,
    price_in_cents: dollarsToCents(form.price_dollars),
    mode: form.mode,
    currency: form.currency || defaultCurrency().toLowerCase(),
    interval: (form.interval || null) as ProductInterval | null,
    description: form.description || null,
    long_description: form.long_description || null,
    banner_image_key: null,
    featured: form.featured,
    visibility: form.visibility || 'public',
    status: form.status || 'active',
    category: form.category.trim() || null,
    goal: goalToCents(form.goal),
    close_on_goal_completion: form.goal ? form.close_on_goal_completion : null,
    partner_ids: partnerId ? [partnerId] : null,
  };
}

/** The Create button is disabled while saving, or without a name or an account. */
export function isCreateProductDisabled(form: ProductCreateForm, creating: boolean): boolean {
  return creating || !form.name.trim() || !form.account_name;
}

/** Form values for editing an existing product. */
export function productToEditForm(product: StripeProduct): ProductEditForm {
  return {
    name: product.name,
    description: product.description ?? '',
    long_description: product.long_description ?? '',
    mode: product.mode,
    price_dollars: product.price_in_cents ? String(product.price_in_cents / 100) : '',
    currency: product.currency || defaultCurrency().toLowerCase(),
    interval: product.interval ?? '',
    status: product.status,
    visibility: product.visibility ?? 'public',
    featured: product.featured ?? false,
    goal: product.goal ? String(product.goal / 100) : '',
    close_on_goal_completion: product.close_on_goal_completion ?? false,
    category: product.category ?? '',
  };
}

/**
 * Whether the edit changes anything Stripe prices on (price, mode, currency, interval). Unchanged price data must
 * not be sent: the backend would create a new Stripe price for it.
 */
export function priceFieldsChanged(form: ProductEditForm, product: StripeProduct): boolean {
  const newPriceCents = dollarsToCents(form.price_dollars);
  const priceChanged = newPriceCents !== (product.price_in_cents ?? 0);
  const modeChanged = form.mode !== product.mode;
  const currencyChanged = form.currency !== (product.currency ?? defaultCurrency().toLowerCase());
  const intervalChanged = (form.interval || null) !== (product.interval ?? null);
  return priceChanged || modeChanged || currencyChanged || intervalChanged;
}

/**
 * The PATCH body for an edit. Blank text fields are left out, not sent empty. `long_description` is never
 * sent: the campaign page editor screen owns it, and the server keeps fields it does not receive.
 * Known limitation: clearing the description or goal sends nothing, so the old value stays on the server
 * (the goal helper text says "Leave blank to remove goal"). Needs a way to clear a field.
 * SUSPECT: when only the mode, currency or interval changed and the price field is blank (0), the body carries those
 * fields without `price_in_cents`.
 */
export function buildProductUpdate(
  form: ProductEditForm,
  product: StripeProduct,
  options: { bannerKey?: string; partnerId: string }
): ProductUpdateRequest {
  const newPriceCents = dollarsToCents(form.price_dollars);
  const changed = priceFieldsChanged(form, product);
  return {
    ...(form.name ? { name: form.name } : {}),
    ...(form.description ? { description: form.description } : {}),
    ...(options.bannerKey ? { banner_image_key: options.bannerKey } : {}),
    ...(form.visibility ? { visibility: form.visibility as ProductVisibility } : {}),
    ...(form.status ? { status: form.status as ProductStatus } : {}),
    category: form.category.trim() || null,
    featured: form.featured,
    ...(form.goal
      ? { goal: Math.round(parseFloat(form.goal) * 100), close_on_goal_completion: form.close_on_goal_completion }
      : {}),
    ...(options.partnerId ? { partner_ids: [options.partnerId] } : {}),
    ...(changed
      ? {
          ...(newPriceCents ? { price_in_cents: newPriceCents } : {}),
          ...(form.mode ? { mode: form.mode as PaymentMode } : {}),
          ...(form.currency ? { currency: form.currency } : {}),
          ...(form.interval ? { interval: form.interval as ProductInterval } : {}),
        }
      : {}),
  };
}

/** "$25.00 CAD", or an en dash when the product has no price. */
export function formatProductPrice(product: { price_in_cents?: number | null; currency?: string | null }): string {
  return product.price_in_cents != null
    ? `$${(product.price_in_cents / 100).toFixed(2)} ${(product.currency ?? defaultCurrency()).toUpperCase()}`
    : EMPTY_VALUE;
}

/** "subscription / month", "payment", or an en dash. */
export function formatProductMode(product: { mode?: string | null; interval?: string | null }): string {
  return `${product.mode ?? EMPTY_VALUE}${product.interval ? ` / ${product.interval}` : ''}`;
}

// Status filter of the product list

export type ProductStatusFilter = 'active' | 'inactive' | 'all';

export const DEFAULT_PRODUCT_FILTER: ProductStatusFilter = 'active';

export const PRODUCT_STATUS_FILTERS: readonly { value: ProductStatusFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'all', label: 'All' },
];

/** The filter a `?status=` value names; a missing or unknown value is the default filter. */
export function productFilterFromParam(value: string | null | undefined): ProductStatusFilter {
  return PRODUCT_STATUS_FILTERS.find((f) => f.value === value)?.value ?? DEFAULT_PRODUCT_FILTER;
}

/** The query string after switching to `filter`, keeping every other param. The default filter leaves no `status`. No leading `?`. */
export function queryWithProductFilter(query: string, filter: ProductStatusFilter): string {
  const params = new URLSearchParams(query);
  if (filter === DEFAULT_PRODUCT_FILTER) params.delete('status');
  else params.set('status', filter);
  return params.toString();
}

/**
 * Products for a filter. "Active" is every product that is not inactive, so drafts stay in the default view (they
 * are published from there); "Inactive" is only the soft-deleted ones; "All" is everything.
 */
export function filterProductsByStatus<T extends { status?: string }>(products: readonly T[], filter: ProductStatusFilter): T[] {
  if (filter === 'all') return [...products];
  return products.filter((p) => (filter === 'inactive' ? p.status === 'inactive' : p.status !== 'inactive'));
}

/** What the empty list says when the filter hides every product (the tab has products, just not these). */
export function emptyFilterMessage(filter: ProductStatusFilter): string {
  return filter === 'inactive' ? 'No inactive products' : 'No active products';
}

/** The row action for a status: a draft is activated, an inactive product is reactivated, an active one has none. */
export function statusAction(status: string | undefined): 'activate' | 'reactivate' | null {
  return status === 'draft' ? 'activate' : status === 'inactive' ? 'reactivate' : null;
}
