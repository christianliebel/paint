import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, state } from 'lit/decorators.js';
import {
  changeUnit,
  editField,
  readFields,
  showDefaultSize,
  showSize,
  type AttributesUnit,
  type SizeFields,
  type Side,
} from '../../helpers/attributes-units';
import { getNextStop } from '../../helpers/get-next-stop';
import { renderMnemonic } from '../../helpers/render-mnemonic';

type Color = 'black-and-white' | 'colors';

export interface AttributesResult {
  /**
   * The size in pixels the fields stand for.
   */
  width: number;
  height: number;
  unit: AttributesUnit;
  color: Color;
}

/**
 * The arrow keys, and whether they go to the next radio button of a group or
 * to the one before.
 */
const ARROW_STEPS: Partial<Record<string, 1 | -1>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

// TODO: Form fields and radio buttons in Win95 UI
// TODO: Pixel-perfectness

/**
 * The dialog of Image > Attributes.
 *
 * Measured in Windows 95 Paint: the dialog opens with the focus in Width and
 * its whole text selected. Tab goes from Width to Height, to the chosen
 * radio button of Units and of Colors, to OK, Cancel and Default, and then to
 * Width again; a field that Tab reaches has its text selected. (The radio
 * buttons of Colors cannot be chosen here yet, and Tab passes them.) Alt
 * and the underlined letter go to a field or choose a radio button or press
 * Default. Enter is OK and Esc is Cancel.
 */
@customElement('paint-dialog-attributes')
export class Attributes extends LitElement {
  /**
   * What the fields hold, in the unit that is chosen.
   */
  @state() fields: SizeFields = showSize({ width: 0, height: 0 }, 'pels');
  @state() color: Color = 'colors';

  readonly units = [
    { value: 'inches', label: 'Inches', mnemonic: 'I' },
    { value: 'cm', label: 'Cm', mnemonic: 'm' },
    { value: 'pels', label: 'Pels', mnemonic: 'P' },
  ] as const;

  readonly colors = [
    { value: 'black-and-white', label: 'Black and white', mnemonic: 'B' },
    { value: 'colors', label: 'Colors', mnemonic: 'l' },
  ] as const;

  static get styles(): CSSResultGroup {
    return css`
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
        margin: 11px 12px;
      }

      div.container > form {
        flex: 1;
      }

      div.container > form > div.dimensions {
        display: grid;
        grid-template-columns: 44px 45px 47px 50px;
        align-items: center;
      }

      div.container > form > div.dimensions > span {
        padding-left: 2px; /* 9px; */
      }

      div.container > form > div.dimensions > input[type='text'] {
        box-sizing: border-box;
        width: 100%;
        height: 23px;
        outline: none;
      }

      div.container > form > fieldset {
        margin: 8px 0 1px 0;
      }

      div.container > form > fieldset input[type='radio'] {
        margin: 0;
      }

      div.container > div.buttons {
        display: flex;
        flex-direction: column;
        margin-left: 12px;
      }

      div.container > div.buttons paint-button + paint-button {
        margin-top: 5px;
      }

      div.container > div.buttons paint-button:last-of-type {
        margin-top: 6px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `;
  }

  /**
   * The keys that Alt goes with, and what they do.
   */
  private readonly mnemonics: Record<string, () => void> = {
    W: () => this.focusField('width'),
    H: () => this.focusField('height'),
    I: () => this.chooseUnit('inches', true),
    M: () => this.chooseUnit('cm', true),
    P: () => this.chooseUnit('pels', true),
    D: () => this.onDefault(),
  };

  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKeyDown(event);

