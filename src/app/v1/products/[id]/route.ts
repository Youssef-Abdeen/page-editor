import { NextResponse } from 'next/server';
import { changeProducts, readProducts } from '@/local-backend/store';
import type { ProductUpdateRequest } from '@/types/api';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ message: 'Product not found' }, { status: 404 });

/** The fields an update may change; anything else is refused, as on the platform. */
const UPDATABLE: ReadonlySet<string> = new Set<keyof ProductUpdateRequest>([
  'name', 'description', 'banner_image_key', 'long_description', 'category', 'featured', 'visibility', 'status',
  'partner_ids', 'goal', 'close_on_goal_completion', 'price_in_cents', 'mode', 'currency', 'interval',
]);

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const product = (await readProducts()).find((p) => p.id === id);
  return product ? NextResponse.json(product) : notFound();
}

/**
 * PATCH /v1/products/{id}. Fields that are not sent keep their value, so the page editor can send
 * `long_description` alone. `null` is dropped, as the platform's handler does.
 */
export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== 'object') return NextResponse.json({ message: 'Invalid body' }, { status: 400 });
  const unknown = Object.keys(body).find((key) => !UPDATABLE.has(key));
  if (unknown) return NextResponse.json({ message: `Unknown field: ${unknown}` }, { status: 400 });
  const update = Object.fromEntries(Object.entries(body).filter(([, value]) => value !== null));
  const found = await changeProducts((products) => {
    const product = products.find((p) => p.id === id);
    if (product) Object.assign(product, update);
    return !!product;
  });
  return found ? NextResponse.json({ product_id: id, updated_fields: Object.keys(update) }) : notFound();
}

/** DELETE /v1/products/{id}: a soft delete, the product becomes inactive. */
export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  const found = await changeProducts((products) => {
    const product = products.find((p) => p.id === id);
    if (product) product.status = 'inactive';
    return !!product;
  });
  return found ? NextResponse.json({ message: 'Product deleted' }) : notFound();
}
