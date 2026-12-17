import type { ComponentProps } from 'react';
import type { SuggestionMenuController } from '@blocknote/react';

type FloatingUIOptions = NonNullable<ComponentProps<typeof SuggestionMenuController>['floatingUIOptions']>;
type Middleware = NonNullable<NonNullable<NonNullable<FloatingUIOptions['useFloatingOptions']>['middleware']>[number]>;

/** Gap between the slash and the menu, and the menu's margin from the window edges (BlockNote's values). */
const GAP = 10;
const EDGE = 10;
/** Below the slash while at least this much room is left there, even when there is more above. */
const ROOM_BELOW = 300;

export type Side = 'bottom-start' | 'top-start';

/** Which side of the slash the menu opens on, and the height it may take there. */
export function slashMenuSide(refTop: number, refBottom: number, viewportHeight: number): { side: Side; maxHeight: number } {
  const below = viewportHeight - refBottom - GAP - EDGE;
  const above = refTop - GAP - EDGE;
  const side: Side = below >= ROOM_BELOW || below >= above ? 'bottom-start' : 'top-start';
  return { side, maxHeight: Math.max(0, side === 'bottom-start' ? below : above) };
}

/**
 * Replaces BlockNote's offset, autoPlacement, shift and size for the slash menu. Its autoPlacement
 * tries the top side on every update, so size briefly sets the top side's taller max-height; the
 * browser then clamps the menu's scroll and the last items jump back up while scrolling (0.51.4).
 * Here the side is picked first and max-height is set once, for that side. Coordinates are the
 * window's: the menu uses the `fixed` strategy.
 */
const placeSlashMenu: Middleware = {
  name: 'placeSlashMenu',
  fn: ({ x, rects, placement, elements }) => {
    const ref = rects.reference;
    const { side, maxHeight } = slashMenuSide(ref.y, ref.y + ref.height, window.innerHeight);
    if (placement !== side) return { reset: { placement: side } };
    elements.floating.style.maxHeight = `${maxHeight}px`;
    const height = Math.min(elements.floating.scrollHeight, maxHeight);
    const width = rects.floating.width;
    return {
      x: Math.max(EDGE, Math.min(x, window.innerWidth - width - EDGE)),
      y: side === 'bottom-start' ? ref.y + ref.height + GAP : ref.y - GAP - height,
    };
  },
};

/** Floating UI options for the campaign editor's slash menu. */
export const SLASH_MENU_FLOATING: FloatingUIOptions = {
  // `fixed`: the editor pane scrolls on its own and would otherwise clip the menu's lower items.
  useFloatingOptions: { strategy: 'fixed', placement: 'bottom-start', middleware: [placeSlashMenu] },
};
