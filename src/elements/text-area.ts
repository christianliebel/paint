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
import { hasFontsWindowFocus } from '../helpers/fonts-window-focus';
import { inlineStyle } from '../helpers/inline-style';
import { isPointerHeld } from '../helpers/is-pointer-held';
import { quoteFontFamily } from '../helpers/quote-font-family';
import type { InlineStyle } from '../helpers/replace-inline-style';
import {
  getGrownTextBoxHeight,
  getOpenTextBox,
  getTextBoxBottom,
  getTextBoxHeightWithoutRoom,
  hasRoomForText,
  isTooNarrowForText,
} from '../helpers/text-box';
import {
  breakTextLines,
  getCaretOffset,
  getCaretPlace,
  getTextAfterInput,
  type TextLine,
} from '../helpers/text-lines';
import {
  getAverageCharacterWidth,
  getLinePitch,
  getTextFont,
  type TextFont,
} from '../helpers/text-metrics';
import { updateContext } from '../helpers/update-context';
import { getVisiblePicture } from '../helpers/visible-picture';
import type { Size } from '../models/size';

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

  /**
   * The text before the character that is being composed.
   */
  private textBeforeComposition?: TextBefore;

  /**
   * The text as the box has taken it last: what a change goes back to if it
   * is refused and has not told beforehand that it was coming.
   */
  private textTaken?: TextBefore;

  /**
   * Whether the box had room for text when it was made, see measureRoom().
   * A box without room shows no caret either.
   */
  private hasRoom = true;

  /**
   * The size the box had when its room was measured last.
   */
  private measuredSize?: Size;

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
        /* The pointer of a frame that is held, see the canvas. */
        cursor: var(--held-cursor, text);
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
    textarea.addEventListener('beforeinput', (event) =>
      this.keepTextBefore(event),
    );
    // A character that is composed from several keys tells its text only
    // when it is done.
    textarea.addEventListener('compositionstart', () => {
      this.textBeforeComposition = this.getTextNow();
    });
    textarea.addEventListener('compositionend', () => {
      this.settleText(this.textBeforeComposition);
      this.textBeforeComposition = undefined;
      this.drawPreview();
      // The character may have been taken back.
      this.updateCaret();
    });
    // A selection of the text is not dragged about, and nothing is dropped
    // into the box: the box would lose a text whose drop it has to refuse.
    for (const type of ['dragstart', 'drop']) {
      textarea.addEventListener(type, (event) => event.preventDefault());
    }
    textarea.addEventListener('input', (event) => {
      this.growTextBox(event as InputEvent);
      requestAnimationFrame(() => (textarea.scrollTop = 0));
      this.drawPreview();
    });
    // A dialog lies in front of the box: its Esc is not for the text. While
    // the frame of the box is dragged, Esc takes back the drag, see the
    // Text tool, and Enter ends it, see releaseTextBox(). While a button is
    // held, Esc ends the text only after such an Enter.
    textarea.addEventListener('keydown', (event) => {
      const { element } = this.drawingContext;
      if (element?.holdsTextBox && event.key === 'Enter') {
        event.preventDefault();
        element.releaseTextBox?.();
      } else if (event.key === 'Escape' && this.mayDiscardOnEscape()) {
        this.discardTextBox();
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
   * Returns whether Esc ends the text, see discardTextBox(): not behind a
   * dialog, and not while the canvas knows of a button that is held, unless
   * Enter has ended the drag of the frame meanwhile.
   *
   * Measured in Windows 95 Paint: Esc during a drag of the frame takes the
   * drag back (the canvas does that) and keeps the text; Esc after Enter has
   * ended such a drag ends the text, the button still held.
   *
   * Not measured, and what the code does: a second Esc, or the key held
   * down, after Esc took the drag back keeps the text; Esc while a handle of
   * the picture is pressed keeps the text as well and only cancels the
   * handle's drag (it used to end the text). The canvas does not know of
   * the right button held on the frame, nor of the left button held in the
   * text while it selects: Esc ends the text there.
   */
  private mayDiscardOnEscape(): boolean {
    const { element } = this.drawingContext;
    const isHeld = isPointerHeld(this.drawingContext);
    return !isDialogOpen() && (!isHeld || !!element?.endedTextBoxDrag);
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
   * Returns the text of the field with its selection and the number of its
   * lines.
   */
  private getTextNow(): TextBefore | undefined {
    const { textarea } = this;
    if (!textarea) {
      return undefined;
    }

    const { value, selectionStart, selectionEnd, selectionDirection } =
      textarea;
    return {
      value,
      selectionStart,
      selectionEnd,
      selectionDirection,
      lines: this.countLines(),
    };
  }

  /**
   * Refuses a key before it changes the text if the text after it is known
   * and the box cannot grow as far as that text needs: nothing changes then,
   * and the field's own Undo stays in step. Otherwise keeps the text as it
   * is, so the key can be taken back afterwards.
   */
  private keepTextBefore(event: InputEvent): void {
    // A dialog lies in front of the box: what is typed while it shows is
    // not for the text. Measured in Windows 95 Paint: nor is what is typed
    // while the frame of the box is held. Not measured: a composition that
    // begins while the frame is held and ends after the release is taken,
    // and the box grows as usual; after Esc took the drag back, the button
    // still held, Enter makes a new line and letters are typed.
    if (isDialogOpen() || this.drawingContext.element?.holdsTextBox) {
      event.preventDefault();
      return;
    }

    const before = this.getTextNow();
    const after = before
      ? getTextAfterInput(
          before.value,
          before.selectionStart,
          before.selectionEnd,
          event,
        )
      : undefined;
    const isRefused =
      before !== undefined &&
      after !== undefined &&
      this.getGrownHeight(before.lines, this.countLines(after)) === undefined;
    if (isRefused && event.cancelable) {
      event.preventDefault();
      return;
    }

    this.textBefore = before;
  }

  /**
   * Lets the box grow downwards when the key has put something on a line
   * below its last one, or takes the key back if the box cannot grow that
   * far, see getGrownTextBoxHeight().
   */
  private growTextBox({ isComposing }: InputEvent): void {
    // A change that did not announce itself is compared with the text as
    // it was taken last. Its lines are counted afresh: the font or the size
    // may have changed since.
    const taken = this.textTaken && {
      ...this.textTaken,
      lines: this.countLines(this.textTaken.value),
    };
    const before = this.textBefore ?? taken;
    this.textBefore = undefined;
    if (!isComposing) {
      this.settleText(before);
    }
  }

  /**
   * Returns how high the box is once its text has the given number of lines
   * instead of the number before, or undefined if the box cannot grow that
   * far.
   */
  private getGrownHeight(
    linesBefore: number,
    linesAfter: number,
  ): number | undefined {
    const { canvas, text } = this.drawingContext;
    const box = getOpenTextBox(text);
    if (!canvas || !box) {
      // Without a box there is nothing to grow, and nothing to refuse.
      return box?.height ?? 0;
    }

    const { pitch } = this.getFont();
    const bottom = getTextBoxBottom(
      canvas,
      getVisiblePicture(this.drawingContext),
    );
    return this.hasRoom
      ? getGrownTextBoxHeight(box, linesBefore, linesAfter, pitch, bottom)
      : getTextBoxHeightWithoutRoom(box, pitch, bottom);
  }

  /**
   * Notes whether the box that begins has room for text, see
   * hasRoomForText(). That is settled when the box is made: a box that had
   * room keeps showing its text, cut, after a larger size was chosen.
   */
  private measureRoom(): void {
    const { previewContext, text } = this.drawingContext;
    const box = getOpenTextBox(text);
    if (!previewContext || !box) {
      this.hasRoom = true;
      return;
    }

    this.hasRoom = hasRoomForText(
      box,
      getAverageCharacterWidth(previewContext, text),
      this.getFont().pitch,
      text.reach,
    );
    this.measuredSize = { width: box.width, height: box.height };
  }

  /**
   * Lets a box without room for text take text once a handle of its frame
   * has made it large enough, see hasRoomForText(). Room is not taken away
   * from a box again.
   *
   * Measured in Windows 95 Paint, with a box of 6 by 14 pixels and one of
   * 20 by 8 pixels for Abadi MT Condensed Light at 8 points: a letter typed
   * into the box showed nothing; after the box was made 56 pixels wide, or
   * 38 pixels high, the next letter showed alone at the box's start, with
   * the caret after it. What was typed while the box had no room does not
   * come back. A box made 6 pixels wide, or 11 rows high, still had no room:
   * no caret, and a letter typed showed nothing.
   */
  private measureRoomAgain(): void {
    const { previewContext, text } = this.drawingContext;
    const box = getOpenTextBox(text);
    const before = this.measuredSize;
    const isResized =
      !!box &&
      !!before &&
      (box.width !== before.width || box.height !== before.height);
    if (this.hasRoom || !isResized || !previewContext) {
      return;
    }

    this.measureRoom();
    if (this.hasRoom && this.textarea) {
      this.textarea.value = '';
      this.forgetText();
    }
  }

  /**
   * Lets the box begin without a text.
   */
  private forgetText(): void {
    this.textTaken = {
      value: '',
      selectionStart: 0,
      selectionEnd: 0,
      selectionDirection: 'none',
      lines: 0,
    };
  }

  /**
   * Lets the box grow as far as its text needs now, or puts the given text
   * back if it cannot grow that far.
   */
  private settleText(before: TextBefore | undefined): void {
    const { textarea } = this;
    const { element, text } = this.drawingContext;
    if (!before || !textarea || !getOpenTextBox(text)) {
      return;
    }

    // A change that a dialog in front of the box, or the frame of the box
    // that is held, could not keep away beforehand is taken back as well: a
    // composed character, for example.
    const isKeptAway = isDialogOpen() || !!element?.holdsTextBox;
    const height = isKeptAway
      ? undefined
      : this.getGrownHeight(before.lines, this.countLines());
    if (height === undefined) {
      textarea.value = before.value;
      textarea.setSelectionRange(
        before.selectionStart,
        before.selectionEnd,
        before.selectionDirection,
      );
      return;
    }

    this.textTaken = this.getTextNow();
    if (height !== text.height) {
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

    if (!this.editingActive && text.active) {
      // A new box begins without a text.
      this.forgetText();
      this.measureRoom();
    } else if (text.active) {
      this.measureRoomAgain();
    }
    this.editingActive = text.active;
    // The keys stay with the Fonts window once it has them.
    if (context && previewContext && text.active && !hasFontsWindowFocus()) {
      // The field still lies where the box before it was: the window must
      // not scroll there, nor to the new box.
      this.textarea?.focus({ preventScroll: true });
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
      !this.hasRoom ||
      this.isTooNarrowForCaret() ||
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
    const { x = 0, y = 0, width: boxWidth = 0 } = this.drawingContext.text;
    const left = x + getCaretOffset(width, boxWidth);
    caret.style.transform = `translate(${left}px, ${y + line * pitch}px)`;
    caret.style.height = `${pitch}px`;
    for (const animation of caret.getAnimations()) {
      animation.currentTime = 0;
    }
  }

  /**
   * Returns whether the box is too narrow for the caret, see
   * isTooNarrowForText(), whether it has room for text or not.
   *
   * Measured in Windows 95 Paint: a box of 5 pixels that a handle had made
   * wide enough for text and Esc made as narrow again showed a letter typed
   * then, but no caret.
   */
  private isTooNarrowForCaret(): boolean {
    const { previewContext, text } = this.drawingContext;
    return (
      !!previewContext &&
      isTooNarrowForText(
        text.width ?? 0,
        getAverageCharacterWidth(previewContext, text),
      )
    );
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
  private countLines(value = this.textarea?.value ?? ''): number {
    return value ? this.getLines(value).length : 0;
  }

  /**
   * Returns the lines of the text in its box, see breakTextLines(), as the
   * font of the text measures them.
   */
  private getLines(value = this.textarea?.value ?? ''): TextLine[] {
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
   * Measured in Windows 95 Paint: the text is cut at the box's sides. It
   * can pass the lower one when a larger size was chosen, and the right one
   * with a letter that is wider than the box. A box that had no room for
   * text when it was made shows none, see hasRoomForText(), but leaves its
   * background like any other box.
   */
  drawTextBox(context: CanvasRenderingContext2D): void {
    const { x = 0, y = 0, width = 0, height = 0 } = this.drawingContext.text;

    if (this.drawingContext.drawOpaque) {
      context.fillStyle = this.drawingContext.colors.secondary;
      context.fillRect(x, y, width, height);
    }

    if (!this.hasRoom) {
      return;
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
      const lineBaseline = y + index * pitch + baseline;
      context.fillText(text, x + 1, lineBaseline);
      if (this.drawingContext.text.underline) {
        context.fillRect(x + 1, lineBaseline + 1, lineWidth, 1);
      }
    });
    context.restore();
  }
}
