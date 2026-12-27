import { css, html, TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  EDIT_CONTROL_CLASS,
  getEditControlPadding,
  ignoresKey,
  isOnEditControlFrame,
} from '../helpers/edit-control';
import { inlineStyle } from '../helpers/inline-style';

/**
 * What an edit control (a text field of a dialog) shows and does.
 */
export interface EditControl {
  name: string;
  value: string;
  /**
   * Classes of the control, for the dialog to place it and give it its
   * width.
   */
  className?: string;
  /**
   * The name for assistive technology, if the text beside the control is
   * not enough.
   */
  label?: string;
  disabled?: boolean;
  /**
   * The height of the control in pixels, 23 unless given.
   */
  height?: number;
  onInput: (value: string) => void;
}

/**
 * Returns whether a pointer event lies on the frame of its edit control.
 */
function isOnFrame(event: MouseEvent): boolean {
  const input = event.currentTarget as HTMLElement;
  const { left, top, width, height } = input.getBoundingClientRect();
  return isOnEditControlFrame(
    Math.floor(event.clientX - left),
    Math.floor(event.clientY - top),
    width,
    height,
  );
}

/**
 * Leaves the focus where it is when a press lands on the frame.
 *
 * Measured in Windows 95 Paint: a click on the frame of the Width field left
 * the focus and the selection in the Height field.
 */
function onMouseDown(event: MouseEvent): void {
  if (isOnFrame(event)) {
    event.preventDefault();
  }
}

/**
 * Shows the arrow over the frame and the I-beam inside it.
 */
function onPointerMove(event: PointerEvent): void {
  (event.currentTarget as Element).toggleAttribute(
    'data-on-frame',
    isOnFrame(event),
  );
}

function onKeyDown(event: KeyboardEvent): void {
  if (ignoresKey(event)) {
    event.preventDefault();
  }
}

/**
 * Renders an edit control: an `<input type="text">` that keeps the value,
 * the caret, the selection, the keys, input methods and what assistive
 * technology reads, with the look of a dialog's edit control in Windows 95.
 * The dialog includes `editControlStyles` in its styles and gives the
 * control its place and its width.
 *
 * Measured in Windows 95 Paint: a press on the frame does nothing, a press
 * inside it gives the control the focus and puts the caret at the nearest
 * boundary between two characters; Ctrl+A does nothing. Home, End, the
 * arrows with Shift, Ctrl+X and Ctrl+V do what the browser does; Insert
 * does not switch to overwriting, nor does it in the browser.
 *
 * The browser's own: Ctrl+Z (Windows 95 Paint has one step of undo that a
 * second Ctrl+Z takes back, and puts the caret at the start of the text
 * after undoing a typed character), how far a long text scrolls (Windows
 * 95 Paint shows whole characters from the left of the text's area, the
 * browser scrolls by pixels) and the menu of the right button.
 */
export function renderEditControl({
  name,
  value,
  className = '',
  label,
  disabled = false,
  height = 23,
  onInput,
}: EditControl): TemplateResult {
  const padding = getEditControlPadding(height);
  return html`<input
    type="text"
    class="${EDIT_CONTROL_CLASS} ${className}"
    name="${name}"
    aria-label="${ifDefined(label)}"
    style="${inlineStyle({
      height: `${height}px`,
      padding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
    })}"
    .value="${value}"
    ?disabled="${disabled}"
    @input="${(event: Event) =>
      onInput((event.target as HTMLInputElement).value)}"
    @keydown="${onKeyDown}"
    @mousedown="${onMouseDown}"
    @pointermove="${onPointerMove}"
  />`;
}

/**
 * The outer ring of a sunken frame, one pixel, as background layers, the
 * first on top: white right and below with the corners, dark grey above
 * and left. The color matrix, the luminosity bar and the sample of Options
 * > Edit Colors have this ring alone.
 *
 * Measured in Windows 95 Paint at True Color.
 */
