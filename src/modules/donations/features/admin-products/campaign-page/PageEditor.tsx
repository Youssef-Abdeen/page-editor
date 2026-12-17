'use client';

import React, { useRef, useEffect } from 'react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/ariakit';
import '@blocknote/ariakit/style.css';
import type { PartialBlock } from '@blocknote/core';
import { multiColumnDropCursor } from '@blocknote/xl-multi-column';
import { editorBlocks } from '@/modules/donations/model/campaignContent';
import { Alert, Box, Button } from '@mui/material';
import { multiColumnSchema } from './schema';
import { BN_THEME_SX } from './theme';
import { templateBlocks } from './templates';
import TemplatePicker from './TemplatePicker';
import CampaignSlashMenu from './CampaignSlashMenu';

export interface PageEditorProps {
  /** The saved value (a JSON string of blocks), read once on mount. */
  value: string;
  /** The saved value cannot be read: the editor is read-only and the warning shows until `onStartNew`. */
  corrupt: boolean;
  onStartNew: () => void;
  showTemplates: boolean;
  /** A template was chosen (or "start blank"): the picker closes. */
  onTemplatesDone: () => void;
  /** Every edit, as the document's JSON string. */
  onChange: (v: string) => void;
  /** The document as loaded from `value`, before any edit. */
  onLoad: (v: string) => void;
}

/** The BlockNote editor with the template picker and slash menu, for the campaign page screen. */
export default function PageEditor({ value, corrupt, onStartNew, showTemplates, onTemplatesDone, onChange, onLoad }: PageEditorProps) {
  const editor = useCreateBlockNote({
    schema: multiColumnSchema,
    dropCursor: multiColumnDropCursor,
  });

  // Load saved content after mount so any parse/validation error is isolated in try-catch
  // (useCreateBlockNote's initialContent throws inside useMemo and cannot be caught).
  // The view's change listener fires during the load; `loading` keeps it from counting as an edit.
  const didLoad = useRef(false);
  const loading = useRef(false);
  useEffect(() => {
    if (didLoad.current) return;
    didLoad.current = true;
    loading.current = true;
    try {
      // editorBlocks keeps tables, quotes, code, dividers and toggle lists, which parseStoredBlocks drops
      // (a table then made replaceBlocks throw and the editor opened empty).
      const safe = editorBlocks(value);
      if (safe.length) editor.replaceBlocks(editor.document, safe as unknown as PartialBlock[]);
    } catch {}
    loading.current = false;
    onLoad(JSON.stringify(editor.document));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTemplateSelect = (key: string) => {
    const blocks = templateBlocks(key);
    if (blocks.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      editor.replaceBlocks(editor.document, blocks as any);
    }
    onTemplatesDone();
    onChange(JSON.stringify(editor.document));
  };

  return (
    <Box>
      {corrupt && (
        <Alert
          severity="warning"
          sx={{ mb: 1 }}
          action={
            <Button color="inherit" size="small" onClick={onStartNew}>
              Start new content
            </Button>
          }
        >
          The saved page content could not be read. It is kept as it is until you start new content.
        </Alert>
      )}
      {showTemplates && !corrupt && <TemplatePicker onSelect={handleTemplateSelect} />}

      <Box
        role="group"
        aria-label="Page content editor"
        sx={(theme) => ({
          border: 1,
          borderColor: 'primary.tint.24',
          borderRadius: theme.radius.sm,
          overflow: 'hidden',
          minHeight: 320,
          bgcolor: 'background.paper',
          '&:hover': { borderColor: 'primary.main' },
          '&:focus-within': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: '-2px' },
          '& .bn-container': { borderRadius: 'unset' },
          ...BN_THEME_SX,
          '& .bn-editor': { ...BN_THEME_SX['& .bn-editor'], minHeight: 320, backgroundColor: theme.palette.background.paper },
        })}
      >
        <BlockNoteView
          editor={editor}
          theme="light"
          editable={!corrupt}
          onChange={() => {
            if (!corrupt && !loading.current) onChange(JSON.stringify(editor.document));
          }}
          slashMenu={false}
        >
          <CampaignSlashMenu />
        </BlockNoteView>
      </Box>
    </Box>
  );
}
