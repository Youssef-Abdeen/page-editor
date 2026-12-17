// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { EXPIRES_IN_SECONDS, isBannerType, presignBannerUpload, uploadRefusal } from './presign';
import { isUploadKey } from './store';

const NOW = 1_700_000_000_000;
const queryOf = (url: string) => new URL(url, 'http://localhost').searchParams;

describe('presigned uploads', () => {
  const { upload_url, banner_key } = presignBannerUpload('image/webp', NOW);

  it('gives a new key of the right kind each time, and a URL that accepts the file', () => {
    expect(isUploadKey(banner_key)).toBe(true);
    expect(banner_key).toMatch(/\.webp$/);
    expect(presignBannerUpload('image/webp', NOW).banner_key).not.toBe(banner_key);
    expect(uploadRefusal(banner_key, 'image/webp', queryOf(upload_url), NOW)).toBeNull();
  });

  it('refuses another content type, another key, and a late upload', () => {
    const query = queryOf(upload_url);
    expect(uploadRefusal(banner_key, 'image/png', query, NOW)).toBe('SignatureDoesNotMatch');
    expect(uploadRefusal(banner_key.replace('.webp', '.png'), 'image/webp', query, NOW)).toBe('SignatureDoesNotMatch');
    expect(uploadRefusal(banner_key, 'image/webp', query, NOW + EXPIRES_IN_SECONDS * 1000 + 1)).toBe('Request has expired');
  });

  it('offers JPEG, PNG and WebP only', () => {
    expect(['image/jpeg', 'image/png', 'image/webp'].every(isBannerType)).toBe(true);
    for (const type of ['image/svg+xml', 'text/html', 'constructor', undefined]) expect(isBannerType(type)).toBe(false);
  });

  it('keys outside the uploads folder are not keys', () => {
    for (const key of ['../package.json', 'products/banners/../../x.png', 'products/banners/a.png']) expect(isUploadKey(key)).toBe(false);
  });
});
