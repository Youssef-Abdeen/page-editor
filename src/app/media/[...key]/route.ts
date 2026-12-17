import { readMedia } from '@/local-backend/store';

export const dynamic = 'force-dynamic';

/** The stand-in for the public media address (the bucket or its CDN): `<media base>/<key>`. */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const media = await readMedia((await params).key.join('/'));
  if (!media) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(media.bytes), {
    headers: { 'Content-Type': media.type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' },
  });
}
