import { QueryClient, isServer } from '@tanstack/react-query';

/** Status codes that will not get better by asking again. */
const NO_RETRY_STATUS = [400, 401, 403, 404, 409, 422];

function statusOf(error: unknown): number | undefined {
  if (error && typeof error === 'object' && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    return typeof status === 'number' ? status : undefined;
  }
  return undefined;
}

/** Retry a failed query once, and only when the failure could be transient (network error, 429, 5xx). */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;
  const status = statusOf(error);
  if (status === undefined) return true; // network failure or an unknown error
  if (NO_RETRY_STATUS.includes(status)) return false;
  return status === 0 || status === 429 || status >= 500;
}

/** Defaults for every query; presets in `freshness.ts` override staleTime per hook. */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // reference preset, so a hook without a preset behaves sensibly
        staleTime: 5 * 60_000,
        gcTime: 10 * 60_000,
        retry: shouldRetryQuery,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        // Polling never continues in a background tab.
        refetchIntervalInBackground: false,
      },
      // Mutations are never retried automatically.
      mutations: { retry: false },
    },
  });
}

let browserClient: QueryClient | undefined;

/**
 * Server: a new client per render, so one request's data never reaches another.
 * Browser: one singleton, so React suspending during the initial render does
 * not throw the cache away.
 */
export function getQueryClient(): QueryClient {
  if (isServer) return makeQueryClient();
  browserClient ??= makeQueryClient();
  return browserClient;
}
