import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { getOwnKeyPath } from '../../helpers/app-presses';
import {
  changeUnit,
  changeUnitUnread,
  countTooLongMessages,
  editField,
  findTooLongField,
  findTooLongForUnit,
  forgetTyping,
  readFields,
  showDefaultSize,
  showSize,
  type AttributesUnit,
  type SizeFields,
  type Side,
} from '../../helpers/attributes-units';
import { keepFocus } from '../../helpers/dialog-focus';
import {
  centreOnActiveWindow,
  placeWhenShown,
} from '../../helpers/dialog-place';
import { DialogKeys } from '../../helpers/dialog-key-controller';
import { findMnemonic } from '../../helpers/dialog-keys';
import { showDialogMessage } from '../../helpers/message-box';
import { getDialogTitleMenu } from '../../helpers/open-title-menu';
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
function showTooLongMessageBox(
  owner: HTMLElement,
): ReturnType<typeof showDialogMessage> {
  return showDialogMessage(owner, 'Please enter no more than 5 characters.');
}

// Not built: the dialog's layout pixel for pixel as in Windows 95.

/**
 * The dialog of Image > Attributes.
 *
 * Measured in Windows 95 Paint: the dialog opens with the focus in Width and
 * its whole text selected. Tab goes from Width to Height, to the chosen
 * radio button of Units and of Colors, to OK, Cancel and Default, and then to
 * Width again; a field that Tab reaches has its text selected. Alt and the
 * underlined letter go to a field or choose a radio button or press
 * Default, and so does the letter alone where no field has the focus.
 * Enter presses the default button and Esc is Cancel, see DialogKeys.
 */
@customElement('paint-dialog-attributes')
export class Attributes extends LitElement {
  /**
   * What the fields hold, in the unit that is chosen.
   */
  @state() fields: SizeFields = showSize({ width: 0, height: 0 }, 'pels');
  @state() color: AttributesColor = 'colors';
  /**
   * The unit whose option button shows as chosen while the fields show
   * another one, see DEFERRED_CLICK; otherwise the fields' unit.
   */
  @state() private dotUnit?: AttributesUnit;

  /**
   * Keeps the unit for the next opening of the dialog. OK keeps the unit it
   * was pressed with also when the dialog stays open.
   */
  keepUnit: (unit: AttributesUnit) => void = () => undefined;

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
   * The keys of the dialog: the shared ones, the underlined letters and
   * what they do, and the arrow keys of Units.
   */
  protected readonly keys = new DialogKeys(this, {
    cancel: () => this.onCancel(),
    titleMenu: getDialogTitleMenu(this),
    mnemonic: findMnemonic({
      w: () => this.focusField('width'),
      h: () => this.focusField('height'),
      i: () => void this.chooseUnit('inches', true),
      m: () => void this.chooseUnit('cm', true),
      p: () => void this.chooseUnit('pels', true),
      b: () => this.chooseColor('black-and-white'),
      l: () => this.chooseColor('colors'),
      d: () => this.onDefault(),
    }),
    onOtherKey: (event) => this.onArrowKey(event),
  });

