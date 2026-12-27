/**
 * The class of every edit control (a text field of a dialog), see
 * renderEditControl().
 */
export const EDIT_CONTROL_CLASS = 'edit-control';

/**
 * The width of an edit control's sunken frame, in pixels on every side.
 *
 * Measured in Windows 95 Paint, in Image > Attributes and Stretch and Skew:
 * an outer ring of dark grey and white and an inner ring of black and light
 * grey, one pixel each.
 */
export const EDIT_CONTROL_FRAME = 2;

/**
 * The height of the text's line in an edit control, in pixels.
 *
 * Measured in Windows 95 Paint: the selected text's band and the caret are
 * 13 rows high, the rows of the face's cell.
 */
export const EDIT_CONTROL_LINE = 13;

/**
 * The room between an edit control's frame and its text, in pixels.
 */
export interface EditControlPadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Returns the room between the frame of an edit control of the given height
 * and its text, so that a line of 13 pixels lies where it lies in Windows 95
 * Paint. The browser puts the text's line in the middle of what is left, so
 * the room below is the rest of the height.
 *
 * Measured in Windows 95 Paint: the text's cell of 13 rows begins 3 pixels
 * right of and 3 pixels below the control's upper left corner (Width of
 * Image > Attributes, 45 by 23 pixels from (306, 230) of the screen: "1024"
 * selected from x 309, rows 233 to 245; Stretch horizontally of Stretch and
 * Skew, 66 by 23 from (187, 184): "100" selected from x 190). The text's
 * area ends one pixel before the frame on the right: the band of a selected
 * long text reaches x 347 in Width, whose frame begins at 349. Only
 * controls 23 pixels high were measured.
 */
export function getEditControlPadding(height: number): EditControlPadding {
  const top = 1;
  return {
    top,
    right: 1,
    bottom: Math.max(
      0,
      height - 2 * EDIT_CONTROL_FRAME - top - EDIT_CONTROL_LINE,
    ),
    left: 1,
  };
}

/**
 * Returns whether a point lies on the frame of an edit control of the given
 * size, in pixels from its upper left corner.
 *
 * Measured in Windows 95 Paint, in the Width field (306 to 350 by 230 to
 * 252 of the screen): the pointer is the I-beam at x 308 and 348 and at y
 * 232 and 250, and the arrow at x 307 and 349 and at y 231. With Height
 * focused and its text selected, a click at x 306 or 307 of Width left the
 * focus and the selection in Height; a click at 308 gave Width the focus.
 */
export function isOnEditControlFrame(
  x: number,
  y: number,
  width: number,
  height: number,
): boolean {
  return (
    x < EDIT_CONTROL_FRAME ||
    y < EDIT_CONTROL_FRAME ||
    x >= width - EDIT_CONTROL_FRAME ||
    y >= height - EDIT_CONTROL_FRAME
  );
}

/**
 * The parts of a key press that decide whether an edit control ignores it.
 */
type KeyPress = Pick<
  KeyboardEvent,
  'key' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey'
>;

/**
 * Returns whether an edit control ignores a key that the browser would act
 * on.
 *
 * Measured in Windows 95 Paint: Ctrl+A in the Width field selected nothing
 * and left the text as it was. Ctrl+Shift+A and Ctrl+Alt+A changed nothing
 * either: no selection, nothing typed (2 of 2); left to the browser.
 */
export function ignoresKey({
  key,
  ctrlKey,
  altKey,
  shiftKey,
  metaKey,
}: KeyPress): boolean {
  return (
    ctrlKey && !altKey && !shiftKey && !metaKey && key.toLowerCase() === 'a'
  );
}
