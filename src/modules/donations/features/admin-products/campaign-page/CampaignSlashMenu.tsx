import React, { useCallback } from 'react';
import { SuggestionMenuController, getDefaultReactSlashMenuItems, useBlockNoteEditor, type DefaultReactSuggestionItem } from '@blocknote/react';
import { filterSuggestionItems, insertOrUpdateBlockForSlashMenu } from '@blocknote/core';
import { ViewColumn, ViewWeek } from '@mui/icons-material';
import { SLASH_MENU_FLOATING } from './slashMenuPlacement';

// ─── Slash Menu ──────────────────────────────────────────────────────────────
// Must be a separate component so useBlockNoteEditor() resolves from BlockNoteView context
// (same pattern as BlockNote's built-in SuggestionMenuController)

const GROUP = 'Basic blocks';
const emptyColumn = () => ({ type: 'column', children: [{ type: 'paragraph' }] });

export default function CampaignSlashMenu() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorCtx = useBlockNoteEditor() as any;

  const getItems = useCallback(
    async (query: string) => {
      const insertColumns = (count: number) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (insertOrUpdateBlockForSlashMenu as any)(editorCtx, { type: 'columnList', children: Array.from({ length: count }, emptyColumn) });
      const columns: DefaultReactSuggestionItem[] = [
        {
          title: 'Two Columns',
          subtext: 'Two columns side by side',
          aliases: ['columns', 'row', 'split'],
          group: GROUP,
          icon: <ViewColumn fontSize="small" />,
          onItemClick: () => insertColumns(2),
        },
        {
          title: 'Three Columns',
          subtext: 'Three columns side by side',
          aliases: ['columns', 'row', 'split', 'three'],
          group: GROUP,
          icon: <ViewWeek fontSize="small" />,
          onItemClick: () => insertColumns(3),
        },
      ];
      const items = getDefaultReactSlashMenuItems(editorCtx);
      // After the last item of their group: the menu prints a heading each time the group changes, so
      // items added at the end would repeat "Basic blocks".
      items.splice(items.findLastIndex((item) => item.group === GROUP) + 1, 0, ...columns);
      return filterSuggestionItems(items, query);
    },
    [editorCtx],
  );

  return <SuggestionMenuController triggerCharacter="/" getItems={getItems} floatingUIOptions={SLASH_MENU_FLOATING} />;
}
