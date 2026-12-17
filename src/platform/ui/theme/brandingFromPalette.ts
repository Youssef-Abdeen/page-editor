import { darken, lighten } from '@mui/material/styles';
import type { ThemeBranding } from './types';

/** A brand colour: one colour, or its shades. Missing shades are derived. */
export type PaletteColourInput = string | { readonly main: string; readonly light?: string; readonly dark?: string };

/** The brand colours given in demoConfig.ts. */
export interface BrandPalette {
  readonly primary: PaletteColourInput;
  readonly secondary: PaletteColourInput;
  readonly text?: { readonly primary?: string; readonly secondary?: string; readonly muted?: string };
  readonly background?: { readonly default?: string; readonly paper?: string; readonly subtle?: string };
}

// MUI's default tonal offset (createPalette): light is main lightened by 0.2, dark is main darkened by 0.3.
const TONAL_OFFSET = 0.2;

/**
 * The default colours for everything the palette does not give. Text is
 * neutral dark grey with no brand hue, each at AA on every page background
 *; backgrounds are the values the theme used before palettes came from
 * the config; the status colours are MUI's defaults and are not brand values.
 */
export const PLATFORM_DEFAULTS = {
  text: { primary: '#212121', secondary: '#424242', muted: '#5f5f5f' },
  background: { default: '#f8f9fa', paper: '#ffffff', subtle: '#f2f6f7' },
  success: { main: '#4caf50', light: '#81c784', dark: '#388e3c' },
  warning: { main: '#ff9800', light: '#ffb74d', dark: '#f57c00' },
  error: { main: '#f44336', light: '#e57373', dark: '#d32f2f' },
  info: { main: '#2196f3', light: '#64b5f6', dark: '#1976d2' },
  /** The `progress` status tone ("under assessment"). */
  progress: '#7e57c2',
} as const;

/** A colour's main, light and dark shades: given shades are kept, missing ones derived as MUI's `augmentColor` does. */
export function shadesOf(colour: PaletteColourInput): ThemeBranding['primary'] {
  const c = typeof colour === 'string' ? { main: colour } : colour;
  return {
    main: c.main,
    light: c.light ?? lighten(c.main, TONAL_OFFSET),
    dark: c.dark ?? darken(c.main, TONAL_OFFSET * 1.5),
  };
}

/** The theme branding for a brand palette, with platform defaults for what it leaves out. */
export function brandingFromPalette(palette: BrandPalette): ThemeBranding {
  const d = PLATFORM_DEFAULTS;
  return {
    primary: shadesOf(palette.primary),
    secondary: shadesOf(palette.secondary),
    success: { ...d.success },
    warning: { ...d.warning },
    error: { ...d.error },
    info: { ...d.info },
    background: {
      default: palette.background?.default ?? d.background.default,
      paper: palette.background?.paper ?? d.background.paper,
      subtle: palette.background?.subtle ?? d.background.subtle,
    },
    text: {
      primary: palette.text?.primary ?? d.text.primary,
      secondary: palette.text?.secondary ?? d.text.secondary,
      muted: palette.text?.muted ?? d.text.muted,
    },
    progress: d.progress,
  };
}
