import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  nothing,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type {
  HelpBlock,
  HelpTerm,
  HelpText,
  HelpTopic,
} from '../../data/help-topics';
import {
  breakHelpTextAt,
  getHelpWindowSize,
  HELP_SHADOW,
} from '../../helpers/dialog-help';
import { getMnemonicKey } from '../../helpers/dialog-keys';
import { getNextStop } from '../../helpers/get-next-stop';
import { getCopiedPopupText } from '../../helpers/help-content';
import { scrollByWheel } from '../../helpers/help-wheel';
import {
  listenToPagePointer,
  listenToPresses,
} from '../../helpers/app-presses';
import { takesHelpFocus } from '../../helpers/help-focus';
import {
  blockBrowserClick,
  blockClickOfLift,
  CLICK_FOLLOWS_WITHIN,
} from '../../helpers/block-next-click';
import { isFingerOn, pressesAtFingerRelease } from '../../helpers/finger-press';
import {
  endTitleDragByKey,
  getPopupBox,
  getHeldKeyStep,
  getPopupLineWidth,
  getTopicKey,
  getTopicScroll,
  getFollowStep,
  PRESS_FOLLOWS,
  takeHeldKey,
  type TopicRequest,
  watchLostHold,
} from '../../helpers/help-topic';
import { IDENTITY_FRAME } from '../../helpers/app-room';
import {
  type FrameHold,
  getTopicBarRows,
  getTopicTextTop,
  hitTopicWindowFrame,
  resizeTopicWindow,
  stepTopicFrame,
  TOPIC_BAR_ROW,
  TOPIC_TEXT_RIGHT,
  TOPIC_WRAP_EXTRA,
  TOPIC_WINDOW,
} from '../../helpers/help-windows';
import { limitFrameDrag } from '../../helpers/sizing-frame';
import { getSelectionPointer } from '../../helpers/pointers';
import { inlineStyle } from '../../helpers/inline-style';
import { getOwnApp } from '../../helpers/own-app';
import { getWindowFrame, toWindowFrameBox } from '../../helpers/window-frame';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import type { MenuEntry, MenuSeparator } from '../../models/menu';
import type { Point } from '../../models/point';
import type { Box } from '../../models/selection';
import { HELP_ICON } from '../help-icons';
import type { Window } from '../window/window';
import '../context-menu';
import '../scroll-bar';

/**
 * How far apart the lines of the text lie, in pixels.
 *
 * Measured in Windows 95 Paint: 15 with Options > Font > Normal, the
 * font the help starts with (Small 12, Large 18, see getOptionsEntries();
 * paragraphs 16, 18 and 21 apart, the title and the first line 20, 22 and
 * 25).
 */
const LINE_HEIGHT = 15;

/**
 * The space below the text's last line, or below Related Topics, in
 * pixels; see the style of the text's body.
 */
const TEXT_BELOW = 15;

/**
 * A pop-up that shows: its term's explanation and where it lies.
 */
interface Popup {
  term: HelpTerm;
  lines: string[][];
  box: Box;
}

/**
 * The topic window of the help: the text of a topic, with the push buttons
 * Help Topics, Back and Options above it. What it asks its owner for comes
 * as a "help-topic" event, see TopicRequest.
 *
 * Measured in Windows 95 Paint: titled "Paint Help" with the help's small
 * icon, a minimize, a maximize and a close button and a frame that can be
 * sized; the three push buttons of 65 by 21 pixels touch each other in a
 * bar from (6, 25) of the frame, its bottom line black across the window;
 * the text below on light yellow (255, 255, 226) from 46 rows below the
 * frame's top to 6 rows above its bottom, see TOPIC_WINDOW. The title of
 * the topic is bold, in the size of the text, its capitals 10 pixels below
 * the text's top, 16 pixels from its left; the headings of the blocks
 * (Tip, Notes, ...) are bold too. Numbered steps have their number 17
 * pixels in and their text 29 pixels in, wrapped lines too; a single step
 * has a black triangle of 4 by 8 pixels instead of its number; bullets are
 * black squares of 3 by 3 pixels 16 pixels in, their text 29 pixels in.
 * Pop-up terms are green (0, 128, 0) with an underline 2 pixels below
 * the baseline, 2 pixels on and 2 off. Below the text a black line, and a
 * raised square button of 12 by 12 pixels with "Related Topics" beside it,
 * for a topic that has related topics. The title scrolls with the text.
 *
 * The frame sizes the window, see pressFrame(); a narrower window shows
 * the push buttons in two or three rows, see getTopicBarRows().
 *
 * Not built: Options > Annotate... (a note of one's own for each topic),
 * Font and Keep Help on Top (see getOptionsEntries()) and Use System
 * Colors (the colours of Windows instead of the topic's), which are grey
 * here; the inline pictures of the tools in the text; sizing and moving
 * the window by the keys of its title bar's menu. The help of Windows 95
 * is a program of its own; this window belongs to the application
 * instead, see HelpElement.
 */
/**
 * The events of a press that a blocked topic window does not take, see
 * HelpTopicWindow.dropBlockedPress().
 */
const BLOCKED_EVENTS = [
  'pointerdown',
  'mousedown',
  'touchstart',
  'click',
  'dblclick',
  'contextmenu',
] as const;

