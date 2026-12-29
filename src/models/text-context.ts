import type { Point } from './point';
import type { Selection } from './selection';
import type { Size } from './size';

export interface TextContext extends Partial<Selection> {
  /**
   * Determines if text editing is currently active.
   */
  active: boolean;

  /**
   * Contains the current font family.
   */
  font: string;

  /**
   * Contains the font size.
   */
  size: number;

  /**
   * Contains the text that the size field of the Fonts window shows for the
   * size, if it is not the size's number, see readFontSize().
   */
  sizeShown?: string;

  /**
   * Determines if the text toolbar should be shown. Its actual visibility is
   * controlled by the view context.
   */
  showToolbar: boolean;

  /**
   * Determines if the text should be bold.
   */
  bold: boolean;

  /**
   * Determines if the text should be italic.
   */
  italic: boolean;

  /**
   * Determines if the text should be underlined.
   */
  underline: boolean;

  /**
   * Contains how many columns and rows the drag that made the box reached
   * from its press: a box that the edge cut small shows text only if it was
   * dragged far enough.
   */
  reach?: Size;

  /**
   * Where the Fonts window lies, in pixels of the browser's window, see
   * moveFontsWindowForBox(). It moves while it is hidden as well.
   */
  fontsWindow?: Point;
}