  connectedCallback(): void {
    super.connectedCallback();
    // The dialog takes the keys wherever the focus is, before the
    // application sees them.
    window.addEventListener('keydown', this.keyDownListener, true);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.keyDownListener, true);
  }

  protected firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    // The window shows its content once it has rendered itself, which can
    // take the focus only then.
    requestAnimationFrame(() => this.focusField('width'));
  }

  render(): TemplateResult {
    return html` <paint-window caption="Attributes" help close>
      <div class="container">
        <form>
          <div class="dimensions">
            <span>${renderMnemonic('Width:', 'W')}</span>
            ${this.renderField('width')}
            <span>${renderMnemonic('Height:', 'H')}</span>
            ${this.renderField('height')}
          </div>

          <fieldset>
            <legend>Units</legend>
            ${this.units.map(
              ({ value, label, mnemonic }) => html`
                <label
                  ><input
                    type="radio"
                    name="unit"
                    value="${value}"
                    .checked="${this.fields.unit === value}"
                    @change="${() => this.chooseUnit(value)}"
                  />
                  ${renderMnemonic(label, mnemonic)}</label
                >
              `,
            )}
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            ${this.colors.map(
              ({ value, label, mnemonic }) => html`
                <label
                  ><input
                    type="radio"
                    name="color"
                    value="${value}"
                    .checked="${this.color === value}"
                    @change="${() => (this.color = value)}"
                    disabled
                  />
                  ${renderMnemonic(label, mnemonic)}</label
                >
              `,
            )}
          </fieldset>
        </form>

        <div class="buttons">
          <paint-button @click="${this.onOk}" tabindex="0">OK</paint-button>
          <paint-button @click="${this.onCancel}" tabindex="0"
            >Cancel
          </paint-button>
          <paint-button @click="${this.onDefault}" tabindex="0"
            >${renderMnemonic('Default', 'D')}
          </paint-button>
        </div>
      </div>
    </paint-window>`;
  }

  private renderField(side: Side): TemplateResult {
    return html`<input
      type="text"
      name="${side}"
      .value="${this.fields[side]}"
      @input="${(event: Event) =>
        (this.fields = editField(
          this.fields,
          side,
          (event.target as HTMLInputElement).value,
        ))}"
    />`;
  }

  /**
   * Shows the size in another unit, and gives the focus to its radio button
   * if asked to.
   */
  private chooseUnit(unit: AttributesUnit, focus = false): void {
    this.fields = changeUnit(this.fields, unit);
    if (focus) {
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLInputElement>(`input[value="${unit}"]`)
          ?.focus(),
      );
    }
  }

  /**
   * Chooses the unit after or before the given one and gives it the focus.
   *
   * Measured in Windows 95 Paint: Right chose Cm after Inches and Pels after
   * Cm, Up chose Cm before Pels, and the fields showed the size in that unit
   * at once. Right and Down at Pels stayed on Pels, Left and Up at Inches
   * stayed on Inches: the arrows do not go round.
   */
  private chooseNextUnit(current: string, step: 1 | -1): void {
    const index = this.units.findIndex(({ value }) => value === current);
    const next = this.units[index + step];
    if (index >= 0 && next) {
      this.chooseUnit(next.value, true);
    }
  }

  /**
   * Gives the focus to a field and selects its text.
   */
  private focusField(side: Side): void {
    const input = this.shadowRoot?.querySelector<HTMLInputElement>(
      `input[name="${side}"]`,
    );
    input?.focus();
    input?.select();
  }

  private onKeyDown(event: KeyboardEvent): void {
    const target = event.composedPath()[0];
    const step = ARROW_STEPS[event.key];
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onCancel();
    } else if (event.key === 'Enter') {
      // A button that has the focus takes Enter itself.
      if (!(
        target instanceof HTMLElement && target.tagName === 'PAINT-BUTTON'
      )) {
        event.preventDefault();
        this.onOk();
      }
    } else if (event.key === 'Tab') {
      event.preventDefault();
      this.focusNextStop(event.shiftKey ? -1 : 1);
    } else if (
      step &&
      target instanceof HTMLInputElement &&
      target.name === 'unit'
    ) {
      event.preventDefault();
      this.chooseNextUnit(target.value, step);
    } else if (event.altKey && !event.ctrlKey && !event.metaKey) {
      // The code of the key: Alt with a letter types another character on
      // some keyboards.
      const action = this.mnemonics[event.code.replace(/^Key/, '')];
      if (action) {
        event.preventDefault();
        action();
      }
    }
  }

  /**
   * Gives the focus to the next part of the dialog that Tab stops at, or to
   * the one before, and goes on at the other end: the focus stays in the
   * dialog, as nothing behind it can be reached.
   */
  private focusNextStop(step: 1 | -1): void {
    const stops = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        'input, paint-button',
      ) ?? []),
    ].filter(
      (stop) =>
        !(stop instanceof HTMLInputElement) ||
        (!stop.disabled && (stop.type !== 'radio' || stop.checked)),
    );
    const stop = getNextStop(stops, this.shadowRoot?.activeElement, step);
    stop?.focus();
    if (stop instanceof HTMLInputElement && stop.type === 'text') {
      stop.select();
    }
  }

  /**
   * Closes the dialog with the size the fields stand for. A size of less
   * than one pixel is refused by whoever opened the dialog, after it has
   * closed.
   */
  onOk(): void {
    const { fields, color } = this;
    this.dispatchEvent(
      new CustomEvent<AttributesResult>('close', {
        detail: { ...readFields(fields), unit: fields.unit, color },
      }),
    );
  }

  onCancel(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }

  /**
   * Shows the size of the screen in the unit that is chosen.
   *
   * Measured in Windows 95 Paint: Default changes neither the unit nor the
   * colours that are chosen.
   */
  onDefault(): void {
    const { width, height } = screen;
    this.fields = showDefaultSize(this.fields, { width, height });
  }
}
