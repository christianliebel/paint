import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { optionButtonStyles, renderOptionButton } from '../option-button';

interface FlipResult {
  action: 'flip';
  param: 'vertical' | 'horizontal';
}

interface RotateResult {
  action: 'rotate';
  param: 90 | 180 | 270;
}

export type FlipRotateResult = FlipResult | RotateResult;

@customElement('paint-dialog-flip-and-rotate')
export class FlipAndRotate extends LitElement {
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

      .content {
        display: flex;
        padding: 13px;
      }

      /* Whole pixels, so that the option buttons lie on whole pixels. */
      fieldset {
        padding: 4px 9px 8px;
      }

      /*
       * Measured in Windows 95 Paint: Flip horizontal (116 pixels wide), Flip
       * vertical and Rotate by angle (108 pixels wide) are 15 pixels high, one
       * every 21 pixels; the angles are 16 pixels high and 45, 47 and 50
       * pixels wide, 54 pixels further right, from 65 pixels below Flip
       * horizontal, one every 21 pixels.
       */
      .options {
        position: relative;
        width: 174px;
        height: 123px;
      }

      .options > .option-button {
        position: absolute;
        left: 0;
      }

      .flip-horizontal {
        top: 0;
        width: 116px;
      }

      .flip-vertical {
        top: 21px;
        width: 108px;
      }

      .rotate {
        top: 42px;
        width: 108px;
      }

      .options > .degree {
        left: 54px;
      }

      .degree-90 {
        top: 65px;
        width: 45px;
      }

      .degree-180 {
        top: 86px;
        width: 47px;
      }

      .degree-270 {
        top: 107px;
        width: 50px;
      }

      .buttons {
        width: 75px;
        display: flex;
        flex-direction: column;
        margin-left: 8px;
      }

      .buttons paint-button {
        margin-bottom: 5px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `;
  }

  readonly modes = [
    {
      value: 'flip-horizontal',
      text: 'Flip horizontal',
      mnemonic: 'F',
    },
    {
      value: 'flip-vertical',
      text: 'Flip vertical',
      mnemonic: 'v',
    },
    {
      value: 'rotate',
      text: 'Rotate by angle',
      mnemonic: 'R',
    },
  ] as const;
  @state() selectedMode: string = this.modes[0].value;

  readonly degrees = [
    {
      value: 90,
      mnemonic: '9',
    },
    {
      value: 180,
      mnemonic: '1',
    },
    {
      value: 270,
      mnemonic: '2',
    },
  ] as const;
  @state() selectedDegree: 90 | 180 | 270 = this.degrees[0].value;

  protected firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    // Measured in Windows 95 Paint: Flip horizontal is chosen and has the
    // focus. The window shows its content once it has rendered itself, which
    // can take the focus only then.
    requestAnimationFrame(() =>
      this.shadowRoot?.querySelector<HTMLInputElement>('input')?.focus(),
    );
  }

  render(): TemplateResult {
    return html`
      <paint-window caption="Flip and Rotate" help close>
        <div class="content">
          <div>
            <fieldset>
              <legend>Flip and Rotate</legend>
              <div class="options">
                ${this.modes.map((mode) =>
                  renderOptionButton({
                    name: 'mode',
                    value: mode.value,
                    caption: mode.text,
                    mnemonic: mode.mnemonic,
                    height: 15,
                    className: mode.value,
                    goesRound: false,
                    checked: mode.value === this.selectedMode,
                    onChange: () => (this.selectedMode = mode.value),
                  }),
                )}
                ${this.degrees.map((degree) =>
                  renderOptionButton({
                    name: 'degree',
                    value: degree.value.toString(),
                    caption: `${degree.value}°`,
                    mnemonic: degree.mnemonic,
                    className: `degree degree-${degree.value}`,
                    checked: degree.value === this.selectedDegree,
                    disabled: this.selectedMode !== 'rotate',
                    onChange: () => (this.selectedDegree = degree.value),
                  }),
                )}
              </div>
            </fieldset>
          </div>
          <div class="buttons">
            <paint-button @click="${() => this.onOk()}" tabindex="0">
              OK
            </paint-button>
            <paint-button @click="${() => this.onCancel()}" tabindex="0">
              Cancel
            </paint-button>
          </div>
        </div>
      </paint-window>
    `;
  }

  getFlipRotateParams(): FlipRotateResult {
    if (this.selectedMode === 'rotate') {
      return { action: 'rotate', param: this.selectedDegree };
    } else {
      const param =
        this.selectedMode === 'flip-horizontal' ? 'horizontal' : 'vertical';
      return { action: 'flip', param };
    }
  }

  onOk(): void {
    this.dispatchEvent(
      new CustomEvent<FlipRotateResult>('close', {
        detail: this.getFlipRotateParams(),
      }),
    );
  }

  onCancel(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }
}
