'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@mui/material';

/** The page editor (BlockNote), loaded after the screen's shell: the top bar and preview paint first. */
const PageEditorLazy = dynamic(() => import('./PageEditor'), {
  ssr: false,
  loading: () => <Skeleton variant="rounded" height={320} aria-label="Loading editor" />,
});

export default PageEditorLazy;
