import React from 'react';
import type { Block } from '@blocknote/core';
import { Box, Skeleton, Tab, Tabs } from '@mui/material';
import { DesktopMac, PhoneIphone, TabletMac } from '@mui/icons-material';
import PreviewContent, { type PreviewData } from './PreviewContent';
import PreviewFrame from './PreviewFrame';
import ScaledPreview from './ScaledPreview';

export type PreviewWidth = 'phone' | 'tablet' | 'desktop';

/** Frame widths: a common phone, a tablet and a laptop. */
export const FRAME_WIDTH: Record<PreviewWidth, number> = { phone: 390, tablet: 768, desktop: 1280 };

interface Props {
  /** The document to show; null until the editor has loaded. */
  blocks: Block[] | null;
  previewData: PreviewData;
  mode: PreviewWidth;
  onModeChange: (mode: PreviewWidth) => void;
}

/** The campaign page as a visitor sees it at the chosen width, scaled to fit the pane. */
export default function LivePreview({ blocks, previewData, mode, onModeChange }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Tabs
        value={mode}
        onChange={(_, v: PreviewWidth) => onModeChange(v)}
        aria-label="Preview width"
        variant="scrollable"
        scrollButtons={false}
        sx={{
          minHeight: 44,
          '& .MuiTab-root': { minHeight: 44, minWidth: 0, px: 1.5, py: 0, textTransform: 'none', fontWeight: 'fontWeightMedium', color: 'text.secondary' },
          '& .MuiTab-root.Mui-selected': { color: 'primary.dark' },
        }}
      >
        <Tab value="phone" icon={<PhoneIphone fontSize="small" />} iconPosition="start" label="Phone" />
        <Tab value="tablet" icon={<TabletMac fontSize="small" />} iconPosition="start" label="Tablet" />
        <Tab value="desktop" icon={<DesktopMac fontSize="small" />} iconPosition="start" label="Desktop" />
      </Tabs>
      {blocks === null ? (
        <Skeleton variant="rounded" height={480} aria-label="Loading preview" />
      ) : (
        <ScaledPreview key={mode} width={FRAME_WIDTH[mode]}>
          <Box sx={{ border: 1, borderColor: 'divider', borderRadius: (t) => t.radius.lg, overflow: 'hidden', boxShadow: 2 }}>
            <PreviewFrame width={FRAME_WIDTH[mode]} title="Campaign page preview">
              <PreviewContent blocks={blocks} previewData={previewData} />
            </PreviewFrame>
          </Box>
        </ScaledPreview>
      )}
    </Box>
  );
}
