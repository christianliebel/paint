import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../../data/drawing-context';
import { FONT_SIZES } from '../../data/font-sizes';
import { setToolWindowActive } from '../../helpers/active-window';
import { listenToPagePointer } from '../../helpers/app-presses';
import { isDialogOpen } from '../../helpers/dialog';
import { evaluateTextToolbarVisibility } from '../../helpers/evaluate-text-toolbar-visibility';
import { blockNextContextMenu } from '../../helpers/block-context-menu';
import { getFonts, requestLocalFonts } from '../../helpers/font-cache';
import { readFontSize } from '../../helpers/font-size-field';
import { givesKeysToFontField } from '../../helpers/fonts-window-focus';
import { keepNextFromApp } from '../../helpers/kept-from-app';
import { showMessageBox } from '../../helpers/message-box';
import { getTextEditing } from '../../helpers/text-editing';
import { updateContext } from '../../helpers/update-context';
import type { ComboBox } from '../combo-box';
import type { MenuBar } from '../menu-bar';
import type { TextArea } from '../text-area';
import { isTitleMenuOpenFor } from '../window/title-menu';
import type { Window } from '../window/window';

type Style = 'bold' | 'italic' | 'underline';

/**
 * Returns the colour of the colour box that a press is on, if it is on one.
 */
function findColorPicker(event: Event): HTMLElement | undefined {
  return event
    .composedPath()
    .find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.localName === 'paint-color-picker',
    );
}

/**
 * The letters on the buttons for bold, italic and underline, 9 pixels high.
 */
const BOLD =
  'M0,0h7v1H0zM1,1h3v3H1zM5,1h3v3H5zM1,4h6v1H1zM1,5h3v3H1zM5,5h3v3H5zM0,8h7v1H0z';
const ITALIC =
  'M4,0h5v1H4zM5,1h2v1H5zM4,2h2v2H4zM3,4h2v2H3zM2,6h2v2H2zM0,8h5v1H0z';
const UNDERLINE =
  'M0,0h3v1H0zM5,0h2v1H5zM1,1h2v4H1zM5,1h2v4H5zM1,5h6v1H1zM2,6h5v1H2zM1,8h6v1H1z';

/**
 * The Fonts window: the font, the size, bold, italic and underline of the
 * text in the open box.
 *
 * Measured in Windows 95 Paint: a tool window of 343 by 51 pixels whose
 * title bar is grey while the window does not have the focus. A change
 * applies to the whole text at once and stays for the next boxes. The box
 * keeps its size; it grows with the next key if the text needs more lines
 * then. After a click on B, I or U the font field has the focus, unless
 * the size field has it, and the keys go to the window until the box is
 * clicked.
 */
@customElement('paint-dialog-text-toolbar')
export class TextToolbarDialog extends LitElement {
  @property({ type: Object }) drawingContext = DRAWING_CONTEXT;

  @state() fonts: string[] = [];
  @state() private active = false;

  /**
   * The button of a style that is held down, and whether the pointer is on
   * it.
   */
  @state() private held?: Style;
  @state() private heldOver = false;

  /**
   * The text typed for the size that was taken last: the field keeps
   * showing it.
   */
  @state() private typedSize?: { text: string; size: number };

  /**
   * The root that the window was shown in: the menu bar tells there that
   * it has become active, see menuBarActive.
   */
  private root?: Node;

  /**
   * Takes the size typed into the size field once the menu bar becomes
   * active, and gives the font name field the keys once that bar ends by
   * Esc or a letter, see givesKeysToFontField(). Measured in Windows 95
   * Paint with the field emptied (3 of 3 each for Alt and F10, answered by
   * Enter, a click on OK or Esc): the key brings the message at its
   * release, and after it the bar goes on with the keys. Alt with a letter
   * does not make the bar active then, see ComboBox.keepsAltLetters.
   * Measured with "14" typed (3 of 3): Alt applies it at its release.
   * Known difference (3 of 3): with a size typed, the Fonts window is
   * inactive while the bar is active; here the size field keeps the keys
   * until the bar ends. Not measured: the bar made active from a size
   * field that holds the size unchanged, which keeps the keys here, and a
   * bar that ends by a press or by a command.
   */
  private readonly menuBarActive = (event: Event): void => {
    if ((event as CustomEvent<boolean>).detail) {
      this.barFromSizeField = this.commitTypedSize() !== undefined;
      return;
    }
    const bar = event.composedPath()[0] as Partial<MenuBar>;
    if (this.barFromSizeField && givesKeysToFontField(bar.endingKey)) {
      // After the message, once it has taken the keys from the box.
      void Promise.resolve(this.sizeMessage).then(() => this.fontList?.focus());
    }
    this.barFromSizeField = false;
  };

