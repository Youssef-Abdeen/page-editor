import type { CSSProperties } from 'react';

/**
 * Design-token types and the MUI module augmentation that makes them
 * type-safe on `theme` and in `sx`.
 *
 * This file is imported by createAppTheme, so the augmentation is in effect
 * wherever the theme is used.
 */

/** The six alpha steps of the tint scale, in percent (`primary.tint[12]` is 12% of `primary.main`). */
export const TINT_STEPS = [4, 8, 12, 16, 24, 40] as const;
export type TintStep = (typeof TINT_STEPS)[number];
export type Tints = Record<TintStep, string>;

/** Semantic tone for a status chip or badge. Each domain maps its statuses onto these once. */
export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'progress' | 'neutral';

export interface StatusToneColors {
  /** The tone's base colour (icons, borders). */
  main: string;
  /** Text and icon colour on the soft background. */
  fg: string;
  /** Soft background for chips and badges. */
  bg: string;
}

/**
 * Corner radii as CSS lengths. Strings on purpose: in `sx`, a bare number is a
 * multiple of `shape.borderRadius` (12), so a radius of 8 would render 96px.
 * Use `borderRadius: (t) => t.radius.sm`.
 */
export interface RadiusTokens {
  sm: string;
  md: string;
  lg: string;
  pill: string;
}

interface ColorTriplet {
  main: string;
  light: string;
  dark: string;
}

/**
 * Everything brand-specific the theme needs. `brandingFromPalette` builds it
 * from the brand palette.
 */
export interface ThemeBranding {
  primary: ColorTriplet;
  secondary: ColorTriplet;
  success: ColorTriplet;
  warning: ColorTriplet;
  error: ColorTriplet;
  info: ColorTriplet;
  background: { default: string; paper: string; subtle: string };
  text: { primary: string; secondary: string; muted: string };
  /** Hue of the `progress` status tone (e.g. "under assessment"). */
  progress: string;
}

declare module '@mui/material/styles' {
  interface PaletteColor {
    tint: Tints;
  }
  interface SimplePaletteColorOptions {
    tint?: Tints;
  }
  interface TypeText {
    muted: string;
    brand: string;
    /** Text in the warning colour, at AA on the page backgrounds and the warning tone's soft fill. */
    warning: string;
    /** Text in the success colour, at AA on the page backgrounds and the success tone's soft fill. */
    success: string;
    /** Text in the error colour (also error labels and helper text), at AA on the page backgrounds and the error tone's soft fill. */
    error: string;
  }
  interface TypeBackground {
    subtle: string;
  }
  interface Palette {
    status: Record<StatusTone, StatusToneColors>;
  }
  interface PaletteOptions {
    status?: Record<StatusTone, StatusToneColors>;
  }
  interface Theme {
    radius: RadiusTokens;
  }
  interface ThemeOptions {
    radius?: RadiusTokens;
  }
  interface TypographyVariants {
    label: CSSProperties;
    captionSmall: CSSProperties;
  }
  interface TypographyVariantsOptions {
    label?: CSSProperties;
    captionSmall?: CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    label: true;
    captionSmall: true;
  }
}
