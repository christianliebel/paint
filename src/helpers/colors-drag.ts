/**
 * A drag of the left button on the matrix or the luminosity bar of
 * Options > Edit Colors: `held` while the fields follow the pointer with
 * the button held, `menu` while the menu "What's This?" that the right
 * button opened during the drag is open, `loose` once Esc has closed that
 * menu after the left button went up, while the fields follow the pointer
 * with no button held; `leftHeld` tells whether the left button is still
 * down.
 */
export interface ColorsDrag {
  phase: 'held' | 'menu' | 'loose';
  leftHeld: boolean;
}

/**
 * What happens during such a drag: a move of the mouse, with the buttons
 * its event tells of (`button` is the one that changed, -1 for none), the
 * release of the last button held (the left one, or the right one released
 * after it: not measured, it ends the drag as before), the loss of the
 * pointer (its capture lost or the pointer cancelled), the menu "What's
 * This?" closed, by Esc or else, and a press of the left button anywhere.
 */
export type ColorsDragInput =
  | { type: 'move'; button: number; buttons: number; pointerType: string }
  | { type: 'release' }
  | { type: 'lost' }
  | { type: 'menu-closed'; byEscape: boolean }
  | { type: 'press' };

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
 * button does not end the drag: the menu takes it. Esc then closes the
 * menu and the drag goes on with the button up: the fields take the
 * pointer's place at once (matrix 0/0/90 and Lum 0 with the pointer at the
 * area's lower edge) and follow its moves (1 of 1), until the next left
 * click ends it (1 of 1). Windows 95 Paint keeps the pointer inside the
 * area all the while, which a page cannot do: here the fields follow it
 * beside the area as during the drag, and a press of the left button
 * anywhere ends the drag and does what it does anyway.
 *
 * Not measured: Esc with the left button still held; here the drag goes on
 * as before the menu, until the release. The menu closed otherwise (its
 * entry chosen, a press outside of it, Shift+F10); here that ends the drag,
 * as the left release did before. The right button pressed and released
 * again while the menu is open; here it does nothing to the drag. A right
 * click alone once Esc has closed the menu, with the left button up: here
 * it opens the help's own menu "What's This?" of the part under the
 * pointer, as without a drag, and the fields keep following the pointer
 * while that menu is open; Esc closes it, and the drag goes on.
 */
export function getColorsDragStep(
  drag: ColorsDrag,
  input: ColorsDragInput,
): ColorsDragStep {
  switch (drag.phase) {
    case 'held':
      return getHeldStep(drag, input);
    case 'menu':
      return getMenuStep(drag, input);
    case 'loose':
      return getLooseStep(drag, input);
  }
}

const ENDS: ColorsDragStep = { takesPoint: false, opensMenu: false };

function getHeldStep(drag: ColorsDrag, input: ColorsDragInput): ColorsDragStep {
  switch (input.type) {
    case 'move':
      return isRightReleaseOfMouse(input)
        ? {
            drag: { ...drag, phase: 'menu' },
            takesPoint: false,
            opensMenu: true,
          }
        : { drag, takesPoint: true, opensMenu: false };
    case 'release':
      return { takesPoint: true, opensMenu: false };
    case 'lost':
      return ENDS;
    default:
      return { drag, takesPoint: false, opensMenu: false };
  }
}

function getMenuStep(drag: ColorsDrag, input: ColorsDragInput): ColorsDragStep {
  switch (input.type) {
    case 'release':
    case 'lost':
      return {
        drag: { ...drag, leftHeld: false },
        takesPoint: false,
        opensMenu: false,
      };
    case 'menu-closed':
      return input.byEscape
        ? {
            drag: { ...drag, phase: drag.leftHeld ? 'held' : 'loose' },
            takesPoint: true,
            opensMenu: false,
          }
        : ENDS;
    default:
      return { drag, takesPoint: false, opensMenu: false };
  }
}

function getLooseStep(
  drag: ColorsDrag,
  input: ColorsDragInput,
): ColorsDragStep {
  if (input.type === 'press') {
    return ENDS;
  }
  return {
    drag,
    takesPoint: input.type === 'move' && input.pointerType === 'mouse',
    opensMenu: false,
  };
}
