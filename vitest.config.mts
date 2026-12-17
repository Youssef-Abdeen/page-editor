import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    maxWorkers: '50%',
    testTimeout: 15_000,
    // Pre-bundle the icon barrel: loading its thousands of files one by one hits EMFILE on Windows.
    deps: { optimizer: { client: { enabled: true, include: ['@mui/icons-material'] } } },
  },
});
