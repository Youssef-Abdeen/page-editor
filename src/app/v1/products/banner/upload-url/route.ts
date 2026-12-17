import { NextResponse } from 'next/server';
import { isBannerType, presignBannerUpload } from '@/local-backend/presign';

/** POST /v1/products/banner/upload-url: a key and a short-lived URL to PUT the picture to. No file passes through here. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { content_type?: unknown } | null;
  const contentType = body?.content_type;
  if (!isBannerType(contentType)) {
    return NextResponse.json({ message: 'content_type must be image/jpeg, image/png or image/webp' }, { status: 400 });
  }
  return NextResponse.json(presignBannerUpload(contentType));
}
