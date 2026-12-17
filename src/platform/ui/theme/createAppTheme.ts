import type { ChipProps } from '@mui/material/Chip';
import { common, grey } from '@mui/material/colors';
import {
  alpha,
  createTheme,
  darken,
  decomposeColor,
  getContrastRatio,
  getLuminance,
  lighten,
  responsiveFontSizes,
  type Theme,
} from '@mui/material/styles';
import { TINT_STEPS, type RadiusTokens, type StatusTone, type StatusToneColors, type ThemeBranding, type Tints } from './types';

/**
 * Builds the app theme from the brand colours.
 *
 * On top of MUI's theme it adds tokens: `palette.<color>.tint`, `palette.status`,
 * `palette.background.subtle`, `radius` and the `label` and `captionSmall` typography variants.
 *
 * `cssVariables` is on: palette, shadows and other theme values are emitted as `--mui-*` custom
 * properties on `:root`, and MUI components read them through `var(...)`. The preview frame copies
 * them in (PreviewFrame.tsx). The theme is light only.
 */

/** Alpha values the pre-token theme used for brand-tinted borders and shadows. Kept exactly. */
const LEGACY_ALPHA = {
  subtle: 0.04,
  light: 0.08,
  medium: 0.12,
  strong: 0.15,
  border: 0.1,
  borderHover: 0.3,
  hoverShadow: 0.4,
} as const;

/** How much darker than primary.dark a filled primary button gets on hover, press and focus. */
const FILLED_PRIMARY_DARKEN = 0.3;

/** WCAG AA for normal text. */
const AA = 4.5;

/**
 * Status-colour fills. White on `.main` fails AA for every status colour,
 * so red and blue fill with `.dark` under white text; green and orange keep
 * `.main` under the palette's near-black `contrastText`.
 */
type FillStyle = 'dark-fill' | 'main-fill';

/** `color` (with its alpha) painted over the opaque `background`, as rgb(). */
function over(color: string, background: string): string {
  const { values } = decomposeColor(color);
  const behind = decomposeColor(background).values;
  const a = values[3] ?? 1;
  return `rgb(${[0, 1, 2].map((i) => Math.round(values[i] * a + behind[i] * (1 - a))).join(', ')})`;
}

/** `color`, darkened in 5% steps until it reads on every one of `backgrounds` at AA (or as dark as it gets). */
function inkOn(color: string, backgrounds: string[]): string {
  const reads = (ink: string) => backgrounds.every((bg) => getContrastRatio(ink, bg) >= AA);
  let ink = color;
  for (let step = 1; step <= 20 && !reads(ink); step++) ink = darken(color, step * 0.05);
  return ink;
}

/** MUI's default `contrastText` for a fill (createPalette's getContrastText, contrastThreshold 3). */
function contrastTextOf(fill: string): string {
  return getContrastRatio(fill, common.white) >= 3 ? common.white : alpha(common.black, 0.87);
}

/**
 * `fill`, moved away from `label` in 5% steps (lighter under a dark label, darker under a
 * light one) until the label reads on it at AA. A fill that already reads is returned as is.
 */
function fillUnder(label: string, fill: string): string {
  const reads = (bg: string) => getContrastRatio(over(label, bg), bg) >= AA;
  const move = getLuminance(over(label, fill)) < 0.5 ? lighten : darken;
  let bg = fill;
  for (let step = 1; step <= 20 && !reads(bg); step++) bg = move(fill, step * 0.05);
  return bg;
}

/** Opacity of MUI's press ripple (TouchRipple), drawn in the label colour over the label and the fill. */
const RIPPLE_OPACITY = 0.3;

/** The label's contrast on `fill` while the press ripple covers both. */
function contrastUnderRipple(label: string, fill: string): number {
  const { values } = decomposeColor(label);
  const ripple = alpha(label, (values[3] ?? 1) * RIPPLE_OPACITY);
  return getContrastRatio(over(ripple, over(label, fill)), over(ripple, fill));
}

/**
 * The fill a contained button shows while pressed: its hover fill if the label still reads
 * there at AA under the ripple, else its rest fill moved away from the label (as `fillUnder`)
 * until it does. A pointer press is also a hover, so the hover fill is what sits under the ripple.
 */