  /**
   * Whether the menu bar that is active was made active while the size
   * field had the keys and a text typed into it, see menuBarActive.
   */
  private barFromSizeField = false;

  /**
   * The message about a size that the size field refused, until it was
   * closed and the field shows the size before again, see commitSize().
   */
  private sizeMessage?: Promise<void>;

  /**
   * Takes a size typed into the size field before a press elsewhere goes
   * on, see commitSize(). A press that the field refuses does not go on;
   * some act after the message, see pressAfterMessage().
   *
   * Measured in Windows 95 Paint with the field emptied (3 of 3 each): a
   * press on the window's title, on its B button or on the arrow of the
   * size list brings no message, and the field keeps the keys; the close
   * button brings it at its release, see the window's close. A press on
   * the window's font name field brings it at once, and so does one
   * outside of the window: on a menu title, the Brush's button, a colour
   * of the colour box, the picture beside the box or into the box with the
   * right button. The press on the menu title, the tool's button and the
   * picture does nothing after it. Read once with a size typed: the right
   * button in the box and a colour apply it at the press, and the close
   * button at its release. Known difference, read once: the colour is
   * chosen at the press there, here with the click.
   *
   * Not measured, and what the code does: the I and U buttons and the grey
   * of the window are taken as the B button (read for B); every other press
   * outside of the window, as on the options of the tool box, a scroll bar,
   * the status bar, a handle of the picture or the thumbnail, brings the
   * message and does nothing after it. A finger or a pen counts as the
   * left button, the application's own rule: on a colour, it chooses the
   * colour after the message.
   *
   * Heard before the rest of the page, also where the application lies in
   * a closed shadow root, see listenToPagePointer(): there a press in the
   * application is heard by the application itself, after the page, whose
   * listeners it is no longer kept from, and a press beside the
   * application only once it has gone through the page, too late to keep
   * its default.
   */
  private readonly pressElsewhere = (event: PointerEvent): void => {
    const field = this.sizeField;
    if (!field || this.keepsSizeField(event)) {
      return;
    }
    if (field.open && event.button === 2 && findColorPicker(event)) {
      this.ignoreRightPress(event, field);
      return;
    }

    const text = field.takeText();
    if (text === undefined) {
      return;
    }
    if (!this.commitSize(text)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.pressAfterMessage(event);
    } else if (event.button === 0 && findColorPicker(event)) {
      this.keysAfterColour(event, field);
    }
  };

  /** Stops hearing the presses of the page, see pressElsewhere. */
  private stopHearingPresses?: () => void;

  readonly fontSizes = FONT_SIZES.map(String);

  @query('paint-window') private readonly window?: Window;
  @query('paint-combo-box.font-list') private readonly fontList?: ComboBox;
  @query('paint-combo-box.font-sizes') private readonly sizeField?: ComboBox;

