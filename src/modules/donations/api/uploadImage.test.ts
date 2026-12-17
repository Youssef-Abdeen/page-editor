import { afterEach, describe, expect, it, vi } from 'vitest';
import { ImageTooLargeError, ImageUploadError, MAX_IMAGE_BYTES, uploadImage } from './uploadImage';

const file = (size: number) => new File([new Uint8Array(size)], 'banner.png', { type: 'image/png' });

/** Answers the presign call, then the PUT with `putStatus`. */
function stubFetch(putStatus = 200) {
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
    init?.method === 'PUT'
      ? new Response(null, { status: putStatus })
      : Response.json({ upload_url: '/local-s3/key?signature=x', banner_key: 'products/banners/key.png', expires_in: 300 }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('uploadImage', () => {
  it('asks for a URL, PUTs the raw file with the same type, and returns the key', async () => {
    const fetchMock = stubFetch();
    const picture = file(10);
    await expect(uploadImage('product', picture)).resolves.toBe('products/banners/key.png');
    expect(fetchMock.mock.calls[0][0]).toBe('/v1/products/banner/upload-url');
    expect(fetchMock.mock.calls[0][1]?.body).toBe(JSON.stringify({ content_type: 'image/png' }));
    expect(fetchMock.mock.calls[1]).toEqual(['/local-s3/key?signature=x', { method: 'PUT', body: picture, headers: { 'Content-Type': 'image/png' } }]);
  });

  it('refuses a file over 5 MiB before any request', async () => {
    const fetchMock = stubFetch();
    await expect(uploadImage('product', file(MAX_IMAGE_BYTES + 1))).rejects.toBeInstanceOf(ImageTooLargeError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a refused PUT is an error with its status', async () => {
    stubFetch(403);
    await expect(uploadImage('product', file(10))).rejects.toEqual(new ImageUploadError(403));
  });
});
