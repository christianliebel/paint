import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { BASIC_COLORS, DEFAULT_CUSTOM_COLORS } from '../../data/colors';
import { getOwnKeyPath } from '../../helpers/app-presses';
import {
  getArrowRow,
  getBarLum,
  getCrossCenter,
  getNextCrossPlace,
  getLumBands,
  getMatrixBlocks,
  getMatrixColor,
  isOnColors,
  LUM_BAR_SIZE,
  MATRIX_SIZE,
  showsCross,
  type ColorsArea,
  type CrossEvent,
} from '../../helpers/color-matrix';
import {
  getColorsDragStep,
  type ColorsDrag,
  type ColorsDragInput,
} from '../../helpers/colors-drag';
import { colorToRgb, type Rgb } from '../../helpers/color-to-rgb';
import { keepFocus } from '../../helpers/dialog-focus';
import { DialogKeys } from '../../helpers/dialog-key-controller';
import { findMnemonic } from '../../helpers/dialog-keys';
import {
  placeBelowMenuBar,
  updateDialogScroll,
} from '../../helpers/dialog-place';
import {
  CELL_ROWS,
  choosesLetterHere,
  findStartCells,
  getCellOffset,
  getNextCustomCell,
  isFocusCornerDot,
  moveCellFocus,
  rgbToHex,
  type Cell,
  type CellGroup,
} from '../../helpers/edit-colors';
import {
  getHlsFields,
  getRefusalSelection,
  getRgbFields,
  inputField,
  leaveField,
  type ColorFields,
  type Field,
  FIELDS,
} from '../../helpers/edit-colors-fields';
import { hlsToRgb } from '../../helpers/hls';
import { inlineStyle } from '../../helpers/inline-style';
import type { Point } from '../../models/point';
import { getFocusedElement } from '../../helpers/get-focused-element';
import { getFocusRoot } from '../../helpers/own-app';
import { getDialogTitleMenu } from '../../helpers/open-title-menu';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import {
  editControlStyles,
  renderEditControl,
  sunkenFrameLayers,
  sunkenRingLayers,
} from '../edit-control';
import { Window } from '../window/window';
import { openWhatsThisOf } from '../window/window-help';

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
 * docked, floating, floating over that place and hidden. With Paint's
 * window not maximized the dialog opens at (7, 42) from the window's corner
 * and is kept on the screen as if it were as wide as expanded, see
 * EXPANDED_WIDTH; expanded, it keeps its left edge.
 */
const PLACE = { x: 3, y: 0 };

/**
 * Measured in Windows 95 Paint: expanded, the dialog is 453 pixels wide.
 */
const EXPANDED_WIDTH = 453;

/**
 * A field of the expanded dialog: its caption with the underlined letter,
 * and its place, in pixels of the dialog's area below the title bar.
 *
 * Measured in Windows 95 Paint: the fields are 27 by 20 pixels, Hue from
 * (334, 266) of the screen, Sat from (334, 288), Lum from (334, 311), Red,
 * Green and Blue from x 414 on the same rows; their captions end left of
 * them, the ink of "Hue:", "Sat:" and "Lum:" at x 329, of "Red:", "Green:"
 * and "Blue:" at x 409, from y 271, 294 and 316 (H, S, L, R, G and the e of
 * Hue and the u of Blue underlined).
 */
const FIELD_CONTROLS: Record<
  Field,
  { caption: string; mnemonic: string; label: string; x: number; y: number }
> = {
  h: { caption: 'Hue:', mnemonic: 'e', label: 'Hue', x: 324, y: 202 },
  s: { caption: 'Sat:', mnemonic: 'S', label: 'Sat', x: 324, y: 224 },
  l: { caption: 'Lum:', mnemonic: 'L', label: 'Lum', x: 324, y: 247 },
  r: { caption: 'Red:', mnemonic: 'R', label: 'Red', x: 404, y: 202 },
  g: { caption: 'Green:', mnemonic: 'G', label: 'Green', x: 404, y: 224 },
  b: { caption: 'Blue:', mnemonic: 'u', label: 'Blue', x: 404, y: 247 },
};