  static get styles(): CSSResultGroup {
    return css`
      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        width: 343px;
        height: 51px;
      }

      /* The controls lie where they were measured in the window. */
      .content {
        position: relative;
        height: 30px;
      }

      .font-list {
        position: absolute;
        left: 5px;
        top: 6px;
        width: 164px;
        height: 20px;
      }

      .font-sizes {
        position: absolute;
        left: 178px;
        top: 6px;
        width: 72px;
        height: 21px;
      }

      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one.
       */
      .style {
        position: absolute;
        top: 4px;
        width: 23px;
        height: 22px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark);
        background-color: var(--button-face);
      }

      /*
       * Measured in Windows 95 Paint: a button that is on is black at the top
       * and the left, white at the bottom and the right and in the two other
       * corners, grey and silver inside that, and a checker of white and
       * silver within, white where the column and the row in the window add
       * up to an even number. A button held down with the pointer on it has
       * the same edges and is silver within.
       */
      .style.on,
      .style.pressed {
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-darker),
          inset -2px -2px var(--button-face),
          inset 2px 2px var(--button-dark);
        background-image: conic-gradient(
          var(--button-face) 25%,
          var(--button-light) 0 50%,
          var(--button-face) 0 75%,
          var(--button-light) 0
        );
        background-size: 2px 2px;
      }

      .style.pressed {
        background-image: none;
      }

      .italic.on {
        background-position: 1px 0;
      }

      .style svg {
        display: block;
        height: 9px;
        margin: 6px 0 0 7px;
        shape-rendering: crispEdges;
      }

      .style.on svg,
      .style.pressed svg {
        margin: 7px 0 0 8px;
      }

      .style path {
        fill: var(--button-text);
      }

      .bold {
        left: 261px;
      }

      .italic {
        left: 284px;
      }

      .underline {
        left: 307px;
      }
    `;
  }

  protected async firstUpdated(
    _changedProperties: PropertyValues,
  ): Promise<void> {
    super.firstUpdated(_changedProperties);

    this.placeWindow();
    this.stopHearingPresses?.();
    this.stopHearingPresses = listenToPagePointer(
      this,
      'pointerdown',
      this.pressElsewhere,
      document,
    );
    this.root = this.getRootNode();
    this.root.addEventListener('menu-bar-active', this.menuBarActive);
    this.addEventListener('close', () => {
      // Measured in Windows 95 Paint with the size field emptied (3 of 3):
      // the message comes at the release of the close button, and the
      // window closes; the box stays with its text. Chrome tells the field
      // that it loses the focus when the window goes away, Firefox does
      // not: the field is asked here.
      if (this.commitTypedSize()) {
        this.releaseKeysAfterSize();
      }
      this.drawingContext.text.showToolbar = false;
      evaluateTextToolbarVisibility(this.drawingContext);
      updateContext(this);
    });
    this.addEventListener('focusin', () => (this.active = true));
    // The box for the text learns that the window has the keys. Heard on the
    // window's own root: a move of the focus from one of its fields to
    // another one does not reach the document.
    this.renderRoot.addEventListener('focusin', () =>
      getTextEditing(this.drawingContext)?.takeKeysToFontsWindow(),
    );
    this.addEventListener('focusout', () => {
      // The focus may only move to another field of the window, or to the
      // menu of its title bar, which keeps it active.
      setTimeout(
        () =>
          (this.active =
            this.matches(':focus-within') || isTitleMenuOpenFor(this.window)),
      );
    });
    await this.loadFonts();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopHearingPresses?.();
    this.stopHearingPresses = undefined;
    this.root?.removeEventListener('menu-bar-active', this.menuBarActive);
    if (this.window) {
      this.drawingContext.text.fontsWindow = { ...this.window.position };
    }
    setToolWindowActive('fonts', false);
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (changedProperties.has('active')) {
      setToolWindowActive('fonts', this.active);
    }
  }

  /**
   * Gives the font field the focus: the keys go to the window.
   */
  focus(): void {
    void this.updateComplete.then(() => this.fontList?.focus());
  }

  /**
   * Shows the window where it lies, see moveFontsWindowForBox(). It moves
   * when it is dragged by its title.
   */
  private placeWindow(): void {
    const { window } = this;
    const place = this.drawingContext.text.fontsWindow;
    if (window && place) {
      window.position = { ...place };
      window.moveWindow();
    }
  }

