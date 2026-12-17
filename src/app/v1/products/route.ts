import { NextResponse } from 'next/server';
import { readProducts } from '@/local-backend/store';

export const dynamic = 'force-dynamic';

/** GET /v1/products. The platform's list pages with `next_token`; the demo's is one page. */
export async function GET() {
  return NextResponse.json({ items: await readProducts(), next_token: null });
}
