import type { BrandPalette } from '@/platform/ui/theme';

const palette: BrandPalette = {
  primary: { main: '#4A90A4', light: '#7BB3C0', dark: '#2E5266' },
  secondary: { main: '#87CEEB', light: '#B0E0E6', dark: '#4682B4' },
  text: { primary: '#2E5266', secondary: '#50727d', muted: '#607277' },
  background: { default: '#f8f9fa', paper: '#ffffff', subtle: '#f2f6f7' },
};

/** The brand palette and the number formats. */
export const demoConfig = { palette, locale: 'en-CA', currency: 'CAD' };
