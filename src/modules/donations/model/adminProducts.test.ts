import { describe, expect, it } from 'vitest';

import type { StripeProduct } from '@/types/api';

import {
  buildCreateProductBody,
  buildProductUpdate,
  DEFAULT_PRODUCT_FILTER,
  dollarsToCents,
  EMPTY_CREATE_FORM,
  emptyFilterMessage,
  filterProductsByStatus,
  productFilterFromParam,
  queryWithProductFilter,
  formatProductMode,
  formatProductPrice,
  goalToCents,
  isCreateProductDisabled,
  PRODUCT_STATUS_FILTERS,
  priceFieldsChanged,
  productStatusChip,
  productToEditForm,
  statusAction,
} from './adminProducts';

const product = (over: Partial<StripeProduct> = {}): StripeProduct =>
  ({
    id: 'prod_1',
    name: 'Winter Fund',
    description: 'Short',
    long_description: '[]',
    mode: 'payment',
    price_in_cents: 2500,
    currency: 'cad',
    interval: null,
    status: 'active',
    visibility: 'public',
    featured: false,
    goal: 100000,
    close_on_goal_completion: true,
    category: 'relief',
    partner_ids: [],
    banner_image_key: 'banners/a.webp',
    ...over,
  }) as unknown as StripeProduct;

describe('productStatusChip', () => {
  it('labels the three statuses', () => {
    expect(productStatusChip('active')).toEqual({ label: 'Active', color: 'success' });
    expect(productStatusChip('draft')).toEqual({ label: 'Draft', color: 'default' });
    expect(productStatusChip('inactive')).toEqual({ label: 'Inactive', color: 'warning' });
  });

  it('shows an unknown status as its own text, neutral', () => {
    expect(productStatusChip('archived')).toEqual({ label: 'archived', color: 'default' });
  });
});

describe('money fields', () => {
  it('turns dollars into whole cents', () => {
    expect(dollarsToCents('25')).toBe(2500);
    expect(dollarsToCents('19.99')).toBe(1999);
    expect(dollarsToCents('0.005')).toBe(1);
  });

  it('reads an empty price as 0 and an empty goal as null', () => {
    expect(dollarsToCents('')).toBe(0);
    expect(goalToCents('')).toBeNull();
    expect(goalToCents('1500')).toBe(150000);
  });
});

describe('buildCreateProductBody', () => {
  it('maps the form to the create body', () => {
    const body = buildCreateProductBody(
      { ...EMPTY_CREATE_FORM, name: 'Fund', account_name: 'main', price_dollars: '10', category: ' relief ', goal: '500', close_on_goal_completion: true },
      ''
    );
    expect(body).toEqual({
      name: 'Fund',
      account_name: 'main',
      price_in_cents: 1000,
      mode: 'payment',
      currency: 'cad',
      interval: null,
      description: null,
      long_description: null,
      banner_image_key: null,
      featured: false,
      visibility: 'public',
      status: 'active',
      category: 'relief',
      goal: 50000,
      close_on_goal_completion: true,
      partner_ids: null,
    });
  });

  it('sends a partner product with its partner id and no goal rules without a goal', () => {
    const body = buildCreateProductBody(
      { ...EMPTY_CREATE_FORM, name: 'P', account_name: 'a', close_on_goal_completion: true, interval: 'month', mode: 'subscription' },
      'partner_9'
    );
    expect(body.partner_ids).toEqual(['partner_9']);
    expect(body.goal).toBeNull();
    expect(body.close_on_goal_completion).toBeNull();
    expect(body.interval).toBe('month');
  });

  it('falls back to cad when the currency is blank and null for a blank category', () => {
    const body = buildCreateProductBody({ ...EMPTY_CREATE_FORM, currency: '', category: '   ' }, '');
    expect(body.currency).toBe('cad');
    expect(body.category).toBeNull();
  });
});