  /**
   * Measured in Windows 95 Paint: Tab and Shift+Tab go back and forth
   * between the font and the size field, and Esc anywhere in the window
   * ends the text without drawing it, as Esc in the box does, see
   * discardText(): with the list of sizes dropped down, the first Esc
   * already removes the box and its text and hides the window (2 of 2),
   * and takes the size as without the list.
   */
  private onKeyDown(event: KeyboardEvent): void {
    // The keys typed into the fields stay there, but for those with Ctrl,
    // Cmd or Alt and Del: the application takes those that are commands of
    // its own and keeps them from the field, the others do what they do
    // without the window. Measured in Windows 95 Paint, in the size field:
    // Ctrl+A hid the colour box, Ctrl+C, Ctrl+X, Ctrl+V and Ctrl+Z acted on
    // the text, not on the field, and Del deleted nothing in the field;
    // Backspace and letters went into it, and F4 did nothing. Measured in
    // Windows 95 Paint as well (2 of 2): Tab moved the keys to the font
    // field, Esc ended the text without drawing it, Enter kept the keys in
    // the field with its text selected, Ctrl+T hid the tool box and kept the
    // keys in the field, Ctrl+E opened Attributes, and Ctrl+N asked to save.
    // Not measured: F1 and the other keys.
    const isModified = event.ctrlKey || event.metaKey || event.altKey;
    if (!isModified && event.key !== 'Delete') {
      event.stopPropagation();
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      const { fontList } = this;
      const inFontList = !!fontList && event.composedPath().includes(fontList);
      (inFontList ? this.sizeField : this.fontList)?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.discardText(this.takeTypedText());
    }
  }

  /**
   * Ends the text without drawing it, for Esc in the window, and takes the
   * text typed into the size field with it, see readFontSize(), also while
   * the list of sizes is dropped down.
   *
   * Measured in Windows 95 Paint with "14" typed into the size field (3 of
   * 3): Esc removes the box and its text at once, no message comes, and 14
   * is taken: the next box shows 14 (2 of 2). The same for "-12", "5000",
   * "12+" and " 12" (3 of 3 each): the next box shows "-12", "5000", "12"
   * and "12". With "14" typed and the list of sizes dropped down by its
   * arrow (3 of 3): the first Esc closes the list and removes the box and
   * its text, the second does nothing, and 14 is taken (2 of 2); after
   * Down twice the field shows the 18 highlighted, and Esc takes 18 (3 of
   * 3). With the field emptied (3 of 3), with "0" or "abc" typed (3 of 3
   * each), the same three with the list dropped down (3 of 3 each), and
   * with "Z" typed there after Alt+O (3 of 3 each for Alt+O and Alt+V): Esc
   * brings the message about the size, and behind it the box, its text and
   * the window are gone already; nothing is drawn, the message's Enter or
   * Esc leaves nothing behind, and the next box shows the size before.
   */
  private discardText(typed: string | undefined): void {
    const entry = typed === undefined ? undefined : readFontSize(typed);
    if (typed !== undefined && entry && 'size' in entry) {
      this.commitSize(typed);
    }
    this.drawingContext.element?.shadowRoot
      ?.querySelector<TextArea>('paint-text-area')
      ?.discardTextBox();
    if (entry && !('size' in entry)) {
      void this.showSizeMessage();
    }
  }

  /**
   * A press on the window outside of its fields gives it the focus, with its
   * font field, unless one of its fields has the focus already. Measured in
   * Windows 95 Paint: the window was active after it had been dragged by its
   * title; a press on its grey area while the size field had the keys left
   * the window active and the keys and the selection in the size field (2
   * of 2), and so did a press on its title bar (2 of 2).
   */
  private activate(event: PointerEvent): void {
    if (!this.isInField(event)) {
      event.preventDefault();
      if (!this.matches(':focus-within')) {
        this.fontList?.focus();
      }
    }
  }

  /**
   * Keeps the focus where it is for a press on the window outside of its
   * fields, see activate(): the press on the close button, too, so that
   * the size field takes its text only with the close, see
   * pressElsewhere().
   */
  private keepFocus(event: MouseEvent): void {
    if (!this.isInField(event)) {
      event.preventDefault();
    }
  }

  private isInField(event: Event): boolean {
    return event
      .composedPath()
      .some(
        (target) =>
          target instanceof HTMLElement &&
          (target.localName === 'paint-combo-box' ||
            target.classList.contains('style')),
      );
  }

  /**
   * Returns whether a press leaves the size field alone: one on the field
   * itself, or on the window anywhere but on its font name field, see
   * pressElsewhere().
   */
  private keepsSizeField(event: PointerEvent): boolean {
    const path = event.composedPath();
    const { fontList, window } = this;
    return (
      !!window &&
      !!fontList &&
      path.includes(window) &&
      !path.includes(fontList)
    );
  }

