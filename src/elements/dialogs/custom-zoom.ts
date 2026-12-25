import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MAGNIFIER_SIZES } from '../../data/magnifier-sizes';
import {
  focusWhenShown,
  focusWhenUpdated,
  keepFocus,
} from '../../helpers/dialog-focus';
import { placeBelowMenuBar, placeWhenShown } from '../../helpers/dialog-place';
import { DialogKeys } from '../../helpers/dialog-key-controller';
import { findMnemonic } from '../../helpers/dialog-keys';
import { getDialogTitleMenu } from '../../helpers/open-title-menu';
import {
  optionButtonStyles,
  optionGroupStyles,
  renderOptionButton,
} from '../option-button';

export interface CustomZoomResult {
  magnifierSize: number;
}

/**
 * Where the dialog opens: the upper left corner of its frame, in pixels from
 * the lower left corner of the menu bar, see placeBelowMenuBar().
 *
 * Measured in Windows 95 Paint: at (28, 68) from the corner of Paint's
 * window, whatever its size and place: read with the window at seven
 * places, kept off the screen's right or lower edge at three of them.
 */
const PLACE = { x: 24, y: 26 };

/**
 * The dialog of View > Zoom > Custom.
 *
 * Measured in Windows 95 Paint: Tab goes from the chosen option button (one
 * stop for the group) to OK and to Cancel, and Shift+Tab the other way.
 * Alt and a digit, or the digit alone where an option button or a push
 * button has the focus, choose the option button of that size with the
 * focus (Alt+4, 8 alone). Enter presses the default button and Esc and the
 * close button are Cancel, see DialogKeys. OK and Cancel have no underlined
 * letter.
 */
@customElement('paint-dialog-custom-zoom')
export class CustomZoom extends LitElement {
  @property({ type: Number, attribute: false }) currentMagnifierSize = 1;

  @state() selectedMagnifierSize = 1;

  protected readonly keys = new DialogKeys(this, {
    cancel: () => this.onCancel(),
    titleMenu: getDialogTitleMenu(this),
    mnemonic: findMnemonic(
      Object.fromEntries(
        MAGNIFIER_SIZES.map((size) => [
          size.toString(),
          () => this.chooseSize(size),
        ]),
      ),
    ),
  });

  static get styles(): CSSResultGroup {
    return css`
      ${optionButtonStyles}
      ${optionGroupStyles}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      paint-window {
        width: 306px;
      }

      div.container {
        display: flex;
        margin: 11px 11px 12px;
      }

      div.container > form {
        flex: 1;
      }

      div.container > form > div.current-level {
        display: flex;
        height: 15px;
        margin-bottom: 7px;
      }

      div.container > form > div.current-level > span.label {
        margin-left: 10px;
        width: 128px;
      }

      /*
       * Measured in Windows 95 Paint: the group is 93 pixels high, 33 pixels
       * below the top of the dialog's area, and the dialog's area 138 pixels
       * high; the first row of option buttons lies 29 pixels below the group's
       * top. The option buttons are 44 by 16 pixels, 100 %, 400 % and 800 % in
       * a row, one every 57 pixels, and 200 % and 600 % 31 pixels below 100 %
       * and 400 %. A wider caption widens its control up to its neighbour or
       * the group's edge (the app's own, for fonts wider than the original's).
       */
      div.container > form > fieldset {
        height: 93px;
        padding-top: 14px;
      }

      div.container > form > fieldset > div.zoom-levels {
        position: relative;
        height: 47px;
      }

      div.zoom-levels > .option-button {
        position: absolute;
        min-width: 44px;
        max-width: 57px;
      }

      .zoom-1,
      .zoom-2 {
        left: 0;
      }

      .zoom-4,
      .zoom-6 {
        left: 57px;
      }

      div.zoom-levels > .zoom-8 {
        left: 114px;
        max-width: 66px;
      }

      .zoom-1,
      .zoom-4,
      .zoom-8 {
        top: 0;
      }

      .zoom-2,
      .zoom-6 {
        top: 31px;
      }

      div.container > div.buttons {
        display: flex;
        flex-direction: column;
        margin: 0 1px 0 11px;
      }

      div.container > div.buttons > paint-button {
        margin-bottom: 5px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `;
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    this.selectedMagnifierSize = this.currentMagnifierSize;
    // Measured in Windows 95 Paint: the option button of the current size
    // has the focus.
    placeWhenShown(this, (window) => placeBelowMenuBar(this, window, PLACE));
    focusWhenShown(this, 'input[type="radio"]:checked');
  }

  render(): TemplateResult {
    return html`
      <paint-window caption="Custom Zoom" help close @mousedown="${keepFocus}">
        <div class="container">
          <form>
            <div class="current-level">
              <span class="label">Current zoom:</span>
              <span>${this.currentMagnifierSize * 100}</span>
            </div>
            <fieldset>
              <legend>Zoom to</legend>
              <div class="zoom-levels">
                ${MAGNIFIER_SIZES.map((size) =>
                  renderOptionButton({
                    name: 'zoom',
                    value: size.toString(),
                    caption: `${size * 100}%`,
                    mnemonic: size.toString(),
                    className: `zoom-${size}`,
                    goesRound: false,
                    checked: this.selectedMagnifierSize === size,
                    onChange: () => (this.selectedMagnifierSize = size),
                  }),
                )}
              </div>
            </fieldset>
          </form>
          <div class="buttons">
            <paint-button @click="${() => this.onOk()}" tabindex="0"
              >OK</paint-button
            >
            <paint-button @click="${() => this.onCancel()}" tabindex="0"
              >Cancel
            </paint-button>
          </div>
        </div>
      </paint-window>
    `;
  }

  /**
   * Chooses a size and gives its option button the focus.
   */
  private chooseSize(size: number): void {
    this.selectedMagnifierSize = size;
    focusWhenUpdated(this, `input[value="${size}"]`);
  }

  onOk(): void {
    this.dispatchEvent(
      new CustomEvent<CustomZoomResult>('close', {
        detail: { magnifierSize: this.selectedMagnifierSize },
      }),
    );
  }

  onCancel(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }
}
