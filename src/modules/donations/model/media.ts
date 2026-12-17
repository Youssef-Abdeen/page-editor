import { clientEnv } from '@/platform/config/env';
import { resolveMediaUrlWith } from './catalog';

/** Image URL for a stored media key, using the configured media base. */
export function resolveMediaUrl(key: string | null | undefined): string | null {
  return resolveMediaUrlWith(key, clientEnv.mediaBaseUrl);
}