  /**
   * Takes the size typed into the size field while it has the focus, see
   * commitSize(), and returns whether it was a size, or undefined if
   * nothing was typed there.
   */
  private commitTypedSize(): boolean | undefined {
    const text = this.takeTypedText();
    return text === undefined ? undefined : this.commitSize(text);
  }

  /**
   * Returns the text typed into the size field while it has the focus, see
   * ComboBox.takeText().
   */
  private takeTypedText(): string | undefined {
    const field = this.sizeField;
    return field?.matches(':focus-within') ? field.takeText() : undefined;
  }

  /**
   * Lets a press that brought the message about the size act once the
   * message is closed. Measured in Windows 95 Paint with the size field
   * emptied (3 of 3 each): after the message, a colour of the colour box
   * clicked is chosen, and the right button in the box opens the box's
   * menu; the keys reach nothing afterwards.
   */
  private pressAfterMessage(event: PointerEvent): void {
    const path = event.composedPath();
    const [target] = path;
    const isIn = (name: string): boolean =>
      path.some((node) => node instanceof Element && node.localName === name);
    const picker = findColorPicker(event);
    if (event.button === 0 && picker) {
      void this.sizeMessage?.then(() => picker.click());
    } else if (event.button === 2 && isIn('paint-text-area')) {
      const press = new PointerEvent(event.type, event);
      void this.sizeMessage?.then(() => target.dispatchEvent(press));
    }
  }

  /**
   * Takes the keys from the window and the box once a press outside of the
   * size field took the size typed there, until the box is clicked, see
   * TextArea.releaseKeys().
   *
   * Measured in Windows 95 Paint with "14" typed into the size field (3 of
   * 3 each): after a click on a colour of the colour box and after the
   * window's close button, 14 is taken, Paint's window is active and the
   * Fonts window inactive or closed, and a letter reaches neither the box
   * nor the window; a click into the box then puts the letter into the
   * text. The right button in the box does the same with its menu, see
   * TextArea. After the click on a colour (3 of 3 each): Del, Backspace and
   * Enter change nothing, Ctrl+A hides the colour box, Ctrl+L selects the
   * whole text, Esc removes the box and its text and 14 stays for the next
   * box, and F1 opens Help Topics.
   *
   * Known differences: there Ctrl+Z takes the size back (8 again, the text
   * kept, 3 of 3); here it takes back the last change of the text, as a
   * change of the font is no step of the box's Undo. After Help Topics
   * opened by F1 is closed, the box and its text are gone there and
   * nothing is drawn (3 of 3; whether at F1 or at the close is not seen,
   * the help covers the box), also with the caret in the box (2 of 2);
   * here the box stays open. Not measured: the other presses that take a
   * typed size, which leave the keys where they go.
   */
  private releaseKeysAfterSize(): void {
    getTextEditing(this.drawingContext)?.releaseKeys();
  }

  /**
   * Takes the keys from the window and the box after a press on a colour
   * took the size typed into the size field, see releaseKeysAfterSize(),
   * but for a press that closes the field's list of sizes: the field keeps
   * the keys then, with its text selected.
   *
   * Measured in Windows 95 Paint with "14" typed and the list of sizes
   * dropped down by its arrow (3 of 3 each): a click on a colour of the
   * colour box closes the list and takes 14, the Fonts window stays active
   * with "14" selected in the size field, and the colour is not chosen, as
   * it is without the list after the size was taken. The click of the
   * press is kept from the colour box, see keepNextFromApp(). While the
   * list is dropped down, the press is default-prevented to keep the
   * focus, so that the page around the application gets the pointerdown
   * already default-prevented and no mousedown or mouseup; the pointerup
   * and the click still reach it. Not measured: the other presses while
   * the list is dropped down.
   */
  private keysAfterColour(event: PointerEvent, field: ComboBox): void {
    if (field.open) {
      keepNextFromApp('click');
      // The press keeps the focus and the selection where they are. In
      // Chrome the field holds both without the call that follows; it
      // selects the text again in case a browser moved the selection,
      // which none was seen to do.
      event.preventDefault();
      field.focus();
    } else {
      this.releaseKeysAfterSize();
    }
  }