export const sunkenRingLayers = css`
  linear-gradient(var(--button-light), var(--button-light)) right 0 top 0 /
    1px 100%,
  linear-gradient(var(--button-light), var(--button-light)) left 0 bottom 0 /
    100% 1px,
  linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 / 100%
    1px,
  linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 / 1px
    100%
`;

/**
 * The sunken frame of two rings, one pixel each, as background layers for a
 * box with a transparent border of two pixels, the first layer on top:
 * white right and below, dark grey above and left, the light edge colour
 * and black the same one pixel further in, see editControlStyles. The
 * cells of Options > Edit Colors have the same frame.
 *
 * Measured in Windows 95 Paint at True Color; a screen of 256 colours shows
 * the face colour for the light edge colour.
 */
export const sunkenFrameLayers = css`
  ${sunkenRingLayers},
  linear-gradient(var(--button-face-light), var(--button-face-light)) right 1px
    top 0 / 1px 100%,
  linear-gradient(var(--button-face-light), var(--button-face-light)) left 0
    bottom 1px / 100% 1px,
  linear-gradient(var(--button-darker), var(--button-darker)) left 0 top 1px /
    100% 1px,
  linear-gradient(var(--button-darker), var(--button-darker)) left 1px top 0 /
    1px 100%
`;

/**
 * The look of the edit controls of `renderEditControl`.
 *
 * Measured in Windows 95 Paint: a sunken frame of two rings, one pixel each.
 * The outer ring is dark grey along the top row and down the left column
 * and white along the last column and the last row, which have the corners
 * they share with the dark grey; the inner ring is black along the second
 * row and down the second column and light grey along the last but one
 * column and row, which have the corners they share with the black. Inside
 * the frame the control is white and its text black; a disabled control is
 * light grey inside, with the same frame, and its text dark grey without the
 * white copy that a disabled caption has. Selected text is white on dark
 * blue, as high as the text's line. A control without the focus shows no
 * selection, as the browser does. The pointer is the I-beam inside the frame
 * and the arrow on the frame and over a disabled control.
 *
 * The frame is drawn as backgrounds of whole pixels under a transparent
 * border of two pixels, so that the text is cut inside the frame; at device
 * scales 1, 2 and 3 every pixel of it covers whole device pixels and has
 * one colour, at 1.25 or 1.5 the browser smooths it, as it does the app's
 * other pictures. The text takes the font of the page.
 *
 * The browser's own, as a page cannot set it: the caret (Windows 95 Paint
 * draws it one pixel wide over the text's 13 rows and inverts what is under
 * it, and shows it blinking also at the end of a selection, where the
 * browser shows none; here it is black), its blink, the I-beam's picture
 * (Windows 95 Paint's is 7 by 16 pixels and inverts what is under it), and
 * the band of selected text where the browser does not take the colours of
 * `::selection` in a field.
 *
 * Built for the browsers of the project's build target (Chrome and Edge
 * 111, Firefox 114, Safari 16.4): only features they all know.
 */
export const editControlStyles = css`
  .edit-control {
    box-sizing: border-box;
    margin: 0;
    border: 2px solid transparent;
    border-radius: 0;
    outline: none;
    appearance: none;
    opacity: 1;
    font: inherit;
    color: black;
    -webkit-text-fill-color: currentColor;
    caret-color: black;
    cursor: text;
    background: ${sunkenFrameLayers}, white;
    background-repeat: no-repeat;
    background-origin: border-box;
    background-clip: border-box;
  }

  .edit-control[data-on-frame] {
    cursor: default;
  }

  .edit-control::selection {
    color: var(--highlight-text);
    background-color: var(--highlight);
  }

  /*
   * A press on a disabled control lands on the dialog's face, which leaves
   * the focus where it is.
   */
  .edit-control:disabled {
    color: var(--disabled-text);
    background-color: var(--button-face);
    pointer-events: none;
  }
`;
