import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Block } from '@blocknote/core';
import { Alert, Box, Tab, Tabs, useMediaQuery, useTheme } from '@mui/material';
import { ConfirmDialog } from '@/platform/ui/ConfirmDialog/ConfirmDialog';
import { PageContainer } from '@/platform/ui/PageContainer';
import { useUpdateProduct } from '@/modules/donations/api/adminMutations';
import { isBlankPageContent, isCorruptPageContent } from '@/modules/donations/model/adminCampaignBlocks';
import { resolveMediaUrl } from '@/modules/donations/model/media';
import type { StripeProduct } from '@/types/api';
import PageEditor from './PageEditorLazy';
import { PRODUCTS_HREF } from '../routes';
import EditorTopBar, { type SaveStatus } from './EditorTopBar';
import type { PreviewWidth } from './LivePreview';
import type { PreviewData } from './PreviewContent';
import { useDebouncedValue } from './useDebouncedValue';
import { useLeaveGuard } from './useLeaveGuard';

// The preview (the public page's layout and donation card) loads in its own chunk, beside the editor's.
const LivePreview = dynamic(() => import('./LivePreview'), { ssr: false });

type View = 'edit' | 'preview';

/** How long the preview waits after the last keystroke. */
const PREVIEW_DELAY_MS = 300;

function previewDataOf(product: StripeProduct): PreviewData {
  return {
    name: product.name,
    shortDescription: product.description ?? '',
    bannerPreview: resolveMediaUrl(product.banner_image_key),
    goal: product.goal ? product.goal / 100 : 0,
    totalRaised: product.total_raised ? product.total_raised / 100 : 0,
    donorCount: product.donor_count ?? 0,
    highestDonation: product.highest_donation ? product.highest_donation / 100 : 0,
  };
}

/**
 * The page editor for one product: the editor and a live preview side by side from `md`, Edit and
 * Preview tabs below it. Save sends `long_description` only.
 */
export default function CampaignPageWorkspace({ product }: { product: StripeProduct }) {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up('md'));
  const savedValue = product.long_description ?? '';
  const [corrupt, setCorrupt] = useState(() => isCorruptPageContent(savedValue));
  const [showTemplates, setShowTemplates] = useState(() => isBlankPageContent(savedValue));
  // The document as last loaded or saved, and the editor's current document (null until the first edit).
  const [baseline, setBaseline] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [view, setView] = useState<View>('edit');
  const [mode, setMode] = useState<PreviewWidth>('phone');
  const update = useUpdateProduct();

  const dirty = draft !== null && draft !== baseline;
  const guard = useLeaveGuard(dirty);
  const shown = useDebouncedValue(draft ?? baseline, PREVIEW_DELAY_MS);
  const blocks = useMemo(() => (shown === null ? null : (JSON.parse(shown) as Block[])), [shown]);
  const previewData = useMemo(() => previewDataOf(product), [product]);
  const status: SaveStatus = update.isPending ? 'saving' : dirty ? 'unsaved' : 'saved';

  const save = () => {
    if (draft === null) return;
    const sent = draft;
    update.mutate({ productId: product.id, update: { long_description: sent } }, { onSuccess: () => setBaseline(sent) });
  };

  const pane = (which: View) =>
    wide
      ? { role: 'region', 'aria-label': which === 'edit' ? 'Editor' : 'Preview' }
      : { role: 'tabpanel', id: `campaign-page-panel-${which}`, 'aria-labelledby': `campaign-page-tab-${which}` };

  return (
    <PageContainer size="fluid">
      <Box
        sx={(t) => ({
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          // From md the panes fill the viewport under the shell's top band (40) and the two vertical
          // paddings (the shell's 24 and the container's 24, each top and bottom): 136 px in all.
          [t.breakpoints.up('md')]: { height: `calc(100dvh - ${t.spacing(17)})` },
        })}
      >
        <EditorTopBar
          name={product.name}
          status={status}
          canChangeTemplate={!corrupt && !showTemplates}
          onChangeTemplate={() => {
            setShowTemplates(true);
            setView('edit');
          }}
          canSave={dirty && !update.isPending}
          onSave={save}
          onBack={guard.intercept(PRODUCTS_HREF)}
        />
        {update.isError && dirty && (
          <Alert severity="error">The page could not be saved. Your changes are still here: try again.</Alert>
        )}

        <Tabs
          value={view}
          onChange={(_, v: View) => setView(v)}
          aria-label="Edit or preview"
          variant="fullWidth"
          sx={{ display: { md: 'none' }, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
        >
          <Tab value="edit" label="Edit" id="campaign-page-tab-edit" aria-controls="campaign-page-panel-edit" />
          <Tab value="preview" label="Preview" id="campaign-page-tab-preview" aria-controls="campaign-page-panel-preview" />
        </Tabs>

        <Box sx={{ display: 'flex', flex: 1, minHeight: 0, gap: 3 }}>
          <Box
            {...pane('edit')}
            sx={{ display: { xs: view === 'edit' ? 'block' : 'none', md: 'block' }, flex: { xs: 1, md: '11 1 0' }, minWidth: 0, overflowY: { md: 'auto' } }}
          >
            <PageEditor
              value={savedValue}
              corrupt={corrupt}
              onStartNew={() => {
                setCorrupt(false);
                setShowTemplates(true);
              }}
              showTemplates={showTemplates}
              onTemplatesDone={() => setShowTemplates(false)}
              onChange={setDraft}
              onLoad={setBaseline}
            />
          </Box>
          <Box
            {...pane('preview')}
            sx={(t) => ({
              display: { xs: view === 'preview' ? 'block' : 'none', md: 'block' },
              flex: { xs: 1, md: '9 1 0' },
              minWidth: 0,
              overflowY: { md: 'auto' },
              bgcolor: 'action.hover',
              borderRadius: t.radius.md,
              p: { xs: 1, sm: 2 },
            })}
          >
            <LivePreview blocks={blocks} previewData={previewData} mode={mode} onModeChange={setMode} />
          </Box>
        </Box>

        <ConfirmDialog
          open={guard.asking}
          title="Leave without saving?"
          description="Your changes to this page have not been saved."
          confirmLabel="Leave"
          cancelLabel="Stay"
          tone="danger"
          onConfirm={guard.leave}
          onCancel={guard.stay}
        />
      </Box>
    </PageContainer>
  );
}
