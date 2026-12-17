import type { Theme } from '@mui/material/styles';

// Force light mode + override BlockNote's default blue with the theme's brand colours.
// BlockNote reads its colours from `--bn-colors-*` custom properties and its ariakit parts from
// class names, so the values are theme functions on those selectors (the `sx` resolves them).
const primary = (t: Theme) => t.palette.primary.main;
const dark = (t: Theme) => t.palette.primary.dark;

export const BN_THEME_SX = {
  // Light mode CSS variable overrides
  '& .bn-root': {
    '--bn-colors-editor-background': (t: Theme) => t.palette.background.paper,
    '--bn-colors-editor-text': (t: Theme) => t.palette.text.primary,
    '--bn-colors-menu-background': (t: Theme) => t.palette.background.paper,
    '--bn-colors-menu-text': (t: Theme) => t.palette.text.primary,
    '--bn-colors-tooltip-background': (t: Theme) => t.palette.background.default,
    '--bn-colors-tooltip-text': (t: Theme) => t.palette.text.primary,
    '--bn-colors-hovered-background': (t: Theme) => t.palette.primary.tint[8],
    '--bn-colors-hovered-text': (t: Theme) => t.palette.text.primary,
    '--bn-colors-selected-background': dark,
    '--bn-colors-selected-text': (t: Theme) => t.palette.common.white,
    '--bn-colors-border': (t: Theme) => t.palette.primary.tint[16],
    '--bn-colors-shadow': (t: Theme) => t.palette.primary.tint[16],
    '--bn-colors-side-menu': (t: Theme) => t.palette.primary.tint[40],
    '--bn-colors-highlights-blue-text': dark,
    '--bn-colors-highlights-blue-background': (t: Theme) => t.palette.primary.tint[12],
  },
  // Override ariakit accent to the brand colour
  '& .bn-ak-primary': { backgroundColor: (t: Theme) => `${dark(t)} !important` },
  '& .bn-ak-primary:hover': { backgroundColor: (t: Theme) => `${t.palette.primary.dark} !important` },
  '& .bn-ak-menu-item[data-active-item]': { backgroundColor: (t: Theme) => `${dark(t)} !important` },
  '& .bn-ak-menu-item[aria-selected=true]': { backgroundColor: (t: Theme) => `${dark(t)} !important` },
  '& .bn-ak-menu-item:hover': {
    backgroundColor: (t: Theme) => `${t.palette.primary.tint[8]} !important`,
    color: (t: Theme) => `${dark(t)} !important`,
  },
  '& .bn-ak-tab[aria-selected=true]': { backgroundColor: (t: Theme) => `${dark(t)} !important` },
  '& .bn-ak-select-item[data-active-item]': { backgroundColor: (t: Theme) => `${dark(t)} !important` },
  '& .bn-ak-input:focus-visible, & .bn-ak-input[data-focus-visible]': { outlineColor: (t: Theme) => `${primary(t)} !important` },
  '& .bn-ak-popover:focus-visible, & .bn-ak-popover[data-focus-visible]': { outlineColor: (t: Theme) => `${primary(t)} !important` },
  '& .bn-toolbar .bn-ak-button[data-selected]': {
    boxShadow: (t: Theme) => `inset 0 0 0 1px ${primary(t)}, inset 0 2px 0 ${primary(t)} !important`,
  },
  '& .bn-block-content.ProseMirror-selectednode > *, & .ProseMirror-selectednode > .bn-block-content > *': {
    outline: (t: Theme) => `4px solid ${primary(t)} !important`,
  },
  // Hide image/file captions
  '& figcaption': { display: 'none !important' },
  '& .bn-file-block-caption': { display: 'none !important' },
  '& [data-content-type="image"] .bn-file-block-content > div:nth-of-type(2)': { display: 'none !important' },
  // Force editor to respect container width (BlockNote defaults to max-content)
  '& .bn-editor': { width: '100% !important', minWidth: '0 !important' },
  // Override the inline width BlockNote sets on the wrapper (e.g. style="width:700px")
  '& .bn-visual-media-wrapper': { width: 'auto !important', maxWidth: '100% !important' },
  '& .bn-visual-media': { maxWidth: '100% !important', width: 'auto !important', height: 'auto !important' },
  '& .bn-file-block-content': { maxWidth: '100% !important' },
  // Multi-column layout
  '& .bn-block-column-list': { display: 'flex', gap: '16px', width: '100%' },
  '& .bn-block-column': { flex: 1, minWidth: 0, overflow: 'hidden' },
} as const;
