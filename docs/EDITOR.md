# The editor

The editor is [BlockNote](https://www.blocknotejs.org) (built on ProseMirror). A page is a list of blocks: headings, paragraphs, images, columns. All of its code is in `features/admin-products/campaign-page/`.

| File | Job |
|---|---|
| `CampaignPageWorkspace.tsx` | The screen: holds the state, lays out the two panes, saves |
| `PageEditorLazy.tsx` | Loads the editor after the rest of the screen |
| `PageEditor.tsx` | Creates the editor, loads the saved page, reports changes |
| `schema.ts` | Which block types exist |
| `CampaignSlashMenu.tsx`, `slashMenuPlacement.ts` | The `/` menu and where it opens |
| `TemplatePicker.tsx`, `templates.ts` | Starting points |
| `theme.ts` | BlockNote in the brand colours |
| `EditorTopBar.tsx` | Title, status, Change template, Save |
| `useLeaveGuard.ts` | Asks before losing changes |

For the preview files in the same folder, see [The preview](PREVIEW.md).

## State

`CampaignPageWorkspace` compares two strings:

- **`baseline`**: the document as loaded or last saved.
- **`draft`**: the document now, or `null` before the first edit.

The page is unsaved when they differ, so undoing back to the start counts as saved again. The status text, the Save button and the leave warning all follow from that comparison.

`baseline` is the editor's own version of the loaded page, not the text from the database. BlockNote adds ids and default settings while loading, and comparing with the raw text would mark every page as changed the moment it opened.

## Loading

1. `useCreateBlockNote` starts an empty editor.
2. An effect reads the saved text with `editorBlocks()`, which drops block types the editor does not know, and calls `replaceBlocks`.
3. `onLoad` reports the result as the baseline.

The content is not passed as `initialContent`: BlockNote throws on content it cannot read, during render, where it cannot be caught. Loading it afterwards keeps a bad page from taking the screen down.

Loading also fires the change event. The `loading` ref keeps that from counting as an edit.

### Content that cannot be read

When the saved text is not a list of blocks, the editor turns read-only and shows a warning. The text stays in the database until someone presses **Start new content** and saves. Old HTML pages land here too.

## Saving

Save sends one field:

```
PATCH /v1/products/{id}
{ "long_description": "[{\"id\":\"…\",\"type\":\"heading\", …}]" }
```

The text sent becomes the new baseline when the request succeeds. Anything typed meanwhile stays marked as unsaved. If the request fails, the changes stay in the editor and an error appears above it.

There is no autosave and no draft version: Save changes the public page at once. If two people edit the same page, the last save wins.

## Leaving

`useLeaveGuard` covers two ways out: closing or reloading the tab (the browser's own prompt) and the **Back to products** link (a dialog). Other links on the screen, such as the side menu, and the browser's Back button are not covered.

## Templates

`templates.ts` holds plain data: a label, a description and blocks. Choosing one replaces the whole document. In the create dialog the template is saved with the new product.

To add one, add an entry to `TEMPLATES`. The small builders at the top keep it readable:

```ts
volunteer: {
  label: 'Volunteer Drive',
  description: 'Roles, times, how to join',
  blocks: [
    h1('Join Us'),
    p('[Say what volunteers do and why it matters.]'),
    h2('Roles'),
    bullet('Driver: ', '[what they do]'),
  ],
},
```

The tests pick up every template by themselves: each must load in the editor, survive saving, start with a heading, and display on the public page.

## The slash menu

`CampaignSlashMenu` takes BlockNote's items and adds two and three columns. It must be a child of `BlockNoteView`, because it finds the editor through React context.

`slashMenuPlacement.ts` replaces BlockNote's positioning. The default tried both sides of the cursor on every update, which made the list jump while scrolling. This version picks a side first, then sets the height once.

## Columns

Columns come from `@blocknote/xl-multi-column`. `schema.ts` wraps BlockNote's full default schema with it; used alone, the package's schema has no paragraphs and the editor cannot start.

That package has a different licence from the rest (see the [README](../README.md#before-you-share-or-deploy-it)). To remove it:

1. Use `BlockNoteSchema.create()` in `schema.ts`.
2. Drop `dropCursor` in `PageEditor.tsx`.
3. Delete the two column items from the slash menu.
4. Replace `columns(…)` in `templates.ts` and the `columnList` in `local-backend/seed.ts`.

## Adding a block type

1. Add it to `schema.ts`.
2. Add its name to `CONTENT_BLOCK_TYPES` in `model/campaignContent.ts`. Without this it is dropped when the page loads, and the next save loses it.
3. Draw it in `components/campaign-page/CampaignBlocks.tsx`. Without this the public page skips it.

## Styling

BlockNote reads CSS variables (`--bn-colors-…`). `theme.ts` sets them from the MUI theme, so a new palette in `platform/config/demoConfig.ts` recolours the editor too. It also hides image captions, which the public page does not show, and keeps media inside the pane.

The editor is not meant to match the public page exactly: headings are larger and the width differs. The preview is there for that.
