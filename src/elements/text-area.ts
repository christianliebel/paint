import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { userTextStyles } from './user-text-styles';
import {
  getLineColor,
  parseColor,
  stampLetters,
} from '../helpers/black-and-white';
import { setSolidFillStyle } from '../helpers/pattern-fill';
import { TEXT_BOX_MENU_ENTRIES } from '../menus/text-box';
import { clearContext } from '../helpers/clear-context';
import { commitText, takeTextSides } from '../helpers/commit-text';
import { isActiveApp, onActiveAppChange } from '../helpers/active-app';
import { isDialogOpen } from '../helpers/dialog';
import { getFocusedElement } from '../helpers/get-focused-element';
import { getFocusRoot, getOwnApp } from '../helpers/own-app';
import { dispatchAreaEndEvent } from '../helpers/dispatch-area-event';
import { evaluateTextToolbarVisibility } from '../helpers/evaluate-text-toolbar-visibility';
import { hasFontsWindowFocus } from '../helpers/fonts-window-focus';
import { inlineStyle } from '../helpers/inline-style';
import { isComposingKey } from '../helpers/hotkeys-filter';
import { showWarning } from '../helpers/message-box';
import { isPointerHeld } from '../helpers/is-pointer-held';
import { isPressDuringIgnoredButton } from '../helpers/mouse-buttons';
import { quoteFontFamily } from '../helpers/quote-font-family';
import {
  type Caret,
  getCaretAtPoint,
  getCaretLine,
  getSelectionRuns,
  getWordAtPoint,
  type Measure,
  moveCaret,
} from '../helpers/text-caret';
import {
  getTextBoxKeys,
  KEYS_IN_BOX,
  type TextBoxKeys,
} from '../helpers/text-box-keys';
import { setTextEditing, type TextEditing } from '../helpers/text-editing';
import {
  getTextKeyCommand,
  isNativePasteKey,
  type TextKeyCommand,
} from '../helpers/text-keys';
import {
  addTextChange,
  getTextChange,
  type TextUndo,
  undoTextChange,
} from '../helpers/text-undo';
import type { InlineStyle } from '../helpers/replace-inline-style';
import {
  getGrownTextBoxHeight,
  getOpenTextBox,
  getTextBoxGrowthBottom,
  getTextBoxHeightWithoutRoom,
  hasRoomForText,
  hasRoomToPaste,
  isTooNarrowForText,
} from '../helpers/text-box';
import {
  breakTextLines,
  getCaretOffset,
  getTextAfterInput,
  type TextLine,
} from '../helpers/text-lines';
import {
  getAverageCharacterWidth,
  getLinePitch,
  getTextFont,
  type TextFont,
} from '../helpers/text-metrics';
import {
  fillTabbedText,
  getTabbedMeasure,
  getTabStep,
} from '../helpers/text-tabs';
import { updateContext } from '../helpers/update-context';
import { getVisiblePicture } from '../helpers/visible-picture';
import type { Point } from '../models/point';
import type { Size } from '../models/size';

/**
 * How long the caret shows and how long it is hidden when it blinks, in
 * milliseconds: the time Windows takes unless it is set otherwise.
 */
const CARET_BLINK_TIME = 530;

/**
 * The colors of a selected part of the text. Measured in Windows 95 Paint:
 * navy (000080) over the whole height of the line, the letters in it white.
 */
const SELECTION_BACKGROUND = '#000080';
const SELECTION_TEXT = '#ffffff';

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
 * drawn into the picture, the caret, the selection, the caret keys, the
 * clicks into the box and the growing box all take those lines. The field
 * keeps the text and its selection.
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
export class TextArea extends LitElement implements TextEditing {
  editingActive = false;

  /**
   * Whether the box has held a text since it was made, see commitTextBox().
   */
  private hasHeldText = false;

  /**
   * Whether the box has held a text since it was made, see commitTextBox().
   */
  get heldText(): boolean {
    return this.hasHeldText;
  }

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

  /**
   * What Undo takes back in the box, see addTextChange().
   */
  private textUndo?: TextUndo;

  /**
   * The place of the caret if it stands at the end of a broken line, see
   * Caret, rather than at the beginning of the next one.
   */
  private caretAtLineEnd?: number;

  /**
   * Where the keys go, see TextBoxKeys.
   */
  private keys: TextBoxKeys = KEYS_IN_BOX;

  /**
   * Where the selection began that a drag of the mouse makes, while the
   * button is held.
   */
  private dragAnchor?: number;

  /**
   * Where the box's own menu opens, in pixels of the window, while it is
   * open.
   */
  @state() private menuPosition?: Point;