@customElement('paint-dialog-help-topic')
export class HelpTopicWindow extends LitElement {
  @property({ attribute: false }) topic?: HelpTopic;
  @property({ type: Boolean }) canGoBack = false;
  @property({ type: Boolean }) active = false;
  @property({ type: Boolean }) maximized = false;
  /**
   * Whether the window takes no presses, while Help Topics is open, see
   * dropBlockedPress().
   */
  @property({ type: Boolean }) blocked = false;
  /**
   * Whether the text wraps as if no scroll bar showed while one shows,
   * see TOPIC_WRAP_EXTRA.
   */
  @property({ type: Boolean }) wideWrap = false;
  /**
   * The topics that are printed, while they are: they show alone on paper.
   */
  @property({ attribute: false }) printed: readonly HelpTopic[] = [];
  /**
   * Where the window lies and how large it is, in pixels of the frame
   * that the windows of the application are placed in.
   */
  @property({ attribute: false }) box: Box = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  };
  /**
   * The room that the window and its pop-ups are kept in, in those pixels.
   */
  @property({ attribute: false }) room: Box = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  };

  @state() private textTop = 0;
  @state() private textHeight = 0;
  /**
   * Whether the scroll bar stays although the text fits, see willUpdate().
   */
  @state() private keptScrollBar = false;
  @state() private popup?: Popup;
  @state() private menuPosition?: Point;
  /**
   * The pointer that the sizing frame shows where the pointer lies on it.
   */
  @state() private frameCursor = '';
  /**
   * The sizing frame while a pointer holds it, see FrameHold, that pointer
   * and where it lies now.
   */
  private sizing?: FrameHold & { pointerId: number; pointer: Point };
  /**
   * Where the menu of a pop-up opens, while it shows.
   */
  @state() private popupMenuPosition?: Point;
  /**
   * Whether the next Tab goes to the first hotspot: after a pop-up has
   * gone, see focusHotspot().
   */
  private tabFromStart = false;

  @query('.text') private readonly text?: HTMLElement;
  @query('.body') private readonly body?: HTMLElement;
  @query('.options') private readonly optionsButton?: HTMLElement;

  // The text is measured anew when it changes, and its scroll position is
  // kept in the range, see updated(). After the frame: the window's new
  // height can show or hide the scroll bar, which wraps the text anew.
  private readonly resizeObserver = new ResizeObserver(() =>
    requestAnimationFrame(() => {
      this.measureText();
      this.scrollText(this.textTop);
    }),
  );
  private static canvas?: CanvasRenderingContext2D | null;

  static get styles(): CSSResultGroup {
    return css`
      [slot='icon'] {
        display: flex;
      }

      /*
       * The blocked window shows the arrow all over it, also over its
       * frame, its terms and its text, see dropBlockedPress().
       */
      :host([blocked]) paint-window,
      :host([blocked]) paint-window * {
        cursor: default !important;
      }

      /* The frame held and moved shows the arrow, see followFrame(). */
      :host([plain-pointer]) paint-window,
      :host([plain-pointer]) paint-window * {
        cursor: default !important;
      }

      /* An arrow joined a corner: its double arrow, see stepFrame(). */
      :host([frame-pointer]) paint-window * {
        cursor: inherit !important;
      }

      /* The frame held, outside the window, see renderHoldRoom(). */
      .hold-room {
        position: absolute;
        top: 0;
        left: 0;
        display: none;
        z-index: calc(var(--z-index-menu) - 2);
      }

      :host([holding-frame]) .hold-room {
        display: block;
      }

      :host([plain-pointer]) .hold-room,
      :host([text-pointer]) .hold-room {
        cursor: default !important;
      }

      /* After an arrow, over the text area: its I-beam, see stepFrame(). */
      :host([text-pointer]) paint-window,
      :host([text-pointer]) paint-window * {
        cursor: text !important;
      }

      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        /* Below the menus, which open over it, as the thumbnail. */
        z-index: calc(var(--z-index-menu) - 1);
        /*
         * A finger sizes the window by its frame, see pressFrame(), as that
         * of the thumbnail: the browser does not take its moves to scroll
         * or zoom the page.
         */
        touch-action: none;
      }

      /*
       * Measured in Windows 95 Paint: inside the frame a sunken edge, grey
       * and black above and left, the light edge colour and white below
       * and right.
       */
      .client {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
        padding: 2px;
      }

      /*
       * The bar's black bottom line is the last row of its push buttons.
       */
      .bar {
        display: flex;
        flex-wrap: wrap;
        align-content: flex-start;
        flex: none;
        border-bottom: 1px solid var(--button-darker);
        background-color: var(--button-face);
      }

      /* A wider text is cut at the edges, whatever the font. */
      .bar button {
        box-sizing: border-box;
        width: 65px;
        height: 21px;
        white-space: nowrap;
        overflow: hidden;
        margin: 0;
        padding: 0;
        border: 0;
        font: inherit;
        color: var(--button-text);
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
        /* A finger on it is followed, see pressBarByFinger(). */
        touch-action: none;
      }

      /*
       * A finger draws a button the same way, see pressBarByFinger():
       * pushed while it lies on it, at rest while it is off it. A press
       * that holds a pop-up pushes none, see holdPopup().
       */
      :host(:not([holding-popup])) .bar button:active:hover:not([data-touch]),
      .bar button[data-touch='in'] {
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-light),
          inset 2px 2px var(--button-dark);
        padding: 2px 0 0 2px;
      }

      .bar button:focus {
        outline: none;
      }

      .bar button:disabled {
        color: var(--disabled-text);
        text-shadow: 1px 1px var(--disabled-text-backdrop);
      }

      span.mnemonic {
        text-decoration: underline;
      }

      .area {
        position: relative;
        flex: 1;
        min-height: 0;
        display: flex;
        background-color: rgb(255 255 226);
        color: black;
      }

      .text {
        line-height: ${LINE_HEIGHT}px;
        flex: 1;
        min-width: 0;
        overflow: hidden;
        cursor: text;
      }

      .text:focus {
        outline: none;
      }

      /*
       * Measured in Windows 95 Paint: the text ends 19 rows below the last
       * line's baseline, whatever the last block is (11 topics), 18 below
       * the caption of Related Topics. The space is the body's padding
       * under the last line: the last block keeps no space of its own
       * below it.
       */
      .body {
        padding: 8px ${TOPIC_TEXT_RIGHT}px ${TEXT_BELOW}px 16px;
      }

      .body > :last-child > li:last-child,
      .body > :last-child > li:last-child > ul:last-child > li:last-child {
        margin-bottom: 0;
      }

      .body > table:last-child tr:last-child td {
        padding-bottom: 0;
      }

      .body > * {
        margin: 0;
      }

      .title,
      .heading {
        font-weight: bold;
      }

      .title {
        margin-bottom: 7px;
      }

      .heading {
        margin-top: 8px;
        margin-bottom: 5px;
      }

      p,
      li {
        margin: 0 0 3px;
      }

      ol,
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        position: relative;
        padding-left: 13px;
      }

      li::before {
        position: absolute;
        left: 0;
      }

      ol.steps > li {
        counter-increment: step;
      }

      ol.steps > li::before {
        content: counter(step);
        left: 1px;
      }

      ol.single > li::before {
        content: '';
        bottom: 4px;
        border: 4px solid transparent;
        border-left: 4px solid black;
        border-right-width: 0;
      }

      ul > li::before,
      ul.inner > li::before {
        content: '';
        width: 3px;
        height: 3px;
        background-color: black;
        bottom: 5px;
      }

      /*
       * Measured in Windows 95 Paint, with the text area from x 516: the
       * square of a bullet inside a step from x 544, 1 pixel left of the
       * step's text, and its text from x 555, 10 pixels right of the
       * square's left, its wrapped lines too; the bullets of a block (Tips)
       * have their square at x 532 and their text from x 545, as the list
       * items above.
       */
      ul.inner {
        margin-top: 3px;
      }

      ul.inner > li {
        padding-left: 10px;
      }

      ul.inner > li::before {
        left: -1px;
      }

      /*
       * Measured in Windows 95 Paint: a step's second paragraph starts at
       * the step text's left, its baseline 18 rows below the step's last
       * baseline, as here.
       */
      p.more {
        margin: 3px 0 0;
      }

      table.keys {
        border-collapse: collapse;
      }

      table.keys td {
        padding: 0 12px 3px 0;
        vertical-align: top;
      }

      /*
       * The underline is drawn as dashes of 2 pixels with gaps of 2, from
       * the term's first pixel, on the last row of its box: 2 rows below
       * the baseline in the application's font.
       */
      .term {
        color: rgb(0 128 0);
        cursor: pointer;
        background: linear-gradient(to right, currentColor 2px, transparent 0)
          left bottom / 4px 1px repeat-x;
      }

      .term:focus,
      .related:focus {
        outline: none;
        background-color: rgb(0 0 29);
        color: rgb(255 127 255);
      }

      /*
       * Measured in Windows 95 Paint: the line 15 rows below the last
       * line's baseline, from one column left of the text to 10 columns
       * from the text's right edge; the button's top 5 rows below the line,
       * the caption's baseline on the button's last row.
       */
      .rule {
        margin: 10px 0 0 -1px;
        border-top: 1px solid black;
        padding: 4px 0 0 1px;
        display: flex;
        align-items: flex-start;
        gap: 4px;
      }

      .rule span {
        position: relative;
        top: 1px;
      }

      .related {
        box-sizing: border-box;
        width: 12px;
        height: 12px;
        margin: 0;
        padding: 0;
        border: 0;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      paint-scroll-bar {
        width: 16px;
        flex: none;
      }

      .printed {
        display: none;
      }

      /*
       * Each printed topic of a book begins a page where the page around
       * the application lets the text run over pages, as the application's
       * own page does. Not measured: the measuring machine had no printer.
       */
      @media print {
        paint-window,
        .popup,
        .popup-shadow,
        paint-context-menu {
          display: none;
        }

        .printed {
          display: block;
          line-height: 15px;
          color: black;
          background-color: white;
        }

        .printed .body + .body {
          break-before: page;
        }
      }

      /*
       * Measured in Windows 95 Paint: a pop-up looks as the help windows of
       * the dialogs, but light yellow (255, 255, 226) inside; its lines lie
       * 15 pixels apart, 5 more between paragraphs.
       */
      .popup,
      .popup-shadow {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        z-index: calc(var(--z-index-menu) - 1);
      }

      .popup {
        border: 1px solid black;
        box-shadow: inset 0 0 0 1px rgb(192 192 192);
        background-color: rgb(255 255 226);
        color: black;
        padding: 7px 0 0 18px;
        line-height: 15px;
        white-space: nowrap;
      }

      .popup p {
        margin: 0 0 5px;
        white-space: pre;
      }

      .popup-shadow {
        background-image: conic-gradient(
          transparent 0 25%,
          black 0 50%,
          transparent 0 75%,
          black 0
        );
        background-size: 2px 2px;
      }
    `;
  }

  connectedCallback(): void {
    super.connectedCallback();
    document.fonts?.addEventListener('loadingdone', this.measureLater);
    this.stopListening = listenToPresses(this, (event) => this.onPress(event));
    this.stopWatchingHold = watchLostHold(
      () =>
        this.sizing?.pointerId ??
        this.getWindow()?.getTitlePointer() ??
        this.titleLetGo,
      () => {
        this.letGoOfFrame();
        this.getWindow()?.endTitleDrag(false);
        this.titleLetGo = undefined;
      },
    );
    // In a closed shadow root the page sees the release only on the root's
    // host: the application hears where it lies, see listenToPagePointer().
    this.stopHearingReleases = listenToPagePointer(
      this,
      'pointerup',
      this.releaseLetGoTitle,
      document,
    );
    document.addEventListener('pointercancel', this.releaseLetGoTitle, true);
    // Put back into the page, the window follows its text again.
    if (this.hasUpdated && this.body) {
      this.observeText();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver.disconnect();
    document.fonts?.removeEventListener('loadingdone', this.measureLater);
    this.stopListening?.();
    this.stopWatchingHold?.();
    this.stopHearingReleases?.();
    document.removeEventListener('pointercancel', this.releaseLetGoTitle, true);
    this.titleLetGo = undefined;
    this.stopHoldingPopup?.();
    blockClickOfLift(this.barTouch?.id, blockBrowserClick);
    if (this.barTouch) {
      delete this.barTouch.button.dataset.touch;
      this.barTouch = undefined;
    }
  }

  private stopListening?: () => void;
  private stopWatchingHold?: () => void;

  private readonly measureLater = (): void => this.measureText();

  private observeText(): void {
    if (this.body) {
      this.resizeObserver.observe(this.body);
    }
  }

  /**
   * Keeps the text's scroll position in its range when the view changes
   * its size, as when the window is maximized, once the view has its new
   * size.
   */
  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('box') || changed.has('maximized')) {
      requestAnimationFrame(() => this.scrollText(this.textTop));
    }
  }

  constructor() {
    super();
    // Heard before the parts of the window, which have keys of their own.
    this.addEventListener(
      'keydown',
      (event) => this.endSizingByKey(event) || this.endTitleDragByKey(event),
      { capture: true },
    );
    // The application's own: a press of another button while the frame is
    // held, which the browser takes to put the focus elsewhere, leaves the
    // keys with the window, see pressFrame().
    this.addEventListener('focusout', () => {
      if (this.sizing) {
        void this.takeFocus();
      }
    });
    for (const type of BLOCKED_EVENTS) {
      this.addEventListener(type, (event) => this.dropBlockedPress(event), {
        capture: true,
      });
    }
  }

  /**
   * Takes a press, and what follows it, away from the window while it is
   * blocked: it shows no pop-up, pushes no button, and neither moves, sizes
   * nor comes to the front; the pointer is the arrow all over it.
   *
   * Measured in Windows 95 Paint: while Help Topics is open, a click on a
   * term of the topic window behind it showed no pop-up, a click on its
   * title changed nothing and its caption stayed inactive, and the pointer
   * was the arrow over its frame, its corner and a term; a drag of its
   * title moved nothing, a drag of its right side sized nothing, a click on
   * the Options button or on the empty bar did nothing, and a right press
   * on its text opened no menu, Help Topics' caption staying active (2 of
   * 2 each). The same for its Back and Help Topics push buttons, moved out
   * from under Help Topics: hover, press and release showed no pushed look
   * and did nothing, Help Topics' caption staying active (2 of 2 each). Not
   * measured: its caption buttons and its scroll bar, taken as the same;
   * the wheel, which scrolls the text here; the keys go to Help Topics.
   */
  private dropBlockedPress(event: Event): void {
    if (this.blocked) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  protected firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    this.observeText();
    // Before the window draws itself for the first time, at its place.
    const window = this.getWindow();
    if (window) {
      window.position = { x: this.box.x, y: this.box.y };
    }
  }

  /**
   * Returns where the window lies now: it moves itself when its title is
   * dragged.
   */
  getPlace(): Point {
    const { x, y } = this.box;
    return { ...(this.getWindow()?.position ?? { x, y }) };
  }

  /**
   * Puts the window at a place, as when it is restored from being
   * maximized.
   */
  setPlace(place: Point): void {
    const window = this.getWindow();
    if (window) {
      window.position = { ...place };
      window.moveWindow();
    }
  }

  private getWindow(): Window | null | undefined {
    return this.shadowRoot?.querySelector<Window>('paint-window');
  }

  protected willUpdate(changed: PropertyValues): void {
    const previous = changed.get('box') as Box | undefined;
    const { x, y } = this.box;
    const window = this.getWindow();
    if (
      window &&
      changed.has('box') &&
      (previous?.x !== x || previous?.y !== y)
    ) {
      window.position = { x, y };
    }
    if (changed.has('topic')) {
      this.textTop = 0;
      this.popup = undefined;
    }
    this.keepScrollBar(changed);
    // Blocked while its frame is held, the window lets go of it.
    if (this.blocked && this.sizing) {
      this.letGoOfFrame();
    }
    if (changed.get('popup') && !this.popup) {
      this.tabFromStart = true;
      this.popupMenuPosition = undefined;
    }
  }

  /**
   * Keeps the scroll bar once the window's size has made the text too
   * tall for its view, until the window is maximized or restored, or
   * shows another topic, which lay the text out anew. A text that grows
   * by itself, as when it is measured anew, shows the scroll bar only
   * while it does not fit.
   *
   * Measured in Windows 95 Paint: the window made lower by its frame
   * until the scroll bar came, the scroll bar stayed when the window was
   * made taller again, also at the height where the text had fitted
   * without it, and also with all of its lines in view; maximized and
   * restored, the text was laid out as at a fresh display, with no scroll
   * bar (2 of 2 each). Not measured: how the scroll bar looks then, with
   * no thumb here; a topic shown with a scroll bar from the start and
   * made taller, which keeps it here as well; another topic displayed
   * into the window, which shows the scroll bar here while its text does
   * not fit.
   */
  private keepScrollBar(changed: PropertyValues): void {
    if (changed.has('topic') || changed.has('maximized')) {
      this.keptScrollBar = false;
    } else if (changed.has('box')) {
      this.keptScrollBar ||= this.textHeight > this.getTextView();
    }
  }

  /**
   * Returns how high the view of the text is.
   */
  private getTextView(): number {
    const { height, width } = this.box;
    return Math.max(
      0,
      height -
        getTopicTextTop(getTopicBarRows(width)) -
        TOPIC_WINDOW.textBottom,
    );
  }

  /**
   * Gives the window's text the focus, for its keys.
   */
  async takeFocus(): Promise<void> {
    await this.updateComplete;
    // The text shows once the window has drawn its slot.
    await this.getWindow()?.updateComplete;
    this.text?.focus({ preventScroll: true });
  }

  /**
   * Tells the owner how high the text is, which the window's height
   * follows, see getTopicWindowHeight().
   */
  private measureText(): void {
    const height = Math.ceil(this.body?.scrollHeight ?? 0);
    if (height !== this.textHeight) {
      this.textHeight = height;
      this.request({ kind: 'text-height', height });
    }
  }

  private request(detail: TopicRequest): void {
    this.dispatchEvent(new CustomEvent<TopicRequest>('help-topic', { detail }));
  }

  private scrollText(top: number): void {
    const visible = this.text?.clientHeight ?? 0;
    const { max } = getTopicScroll(this.textHeight, visible, TEXT_BELOW);
    this.textTop = Math.max(0, Math.min(top, max));
  }

  /**
   * What the wheel has not scrolled yet, see scrollByWheel().
   */
  private wheelLeft = 0;

  /**
   * Scrolls the text by the wheel over it, three lines a notch, see
   * scrollByWheel(): an addition of the application's own, as Windows 95
   * has no wheel. The focus stays; while a pop-up shows, the wheel does
   * nothing here, so that the pop-up stays at its term.
   */
  private readonly onWheel = (event: WheelEvent): void => {
    if (this.popup) {
      return;
    }
    const visible = this.text?.clientHeight ?? 0;
    const { line, max } = getTopicScroll(this.textHeight, visible, TEXT_BELOW);
    this.wheelLeft = scrollByWheel(
      event,
      {
        top: this.textTop,
        visible,
        count: max + visible,
        left: this.wheelLeft,
        step: line,
      },
      (top) => this.scrollText(top),
    );
  };

  // ---------------------------------------------------------------- keys

  /**
   * Measured in Windows 95 Paint: Tab and Shift+Tab go from hotspot to
   * hotspot (pop-up terms, Related Topics) in reading order and wrap, the
   * focused one inverted; Enter acts on it as a click does; Esc takes a
   * pop-up away, else closes the window; B goes back, T opens Help Topics,
   * O opens the Options menu, all without Alt, and with Alt as well;
   * Backspace and C do nothing; the arrows, PgDn, PgUp, Home and End scroll
   * the text, see getTopicScroll(); any key takes a pop-up away and does
   * nothing else, but Ctrl+C and Ctrl+Ins, which copy the pop-up's own
   * text and leave it showing.
   */
  private onKeyDown(event: KeyboardEvent): void {
    if (this.menuPosition) {
      return;
    }
    if (this.popup) {
      const copies =
        getTopicKey(event.key, getMnemonicKey(event), event.ctrlKey) === 'copy';
      if (copies) {
        event.preventDefault();
        this.request({
          kind: 'copy',
          text: getCopiedPopupText(this.popup.term),
        });
      } else if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) {
        event.preventDefault();
        this.popup = undefined;
      }
      return;
    }
    const target = event.composedPath()[0] as HTMLElement;
    const key = getTopicKey(event.key, getMnemonicKey(event), event.ctrlKey);
    const visible = this.text?.clientHeight ?? 0;
    const { line, page, max } = getTopicScroll(
      this.textHeight,
      visible,
      TEXT_BELOW,
    );
    const actions: Record<NonNullable<typeof key>, () => void> = {
      close: () => this.request({ kind: 'close' }),
      back: () => this.canGoBack && this.request({ kind: 'back' }),
      topics: () => this.request({ kind: 'topics' }),
      options: () => this.openOptions(),
      next: () => this.focusHotspot(1),
      previous: () => this.focusHotspot(-1),
      activate: () => target.click?.(),
      'line-down': () => this.scrollText(this.textTop + line),
      'line-up': () => this.scrollText(this.textTop - line),
      'page-down': () => this.scrollText(this.textTop + page),
      'page-up': () => this.scrollText(this.textTop - page),
      start: () => this.scrollText(0),
      end: () => this.scrollText(max),
      copy: () => this.request({ kind: 'copy' }),
    };
    if (key === 'next' && event.shiftKey) {
      event.preventDefault();
      this.focusHotspot(-1);
      return;
    }
    if (key) {
      event.preventDefault();
      actions[key]();
    }
  }

  /**
   * Moves the focus to the next hotspot, or the one before.
   *
   * Measured in Windows 95 Paint: after Esc or a click has taken a pop-up
   * away, Tab goes to the first hotspot again (3 of 3 after a click);
   * after Esc, Shift+Tab goes to the last stop, the button of Related
   * Topics if there is one; with no pop-up shown before, Shift+Tab goes to
   * the last hotspot first. After a click took the pop-up away, Shift+Tab
   * went to the last stop as after Esc (2 of 2, in a topic whose last stop
   * is a term, so that the last stop and the last hotspot were the same).
   */
  private focusHotspot(step: 1 | -1): void {
    const root = this.shadowRoot;
    const hotspots = [
      ...(root?.querySelectorAll<HTMLElement>('.term, .related') ?? []),
    ];
    const from = this.tabFromStart ? undefined : root?.activeElement;
    this.tabFromStart = false;
    getNextStop(hotspots, from, step)?.focus();
  }

  // ----------------------------------------------------------- pop-ups

  /**
   * Shows the explanation of a pop-up term, see getPopupBox(), its text
   * broken by the window's width, see getPopupLineWidth().
   *
   * Measured in Windows 95 Paint: a click on a term, or Tab to it and
   * Enter, shows it at the same place; a click on another term while it
   * shows only takes it away, and a double click on a term leaves no
   * pop-up. The frame is 30 pixels wider than the longest line's ink
   * (28 to 31 by the last letter's shape; 30 in 7 of 10), its text 19 or
   * 20 pixels right of its left edge; 15 pixels high, 15 more for each
   * line and 5 more between two paragraphs. Here the frame is 30 pixels
   * wider than the longest line as the font measures it, not its ink.
   */
  private showPopup(term: HelpTerm, element: HTMLElement): void {
    const measure = this.getMeasure();
    const width = getPopupLineWidth(this.box.width);
    const lines = term.popup.map((paragraph) =>
      breakHelpTextAt(paragraph, measure, width),
    );
    const widths = lines.flat().map(measure);
    const size = getHelpWindowSize(widths, LINE_HEIGHT);
    size.height += 5 * Math.max(0, lines.length - 1);
    const app = getOwnApp(this);
    const frame = (app && getWindowFrame(app)) ?? IDENTITY_FRAME;
    const rect = element.getBoundingClientRect();
    this.popup = {
      term,
      lines,
      box: getPopupBox(
        toWindowFrameBox(
          {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
          },
          frame,
        ),
        size,
        this.room,
      ),
    };
  }

  private getMeasure(): (text: string) => number {
    HelpTopicWindow.canvas ??= document
      .createElement('canvas')
      .getContext('2d');
    const context = HelpTopicWindow.canvas;
    const { fontStyle, fontWeight, fontSize, fontFamily } =
      getComputedStyle(this);
    if (!context) {
      return (text) => text.length * Number.parseFloat(fontSize) * 0.5;
    }
    context.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
    return (text) => context.measureText(text).width;
  }

  /**
   * Takes a pop-up away with a press on Paint at once, and with a press
   * inside the topic window at its release, see holdPopup().
   *
   * Measured in Windows 95 Paint: a press on Paint takes the pop-up away
   * at once and does what it does otherwise (the pencil draws a dot; the
   * right button opens no menu).
   */
  private onPress(event: PointerEvent): void {
    this.titleLetGo = undefined;
    if (!this.popup || this.isPopupMenuPress(event)) {
      return;
    }
    if (event.composedPath().includes(this)) {
      this.holdPopup(event);
      return;
    }
    this.popup = undefined;
  }

  /**
   * Keeps a pop-up while a press inside the topic window is held; at the
   * release the left button takes it away, the right button opens the
   * pop-up's menu at the pointer, see getPopupMenuEntries(). The press does
   * nothing else, nor does its click.
   *
   * Measured in Windows 95 Paint, with a pop-up of the topic window: a
   * press of the left button on the topic text, a push button of the bar,
   * the sizing frame, the window's title, the pop-up itself, another term
   * or the term of the pop-up kept the pop-up while the button was held
   * and took it away at the release (2 of 2 each); it pushed no button,
   * opened no menu and no pop-up, and sized and moved nothing. With the
   * title held, Esc took the pop-up away and nothing moved (2 of 2), Enter
   * too (1 reading). Any other key takes it away here as well, see
   * onKeyDown(). The right button on the topic text, a push button of the
   * bar, the pop-up, the frame or the title kept the pop-up, also after
   * the release, and opened the pop-up's menu at the pointer, never the
   * menu of the title bar; Esc closed the menu, a second Esc the pop-up;
   * the push button was not drawn pushed (2 of 2 each). Near the screen's
   * right edge the menu opened to the left of the pointer, as the menus
   * here do, see keepMenuOnScreen(). A left press on Related Topics or on
   * another term kept the pop-up while it was held and only took it away
   * at the release, with no list of topics and no other pop-up (2 of 2
   * each). After the pop-up had gone, by a click on the text or by Esc,
   * the right button on the text opened the Options menu, see
   * onContextMenu(), 0.2 and 3 seconds after a click (2 of 2 each) and
   * after Esc (one reading); an earlier single reading had opened the
   * pop-up's menu there, which the later ones did not bear out.
   */
  private holdPopup(event: PointerEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.stopHoldingPopup?.();
    const { pointerId } = event;
    const opensMenu = event.button === 2;
    let released = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The click of the release, and the menu that the browser opens for
    // the right button at the press or the release, see getFollowStep().
    const follow = (next: Event): void => {
      const step = getFollowStep(next as MouseEvent, released);
      if (step === 'drop') {
        next.preventDefault();
        next.stopImmediatePropagation();
      } else if (step === 'end') {
        stop();
      }
    };
    const stop = (): void => {
      clearTimeout(timer);
      document.removeEventListener('pointerup', release, true);
      document.removeEventListener('pointercancel', release, true);
      for (const type of PRESS_FOLLOWS) {
        document.removeEventListener(type, follow, true);
      }
      this.removeAttribute('holding-popup');
      this.stopHoldingPopup = undefined;
    };
    const release = (up: PointerEvent): void => {
      if (up.pointerId !== pointerId) {
        return;
      }
      document.removeEventListener('pointerup', release, true);
      document.removeEventListener('pointercancel', release, true);
      this.removeAttribute('holding-popup');
      if (opensMenu && up.type === 'pointerup' && this.popup) {
        this.popupMenuPosition = { x: up.clientX, y: up.clientY };
      } else {
        this.popup = undefined;
      }
      released = true;
      timer = setTimeout(stop, CLICK_FOLLOWS_WITHIN);
    };
    document.addEventListener('pointerup', release, true);
    document.addEventListener('pointercancel', release, true);
    for (const type of PRESS_FOLLOWS) {
      document.addEventListener(type, follow, true);
    }
    this.setAttribute('holding-popup', '');
    this.stopHoldingPopup = stop;
  }

  private stopHoldingPopup?: () => void;

  /**
   * The finger that holds a button of the bar, see pressBarByFinger().
   */
  private barTouch?: { id: number; button: HTMLButtonElement };

  /**
   * Follows a finger on a button of the bar as the push buttons of the
   * dialogs do, see Button.pressByFinger(): the button shows pushed while
   * the finger lies on it and at rest while it is off it, and the finger
   * lifted on it presses it, see releaseBarFinger(). The application's
   * own rule: without it the browser showed no pushed look under a
   * finger. The keys stay with the window, as for the mouse, see
   * onWindowMouseDown(), whose mouse events the browser no longer sends.
   */
  private pressBarByFinger(event: PointerEvent): void {
    const button = (event.target as Element).closest('button');
    if (
      event.pointerType !== 'touch' ||
      event.button !== 0 ||
      this.barTouch ||
      !button ||
      button.disabled
    ) {
      return;
    }
    event.preventDefault();
    this.barTouch = { id: event.pointerId, button };
    // A pointer that a page makes up by script cannot be captured.
    if (event.isTrusted) {
      button.setPointerCapture(event.pointerId);
    }
    if (!this.shadowRoot?.activeElement) {
      void this.takeFocus();
    }
    this.followBarFinger(event);
  }

  private followBarFinger(event: PointerEvent): void {
    const button = this.barTouch?.button;
    if (button && event.pointerId === this.barTouch?.id) {
      const isOn = isFingerOn(event, button.getBoundingClientRect());
      button.dataset.touch = isOn ? 'in' : 'out';
    }
  }

  /**
   * Presses the button of the bar that a finger is lifted on, see
   * pressBarByFinger(), and keeps the browser's own click of the lift
   * from the page, as Button.releaseFinger() does.
   */
  private releaseBarFinger(event: PointerEvent): void {
    const touch = this.barTouch;
    if (touch?.id !== event.pointerId || !touch) {
      return;
    }
    this.followBarFinger(event);
    const isOn = touch.button.dataset.touch === 'in';
    this.barTouch = undefined;
    delete touch.button.dataset.touch;
    if (event.type === 'pointercancel') {
      return;
    }
    if (pressesAtFingerRelease(event.type, isOn, false)) {
      touch.button.click();
    }
    blockBrowserClick();
  }

  /**
   * Keeps the keys with the window when a press on it lands on no part
   * that takes the focus, see takesHelpFocus(): the text gets it, unless
   * one of its hotspots has it.
   */
  private onWindowMouseDown(event: MouseEvent): void {
    const window = event.currentTarget as Window;
    if (!takesHelpFocus(event.composedPath() as HTMLElement[], window)) {
      event.preventDefault();
      if (!this.shadowRoot?.activeElement) {
        void this.takeFocus();
      }
    }
  }

  /**
   * The pointer still held after a key ended the move by the title, see
   * endTitleDragByKey().
   */
  private titleLetGo?: number;

  /**
   * Stops hearing the releases of a pointer on the page, see
   * releaseLetGoTitle().
   */
  private stopHearingReleases?: () => void;

  /**
   * Ends the move of the window by its title with a key while the title is
   * held, see endTitleDragByKey() in the helpers. After Esc or Enter, the
   * push button of the bar that the button held is released over acts, see
   * releaseLetGoTitle(). Returns whether the title was held.
   */
  private endTitleDragByKey(event: KeyboardEvent): boolean {
    const window = this.getWindow();
    const pointer = window?.getTitlePointer();
    const held = endTitleDragByKey(event, window);
    if (held && window?.getTitlePointer() === undefined) {
      this.titleLetGo = pointer;
    }
    return held;
  }

  /**
   * Acts as a click of the push button of the bar that the pointer is
   * released over, after a key ended the move by the title, see
   * endTitleDragByKey(). The button is never drawn pushed: it was not the
   * one pressed.
   *
   * Measured in Windows 95 Paint: after Enter ended the move by the title,
   * the release over Options opened its menu at once, over Help Topics
   * opened Help Topics, and over an enabled Back showed the topic before
   * (3 of 3 each); after Esc, the release over Options opened its menu (3
   * of 3). No push button was drawn pushed while the button was held over
   * it, also not Help Topics and Back (3 of 3 each). Moved off the button
   * before the release, or released over the title bar's Maximize button,
   * nothing happened (3 of 3 each). Not measured: Help Topics and Back
   * after Esc, taken as after Enter; the other buttons of the title bar,
   * which do nothing here either; a finger, whose release lands on the
   * title it pressed in the browser, so that nothing acts. The
   * application's own: a press in between, a release that the browser
   * cancels, or a hold whose release went unheard, see watchLostHold(),
   * ends the watch for the release.
   */
  private readonly releaseLetGoTitle = (event: PointerEvent): void => {
    if (event.pointerId !== this.titleLetGo) {
      return;
    }
    this.titleLetGo = undefined;
    const path = event.composedPath();
    const buttons =
      this.shadowRoot?.querySelectorAll<HTMLButtonElement>('.bar button');
    const button = [...(buttons ?? [])].find((one) => path.includes(one));
    // A grey button takes no click, nor does a blocked window, see
    // dropBlockedPress().
    if (event.type === 'pointerup') {
      button?.click();
    }
  };

  // -------------------------------------------------------- sizing frame

  /**
   * Takes hold of the sizing frame where the left button presses it, see
   * hitTopicWindowFrame(), with the mouse, a pen or a finger, as the
   * thumbnail window's frame. A press on the frame while a pop-up shows
   * sizes nothing, see holdPopup().
   *
   * Measured in Windows 95 Paint: the maximized window shows the arrow at
   * every edge and corner, nothing sizes it, and its title dragged moves
   * nothing (2 of 2). With the right side held, a press and a release of
   * the right button changed nothing and opened no menu, the sizing went on
   * with every move, and the left release ended it (2 of 2), as here
   * another button neither ends nor cancels the sizing. With the bottom
   * edge held, Tab, O, Alt+O and F1 did nothing and the sizing went on (2
   * of 2 each), as here, see endSizingByKey(). Not measured: a finger taken
   * away by the browser (touchcancel), which leaves the size it had reached
   * here.
   *
   * A press that the browser gives to the scroll bar, as it may do with a
   * finger next to it, is the scroll bar's alone: the frame takes no hold
   * then, so that one press has one owner. The mouse presses the frame
   * where the scroll bar is not; a finger near the scroll bar cannot size
   * the window by its right side.
   */
  private pressFrame(event: PointerEvent): void {
    const window = this.getWindow();
    if (this.maximized && this.isOnOwnTitle(event)) {
      // Nor does its title move it.
      event.stopPropagation();
      return;
    }
    if (
      event.button !== 0 ||
      this.maximized ||
      this.sizing ||
      !window ||
      this.isOnScrollBar(event)
    ) {
      return;
    }
    const handle = hitTopicWindowFrame(
      this.getPointInWindow(event, window),
      this.box,
    );
    if (!handle) {
      return;
    }
    event.preventDefault();
    // The keys come to the window, as at a press on its title: without the
    // mouse's events, which the prevented press no longer brings.
    if (!this.shadowRoot?.activeElement) {
      this.text?.focus({ preventScroll: true });
    }
    // A pointer that a page makes up by script cannot be captured.
    if (event.isTrusted) {
      window.setPointerCapture(event.pointerId);
    }
    const { width, height } = this.box;
    this.sizing = {
      pointerId: event.pointerId,
      pointer: { x: event.clientX, y: event.clientY },
      handle,
      start: { x: event.clientX, y: event.clientY },
      box: { ...this.getPlace(), width, height },
      by: { x: 0, y: 0 },
    };
    this.toggleAttribute('holding-frame', true);
  }

  private isOnScrollBar(event: PointerEvent): boolean {
    return event
      .composedPath()
      .some(
        (target) =>
          target instanceof Element && target.localName === 'paint-scroll-bar',
      );
  }

  /**
   * Returns whether a press lies on the window's own title, its buttons
   * left out.
   */
  private isOnOwnTitle(event: PointerEvent): boolean {
    const title = this.getWindow()?.shadowRoot?.querySelector('.title-bar');
    const path = event.composedPath();
    return (
      !!title &&
      path.includes(title) &&
      !path.some(
        (target) =>
          target instanceof Element &&
          target.localName === 'paint-window-title-bar-button',
      )
    );
  }

  private getPointInWindow(
    { clientX, clientY }: PointerEvent,
    window: Window,
  ): Point {
    const { left, top } = window.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  }

  /**
   * Sizes the window while its frame is held, see resizeTopicWindow(), and
   * shows the sizing pointer over the frame. A side that moves stops at
   * the edge of the room, see limitFrameDrag(): the application's own,
   * not measured (in a browser the pointer can leave the page).
   *
   * Measured in Windows 95 Paint: the double arrow in the direction the
   * frame moves, from left to right at the left and right sides, up and
   * down at the top and the bottom, from top left to bottom right at those
   * corners and from top right to bottom left at the other two (2 of 2
   * each); the application's own pictures of these pointers show here.
   * At the right side and the bottom right corner held, the double arrow
   * stayed after the press until the pointer moved; from the first move
   * the plain arrow showed while the frame was held, and after the release
   * the double arrow again (2 of 2 each); the other sides and corners are
   * taken as the same. After an arrow across the side held, the diagonal
   * double arrow of the corner held from then on showed until the pointer
   * moved, then the plain arrow (2 of 2 each, after Left and Right at the
   * bottom and the top side, Up and Down at the right and the left side),
   * and after a second arrow along a side the plain arrow (2 of 2); for
   * the pointer after an arrow along a side, see stepFrame().
   */
  private followFrame(event: PointerEvent): void {
    const { sizing } = this;
    if (sizing) {
      if (event.pointerId === sizing.pointerId) {
        sizing.pointer = { x: event.clientX, y: event.clientY };
        this.showHeldPointer('plain');
        this.sizeBy({
          x: event.clientX - sizing.start.x,
          y: event.clientY - sizing.start.y,
        });
      }
      return;
    }
    this.showFramePointer(event);
  }

  /**
   * Shows the sizing pointer of the frame where the pointer lies on it.
   */
  private showFramePointer(event: PointerEvent): void {
    const window = this.getWindow();
    const handle =
      window && !this.maximized && !this.blocked
        ? hitTopicWindowFrame(this.getPointInWindow(event, window), this.box)
        : undefined;
    this.frameCursor = handle ? getSelectionPointer(handle) : '';
  }

  /**
   * Sizes the window by the frame held, moved by the given distance.
   */
  private sizeBy(by: Point): void {
    const { sizing } = this;
    if (sizing) {
      sizing.by = by;
      sizing.pointerBy = undefined;
      this.resizeTo(
        resizeTopicWindow(
          sizing.box,
          sizing.handle,
          limitFrameDrag(sizing.box, sizing.handle, by, this.room),
        ),
      );
    }
  }

  /**
   * Gives the window a new box: it moves itself, and its owner keeps the
   * size, see TopicRequest.
   */
  private resizeTo({ x, y, width, height }: Box): void {
    this.setPlace({ x, y });
    this.request({ kind: 'size', width, height });
  }

  private endSizing(event: PointerEvent): void {
    if (event.pointerId === this.sizing?.pointerId) {
      this.sizing = undefined;
      this.showHeldPointer(undefined);
      this.removeAttribute('holding-frame');
      this.showFramePointer(event);
    }
  }

  /**
   * Ends the sizing where it is, the frame let go.
   */
  private letGoOfFrame(): void {
    const { sizing } = this;
    this.sizing = undefined;
    this.showHeldPointer(undefined);
    this.removeAttribute('holding-frame');
    const window = this.getWindow();
    if (sizing && window?.hasPointerCapture(sizing.pointerId)) {
      window.releasePointerCapture(sizing.pointerId);
    }
  }

  /**
   * Ends the sizing with Esc or Enter while the frame is held, moves the
   * side held with an arrow, see getFrameKeyStep(), and drops any other
   * key then, see takeHeldKey(). Returns whether the frame was held: then
   * the key does nothing else.
   *
   * Measured in Windows 95 Paint, with the bottom edge dragged 60 pixels
   * down or up: Esc gave the window its size from before at once, Enter
   * ended the sizing at the new size; further moves sized nothing, and the
   * release changed nothing (2 of 2 each).
   */
  private endSizingByKey(event: KeyboardEvent): boolean {
    const { sizing } = this;
    if (!sizing) {
      return false;
    }
    const does = takeHeldKey(event);
    if (does === 'move') {
      this.stepFrame(getHeldKeyStep(event.key));
    } else if (does !== 'drop') {
      this.letGoOfFrame();
      if (does === 'back') {
        this.resizeTo(sizing.box);
      }
    }
    return true;
  }

  /**
   * Moves the sides of the frame held by an arrow's step, see
   * stepTopicFrame(), and shows the pointer for it.
   *
   * Measured in Windows 95 Paint: after an arrow across the side held, the
   * double arrow of the corner held from then on showed, at every side, until
   * the pointer moved (2 of 2 each). After an arrow along the side held, the
   * plain arrow showed wherever the pointer lay, on the frame and also outside
   * the window over Paint's picture, but the I-beam where it lay over the
   * topic's text area, with the pointer moved before or not (3 of 3 and 1
   * reading); at the top and the bottom side the pointer stayed where it was,
   * at the left and the right side and at a corner the original put it onto the
   * side it moved, where it showed the plain arrow (3 of 3 at the right side;
   * at the corner 3 of 3 with no move before and 1 of 1 after a move; 2 of 2 at
   * the left side); at the left and the right side the original put it to the
   * column next to the new side and moved it down by the row of the press at
   * each key (press on rows 100 to 250 gave 200 to 500 at the first key; on row
   * 100 then 300 and 400; on row 200 then 600; 2 of 2 each), and the next moves
   * went on from there. Why the row grows was not found. Known differences: the
   * browser cannot move the pointer, so here the plain arrow shows wherever it
   * lies then. Where the pointer's new row would lie off the 600 rows of the
   * screen, a key at the left side moved nothing (Right, Left and Left, Right
   * with the press on row 200, 2 of 2 each), and a key at the right side moved
   * nothing as the first key (the press on row 300, 2 of 2) and moved the side
   * as the second key but left the pointer, so that the next move lost that
   * step (Left, Right and Right, Left, 2 of 2 each); with the row on the screen
   * the steps were kept (Left, Right, Left with the press on row 100, 2 of 2).
   * The app moves no pointer and knows no rows of a screen, so here every one
   * of these keys moves the side 9 pixels and keeps the step. After an arrow
   * across the side, the corner's double arrow shows here also over the text
   * and its terms. Outside the window, the frame held shows the same pointer
   * over the whole room of the application, Paint's picture too, see
   * renderHoldRoom(); outside the application the page's own pointer shows. Not
   * measured: the pointer over a term, Related Topics or the scroll bar then,
   * the I-beam over the text area here and the plain arrow over the scroll bar;
   * the pointer's shape at the top side, taken as at the bottom one; the left
   * side pressed on a low row with two keys.
   */
  private stepFrame(step: Point): void {
    const { sizing } = this;
    if (!sizing) {
      return;
    }
    const { hold, box } = stepTopicFrame(sizing, step, this.room);
    this.sizing = { ...sizing, ...hold };
    if (
      hold.handle.horizontal !== sizing.handle.horizontal ||
      hold.handle.vertical !== sizing.handle.vertical
    ) {
      // A side joined: the frame is held at the corner now, whose double
      // arrow shows until the pointer moves, see followFrame().
      this.showHeldPointer('frame');
      this.frameCursor = getSelectionPointer(hold.handle);
    } else {
      const stays = hold.handle.horizontal === 'middle';
      this.showHeldPointer(
        stays && this.isOverTextAfter(sizing.pointer, box) ? 'text' : 'plain',
      );
    }
    this.resizeTo(box);
  }

  /**
   * Returns whether a point lies over the text area once the window has
   * the given box, which differs from its box now by its top or its
   * bottom: the text area follows those.
   */
  private isOverTextAfter({ x, y }: Point, box: Box): boolean {
    const area = this.text?.getBoundingClientRect();
    if (!area) {
      return false;
    }
    const place = this.getPlace();
    const top = area.top + box.y - place.y;
    const bottom = area.bottom + box.y + box.height - place.y - this.box.height;
    return x >= area.left && x < area.right && y >= top && y < bottom;
  }

  /**
   * Shows the pointer that the frame held shows all over the window: the
   * plain arrow, the I-beam, or the pointers of the parts again.
   */
  private showHeldPointer(
    pointer: 'plain' | 'text' | 'frame' | undefined,
  ): void {
    this.toggleAttribute('plain-pointer', pointer === 'plain');
    this.toggleAttribute('text-pointer', pointer === 'text');
    this.toggleAttribute('frame-pointer', pointer === 'frame');
  }

  /**
   * Renders the cover of the application's room that shows the pointer of
   * the frame held where the pointer lies outside the window, see
   * stepFrame(): only while the frame is held, below the window, and
   * never beyond the application. The application's own: as it lies over
   * the picture, the wheel does nothing there while a frame is held; the
   * original has no wheel.
   */
  private renderHoldRoom(): TemplateResult {
    const { x, y, width, height } = this.room;
    return html`<div
      class="hold-room"
      style="${inlineStyle({
        transform: `translate(${x}px, ${y}px)`,
        width: `${width}px`,
        height: `${height}px`,
        cursor: this.frameCursor || 'default',
      })}"
    ></div>`;
  }

  // ------------------------------------------------------------- options

  private openOptions(): void {
    const button = this.optionsButton?.getBoundingClientRect();
    if (!button) {
      return;
    }
    // Measured in Windows 95 Paint: the menu's corner 5 pixels right of and
    // below the Options button's corner, opened by click and by key.
    this.menuPosition = { x: button.left + 5, y: button.top + 5 };
  }

  /**
   * The entries of the Options menu; those without a command are grey.
   *
   * Measured in Windows 95 Paint: all six entries can be chosen; Font and
   * Keep Help on Top open sub menus to the left (Small, Normal, Large;
   * Default, On Top, Not On Top; Normal and Default ticked at first), and
   * the menu is 136 pixels wide. Not built, grey here: Annotate..., which
   * keeps notes in files of the help; Use System Colors, as a page has no
   * colours of the system; Font and Keep Help on Top, whose sub menus the
   * menus opened at a place do not have (drawn as a grey entry, without
   * the arrow of a sub menu). The menu is 131 pixels wide here, as its
   * captions and columns make it.
   */
  private getOptionsEntries(): (MenuEntry | MenuSeparator)[] {
    return [
      { caption: 'Annotate...', mnemonic: 'A', helpText: '' },
      {
        caption: 'Copy',
        // Measured in Windows 95 Paint: the o is underlined.
        mnemonic: 'o',
        helpText: '',
        instance: { execute: () => this.request({ kind: 'copy' }) },
      },
      {
        caption: 'Print Topic...',
        mnemonic: 'P',
        helpText: '',
        instance: { execute: () => this.request({ kind: 'print' }) },
      },
      { caption: 'Font', mnemonic: 'F', helpText: '' },
      { caption: 'Keep Help on Top', mnemonic: 'K', helpText: '' },
      { caption: 'Use System Colors', mnemonic: 'U', helpText: '' },
    ];
  }

  /**
   * Returns whether a press lies on the menu of the pop-up, which keeps
   * the pop-up; the right button elsewhere opens that menu, see
   * holdPopup().
   */
  private isPopupMenuPress(event: PointerEvent): boolean {
    const menu = this.shadowRoot?.querySelector('.popup-menu');
    return (
      !!this.popupMenuPosition && !!menu && event.composedPath().includes(menu)
    );
  }

  /**
   * The entries of the menu that the right button opens on a pop-up.
   *
   * Measured in Windows 95 Paint: only Copy (o underlined) and Print
   * Topic... (P), the menu's corner at the pointer, the pop-up still
   * under it; Esc closes the menu, a second Esc the pop-up. Copy writes
   * the pop-up's own text, see getCopiedPopupText(); Print Topic... does
   * what it does in the Options menu.
   */
  private getPopupMenuEntries(): MenuEntry[] {
    const term = this.popup?.term;
    return this.getOptionsEntries()
      .filter(
        (entry): entry is MenuEntry =>
          'caption' in entry &&
          (entry.caption === 'Copy' || entry.caption === 'Print Topic...'),
      )
      .map((entry) =>
        entry.caption === 'Copy' && term
          ? {
              ...entry,
              instance: {
                execute: () =>
                  this.request({
                    kind: 'copy',
                    text: getCopiedPopupText(term),
                  }),
              },
            }
          : entry,
      );
  }

  /**
   * Closes the menu of a pop-up; the keys are the topic window's again,
   * the next one takes the pop-up away.
   */
  private readonly closePopupMenu = (): void => {
    this.popupMenuPosition = undefined;
    if (!this.shadowRoot?.activeElement) {
      void this.takeFocus();
    }
  };

  private onPopupContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.popupMenuPosition = { x: event.clientX, y: event.clientY };
  }

  /**
   * Measured in Windows 95 Paint: the right button on the text opens the
   * same menu as the Options button, its corner at the pointer.
   */
  private onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.popup = undefined;
    this.menuPosition = { x: event.clientX, y: event.clientY };
  }

  // -------------------------------------------------------------- render

  private renderText(text: HelpText): TemplateResult {
    if (typeof text === 'string') {
      return html`${text}`;
    }
    return html`${text.map((run) =>
      typeof run === 'string'
        ? run
        : html`<span
            class="term"
            tabindex="-1"
            role="button"
            @click="${(event: MouseEvent) =>
              this.showPopup(run, event.currentTarget as HTMLElement)}"
            >${run.term}</span
          >`,
    )}`;
  }

  private renderBlock(block: HelpBlock): TemplateResult {
    switch (block.kind) {
      case 'paragraph':
        return html`<p>${this.renderText(block.text)}</p>`;
      case 'steps':
        return html`<ol class="${block.steps.length > 1 ? 'steps' : 'single'}">
          ${block.steps.map(
            (step) =>
              html`<li>
                ${this.renderText(step.text)}
                ${(step.more ?? []).map(
                  (paragraph) =>
                    html`<p class="more">${this.renderText(paragraph)}</p>`,
                )}
                ${
                  step.bullets?.length
                    ? html`<ul class="inner">
                        ${step.bullets.map(
                          (bullet) => html`<li>${this.renderText(bullet)}</li>`,
                        )}
                      </ul>`
                    : nothing
                }
              </li>`,
          )}
        </ol>`;
      case 'bullets':
        return html`<ul>
          ${block.items.map((item) => html`<li>${this.renderText(item)}</li>`)}
        </ul>`;
      case 'note':
        return html`<p class="heading">${block.heading}</p>
          <ul>
            ${block.items.map(
              (item) => html`<li>${this.renderText(item)}</li>`,
            )}
          </ul>`;
      case 'keys':
        return html`<table class="keys">
          ${block.rows.map(
            (row) =>
              html`<tr>
                <td>${row.keys}</td>
                <td>${this.renderText(row.action)}</td>
              </tr>`,
          )}
        </table>`;
    }
  }

  /**
   * Renders the topic's text, also for printing it.
   */
  renderTopic(topic: HelpTopic): TemplateResult {
    return html`<p class="title">${topic.heading ?? topic.title}</p>
      ${topic.body.map((block) => this.renderBlock(block))}
      ${
        topic.related?.length
          ? html`<div class="rule">
              <button
                class="related"
                tabindex="-1"
                aria-label="Related Topics"
                @click="${() => this.request({ kind: 'related' })}"
              ></button
              ><span>Related Topics</span>
            </div>`
          : nothing
      }`;
  }

  render(): TemplateResult {
    const { topic, box } = this;
    const rows = getTopicBarRows(box.width);
    const visible = this.getTextView();
    const scroll = getTopicScroll(this.textHeight, visible, TEXT_BELOW);
    const scrollBar = this.keptScrollBar || this.textHeight > visible;
    const place = this.getPlace();
    return html`${this.renderHoldRoom()}<paint-window
        modeless
        sizable
        minimize
        maximize
        close
        ?maximized="${this.maximized}"
        caption="Paint Help"
        ?inactive="${!this.active || !!this.popup}"
        style="${inlineStyle({
          transform: `translate(${place.x}px, ${place.y}px)`,
          width: `${box.width}px`,
          height: `${box.height}px`,
          cursor: this.frameCursor,
        })}"
        @pointerdown="${{
          handleEvent: (event: PointerEvent) => this.pressFrame(event),
          capture: true,
        }}"
        @pointermove="${this.followFrame}"
        @pointerup="${this.endSizing}"
        @pointercancel="${this.endSizing}"
        @lostpointercapture="${this.endSizing}"
        @close="${() => this.request({ kind: 'close' })}"
        @minimize="${() => this.request({ kind: 'minimize' })}"
        @maximize="${() => this.request({ kind: 'maximize' })}"
        @keydown="${this.onKeyDown}"
        @mousedown="${this.onWindowMouseDown}"
      >
        <span slot="icon">${HELP_ICON}</span>
        <div
          class="client"
          style="${inlineStyle({
            width: `${box.width - 8}px`,
            height: `${box.height - 27}px`,
          })}"
        >
          <div
            class="bar"
            style="${inlineStyle({ height: `${TOPIC_BAR_ROW * rows - 1}px` })}"
            @pointerdown="${this.pressBarByFinger}"
            @pointermove="${this.followBarFinger}"
            @pointerup="${this.releaseBarFinger}"
            @pointercancel="${this.releaseBarFinger}"
            @lostpointercapture="${this.releaseBarFinger}"
          >
            <button
              tabindex="-1"
              @click="${() => this.request({ kind: 'topics' })}"
            >
              ${renderMnemonic('Help Topics', 'T')}
            </button>
            <button
              tabindex="-1"
              ?disabled="${!this.canGoBack}"
              @click="${() => this.request({ kind: 'back' })}"
            >
              ${renderMnemonic('Back', 'B')}
            </button>
            <button
              class="options"
              tabindex="-1"
              @click="${() => this.openOptions()}"
            >
              ${renderMnemonic('Options', 'O')}
            </button>
          </div>
          <div class="area">
            <div
              class="text"
              tabindex="0"
              role="document"
              aria-label="${topic?.title ?? 'Paint Help'}"
              @contextmenu="${this.onContextMenu}"
              @wheel="${this.onWheel}"
            >
              <div
                class="body"
                style="${inlineStyle({
                  transform: `translateY(${-this.textTop}px)`,
                  'margin-right': `${
                    this.wideWrap && scrollBar ? -TOPIC_WRAP_EXTRA : 0
                  }px`,
                })}"
              >
                ${topic ? this.renderTopic(topic) : nothing}
              </div>
            </div>
            ${
              scrollBar
                ? html`<paint-scroll-bar
                    orientation="vertical"
                    .position="${this.textTop}"
                    .visible="${visible}"
                    .content="${scroll.max + visible}"
                    .arrowStep="${scroll.line}"
                    .pageStep="${scroll.page}"
                    @scroll-position="${(event: CustomEvent<number>) =>
                      this.scrollText(event.detail)}"
                  ></paint-scroll-bar>`
                : nothing
            }
          </div>
        </div>
      </paint-window>
      ${this.renderPopup()} ${this.renderPrinted()}
      <paint-context-menu
        label="Options"
        .entries="${this.getOptionsEntries()}"
        .position="${this.menuPosition}"
        @close-context-menu="${() => (this.menuPosition = undefined)}"
      ></paint-context-menu>
      <paint-context-menu
        class="popup-menu"
        label="Pop-up"
        .entries="${this.getPopupMenuEntries()}"
        .position="${this.popupMenuPosition}"
        @close-context-menu="${this.closePopupMenu}"
      ></paint-context-menu>`;
  }

  private renderPopup(): TemplateResult {
    const { popup } = this;
    if (!popup) {
      return html``;
    }
    const { x, y, width, height } = popup.box;
    const place = (left: number, top: number) => ({
      transform: `translate(${left}px, ${top}px)`,
      width: `${width}px`,
      height: `${height}px`,
    });
    return html`<div
        class="popup-shadow"
        style="${inlineStyle(place(x + HELP_SHADOW, y + HELP_SHADOW))}"
      ></div>
      <div
        class="popup"
        role="tooltip"
        style="${inlineStyle(place(x, y))}"
        @mousedown="${(event: MouseEvent) => event.preventDefault()}"
        @contextmenu="${this.onPopupContextMenu}"
      >
        ${popup.lines.map((lines) => this.renderPopupParagraph(lines))}
      </div>`;
  }

  private renderPopupParagraph(lines: string[]): TemplateResult {
    return html`<p>${lines.join('\n')}</p>`;
  }

  private renderPrinted(): TemplateResult {
    if (this.printed.length === 0) {
      return html``;
    }
    return html`<div class="printed">
      ${this.printed.map(
        (printed) => html`<div class="body">${this.renderTopic(printed)}</div>`,
      )}
    </div>`;
  }
}