function pressedFill(label: string, fills: { main: string; dark: string }): string {
  if (contrastUnderRipple(label, fills.dark) >= AA) return fills.dark;
  const move = getLuminance(over(label, fills.main)) < 0.5 ? lighten : darken;
  let bg = fills.main;
  for (let step = 1; step <= 20 && contrastUnderRipple(label, bg) < AA; step++) bg = move(fills.main, step * 0.05);
  return bg;
}

/**
 * The fill a contained button shows on keyboard focus: `focus` if the label reads there at AA
 * under the focus-visible pulsating ripple (TouchRipple's pulsate: the label colour at the same
 * 30%, only scaled), else `pressed`. Placed after :hover, so a focused button keeps it on hover.
 */
function focusedFill(label: string, focus: string, pressed: string): string {
  return contrastUnderRipple(label, focus) >= AA ? focus : pressed;
}

/** Tint steps for filled status chips at rest and on hover or keyboard focus. */
const CHIP_TINT = 0.16;
const CHIP_TINT_HOVER = 0.24;

/**
 * Filled status chips: a tint of the colour with ink in that colour, darkened
 * from `.dark` until it reads at AA on the tint and on the hover tint, over every
 * page background. Theme `variants` rather than a `filled` override, so a screen's
 * `sx` still wins as it does for the plain filled chip.
 */
export function statusChipColors(c: { main: string; dark: string }, backgrounds: string[]) {
  const tint = alpha(c.main, CHIP_TINT);
  const hover = alpha(c.main, CHIP_TINT_HOVER);
  const ink = inkOn(c.dark, backgrounds.flatMap((bg) => [over(tint, bg), over(hover, bg)]));
  return { tint, hover, ink };
}

/** px to rem against the 16px root size (MUI's `pxToRem` with default options). */
const pxToRem = (px: number) => `${px / 16}rem`;

export const RADIUS: RadiusTokens = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  pill: '999px',
};

export function tintsOf(color: string): Tints {
  return Object.fromEntries(TINT_STEPS.map((step) => [step, alpha(color, step / 100)])) as Tints;
}

/** Soft fill of the success, warning and error status tones, also used to derive their text inks. */
const STATUS_BG_ALPHA = 0.16;

/** Text inks of the status colours that are below AA as text (`palette.text.success` and friends). */
interface StatusInks {
  success: string;
  warning: string;
  error: string;
}

function statusTones(b: ThemeBranding, inks: StatusInks): Record<StatusTone, StatusToneColors> {
  return {
    success: { main: b.success.main, fg: inks.success, bg: alpha(b.success.main, STATUS_BG_ALPHA) },
    warning: { main: b.warning.main, fg: inks.warning, bg: alpha(b.warning.main, STATUS_BG_ALPHA) },
    error: { main: b.error.main, fg: inks.error, bg: alpha(b.error.main, STATUS_BG_ALPHA) },
    // Informational statuses ("submitted") use the brand colour, as the chips do today.
    info: { main: b.primary.main, fg: b.primary.dark, bg: alpha(b.primary.main, 0.12) },
    progress: { main: b.progress, fg: b.progress, bg: alpha(b.progress, 0.16) },
    neutral: { main: b.text.secondary, fg: b.text.secondary, bg: alpha(b.text.secondary, 0.12) },
  };
}

/**
 * A Button colour's contained, outlined and text styles: the pre-token
 * theme's primary styles, in that colour. `color="inherit"` gets none of them.
 */
function buttonColors(c: { main: string; dark: string }) {
  return {
    contained: {
      background: c.main,
      boxShadow: `0 2px 8px ${alpha(c.main, LEGACY_ALPHA.borderHover)}`,
      '&:hover': {
        background: c.dark,
        boxShadow: `0 4px 12px ${alpha(c.main, LEGACY_ALPHA.hoverShadow)}`,
      },
    },
    outlined: {
      borderColor: c.main,
      color: c.main,
      '&:hover': {
        borderColor: c.dark,
        backgroundColor: alpha(c.main, LEGACY_ALPHA.subtle),
      },
    },
    text: {
      color: c.main,
      '&:hover': {
        backgroundColor: alpha(c.main, LEGACY_ALPHA.subtle),
      },
    },
  };
}

