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
import { optionButtonStyles, renderOptionButton } from '../option-button';

export interface CustomZoomResult {
  magnifierSize: number;
}

@customElement('paint-dialog-custom-zoom')
export class CustomZoom extends LitElement {
  @property({ type: Number, attribute: false }) currentMagnifierSize = 1;

  @state() selectedMagnifierSize = 1;

  static get styles(): CSSResultGroup {
    return css`
      ${optionButtonStyles}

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
        margin: 11px;
      }

      div.container > form {
        flex: 1;
      }

      div.container > form > div.current-level {
        display: flex;
        margin-bottom: 6px;
      }

      div.container > form > div.current-level > span.label {
        margin-left: 10px;
        width: 128px;
      }

      div.container > form > fieldset {
        margin: 0;
        /* Whole pixels, so that the option buttons lie on whole pixels. */
        padding: 4px 9px 8px;
      }

      /*
       * Measured in Windows 95 Paint: the option buttons are 44 by 16 pixels,
       * 100 %, 400 % and 800 % in a row, one every 57 pixels, and 200 % and
       * 600 % 31 pixels below 100 % and 400 %.
       */
      div.container > form > fieldset > div.zoom-levels {
        position: relative;
        height: 47px;
      }

      div.zoom-levels > .option-button {
        position: absolute;
        width: 44px;
      }

      .zoom-1,
      .zoom-2 {
        left: 0;
      }

      .zoom-4,
      .zoom-6 {
        left: 57px;
      }

      .zoom-8 {
        left: 114px;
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
    // has the focus. The window shows its content once it has rendered
    // itself, which can take the focus only then.
    void this.updateComplete.then(() =>
      requestAnimationFrame(() =>
        this.shadowRoot
          ?.querySelector<HTMLInputElement>('input[type="radio"]:checked')
          ?.focus(),
      ),
    );
  }

  render(): TemplateResult {
    return html`
      <paint-window caption="Custom Zoom" help close>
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
