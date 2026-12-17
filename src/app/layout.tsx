import type { Metadata, Viewport } from 'next';
import './globals.css';
import { roboto } from './fonts';
import ThemeProvider from '@/components/ThemeProvider';
import { QueryProvider } from '@/platform/query';

export const metadata: Metadata = {
  title: 'Campaign page editor demo',
  description: 'The donation campaign page editor, its live preview and the public page, without a backend.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body className={`${roboto.className} ${roboto.variable}`}>
        <QueryProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