/**
 * A status Button colour. Contained: `dark-fill` sits on `.dark` with the
 * default white label and goes darker still on hover and focus (as containedPrimary
 * does); `main-fill` keeps `.main` and MUI's `contrastText`, with `.dark` on hover.
 * A press shows `pressedFill()`, keyboard focus `focusedFill()`. Outlined and text use ink
 * that reads on the page at AA.
 */
function statusButtonColors(c: { main: string; dark: string }, fill: FillStyle, paper: string) {
  const base = buttonColors(c);
  // The hover tint is a slight darkening of the page, so the ink must read on that too.
  const tint = alpha(c.main, LEGACY_ALPHA.subtle);
  const ink = inkOn(c.dark, [paper, over(tint, paper)]);
  const label = contrastTextOf(c.main);
  // Pressed: under the ripple on the hover fill the label was below AA (success 2.98,
  // warning 4.09, error 4.30, info 3.83 with the platform status colours).
  // Focused: under the pulsating ripple the focus fill was below AA (success 3.98 on
  // .main, error 4.30 and info 3.83 on the hover fill); those take the pressed fill.
  const hover = fill === 'dark-fill' ? darken(c.dark, FILLED_PRIMARY_DARKEN) : c.dark;
  const rest = fill === 'dark-fill' ? c.dark : c.main;
  const pressed = pressedFill(label, { main: rest, dark: hover });
  const contained = {
    ...base.contained,
    background: rest,
    '&:hover': { ...base.contained['&:hover'], background: hover },
    '&.Mui-focusVisible': { background: focusedFill(label, fill === 'dark-fill' ? hover : rest, pressed) },
    // After :hover, so a pointer press (also a hover) takes it.
    '&:active': { background: pressed },
  };
  return {
    contained,
    outlined: {
      borderColor: ink,
      color: ink,
      '&:hover': { borderColor: ink, backgroundColor: tint },
    },
    text: { color: ink, '&:hover': { backgroundColor: tint } },
  };
}

