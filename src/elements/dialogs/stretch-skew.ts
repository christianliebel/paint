import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, query, queryAll, state } from 'lit/decorators.js';
import { getNextStop } from '../../helpers/get-next-stop';
import { showMessageBox } from '../../helpers/message-box';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import {
  checkStretchSkewField,
  getStretchSkewFieldByKey,
  STRETCH_SKEW_FIELDS,
  type StretchSkewField,
  type StretchSkewFieldName,
} from '../../helpers/stretch-skew-fields';
import type { StretchSkew as StretchSkewValues } from '../../helpers/stretch-skew';
import { Window } from '../window/window';

export type StretchSkewResult = StretchSkewValues;

type Group = 'stretch' | 'skew';

/**
 * Where the dialog opens: the upper left corner of its frame, in pixels from
 * the lower left corner of the menu bar.
 *
 * Measured in Windows 95 Paint: 27 pixels right of the left edge of the area
 * below the menu bar and 78 pixels below its top.
 */
const PLACE = { x: 27, y: 78 };

/**
 * The dialog of Image > Stretch/Skew.
 *
 * Measured in Windows 95 Paint: a group "Stretch" and a group "Skew", each
 * with the radio buttons Horizontal and Vertical and a field for each. Only
 * the field of the chosen radio button can be changed, so a group gives one
 * direction, and a stretch and a skew can be given at once. The dialog opens
 * with Horizontal chosen in both groups, 100 % and 0 degrees in every field
 * and the focus on the first radio button, whatever was chosen the last
 * time. Tab goes from the chosen radio button of a group to its field, then
 * to OK and to Cancel. Alt and the underlined letter choose a radio button,
 * and so does the letter alone where no field has the focus; the arrow keys
 * move through the radio buttons of a group and choose them. Enter is OK,
 * unless the focus is on Cancel, and Esc is Cancel.
 *
 * The parts lie where they lie in Windows 95, in pixels of the area below
 * the title bar.
 */
@customElement('paint-dialog-stretch-skew')
export class StretchSkew extends LitElement {
  @state() private stretchHorizontal = true;
  @state() private skewHorizontal = true;
  @state() private values: Record<StretchSkewFieldName, string> = {
    stretchHorizontal: '100',
    stretchVertical: '100',
    skewHorizontal: '0',
    skewVertical: '0',
  };

  @query('paint-window') private readonly window?: Window;
  @queryAll('input[type="radio"]')
  private readonly radios?: NodeListOf<HTMLInputElement>;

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

      /* Measured in Windows 95 Paint: the dialog's font is 8 points high. */
      .content {
        position: relative;
        width: 378px;
        height: 245px;
        font-size: 8pt;
      }

      .content > * {
        position: absolute;
        box-sizing: border-box;
        margin: 0;
      }

      /* An etched frame: a dark line with a light one right of and below it. */
      .group {
        left: 11px;
        width: 270px;
        height: 103px;
        border: 1px solid var(--button-dark);
        border-right-color: var(--button-light);
        border-bottom-color: var(--button-light);
        box-shadow:
          inset 1px 1px var(--button-light),
          inset -1px -1px var(--button-dark);
      }

      .group.stretch {
        top: 17px;
      }

      .group.skew {
        top: 131px;
      }

      .caption {
        left: 18px;
        height: 13px;
        padding: 0 2px 0 3px;
        line-height: 13px;
        background-color: var(--button-face);
      }

      .caption.stretch {
        top: 11px;
      }

      .caption.skew {
        top: 125px;
      }

      svg {
        left: 23px;
        width: 32px;
        height: 32px;
        shape-rendering: crispEdges;
      }

      svg.stretch-horizontal {
        top: 33px;
      }

      svg.stretch-vertical {
        top: 73px;
      }

      svg.skew-horizontal {
        top: 146px;
      }

      svg.skew-vertical {
        top: 187px;
      }

      label {
        left: 74px;
        width: 69px;
        height: 16px;
        display: flex;
        align-items: center;
        white-space: nowrap;
      }

      label input {
        width: 12px;
        height: 12px;
        margin: 0 5px 0 1px;
      }

