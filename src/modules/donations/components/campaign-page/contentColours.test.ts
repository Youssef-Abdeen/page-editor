import { describe, expect, it } from 'vitest';
import { getContrastRatio } from '@mui/material/styles';
import { createAppTheme } from '@/platform/ui/theme';
import { testBranding, testTheme } from '@/platform/ui/testing';
import { AA, contentBackgroundColour, contentTextColour, isContentBackgroundColour, isContentTextColour } from './contentColours';

const NAMES = ['gray', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];

describe('content colours', () => {
  it('every text colour reads on the paper and default page backgrounds at AA', () => {
    for (const name of NAMES) {
      const ink = contentTextColour(testTheme, name) as string;
      expect(ink, name).toBeTruthy();
      expect(getContrastRatio(ink, testTheme.palette.background.paper), name).toBeGreaterThanOrEqual(AA);
      expect(getContrastRatio(ink, testTheme.palette.background.default), name).toBeGreaterThanOrEqual(AA);
    }
  });

  it('yellow text falls back to the default text colour: its source fails AA', () => {
    expect(getContrastRatio(testTheme.palette.warning.light, testTheme.palette.background.paper)).toBeLessThan(AA);
    expect(contentTextColour(testTheme, 'yellow')).toBe(testTheme.palette.text.primary);
  });

  it('colours that already read keep their theme colour; gray is darkened to read on the default page too', () => {
    expect(contentTextColour(testTheme, 'blue')).toBe(testTheme.palette.primary.dark);
    expect(contentTextColour(testTheme, 'gray')).not.toBe(testTheme.palette.text.secondary);
  });

  it('follows the brand palette', () => {
    const other = createAppTheme({ ...testBranding, error: { main: 'rgb(120, 20, 20)', light: 'rgb(160, 60, 60)', dark: 'rgb(80, 10, 10)' } });
    expect(contentTextColour(other, 'red')).toBe(other.palette.error.main);
    expect(contentBackgroundColour(other, 'red')).toBe(other.palette.error.tint[12]);
    expect(contentBackgroundColour(other, 'red')).not.toBe(contentBackgroundColour(testTheme, 'red'));
  });

  it('backgrounds are tints of palette colours, and unknown names give nothing', () => {
    for (const name of NAMES) expect(contentBackgroundColour(testTheme, name), name).toMatch(/^rgba?\(/);
    expect(contentBackgroundColour(testTheme, 'blue')).toBe(testTheme.palette.primary.tint[12]);
    for (const bad of ['default', 'chartreuse', 'constructor', '', undefined]) {
      expect(contentTextColour(testTheme, bad)).toBeUndefined();
      expect(contentBackgroundColour(testTheme, bad)).toBeUndefined();
      expect(isContentTextColour(bad)).toBe(false);
      expect(isContentBackgroundColour(bad)).toBe(false);
    }
  });
});
