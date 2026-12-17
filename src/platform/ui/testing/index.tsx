import type { ReactElement } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import { createAppTheme, type ThemeBranding } from '../theme';

/**
 * Test helpers for the layout primitives. Not exported from the package barrel.
 */
const c = (r: number, g: number, b: number) => `rgb(${r}, ${g}, ${b})`;
const triplet = (r: number, g: number, b: number) => ({
  main: c(r, g, b),
  light: c(r + 40, g + 40, b + 40),
  dark: c(r - 40, g - 40, b - 40),
});

export const testBranding: ThemeBranding = {
  primary: triplet(74, 144, 164),
  secondary: triplet(135, 206, 235),
  success: triplet(76, 175, 80),
  warning: triplet(255, 152, 0),
  error: triplet(244, 67, 54),
  info: triplet(33, 150, 243),
  background: { default: c(248, 249, 250), paper: c(255, 255, 255), subtle: c(242, 246, 247) },
  text: { primary: c(46, 82, 102), secondary: c(95, 135, 148), muted: c(138, 163, 171) },
  progress: c(126, 87, 194),
};

export const testTheme = createAppTheme(testBranding);

export function renderWithTheme(ui: ReactElement) {
  return render(<ThemeProvider theme={testTheme}>{ui}</ThemeProvider>);
}