  protected firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    // The window shows its content once it has rendered itself, which can
    // take the focus only then.
    placeWhenShown(this, (window) => centreOnActiveWindow(this, window));
    void this.updateComplete.then(() =>
      requestAnimationFrame(() => this.focusField('width')),
    );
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
            <div
              class="options"
              @paint-deferred-click="${this.onDeferredClick}"
              @click="${this.onUnitClick}"
              @keyup="${this.onUnitSpace}"
            >
              ${this.units.map(({ value, label, mnemonic }) =>
                renderOptionButton({
                  name: 'unit',
                  value,
                  caption: label,
                  mnemonic,
                  className: value,
                  checked: (this.dotUnit ?? this.fields.unit) === value,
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
   * characters." once, exactly once per change, and then the unit is
   * changed anyway and the fields show the size the dialog last read, see
   * changeUnitUnread(); the first field that is too long has the focus with
   * the caret at the start of its text (Width, also with both too long).
   * After an OK refused for such a text, typing it again brings the message
   * again at the next unit change. Without typing, another unit brings no
   * message (4000 by 4000 pixels shown in Cm as "105.54" by "105.26", then
   * Pels), and neither does the unit that is chosen, chosen again with a
   * long text. Esc afterwards keeps no unit: the dialog opened again with
   * Pels after Inches had been chosen that way.
   * The option button that was clicked shows as chosen while the message is
   * up: with the message moved aside, Inches showed chosen and Pels not,
   * the fields still showed the typed text (one reading).
   *
   * The option button of the given `dot` shows as chosen instead, see
   * onDeferredClick().
   */
  private async chooseUnit(
    unit: AttributesUnit,
    focus = false,
    dot?: AttributesUnit,
  ): Promise<void> {
    this.dotUnit = dot;
    const tooLong = findTooLongForUnit(this.fields, unit);
    if (tooLong) {
      await this.showTooLongMessage(1, async () => {
        this.fields = changeUnitUnread(this.fields, unit);
        await this.updateComplete;
        const input = this.getField(tooLong);
        input?.focus();
        input?.setSelectionRange(0, 0);
      });
      return;
    }

    this.fields = changeUnit(this.fields, unit);
    await this.updateComplete;
    if (focus) {
      this.shadowRoot
        ?.querySelector<HTMLInputElement>(`input[value="${unit}"]`)
        ?.focus();
    }
  }

  /**
   * Shows the message about a text of more than five characters once or
   * twice, the second only after the first was closed, and then does what
   * follows them in the dialog. The dialog does not take the keys meanwhile.
   */
  private async showTooLongMessage(
    count: 1 | 2,
    then: () => Promise<void>,
  ): Promise<void> {
    await this.keys.showMessage(async () => {
      await showTooLongMessageBox(this);
      if (count === 2) {
        await showTooLongMessageBox(this);
      }
      await then();
    });
  }

  /**
   * Shows the size in the unit of an option button whose click came late,
   * while the dot stays where it is, see DEFERRED_CLICK. The unit of the
   * dialog is then the late one: measured in Windows 95 Paint after Inches
   * acted late with the dot on Pels, a click on Pels showed pixels again,
   * Cm and then Pels showed their units as usual, and OK took the size
   * without a message and kept Inches, so that the dialog opened again
   * with Inches chosen (also after Paint was started again). Not measured:
   * with a typed text of more than five characters, which brings the
   * message here as a click does. Measured as well: the arrow keys on Pels
   * afterwards did nothing at Down and Right (the options do not go round)
   * and chose Cm at Up and Left, Alt+P gave Pels the focus and showed
   * pixels, as they do here.
   */
  private onDeferredClick(event: Event): void {
    const { target } = event;
    const unit = this.units.find(
      ({ value }) =>
        target instanceof HTMLInputElement && target.value === value,
    );
    if (unit) {
      void this.chooseUnit(unit.value, false, this.dotUnit ?? this.fields.unit);
    }
  }

  /**
   * Shows the size in the unit of the option button with the dot, clicked
   * while the fields show another unit, see onDeferredClick(); the browser
   * reports no change for an option button that is already chosen.
   */
  private onUnitClick({ target }: Event): void {
    this.showDotUnit(target);
  }

  /**
   * Shows the size in the unit of the option button with the dot at the
   * space bar on it, as a click does, see onUnitClick(). Measured in
   * Windows 95 Paint after Inches acted late with the dot on Pels: the
   * space bar on Pels showed pixels again (key pressed and released at
   * once, so whether at the press or the release was not read).
   */
  private onUnitSpace(event: KeyboardEvent): void {
    if (event.key === ' ') {
      this.showDotUnit(event.target);
    }
  }

  private showDotUnit(target: EventTarget | null): void {
    if (
      this.dotUnit &&
      target instanceof HTMLInputElement &&
      target.name === 'unit' &&
      target.value === this.dotUnit
    ) {
      void this.chooseUnit(this.dotUnit);
    }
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

  /**
   * Lets the arrow keys choose a unit.
   */
  private onArrowKey(event: KeyboardEvent): void {
    const [target] = getOwnKeyPath(this, event);
    const step = ARROW_KEY_STEPS[event.key];
    if (step && target instanceof HTMLInputElement && target.name === 'unit') {
      event.preventDefault();
      this.chooseNextUnit(target.value, step);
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
    if (this.keys.showsMessage) {
      return;
    }

    const { fields, color } = this;
    const tooLong = findTooLongField(fields);
    if (tooLong) {
      this.keepUnit(fields.unit);
      await this.showTooLongMessage(countTooLongMessages(fields), async () => {
        this.fields = forgetTyping(fields);
        await this.updateComplete;
        this.focusField(tooLong);
      });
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
   * Shows the size of the screen in the unit that is chosen. A field that
   * has the focus shows the caret at the start of its new text.
   *
   * Measured in Windows 95 Paint: Default changes neither the unit nor the
   * colours that are chosen. Pressed by Tab while the space bar was held on
   * it, the focus went on to Width, which showed "800" with the caret at its
   * start, nothing selected (one reading).
   */
  onDefault(): void {
    const { width, height } = screen;
    this.fields = showDefaultSize(this.fields, { width, height });
    void this.updateComplete.then(() => {
      const focused = this.shadowRoot?.activeElement;
      if (focused instanceof HTMLInputElement && focused.type === 'text') {
        focused.setSelectionRange(0, 0);
      }
    });
  }
}