/**
 * The cross of the matrix, 20 by 20 pixels around its point: four arms 3
 * pixels thick and 5 long around a gap.
 *
 * Measured in Windows 95 Paint at True Color: black, the arms from 6 to 10
 * pixels away from the point above and left, 5 to 9 below and right, 60
 * pixels, cut off at the matrix's edges.
 */
const CROSS_PATH = 'M9,0h3v5H9zM9,15h3v5H9zM0,9h5v3H0zM15,9h5v3H15z';

/**
 * The arrow beside the luminosity bar, 5 by 9 pixels, its tip in the
 * middle of its left edge.
 *
 * Measured in Windows 95 Paint at True Color: black, pointing left; the
 * tip's row 5 pixels long, each row further away one pixel shorter on the
 * tip's side, the right column on all nine rows.
 */
const ARROW_PATH = 'M5,0V9H4V8H3V7H2V6H1V5H0V4H1V3H2V2H3V1H4V0z';

/**
 * Keeps the browser's menu of the canvases away: a press of the right
 * button on the matrix or the bar does nothing.
 */
function preventMenu(event: Event): void {
  event.preventDefault();
}

/**
 * How the dialog listens on the page during a drag on the matrix or the
 * bar: before anything else of the page.
 */
const PAGE_LISTENER = { capture: true, passive: true } as const;

/**
 * Returns the place of a pointer event on the page.
 */
const pointOf = ({ clientX, clientY }: MouseEvent): Point => ({
  x: clientX,
  y: clientY,
});

/**
 * Returns a color as the canvas takes it.
 */
