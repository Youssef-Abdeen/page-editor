import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

// What S3 does for a presigned PUT, in miniature: the URL itself is the permission. It names one key
// and one content type, runs out after 300 seconds, and cannot be edited without breaking its signature.

/** Not a secret: it only makes an edited demo URL fail the way an edited S3 URL does. */
const SIGNING_KEY = 'campaign-page-editor-demo';

export const EXPIRES_IN_SECONDS = 300;

const EXTENSION: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export const isBannerType = (type: unknown): type is string => typeof type === 'string' && Object.hasOwn(EXTENSION, type);

const sign = (key: string, type: string, expires: string) =>
  createHmac('sha256', SIGNING_KEY).update(`PUT\n${key}\n${type}\n${expires}`).digest('hex');

/** A new key and the URL that accepts exactly one kind of file for it. */
export function presignBannerUpload(contentType: string, now = Date.now()): { upload_url: string; banner_key: string; expires_in: number } {
  const key = `products/banners/${randomUUID()}.${EXTENSION[contentType]}`;
  const expires = String(now + EXPIRES_IN_SECONDS * 1000);
  const query = new URLSearchParams({ expires, signature: sign(key, contentType, expires) });
  return { upload_url: `/local-s3/${key}?${query}`, banner_key: key, expires_in: EXPIRES_IN_SECONDS };
}

/** Why a PUT is refused, or null when it may be stored. */
export function uploadRefusal(key: string, contentType: string, query: URLSearchParams, now = Date.now()): string | null {
  const expires = query.get('expires') ?? '';
  const given = Buffer.from(query.get('signature') ?? '', 'utf8');
  const expected = Buffer.from(sign(key, contentType, expires), 'utf8');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return 'SignatureDoesNotMatch';
  return Number(expires) < now ? 'Request has expired' : null;
}
