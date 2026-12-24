import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { BASIC_COLORS, DEFAULT_CUSTOM_COLORS } from '../../data/colors';
import { colorToRgb } from '../../helpers/color-to-rgb';
import { keepFocus } from '../../helpers/dialog-focus';
import { DialogKeys } from '../../helpers/dialog-key-controller';
import { findMnemonic } from '../../helpers/dialog-keys';
import { placeBelowMenuBar } from '../../helpers/dialog-place';
import {
  CELL_ROWS,
  findStartCells,
  getCellOffset,
  isFocusCornerDot,
  moveCellFocus,
  type Cell,
  type CellGroup,
} from '../../helpers/edit-colors';
import { inlineStyle } from '../../helpers/inline-style';
import { getFocusedElement } from '../../helpers/get-focused-element';
import { getDialogTitleMenu } from '../../helpers/open-title-menu';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import { sunkenFrameLayers } from '../edit-control';
import { Window } from '../window/window';

export interface EditColorsResult {
  color: string;
}

/**
 * Where the dialog opens: the upper left corner of its frame, in pixels from
 * the lower left corner of the menu bar.
 *
 * Measured in Windows 95 Paint: at (7, 42) of the screen with Paint
 * maximized, on the first row below the menu bar, 24 pixels left of and 78
 * pixels above where Stretch and Skew opens; the same with the color box
 * docked, floating, floating over that place and hidden. Measured, not
 * built: with Paint's window not maximized the dialog opens at (7, 42) from
 * the window's corner and is kept on the screen as if it were 453 pixels
 * wide; here it is not kept anywhere, as the other dialogs are not.
 */
const PLACE = { x: 3, y: 0 };

/**
 * The dialog of Options > Edit Colors, in its small form: the basic and the
 * custom colors, Define Custom Colors, OK and Cancel.
 *
 * Measured in Windows 95 Paint: Tab goes from the basic colors to the
 * custom colors, Define Custom Colors, OK and Cancel, and Shift+Tab the
 * other way; each group of cells is one stop. Alt+B and Alt+C give the
 * focus to the basic and the custom colors. Enter is OK with the chosen
 * color, wherever the dotted focus frame is; Esc and the close
 * button are Cancel, see DialogKeys (Alt+F4, also Cancel there, is the
 * browser's). A push button that has the focus is the default one; else
 * OK is. Not measured: the letters without Alt where the cells have the
 * focus, which work as in the other dialogs.
 *
 * Not built: what Define Custom Colors and Alt+D do, which widen the
 * dialog; the help windows of the parts of the dialog.
 */
@customElement('paint-dialog-edit-colors')
export class EditColors extends LitElement {
  /**
   * The color the dialog starts with.
   */
  @property({ type: String, attribute: false }) color = '#000000';

  @state() private chosenColor = '#000000';
  @state() private chosen: Cell = { group: 'basic', index: 0 };
  @state() private focusCells: Record<CellGroup, number> = {
    basic: 0,
    custom: 0,
  };

  @query('paint-window') private readonly window?: Window;

  protected readonly keys = new DialogKeys(this, {
    cancel: () => this.onCancel(),
    titleMenu: getDialogTitleMenu(this),
    mnemonic: findMnemonic({
      b: () => this.focusGroup('basic'),
      c: () => this.focusGroup('custom'),
    }),
    onOtherKey: (event) => this.onCellKey(event),
  });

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

      /*
       * Measured in Windows 95 Paint: the dialog is 225 by 324 pixels, its
       * area below the title bar 219 by 299. The places below are in pixels
       * of that area, whose upper left corner lay at (10, 64) of the screen.
       */
      .content {
        position: relative;
        width: 219px;
        height: 299px;
      }

      .content > * {
        position: absolute;
      }

      /*
       * Measured in Windows 95 Paint: the ink of "Basic colors:" from (16,
       * 73) of the screen, of "Custom colors:" from (16, 238). The text
       * takes the font of the page; with the font of the application's own
       * site, its ink begins one row below the top of its box.
       */
      .label {
        left: 6px;
        white-space: nowrap;
      }

      .label.basic {
        top: 8px;
      }

      .label.custom {
        top: 173px;
      }

      /*
       * Measured in Windows 95 Paint: the frame of basic cell 0 from (19,
       * 90) of the screen, of custom cell 0 from (19, 256).
       */
      .cells {
        left: 9px;
        width: 195px;
        outline: none;
      }

