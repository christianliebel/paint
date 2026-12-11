import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { clearContext } from '../helpers/clear-context';
import { isDialogOpen } from '../helpers/dialog';
import { dispatchAreaEndEvent } from '../helpers/dispatch-area-event';
import { evaluateTextToolbarVisibility } from '../helpers/evaluate-text-toolbar-visibility';
import { inlineStyle } from '../helpers/inline-style';
import { quoteFontFamily } from '../helpers/quote-font-family';
import type { InlineStyle } from '../helpers/replace-inline-style';
import {
  getGrownTextBoxHeight,
  getOpenTextBox,
  getTextBoxBottom,
} from '../helpers/text-box';
import {
  breakTextLines,
  getCaretPlace,
  type TextLine,
} from '../helpers/text-lines';
import {
  getLinePitch,
  getTextFont,
  type TextFont,
} from '../helpers/text-metrics';
import { updateContext } from '../helpers/update-context';
import { getVisiblePicture } from '../helpers/visible-picture';

/**
 * How long the caret shows and how long it is hidden when it blinks, in
 * milliseconds: the time Windows takes unless it is set otherwise.
 */
const CARET_BLINK_TIME = 530;

/**
 * The text of the field and where its selection was before a key.
 */
interface TextBefore {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  selectionDirection: HTMLTextAreaElement['selectionDirection'];
  lines: number;
}

/**
 * The box in which a text is typed. The text itself shows in the preview of
 * the canvas, which draws it as it becomes part of the picture; the field
 * that takes the keys shows nothing but its selection.
 *
 * The lines are broken once, see getLines(), and the preview, the text
 * drawn into the picture, the caret and the growing box all take those
 * lines. The field breaks its own lines for its selection and for the
 * clicks into it; it breaks them alike, except that the browser moves a
 * word to the next line with a space after it that no longer fits.
 *
 * Measured in Windows 95 Paint: the caret is two pixels wide and as high as
 * a line, and it inverts what lies under it, black on white. Before any text
 * it lies in the second column of the box, from its first row, where the
 * lines begin. It blinks. With the opaque option the secondary color fills
 * the whole box while it is open; with the transparent one the picture shows
 * through. The frame around the box is drawn by the canvas.
 *
 * Esc discards the text: nothing is drawn. An empty box leaves nothing in
 * the picture when the text ends, also with the opaque option.
 */
@customElement('paint-text-area')
export class TextArea extends LitElement {
  editingActive = false;

  @property() drawingContext = DRAWING_CONTEXT;

  @query('textarea') textarea?: HTMLTextAreaElement;
  @query('div.caret') private readonly caret?: HTMLDivElement;

  /**
   * The text before the key that is being typed.
   */
  private textBefore?: TextBefore;

  static get styles(): CSSResultGroup {
    return css`
      /* The box is placed from the upper left corner of the picture. */
      :host {
        position: relative;
        place-self: start;
        width: 0;
        height: 0;
      }

      textarea {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 0;
        /*
         * The lines begin in the second column of the box. Measured in
         * Windows 95 Paint: a line takes characters as long as they are at
         * most two pixels narrower than the box.
         */
        padding: 0 1px;
        /* Lines break as near as the browser can to getLines(). */
        white-space: break-spaces;
        overflow-wrap: break-word;
        background-color: transparent;
        color: transparent;
        caret-color: transparent;
        resize: none;
        outline: 0;
        overflow: hidden;
      }

      textarea::selection {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      div.caret {
        position: absolute;
        top: 0;
        left: 0;
        width: 2px;
        background-color: white;
        mix-blend-mode: difference;
        pointer-events: none;
        animation: blink ${CARET_BLINK_TIME * 2}ms steps(1) infinite;
      }

      div.caret[hidden] {
        display: none;
      }

      @keyframes blink {
        50% {
          visibility: hidden;
        }
      }
    `;
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);

    if (!this.textarea) {
      throw new Error('Textarea not found.');
    }