  static get styles(): CSSResultGroup {
    return css`
      /*
       * The box is placed from the upper left corner of the picture, so it
       * moves with the picture when that is scrolled. Measured in Windows
       * 95 Paint once, not built: a box made by a drag across a scroll and
       * left open stayed where it was on the screen while the picture was
       * scrolled, and the text then landed in the picture where the box
       * stood.
       */
      :host {
        position: relative;
        place-self: start;
        width: 0;
        height: 0;
      }

      /* The field lays out the user's text, see userTextStyles. */
      textarea {
        ${userTextStyles}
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

      /* The selection is drawn with the text, see drawSelection(). */
      textarea::selection {
        background-color: transparent;
        color: transparent;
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
    setTextEditing(this, this);
    // The caret follows every move of the focus, also to nothing. The Fonts
    // window tells when it takes the keys, see takeKeysToFontsWindow(). The
    // element is made once with the canvas, so the listeners of the field
    // are not removed; those of the document go with the element, see
    // togglePageListeners().
    this.togglePageListeners(true);
    // The box has an Undo of its own, see undo().
    textarea.addEventListener('beforeinput', (event) => {
      if (event.inputType === 'historyUndo') {
        this.undo();
      }
      if (event.inputType.startsWith('history')) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    });
    textarea.addEventListener('beforeinput', (event) =>
      this.keepTextBefore(event),
    );
    // The browser's own paste, see isNativePasteKey().
    textarea.addEventListener('paste', (event) => {
      const pasted = event.clipboardData?.getData('text/plain') ?? '';
      const inserted = pasted.replaceAll(/\r\n?/g, '\n');
      if (inserted && !this.fitsPaste(inserted)) {
        event.preventDefault();
        void this.showNoRoomToPaste();
      }
    });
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
      this.hasHeldText ||= textarea.value !== '';
      requestAnimationFrame(() => (textarea.scrollTop = 0));
      this.drawPreview();
    });
    // A dialog lies in front of the box: its Esc is not for the text. While
    // the frame of the box is dragged, Esc takes back the drag, see the
    // Text tool, and Enter ends it, see releaseTextBox(). While a button is
    // held, Esc ends the text only after such an Enter, see
    // mayDiscardOnEscape(). Measured in Windows 95 Paint (2 of 2 each):
    // Ctrl+Enter, Shift+Enter and Alt+Enter end the drag as Enter does,
    // without a new line, and Alt+Enter opens no menu. Enter while the box
    // has lost the keys is heard by the canvas, see Canvas.onEnter().
    textarea.addEventListener('keydown', (event) => {
      // The box's own keys first: while the frame is held they do nothing.
      this.onKeyDown(event);
      // A key of an input method's composition is the method's: Esc then
      // only ends the composition, as the browser does, and leaves the box.
      // Windows 95 Paint knows no such method.
      if (isComposingKey(event)) {
        return;
      }
      const { element } = this.drawingContext;
      if (element?.holdsTextBox && event.key === 'Enter') {
        event.preventDefault();
        element.releaseTextBox?.();
      } else if (event.key === 'Escape' && element?.endsTextBox) {
        // The application's shortcuts hear this Esc as well, after it: the
        // canvas then finds the press cancelled and does nothing more, see
        // Canvas.onEscape(). See Canvas.textEnd.
        element.cancel?.();
      } else if (event.key === 'Escape' && this.mayDiscardOnEscape()) {
        this.discardTextBox();
      }
    });
    this.listenToPointer(textarea);
    // The caret follows the field's own, which the browser hides.
    for (const type of ['input', 'selectionchange', 'keyup', 'pointerup']) {
      textarea.addEventListener(type, () => this.updateCaret());
    }
    // A selected part of the text shows navy.
    textarea.addEventListener('selectionchange', () => {
      if (this.drawingContext.text.active) {
        this.drawPreview();
      }
    });
    textarea.addEventListener('focus', () => this.updateCaret());
    textarea.addEventListener('blur', (event) => {
      this.keepKeys(event);
      this.updateCaret();
    });
  }

  /**
   * Returns whether Esc ends the text, see discardTextBox(): not behind a
   * dialog, and not while the canvas knows of a button that is held, unless
   * Enter has ended the drag of the frame meanwhile or Esc has taken it
   * back.
   *
   * Measured in Windows 95 Paint: Esc during a drag of the frame takes the
   * drag back (the canvas does that) and keeps the text; Esc after Enter has
   * ended such a drag ends the text, the button still held. A second Esc
   * after Esc took the drag back, or Esc pressed again and held for 1.5
   * seconds, removes the box and its text while the button is still held
   * (2 of 2 each): nothing is drawn, and a letter typed after the release
   * reaches nothing. The same after Esc took back a drag of a handle of the
   * box, with the button held and after its release, and after Esc took
   * back a move of the frame and the button was released (2 of 2 each).
   * The right button pressed and released during a drag of the frame does
   * not take the drag back; the first Esc after it does, and the second
   * removes box and text (2 of 2). Measured in Windows 95 Paint as well
   * (one reading each): Esc while a handle of the picture is pressed keeps
   * the box open with its text and only cancels the handle's drag, as
   * here: the canvas holds the drag, see Canvas.isPointerHeld. Esc with
   * the right button held on the frame, or the left button held in the
   * text while it selects, ends the text, as Esc without a button does.
   * The canvas knows of neither of these two buttons, so Esc ends the
   * text there.
   *
   * A box that has lost the keys takes Esc in the same way, see
   * Canvas.discardEndedTextBox(). The application's own rule for touch
   * input: a pan of two fingers that took the drag back keeps the text.
   */
  private mayDiscardOnEscape(): boolean {
    const { element } = this.drawingContext;
    const isHeld = isPointerHeld(this.drawingContext);
    return !isDialogOpen(this) && (!isHeld || !!element?.endedTextBoxDrag);
  }

  /**
   * Returns whether a button is held on the frame of the box or next to
   * it, see Canvas.textEnd: the keys do not reach the text then.
   *
   * Measured in Windows 95 Paint, next to the box: a letter, Backspace,
   * Enter, Del, Left and Ctrl+Z, the field's own Undo, change nothing in
   * the text, and the release draws it as it was; Tab and Ctrl+A did
   * nothing either (one reading each). Not measured: Home, End and the
   * other keys of the field, which do nothing here either, and a
   * composition of an input method that ends meanwhile, which does not
   * reach the text here.
   */
  private isPressHeld(): boolean {
    const { element } = this.drawingContext;
    return !!element?.holdsTextBox || !!element?.endsTextBox;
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
    if (!relatedTarget) {
      this.takeKeysBack();
    }
  }

  /**
   * Gives the field the focus again if the box is open, the keys are its own
   * and its application is the active one, see Activity. A press in another
   * application of the page takes the keys from the box; a press back in
   * its own gives them back, as when another window was active in between.
   */
  private takeKeysBack(): void {
    const isFree =
      isActiveApp(this) && !isDialogOpen(this) && !this.keys.isLost;
    if (this.drawingContext.text.active && isFree) {
      this.textarea?.focus({ preventScroll: true });
    }
  }

  private stopFollowingActivity?: () => void;
  private readonly focusInListener = (): void => this.updateCaret();
  private readonly focusOutListener = (): void => {
    requestAnimationFrame(() => this.updateCaret());
  };

  /**
   * Adds the listeners on the document, or removes them: once the element
   * is drawn for the first time, and each time it is put back on the page
   * after that.
   */
  private togglePageListeners(on: boolean): void {
    const toggle = on
      ? document.addEventListener.bind(document)
      : document.removeEventListener.bind(document);
    toggle('focusin', this.focusInListener);
    toggle('focusout', this.focusOutListener);
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.togglePageListeners(true);
    }
    // An element of its own application that has the focus keeps it, see
    // takeKeysBack().
    this.stopFollowingActivity = onActiveAppChange(() => {
      if (
        isActiveApp(this) &&
        getOwnApp(getFocusedElement(getFocusRoot(this))) !== getOwnApp(this)
      ) {
        this.takeKeysBack();
      }
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.togglePageListeners(false);
    this.stopFollowingActivity?.();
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
    // while the frame of the box is held. Measured in Windows 95 Paint
    // after Esc took the drag back, the button still held (2 of 2): Enter
    // makes a new line and letters are typed. Not measured: a composition
    // that begins while the frame is held and ends after the release is
    // taken, and the box grows as usual. See isPressHeld() for a button
    // held next to the box.
    if (isDialogOpen(this) || this.isPressHeld()) {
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
    const bottom = getTextBoxGrowthBottom(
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
   * Lets the box begin without a text, and without anything for Undo.
   */
  private forgetText(): void {
    this.hasHeldText = false;
    this.textTaken = {
      value: '',
      selectionStart: 0,
      selectionEnd: 0,
      selectionDirection: 'none',
      lines: 0,
    };
    this.textUndo = undefined;
    this.caretAtLineEnd = undefined;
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

    // A change that a dialog in front of the box, or a button held on the
    // frame of the box or next to it, could not keep away beforehand is
    // taken back as well: a composed character, for example.
    const isKeptAway = isDialogOpen(this) || this.isPressHeld();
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

    this.keepUndo(before);
    // Measured in Windows 95 Paint: after the key that made the box grow
    // ("d" moved "ddd" to a new line), Ctrl+Z changed nothing, twice;
    // without growing it took the key back.
    if (height > (text.height ?? 0)) {
      this.textUndo = undefined;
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
      this.giveKeysBack();
      this.measureRoom();
    } else if (text.active) {
      this.measureRoomAgain();
    }
    this.editingActive = text.active;
    // The keys stay with the Fonts window once it has them, and away from a
    // box that has lost them, see releaseKeys().
    const mayTakeKeys =
      !hasFontsWindowFocus(getFocusRoot(this)) && !this.keys.isLost;
    if (context && previewContext && text.active && mayTakeKeys) {
      // The field still lies where the box before it was: the window must
      // not scroll there, nor to the new box.
      this.textarea?.focus({ preventScroll: true });
      this.textarea?.scroll(0, 0);
    }

    const style = inlineStyle(this.getTextAreaStyle());
    return html`<textarea style="${style}"></textarea>
      <div class="caret" hidden></div>
      <paint-context-menu
        label="Text"
        .entries="${TEXT_BOX_MENU_ENTRIES}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${() => (this.menuPosition = undefined)}"
      ></paint-context-menu>`;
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
   * focus and nothing is selected in it. It shows at once where it moves
   * to, and blinks from there.
   */
  private updateCaret(): void {
    const { caret, textarea } = this;
    const { previewContext } = this.drawingContext;
    if (!caret || !textarea || !previewContext) {
      return;
    }

    // Measured in Windows 95 Paint: while a button is held next to the
    // box, the caret does not show, see Canvas.textEnd.
    const hasFocus = this.shadowRoot?.activeElement === textarea;
    caret.hidden =
      !this.drawingContext.text.active ||
      !!this.drawingContext.element?.endsTextBox ||
      !this.hasRoom ||
      this.isTooNarrowForCaret() ||
      (!hasFocus && !this.keys.showsCaret);
    if (caret.hidden) {
      return;
    }

    // The caret shows at its end of a selection. Measured in Windows 95
    // Paint: it blinks there, and on the navy of the selection it inverts.
    const lines = this.getLines();
    const caretPlace = this.getCaret();
    const line = getCaretLine(lines, caretPlace);
    const column = caretPlace.index - lines[line].start;
    const { pitch } = this.getFont();
    const width = this.getMeasure()(lines[line].text.slice(0, column));
    const { x = 0, y = 0, width: boxWidth = 0 } = this.drawingContext.text;
    const left = x + getCaretOffset(width, boxWidth);
    const place = `translate(${left}px, ${y + line * pitch}px)`;
    const isMoved =
      caret.style.transform !== place || caret.style.height !== `${pitch}px`;
    caret.style.transform = place;
    caret.style.height = `${pitch}px`;
    // Measured in Windows 95 Paint: a key or a click that moves the caret
    // shows it at once for a whole half of the blink (a letter, Backspace,
    // Left and Right, a click and End, 8 of 8 each); End and a click where
    // the caret stands already leave the blink alone (8 of 8 each). Not
    // measured: a key that changes the text without moving the caret, as
    // Del does, which leaves the blink alone here as well, a selection
    // made with Shift and an arrow, and a caret that shows again, whose
    // blink starts anew here, see the style of div.caret.
    if (isMoved) {
      for (const animation of caret.getAnimations()) {
        animation.currentTime = 0;
      }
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

    return breakTextLines(value, (text.width ?? 0) - 2, this.getMeasure());
  }

  getTextAreaStyle(): InlineStyle {
    const { width, height, x, y, font, bold, italic, underline } =
      this.drawingContext.text;
    const { pixels, pitch } = this.getFont();
    // The field's tabs as near as the browser can to getTabbedRuns(): it
    // may skip a stop that the text before ends just before.
    const tabStep = getTabStep(this.getLetterMeasure());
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
      'tab-size': `${tabStep}px`,
    };
  }

  drawPreview(): void {
    if (this.drawingContext.previewContext) {
      clearContext(this.drawingContext.previewContext);
      this.drawTextBox(this.drawingContext.previewContext);
      this.drawSelection(this.drawingContext.previewContext);
    }
  }

  /**
   * Draws the text into the picture. The argument tells whether the release
   * of a press in the picture next to the box ends it, rather than a tool, a
   * command or a new picture. For a box without a text that such a release
   * ends, the release decides what it records, see Canvas.textEnd: returns
   * whether it is a step (true) or may only mark the picture as changed
   * (false), and nothing for every other box.
   */
  commitTextBox(byPress = false): boolean | undefined {
    if (
      this.editingActive &&
      !this.drawingContext.text.active &&
      this.textarea &&
      this.drawingContext.previewContext &&
      this.drawingContext.context
    ) {
      this.editingActive = false;
      clearContext(this.drawingContext.previewContext);
      const hasText = this.textarea.value !== '';
      if (hasText || (byPress && this.hasHeldText)) {
        takeTextSides(this.drawingContext);
      }
      if (hasText) {
        this.drawTextBox(this.drawingContext.context);
      }
      this.textarea.value = '';
      this.endTextBox();
      // The text is a step of its own: Undo takes it back. Measured in
      // Windows 95 Paint: a text in the box is a step and marks the picture
      // as changed when a press next to the box, a tool or a command ends
      // it, such as File > New, a change of the zoom or Image > Attributes,
      // also a text that changes no pixel, in black over black or in white
      // over white, transparent or opaque. Ended by a press next to the box,
      // a text typed and deleted again, or partly taken back by the field's
      // own Undo, is a step as well, also with another font, size or style
      // chosen meanwhile, and a box in which nothing was typed, also with
      // such a change, is no step, but a click marks the picture as changed:
      // File > New asks whether to save it, see getTextEndRelease(). All of
      // that happens with the release of the press, the left button's or
      // the right one's, and nothing if the press is cancelled. Ended by
      // choosing a tool, by Esc, by File > New or by another command, a box
      // without a text is no step, and the picture does not count as
      // changed.
      const hasHeldText = this.hasHeldText;
      this.hasHeldText = false;
      if (hasText) {
        commitText(this.drawingContext);
      } else if (byPress) {
        return hasHeldText;
      }
    }
    return undefined;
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

    // Measured in Windows 95 Paint: in black and white, the letters are
    // black or white, not the pattern of the color, see getLineColor().
    const color = getLineColor(
      this.drawingContext.colors.primary,
      1,
      this.drawingContext,
    );
    if (!this.drawingContext.blackAndWhite) {
      this.drawLetters(context, x, y, color);
      return;
    }

    // Measured in Windows 95 Paint: in black and white, the letters are
    // plain black or white, while the browser smooths their edges. So they
    // are drawn on a layer of their own first, and only the pixels they
    // cover more than half take their color: the other pixels of the box
    // stay as they are.
    const layer = document.createElement('canvas');
    layer.width = width;
    layer.height = height;
    const layerContext = layer.getContext('2d');
    const rgb = parseColor(color);
    if (!layerContext || !rgb || width <= 0 || height <= 0) {
      return;
    }
    this.drawLetters(layerContext, 0, 0, color);
    const pixels = context.getImageData(x, y, width, height);
    stampLetters(
      layerContext.getImageData(0, 0, width, height).data,
      pixels.data,
      rgb,
    );
    context.putImageData(pixels, x, y);
  }

  /**
   * Draws the lines of the text with their upper left corner at the given
   * position, cut at the sides of the box.
   */
  private drawLetters(
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
  ): void {
    const { width = 0, height = 0 } = this.drawingContext.text;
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
    context.fillStyle = color;
    lines.forEach(({ text }, index) => {
      const lineBaseline = y + index * pitch + baseline;
      const lineWidth = fillTabbedText(context, text, x + 1, lineBaseline);
      // Not measured: an underline under a tab, which reaches to the stop
      // here as under a space.
      if (this.drawingContext.text.underline) {
        context.fillRect(x + 1, lineBaseline + 1, lineWidth, 1);
      }
    });
    context.restore();
  }

  /**
   * Returns the caret: at the end of a selection that it moves, see Caret.
   */
  private getCaret(): Caret {
    const { textarea } = this;
    if (!textarea) {
      return { index: 0 };
    }

    const { selectionStart, selectionEnd, selectionDirection } = textarea;
    const index =
      selectionDirection === 'backward' ? selectionStart : selectionEnd;
    return { index, atLineEnd: this.caretAtLineEnd === index };
  }

  /**
   * Returns where the selection began that Shift and the caret keys make
   * larger or smaller.
   */
  private getAnchor(): number {
    const { textarea } = this;
    if (!textarea) {
      return 0;
    }

    return textarea.selectionDirection === 'backward'
      ? textarea.selectionEnd
      : textarea.selectionStart;
  }

  /**
   * Selects from the given anchor to the given caret, or puts the caret
   * there if both are the same.
   */
  private select(anchor: number, caret: Caret): void {
    const { textarea } = this;
    if (!textarea) {
      return;
    }

    // A command of a menu gives the keys back to the box, unless it has
    // lost them until it is clicked.
    this.takeKeys();
    this.caretAtLineEnd = caret.atLineEnd ? caret.index : undefined;
    const isBackward = caret.index < anchor;
    textarea.setSelectionRange(
      Math.min(anchor, caret.index),
      Math.max(anchor, caret.index),
      isBackward ? 'backward' : 'forward',
    );
    this.drawPreview();
    this.updateCaret();
  }

  /**
   * Returns how wide a part of a line is in the font of the text, with its
   * tabs, see getTabbedMeasure().
   */
  private getMeasure(): Measure {
    return getTabbedMeasure(this.getLetterMeasure());
  }

  /**
   * Returns how wide a part of a line without tabs is in the font of the
   * text.
   */
  private getLetterMeasure(): Measure {
    const { previewContext } = this.drawingContext;
    if (!previewContext) {
      return () => 0;
    }

    const { font } = this.getFont();
    return (part) => {
      previewContext.font = font;
      return previewContext.measureText(part).width;
    };
  }

  /**
   * Carries out what a key does in the box, see getTextKeyCommand(). The
   * keys that the box takes do not reach the shortcuts of the menus.
   */
  private onKeyDown(event: KeyboardEvent): void {
    const command =
      isDialogOpen(this) || isComposingKey(event)
        ? undefined
        : getTextKeyCommand(event);
    if (!command) {
      return;
    }

    event.stopPropagation();
    // Measured in Windows 95 Paint: while the frame of the box is held, what
    // is typed does not reach the text; Enter ends the drag, see the
    // listener of the keys. See isPressHeld() for a button held next to the
    // box.
    if (this.isPressHeld()) {
      event.preventDefault();
      return;
    }

    const isNative =
      command.type === 'native' ||
      (command.type === 'paste' && isNativePasteKey(event, isMac()));
    if (!isNative) {
      event.preventDefault();
      void this.runCommand(command);
    }
  }

  /**
   * Carries out a command of the box, see getTextKeyCommand().
   */
  private async runCommand(command: TextKeyCommand): Promise<void> {
    const { textarea } = this;
    if (!textarea) {
      return;
    }

    switch (command.type) {
      case 'move': {
        const caret = moveCaret(
          textarea.value,
          this.getLines(),
          this.getCaret(),
          command.move,
          this.getMeasure(),
        );
        this.select(command.extend ? this.getAnchor() : caret.index, caret);
        return;
      }
      case 'insert':
        this.changeText(
          textarea.selectionStart,
          textarea.selectionEnd,
          command.text,
        );
        return;
      case 'deleteToLineEnd':
        this.deleteToLineEnd();
        return;
      case 'deleteBack':
        this.deleteBack();
        return;
      case 'undo':
        this.undo();
        return;
      case 'cut':
        await this.cut();
        return;
      case 'copy':
        await this.copy();
        return;
      case 'paste':
        await this.paste();
        return;
      case 'selectAll':
        this.selectAll();
        return;
    }
  }

  /**
   * Deletes the selection, or the character before the caret, as Backspace
   * does, see getTextKeyCommand().
   */
  private deleteBack(): void {
    const { textarea } = this;
    if (!textarea) {
      return;
    }

    const { selectionStart, selectionEnd, value } = textarea;
    const last = Array.from(value.slice(0, selectionStart)).at(-1) ?? '';
    const start =
      selectionStart === selectionEnd
        ? selectionStart - last.length
        : selectionStart;
    if (start < selectionEnd) {
      this.changeText(start, selectionEnd, '');
    }
  }

  /**
   * Deletes from the caret to the end of its line. Measured in Windows 95
   * Paint: Ctrl+Del at the beginning of a line left it empty, after the "t"
   * of "two" it left "one t", and the line break stayed. At the beginning
   * of a line that is broken because the next word no longer fits, it
   * deleted that line ("aaa bbb ccc ") and left the next one ("ddd
   * eee").
   */
  private deleteToLineEnd(): void {
    const lines = this.getLines();
    const caret = this.getCaret();
    const { start, text } = lines[getCaretLine(lines, caret)];
    if (caret.index < start + text.length) {
      this.changeText(caret.index, start + text.length, '');
    }
  }

  /**
   * Puts the given text in place of a part of the text and the caret after
   * it, or the given selection, as a key would: the box grows as far as the
   * text needs, or nothing changes if it cannot grow that far, see
   * settleText(). Returns whether the text was changed.
   */
  private changeText(
    start: number,
    end: number,
    inserted: string,
    selection: [number, number] = [
      start + inserted.length,
      start + inserted.length,
    ],
    keepUndo = true,
  ): boolean {
    const { textarea } = this;
    const before = this.getTextNow();
    if (!textarea || !before || isDialogOpen(this)) {
      return false;
    }

    const value =
      before.value.slice(0, start) + inserted + before.value.slice(end);
    if (
      this.getGrownHeight(before.lines, this.countLines(value)) === undefined
    ) {
      return false;
    }

    const undo = this.textUndo;
    this.takeKeys();
    textarea.value = value;
    textarea.setSelectionRange(...selection, 'forward');
    this.caretAtLineEnd = undefined;
    this.settleText(before);
    if (!keepUndo) {
      this.textUndo = undo;
    }
    this.drawPreview();
    this.updateCaret();
    return true;
  }

  /**
   * Notes what Undo takes back after a change of the text that the box has
   * taken, see addTextChange().
   */
  private keepUndo(before: TextBefore): void {
    const value = this.textarea?.value;
    if (value !== undefined && value !== before.value) {
      this.textUndo = addTextChange(
        this.textUndo,
        getTextChange(before.value, value, before.selectionStart),
      );
    }
  }

  /**
   * Takes the keys from the box until it is clicked: what is typed does not
   * reach it, and the caret does not show. The text stays open, and Esc
   * still discards it.
   *
   * Measured in Windows 95 Paint:
   * after the dialog of Custom Zoom was cancelled, the box showed its text,
   * its selection and its frame without a caret; a letter typed and
   * Backspace did not reach it, the right button and its menu did not give
   * the keys back, a click into the box did. Paint's shortcuts still acted
   * on the text: Del deleted the selection, Ctrl+Z, Ctrl+L, Ctrl+X and
   * Ctrl+V did what they do, and so do the Edit commands here. The same
   * after a cancelled Paste From and after View Bitmap, see KEYS_RELEASED.
   */
  releaseKeys(): void {
    this.loseKeys(getTextBoxKeys('released'));
  }

  /**
   * Takes the keys from the box in the given way.
   */
  private loseKeys(keys: TextBoxKeys): void {
    this.keys = keys;
    // A field of the Fonts window that has the keys loses them as well: the
    // later event wins (after View Bitmap typed in the size field, not
    // measured; after the size message measured).
    if (hasFontsWindowFocus(getFocusRoot(this))) {
      blurFocusedElement();
    }
    this.textarea?.blur();
    this.updateCaret();
  }

  /**
   * Selects the whole text of a box that keeps no keys, see releaseKeys(),
   * with the caret at its beginning. Measured in Windows 95 Paint after
   * the message about the font size:
   * the whole text navy, a caret at its start, inverted.
   */
  selectAllWithoutKeys(): void {
    const { textarea } = this;
    this.loseKeys(getTextBoxKeys('sizeMessage'));
    if (textarea) {
      this.select(textarea.value.length, { index: 0 });
    }
  }

  /**
   * Lets the keys reach the box again, as a click into it does.
   */
  private giveKeysBack(): void {
    this.keys = getTextBoxKeys('click');
  }

  /**
   * Ends where the keys went before once the Fonts window takes them, see
   * KEYS_IN_FONTS_WINDOW, and shows the caret as that state wants it. The
   * window calls this whenever one of its fields gets the focus.
   */
  takeKeysToFontsWindow(): void {
    if (
      this.drawingContext.text.active &&
      hasFontsWindowFocus(getFocusRoot(this))
    ) {
      this.keys = getTextBoxKeys('fontsWindow');
    }
    this.updateCaret();
  }

  /**
   * Returns whether the commands of the Edit menu that act on the text leave
   * it alone, see TextBoxKeys. Their entries stay enabled in the menus as
   * they are otherwise: measured in Windows 95 Paint after the size message,
   * the Edit menu showed Cut, Copy and Clear Selection enabled; what they do
   * when chosen there was not measured, and here they do nothing.
   *
   * Measured in Windows 95 Paint with the keys in the Fonts window's size
   * field: Ctrl+V pasted into the box's text, Ctrl+Z took that back there,
   * and Del was Paint's Clear Selection, while letters and Backspace stayed
   * in the field. Measured in Windows 95 Paint with the keys in the font
   * field (2 of 2): Ctrl+V and Ctrl+Z acted on the text, and Del cleared the
   * text's selection; after B, Ctrl+V pasted into the text as well. Not
   * measured: after I or U, where the commands act on the text as well, as
   * they are the same commands of Paint.
   */
  private blocksTextCommands(): boolean {
    return this.keys.blocksTextCommands;
  }

  /**
   * Gives the field the keys after a command of a menu, unless the box has
   * lost them until it is clicked, see releaseKeys(), or the Fonts window
   * has them. Measured in Windows 95 Paint: after Ctrl+V and Ctrl+Z in the
   * size field, Backspace still deleted in the field.
   */
  private takeKeys(): void {
    if (!this.keys.isLost && !hasFontsWindowFocus(getFocusRoot(this))) {
      this.textarea?.focus({ preventScroll: true });
    }
  }

  /**
   * Returns whether no shortcut of Paint may act, see TextBoxKeys.
   */
  keepsShortcuts(): boolean {
    return this.keys.keepsShortcuts;
  }

  hasSelection(): boolean {
    const { textarea } = this;
    return !!textarea && textarea.selectionStart !== textarea.selectionEnd;
  }

  /**
   * Takes back the last change of the text, or brings it back, see
   * undoTextChange().
   */
  undo(): void {
    if (this.blocksTextCommands()) {
      return;
    }
    const { textarea, textUndo } = this;
    if (!textarea || !textUndo) {
      return;
    }

    const { selectionStart, selectionEnd, undo } = undoTextChange(
      textarea.value,
      textUndo,
    );
    const { start, inserted } = textUndo;
    if (
      this.changeText(
        start,
        start + inserted.length,
        textUndo.removed,
        [selectionStart, selectionEnd],
        false,
      )
    ) {
      this.textUndo = undo;
    }
  }

  /**
   * Returns the selected part of the text.
   */
  private getSelectedText(): string {
    const { textarea } = this;
    return textarea
      ? textarea.value.slice(textarea.selectionStart, textarea.selectionEnd)
      : '';
  }

  /**
   * Puts the selected part of the text on the clipboard. Measured in
   * Windows 95 Paint: with nothing selected, the clipboard keeps what it
   * holds.
   */
  async copy(): Promise<void> {
    if (this.blocksTextCommands()) {
      return;
    }
    this.takeKeys();
    await this.writeSelection();
  }

  /**
   * Puts the selected part of the text on the clipboard, and returns whether
   * it is there: the browser may refuse to write to the clipboard.
   */
  private async writeSelection(): Promise<boolean> {
    const selected = this.getSelectedText();
    if (!selected) {
      return false;
    }

    try {
      await navigator.clipboard.writeText(selected);
      return true;
    } catch {
      // The clipboard keeps what it holds, and the text stays as it is.
      return false;
    }
  }

  /**
   * Puts the selected part of the text on the clipboard and deletes it.
   */
  async cut(): Promise<void> {
    if (this.blocksTextCommands()) {
      return;
    }
    this.takeKeys();
    if (await this.writeSelection()) {
      this.clearSelection();
    }
  }

  /**
   * Puts the text of the clipboard in place of the selection. Measured in
   * Windows 95 Paint: a picture on the clipboard is not pasted, nothing
   * changes.
   */
  async paste(): Promise<void> {
    if (this.blocksTextCommands()) {
      return;
    }
    const { textarea } = this;
    let pasted = '';
    try {
      pasted = await navigator.clipboard.readText();
    } catch {
      // Nothing that can be read as text.
    }
    if (!textarea || !pasted) {
      return;
    }
    const inserted = pasted.replaceAll(/\r\n?/g, '\n');
    if (this.fitsPaste(inserted)) {
      this.changeText(textarea.selectionStart, textarea.selectionEnd, inserted);
    } else {
      await this.showNoRoomToPaste();
    }
  }

  /**
   * Returns whether the given text fits into the box in place of the
   * selection, see hasRoomToPaste(): a paste does not make the box grow.
   */
  private fitsPaste(inserted: string): boolean {
    const before = this.getTextNow();
    const box = getOpenTextBox(this.drawingContext.text);
    if (!before || !box) {
      return true;
    }

    const { value, selectionStart, selectionEnd } = before;
    const after =
      value.slice(0, selectionStart) + inserted + value.slice(selectionEnd);
    return hasRoomToPaste(
      box.height,
      before.lines,
      this.countLines(after),
      this.getFont().pitch,
    );
  }

  /**
   * Tells that a paste does not fit into the box. Measured in Windows 95
   * Paint (2 of 2): the message "Paint" with an exclamation sign and OK
   * only; after OK the box is unchanged, and a letter typed then does not
   * reach it, see releaseKeys(). Not measured: whether the caret shows
   * then, and whether a click into the box gives the keys back, as it does
   * here.
   */
  private async showNoRoomToPaste(): Promise<void> {
    await showWarning(
      this,
      'Not enough room to paste text.\nEnlarge the text area and try again.',
    );
    this.releaseKeys();
  }

  clearSelection(): void {
    if (this.blocksTextCommands()) {
      return;
    }
    const { textarea } = this;
    if (textarea && this.hasSelection()) {
      this.changeText(textarea.selectionStart, textarea.selectionEnd, '');
    }
  }

  /**
   * Selects the whole text. Measured in Windows 95 Paint: Ctrl+L and Select
   * All of the Edit menu do that while a box is open.
   */
  selectAll(): void {
    if (this.blocksTextCommands()) {
      return;
    }
    const { textarea } = this;
    if (textarea) {
      this.select(0, { index: textarea.value.length });
    }
  }

  /**
   * Lets the mouse put the caret and select in the text, by the lines of
   * the text rather than the field's own, and opens the box's own menu
   * with the right button.
   */
  private listenToPointer(textarea: HTMLTextAreaElement): void {
    textarea.addEventListener('contextmenu', (event) => event.preventDefault());
    textarea.addEventListener('pointerdown', (event) =>
      this.onPointerDown(event),
    );
    // A mouse button tells how many clicks it has made only in its own
    // events. The field does not select by itself.
    textarea.addEventListener('mousedown', (event) => this.onMouseDown(event));
    textarea.addEventListener('pointermove', (event) => {
      // The browser tells of the right button pressed while the middle one
      // is held only by a move, see isPressDuringIgnoredButton().
      if (event.button === 2 && isPressDuringIgnoredButton(event)) {
        this.onPointerDown(event);
      } else if (this.dragAnchor !== undefined && event.buttons & 1) {
        this.select(this.dragAnchor, this.getCaretAtPointer(event));
      }
    });
    for (const type of ['pointerup', 'pointercancel']) {
      textarea.addEventListener(type, () => (this.dragAnchor = undefined));
    }
  }

  /**
   * Returns where the pointer is in the box.
   */
  private getPointInBox({ clientX, clientY }: MouseEvent): Point {
    const { left, top } = this.textarea?.getBoundingClientRect() ?? {
      left: 0,
      top: 0,
    };
    return { x: Math.floor(clientX - left), y: Math.floor(clientY - top) };
  }

  /**
   * Returns where a click at the pointer puts the caret, see
   * getCaretAtPoint().
   */
  private getCaretAtPointer(event: MouseEvent): Caret {
    const { x, y } = this.getPointInBox(event);
    return getCaretAtPoint(
      this.getLines(),
      x,
      y,
      this.getFont().pitch,
      this.getMeasure(),
    );
  }

  /**
   * Measured in Windows 95 Paint: a click puts the
   * caret, see getCaretAtPoint(); a drag selects from the press to the
   * pointer while the button is held; Shift and a click select from the
   * caret to the click; a double click selects a word, see
   * getWordAtPoint(); a third click selects nothing and puts the caret. The
   * right button opens the box's own menu at the pointer and leaves the
   * selection as it is, also while the middle button is held (2 of 2,
   * with the middle press shown to reach Paint).
   */
  private onPointerDown(event: PointerEvent): void {
    const { textarea } = this;
    if (!textarea || isDialogOpen(this)) {
      return;
    }

    if (event.button === 2) {
      event.preventDefault();
      // Measured in Windows 95 Paint: the right button does not give a box
      // that has lost the keys its keys back. From the Fonts window's size
      // field it takes the keys from the window and gives them to nothing
      // (2 of 2): after the menu was closed with Esc, Paint's title was
      // active and the window's not, and a letter reached neither the
      // field nor the box. The same from the font field (2 of 2), where
      // Ctrl+A then hid the colour box and Ctrl+T the tool box (2 of 2), as
      // after a cancelled Custom Zoom, see releaseKeys(). Otherwise the
      // box's own menu gives the box the keys.
      if (hasFontsWindowFocus(getFocusRoot(this))) {
        this.releaseKeys();
      } else if (!this.keys.isLost) {
        textarea.focus({ preventScroll: true });
      }
      this.menuPosition = { x: event.clientX, y: event.clientY };
    } else if (event.button === 0) {
      textarea.setPointerCapture(event.pointerId);
    }
  }

  /**
   * Puts the caret or selects with the left button, see onPointerDown().
   */
  private onMouseDown(event: MouseEvent): void {
    const { textarea } = this;
    event.preventDefault();
    if (!textarea || isDialogOpen(this) || event.button !== 0) {
      return;
    }

    this.giveKeysBack();
    textarea.focus({ preventScroll: true });
    if (event.detail === 2) {
      const { x, y } = this.getPointInBox(event);
      const { start, end } = getWordAtPoint(
        textarea.value,
        this.getLines(),
        x,
        y,
        this.getFont().pitch,
        this.getMeasure(),
      );
      this.select(start, { index: end });
      return;
    }

    const caret = this.getCaretAtPointer(event);
    const anchor = event.shiftKey ? this.getAnchor() : caret.index;
    this.select(anchor, caret);
    this.dragAnchor = anchor;
  }

  /**
   * Draws the selected part of the text, see getSelectionRuns(): navy over
   * the height of its line, the letters in it white.
   */
  private drawSelection(context: CanvasRenderingContext2D): void {
    const { textarea } = this;
    const { x = 0, y = 0, width = 0, height = 0 } = this.drawingContext.text;
    if (!textarea || !this.hasRoom || !this.hasSelection()) {
      return;
    }

    const lines = this.getLines();
    const { font, pitch, baseline } = getTextFont(
      context,
      this.drawingContext.text,
    );
    const runs = getSelectionRuns(
      lines,
      textarea.selectionStart,
      textarea.selectionEnd,
      this.getMeasure(),
    );
    context.save();
    context.beginPath();
    context.rect(x, y, width, height);
    context.clip();
    for (const { line, left, right } of runs) {
      const top = y + line * pitch;
      context.save();
      context.beginPath();
      context.rect(x + left, top, right - left, pitch);
      context.clip();
      // Measured in Windows 95 Paint: in black and white, selected text is
      // white on navy as in colors.
      setSolidFillStyle(context, SELECTION_BACKGROUND);
      context.fillRect(x + left, top, right - left, pitch);
      context.font = font;
      setSolidFillStyle(context, SELECTION_TEXT);
      fillTabbedText(context, lines[line].text, x + 1, top + baseline);
      context.restore();
    }
    context.restore();
  }
}

/**
 * Takes the focus from the element that has it, also inside shadow roots.
 */
function blurFocusedElement(): void {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  (active as HTMLElement | null)?.blur();
}

/**
 * Returns whether the browser runs on a Mac, where the Command key pastes.
 */
function isMac(): boolean {
  return /Mac/.test(navigator.platform);
}
