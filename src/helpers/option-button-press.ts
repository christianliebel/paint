import { isPressRefused } from './dialog-keys';

/**
 * The parts of a mouse event that the option buttons' handlers need.
 */
type OptionButtonEvent = Pick<MouseEvent, 'preventDefault'> &
  Partial<Pick<MouseEvent, 'button' | 'detail'>> & {
    currentTarget: unknown;
  };

/**
 * The option buttons whose last press chooses nothing, see
 * onOptionButtonMouseDown().
 */
const refusedPresses = new WeakSet<object>();

/**
 * Keeps the focus and the look of an option button from a button other
 * than the left one, and notes whether the press is refused because the
 * space bar is held on a push button of the dialog, see isPressRefused().
 *
 * Measured in Windows 95 Paint: the right button neither chooses an option
 * button nor gives it the focus, and does not show it pressed.
 */
export function onOptionButtonMouseDown(event: OptionButtonEvent): void {
  if (event.button !== 0) {
    event.preventDefault();
  }
  const input = event.currentTarget as Node;
  if (isPressRefused(input.getRootNode() as ShadowRoot, input)) {
    refusedPresses.add(input);
  } else {
    refusedPresses.delete(input);
  }
}

/**
 * Lets the press of the left button that is held on an option button
 * choose nothing once the focus leaves it, see onOptionButtonClick().
 *
 * Measured in Windows 95 Paint, in Image > Attributes: with the left
 * button held on Inches, the right arrow moved the focus and the choice to
 * cm, and the release chose nothing. Inches showed at rest meanwhile, not
 * chosen, as OK did when Tab left it held (2 of 2).
 */
export function onOptionButtonBlur(event: { currentTarget: unknown }): void {
  const input = event.currentTarget as Element;
  if (input.matches(':active')) {
    refusedPresses.add(input);
  }
}

/**
 * Lets the click of a refused press choose nothing, see
 * onOptionButtonMouseDown(). A click of the keys (the space bar on the
 * option button, an arrow key) counts no press of the mouse and is never
 * refused.
 *
 * Measured in Windows 95 Paint, in View > Zoom > Custom with 400 % chosen
 * and the space bar held on OK: a click on 200 % chose nothing and took no
 * focus (see keepFocus()), OK showed at rest, and the release of the space
 * bar pressed nothing. Measured as well, in Image > Attributes with the
 * space bar held on Cancel: a double click on Cm chose Cm and gave it the
 * focus, Cancel came up, and the release of the space bar did nothing (2
 * of 2); here the first press ends the hold and the second chooses.
 */
export function onOptionButtonClick(event: OptionButtonEvent): void {
  if (
    (event.detail ?? 0) > 0 &&
    refusedPresses.has(event.currentTarget as object)
  ) {
    event.preventDefault();
  }
}
