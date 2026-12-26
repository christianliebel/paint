import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * The cross of the close button, 8 by 9 pixels.
 */
const CLOSE_CROSS =
  'M0,1h2v1h1v1h2V2h1V1h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0V1z';

@customElement('paint-window-title-bar-button')
export class TitleBarButton extends LitElement {
  @property({ type: Boolean }) help = false;
  @property({ type: Boolean }) close = false;
  /**
   * The buttons of a window that can be minimized and maximized, and the
   * one that takes a maximized window back to its size. Measured in
   * Windows 95, on the topic window of Paint's help: the minimize button
   * has a bar of 6 by 2 pixels 4 pixels from its left and 9 from its top,
   * the maximize button a box of 9 by 9 pixels with a top line 2 pixels
   * high, 3 pixels from its left and 2 from its top, both buttons of 16 by
   * 14 pixels next to each other, 2 pixels before the close button. The
   * restore button, read on Paint's own maximized window, has two boxes of
   * 6 by 6 pixels drawn over each other.
   */
  @property({ type: Boolean }) minimize = false;
  @property({ type: Boolean }) maximize = false;
  @property({ type: Boolean }) restore = false;
  /**
   * The button of a tool window's title bar. Measured in Windows 95 Paint, in
   * the Fonts window: 13 by 11 pixels, with a cross of 6 by 5 pixels.
   */
  @property({ type: Boolean, reflect: true }) small = false;
  /**
   * A button that cannot be pressed. Measured in Windows 95 Paint, on the
   * close button of the question about black and white: the cross is dark
   * grey with a white copy one pixel to the right and below; held with the
   * mouse, the button is drawn as before, and a click on it closes nothing.
   */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * Shows the button pushed while it is not held. Measured in Windows 95
   * Paint: the question-mark button of a dialog stays pushed all the time
   * the pointer has the question mark.
   */
  @property({ type: Boolean, reflect: true }) pressed = false;

  static get styles(): CSSResultGroup {
    return css`
      /*
       * Measured in Windows 95 Paint, on the question-mark button and the
       * close button of a dialog: a white line above and left, a black one
       * below and right that covers the corners they share, and a grey
       * line inside it below and right; at True Color the line inside the
       * white one, above and left, is the light edge colour, and the grey
       * line covers the corners it shares with it.
       */
      :host {
        box-sizing: border-box;
        width: 16px;
        height: 14px;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      div.wrapper {
        box-sizing: border-box;
        height: 12px;
        border: 1px solid transparent;
        display: flex;
        justify-content: center;
      }

      /*
       * Measured in Windows 95 Paint, on the question-mark button: pushed,
       * it has a black line above and left, a white one below and right
       * that covers the corners they share, and inside them a grey line
       * above and left and one of the light edge colour (at True Color)
       * below and right that covers theirs.
       */
      :host(:active:hover),
      :host([pressed]) {
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-darker),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-dark);
      }

      :host(:active:hover) svg,
      :host([pressed]) svg {
        margin: 1px 0 0 1px;
      }

      path {
        fill: currentColor;
      }

      /*
       * Measured in Windows 95 Paint, on the greyed close button of the
       * question about black and white: held, it has the lines it has at
       * rest, corners included.
       */
      :host([disabled]:active:hover) {
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host([disabled]:active:hover) svg {
        margin: 0;
      }

      :host([disabled]) path.shadow {
        fill: var(--button-light);
      }

      :host([disabled]) path {
        fill: var(--button-dark);
      }

      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one. Measured in
       * Windows 95 Paint at True Color: at rest, the line inside the white
       * one is the light edge colour, as on the buttons of the dialogs.
       */
      :host([small]),
      :host([small]:active:hover) {
        width: 13px;
        height: 11px;
        padding: 0;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host([small]:active:hover) {
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-light),
          inset 2px 2px var(--button-dark);
      }

      :host([small]) div.wrapper,
      :host([small]:active:hover) div.wrapper {
        height: 11px;
        border: 0;
        justify-content: flex-start;
      }

      :host([small]) svg,
      :host([small]:active:hover) svg {
        margin: 3px 0 0 3px;
      }

      :host([small]:active:hover) svg {
        margin: 4px 0 0 4px;
      }
    `;
  }

  constructor() {
    super();

    this.addEventListener('pointerdown', (evt) => {
      evt.stopPropagation();
      // A button that cannot be pressed leaves the focus where it is.
      if (this.disabled) {
        evt.preventDefault();
      }
    });
  }

  render(): TemplateResult {
    return html` <div class="wrapper">${this.getButton()}</div> `;
  }

  getButton(): TemplateResult | void {
    // The glyphs of these buttons are placed in the whole inside of the
    // button, 12 by 10 pixels, which is not centred.
    if (this.minimize) {
      return html`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M2,7h6v2H2V7z" />
        </svg>
      `;
    }

    if (this.maximize) {
      return html`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M1,0h9v9H1V0zM2,2v6h7V2H2z" />
        </svg>
      `;
    }

    if (this.restore) {
      return html`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M3,0h6v6H7V5h1V2H4v1H3V0zM1,3h6v6H1V3zM2,5v3h4V5H2z" />
        </svg>
      `;
    }

    if (this.help) {
      return html`
        <svg viewBox="0 0 6 9" width="6" height="9">
          <path d="M0,1h1V0h4v1h1v2H5v1H4v2H2V4h1V3h1V1H2v2H0V1z" />
          <path d="M2,7h2v2H2V7z" />
        </svg>
      `;
    }

    if (this.close && this.small) {
      return html`
        <svg viewBox="0 0 6 5" width="6" height="5">
          <path
            d="M0,0h2v1h2V0h2v1H5v1H4v1h1v1h1v1H4V4H2v1H0V4h1V3h1V2H1V1H0V0z"
          />
        </svg>
      `;
    }

    if (this.close && this.disabled) {
      return html`
        <svg viewBox="0 0 9 10" width="9" height="10">
          <path class="shadow" transform="translate(1 1)" d="${CLOSE_CROSS}" />
          <path d="${CLOSE_CROSS}" />
        </svg>
      `;
    }

    if (this.close) {
      return html`
        <svg viewBox="0 0 8 9" width="8" height="9">
          <path d="${CLOSE_CROSS}" />
        </svg>
      `;
    }
  }
}