  /**
   * Keeps a press of the right button on a colour from the size field and
   * the colour box while the list of sizes is dropped down: the list
   * stays, the size typed is not taken, no colour is chosen, see
   * keepNextFromApp(), and the keys stay in the size field. As the press is
   * default-prevented, the page around the application gets the
   * pointerdown already default-prevented and no mousedown or mouseup;
   * the pointerup, the auxclick and the request for the menu still reach
   * it. Only while the list of sizes is dropped down.
   *
   * Measured in Windows 95 Paint with "14" typed and the list dropped down
   * (3 of 3): a right click on a colour leaves the list dropped, takes no
   * size and chooses no colour, the Fonts window stays active, and a letter
   * typed then goes into the size field; a right click on another colour
   * changes nothing either. Measured and not done here: the list showed 8
   * to 12 after the letter, and its highlight had moved from 14 to 20
   * before the click, which is not explained. Not measured: the right
   * button elsewhere while the list is dropped down.
   */
  private ignoreRightPress(event: PointerEvent, field: ComboBox): void {
    event.preventDefault();
    field.keepListFor(event);
    blockNextContextMenu();
    keepNextFromApp('contextmenu');
  }

  private updateFont(font: string): void {
    this.drawingContext.text.font = font;
    updateContext(this);
  }

  private updateSize(size: number, shown?: string): void {
    this.drawingContext.text.size = size;
    this.drawingContext.text.sizeShown =
      shown === String(size) ? undefined : shown;
    updateContext(this);
  }

  /**
   * Takes the size typed into the size field when it loses the focus, see
   * readFontSize(), and returns whether it was a size. The field keeps
   * showing the text typed.
   *
   * Measured in Windows 95 Paint: Enter does not apply it, Tab or a click
   * into the box does, and so does a click on the picture outside of the
   * box, before it ends the text: 24 typed and not yet taken, the text was
   * drawn at 24. A text that is no size brings up the message "The font
   * size must be a numeric value." instead, and the click does not end the
   * text. After the message the field shows the size before, the whole
   * text of the box is selected (navy) with a caret at its start, and the
   * keys reach neither the box, nor the window, nor Paint's shortcuts until
   * the box is clicked, which puts the caret there.
   *
   * Measured in Windows 95 Paint with the field emptied (2 of 2 each): a
   * click on the Pencil brings the message, and after it the box stays
   * open with its text and the Text tool stays chosen; a second click on
   * the Pencil ends the box. Here the message box takes the click, so the
   * tool is not chosen either. Tab brings the message at once, and a click
   * into the box after it brings none. After Enter, a click on the picture
   * beside the box brings it, the box stays open, and the next click ends
   * the box without opening a new one. Which other presses bring the
   * message, see pressElsewhere(). Known difference: after Tab and at a
   * press on the font name field the message stands at the upper left of
   * the screen there, here in the middle. Measured and not done here:
   * after the message the press goes on there without a button, so the
   * outline of a new box or a selection of the text follows the pointer,
   * and the Pencil's button looks pressed while the pointer rests on it.
   */
  private commitSize(text: string): boolean {
    // A text that has ended takes nothing from the field any more, and the
    // field loses the focus to the message about it as well.
    if (!this.drawingContext.text.active) {
      return true;
    }
    if (isDialogOpen(this)) {
      return false;
    }

    const entry = readFontSize(text);
    if ('size' in entry) {
      this.typedSize = { text, size: entry.size };
      this.updateSize(entry.size, entry.shown);
      return true;
    }

    this.sizeMessage = this.showSizeMessage().then(() => {
      this.sizeField?.reset();
      // The window does not keep the keys either, see selectAllWithoutKeys().
      getTextEditing(this.drawingContext)?.selectAllWithoutKeys();
    });
    return false;
  }

  /**
   * Shows the message about a size that the size field refused.
   */
  private async showSizeMessage(): Promise<void> {
    await showMessageBox(
      this,
      'The font size must be a numeric value.',
      'warning',
      'Paint',
    );
  }