describe('isCreateProductDisabled', () => {
  it('needs a name and an account, and is off while saving', () => {
    expect(isCreateProductDisabled(EMPTY_CREATE_FORM, false)).toBe(true);
    expect(isCreateProductDisabled({ ...EMPTY_CREATE_FORM, name: '  ', account_name: 'a' }, false)).toBe(true);
    expect(isCreateProductDisabled({ ...EMPTY_CREATE_FORM, name: 'N', account_name: '' }, false)).toBe(true);
    expect(isCreateProductDisabled({ ...EMPTY_CREATE_FORM, name: 'N', account_name: 'a' }, false)).toBe(false);
    expect(isCreateProductDisabled({ ...EMPTY_CREATE_FORM, name: 'N', account_name: 'a' }, true)).toBe(true);
  });
});

describe('productToEditForm', () => {
  it('prefills from the product and converts cents to dollars', () => {
    expect(productToEditForm(product())).toEqual({
      name: 'Winter Fund',
      description: 'Short',
      long_description: '[]',
      mode: 'payment',
      price_dollars: '25',
      currency: 'cad',
      interval: '',
      status: 'active',
      visibility: 'public',
      featured: false,
      goal: '1000',
      close_on_goal_completion: true,
      category: 'relief',
    });
  });

  it('uses defaults for missing optional fields', () => {
    const form = productToEditForm(
      product({ description: null, long_description: null, price_in_cents: 0, currency: '', goal: 0, visibility: undefined, featured: undefined, category: null, close_on_goal_completion: undefined } as Partial<StripeProduct>)
    );
    expect(form).toMatchObject({ description: '', long_description: '', price_dollars: '', currency: 'cad', goal: '', visibility: 'public', featured: false, category: '', close_on_goal_completion: false });
  });
});

describe('priceFieldsChanged', () => {
  const form = () => productToEditForm(product());

  it('is false when nothing price related changed', () => {
    expect(priceFieldsChanged({ ...form(), name: 'Other' }, product())).toBe(false);
  });

  it('is true for a changed price, mode, currency or interval', () => {
    expect(priceFieldsChanged({ ...form(), price_dollars: '30' }, product())).toBe(true);
    expect(priceFieldsChanged({ ...form(), mode: 'subscription' }, product())).toBe(true);
    expect(priceFieldsChanged({ ...form(), currency: 'usd' }, product())).toBe(true);
    expect(priceFieldsChanged({ ...form(), interval: 'month' }, product())).toBe(true);
  });
});

describe('buildProductUpdate', () => {
  it('sends text, status, category and featured, and no price fields when the price did not change', () => {
    const p = product();
    const update = buildProductUpdate(productToEditForm(p), p, { partnerId: '' });
    expect(update).toEqual({
      name: 'Winter Fund',
      description: 'Short',
      visibility: 'public',
      status: 'active',
      category: 'relief',
      featured: false,
      goal: 100000,
      close_on_goal_completion: true,
    });
    expect(update).not.toHaveProperty('price_in_cents');
    expect(update).not.toHaveProperty('mode');
  });

  it('adds the price fields together when one of them changed', () => {
    const p = product();
    const update = buildProductUpdate({ ...productToEditForm(p), price_dollars: '30', interval: '' }, p, { partnerId: '' });
    expect(update).toMatchObject({ price_in_cents: 3000, mode: 'payment', currency: 'cad' });
    expect(update).not.toHaveProperty('interval');
  });

  it('includes a new banner key and the partner id when given', () => {
    const p = product();
    const update = buildProductUpdate(productToEditForm(p), p, { bannerKey: 'banners/new.webp', partnerId: 'pt_1' });
    expect(update).toMatchObject({ banner_image_key: 'banners/new.webp', partner_ids: ['pt_1'] });
  });

  it('clears the category with null and trims it', () => {
    const p = product();
    expect(buildProductUpdate({ ...productToEditForm(p), category: '  ' }, p, { partnerId: '' }).category).toBeNull();
    expect(buildProductUpdate({ ...productToEditForm(p), category: ' aid ' }, p, { partnerId: '' }).category).toBe('aid');
  });

  it('never sends the page content: the page editor screen owns it', () => {
    const p = product({ long_description: '[{"type":"paragraph"}]' });
    expect(buildProductUpdate(productToEditForm(p), p, { partnerId: '' })).not.toHaveProperty('long_description');
    expect(buildProductUpdate(productToEditForm(p), p, { partnerId: 'pt_1' })).not.toHaveProperty('long_description');
  });

  // SUSPECT: a cleared field is left out, so the server keeps the old value.
  it('today cannot clear the description or goal (SUSPECT)', () => {
    const p = product();
    const update = buildProductUpdate({ ...productToEditForm(p), description: '', long_description: '', goal: '' }, p, { partnerId: '' });
    expect(update).not.toHaveProperty('description');
    expect(update).not.toHaveProperty('long_description');
    expect(update).not.toHaveProperty('goal');
    expect(update).not.toHaveProperty('close_on_goal_completion');
  });

  // SUSPECT: a blank price with a changed mode sends the mode without a price.
  it('today sends a changed mode without a price when the price field is blank (SUSPECT)', () => {
    const p = product();
    const update = buildProductUpdate({ ...productToEditForm(p), price_dollars: '', mode: 'subscription', interval: 'month' }, p, { partnerId: '' });
    expect(update).toMatchObject({ mode: 'subscription', interval: 'month', currency: 'cad' });
    expect(update).not.toHaveProperty('price_in_cents');
  });
});

