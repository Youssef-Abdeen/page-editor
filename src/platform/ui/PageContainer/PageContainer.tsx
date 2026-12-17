import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

export type PageSize = 'form' | 'page' | 'wide' | 'fluid';

/** Max content width in px per page type. `fluid` has none. */
const MAX_WIDTH: Record<PageSize, number | 'none'> = {
  form: 720,
  page: 1200,
  wide: 1536,
  fluid: 'none',
};

export interface PageContainerProps {
  /** `form` 720 · `page` 1200 · `wide` 1536 · `fluid` unbounded. Default `page`. */
  size?: PageSize;
  /**
   * Element to render. Default `div`: inside the app shell, which already owns the
   * page's `<main>`. Pass `main` only for a page rendered without the shell.
   */
  component?: 'div' | 'main';
  children: ReactNode;
}

/**
 * Gutters and max width for an app screen. Server-component safe.
 * Content is centred; gutters are 16 / 24 / 32 px from `xs` / `sm` / `md`.
 */
export function PageContainer({ size = 'page', component = 'div', children }: PageContainerProps) {
  return (
    <Box
      component={component}
      sx={{
        width: '100%',
        maxWidth: MAX_WIDTH[size],
        marginInline: 'auto',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      {children}
    </Box>
  );
}