  /**
   * Returns what the size field shows: the text typed for the size in this
   * box, or the size as the field reads it, see readFontSize().
   */
  private getSizeText(): string {
    const { size, sizeShown } = this.drawingContext.text;
    const typed = this.typedSize;
    return typed?.size === size ? typed.text : (sizeShown ?? String(size));
  }

  /**
   * Holds the button of a style down.
   *
   * Measured in Windows 95 Paint: the button looks pressed while it is held
   * with the pointer on it, and the text changes at the release on the
   * button; released elsewhere, nothing changes. From the press on, the
   * window is active and its font field has the focus.
   */
  private press(event: PointerEvent, key: Style): void {
    event.preventDefault();
    if (event.button !== 0) {
      return;
    }

    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.held = key;
    this.heldOver = true;
    // Measured in Windows 95 Paint with the size field emptied (3 of 3): B
    // leaves the keys in the size field, and the field stays empty.
    if (!this.sizeField?.matches(':focus-within')) {
      this.fontList?.focus();
    }
  }

  private moveHeld(event: PointerEvent): void {
    if (this.held) {
      const { left, right, top, bottom } = (
        event.currentTarget as HTMLElement
      ).getBoundingClientRect();
      const { clientX: x, clientY: y } = event;
      this.heldOver = x >= left && x < right && y >= top && y < bottom;
    }
  }

  private release(key: Style): void {
    if (this.held !== key) {
      return;
    }

    if (this.heldOver) {
      this.drawingContext.text[key] = !this.drawingContext.text[key];
      updateContext(this);
    }
    this.held = undefined;
  }

  render(): TemplateResult {
    if (!this.drawingContext.view.textToolbar) {
      return html``;
    }

    const { font } = this.drawingContext.text;
    return html`
      <paint-window
        caption="Fonts"
        tool
        close
        ?inactive="${!this.active}"
        @pointerdown="${(event: PointerEvent) => this.activate(event)}"
        @mousedown="${(event: MouseEvent) => this.keepFocus(event)}"
      >
        <div class="content" @keydown="${this.onKeyDown}">
          <paint-combo-box
            class="font-list"
            symbol
            .rowHeight="${14}"
            .entries="${this.fonts}"
            .value="${font}"
            @pointerdown="${() => this.onFontListPress()}"
            @entry-highlight="${(event: CustomEvent<string>) =>
              this.updateFont(event.detail)}"
            @entry-choose="${(event: CustomEvent<string>) =>
              this.updateFont(event.detail)}"
          ></paint-combo-box>
          <paint-combo-box
            class="font-sizes"
            editable
            .entries="${this.fontSizes}"
            .value="${this.getSizeText()}"
            @entry-choose="${(event: CustomEvent<string>) =>
              this.updateSize(Number(event.detail))}"
            @field-commit="${(event: CustomEvent<string>) =>
              this.commitSize(event.detail)}"
          ></paint-combo-box>
          ${this.renderStyle('bold', 8, BOLD)}
          ${this.renderStyle('italic', 9, ITALIC)}
          ${this.renderStyle('underline', 7, UNDERLINE)}
        </div>
      </paint-window>
    `;
  }

  private renderStyle(key: Style, width: number, path: string): TemplateResult {
    const pressed = this.held === key && this.heldOver;
    const on = this.drawingContext.text[key] && !pressed;
    return html`<div
      class="style ${key} ${on ? 'on' : ''} ${pressed ? 'pressed' : ''}"
      @pointerdown="${(event: PointerEvent) => this.press(event, key)}"
      @pointermove="${this.moveHeld}"
      @pointerup="${() => this.release(key)}"
      @pointercancel="${() => (this.held = undefined)}"
    >
      <svg viewBox="0 0 ${width} 9" width="${width}" height="9">
        <path d="${path}" />
      </svg>
    </div>`;
  }

  async onFontListPress(): Promise<void> {
    if (requestLocalFonts()) {
      await this.loadFonts();
    }
  }

  /**
   * Lists the fonts in alphabetical order, as the font field does. Fonts
   * that cannot be read leave the list as it is.
   */
  private async loadFonts(): Promise<void> {
    const fonts = await getFonts().catch(() => []);
    if (fonts.length > 0) {
      this.fonts = [...fonts].sort((a, b) => a.localeCompare(b));
    }
  }
}
