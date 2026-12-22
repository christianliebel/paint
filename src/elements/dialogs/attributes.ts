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
  countTooLongMessages,
  editField,
  findTooLongField,
  forgetTyping,
  readFields,
  showDefaultSize,
  showSize,
  type AttributesUnit,
  type SizeFields,
  type Side,
} from '../../helpers/attributes-units';
import { keepFocus } from '../../helpers/dialog-focus';
import { handleDialogKey } from '../../helpers/dialog-keys';
import { showMessageBox } from '../../helpers/message-box';
import { ARROW_KEY_STEPS } from '../../helpers/option-button';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import { editControlStyles, renderEditControl } from '../edit-control';
import {
  optionButtonStyles,
  optionGroupStyles,
  renderOptionButton,
} from '../option-button';

export type AttributesColor = 'black-and-white' | 'colors';

export interface AttributesResult {
  /**
   * The size in pixels the fields stand for.
   */
  width: number;
  height: number;
  unit: AttributesUnit;
  color: AttributesColor;
}

/**
 * Shows the message about a text of more than five characters and returns
 * when it was closed.
 */
function showTooLongMessageBox(owner: Node): ReturnType<typeof showMessageBox> {
  return showMessageBox(
    owner,
    'Please enter no more than 5 characters.',
    'warning',
    'Paint',
  );
}

// TODO: Pixel-perfectness

/**
 * The dialog of Image > Attributes.
 *
 * Measured in Windows 95 Paint: the dialog opens with the focus in Width and
 * its whole text selected. Tab goes from Width to Height, to the chosen
 * radio button of Units and of Colors, to OK, Cancel and Default, and then to
 * Width again; a field that Tab reaches has its text selected. Alt and the
 * underlined letter go to a field or choose a radio button or press
 * Default, and so does the letter alone where no field has the focus.
 * Enter is OK and Esc is Cancel.
 */
@customElement('paint-dialog-attributes')
export class Attributes extends LitElement {
  /**
   * What the fields hold, in the unit that is chosen.
   */
  @state() fields: SizeFields = showSize({ width: 0, height: 0 }, 'pels');
  @state() color: AttributesColor = 'colors';

  /**
   * Keeps the unit for the next opening of the dialog. OK keeps the unit it
   * was pressed with also when the dialog stays open.
   */
  keepUnit: (unit: AttributesUnit) => void = () => undefined;

  /**
   * Whether a message box of the dialog is shown. It takes the keys then.
   */
  private showsMessage = false;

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
      ${optionButtonStyles}
      ${optionGroupStyles}
      ${editControlStyles}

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

      /*
       * Measured in Windows 95 Paint: the fields are 23 pixels high, Width 45
       * pixels wide from 56 pixels right of the client area's left edge,
       * Height 51 pixels wide from 150 pixels right of it, both 11 pixels
       * below its top.
       */
      div.container > form > div.dimensions {
        display: grid;
        grid-template-columns: 44px 45px 49px 51px;
        align-items: center;
      }

      div.container > form > div.dimensions > span {
        padding-left: 2px; /* 9px; */
      }

