import { uploadRefusal } from '@/local-backend/presign';
import { isUploadKey, saveUpload } from '@/local-backend/store';

/** The stand-in for S3's presigned PUT. The browser sends the raw file here with no login: the signed URL is the permission. */
export async function PUT(request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join('/');
  const contentType = request.headers.get('content-type') ?? '';
  const refusal = uploadRefusal(key, contentType, new URL(request.url).searchParams);
  if (refusal || !isUploadKey(key)) return new Response(refusal ?? 'AccessDenied', { status: 403 });
  await saveUpload(key, Buffer.from(await request.arrayBuffer()));
  return new Response(null, { status: 200 });
}