describe('formatting', () => {
  it('formats the price with two decimals and an upper case currency', () => {
    expect(formatProductPrice({ price_in_cents: 2500, currency: 'usd' })).toBe('$25.00 USD');
    expect(formatProductPrice({ price_in_cents: 0, currency: null })).toBe('$0.00 CAD');
  });

  it('shows an en dash when there is no price or mode', () => {
    expect(formatProductPrice({ price_in_cents: null })).toBe('–');
    expect(formatProductMode({ mode: null })).toBe('–');
  });

  it('adds the interval to the mode', () => {
    expect(formatProductMode({ mode: 'subscription', interval: 'month' })).toBe('subscription / month');
    expect(formatProductMode({ mode: 'payment', interval: null })).toBe('payment');
  });
});

describe('filterProductsByStatus', () => {
  const all = [product({ id: 'a', status: 'active' }), product({ id: 'd', status: 'draft' }), product({ id: 'i', status: 'inactive' })];

  it('Active keeps active and draft products', () => {
    expect(filterProductsByStatus(all, 'active').map((p) => p.id)).toEqual(['a', 'd']);
  });

  it('Inactive keeps only inactive products', () => {
    expect(filterProductsByStatus(all, 'inactive').map((p) => p.id)).toEqual(['i']);
  });

  it('All keeps everything, on a copy', () => {
    const out = filterProductsByStatus(all, 'all');
    expect(out.map((p) => p.id)).toEqual(['a', 'd', 'i']);
    expect(out).not.toBe(all);
  });

  it('the default is Active', () => {
    expect(DEFAULT_PRODUCT_FILTER).toBe('active');
    expect(PRODUCT_STATUS_FILTERS.map((f) => f.label)).toEqual(['Active', 'Inactive', 'All']);
  });
});

describe('emptyFilterMessage and statusAction', () => {
  it('words the empty result', () => {
    expect(emptyFilterMessage('active')).toBe('No active products');
    expect(emptyFilterMessage('inactive')).toBe('No inactive products');
  });

  it('drafts activate, inactive products reactivate, active ones have no action', () => {
    expect(statusAction('draft')).toBe('activate');
    expect(statusAction('inactive')).toBe('reactivate');
    expect(statusAction('active')).toBeNull();
    expect(statusAction(undefined)).toBeNull();
  });
});

describe('product filter in the URL', () => {
  it('reads a known value and falls back to the default', () => {
    expect(productFilterFromParam('inactive')).toBe('inactive');
    expect(productFilterFromParam('all')).toBe('all');
    expect(productFilterFromParam('nope')).toBe('active');
    expect(productFilterFromParam(null)).toBe('active');
  });

  it('writes the filter, leaves no param for the default and keeps other params', () => {
    expect(queryWithProductFilter('', 'inactive')).toBe('status=inactive');
    expect(queryWithProductFilter('status=all&x=1', 'active')).toBe('x=1');
    expect(queryWithProductFilter('x=1', 'all')).toBe('x=1&status=all');
  });
});
