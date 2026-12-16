import { css, html, TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ref } from 'lit/directives/ref.js';
import { inlineStyle } from '../helpers/inline-style';
import {
  getOptionButtonLayout,
  getTextBoxWidth,
  staysAtEnd,
} from '../helpers/option-button';
import { renderMnemonic } from '../helpers/render-mnemonic';

/**
 * What an option button shows and does.
 */
export interface OptionButton {
  /**
   * The group: one option button of a group is chosen.
   */
  name: string;
  value?: string;
  caption: string;
  /**
   * The underlined letter of the caption.
   */
  mnemonic?: string;
  checked: boolean;
  disabled?: boolean;
  /**
   * The height of the control in pixels, 16 unless given.
   */
  height?: number;
  /**
   * Classes of the control, for the dialog to place it.
   */
  className?: string;
  /**
   * The name for assistive technology, if the caption is not enough.
   */
  label?: string;
  /**
   * Whether the arrow keys go from the last option button of the group to
   * the first and back, as they do unless told otherwise.
   */
  goesRound?: boolean;
  onChange: () => void;
}

/**
 * Lets the arrow keys stop at the ends of a group whose arrows do not go
 * round, and shows the option button pressed while the space bar is held on
 * it.
 *
 * Measured in Windows 95 Paint: Space held on an option button shows it
 * pressed, chosen or not; it is chosen when Space comes up.
 */
function onKeyDown(event: KeyboardEvent, goesRound: boolean): void {
  const input = event.currentTarget as HTMLInputElement;
  if (event.key === ' ') {
    input.parentElement?.toggleAttribute('data-space-held', true);
    return;
  }
  if (goesRound) {
    return;
  }

  const group = [
    ...(input.getRootNode() as ParentNode).querySelectorAll<HTMLInputElement>(
      'input[type="radio"]',
    ),
  ].filter((other) => other.name === input.name && !other.disabled);
  if (staysAtEnd(event.key, group.indexOf(input), group.length)) {
    event.preventDefault();
  }
}

function releaseSpace(event: Event): void {
  (event.currentTarget as Element).parentElement?.removeAttribute(
    'data-space-held',
  );
}

/**
 * Keeps the focus and the look of the option buttons from a button other
 * than the left one.
 *
 * Measured in Windows 95 Paint: the right button neither chooses an option
 * button nor gives it the focus, and does not show it pressed.
 */
function onMouseDown(event: MouseEvent): void {
  if (event.button !== 0) {
    event.preventDefault();
  }
}

/**
 * Renders an option button: an `<input type="radio">` that keeps the state,
 * the focus and the keys, under a circle of whole pixels and the caption.
 * The input lies over the whole control. The dialog includes
 * `optionButtonStyles` in its styles and gives the control its place and
 * its width as the least width: a caption wider than the control widens it.
 *
 * The circle is 12 by 12 pixels with a sunken edge of four tones, dark grey
 * and black above left, white and light grey below right, one path per tone;
 * the inside and the dot are paths of their own. Every path is made of
 * rectangles on whole pixels, so the circle is sharp at whole device scales
 * (1, 2, 3); at 1.25 or 1.5 the browser smooths it, as it does the app's
 * other pictures.
 *
 * Measured in Windows 95 Paint: a click anywhere on the control chooses the
 * option button, one pixel outside of it does not. The press gives it the
 * focus; the release chooses it if the pointer is still on it, and leaves it
 * focused but not chosen otherwise. A double click chooses it as a click
 * does, a click on the chosen one gives it the focus. A press on a disabled
 * option button chooses nothing and leaves the focus where it was: it lands
 * on the control, and the dialog keeps the focus (`keepFocus`).
 */
