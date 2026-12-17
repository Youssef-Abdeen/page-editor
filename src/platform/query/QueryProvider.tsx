'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { getQueryClient } from './queryClient';

export default function QueryProvider({ children }: { children: ReactNode }) {
  // No useState: getQueryClient() is a browser singleton and a fresh client on the server.
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}