/** The theme without `responsiveFontSizes`. */
export function createBaseTheme(branding: ThemeBranding): Theme {
  const b = branding;
  const primary = b.primary.main;
  const withTints = <T extends { main: string }>(c: T) => ({ ...c, tint: tintsOf(c.main) });
  const chipBackgrounds = [b.background.paper, b.background.default, b.background.subtle];
  const statusChipVariants = (['success', 'warning', 'error', 'info'] as const).flatMap((color) => {
    const { tint, hover, ink } = statusChipColors(b[color], chipBackgrounds);
    return [
      {
        props: { variant: 'filled' as const, color },
        style: {
          backgroundColor: tint,
          color: ink,
          '& .MuiChip-deleteIcon': {
            color: alpha(ink, 0.7),
            '&:hover, &:active': { color: ink },
          },
        },
      },
      {
        props: { variant: 'filled' as const, color, clickable: true },
        style: { '&:hover, &.Mui-focusVisible': { backgroundColor: hover } },
      },
      {
        // ownerState.onDelete is a boolean at runtime; ChipProps types it as the handler.
        props: ({ ownerState }: { ownerState: Partial<ChipProps> }) =>
          ownerState.variant === 'filled' && ownerState.color === color && Boolean(ownerState.onDelete),
        style: { '&.Mui-focusVisible': { backgroundColor: hover } },
      },
    ];
  });
  const pageBackgrounds = [b.background.paper, b.background.default];
  // Teal text: primary.main on white is 3.61:1. Tab, step and field labels,
  // links and `color="primary"` text use the lightest shade of primary.main that reads
  // at AA on every page background; the selected tab and the active step use
  // primary.dark (darkened too if a derived .dark is light).
  const textBackgrounds = [...pageBackgrounds, b.background.subtle];
  const primaryInk = inkOn(primary, textBackgrounds);
  const primaryStrongInk = inkOn(b.primary.dark, textBackgrounds);
  // Outlined and text secondary buttons: secondary.main on white is 1.74:1, as
  // text and as an outline. Label and outline use .dark, darkened until it reads at AA
  // on the page and on the hover tint.
  const secondaryTint = alpha(b.secondary.main, LEGACY_ALPHA.subtle);
  const secondaryInk = inkOn(
    b.secondary.dark,
    pageBackgrounds.flatMap((bg) => [bg, over(secondaryTint, bg)]),
  );
  // Status text: as text on white, warning.main is 2.16:1 (.dark 2.71),
  // success.main 2.78 (.dark 4.12) and error.main 3.68 (.dark 4.98, 3.84 on its soft fill).
  // Text in these colours (`text.<color>`, `color="<color>"` Typography, the status tone's
  // fg; outlined warning chip labels; error labels and helper text) uses .dark darkened
  // until it reads at AA on every page background and on the tone's soft fill. Icons,
  // borders and fills keep .main.
  const statusInk = (c: { main: string; dark: string }) =>
    inkOn(c.dark, textBackgrounds.flatMap((bg) => [bg, over(alpha(c.main, STATUS_BG_ALPHA), bg)]));
  const warningInk = statusInk(b.warning);
  const successInk = statusInk(b.success);
  const errorInk = statusInk(b.error);
  // Contained secondary: MUI's contrastText on the fill and on the .dark hover fill.
  // A fill the label does not read on at AA is moved away from it (a derived .dark
  // was 4.33:1 under the near-black label); a palette that reads keeps its fills.
  const secondaryLabel = contrastTextOf(b.secondary.main);
  const secondaryFills = {
    main: fillUnder(secondaryLabel, b.secondary.main),
    dark: fillUnder(secondaryLabel, b.secondary.dark),
  };
  // Pressed: the ripple is the label colour at 30% over label and fill. On the hover
  // fill that took the near-black label to 2.93:1 and 3.04 in two palettes; a press shows the
  // rest fill instead (5.93 and 4.80 under the ripple).
  const secondaryPressed = pressedFill(secondaryLabel, secondaryFills);
  // Focused: the rest fill while the label reads on it under the pulsating ripple.
  const secondaryFocused = focusedFill(secondaryLabel, secondaryFills.main, secondaryPressed);
  const buttons = {
    primary: buttonColors(b.primary),
    secondary: buttonColors(b.secondary),
    success: statusButtonColors(b.success, 'main-fill', b.background.paper),
    warning: statusButtonColors(b.warning, 'main-fill', b.background.paper),
    error: statusButtonColors(b.error, 'dark-fill', b.background.paper),
    info: statusButtonColors(b.info, 'dark-fill', b.background.paper),
  };

  return createTheme({
    // Light only: `palette` is the one colour scheme. Without a selector,
    // `getColorSchemeSelector('dark')` is `&`, so MUI's dark-only styles (the
    // #266798 autofill fill in OutlinedInput and FilledInput) apply in every
    // mode. With 'data' they sit behind `[data-dark]`, which nothing sets: the
    // provider only marks <html> with the current scheme, `data-light`.
    // 'data' rather than 'class': a bare `.dark` class is a common name (the
    // Tailwind dark variant uses it).
    cssVariables: { colorSchemeSelector: 'data' },
    palette: {
      primary: withTints(b.primary),
      secondary: withTints(b.secondary),
      background: b.background,
      text: { ...b.text, brand: primaryInk, warning: warningInk, success: successInk, error: errorInk },
      success: withTints(b.success),
      warning: withTints(b.warning),
      error: withTints(b.error),
      info: withTints(b.info),
      status: statusTones(b, { success: successInk, warning: warningInk, error: errorInk }),
    },
    radius: RADIUS,
    typography: {
      // next/font does not scope family names; the CSS variables (see
      // RootLayout) are used because they also carry the size-adjusted
      // fallback face, which a literal "Roboto" would skip during font swap.
      fontFamily: 'var(--font-roboto), "Arial", sans-serif',
      h1: {
        fontWeight: 700,
        fontSize: '3rem',
        letterSpacing: '-1px',
        color: b.text.primary,
      },
      h2: {
        fontWeight: 600,
        fontSize: '2rem',
        letterSpacing: '-0.9px',
        color: b.text.primary,
      },
      h3: {
        fontWeight: 600,
        fontSize: '2rem',
        letterSpacing: '-0.9px',
        color: b.text.primary,
      },
      h4: {
        fontWeight: 600,
        fontSize: '1.5rem',
        letterSpacing: '-0.5px',
        color: b.text.primary,
      },
      h5: {
        fontWeight: 500,
        fontSize: '1.25rem',
        color: b.text.secondary,
      },
      h6: {
        fontWeight: 500,
        fontSize: '1rem',
        color: b.text.secondary,
      },
      subtitle1: {
        fontSize: '1rem',
        color: b.text.secondary,
      },
      subtitle2: {
        fontSize: '0.875rem',
        color: b.text.secondary,
      },
      // Both body variants state their colour, as every variant above does.
      // Without it they inherit the `body` colour from globals.css. 8.3:1 on #ffffff.
      body1: {
        fontSize: '1rem',
        lineHeight: 1.6,
        color: b.text.primary,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.5,
        color: b.text.primary,
      },
      // New: dense table headers and chip labels (replaces the 0.72–0.85rem
      // cluster). No colour, so it inherits the chip's or the cell's.
      label: {
        fontSize: pxToRem(13), // 0.8125rem
        fontWeight: 600,
        lineHeight: 1.5,
      },
      // New: the 10px caption for dense grid cells. The caption variant's weight at
      // 10px (MUI adds no letter spacing with a custom font family), so it can be applied as
      // `typography: 'captionSmall'` on a caption.
      captionSmall: {
        fontSize: pxToRem(10), // 0.625rem
        fontWeight: 400,
        lineHeight: 1.4,
      },
    },
    shape: {
      borderRadius: 12,
    },
    spacing: 8,
    components: {
      // Scrollbars: a thin rounded thumb in the brand colour over no track, so the
      // scroll areas (the page, the drawer, data grids, dialogs) match the surfaces.
      // WebKit/Blink take the pseudo-elements. Firefox, which has none, takes the
      // standard properties; they are kept from Chromium because setting them there
      // switches the pseudo-elements off.
      MuiCssBaseline: {
        styleOverrides: {
          '*::-webkit-scrollbar': { width: 10, height: 10 },
          '*::-webkit-scrollbar-track': { background: 'transparent' },
          '*::-webkit-scrollbar-corner': { background: 'transparent' },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: alpha(primary, 0.3),
            backgroundClip: 'padding-box',
            border: '2px solid transparent',
            borderRadius: 999,
          },
          '*::-webkit-scrollbar-thumb:hover': { backgroundColor: alpha(primary, 0.5) },
          '*::-webkit-scrollbar-thumb:active': { backgroundColor: alpha(primary, 0.65) },
          '@supports not selector(::-webkit-scrollbar)': {
            '*': { scrollbarWidth: 'thin', scrollbarColor: `${alpha(primary, 0.35)} transparent` },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: `0 4px 12px ${alpha(primary, LEGACY_ALPHA.strong)}`,
            borderRadius: 12,
            border: `1px solid ${alpha(primary, LEGACY_ALPHA.border)}`,
            background: b.background.paper,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 8,
            fontWeight: 500,
            padding: '10px 24px',
            minHeight: 44, // WCAG 2.5.5 touch target for one-handed mobile use
          },
          // Variant slots apply to every `color`: only colour-neutral styles
          // go here. Colours go on the `<variant><Color>` slots below.
          contained: {
            '&:disabled': {
              background: grey[300],
              color: grey[500],
            },
          },
          // Filled primary buttons sit on primary.dark: white on
          // primary.main is 3.61:1, below WCAG AA's 4.5:1. Hover, press and
          // keyboard focus go darker still, so the white ripple drawn over
          // them (30% opacity) keeps the label at 4.5:1 or more.
          containedPrimary: {
            ...buttons.primary.contained,
            background: b.primary.dark,
            '&:hover, &:active, &.Mui-focusVisible': {
              background: darken(b.primary.dark, FILLED_PRIMARY_DARKEN),
            },
          },
          // Outlined and text primary labels are primary.dark: primary.main on
          // white is 3.61:1 (8.35:1 for .dark). The outline stays primary.main,
          // a non-text edge at 3.61:1 (WCAG 1.4.11 asks 3:1).
          outlinedPrimary: { ...buttons.primary.outlined, color: b.primary.dark },
          textPrimary: { ...buttons.primary.text, color: b.primary.dark },
          containedSecondary: {
            ...buttons.secondary.contained,
            background: secondaryFills.main,
            '&:hover': { ...buttons.secondary.contained['&:hover'], background: secondaryFills.dark },
            '&.Mui-focusVisible': { background: secondaryFocused },
            // After :hover, so a pointer press (also a hover) takes it.
            '&:active': { background: secondaryPressed },
          },
          outlinedSecondary: {
            ...buttons.secondary.outlined,
            borderColor: secondaryInk,
            color: secondaryInk,
            '&:hover': { ...buttons.secondary.outlined['&:hover'], borderColor: secondaryInk },
          },
          textSecondary: { ...buttons.secondary.text, color: secondaryInk },
          containedSuccess: buttons.success.contained,
          outlinedSuccess: buttons.success.outlined,
          textSuccess: buttons.success.text,
          containedWarning: buttons.warning.contained,
          outlinedWarning: buttons.warning.outlined,
          textWarning: buttons.warning.text,
          containedError: buttons.error.contained,
          outlinedError: buttons.error.outlined,
          textError: buttons.error.text,
          containedInfo: buttons.info.contained,
          outlinedInfo: buttons.info.outlined,
          textInfo: buttons.info.text,
        },
      },
      // No root background/boxShadow here: such an override would beat every
      // AppBar's own `elevation` prop. Callers control their own background
      // and rely on `elevation` for shadow.
      MuiAppBar: {
        styleOverrides: {
          root: {},
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              '& fieldset': {
                borderColor: alpha(primary, LEGACY_ALPHA.borderHover),
              },
              '&:hover fieldset': {
                borderColor: primary,
              },
              '&.Mui-focused fieldset': {
                borderColor: primary,
                borderWidth: 2,
              },
            },
            // Not on an error label: `.Mui-focused` here outranked FormLabel's `.Mui-error`,
            // so a focused field with an error showed a teal label.
            '& .MuiInputLabel-root:not(.Mui-error)': {
              color: primaryInk,
              '&.Mui-focused': {
                color: primaryInk,
              },
            },
          },
        },
      },
      // Focused labels outside TextField (Select, radio and checkbox groups): MUI uses
      // primary.main. An error label keeps the error colour.
      MuiFormLabel: {
        // Error labels and helper text: error.main on white is 3.68:1; text.error.
        styleOverrides: { root: { '&.Mui-error': { color: errorInk } } },
        variants: [
          {
            props: { color: 'primary' },
            style: { '&.Mui-focused:not(.Mui-error)': { color: primaryInk } },
          },
        ],
      },
      MuiFormHelperText: {
        styleOverrides: { root: { '&.Mui-error': { color: errorInk } } },
      },
      // `color="primary"` text, and Link (which renders a Typography, primary by default).
      MuiTypography: {
        variants: [
          { props: { color: 'primary' }, style: { color: primaryInk } },
          { props: { color: 'warning' }, style: { color: warningInk } },
          { props: { color: 'success' }, style: { color: successInk } },
          { props: { color: 'error' }, style: { color: errorInk } },
        ],
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 500,
          },
          filled: {
            backgroundColor: alpha(primary, LEGACY_ALPHA.border),
            color: b.text.primary,
            // White on primary.main is 3.61:1; primary.dark keeps 4.5:1.
            '&.MuiChip-colorPrimary': {
              backgroundColor: b.primary.dark,
              color: b.background.paper,
              '&.MuiChip-clickable:hover, &.Mui-focusVisible': {
                backgroundColor: darken(b.primary.dark, FILLED_PRIMARY_DARKEN),
              },
            },
            '&.MuiChip-colorSecondary': {
              backgroundColor: b.secondary.main,
              color: b.text.primary,
            },
          },
        },
        variants: [
          ...statusChipVariants,
          // The label of an outlined primary chip is teal text; the outline stays primary.main.
          { props: { variant: 'outlined' as const, color: 'primary' as const }, style: { color: primaryInk } },
          // Likewise the outlined warning, success and error chip labels: the text
          // inks; outline and icon keep .main.
          ...([
            ['warning', warningInk],
            ['success', successInk],
            ['error', errorInk],
          ] as const).map(([color, ink]) => ({
            props: { variant: 'outlined' as const, color },
            // The icon inherits the label colour otherwise.
            style: { color: ink, '& .MuiChip-icon': { color: b[color].main } },
          })),
        ],
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            boxShadow: `0 2px 8px ${alpha(primary, LEGACY_ALPHA.light)}`,
          },
          elevation1: {
            boxShadow: `0 2px 4px ${alpha(primary, LEGACY_ALPHA.border)}`,
          },
          elevation2: {
            boxShadow: `0 4px 8px ${alpha(primary, LEGACY_ALPHA.medium)}`,
          },
          elevation3: {
            boxShadow: `0 6px 12px ${alpha(primary, LEGACY_ALPHA.strong)}`,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            // On phones, keep every dialog inside the viewport so fixed-width
            // dialogs can't force horizontal scroll / pinch-zoom. Heavy form
            // dialogs additionally opt into fullScreen at this breakpoint.
            '@media (max-width:600px)': {
              margin: 16,
              width: 'calc(100% - 32px)',
              maxWidth: 'calc(100% - 32px)',
            },
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: b.background.paper,
            borderRight: `1px solid ${alpha(primary, LEGACY_ALPHA.medium)}`,
          },
        },
      },
      MuiListItem: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            margin: '4px 8px',
            '&.Mui-selected': {
              backgroundColor: alpha(primary, LEGACY_ALPHA.light),
              '&:hover': {
                backgroundColor: alpha(primary, LEGACY_ALPHA.medium),
              },
            },
            '&:hover': {
              backgroundColor: alpha(primary, LEGACY_ALPHA.subtle),
            },
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            fontSize: '0.95rem',
            color: primaryInk,
            // Also marked by the Tabs indicator, not by colour alone.
            '&.Mui-selected': {
              color: primaryStrongInk,
            },
          },
        },
      },
      MuiStepper: {
        styleOverrides: {
          root: {
            padding: '24px 0',
          },
        },
      },
      // The digit/check is white on the disc: the disc uses primary.dark.
      MuiStepIcon: {
        styleOverrides: {
          root: {
            '&.Mui-active, &.Mui-completed': {
              color: b.primary.dark,
            },
          },
        },
      },
      // The count is white on the badge: primary.dark keeps 4.5:1.
      MuiBadge: {
        styleOverrides: {
          colorPrimary: {
            backgroundColor: b.primary.dark,
          },
        },
      },
      MuiStepLabel: {
        styleOverrides: {
          label: {
            color: primaryInk,
            '&.Mui-active': {
              color: primaryStrongInk,
              fontWeight: 600,
            },
            '&.Mui-completed': {
              color: primaryInk,
            },
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
          // Filled alerts (toasts): see FillStyle. Icon and action inherit the text colour.
          filledError: { backgroundColor: b.error.dark, color: b.background.paper },
          filledInfo: { backgroundColor: b.info.dark, color: b.background.paper },
          filledSuccess: { backgroundColor: b.success.main, color: 'var(--mui-palette-success-contrastText)' },
          filledWarning: { backgroundColor: b.warning.main, color: 'var(--mui-palette-warning-contrastText)' },
          standardInfo: {
            backgroundColor: alpha(b.secondary.main, LEGACY_ALPHA.border),
            color: b.text.primary,
            '& .MuiAlert-icon': {
              color: primary,
            },
          },
        },
      },
    },
  });
}

/**
 * The theme the app renders with: the base theme with heading and body sizes
 * scaled down on smaller viewports (h1 3rem is too large on a phone).
 */
export function createAppTheme(branding: ThemeBranding): Theme {
  return responsiveFontSizes(createBaseTheme(branding));
}