      div.container > form > div.dimensions > .edit-control {
        width: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the groups are 191 by 49 pixels, the
       * first 5 pixels below the fields and one pixel left of the row of the
       * fields, the second 6 pixels below the first, 11 pixels above the
       * dialog's lower edge; the option buttons lie 21 pixels below a
       * group's top.
       */
      div.container > form > fieldset {
        height: 49px;
        margin: 5px -1px 0;
        padding-top: 6px;
      }

      div.container > form > fieldset + fieldset {
        margin-top: 6px;
      }

      /*
       * Measured in Windows 95 Paint: the option buttons of a group lie in one
       * row of 16 pixels, Inches 51 pixels wide, Cm 41 pixels wide from 67
       * pixels right of Inches, Pels 42 pixels wide from 123 pixels right of
       * Inches; Black and white 96 pixels wide, Colors 51 pixels wide from 112
       * pixels right of it. A wider caption widens its control up to its
       * neighbour or the group's edge (the app's own, for fonts wider than the
       * original's).
       */
      div.options {
        position: relative;
        height: 16px;
      }

      div.options > .option-button {
        position: absolute;
        top: 0;
      }

      .inches {
        left: 0;
        min-width: 51px;
        max-width: 67px;
      }

      .cm {
        left: 67px;
        min-width: 41px;
        max-width: 56px;
      }

      .pels {
        left: 123px;
        min-width: 42px;
        max-width: 57px;
      }

      .black-and-white {
        left: 0;
        min-width: 96px;
        max-width: 112px;
      }

      .colors {
        left: 112px;
        min-width: 51px;
        max-width: 68px;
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
   * The underlined letters, and what they do.
   */
  private readonly mnemonics: Record<string, () => void> = {
    W: () => this.focusField('width'),
    H: () => this.focusField('height'),
    I: () => void this.chooseUnit('inches', true),
    M: () => void this.chooseUnit('cm', true),
    P: () => void this.chooseUnit('pels', true),
    B: () => this.chooseColor('black-and-white'),
    L: () => this.chooseColor('colors'),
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
    return html` <paint-window
      caption="Attributes"
      help
      close
      @mousedown="${keepFocus}"
    >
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
            <div class="options">
              ${this.units.map(({ value, label, mnemonic }) =>
                renderOptionButton({
                  name: 'unit',
                  value,
                  caption: label,
                  mnemonic,
                  className: value,
                  checked: this.fields.unit === value,
                  onChange: () => void this.chooseUnit(value),
                }),
              )}
            </div>
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            <div class="options">
              ${this.colors.map(({ value, label, mnemonic }) =>
                renderOptionButton({
                  name: 'color',
                  value,
                  caption: label,
                  mnemonic,
                  className: value,
                  goesRound: false,
                  checked: this.color === value,
                  onChange: () => (this.color = value),
                }),
              )}
            </div>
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
    return renderEditControl({
      name: side,
      value: this.fields[side],
      onInput: (value) => (this.fields = editField(this.fields, side, value)),
    });
  }

  /**
   * Shows the size in another unit, and gives the focus to its radio button
   * if asked to.
   *
   * Measured in Windows 95 Paint: with a typed text of more than five
   * characters, another unit brings "Please enter no more than 5
   * characters." once, and then the unit is changed anyway and the fields
   * are converted from that text ("000300" by "200" in Pels showed "3.13" by
   * "2.8" in Inches); the first field that is too long has the focus with
   * the caret at the start of its text (Width, also with both too long).
   * Without typing, another unit brings no message (4000 by 4000 pixels shown
   * in Cm as "105.54" by "105.26", then Pels), and neither does the unit that
   * is chosen, chosen again with a long text. Esc afterwards keeps no unit:
   * the dialog opened again with Pels after Inches had been chosen that way.
   * Not measured: whether the radio button that was clicked shows as chosen
   * while the message is up (the message covers it); here it does.
   */
  private async chooseUnit(unit: AttributesUnit, focus = false): Promise<void> {
    const tooLong =
      unit !== this.fields.unit && this.fields.edited
        ? findTooLongField(this.fields)
        : undefined;
    if (tooLong) {
      await this.showTooLongMessage(1);
    }

    this.fields = changeUnit(this.fields, unit);
    await this.updateComplete;
    if (tooLong) {
      const input = this.getField(tooLong);
      input?.focus();
      input?.setSelectionRange(0, 0);
    } else if (focus) {
      this.shadowRoot
        ?.querySelector<HTMLInputElement>(`input[value="${unit}"]`)
        ?.focus();
    }
  }

  /**
   * Shows the message about a text of more than five characters once or
   * twice, the second only after the first was closed. The dialog does not
   * take the keys meanwhile.
   */
  private async showTooLongMessage(count: 1 | 2): Promise<void> {
    this.showsMessage = true;
    await showTooLongMessageBox(this);
    if (count === 2) {
      await showTooLongMessageBox(this);
    }
    this.showsMessage = false;
  }

  /**
   * Chooses black and white or colors and gives the radio button the focus.
   */
  private chooseColor(color: AttributesColor): void {
    this.color = color;
    this.shadowRoot
      ?.querySelector<HTMLInputElement>(`input[value="${color}"]`)
      ?.focus();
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
      void this.chooseUnit(next.value, true);
    }
  }

  /**
   * Gives the focus to a field and selects its text.
   */
  private focusField(side: Side): void {
    const input = this.getField(side);
    input?.focus();
    input?.select();
  }

  private getField(side: Side): HTMLInputElement | null | undefined {
    return this.shadowRoot?.querySelector<HTMLInputElement>(
      `input[name="${side}"]`,
    );
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.showsMessage) {
      return;
    }

    const handled = handleDialogKey(event, this.shadowRoot, {
      ok: () => void this.onOk(),
      cancel: () => this.onCancel(),
    });
    if (!handled) {
      this.onOtherKey(event);
    }
  }

  /**
   * Lets the arrow keys choose a unit, and an underlined letter do what its
   * mnemonic does: with Alt, or alone where the focus is not in a field.
   *
   * Measured in Windows 95 Paint: with an option button or a push button
   * focused, every underlined letter works alone (M chose Cm, W went to
   * Width with its text selected, D pressed Default and the focus stayed, P
   * chose Pels from Cancel); in a field the letter is typed.
   */
  private onOtherKey(event: KeyboardEvent): void {
    const target = event.composedPath()[0];
    const step = ARROW_KEY_STEPS[event.key];
    const inField =
      target instanceof HTMLInputElement && target.type === 'text';
    if (step && target instanceof HTMLInputElement && target.name === 'unit') {
      event.preventDefault();
      this.chooseNextUnit(target.value, step);
    } else if ((event.altKey || !inField) && !event.ctrlKey && !event.metaKey) {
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
   * Closes the dialog with the size the fields stand for. A size of less
   * than one pixel is refused by whoever opened the dialog, after it has
   * closed.
   *
   * Measured in Windows 95 Paint: a text of more than five characters brings
   * "Please enter no more than 5 characters." while the dialog stays open,
   * twice if a field was typed into and once if not, and nothing changes;
   * then the first field that is too long has the focus with its text
   * selected, and the fields no longer count as typed into. The unit OK was
   * pressed with is kept even so: Inches chosen, "3.1250" typed, OK, the
   * messages, Esc, and the dialog opened again with Inches.
   */
  async onOk(): Promise<void> {
    // A message box of the dialog is in front of it and is answered first.
    if (this.showsMessage) {
      return;
    }

    const { fields, color } = this;
    const tooLong = findTooLongField(fields);
    if (tooLong) {
      this.keepUnit(fields.unit);
      await this.showTooLongMessage(countTooLongMessages(fields));
      this.fields = forgetTyping(fields);
      await this.updateComplete;
      this.focusField(tooLong);
      return;
    }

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