export function renderOptionButton({
  name,
  value,
  caption,
  mnemonic,
  checked,
  disabled = false,
  height = 16,
  className = '',
  label,
  goesRound = true,
  onChange,
}: OptionButton): TemplateResult {
  const layout = getOptionButtonLayout(height);
  return html`<label
    class="option-button ${className}"
    style="${inlineStyle({
      height: `${height}px`,
      '--circle-left': `${layout.circleLeft}px`,
      '--circle-top': `${layout.circleTop}px`,
      '--text-left': `${layout.textLeft}px`,
      '--text-top': `${layout.textTop}px`,
      '--focus-left': `${layout.focusLeft}px`,
    })}"
    ><input
      type="radio"
      name="${name}"
      value="${value ?? ''}"
      aria-label="${ifDefined(label)}"
      .checked="${checked}"
      ?disabled="${disabled}"
      @change="${onChange}"
      @keydown="${(event: KeyboardEvent) => onKeyDown(event, goesRound)}"
      @keyup="${(event: KeyboardEvent) =>
        event.key === ' ' && releaseSpace(event)}"
      @blur="${releaseSpace}"
      @mousedown="${onMouseDown}"
    /><svg class="circle" viewBox="0 0 12 12" aria-hidden="true">
      <path
        class="shadow"
        d="M4,0h4v1H4zM2,1h2v1H2zM8,1h2v1H8zM1,2h1v2H1zM0,4h1v4H0zM1,8h1v2H1z"
      />
      <path
        class="dark-shadow"
        d="M4,1h4v1H4zM2,2h2v1H2zM8,2h2v1H8zM2,3h1v1H2zM1,4h1v4H1zM2,8h1v1H2z"
      />
      <path
        class="highlight"
        d="M10,2h1v2H10zM11,4h1v4H11zM10,8h1v2H10zM2,10h2v1H2zM8,10h2v1H8zM4,11h4v1H4z"
      />
      <path
        class="light"
        d="M9,3h1v1H9zM10,4h1v4H10zM9,8h1v1H9zM2,9h2v1H2zM8,9h2v1H8zM4,10h4v1H4z"
      />
      <path
        class="inside"
        d="M4,2h4v1H4zM3,3h6v1H3zM2,4h8v4H2zM3,8h6v1H3zM4,9h4v1H4z"
      />
      <path class="dot" d="M5,4h2v1H5zM4,5h4v2H4zM5,7h2v1H5z" /></svg
    ><span class="text"
      ><span class="caption-text" ${ref(fitCaption)}
        >${renderMnemonic(caption, mnemonic)}</span
      ></span
    ></label
  >`;
}

/**
 * Keeps the box of a caption, and with it the dotted rectangle of the focus
 * and the control, as wide as the caption rounded up to whole pixels, also
 * when the caption's font arrives later. A caption taken out of the page
 * (its dialog closed) is measured once more, with no box, and its observer
 * lets go of it then.
 */
function fitCaption(caption?: Element): void {
  if (!caption || observedCaptions.has(caption)) {
    return;
  }

  observedCaptions.add(caption);
  const observer = new ResizeObserver(() => {
    const box = caption.parentElement;
    if (!caption.isConnected) {
      observer.disconnect();
    } else if (box) {
      box.style.width = `${getTextBoxWidth(caption.getBoundingClientRect().width)}px`;
    }
  });
  observer.observe(caption);
}

const observedCaptions = new WeakSet<Element>();

/**
 * The look of the option buttons of `renderOptionButton`.
 *
 * Measured in Windows 95 Paint: the inside of the circle is light grey
 * instead of white while the left button is held on the focused option
 * button (white again while the pointer is off it), while the space bar is
 * held, and while the option button is disabled. The dot of a disabled one
 * is dark grey instead of black, and its caption dark grey with a white copy
 * one pixel right of and below it (the underline too). The dotted rectangle
 * of the focus covers every second pixel, beginning with its upper left
 * corner, and turns the light grey under it black and black light grey. It
 * reaches one pixel beyond the text on the left and on the right, but not
 * beyond the control; the captions there fit their controls ("800%" reaches
 * one pixel past its control, and the rectangle is cut there).
 *
 * The app's own, for fonts wider than the original's: a caption can reach
 * past its control. The control then widens to the caption, rounded up to
 * whole pixels, so that every letter of it takes the pointer and the
 * rectangle goes round the whole caption instead of through its letters;
 * but never beyond the room up to its neighbour, where the caption is cut
 * instead of covering the neighbour or being covered by it.
 *
 * Built for the browsers of the project's build target (Chrome and Edge
 * 111, Firefox 114, Safari 16.4): only features they all know.
 *
 * Not measured: the browser's own menu on the right button (not prevented),
 * a touch held on an option button (it shows no pressed look), and the dark
 * colour scheme (the dots of the rectangle are black on a dark face).
 */
