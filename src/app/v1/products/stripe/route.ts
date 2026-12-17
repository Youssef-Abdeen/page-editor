import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { changeProducts } from '@/local-backend/store';
import type { StripeProduct, StripeProductCreateRequest } from '@/types/api';

/** POST /v1/products/stripe. The platform also creates the product and its price in Stripe. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as StripeProductCreateRequest | null;
  if (!body?.name?.trim()) return NextResponse.json({ message: 'name is required' }, { status: 400 });
  const id = `prod_${randomUUID().slice(0, 8)}`;
  const product: StripeProduct = {
    id,
    name: body.name,
    product_type: 'stripe',
    account_name: body.account_name,
    description: body.description ?? null,
    banner_image_key: body.banner_image_key ?? null,
    long_description: body.long_description ?? null,
    category: body.category ?? null,
    featured: body.featured ?? false,
    visibility: body.visibility ?? 'public',
    status: body.status ?? 'active',
    goal: body.goal ?? null,
    close_on_goal_completion: body.close_on_goal_completion ?? null,
    partner_ids: null,
    price_in_cents: body.price_in_cents,
    mode: body.mode,
    currency: body.currency ?? 'cad',
    interval: body.interval ?? null,
    default_price_id: `price_${id}`,
    total_raised: 0,
    donor_count: 0,
    highest_donation: 0,
  };
  await changeProducts((products) => products.unshift(product));
  return NextResponse.json({ product_id: id, product_name: product.name }, { status: 201 });
}
