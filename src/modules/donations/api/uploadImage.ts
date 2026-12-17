'use client';

/**
 * One image upload: ask for a presigned URL, then PUT the file to it. Resolves
 * to the stored key. The URL request does not depend on a product, so an upload
 * can happen before the record it belongs to exists. See docs/IMAGE_UPLOADS.md.
 */

import { productApi } from '@/services/api';

/** What the picture is for; each kind has its own presign route. The platform also has 'category' and 'partner'. */
export type UploadImageKind = 'product';

/** Larger files are refused before any request. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export class ImageTooLargeError extends Error {
  override readonly name = 'ImageTooLargeError';
  constructor(
    readonly size: number,
    readonly maxBytes: number = MAX_IMAGE_BYTES,
  ) {
    super(`Image is too large (${Math.round(size / 1024)} KB; the limit is ${Math.round(maxBytes / 1024)} KB)`);
  }
}

export class ImageUploadError extends Error {
  override readonly name = 'ImageUploadError';
  constructor(readonly status: number) {
    super(`Image upload failed: ${status}`);
  }
}

async function presign(kind: UploadImageKind, contentType: string): Promise<{ upload_url: string; s3_key: string }> {
  switch (kind) {
    case 'product':
      return productApi.getUploadUrl({ content_type: contentType });
  }
}

/** Checks the size, gets a URL, PUTs the bytes, and returns the key to send with the record. */
export async function uploadImage(kind: UploadImageKind, file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new ImageTooLargeError(file.size);
  const { upload_url, s3_key } = await presign(kind, file.type);
  const res = await fetch(upload_url, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
  if (!res.ok) throw new ImageUploadError(res.status);
  return s3_key;
}