      input[type='text'] {
        width: 66px;
        height: 23px;
        padding: 0 3px;
        font: inherit;
        color: black;
        background-color: white;
        border: 1px solid var(--button-dark);
        border-right-color: var(--button-light);
        border-bottom-color: var(--button-light);
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-face);
        outline: none;
      }

      input[type='text']:disabled {
        color: var(--button-dark);
        background-color: var(--button-face);
      }

      /*
       * Measured in Windows 95 Paint: the field of the first radio button
       * lies one pixel further right than the other three.
       */
      input.stretchHorizontal {
        left: 153px;
        top: 42px;
      }

      input.stretchVertical,
      input.skewHorizontal,
      input.skewVertical {
        left: 152px;
      }

      label.stretchHorizontal {
        top: 44px;
      }

      input.stretchVertical {
        top: 81px;
      }

      label.stretchVertical {
        top: 83px;
      }

      input.skewHorizontal {
        top: 156px;
      }

      label.skewHorizontal {
        top: 158px;
      }

      input.skewVertical {
        top: 195px;
      }

      label.skewVertical {
        top: 197px;
      }

      .unit {
        left: 224px;
        height: 13px;
        line-height: 13px;
      }

      .unit.stretchHorizontal {
        top: 46px;
      }

      .unit.stretchVertical {
        top: 85px;
      }

      .unit.skewHorizontal {
        top: 159px;
      }

      .unit.skewVertical {
        top: 198px;
      }

      paint-button {
        left: 291px;
      }

      paint-button.ok {
        top: 13px;
      }

      paint-button.cancel {
        top: 41px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `;
  }

  /**
   * Whether a message box of the dialog is shown. It takes the keys then.
   */
  private showsMessage = false;

  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKeyDown(event);

  connectedCallback(): void {
    super.connectedCallback();
    // The dialog takes the keys wherever the focus is, also on the title
    // bar, before the application sees them: Esc must not let go of the
    // selected box behind it.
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
    requestAnimationFrame(() => {
      this.placeWindow();
      this.radios?.[0]?.focus();
    });
  }

  render(): TemplateResult {
    return html`<paint-window caption="Stretch and Skew" help close>
      <div class="content">
        <div class="group stretch"></div>
        <span class="caption stretch">Stretch</span>
        <svg class="stretch-horizontal" viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#000000" d="M31,10h1v19H31zM0,29h32v1H0z" />
          <path fill="#c0c0c0" d="M30,11h1v17H30zM1,28h30v1H1z" />
          <path fill="#808080" d="M0,10h31v1H0zM0,11h1v18H0z" />
          <path
            fill="#ff0000"
            d="M9,1h1v1H9zM22,1h1v1H22zM8,2h2v1H8zM22,2h2v1H22zM7,3h3v1H7zM22,3h3v1H22zM6,4h20v1H6zM7,5h3v1H7zM22,5h3v1H22zM8,6h2v1H8zM22,6h2v1H22zM9,7h1v1H9zM22,7h1v1H22z"
          />
          <path fill="#ffffff" d="M1,11h29v17H1z" />
        </svg>
        <svg class="stretch-vertical" viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#000000" d="M20,0h1v31H20zM1,31h20v1H1z" />
          <path fill="#c0c0c0" d="M19,1h1v29H19zM2,30h18v1H2z" />
          <path fill="#808080" d="M1,0h19v1H1zM1,1h1v30H1z" />
          <path
            fill="#ff0000"
            d="M27,6h1v1H27zM26,7h3v1H26zM25,8h5v1H25zM24,9h7v1H24zM27,10h1v12H27zM24,22h7v1H24zM25,23h5v1H25zM26,24h3v1H26zM27,25h1v1H27z"
          />
          <path fill="#ffffff" d="M2,1h17v29H2z" />
        </svg>
        ${this.renderRow('stretch', true)} ${this.renderRow('stretch', false)}
        <div class="group skew"></div>
        <span class="caption skew">Skew</span>
        <svg class="skew-horizontal" viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#000000"
            d="M31,13h1v2H31zM30,15h1v1H30zM29,16h1v1H29zM28,17h1v1H28zM27,18h1v1H27zM26,19h1v1H26zM25,20h1v1H25zM24,21h1v1H24zM23,22h1v1H23zM22,23h1v1H22zM21,24h1v1H21zM20,25h1v1H20zM19,26h1v1H19zM18,27h1v1H18zM17,28h1v1H17zM0,29h17v1H0z"
          />
          <path
            fill="#c0c0c0"
            d="M30,14h1v1H30zM29,15h1v1H29zM28,16h1v1H28zM27,17h1v1H27zM26,18h1v1H26zM25,19h1v1H25zM24,20h1v1H24zM23,21h1v1H23zM22,22h1v1H22zM21,23h1v1H21zM20,24h1v1H20zM19,25h1v1H19zM18,26h1v1H18zM17,27h1v1H17zM1,28h16v1H1z"
          />
          <path
            fill="#808080"
            d="M15,13h16v1H15zM14,14h1v1H14zM13,15h1v1H13zM12,16h1v1H12zM11,17h1v1H11zM10,18h1v1H10zM9,19h1v1H9zM8,20h1v1H8zM7,21h1v1H7zM6,22h1v1H6zM5,23h1v1H5zM4,24h1v1H4zM3,25h1v1H3zM2,26h1v1H2zM1,27h1v1H1zM0,28h1v1H0z"
          />
          <path
            fill="#ff0000"
            d="M19,3h1v1H19zM19,4h2v1H19zM19,5h3v1H19zM6,6h17v1H6zM19,7h3v1H19zM19,8h2v1H19zM19,9h1v1H19z"
          />
          <path
            fill="#ffffff"
            d="M15,14h15v1H15zM14,15h15v1H14zM13,16h15v1H13zM12,17h15v1H12zM11,18h15v1H11zM10,19h15v1H10zM9,20h15v1H9zM8,21h15v1H8zM7,22h15v1H7zM6,23h15v1H6zM5,24h15v1H5zM4,25h15v1H4zM3,26h15v1H3zM2,27h15v1H2z"
          />
        </svg>
        <svg class="skew-vertical" viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#000000"
            d="M17,0h1v20H17zM16,20h1v1H16zM15,21h1v1H15zM14,22h1v1H14zM13,23h1v1H13zM12,24h1v1H12zM11,25h1v1H11zM10,26h1v1H10zM9,27h1v1H9zM8,28h1v1H8zM7,29h1v1H7zM6,30h1v1H6zM5,31h1v1H5z"
          />
          <path
            fill="#c0c0c0"
            d="M16,1h1v19H16zM15,20h1v1H15zM14,21h1v1H14zM13,22h1v1H13zM12,23h1v1H12zM11,24h1v1H11zM10,25h1v1H10zM9,26h1v1H9zM8,27h1v1H8zM7,28h1v1H7zM6,29h1v1H6z"
          />
          <path
            fill="#808080"
            d="M16,0h1v1H16zM15,1h1v1H15zM14,2h1v1H14zM13,3h1v1H13zM12,4h1v1H12zM11,5h1v1H11zM10,6h1v1H10zM9,7h1v1H9zM8,8h1v1H8zM7,9h1v1H7zM6,10h1v1H6zM5,11h1v20H5z"
          />
          <path
            fill="#ff0000"
            d="M24,7h1v1H24zM23,8h3v1H23zM22,9h5v1H22zM21,10h7v1H21zM24,11h1v13H24z"
          />
          <path
            fill="#ffffff"
            d="M15,2h1v1H15zM14,3h2v1H14zM13,4h3v1H13zM12,5h4v1H12zM11,6h5v1H11zM10,7h6v1H10zM9,8h7v1H9zM8,9h8v1H8zM7,10h9v1H7zM6,11h10v9H6zM6,20h9v1H6zM6,21h8v1H6zM6,22h7v1H6zM6,23h6v1H6zM6,24h5v1H6zM6,25h4v1H6zM6,26h3v1H6zM6,27h2v1H6zM6,28h1v1H6z"
          />
        </svg>
        ${this.renderRow('skew', true)} ${this.renderRow('skew', false)}
        <paint-button class="ok" tabindex="0" @click="${this.onOk}"
          >OK</paint-button
        >
        <paint-button class="cancel" tabindex="0" @click="${this.onCancel}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`;
  }

  /**
   * Renders a radio button, its field and the unit after the field.
   */
  private renderRow(group: Group, horizontal: boolean): TemplateResult {
    const field = STRETCH_SKEW_FIELDS.find(
      (candidate) =>
        candidate.group === group && candidate.horizontal === horizontal,
    ) as StretchSkewField;
    const chosen = this.isHorizontal(group) === horizontal;
    return html`
      <label class="${field.name}">
        <input
          type="radio"
          name="${group}"
          aria-label="${field.choice}"
          .checked="${chosen}"
          @change="${() => this.choose(group, horizontal)}"
        />${renderMnemonic(field.caption, field.mnemonic)}
      </label>
      <input
        type="text"
        class="${field.name}"
        name="${field.name}"
        aria-label="${field.label}"
        .value="${this.values[field.name]}"
        ?disabled="${!chosen}"
        @input="${(event: Event) =>
          this.setValue(field.name, (event.target as HTMLInputElement).value)}"
      />
      <span class="unit ${field.name}">${field.unit}</span>
    `;
  }

  private isHorizontal(group: Group): boolean {
    return group === 'stretch' ? this.stretchHorizontal : this.skewHorizontal;
  }

  private choose(group: Group, horizontal: boolean): void {
    if (group === 'stretch') {
      this.stretchHorizontal = horizontal;
    } else {
      this.skewHorizontal = horizontal;
    }
  }

  private setValue(name: StretchSkewFieldName, value: string): void {
    this.values = { ...this.values, [name]: value };
  }

  /**
   * Places the dialog below the menu bar of the application.
   */
  private placeWindow(): void {
    const menuBar = (this.getRootNode() as ParentNode).querySelector?.(
      'paint-menu-bar',
    );
    if (!this.window || !menuBar) {
      return;
    }

    const host = this.getBoundingClientRect();
    const bar = menuBar.getBoundingClientRect();
    this.window.position = {
      x: bar.left - host.left + PLACE.x,
      y: bar.bottom - host.top + PLACE.y,
    };
    this.window.moveWindow();
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.showsMessage) {
      return;
    }

    const target = event.composedPath()[0];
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
        void this.onOk();
      }
    } else if (event.key === 'Tab') {
      event.preventDefault();
      this.focusNextStop(event.shiftKey ? -1 : 1);
    } else {
      this.chooseByMnemonic(event, target);
    }
  }

  /**
   * Gives the focus to the next part of the dialog that Tab stops at, or to
   * the one before, and goes on at the other end: the focus stays in the
   * dialog, as nothing behind it can be reached.
   *
   * Measured in Windows 95 Paint: Tab goes from the chosen radio button of
   * Stretch to its field, to the chosen radio button of Skew and its field,
   * then to OK and to Cancel. A field that Tab reaches has its text
   * selected.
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
   * Chooses the radio button whose underlined letter was pressed, with Alt,
   * or alone where no field has the focus, and gives it the focus.
   */
  private chooseByMnemonic(event: KeyboardEvent, target: EventTarget): void {
    const inField =
      target instanceof HTMLInputElement && target.type === 'text';
    if (event.ctrlKey || event.metaKey || (inField && !event.altKey)) {
      return;
    }

    const field = getStretchSkewFieldByKey(event);
    if (!field) {
      return;
    }

    event.preventDefault();
    this.choose(field.group, field.horizontal);
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelectorAll<HTMLInputElement>(`input[name="${field.group}"]`)
        [field.horizontal ? 0 : 1]?.focus(),
    );
  }

  async onOk(): Promise<void> {
    // A message box of the dialog is in front of it and is answered first.
    if (this.showsMessage) {
      return;
    }

    for (const field of STRETCH_SKEW_FIELDS) {
      const message = checkStretchSkewField(field, this.values[field.name]);
      if (message) {
        this.showsMessage = true;
        await showMessageBox(message, 'warning', 'Paint');
        this.showsMessage = false;
        this.focusField(field.name);
        return;
      }
    }

    const number = (name: StretchSkewFieldName): number =>
      Number(this.values[name]);
    this.dispatchEvent(
      new CustomEvent<StretchSkewResult>('close', {
        detail: {
          stretchHorizontal: this.stretchHorizontal,
          percent: number(
            this.stretchHorizontal ? 'stretchHorizontal' : 'stretchVertical',
          ),
          skewHorizontal: this.skewHorizontal,
          degrees: number(
            this.skewHorizontal ? 'skewHorizontal' : 'skewVertical',
          ),
        },
      }),
    );
  }

  /**
   * Gives the focus to a field and selects its text. A field that cannot be
   * changed leaves the focus where it is.
   */
  private focusField(name: StretchSkewFieldName): void {
    const input = this.shadowRoot?.querySelector<HTMLInputElement>(
      `input[name="${name}"]`,
    );
    if (input && !input.disabled) {
      input.focus();
      input.select();
    }
  }

  onCancel(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }
}
