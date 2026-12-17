import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { StripeProduct } from '@/types/api';
import { SEED_PRODUCTS } from './seed';

// The stand-in for DynamoDB and S3: one JSON file and one folder, under .demo-data (git-ignored).

const DATA_DIR = join(process.cwd(), '.demo-data');
const PRODUCTS_FILE = join(DATA_DIR, 'products.json');
const UPLOADS_DIR = join(DATA_DIR, 'uploads');
const SEED_IMAGES_DIR = join(process.cwd(), 'src', 'local-backend', 'seed-images');

const isMissing = (err: unknown) => (err as { code?: string } | null)?.code === 'ENOENT';

export async function readProducts(): Promise<StripeProduct[]> {
  try {
    return JSON.parse(await readFile(PRODUCTS_FILE, 'utf8')) as StripeProduct[];
  } catch (err) {
    if (isMissing(err)) return structuredClone(SEED_PRODUCTS);
    throw err;
  }
}

// One write at a time, so two quick saves cannot overwrite each other. Kept on globalThis because
// Next.js may load this file once per route.
const shared = globalThis as { __demoWrites?: Promise<unknown> };

/** Reads the products, lets `change` edit the list in place, and writes it back. */
export function changeProducts<T>(change: (products: StripeProduct[]) => T): Promise<T> {
  const run = async () => {
    const products = await readProducts();
    const result = change(products);
    await mkdir(DATA_DIR, { recursive: true });
    const temp = `${PRODUCTS_FILE}.tmp`;
    await writeFile(temp, JSON.stringify(products, null, 2));
    await rename(temp, PRODUCTS_FILE);
    return result;
  };
  const next = (shared.__demoWrites ?? Promise.resolve()).then(run, run);
  shared.__demoWrites = next.catch(() => undefined);
  return next;
}

export async function resetDemo(): Promise<void> {
  await rm(DATA_DIR, { recursive: true, force: true });
}

const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml' };

/** Keys are made by the presign route; anything else (`..`, other folders) is refused. */
const UPLOAD_KEY = /^products\/banners\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
const SEED_KEY = /^seed\/([a-z0-9-]+\.svg)$/;

export const isUploadKey = (key: string) => UPLOAD_KEY.test(key);

export async function saveUpload(key: string, bytes: Buffer): Promise<void> {
  if (!isUploadKey(key)) throw new Error('Bad upload key');
  const file = join(UPLOADS_DIR, ...key.split('/'));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, bytes);
}

/** A stored picture, or null when there is none under that key. */
export async function readMedia(key: string): Promise<{ bytes: Buffer; type: string } | null> {
  const seed = SEED_KEY.exec(key);
  if (!seed && !isUploadKey(key)) return null;
  const file = seed ? join(SEED_IMAGES_DIR, seed[1]) : join(UPLOADS_DIR, ...key.split('/'));
  try {
    return { bytes: await readFile(file), type: MIME[key.slice(key.lastIndexOf('.') + 1)] };
  } catch (err) {
    if (isMissing(err)) return null;
    throw err;
  }
}
