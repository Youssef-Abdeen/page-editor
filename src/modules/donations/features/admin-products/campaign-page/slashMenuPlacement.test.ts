import { describe, expect, it } from 'vitest';
import { slashMenuSide } from './slashMenuPlacement';

describe('slashMenuSide', () => {
  it('opens below with the room left under the slash', () => {
    expect(slashMenuSide(440, 459, 800)).toEqual({ side: 'bottom-start', maxHeight: 321 });
  });

  it('stays below while 300 px are left there, even with more room above', () => {
    expect(slashMenuSide(600, 620, 1000)).toEqual({ side: 'bottom-start', maxHeight: 360 });
  });

  it('opens above near the bottom of the window', () => {
    expect(slashMenuSide(700, 720, 800)).toEqual({ side: 'top-start', maxHeight: 680 });
  });

  it('never gives a negative height', () => {
    expect(slashMenuSide(0, 5, 10).maxHeight).toBe(0);
  });
});
