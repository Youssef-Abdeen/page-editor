import type { Theme } from '@mui/material/styles';

/** The brand gradient (primary to primary.dark) for decorative fills that carry no text: bars, progress, discs. */
export const brandGradient = (theme: Theme, angle = 90): string =>
  `linear-gradient(${angle}deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`;