function toCanvasColor({ r, g, b }: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * The dialog of Options > Edit Colors: the basic and the custom colors,
 * Define Custom Colors, OK and Cancel, and once expanded the color matrix,
 * the luminosity bar, the sample and the six fields.
 *
 * Measured in Windows 95 Paint: Tab goes from the basic colors to the
 * custom colors, Define Custom Colors, OK and Cancel, and Shift+Tab the
 * other way; each group of cells is one stop. Expanded, Tab goes from Hue
 * to Sat, Lum, Red, Green, Blue, the basic and the custom colors, OK and
 * Cancel; Define Custom Colors is grey and skipped. Alt+B and Alt+C give the
 * focus to the basic and the custom colors, Alt+D expands the dialog, Alt+E,
 * Alt+S, Alt+L, Alt+R, Alt+G and Alt+U give the focus to a field with its
 * text highlighted, Alt+O does nothing to be seen. Enter is OK with the
 * chosen color, wherever the dotted focus frame is, and in a field OK with
 * the color of the fields; Esc and the close button are Cancel, see
 * DialogKeys (Alt+F4, also Cancel there, is the browser's). A push button
 * that has the focus is the default one; else OK is. The letters without
 * Alt do nothing where the cells have the focus, see choosesLetterHere().
 *
 * The parts of the dialog have help windows and the menu "What's This?",
 * see DIALOG_HELP_PARTS; its empty face has none, see
 * leavesMenuToBrowser().
 */
@customElement('paint-dialog-edit-colors')
export class EditColors extends LitElement {
  /**
   * The color the dialog starts with.
   */
  @property({ type: String, attribute: false }) color = '#000000';

  /**
   * The custom colors the dialog starts with, see
   * DrawingContext.customColors.
   */
  @property({ attribute: false }) customColors: readonly string[] =
    DEFAULT_CUSTOM_COLORS;

  /**
   * Is told the custom colors after Add to Custom Colors.
   */
  @property({ attribute: false }) onCustomColorsChange?: (
    colors: string[],
  ) => void;

  /**
   * The custom cell that Add to Custom Colors fills next.
   *
   * Measured in Windows 95 Paint: each opening of the dialog starts at
   * cell 0.
   */
  private addTarget = 0;

  @state() private fields: ColorFields = getRgbFields({ r: 0, g: 0, b: 0 });
  @state() private expanded = false;
  @state() private chosen: Cell = { group: 'basic', index: 0 };
  @state() private focusCells: Record<CellGroup, number> = {
    basic: 0,
    custom: 0,
  };

  @query('paint-window') private readonly window?: Window;
  @query('canvas.matrix') private readonly matrix?: HTMLCanvasElement;
  @query('canvas.bar') private readonly bar?: HTMLCanvasElement;

  /**
   * The area that the left button was pressed on and is held, if any.
   */
  @state() private drag: ColorsArea | undefined;

  /**
   * The pointer that holds the button on the matrix or the bar, if any.
   */
  private dragPointer: number | undefined;

  /**
   * How the drag on the matrix or the bar goes on, see getColorsDragStep().
   */
  private colorsDrag: ColorsDrag | undefined;

  /**
   * Where the cross lies, in pixels from the upper left corner of the
   * matrix's colors, see getNextCrossPlace().
   */
  @state() private cross: Point = { x: 0, y: 0 };

  protected readonly keys = new DialogKeys(this, {
    cancel: () => this.onCancel(),
    titleMenu: getDialogTitleMenu(this),
    mnemonic: (event) =>
      choosesLetterHere(event, isCellGroup(getOwnKeyPath(this, event)[0]))
        ? findMnemonic(this.getMnemonics())(event)
        : undefined,
    onOtherKey: (event) => this.onCellKey(event),
    // Measured in Windows 95 Paint (2 of 2 each): on OK and on Define
    // Custom Colors no arrow key did anything, unlike the other dialogs;
    // why is not known.
    buttonArrows: false,
  });

  static get styles(): CSSResultGroup {
    return [editControlStyles, this.dialogStyles];
  }

  private static get dialogStyles(): CSSResultGroup {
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

      /*
       * Measured in Windows 95 Paint: expanded, the dialog is 453 pixels
       * wide; only its right edge moves.
       */
      .content.expanded {
        width: 447px;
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

      /*
       * Measured in Windows 95 Paint: Add to Custom Colors from (238, 334)
       * of the screen, 213 by 23 pixels.
       */
      paint-button.add {
        left: 228px;
        top: 270px;
        width: 213px;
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

      /*
       * Measured in Windows 95 Paint at True Color: expanded, the caption of
       * Define Custom Colors is grey with a white copy one pixel right and
       * down.
       */
      paint-button.define[aria-disabled] {
        color: var(--disabled-text);
        text-shadow: 1px 1px var(--disabled-text-backdrop);
        pointer-events: none;
      }

      span.mnemonic {
        text-decoration: underline;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the matrix, the bar and
       * the sample have a sunken frame of one pixel, dark grey above and
       * left, white below and right with the corners; the matrix's from
       * (238, 71) of the screen, 177 by 189 pixels, the bar's from (430,
       * 71), 12 by 189, the sample's from (238, 266), 60 by 42.
       */
      .sunken {
        box-sizing: border-box;
        border: 1px solid transparent;
        background: ${sunkenRingLayers};
        background-repeat: no-repeat;
        background-origin: border-box;
        background-clip: border-box;
      }

      .matrix-frame {
        left: 228px;
        top: 7px;
        width: 177px;
        height: 189px;
      }

      .bar-frame {
        left: 420px;
        top: 7px;
        width: 12px;
        height: 189px;
      }

      /*
       * The colors keep their colors in the browser's forced colors mode
       * (the application's own: they would lose what they show). A drag by
       * touch chooses colors instead of scrolling the page.
       */
      .colors {
        position: relative;
        overflow: hidden;
        forced-color-adjust: none;
        touch-action: none;
      }

      .colors canvas {
        display: block;
        image-rendering: pixelated;
      }

      .colors svg {
        position: absolute;
        width: 20px;
        height: 20px;
        fill: black;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the arrow's tip lies 2
       * pixels right of the bar's colors, at x 443 of the screen.
       */
      svg.arrow {
        left: 433px;
        width: 5px;
        height: 9px;
        fill: var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint at True Color: both halves of the
       * sample ("Color" and "Solid") show the same solid color, exactly the
       * one of the fields, with no line between them.
       */
      .sample {
        left: 228px;
        top: 202px;
        width: 60px;
        height: 42px;
        forced-color-adjust: none;
      }

      .sample > div {
        width: 100%;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the ink of "Color|Solid" from (245,
       * 311) of the screen, the o of Solid underlined.
       */
      .label.sample-label {
        left: 235px;
        top: 246px;
      }

      .field-label {
        width: 60px;
        text-align: right;
        white-space: nowrap;
      }

      .edit-control.field {
        width: 27px;
      }

      .field-place > .edit-control {
        display: block;
      }
    `;
  }

  /**
   * What had the focus before the dialog took it.
   */
  private previousFocus: Element | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.previousFocus = getFocusedElement(getFocusRoot(this));
  }

  /**
   * Gives the focus back to what had it before the dialog opened, however
   * it closes. A box for a text that was open loses the keys afterwards,
   * see showEditColors().
   */
  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.endDrag();
    const previous = this.previousFocus;
    this.previousFocus = null;
    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true });
    }
  }

  protected firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    // The window shows its content once it has rendered itself, which gives
    // it its size and can take the focus only then.
    requestAnimationFrame(() => {
      placeBelowMenuBar(this, this.window, PLACE, EXPANDED_WIDTH);
      this.getGroup('basic')?.focus();
    });
  }

  protected willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('color')) {
      // Measured in Windows 95 Paint: the dialog opens in its small form,
      // with the marks of findStartCells().
      const { chosen, focus } = findStartCells(
        this.color,
        BASIC_COLORS,
        this.customColors,
      );
      this.fields = getRgbFields(colorToRgb(this.color));
      this.cross = getCrossCenter(this.fields.hls);
      this.chosen = chosen;
      this.focusCells = focus;
    }
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (changedProperties.has('expanded')) {
      this.drawMatrix();
    }
    if (changedProperties.has('expanded') || changedProperties.has('fields')) {
      this.drawBar();
    }
  }

  /**
   * Draws the blocks of the color matrix, see getMatrixBlocks().
   */
  private drawMatrix(): void {
    const context = this.matrix?.getContext('2d');
    if (!context) {
      return;
    }
    for (const { x, y, width, height, color } of getMatrixBlocks()) {
      context.fillStyle = toCanvasColor(hlsToRgb(color));
      context.fillRect(x, y, width, height);
    }
  }

  /**
   * Draws the bands of the luminosity bar in the hue and the saturation of
   * the fields, see getLumBands().
   */
  private drawBar(): void {
    const context = this.bar?.getContext('2d');
    if (!context) {
      return;
    }
    const { h, s } = this.fields.hls;
    for (const { y, height, l } of getLumBands()) {
      context.fillStyle = toCanvasColor(hlsToRgb({ h, s, l }));
      context.fillRect(0, y, LUM_BAR_SIZE.width, height);
    }
  }

  render(): TemplateResult {
    return html`<paint-window
      caption="Edit Colors"
      help
      close
      @mousedown="${keepFocus}"
    >
      <div
        class="content ${this.expanded ? 'expanded' : ''}"
        @focusout="${this.onFocusOut}"
      >
        ${this.expanded ? this.renderExpanded() : ''}
        <span class="label basic" id="basic-label"
          >${renderMnemonic('Basic colors:', 'B')}</span
        >
        ${this.renderCells('basic', BASIC_COLORS)}
        <span class="label custom" id="custom-label"
          >${renderMnemonic('Custom colors:', 'C')}</span
        >
        ${this.renderCells('custom', this.customColors)}
        <paint-button
          class="define"
          tabindex="0"
          aria-disabled="${ifDefined(this.expanded ? 'true' : undefined)}"
          @click="${() => this.expand()}"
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
   * Renders the parts of the expanded dialog, the fields first: Tab goes
   * from them to the cells.
   */
  private renderExpanded(): TemplateResult {
    const { hls, rgb, texts } = this.fields;
    const { cross } = this;
    return html`${FIELDS.map(
        (field) =>
          html`<div
            class="field-place"
            style="${inlineStyle({
              left: `${FIELD_CONTROLS[field].x}px`,
              top: `${FIELD_CONTROLS[field].y}px`,
            })}"
          >
            ${renderEditControl({
              name: field,
              value: texts[field],
              className: 'field',
              label: FIELD_CONTROLS[field].label,
              height: 20,
              onInput: (value) => this.onFieldInput(field, value),
            })}
          </div>`,
      )}
      ${FIELDS.map((field) => {
        const { caption, mnemonic, x, y } = FIELD_CONTROLS[field];
        return html`<span
          class="label field-label"
          data-field="${field}"
          aria-hidden="true"
          style="${inlineStyle({ left: `${x - 64}px`, top: `${y + 4}px` })}"
          >${renderMnemonic(caption, mnemonic)}</span
        >`;
      })}
      <div class="matrix-frame sunken">
        <div
          class="colors"
          style="${inlineStyle({
            width: `${MATRIX_SIZE.width}px`,
            height: `${MATRIX_SIZE.height}px`,
          })}"
          @pointerdown="${(event: PointerEvent) =>
            this.onColorsPress(event, 'matrix')}"
          @pointermove="${(event: PointerEvent) =>
            this.onColorsMove(event, 'matrix')}"
          @pointerup="${(event: PointerEvent) =>
            this.onColorsRelease(event, 'matrix')}"
          @pointercancel="${this.onColorsEnd}"
          @lostpointercapture="${this.onColorsEnd}"
          @contextmenu="${preventMenu}"
        >
          <canvas
            class="matrix"
            width="${MATRIX_SIZE.width}"
            height="${MATRIX_SIZE.height}"
          ></canvas>
          ${
            showsCross(this.drag)
              ? html`<svg
                  class="cross"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  style="${inlineStyle({
                    left: `${cross.x - 10}px`,
                    top: `${cross.y - 10}px`,
                  })}"
                >
                  <path d="${CROSS_PATH}" />
                </svg>`
              : ''
          }
        </div>
      </div>
      <div class="bar-frame sunken">
        <div
          class="colors"
          style="${inlineStyle({
            width: `${LUM_BAR_SIZE.width}px`,
            height: `${LUM_BAR_SIZE.height}px`,
          })}"
          @pointerdown="${(event: PointerEvent) =>
            this.onColorsPress(event, 'bar')}"
          @pointermove="${(event: PointerEvent) =>
            this.onColorsMove(event, 'bar')}"
          @pointerup="${(event: PointerEvent) =>
            this.onColorsRelease(event, 'bar')}"
          @pointercancel="${this.onColorsEnd}"
          @lostpointercapture="${this.onColorsEnd}"
          @contextmenu="${preventMenu}"
        >
          <canvas
            class="bar"
            width="${LUM_BAR_SIZE.width}"
            height="${LUM_BAR_SIZE.height}"
          ></canvas>
        </div>
      </div>
      <svg
        class="arrow"
        viewBox="0 0 5 9"
        aria-hidden="true"
        style="${inlineStyle({ top: `${8 + getArrowRow(hls.l) - 4}px` })}"
      >
        <path d="${ARROW_PATH}" />
      </svg>
      <div class="sample sunken" role="img" aria-label="${this.describe(rgb)}">
        <div
          style="${inlineStyle({ 'background-color': rgbToHex(rgb) })}"
        ></div>
      </div>
      <span class="label sample-label" aria-hidden="true"
        ><span class="color">Color</span
        ><span class="solid">|S<span class="mnemonic">o</span>lid</span></span
      >
      <paint-button
        class="add"
        tabindex="0"
        @click="${() => this.addCustomColor()}"
        >${renderMnemonic('Add to Custom Colors', 'A')}</paint-button
      >`;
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
          aria-label="${this.describe(colorToRgb(color))}"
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

  private describe({ r, g, b }: Rgb): string {
    return `Red ${r}, Green ${g}, Blue ${b}`;
  }

  /**
   * Returns what the underlined letters do, in the small form and expanded.
   */
  private getMnemonics(): Partial<Record<string, () => void>> {
    const groups = {
      b: () => this.focusGroup('basic'),
      c: () => this.focusGroup('custom'),
    };
    // The letters alone do nothing while the cells have the focus, see
    // choosesLetterHere().
    // Measured in Windows 95 Paint, in the small dialog with the focus on
    // Define Custom Colors or on OK: O alone gave the focus to the basic
    // colors, the dotted frame on the framed cell, where it was already.
    // Not measured: O on Cancel, where it acts here as well; Alt+O in the
    // small dialog; and the dotted frame on another cell than the framed
    // one, where it stays here.
    if (!this.expanded) {
      return {
        ...groups,
        d: () => this.expand(),
        o: () => this.focusGroup('basic'),
      };
    }
    const fields = Object.fromEntries(
      FIELDS.map((field) => [
        FIELD_CONTROLS[field].mnemonic.toLowerCase(),
        () => this.focusField(field),
      ]),
    );
    return {
      ...groups,
      ...fields,
      a: () => this.addCustomColor(),
      o: () => undefined,
    };
  }

  /**
   * Expands the dialog and gives Hue the focus with its text highlighted.
   *
   * Measured in Windows 95 Paint: Define Custom Colors (by a click or
   * Alt+D) widens the dialog to 453 pixels and greys itself. Enter and the
   * space bar on it, with the focus there, expand the dialog as well (2 of 2
   * each): Enter does not act as OK then, as the focused push button is the
   * default one.
   */
  private async expand(): Promise<void> {
    if (this.expanded) {
      return;
    }
    this.expanded = true;
    await this.updateComplete;
    updateDialogScroll(this, this.window);
    this.focusField('h');
  }

  /**
   * Puts the color of the fields into the next custom cell, see
   * getNextCustomCell().
   *
   * Measured in Windows 95 Paint: a click on Add to Custom Colors and
   * Alt+A add the color; the black frame stays where it was, and Alt+A
   * leaves the focus where it is. After a click on a custom cell or the
   * space bar on it (2 of 2), that cell is filled next. In black and white
   * the cell takes the color itself.
   */
  private addCustomColor(): void {
    const colors = [...this.customColors];
    colors[this.addTarget] = rgbToHex(this.fields.rgb);
    this.addTarget = getNextCustomCell(this.addTarget);
    this.customColors = colors;
    this.onCustomColorsChange?.(colors);
  }

  private getField(field: Field): HTMLInputElement | null | undefined {
    return this.shadowRoot?.querySelector<HTMLInputElement>(
      `input[name="${field}"]`,
    );
  }

  /**
   * Gives a field the focus and highlights its text.
   */
  private focusField(field: Field): void {
    const input = this.getField(field);
    input?.focus();
    input?.select();
  }

  /**
   * Takes what was typed into a field, see inputField(): a refused text
   * is taken back, with the caret or the highlight of
   * getRefusalSelection(), and a number above the limit shows as the limit.
   */
  private onFieldInput(field: Field, value: string): void {
    const { fields, refused } = inputField(this.fields, field, value);
    this.moveCross(
      { type: 'type', field, text: value, refused: !!refused },
      fields,
    );
    this.fields = fields;
    const input = this.getField(field);
    const text = fields.texts[field];
    if (input && input.value !== text) {
      input.value = text;
    }
    const selection = getRefusalSelection(refused, text.length);
    if (selection) {
      input?.setSelectionRange(...selection);
    }
  }

  /**
   * Shows the number again in a field that the focus leaves empty, see
   * leaveField().
   */
  private onFocusOut(event: FocusEvent): void {
    const name = (event.target as Partial<HTMLInputElement>).name;
    if (name && (FIELDS as readonly string[]).includes(name)) {
      this.fields = leaveField(this.fields, name as Field);
    }
  }

  /**
   * Returns a point of the page in pixels from the upper left corner of the
   * colors of the matrix or the bar.
   */
  private getColorsPoint(colors: Element, { x, y }: Point): Point {
    const { left, top } = colors.getBoundingClientRect();
    return { x: Math.floor(x - left), y: Math.floor(y - top) };
  }

  /**
   * Returns the element that holds the colors of the matrix or the bar.
   */
  private getColors(area: ColorsArea): Element | null | undefined {
    return (area === 'matrix' ? this.matrix : this.bar)?.parentElement;
  }

  /**
   * Sets the hue and the saturation, or the luminosity, from a point of the
   * matrix or the bar, see getMatrixColor() and getBarLum().
   */
  private takeColorsPoint(area: ColorsArea, point: Point): void {
    const { hls } = this.fields;
    const fields = getHlsFields(
      area === 'matrix'
        ? { ...hls, ...getMatrixColor(point) }
        : { ...hls, l: getBarLum(point.y) },
    );
    this.moveCross(
      area === 'matrix' ? { type: 'press', point } : { type: 'other' },
      fields,
    );
    this.fields = fields;
  }

  /**
   * Puts the cross where it lies after what happened, see
   * getNextCrossPlace(); `fields` are the fields afterwards.
   */
  private moveCross(event: CrossEvent, fields: ColorFields): void {
    this.cross = getNextCrossPlace(
      this.cross,
      event,
      this.fields.hls,
      fields.hls,
    );
  }

  /**
   * Starts to choose a color on the matrix or the bar with the left button.
   * The press does not take the focus, see keepFocus().
   *
   * Measured in Windows 95 Paint: a press at (300, 100) of the screen set
   * 84/204/120 and the dotted frame stayed on the basic cell that had it;
   * the arrows then moved it on without changing the numbers. A press of
   * the bar the same. The matrix and the bar have no keys of their own.
   * While the button is held on the matrix, its cross is not drawn, see
   * showsCross(). Windows 95 Paint also keeps the pointer inside the area
   * while the button is held, which a page cannot do. Measured as well: the
   * middle button pressed and released on the matrix or the bar does
   * nothing, the fields keep their numbers; the right button there opens
   * "What's This?" at the pointer and changes no field, and Esc closes only
   * the menu (2 of 2 each). Here this press handles neither button; the
   * right button's menu comes from the dialog's help.
   */
  private onColorsPress(event: PointerEvent, area: ColorsArea): void {
    if (event.button !== 0 || this.dragPointer !== undefined) {
      return;
    }
    const point = this.getColorsPoint(
      event.currentTarget as Element,
      pointOf(event),
    );
    const size = area === 'matrix' ? MATRIX_SIZE : LUM_BAR_SIZE;
    if (!isOnColors(point, size)) {
      return;
    }
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.drag = area;
    this.dragPointer = event.pointerId;
    this.colorsDrag = { phase: 'held', leftHeld: true };
    addEventListener('pointermove', this.onPageMove, PAGE_LISTENER);
    addEventListener('pointerdown', this.onPagePress, PAGE_LISTENER);
    this.takeColorsPoint(area, point);
  }

  /**
   * Follows the pointer while the left button that was pressed on the
   * matrix or the bar is held, also beside them, see getMatrixColor().
   *
   * Measured in Windows 95 Paint: the fields follow the pointer and stay
   * at the nearest edge beside the area; the release keeps the last color.
   * Only the pointer that pressed counts (the application's own: a page can
   * have more than one; a press of another one meanwhile does nothing).
   * The right button of the mouse released meanwhile opens the menu
   * "What's This?" of the area at the pointer, see getColorsDragStep().
   */
  private onColorsMove(event: PointerEvent, area: ColorsArea): void {
    if (this.drag === area && event.pointerId === this.dragPointer) {
      const { button, buttons, pointerType } = event;
      this.followDrag(
        { type: 'move', button, buttons, pointerType },
        pointOf(event),
      );
    }
  }

  /**
   * Where the mouse was last seen on the page during the drag on the matrix
   * or the bar.
   */
  private lastPointer?: Point;

  /**
   * Follows the mouse on the whole page during the drag on the matrix or
   * the bar, also once the area has lost the pointer's events with the
   * release of the left button while the menu "What's This?" is open, and
   * after Esc has closed it. See getColorsDragStep(). Only the mouse that
   * pressed counts: a mouse moved during the drag of a finger or a pen is
   * not followed, and pens and fingers are followed by the area only, see
   * onColorsMove().
   */
  private readonly onPageMove = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse' || event.pointerId !== this.dragPointer) {
      return;
    }
    this.lastPointer = pointOf(event);
    const { button, buttons, pointerType } = event;
    this.followDrag(
      { type: 'move', button, buttons, pointerType },
      this.lastPointer,
    );
  };

  private readonly onPagePress = (event: PointerEvent): void => {
    if (event.button === 0) {
      this.followDrag({ type: 'press' });
    }
  };

  /**
   * Ends the hold of the pointer that pressed, at the point of its release,
   * see getColorsDragStep().
   */
  private onColorsRelease(event: PointerEvent, area: ColorsArea): void {
    if (this.drag === area && event.pointerId === this.dragPointer) {
      this.followDrag({ type: 'release' }, pointOf(event));
    }
  }

  private readonly onColorsEnd = (event: PointerEvent): void => {
    if (event.pointerId === this.dragPointer) {
      this.followDrag({ type: 'lost' });
    }
  };

  /**
   * Does what the drag on the matrix or the bar does after an input, see
   * getColorsDragStep(); `point` is the pointer's place on the page, if the
   * input has one. If the menu "What's This?" cannot open, the fields take
   * the point instead. Not measured: the right button released during the
   * drag while a help window shows (Shift+F1 meanwhile); here no menu opens
   * then and the drag goes on.
   */
  private followDrag(input: ColorsDragInput, point?: Point): void {
    const area = this.drag;
    const drag = this.colorsDrag;
    const colors = area && this.getColors(area);
    if (!area || !drag || !colors) {
      return;
    }
    let step = getColorsDragStep(drag, input);
    if (step.opensMenu && !(point && this.openDragMenu(colors, point))) {
      step = { drag, takesPoint: true, opensMenu: false };
    }
    if (step.takesPoint && point) {
      this.takeColorsPoint(area, this.getColorsPoint(colors, point));
    }
    if (step.drag) {
      this.colorsDrag = step.drag;
    } else {
      this.endDrag();
    }
  }

  private endDrag(): void {
    this.drag = undefined;
    this.dragPointer = undefined;
    this.colorsDrag = undefined;
    removeEventListener('pointermove', this.onPageMove, PAGE_LISTENER);
    removeEventListener('pointerdown', this.onPagePress, PAGE_LISTENER);
  }

  /**
   * Opens the menu "What's This?" of the matrix or the bar at a point of
   * the page, see openWhatsThisOf(). Returns whether it opened.
   */
  private openDragMenu(colors: Element, point: Point): boolean {
    return (
      !!this.window &&
      openWhatsThisOf(this.window, colors, point, (byEscape) =>
        this.followDrag({ type: 'menu-closed', byEscape }, this.lastPointer),
      )
    );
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
    if (group === 'custom') {
      this.addTarget = index;
    }
    const fields = getRgbFields(
      colorToRgb((group === 'basic' ? BASIC_COLORS : this.customColors)[index]),
    );
    this.moveCross({ type: 'cell' }, fields);
    this.fields = fields;
  }

  /**
   * Chooses the cell that the left button presses, which gets the dotted
   * frame, and gives its group the focus. A press between the cells does
   * nothing. Measured in Windows 95 Paint: the cell held with the left
   * button has the black frame and the dotted frame at the press, and the
   * release changes nothing more (2 of 2).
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
    const group = getCellGroup(getOwnKeyPath(this, event)[0]);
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

  /**
   * Closes the dialog with the color of the fields. A color that is still
   * the one the dialog started with is given back as it was written.
   *
   * Measured in Windows 95 Paint: OK without a change left the wells as
   * they were.
   */
  onOk(): void {
    const { rgb } = this.fields;
    const start = colorToRgb(this.color);
    const unchanged =
      rgb.r === start.r && rgb.g === start.g && rgb.b === start.b;
    this.dispatchEvent(
      new CustomEvent<EditColorsResult>('close', {
        detail: { color: unchanged ? this.color : rgbToHex(rgb) },
      }),
    );
  }

  onCancel(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }
}

/**
 * Returns the group of cells that an element of the dialog is, if it is
 * one: the target of a key press there.
 */
function getCellGroup(target: unknown): CellGroup | undefined {
  return (target as Partial<HTMLElement> | undefined)?.dataset?.group as
    CellGroup | undefined;
}

function isCellGroup(target: unknown): boolean {
  return getCellGroup(target) !== undefined;
}
