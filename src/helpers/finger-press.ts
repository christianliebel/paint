/**
 * A box on the page, in pixels of the window.
 */
export interface PageBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Returns whether a finger at the given place of the window lies on a box:
 * its left and upper edge belong to it, its right and lower edge do not.
 */
export function isFingerOn(
  { clientX, clientY }: Pick<PointerEvent, 'clientX' | 'clientY'>,
  { left, top, right, bottom }: PageBox,
): boolean {
  return (
    clientX >= left && clientX < right && clientY >= top && clientY < bottom
  );
}

/**
 * Returns whether the end of a finger's press presses a push button: only
 * a finger lifted on the button, never one the browser took over, and not
 * after the press was lost (the focus went away meanwhile, or the press was
 * refused), as for the release of the mouse button.
 */
export function pressesAtFingerRelease(
  type: string,
  isOn: boolean,
  isPressLost: boolean,
): boolean {
  return type === 'pointerup' && isOn && !isPressLost;
}
