/**
 * Where the parts of an option button lie in its control, in pixels from the
 * control's upper left corner.
 */
export interface OptionButtonLayout {
  circleLeft: number;
  circleTop: number;
  /**
   * Where the text's line of 13 pixels begins.
   */
  textLeft: number;
  textTop: number;
  /**
   * The dotted rectangle of the focus begins one pixel left of the text and
   * spans the control's height.
   */
  focusLeft: number;
}

/**
 * Returns where the circle, the text and the dotted rectangle of the focus
 * lie in an option button's control of the given height.
 *
 * Measured in Windows 95 Paint: the circle begins one pixel right of and one
 * pixel below the control's upper left corner, in controls 16 pixels high
 * (Image > Attributes, Stretch and Skew, Custom Zoom, the angles of Flip and
 * Rotate) and 15 pixels high (the other three of Flip and Rotate). The text
 * begins 18 pixels right of the control's left edge; its line of 13 pixels
 * (the underline of the underlined letter in its twelfth row) begins 2
 * pixels below the control's top in a control 16 pixels high and 1 pixel
 * below in one 15 pixels high. The dotted rectangle of the focus begins 17
 * pixels right of the control's left edge and spans its whole height. (Only
 * these two heights were measured; the text's place fits both as the middle
 * of the control, rounded up.)
 */
export function getOptionButtonLayout(height: number): OptionButtonLayout {
  return {
    circleLeft: 1,
    circleTop: 1,
    textLeft: 18,
    textTop: Math.ceil((height - 13) / 2),
    focusLeft: 17,
  };
}

/**
 * The arrow keys, and whether they go to the next option button of a group
 * or to the one before.
 */
export const ARROW_KEY_STEPS: Partial<Record<string, 1 | -1>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/**
 * Returns whether an arrow key leaves the option buttons of a group as they
 * are because it would go beyond the first or the last one, in a group whose
 * arrows do not go round. `index` is the place of the focused option button
 * among the `count` enabled ones of its group.
 *
 * Measured in Windows 95 Paint: in Flip and Rotate, Down at Rotate by angle
 * and Up and Left at Flip horizontal changed nothing, and in Custom Zoom Up
 * and Left at 100 % and Down and Right at 800 %, and in the group Colors
 * of Image > Attributes Left and Up at Black and white and Right and Down
 * at Colors; Right and Down went to the next option button, Left and Up to
 * the one before.
 */
export function staysAtEnd(key: string, index: number, count: number): boolean {
  const step = ARROW_KEY_STEPS[key];
  return (step === -1 && index === 0) || (step === 1 && index === count - 1);
}

/**
 * Returns the width of the box of a caption, in whole pixels: the caption,
 * rounded up, and one pixel on each side for the dotted rectangle of the
 * focus.
 *
 * Measured in Windows 95 Paint: the rectangle begins one pixel left of the
 * text and ends one pixel beyond its width ("Flip horizontal", 64 pixels
 * wide from x 93: the rectangle from x 92 to x 157).
 */
export function getTextBoxWidth(captionWidth: number): number {
  return Math.ceil(captionWidth) + 2;
}
