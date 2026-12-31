/**
 * A drag of the left button on the matrix or the luminosity bar of
 * Options > Edit Colors: `held` while the fields follow the pointer, `menu`
 * while the menu "What's This?" that the right button opened during the
 * drag is open.
 */
export interface ColorsDrag {
  phase: 'held' | 'menu';
}

/**
 * What happens during such a drag: a move of the pointer that pressed,
 * with the buttons its event tells of (`button` is the one that changed,
 * -1 for none), the release of the last button held (the left one, or the
 * right one released after it: not measured, it ends the drag as before),
 * the loss of the pointer (its capture lost or the pointer cancelled), and
 * the menu "What's This?" closed.
 */
export type ColorsDragInput =
  | { type: 'move'; button: number; buttons: number; pointerType: string }
  | { type: 'release' }
  | { type: 'lost' }
  | { type: 'menu-closed' };

/**
 * What a drag does after an input: how it goes on (`drag`, nothing once it
 * has ended), whether the fields take the pointer's place (`takesPoint`),
 * and whether the menu "What's This?" of the area opens at the pointer
 * (`opensMenu`).
 */
export interface ColorsDragStep {
  drag?: ColorsDrag;
  takesPoint: boolean;
  opensMenu: boolean;
}

/**
 * The right mouse button in the buttons of a pointer event.
 */
const RIGHT_BUTTONS = 2;

/**
 * Returns whether a move tells of the right button of the mouse released:
 * pressed while another button is held, as the left one here, the browser
 * tells of it, and of its release, by a move. Pens and fingers are left as
 * they are (a pen's barrel button counts as the right button).
 */
export function isRightReleaseOfMouse(
  input: Extract<ColorsDragInput, { type: 'move' }>,
): boolean {
  return (
    input.pointerType === 'mouse' &&
    input.button === 2 &&
    !(input.buttons & RIGHT_BUTTONS)
  );
}

/**
 * Returns what a drag on the matrix or the bar does after an input.
 *
 * Measured in Windows 95 Paint (the matrix and the bar alike, 2 of 2
 * each): while the left button is held and moved, the fields follow the
 * pointer; the right button pressed then does nothing, and its release
 * opens the menu "What's This?" at the pointer. While the menu is open,
 * further moves leave the fields as they are, and the release of the left
 * button does not end the drag: the menu takes it.
 *
 * Here the menu closed ends the drag. Not measured: the right button
 * pressed and released again while the menu is open; here it does nothing
 * to the drag.
 */
export function getColorsDragStep(
  drag: ColorsDrag,
  input: ColorsDragInput,
): ColorsDragStep {
  const stays = { drag, takesPoint: false, opensMenu: false };
  switch (input.type) {
    case 'move':
      if (drag.phase !== 'held') {
        return stays;
      }
      return isRightReleaseOfMouse(input)
        ? {
            drag: { ...drag, phase: 'menu' },
            takesPoint: false,
            opensMenu: true,
          }
        : { drag, takesPoint: true, opensMenu: false };
    case 'release':
      return drag.phase === 'held'
        ? { takesPoint: true, opensMenu: false }
        : stays;
    case 'lost':
      return drag.phase === 'held'
        ? { takesPoint: false, opensMenu: false }
        : stays;
    case 'menu-closed':
      return drag.phase === 'menu'
        ? { takesPoint: false, opensMenu: false }
        : stays;
  }
}
