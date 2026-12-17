import { alpha, darken, getContrastRatio, type Theme } from '@mui/material/styles';

/** WCAG AA for normal text. */
export const AA = 4.5;

// BlockNote's colour names as theme palette tokens, so the brand palette carries through. The names
// are the editor's; each maps to the nearest palette family, so some share a hue (pink and brown have no
// family of their own).
type Source = (t: Theme) => string;
interface TextColour {
  source: Source;
  /** When the source cannot reach AA: darken it, or (`default`) use the default text colour. */
  fallback: 'darken' | 'default';
}

const TEXT: Record<string, TextColour> = {
  gray: { source: (t) => t.palette.text.secondary, fallback: 'darken' },
  brown: { source: (t) => t.palette.secondary.dark, fallback: 'darken' },
  red: { source: (t) => t.palette.error.main, fallback: 'darken' },
  orange: { source: (t) => t.palette.warning.main, fallback: 'darken' },
  // Yellow darkened is orange, so it falls back to the default text colour instead.
  yellow: { source: (t) => t.palette.warning.light, fallback: 'default' },
  green: { source: (t) => t.palette.success.main, fallback: 'darken' },
  blue: { source: (t) => t.palette.primary.dark, fallback: 'darken' },
  purple: { source: (t) => t.palette.status.progress.main, fallback: 'darken' },
  pink: { source: (t) => t.palette.error.light, fallback: 'darken' },
};

const BACKGROUND: Record<string, Source> = {
  gray: (t) => t.palette.status.neutral.bg,
  brown: (t) => t.palette.secondary.tint[24],
  red: (t) => t.palette.error.tint[12],
  orange: (t) => t.palette.warning.tint[16],
  yellow: (t) => alpha(t.palette.warning.light, 0.24),
  green: (t) => t.palette.success.tint[12],
  blue: (t) => t.palette.primary.tint[12],
  purple: (t) => t.palette.status.progress.bg,
  pink: (t) => alpha(t.palette.error.light, 0.12),
};

/** The pages the content sits on: text must read on all of them. */
const surfaces = (t: Theme) => [t.palette.background.paper, t.palette.background.default];

/** A content text colour (BlockNote name) as a readable theme colour, or undefined for an unknown name. */
export function contentTextColour(t: Theme, name: string | undefined): string | undefined {
  const entry = name && Object.hasOwn(TEXT, name) ? TEXT[name] : undefined;
  if (!entry) return undefined;
  const reads = (ink: string) => surfaces(t).every((bg) => getContrastRatio(ink, bg) >= AA);
  const colour = entry.source(t);
  if (reads(colour)) return colour;
  if (entry.fallback === 'default') return t.palette.text.primary;
  for (let step = 1; step <= 20; step++) {
    const ink = darken(colour, step * 0.05);
    if (reads(ink)) return ink;
  }
  return darken(colour, 1);
}

/** A content background colour (BlockNote name) as a theme tint, or undefined for an unknown name. */
export function contentBackgroundColour(t: Theme, name: string | undefined): string | undefined {
  const source = name && Object.hasOwn(BACKGROUND, name) ? BACKGROUND[name] : undefined;
  return source?.(t);
}

export const isContentTextColour = (name: string | undefined) => !!name && Object.hasOwn(TEXT, name);
export const isContentBackgroundColour = (name: string | undefined) => !!name && Object.hasOwn(BACKGROUND, name);