    const textarea = this.textarea;
    textarea.addEventListener('beforeinput', () => this.keepTextBefore());
    textarea.addEventListener('input', (event) => {
      this.growTextBox(event as InputEvent);
      requestAnimationFrame(() => (textarea.scrollTop = 0));
      this.drawPreview();
    });
    // A dialog lies in front of the box: its Esc and what is typed while it
    // shows are not for the text.
    textarea.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !isDialogOpen()) {
        this.discardTextBox();
      }
    });
    textarea.addEventListener('beforeinput', (event) => {
      if (isDialogOpen()) {
        event.preventDefault();
      }
    });
    // The caret follows the field's own, which the browser hides.
    for (const type of ['input', 'selectionchange', 'keyup', 'pointerup']) {
      textarea.addEventListener(type, () => this.updateCaret());
    }
    textarea.addEventListener('focus', () => this.updateCaret());
    textarea.addEventListener('blur', (event) => {
      this.keepKeys(event);
      this.updateCaret();
    });
  }

  /**
   * Gives the keys back to the box if nothing else has taken them.
   *
   * Measured in Windows 95 Paint: a press on the grey area next to the
   * picture does not end the text, and the box goes on taking what is typed.
   * A dialog keeps the keys from the box: a press on a part of it that
   * takes none does not give them back.
   */
  private keepKeys({ relatedTarget }: FocusEvent): void {
    const isFree = !relatedTarget && !isDialogOpen();
    if (this.drawingContext.text.active && isFree) {
      this.textarea?.focus({ preventScroll: true });
    }
  }

  /**
   * Keeps the text as it is before a key, so the key can be refused.
   */
  private keepTextBefore(): void {
    const { textarea } = this;
    if (!textarea) {
      return;
    }

    const { value, selectionStart, selectionEnd, selectionDirection } =
      textarea;
    const lines = this.countLines();
    this.textBefore = {
      value,
      selectionStart,
      selectionEnd,
      selectionDirection,
      lines,
    };
  }

  /**
   * Lets the box grow downwards when the key has put something on a line
   * below its last one, or takes the key back if the box cannot grow that
   * far, see getGrownTextBoxHeight().
   */
  private growTextBox({ isComposing }: InputEvent): void {
    const { textBefore: before, textarea } = this;
    this.textBefore = undefined;
    const { canvas, element, text } = this.drawingContext;
    const box = getOpenTextBox(text);
    if (!before || !textarea || !canvas || !box || isComposing) {
      return;
    }

    const height = getGrownTextBoxHeight(
      box,
      before.lines,
      this.countLines(),
      this.getFont().pitch,
      getTextBoxBottom(canvas, getVisiblePicture(this.drawingContext)),
    );
    if (height === undefined) {
      textarea.value = before.value;
      textarea.setSelectionRange(
        before.selectionStart,
        before.selectionEnd,
        before.selectionDirection,
      );
    } else if (height !== box.height) {
      text.height = height;
      updateContext(element);
    }
  }

  render(): TemplateResult {
    const { context, previewContext, text } = this.drawingContext;

    // The text is laid out for the last time before the box hides.
    if (this.editingActive && !text.active) {
      this.commitTextBox();
    }

    this.style.display = text.active ? 'block' : 'none';

    this.editingActive = text.active;
    if (context && previewContext && text.active) {
      this.textarea?.focus();
      this.textarea?.scroll(0, 0);
    }

    const style = inlineStyle(this.getTextAreaStyle());
    return html`<textarea style="${style}"></textarea>
      <div class="caret" hidden></div>`;
  }

  /**
   * Draws the text once the field shows its current font and box.
   */
  updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (this.drawingContext.text.active) {
      this.drawPreview();
    }
    this.updateCaret();
  }

  /**
   * Shows the caret where the field has its own, while the field has the
   * focus and nothing is selected in it. It shows at once after every
   * change, and blinks from there.
   */
  private updateCaret(): void {
    const { caret, textarea } = this;
    const { previewContext } = this.drawingContext;
    if (!caret || !textarea || !previewContext) {
      return;
    }

    const { selectionStart, selectionEnd } = textarea;
    const hasFocus = this.shadowRoot?.activeElement === textarea;
    caret.hidden =
      !this.drawingContext.text.active ||
      !hasFocus ||
      selectionStart !== selectionEnd;
    if (caret.hidden) {
      return;
    }

    const lines = this.getLines();
    const { line, column } = getCaretPlace(lines, selectionEnd);
    const { font, pitch } = this.getFont();
    previewContext.font = font;
    const { width } = previewContext.measureText(
      lines[line].text.slice(0, column),
    );
    const { x = 0, y = 0 } = this.drawingContext.text;
    const left = x + 1 + Math.round(width);
    caret.style.transform = `translate(${left}px, ${y + line * pitch}px)`;
    caret.style.height = `${pitch}px`;
    for (const animation of caret.getAnimations()) {
      animation.currentTime = 0;
    }
  }

  /**
   * Returns the font in which the text is drawn, see getTextFont().
   */
  private getFont(): TextFont {
    const { previewContext, text } = this.drawingContext;
    if (previewContext) {
      return getTextFont(previewContext, text);
    }

    const pitch = getLinePitch(text.size);
    return { font: '', pixels: pitch, pitch, baseline: pitch };
  }

  /**
   * Returns how many lines the text takes: none while it is empty.
   */
  private countLines(): number {
    return this.textarea?.value ? this.getLines().length : 0;
  }

  /**
   * Returns the lines of the text in its box, see breakTextLines(), as the
   * font of the text measures them.
   */
  private getLines(): TextLine[] {
    const value = this.textarea?.value ?? '';
    const { previewContext, text } = this.drawingContext;
    if (!previewContext) {
      return breakTextLines(value, Infinity, () => 0);
    }

    previewContext.font = this.getFont().font;
    return breakTextLines(
      value,
      (text.width ?? 0) - 2,
      (part) => previewContext.measureText(part).width,
    );
  }

  getTextAreaStyle(): InlineStyle {
    const { width, height, x, y, font, bold, italic, underline } =
      this.drawingContext.text;
    const { pixels, pitch } = this.getFont();
    return {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${x}px, ${y}px)`,
      'font-family': quoteFontFamily(font),
      'font-size': `${pixels}px`,
      'font-weight': bold ? 'bold' : 'normal',
      'font-style': italic ? 'italic' : 'normal',
      'text-decoration': underline ? 'underline' : 'none',
      'line-height': `${pitch}px`,
    };
  }

  drawPreview(): void {
    if (this.drawingContext.previewContext) {
      clearContext(this.drawingContext.previewContext);
      this.drawTextBox(this.drawingContext.previewContext);
    }
  }

  commitTextBox(): void {
    if (
      this.editingActive &&
      !this.drawingContext.text.active &&
      this.textarea &&
      this.drawingContext.previewContext &&
      this.drawingContext.context
    ) {
      this.editingActive = false;
      clearContext(this.drawingContext.previewContext);
      if (this.textarea.value !== '') {
        this.drawTextBox(this.drawingContext.context);
      }
      this.textarea.value = '';
      this.endTextBox();
      // The text is a step of its own: Undo takes it back, and a drag that
      // is cancelled afterwards leaves it in the picture.
      this.drawingContext.history?.commitIfChanged();
    }
  }

  /**
   * Ends the text without drawing it.
   */
  discardTextBox(): void {
    const { previewContext, text } = this.drawingContext;
    if (!this.editingActive || !this.textarea) {
      return;
    }

    this.editingActive = false;
    text.active = false;
    evaluateTextToolbarVisibility(this.drawingContext);
    clearContext(previewContext);
    this.textarea.value = '';
    this.endTextBox();
    updateContext(this.drawingContext.element);
  }

  /**
   * The status bar no longer shows the size of the box once the text has
   * ended.
   */
  private endTextBox(): void {
    dispatchAreaEndEvent(this.drawingContext.element);
    this.updateCaret();
  }

  /**
   * Draws the text in its box, line by line, see getLines().
   *
   * Measured in Windows 95 Paint: the text is cut at the box's lower side,
   * which it can pass when a larger size was chosen. A character that is
   * wider than the box, so that it stands alone in its line, does not show:
   * a box of a few columns at the edge of the window grew with every
   * character, and nothing was drawn.
   */
  drawTextBox(context: CanvasRenderingContext2D): void {
    const { x = 0, y = 0, width = 0, height = 0 } = this.drawingContext.text;

    if (this.drawingContext.drawOpaque) {
      context.fillStyle = this.drawingContext.colors.secondary;
      context.fillRect(x, y, width, height);
    }

    const lines = this.getLines();
    const { font, pitch, baseline } = getTextFont(
      context,
      this.drawingContext.text,
    );
    context.save();
    context.beginPath();
    context.rect(x, y, width, height);
    context.clip();
    context.font = font;
    context.fillStyle = this.drawingContext.colors.primary;
    lines.forEach(({ text }, index) => {
      const lineWidth = context.measureText(text).width;
      if (Array.from(text).length === 1 && lineWidth > width - 2) {
        return;
      }

      const lineBaseline = y + index * pitch + baseline;
      context.fillText(text, x + 1, lineBaseline);
      if (this.drawingContext.text.underline) {
        context.fillRect(x + 1, lineBaseline + 1, lineWidth, 1);
      }
    });
    context.restore();
  }
}