export const optionButtonStyles = css`
  .option-button {
    position: relative;
    display: flex;
    box-sizing: border-box;
    width: max-content;
    white-space: nowrap;
  }

  /*
   * The dialog gives each control its least width (the measured one) and
   * its greatest (the room up to its neighbour); a caption between them
   * widens the control.
   */

  /*
   * The input lies over the whole control, and over a caption that reaches
   * past it, and takes the pointer.
   */
  .option-button input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    appearance: none;
  }

  .option-button svg.circle,
  .option-button span.text {
    pointer-events: none;
  }

  /*
   * A press on a disabled option button lands on the control, so that the
   * dialog sees it and can leave the focus where it is.
   */
  .option-button input:disabled {
    pointer-events: none;
  }

  .option-button svg.circle {
    position: absolute;
    left: var(--circle-left);
    top: var(--circle-top);
    width: 12px;
    height: 12px;
    shape-rendering: crispEdges;
  }

  .option-button path.shadow {
    fill: var(--button-dark);
  }

  .option-button path.dark-shadow {
    fill: var(--button-darker);
  }

  .option-button path.highlight {
    fill: var(--button-light);
  }

  /*
   * Measured in Windows 95 Paint at True Color: the inner ring's arc below
   * and right is the light edge colour, also when the button is greyed.
   */
  .option-button path.light {
    fill: var(--button-face-light);
  }

  .option-button path.inside {
    fill: white;
  }

  .option-button path.dot {
    fill: black;
    visibility: hidden;
  }

  .option-button input:checked ~ svg path.dot {
    visibility: visible;
  }

  .option-button input:disabled ~ svg path.inside,
  .option-button input:enabled:focus:active:hover ~ svg path.inside,
  .option-button[data-space-held] svg path.inside {
    fill: var(--button-face);
  }

  .option-button input:disabled ~ svg path.dot {
    fill: var(--button-dark);
  }

  /*
   * The text with room for the dotted rectangle of the focus around it: one
   * pixel left and right of the text, as high as the control.
   */
  .option-button span.text {
    position: relative;
    flex: 0 1 auto;
    min-width: 0;
    margin-left: var(--focus-left);
    height: 100%;
    overflow: hidden;
    box-sizing: border-box;
    padding: var(--text-top) 1px 0 calc(var(--text-left) - var(--focus-left));
    line-height: 13px;
  }

  .option-button input:disabled ~ span.text {
    color: var(--disabled-text);
    text-shadow: 1px 1px var(--disabled-text-backdrop);
  }

  /*
   * The dotted rectangle: a pattern of 2 by 2 pixels from its upper left
   * corner, cut to its edge, that turns light grey black and black light
   * grey.
   */
  .option-button span.caption-text {
    display: inline-block;
  }

  .option-button span.text::after {
    content: '';
    position: absolute;
    inset: 0;
    display: none;
    background: repeating-conic-gradient(
        transparent 0 25%,
        var(--button-face) 0 50%
      )
      0 0 / 2px 2px;
    clip-path: polygon(
      evenodd,
      0 0,
      100% 0,
      100% 100%,
      0 100%,
      0 0,
      1px 1px,
      1px calc(100% - 1px),
      calc(100% - 1px) calc(100% - 1px),
      calc(100% - 1px) 1px,
      1px 1px
    );
    mix-blend-mode: difference;
  }

  .option-button input:focus ~ span.text::after {
    display: block;
  }
`;

/**
 * A group of option buttons: a frame with its caption, of whole pixels. The
 * dialog gives it its height and the room above its first row (the caption's
 * line is 15 pixels high); the rows begin 9 pixels right of the frame's left
 * edge.
 *
 * Measured in Windows 95 Paint, in Image > Attributes, Flip and Rotate and
 * Custom Zoom (Stretch and Skew lays out its groups itself): the first
 * option button of every group lies 9 pixels right of the group's left
 * edge.
 */
export const optionGroupStyles = css`
  fieldset {
    box-sizing: border-box;
    margin: 0;
    padding: 0 0 0 7px;
  }

  fieldset > legend {
    line-height: 15px;
  }
`;