      .cells.basic {
        top: 26px;
        height: 127px;
      }

      .cells.custom {
        top: 192px;
        height: 39px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: each cell has the sunken
       * frame of the edit controls, 20 by 17 pixels, and is solid in its
       * color inside, 16 by 13 pixels. In the browser's forced colors mode
       * they keep their colors (the application's own: they would lose
       * what they show).
       */
      .cell {
        position: absolute;
        box-sizing: border-box;
        width: 20px;
        height: 17px;
        border: 2px solid transparent;
        background: ${sunkenFrameLayers};
        background-repeat: no-repeat;
        background-origin: border-box;
        background-clip: border-box;
        forced-color-adjust: none;
      }

      /*
       * Measured in Windows 95 Paint: the chosen cell has a black frame one
       * pixel outside of its sunken frame, 22 by 19 pixels. Only one cell of
       * both groups is chosen.
       */
      .cell.chosen {
        outline: 1px solid var(--button-darker);
      }

      /*
       * Measured in Windows 95 Paint at True Color: while a group of cells
       * has the focus, a dotted frame lies 3 pixels outside of the sunken
       * frame of its focused cell, 26 by 23 pixels, every other pixel 3F3F3F
       * (the face color inverted) on the face. The dots are white and invert
       * what lies under them, so they show on the face of the dark scheme
       * as well.
       */
      .focus-frame {
        position: absolute;
        display: none;
        width: 26px;
        height: 23px;
        mix-blend-mode: difference;
      }

      .cells:focus .focus-frame {
        display: block;
      }

      /*
       * Measured in Windows 95 Paint: Define Custom Colors from (16, 308) of
       * the screen, 210 by 23 pixels; OK from (16, 334) and Cancel from (88,
       * 334), 66 by 23 pixels.
       */
      paint-button {
        height: 23px;
      }

      paint-button.define {
        left: 6px;
        top: 244px;
        width: 210px;
      }

      paint-button.ok,
      paint-button.cancel {
        top: 270px;
        width: 66px;
      }

      paint-button.ok {
        left: 6px;
      }

      paint-button.cancel {
        left: 78px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `;
  }

  /**
   * What had the focus before the dialog took it.
   */
  private previousFocus: Element | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.previousFocus = getFocusedElement();
  }

  /**
   * Gives the focus back to what had it before the dialog opened, however
   * it closes: the box for a text that was open takes the keys again, also
   * when the dialog was opened from a well. Not measured: whether typing
   * goes on in the box in Windows 95 Paint after the dialog.
   */
  disconnectedCallback(): void {
    super.disconnectedCallback();
    const previous = this.previousFocus;
    this.previousFocus = null;
    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true });
    }
  }

  protected firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    placeBelowMenuBar(this, this.window, PLACE);
    // The window shows its content once it has rendered itself, which can
    // take the focus only then.
    requestAnimationFrame(() => this.getGroup('basic')?.focus());
  }

  protected willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('color')) {
      // Measured in Windows 95 Paint: the dialog opens in its small form,
      // with the marks of findStartCells().
      const { chosen, focus } = findStartCells(
        this.color,
        BASIC_COLORS,
        DEFAULT_CUSTOM_COLORS,
      );
      this.chosenColor = this.color;
      this.chosen = chosen;
      this.focusCells = focus;
    }
  }

  render(): TemplateResult {
    return html`<paint-window
      caption="Edit Colors"
      help
      close
      @mousedown="${keepFocus}"
    >
      <div class="content">
        <span class="label basic" id="basic-label"
          >${renderMnemonic('Basic colors:', 'B')}</span
        >
        ${this.renderCells('basic', BASIC_COLORS)}
        <span class="label custom" id="custom-label"
          >${renderMnemonic('Custom colors:', 'C')}</span
        >
        ${this.renderCells('custom', DEFAULT_CUSTOM_COLORS)}
        <paint-button class="define" tabindex="0"
          >${renderMnemonic('Define Custom Colors >>', 'D')}</paint-button
        >
        <paint-button
          class="ok"
          default-button
          tabindex="0"
          @click="${() => this.onOk()}"
          >OK</paint-button
        >
        <paint-button
          class="cancel"
          tabindex="0"
          @click="${() => this.onCancel()}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`;
  }

  /**
   * Renders a group of cells: one stop of Tab, which tells assistive
   * technology which cell has the focus and which one is chosen.
   */
  private renderCells(
    group: CellGroup,
    colors: readonly string[],
  ): TemplateResult {
    const focused = this.focusCells[group];
    const place = getCellOffset(focused);
    const dot = isFocusCornerDot(focused) ? 0 : 1;
    return html`<div
      class="cells ${group}"
      data-group="${group}"
      role="listbox"
      tabindex="0"
      aria-labelledby="${group}-label"
      aria-activedescendant="${group}-${focused}"
      @pointerdown="${(event: PointerEvent) => this.onCellPress(event, group)}"
    >
      ${colors.map((color, index) => {
        const { x, y } = getCellOffset(index);
        const chosen =
          this.chosen.group === group && this.chosen.index === index;
        return html`<div
          class="cell ${chosen ? 'chosen' : ''}"
          id="${group}-${index}"
          role="option"
          aria-selected="${chosen}"
          aria-label="${this.describeColor(color)}"
          data-index="${index}"
          style="${inlineStyle({
            left: `${x}px`,
            top: `${y}px`,
            'background-color': color,
          })}"
        ></div>`;
      })}
      <svg
        class="focus-frame"
        viewBox="0 0 26 23"
        aria-hidden="true"
        style="${inlineStyle({
          left: `${place.x - 3}px`,
          top: `${place.y - 3}px`,
        })}"
      >
        <defs>
          <pattern
            id="${group}-dots"
            width="2"
            height="2"
            patternUnits="userSpaceOnUse"
            patternTransform="translate(${dot} 0)"
          >
            <path fill="white" d="M0,0h1v1H0zM1,1h1v1H1z" />
          </pattern>
        </defs>
        <path
          fill="url(#${group}-dots)"
          fill-rule="evenodd"
          d="M0,0h26v23H0zM1,1v21h24V1z"
        />
      </svg>
    </div>`;
  }

  private describeColor(color: string): string {
    const { r, g, b } = colorToRgb(color);
    return `Red ${r}, Green ${g}, Blue ${b}`;
  }

  private getGroup(group: CellGroup): HTMLElement | null | undefined {
    return this.shadowRoot?.querySelector<HTMLElement>(`.cells.${group}`);
  }

  /**
   * Gives a group of cells the focus. Its dotted frame lies on the cell
   * that had it last.
   */
  private focusGroup(group: CellGroup): void {
    this.getGroup(group)?.focus();
  }

  /**
   * Chooses a cell: it gets the black frame, and its color is the one that
   * OK closes the dialog with.
   */
  private choose(group: CellGroup, index: number): void {
    this.chosen = { group, index };
    this.chosenColor = (
      group === 'basic' ? BASIC_COLORS : DEFAULT_CUSTOM_COLORS
    )[index];
  }

  /**
   * Chooses the cell that the left button presses, which gets the dotted
   * frame, and gives its group the focus. A press between the cells does
   * nothing. Not measured: whether Windows 95 Paint chooses at the press or
   * at the release; here it is the press.
   */
  private onCellPress(event: PointerEvent, group: CellGroup): void {
    const cell = (event.target as Element).closest?.<HTMLElement>('.cell');
    if (event.button !== 0 || !cell) {
      return;
    }
    const index = Number(cell.dataset.index);
    this.choose(group, index);
    this.focusCells = { ...this.focusCells, [group]: index };
    this.focusGroup(group);
  }

  /**
   * Moves the dotted frame of the group of cells that has the focus, or
   * chooses its cell with the space bar.
   *
   * Measured in Windows 95 Paint: the arrows, Home and End move only the
   * dotted frame, see moveCellFocus(); the black frame and the color stay.
   * Space chooses the cell with the dotted frame.
   */
  private onCellKey(event: KeyboardEvent): void {
    const target = event.composedPath()[0] as Partial<HTMLElement> | undefined;
    const group = target?.dataset?.group as CellGroup | undefined;
    if (!group || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const focused = this.focusCells[group];
    if (event.key === ' ') {
      event.preventDefault();
      this.choose(group, focused);
      return;
    }
    const next = moveCellFocus(focused, event.key, CELL_ROWS[group]);
    if (next !== undefined) {
      event.preventDefault();
      this.focusCells = { ...this.focusCells, [group]: next };
    }
  }

  onOk(): void {
    this.dispatchEvent(
      new CustomEvent<EditColorsResult>('close', {
        detail: { color: this.chosenColor },
      }),
    );
  }

  onCancel(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }
}
