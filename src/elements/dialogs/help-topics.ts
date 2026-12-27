import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  nothing,
  PropertyValues,
  svg,
  TemplateResult,
} from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { HELP_CONTENT, type HelpContent } from '../../data/help-topics';
import { getMnemonicKey, setDefaultButton } from '../../helpers/dialog-keys';
import { getNextStop } from '../../helpers/get-next-stop';
import {
  CONTENTS_ROWS,
  type ContentsCommand,
  type ContentsRow,
  getBookTopics,
  getContentsRows,
  getContentsStep,
  showContentsAgain,
} from '../../helpers/help-contents';
import {
  FIND_DELAY,
  FIND_PAGE,
  FIND_ROWS,
  findTopics,
  getFindWordList,
  getFindWords,
  getFoundText,
  pressFindWord,
  type FindWordPress,
  type FindWords,
} from '../../helpers/help-find';
import {
  getIndexDisplay,
  getIndexRows,
  getIndexStateForKey,
  getIndexStateForText,
  INDEX_ROWS,
  type IndexRow,
  leaveIndexRows,
  selectIndexRow,
} from '../../helpers/help-index';
import { getSortedTopics } from '../../helpers/help-content';
import {
  choosesListRow,
  holdListRowPress,
  takesHelpFocus,
} from '../../helpers/help-focus';
import {
  addTypedLetter,
  getListKeyRow,
  keepRowInView,
  TREE_TYPED_SEARCH_PAUSE,
  type TypedSearch,
} from '../../helpers/help-list-keys';
import { scrollByWheel } from '../../helpers/help-wheel';
import type { HelpSession } from '../../helpers/help-session';
import { endTitleDragByKey, watchLostHold } from '../../helpers/help-topic';
import {
  getHelpButtons,
  getHelpTopicsSize,
  getNextTab,
  HELP_TABS,
  type HelpButton,
  type HelpTab,
  storeHelpTab,
  TOPICS_FOUND_OFFSET,
} from '../../helpers/help-windows';
import { inlineStyle } from '../../helpers/inline-style';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import type { Point } from '../../models/point';
import { BOOK_CLOSED, BOOK_OPEN, TOPIC_PAGE } from '../help-icons';
import {
  editControlStyles,
  renderEditControl,
  sunkenRingLayers,
} from '../edit-control';
import type { Window } from '../window/window';
import { helpListStyles } from './help-list-styles';
import '../button';
import '../scroll-bar';
import './help-chooser';

/**
 * The tabs, their captions and their places on the tab strip: their left
 * edge and their width, in pixels from the window's frame.
 *
 * Measured in Windows 95 Paint: "Contents" from x 11, 54 pixels wide,
 * "Index" from 65 and "Find" from 107, 42 pixels each, without underlined
 * letters. A tab that is not chosen begins 31 rows below the frame's top
 * and reaches down to the page's top line, the chosen one 2 pixels wider
 * on each side and 2 rows higher, over the page's top line and the row
 * below it.
 */
const TABS: Record<HelpTab, { caption: string; left: number; width: number }> =
  {
    contents: { caption: 'Contents', left: 11, width: 54 },
    index: { caption: 'Index', left: 65, width: 42 },
    find: { caption: 'Find', left: 107, width: 42 },
  };

/**
 * The line above the tree view: for a book and for a topic.
 */
const BOOK_LINE =
  'Click a book, and then click Open. Or click another tab, such as Index.';
const TOPIC_LINE =
  'Click a topic, and then click Display. Or click another tab, such as Index.';

/**
 * What happens to the window: it closes, it shows a topic, it prints
 * topics or it says that a word is not in the index. Its owner hears it as
 * a "help-topics" event.
 */
export type HelpTopicsRequest =
  | { kind: 'close' }
  | { kind: 'display'; topic: string }
  | { kind: 'print'; topics: readonly string[] }
  | { kind: 'not-found' };

/**
 * Returns how a press on the list of words chooses, by its keys held, see
 * pressFindWord().
 */
function getWordPress(event: PointerEvent): FindWordPress {
  if (event.shiftKey) {
    return 'range';
  }
  return event.ctrlKey || event.metaKey ? 'toggle' : 'only';
}

/**
 * Returns the shape of a tab, see TABS: white above and left, the light
 * edge colour inside it, grey and black at the right, its upper corners cut
 * off by two pixels and one.
 */
function renderTabShape(width: number, height: number) {
  const side = height - 2;
  return svg`<svg width="${width}" height="${height}" aria-hidden="true">
    <path class="light" d="M2 0h${width - 4}v1H2zM1 1h1v1H1zM0 2h1v${side}H0z" />
    <path class="face-light" d="M2 1h${width - 4}v1H2zM1 2h1v${side}H1z" />
    <path class="dark" d="M${width - 2} 2h1v${side}h-1z" />
    <path class="darker" d="M${width - 2} 1h1v1h-1zM${width - 1} 2h1v${side}h-1z" />
  </svg>`;
}

/**
 * Help > Help Topics: a window with the tabs Contents, Index and Find and
 * the push buttons Open (or Close or Display), Print... and Cancel.
 *
 * Measured in Windows 95 Paint: titled "Help Topics: Paint Help", with a
 * question-mark button and a close button, 434 by 428 pixels (443 by 443
 * once the Find tab was shown, see getHelpTopicsSize()). It leaves Paint
 * usable. The first push button is the default one on every tab; a push
 * button with the focus takes the default frame. Tab goes from the tree
 * view to the first push button, Print..., Cancel, the tab strip (a dotted
 * rectangle around the chosen tab's caption) and back to the tree view;
 * Ctrl+Tab and Ctrl+Shift+Tab change the tab, see getNextTab(), and put
 * the focus into its first part, or keep it on the tab strip if it was
 * there. Esc closes the window.
 *
 * The help of Windows 95 is a program of its own; this window belongs to
 * the application instead, see HelpElement. Not built: its question-mark
 * button, which shows but has no help of its own, and the menu that the
 * right button opens on an Index row and on a tab (one entry, "What's
 * This?", 110 by 23 pixels at the pointer; the row is not selected, the
 * tab not changed; none on the dialog's face), which would lead to that
 * help; the Find tab's setup
 * wizard, Options... and Rebuild..., which belong to the help program's
 * own search (they are grey here).
 */
@customElement('paint-dialog-help-topics')
export class HelpTopicsDialog extends LitElement {
  @property({ attribute: false }) session!: HelpSession;
  @property({ attribute: false }) content: HelpContent = HELP_CONTENT;
  /**
   * Where the window lies, in pixels of the frame that the windows of the
   * application are placed in.
   */
  @property({ attribute: false }) place: Point = { x: 0, y: 0 };
  @property({ type: Boolean }) active = false;

  /**
   * The topics of a keyword that Topics Found offers, while it shows.
   */
  @state() private chooser?: readonly string[];
  /**
   * The topics that the Find tab found, and the words of its list, after
   * the last pause in typing.
   */
  @state() private found: readonly string[] = [];

  private words?: FindWords;
  private indexRows?: IndexRow[];
  private findTimer?: ReturnType<typeof setTimeout>;
  /**
   * The letters typed together in the tree view, see getContentsStep().
   */
  private treeSearch?: TypedSearch;
  /**
   * What the wheel has not scrolled yet in each list, by its part name,
   * see scrollByWheel().
   */
  private readonly wheelLeft = new Map<string, number>();
  /**
   * The part of the window that had the focus last, see restoreFocus().
   */
  private lastFocus?: HTMLElement;

  static get styles(): CSSResultGroup {
    return [
      editControlStyles,
      helpListStyles,
      css`
        paint-window {
          position: absolute;
          top: 0;
          left: 0;
          box-sizing: border-box;
          /* Below the menus, which open over it, as the thumbnail. */
          z-index: calc(var(--z-index-menu) - 1);
        }

        .content {
          position: relative;
          line-height: 13px;
        }

        .content > * {
          position: absolute;
        }

        .tabs {
          left: 0;
          top: 0;
        }

        /*
         * The tabs and the push buttons keep their size whatever the font:
         * a wider text is cut at their edges, not wrapped.
         */
        .tab {
          position: absolute;
          top: 9px;
          height: 18px;
          white-space: nowrap;
          overflow: hidden;
        }

        .tab svg {
          position: absolute;
          top: 0;
          left: 0;
        }

        .tab span {
          position: absolute;
          left: 3px;
          right: 3px;
          top: 3px;
          height: 14px;
          box-sizing: border-box;
          text-align: center;
          border: 1px solid transparent;
          z-index: 0;
        }

        .tab.chosen {
          top: 7px;
          height: 22px;
          background-color: var(--button-face);
        }

        /*
         * Measured in Windows 95 Paint: the dotted rectangle of the focused
         * tab strip lies 3 pixels inside the chosen tab, down to 3 rows
         * above the page's top line.
         */
        .tab.chosen span {
          top: 3px;
          height: 16px;
        }

        .tabs:focus {
          outline: none;
        }

        /*
         * Every other pixel of the rectangle is black, those whose row and
         * column add up to an odd number on the page's grid of the tabs.
         */
        .tabs:focus .tab.chosen span::before,
        .tabs:focus .tab.chosen span::after {
          content: '';
          position: absolute;
          inset: -1px;
          z-index: -1;
          background: conic-gradient(
            var(--button-text) 0 25%,
            transparent 0 50%,
            var(--button-text) 0 75%,
            transparent 0
          );
          background-size: 2px 2px;
        }

        .tabs:focus .tab.chosen span::after {
          inset: 0;
          background: var(--button-face);
        }

        .light {
          fill: var(--button-light);
        }

        .face-light {
          fill: var(--button-face-light);
        }

        .dark {
          fill: var(--button-dark);
        }

        .darker {
          fill: var(--button-darker);
        }

        /*
         * Measured in Windows 95 Paint: the page has a white line above and
         * left, the light edge colour inside it, grey and black below and
         * right; its top line is open below the chosen tab.
         */
        .page,
        .page-edge {
          left: 6px;
          top: 27px;
          box-sizing: border-box;
          box-shadow:
            inset -1px -1px var(--button-darker),
            inset 1px 1px var(--button-light),
            inset -2px -2px var(--button-dark),
            inset 2px 2px var(--button-face-light);
        }

        /* The page's left lines over the chosen first tab's last rows. */
        .page-edge {
          width: 2px;
          height: 2px;
          box-shadow:
            inset 1px 0 var(--button-light),
            inset 2px 0 var(--button-face-light);
        }

        .line {
          left: 25px;
          top: 51px;
          white-space: nowrap;
        }

        .label {
          white-space: nowrap;
        }

        .label .number {
          display: inline-block;
          width: 12px;
        }

        paint-button {
          width: 75px;
          height: 23px;
          white-space: nowrap;
          overflow: hidden;
        }

        paint-button[aria-disabled] {
          color: var(--disabled-text);
          text-shadow: 1px 1px var(--disabled-text-backdrop);
          pointer-events: none;
        }

        span.mnemonic {
          text-decoration: underline;
        }

        /*
         * The tree view. Measured in Windows 95 Paint: from (27, 98) of the
         * frame, 378 by 275 pixels, a sunken frame of 2 pixels, white
         * inside; rows of 18 pixels, 23 pixels further in for each level;
         * the book's picture 4 pixels from the row's start at level 1, the
         * caption 22 pixels after the picture.
         */
        .tree {
          left: 24px;
          top: 76px;
          width: 378px;
          height: 275px;
        }

        .tree .row {
          position: relative;
          height: 18px;
          line-height: 18px;
          white-space: nowrap;
        }

        /*
         * The pictures begin in the row's first row, over the row's top
         * border of the list rows.
         */
        .tree .row-book,
        .tree .row-topic {
          top: -1px;
        }

        .tree .row svg {
          position: absolute;
          top: 0;
        }

        .tree .row .row-topic svg {
          margin-left: -1px;
        }

        /*
         * The caption's baseline lies in the row's 13th row (in the
         * application's font), inside the rows of the selection.
         */
        .tree .caption {
          position: absolute;
          top: -1px;
          height: 18px;
          line-height: 14px;
          padding: 1px;
          border: 1px solid transparent;
          box-sizing: border-box;
        }

        /*
         * Measured in Windows 95 Paint: the selected row's caption is white
         * on navy in the row's rows 2 to 17, with a dotted rectangle around
         * them in the row's first and last row, light yellow dots on black,
         * every second pixel, while the tree view has the focus; without
         * the focus the row looks like the others. The dots keep to the
         * columns and rows of the window, as in the combo boxes: a caption
         * one level deeper, 23 pixels further in, begins with a yellow dot
         * where one at level 1 begins with a black one. The rows are 18
         * pixels high, so scrolling by a row keeps the dots, and the window
         * carries them along when it moves.
         */
        .tree:focus .caption.selected {
          background:
            linear-gradient(var(--highlight), var(--highlight)) padding-box,
            conic-gradient(
                rgb(255 255 127) 0 25%,
                black 0 50%,
                rgb(255 255 127) 0 75%,
                black 0
              )
              0 0 / 2px 2px border-box;
          color: var(--highlight-text);
        }

        .tree:focus .caption.selected.odd {
          background-position:
            0 0,
            1px 0;
        }

        .field {
          left: 36px;
          top: 70px;
          width: 359px;
        }

        .index-list {
          left: 36px;
          top: 118px;
          width: 359px;
          height: 225px;
        }

        .index-list .row.second {
          padding-left: 15px;
        }

        .find-combo {
          left: 24px;
          top: 61px;
          width: 293px;
          height: 21px;
          display: flex;
        }

        .find-combo input {
          flex: 1;
          min-width: 0;
        }

        .find-combo .drop {
          position: absolute;
          right: 2px;
          top: 2px;
          width: 16px;
          height: 17px;
          box-sizing: border-box;
          padding: 6px 0 0 4px;
          background-color: var(--button-face);
          box-shadow:
            inset -1px -1px var(--button-darker),
            inset 1px 1px var(--button-face-light),
            inset -2px -2px var(--button-dark),
            inset 2px 2px var(--button-light);
          display: flex;
          align-items: flex-start;
        }

        .find-words {
          left: 24px;
          top: 107px;
          width: 293px;
          height: 95px;
        }

        /*
         * Measured in Windows 95 Paint: the inner ring of the Find tab's
         * lists is the face colour below and right, not the light edge
         * colour of the other frames.
         */
        .find-words,
        .find-topics {
          background:
            ${sunkenRingLayers},
            linear-gradient(var(--button-face), var(--button-face)) right 1px
              top 0 / 1px 100%,
            linear-gradient(var(--button-face), var(--button-face)) left 0
              bottom 1px / 100% 1px,
            linear-gradient(var(--button-darker), var(--button-darker)) left 0
              top 1px / 100% 1px,
            linear-gradient(var(--button-darker), var(--button-darker)) left 1px
              top 0 / 1px 100%,
            white;
          background-repeat: no-repeat;
          background-origin: border-box;
        }

        .find-topics {
          left: 24px;
          top: 229px;
          width: 390px;
          height: 95px;
        }

        /*
         * Measured in Windows 95 Paint: the focus rectangle of the Find
         * tab's lists is solid black, on white rows and on navy ones; the
         * Index tab's stays dotted.
         */
        .find-words:focus .row.focused,
        .find-topics:focus .row.focused {
          border-color: black;
          background-image: none;
        }

        .find-button {
          left: 324px;
          width: 83px;
          height: 23px;
        }

        /*
         * Measured in Windows 95 Paint: 192 by 20 pixels, grey above and
         * left, white below and right (with the corners they share), black
         * inside that on all four sides.
         */
        .status {
          top: 336px;
          width: 192px;
          height: 20px;
          box-sizing: border-box;
          padding: 4px 4px 0;
          white-space: nowrap;
          overflow: hidden;
          box-shadow:
            inset -1px -1px var(--button-light),
            inset 1px 1px var(--button-dark),
            inset 0 0 0 2px var(--button-darker);
        }
      `,
    ];
  }

  connectedCallback(): void {
    super.connectedCallback();
    // A title let go unheard, see watchLostHold().
    const window = () => this.getWindow();
    this.stopWatchingHold = watchLostHold(
      () => window()?.getTitlePointer(),
      () => window()?.endTitleDrag(false),
    );
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.findTimer);
    this.stopWatchingHold?.();
  }

  private stopWatchingHold?: () => void;

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has('content')) {
      this.words = undefined;
      this.indexRows = undefined;
      this.found = this.findNow();
    }
  }

  constructor() {
    super();
    // Heard before the parts of the window, which have keys of their own.
    this.addEventListener(
      'keydown',
      (event) => endTitleDragByKey(event, this.getWindow()),
      { capture: true },
    );
  }

  protected firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    // Before the window draws itself for the first time, at its place.
    const window = this.getWindow();
    if (window) {
      window.position = { ...this.place };
    }
  }

  /**
   * Returns where the window lies now: it moves itself when its title is
   * dragged.
   */
  getPlace(): Point {
    return { ...(this.getWindow()?.position ?? this.place) };
  }

  /**
   * Returns where the window was left: while its title is dragged, where
   * it lay before, see Window.getRestingPlace().
   */
  getLeftPlace(): Point {
    return this.getWindow()?.getRestingPlace() ?? { ...this.place };
  }

  private getWindow(): Window | null | undefined {
    return this.shadowRoot?.querySelector<Window>('paint-window');
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    this.markDefaultButton();
  }

  /**
   * Marks the default push button: the first one, or the one with the
   * focus, see setDefaultButton(). A grey one does not show it (not
   * measured: the help's grey Open with nothing chosen).
   */
  private markDefaultButton(): void {
    const root = this.shadowRoot;
    if (root) {
      setDefaultButton(root);
      root
        .querySelectorAll('paint-button[aria-disabled][default]')
        .forEach((button) => button.removeAttribute('default'));
    }
  }

  /**
   * Gives the focus to the first part of the chosen tab: the tree view, the
   * Index tab's field or the Find tab's field.
   */
  async focusTab(selectText = false): Promise<void> {
    await this.updateComplete;
    // The parts show once the window has drawn its slot.
    await this.getWindow()?.updateComplete;
    const first = this.shadowRoot?.querySelector<HTMLElement>('.tree, input');
    first?.focus({ preventScroll: true });
    if (selectText && first instanceof HTMLInputElement) {
      first.select();
    }
  }

  private request(detail: HelpTopicsRequest): void {
    this.dispatchEvent(
      new CustomEvent<HelpTopicsRequest>('help-topics', { detail }),
    );
  }

  private getIndexRows(): IndexRow[] {
    this.indexRows ??= getIndexRows(this.content);
    return this.indexRows;
  }

  private getWords(): FindWords {
    this.words ??= getFindWords(this.content);
    return this.words;
  }

  private getContentsRows(): ContentsRow[] {
    return getContentsRows(this.content, this.session.contents.expanded);
  }

  private getSelectedContentsRow(): ContentsRow | undefined {
    const { selected } = this.session.contents;
    return this.getContentsRows().find((row) => row.id === selected);
  }

  /**
   * Returns whether the chosen tab has something chosen for its first push
   * button, see getHelpButtons().
   */
  private hasSelection(): boolean {
    switch (this.session.tab) {
      case 'contents':
        return !!this.getSelectedContentsRow();
      case 'index':
        return this.session.index.selected >= 0;
      case 'find':
        return this.found.length > 0;
    }
  }

  // ---------------------------------------------------------------- tabs

  /**
   * Shows another tab and gives the focus to its first part.
   *
   * Measured in Windows 95 Paint: the window grows to 443 by 443 pixels
   * once the Find tab is shown, and keeps that size until it closes, see
   * openHelpTopics(). Back on the Index tab from another one, its list
   * has no selection and shows its top, the edit control keeps its text,
   * selected (one reading). Back on the Contents tab, a selected book above
   * the view was the top row, see showContentsAgain().
   */
  chooseTab(tab: HelpTab, focus = true): void {
    if (tab === this.session.tab) {
      return;
    }
    this.session.tab = tab;
    if (tab === 'find') {
      this.session.findShown = true;
    }
    if (tab === 'index') {
      this.session.index = leaveIndexRows(this.session.index);
    }
    if (tab === 'contents') {
      this.session.contents = showContentsAgain(
        this.content,
        this.session.contents,
      );
    }
    storeHelpTab(tab);
    this.requestUpdate();
    if (focus) {
      void this.focusTab(tab === 'index');
    }
  }

  /**
   * Shows the tab that was clicked and gives the focus to its page.
   *
   * Measured in Windows 95 Paint: a click on another tab puts the focus
   * into the page's first part: the tree view, the Index tab's field with
   * its text selected, the Find tab's field; a click on the tab that is
   * chosen already puts it on the tab strip (3 of 3). The middle button
   * on a tab chooses no tab, but the focus goes to the tab strip at the
   * press (2 of 2), which the browser does here as it gives the strip the
   * focus.
   */
  private pressTab(event: PointerEvent, tab: HelpTab): void {
    if (event.button !== 0) {
      return;
    }
    if (tab === this.session.tab) {
      this.shadowRoot
        ?.querySelector<HTMLElement>('.tabs')
        ?.focus({ preventScroll: true });
      return;
    }
    this.chooseTab(tab, false);
    void this.focusTab(true);
  }

  private onTabKey(event: KeyboardEvent): void {
    const steps: Partial<Record<string, boolean>> = {
      ArrowLeft: true,
      ArrowRight: false,
    };
    const back = steps[event.key];
    if (back === undefined) {
      return;
    }
    event.preventDefault();
    const next = getNextTab(this.session.tab, back);
    if (next) {
      this.chooseTab(next, false);
    }
  }

  // ------------------------------------------------------------ contents

  private runContents(command: ContentsCommand): void {
    const step = getContentsStep(this.content, this.session.contents, command);
    this.session.contents = step.state;
    this.requestUpdate();
    if (step.display) {
      this.request({ kind: 'display', topic: step.display });
    }
  }

  private onTreeKey(event: KeyboardEvent): void {
    const keys: Partial<Record<string, ContentsCommand>> = {
      NumpadAdd: 'plus',
      NumpadSubtract: 'minus',
      NumpadMultiply: 'star',
      NumpadEnter: 'Enter',
    };
    const named = [
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
      'PageUp',
      'PageDown',
      'ArrowRight',
      'ArrowLeft',
      'Backspace',
      'Enter',
    ] as const;
    let command: ContentsCommand | undefined =
      keys[event.code] ?? named.find((key) => key === event.key);
    if (
      !command &&
      event.key.length === 1 &&
      /\p{L}|\p{N}/u.test(event.key) &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      this.treeSearch = addTypedLetter(
        this.treeSearch,
        event.key,
        event.timeStamp,
        TREE_TYPED_SEARCH_PAUSE,
      );
      command = { letter: this.treeSearch.text };
    }
    if (command) {
      event.preventDefault();
      event.stopPropagation();
      this.runContents(command);
    }
  }

  private renderContents(): TemplateResult {
    const { contents } = this.session;
    const rows = this.getContentsRows();
    const shown = rows.slice(contents.top, contents.top + CONTENTS_ROWS);
    const active = shown.findIndex((row) => row.id === contents.selected);
    return html`<div class="line">
        ${contents.topicLine ? TOPIC_LINE : BOOK_LINE}
      </div>
      <div
        class="tree list-frame"
        role="tree"
        aria-label="Contents"
        tabindex="0"
        data-stop
        data-part="tree"
        aria-activedescendant="${ifDefined(
          active < 0 ? undefined : `tree-${contents.top + active}`,
        )}"
        @keydown="${this.onTreeKey}"
        @wheel="${(event: WheelEvent) =>
          this.onListWheel(
            event,
            'tree',
            contents.top,
            CONTENTS_ROWS,
            rows.length,
            (top) => {
              this.session.contents = { ...this.session.contents, top };
              this.requestUpdate();
            },
          )}"
      >
        <div class="list-inside">
          ${shown.map((row, offset) =>
            this.renderContentsRow(row, contents.top + offset),
          )}
        </div>
        ${this.renderScrollBar(
          contents.top,
          CONTENTS_ROWS,
          rows.length,
          (top) => {
            this.session.contents = { ...contents, top };
            this.requestUpdate();
          },
        )}
      </div>`;
  }

  /**
   * Hands a click on a row of the tree view on, unless it is right of the
   * caption.
   *
   * Measured in Windows 95 Paint: a click right of a caption, or below the
   * last row, does nothing.
   */
  private pressContentsRow(event: MouseEvent, command: ContentsCommand): void {
    const caption = (event.currentTarget as Element).querySelector('.caption');
    const right = caption?.getBoundingClientRect().right ?? Infinity;
    if (event.clientX < right && choosesListRow(event.button)) {
      this.runContents(command);
    }
  }

  private renderContentsRow(row: ContentsRow, index: number): TemplateResult {
    const slot = 4 + 23 * (row.level - 1);
    const selected = row.id === this.session.contents.selected;
    let picture = row.open ? BOOK_OPEN : BOOK_CLOSED;
    if (row.topic) {
      picture = TOPIC_PAGE;
    }
    return html`<div
      class="row"
      id="tree-${index}"
      role="treeitem"
      aria-level="${row.level}"
      aria-selected="${selected}"
      aria-expanded="${ifDefined(row.topic ? undefined : String(row.open))}"
      @pointerdown="${(event: PointerEvent) =>
        this.pressContentsRow(event, { click: row.id })}"
      @mousedown="${holdListRowPress}"
      @dblclick="${(event: MouseEvent) =>
        this.pressContentsRow(event, { doubleClick: row.id })}"
    >
      <span
        class="${row.topic ? 'row-topic' : 'row-book'}"
        style="${inlineStyle({ position: 'absolute', left: `${slot}px` })}"
        >${picture}</span
      >
      <span
        class="caption ${selected ? 'selected' : ''} ${slot % 2 ? 'odd' : ''}"
        style="${inlineStyle({ left: `${slot + 19}px` })}"
        >${row.caption}</span
      >
    </div>`;
  }

  // --------------------------------------------------------------- index

  private setIndexText(text: string): void {
    this.session.index = getIndexStateForText(
      this.getIndexRows(),
      text,
      this.session.index,
    );
    this.requestUpdate();
  }

  private onIndexKey(event: KeyboardEvent): void {
    const target = event.composedPath()[0] as Element;
    const next = getIndexStateForKey(
      this.getIndexRows(),
      this.session.index,
      event.key,
      !!target.closest?.('.index-list'),
      event.key.length === 1 &&
        event.key !== ' ' &&
        !event.ctrlKey &&
        !event.metaKey,
    );
    if (next) {
      event.preventDefault();
      this.session.index = next;
      this.requestUpdate();
    }
  }

  private selectIndexRow(index: number): void {
    this.session.index = selectIndexRow(
      this.getIndexRows(),
      this.session.index,
      index,
    );
    this.requestUpdate();
  }

  /**
   * Acts on the Index tab's entry.
   *
   * Measured in Windows 95 Paint: after a text that only began the
   * selected entry has shown its topic, Help Topics opens again with the
   * whole entry in the edit control, selected.
   */
  private displayIndex(): void {
    const rows = this.getIndexRows();
    const { index } = this.session;
    const display = getIndexDisplay(rows, index);
    const acts = display.kind === 'topic' || display.kind === 'choose';
    if (acts && index.selected >= 0) {
      this.session.index = selectIndexRow(rows, index, index.selected);
    }
    switch (display.kind) {
      case 'topic':
        this.request({ kind: 'display', topic: display.topic });
        break;
      case 'choose':
        this.chooser = display.topics;
        break;
      case 'not-found':
        this.request({ kind: 'not-found' });
        break;
      default:
        break;
    }
  }

  private renderIndex(): TemplateResult {
    const rows = this.getIndexRows();
    const { index } = this.session;
    return html`<div
        class="label"
        style="${inlineStyle({ left: '24px', top: '50px' })}"
      >
        <span class="number">1</span>${renderMnemonic(
          "Type the first few letters of the word you're looking for.",
          'T',
        )}
      </div>
      ${renderEditControl({
        name: 'index-text',
        value: index.text,
        className: 'field',
        label: 'Index',
        height: 20,
        onInput: (value) => this.setIndexText(value),
      })}
      <div class="label" style="${inlineStyle({ left: '24px', top: '99px' })}">
        <span class="number">2</span>${renderMnemonic(
          'Click the index entry you want, and then click Display.',
          'C',
        )}
      </div>
      ${this.renderList({
        className: 'index-list',
        label: 'Index entries',
        rows: rows.map((row) => ({
          text: row.subentry ?? row.entry,
          second: !!row.subentry,
        })),
        top: index.top,
        visible: INDEX_ROWS,
        selected: (row) => row === index.selected,
        // Measured in Windows 95 Paint: with nothing selected, the focused
        // list has its dotted rectangle on the first row.
        focused: Math.max(index.selected, 0),
        onPress: (row) => this.selectIndexRow(row),
        onActivate: () => this.displayIndex(),
        onScroll: (top) => {
          this.session.index = { ...index, top };
          this.requestUpdate();
        },
      })}`;
  }

  // ---------------------------------------------------------------- find

  private findNow(): string[] {
    const { findText, findWords } = this.session;
    const words = this.getWords();
    const selected = findWords ?? getFindWordList(words, findText).words;
    return findTopics(this.content, words, findText, selected);
  }

  /**
   * Lists the topics again after a pause in typing, see FIND_DELAY.
   */
  private findLater(): void {
    clearTimeout(this.findTimer);
    this.findTimer = setTimeout(() => {
      this.found = this.findNow();
      this.session.findTopic = 0;
      this.session.findTop = 0;
    }, FIND_DELAY);
  }

  private setFindText(text: string): void {
    this.session.findText = text;
    this.session.findWords = undefined;
    this.session.findWordsTop = 0;
    this.session.findWordFocus = 0;
    this.requestUpdate();
    this.findLater();
  }

  /**
   * Chooses in the list of words by a press on a row, see pressFindWord().
   */
  private pressWord(row: number, press: FindWordPress): void {
    const all = getFindWordList(this.getWords(), this.session.findText).words;
    if (row < 0 || row >= all.length) {
      return;
    }
    this.session.findWords = pressFindWord(all, this.session.findWords ?? all, {
      row,
      focused: this.session.findWordFocus,
      press,
    });
    this.session.findWordFocus = row;
    this.found = this.findNow();
    this.session.findTopic = 0;
    this.session.findTop = 0;
  }

  private renderFind(): TemplateResult {
    const { findText, findWords, findTopic } = this.session;
    const list = getFindWordList(this.getWords(), findText);
    const selectedWords = new Set(findWords ?? list.words);
    const topics = getSortedTopics(this.content, this.found);
    const button = (
      top: number,
      caption: string,
      mnemonic: string,
      action?: () => void,
    ) =>
      html`<paint-button
        class="find-button"
        style="${inlineStyle({ top: `${top}px` })}"
        tabindex="${ifDefined(action ? '0' : undefined)}"
        aria-disabled="${ifDefined(action ? undefined : 'true')}"
        data-stop
        @click="${() => action?.()}"
        >${renderMnemonic(caption, mnemonic)}</paint-button
      >`;
    return html`<div
        class="label"
        style="${inlineStyle({ left: '24px', top: '44px' })}"
      >
        <span class="number">1</span>${renderMnemonic(
          'Type the word(s) you want to find',
          'T',
        )}
      </div>
      <div class="find-combo">
        ${renderEditControl({
          name: 'find-text',
          value: findText,
          label: 'Words to find',
          height: 21,
          onInput: (value) => this.setFindText(value),
        })}
        <span class="drop" aria-hidden="true">
          <svg width="7" height="4">
            <path
              class="darker"
              d="M0 0h7v1H0zM1 1h5v1H1zM2 2h3v1H2zM3 3h1v1H3z"
            />
          </svg>
        </span>
      </div>
      <div class="label" style="${inlineStyle({ left: '24px', top: '90px' })}">
        <span class="number">2</span>${renderMnemonic(
          'Select some matching words to narrow your search',
          'S',
        )}
      </div>
      ${this.renderList({
        className: 'find-words',
        label: 'Matching words',
        rows: list.words.map((word) => ({
          text: list.continued ? `... ${word}` : word,
        })),
        top: this.session.findWordsTop,
        visible: FIND_ROWS,
        page: FIND_PAGE,
        keepBar: true,
        onScroll: (top) => {
          this.session.findWordsTop = top;
          this.requestUpdate();
        },
        multiple: true,
        selected: (row) => selectedWords.has(list.words[row]),
        focused: this.session.findWordFocus,
        onPress: (row, event) => this.pressWord(row, getWordPress(event)),
      })}
      <div class="label" style="${inlineStyle({ left: '24px', top: '212px' })}">
        <span class="number">3</span>${renderMnemonic(
          'Click a topic, then click Display',
          'C',
        )}
      </div>
      ${this.renderList({
        className: 'find-topics',
        label: 'Topics',
        rows: topics.map((topic) => ({ text: topic.title })),
        top: this.session.findTop,
        visible: FIND_ROWS,
        page: FIND_PAGE,
        keepBar: true,
        onScroll: (top) => {
          this.session.findTop = top;
          this.requestUpdate();
        },
        selected: (row) => row === findTopic,
        onPress: (row) => {
          this.session.findTopic = row;
          this.requestUpdate();
        },
        onActivate: () => this.displayFound(),
      })}
      <div class="status" style="${inlineStyle({ left: '24px' })}">
        ${getFoundText(topics.length)}
      </div>
      <div class="status" style="${inlineStyle({ left: '222px' })}">
        All words, Begin, Auto, Pause
      </div>
      ${button(61, 'Clear', 'e', () => this.setFindText(''))}
      ${button(91, 'Options...', 'O')} ${button(120, 'Find Similar...', 'm')}
      ${button(149, 'Find Now', 'F')} ${button(178, 'Rebuild...', 'R')}`;
  }

  private displayFound(): void {
    const topic = getSortedTopics(this.content, this.found)[
      this.session.findTopic
    ];
    if (topic) {
      this.request({ kind: 'display', topic: topic.id });
    }
  }

  // --------------------------------------------------------------- lists

  /**
   * Renders a list box: its rows of 13 pixels, the selected ones white on
   * navy, and a vertical scroll bar when it has more rows than it shows.
   *
   * Measured in Windows 95 Paint: a list box keeps its selection navy
   * without the focus. Not measured: an empty list box, which shows no
   * scroll bar here, but in the Find tab, see renderScrollBar(). The
   * middle and the right button on a row do nothing, see choosesListRow().
   */
  private renderList(list: {
    className: string;
    label: string;
    rows: { text: string; second?: boolean }[];
    top: number;
    visible: number;
    multiple?: boolean;
    selected: (row: number) => boolean;
    /**
     * The row with the dotted focus rectangle, if not the selected one.
     */
    focused?: number;
    onPress: (row: number, event: PointerEvent) => void;
    onActivate?: () => void;
    onScroll?: (top: number) => void;
    page?: number;
    /**
     * Whether the scroll bar shows also when every row fits.
     */
    keepBar?: boolean;
  }): TemplateResult {
    const shown = list.rows.slice(list.top, list.top + list.visible);
    const isFocused = (row: number) =>
      list.focused === undefined ? list.selected(row) : row === list.focused;
    const active = shown.findIndex((_, offset) => isFocused(list.top + offset));
    return html`<div
      class="${list.className} list-frame"
      role="listbox"
      aria-label="${list.label}"
      aria-activedescendant="${ifDefined(
        active < 0 ? undefined : `${list.className}-${list.top + active}`,
      )}"
      aria-multiselectable="${ifDefined(list.multiple ? 'true' : undefined)}"
      tabindex="0"
      data-stop
      data-part="${list.className}"
      @wheel="${(event: WheelEvent) =>
        this.onListWheel(
          event,
          list.className,
          list.top,
          list.visible,
          list.rows.length,
          list.onScroll,
        )}"
    >
      <div class="list-inside">
        ${shown.map((row, offset) => {
          const index = list.top + offset;
          const selected = list.selected(index);
          return html`<div
            class="row ${row.second ? 'second' : ''} ${
              selected ? 'selected' : ''
            } ${isFocused(index) ? 'focused' : ''}"
            id="${list.className}-${index}"
            role="option"
            aria-selected="${selected}"
            @pointerdown="${(event: PointerEvent) => {
              if (choosesListRow(event.button)) {
                list.onPress(index, event);
              }
            }}"
            @mousedown="${holdListRowPress}"
            @dblclick="${() => list.onActivate?.()}"
          >
            ${row.text}
          </div>`;
        })}
      </div>
      ${this.renderScrollBar(
        list.top,
        list.visible,
        list.rows.length,
        list.onScroll,
        list.page,
        list.keepBar,
      )}
    </div>`;
  }

  /**
   * Scrolls a list by the wheel over it, see scrollByWheel(): an addition
   * of the application's own, as Windows 95 has no wheel. The focus and
   * the selection stay; each list keeps what is left over of its own.
   */
  private onListWheel(
    event: WheelEvent,
    part: string,
    top: number,
    visible: number,
    count: number,
    onScroll?: (top: number) => void,
  ): void {
    if (onScroll) {
      const left = this.wheelLeft.get(part) ?? 0;
      this.wheelLeft.set(
        part,
        scrollByWheel(event, { top, visible, count, left }, onScroll),
      );
    }
  }

  /**
   * Draws the scroll bar of a list, if it holds more rows than it shows.
   *
   * Measured in Windows 95 Paint: an arrow button scrolls one row, a press
   * in the track one row less than the list shows (16 of 17 in the Index
   * list, 14 of 15 in the tree view), see FIND_PAGE for the Find tab's
   * lists. Held, an arrow button repeats, and so does a press in the
   * track of the Find tab's list of words and of the Index list (16 rows a
   * step, stopping when the thumb reaches the pointer). The Find tab's
   * lists keep their bar when every row fits, and when they hold no row,
   * in its disabled look: grey embossed arrows, no thumb.
   */
  private renderScrollBar(
    top: number,
    visible: number,
    count: number,
    onScroll?: (top: number) => void,
    page = visible - 1,
    keep = false,
  ): TemplateResult {
    if (count <= visible && !keep) {
      return html``;
    }
    return html`<paint-scroll-bar
      orientation="vertical"
      .position="${top}"
      .visible="${visible}"
      .content="${count}"
      .arrowStep="${1}"
      .pageStep="${page}"
      ?disabled="${count <= visible}"
      @scroll-position="${(event: CustomEvent<number>) =>
        onScroll?.(Math.round(event.detail))}"
    ></paint-scroll-bar>`;
  }

  // ------------------------------------------------------------- buttons

  private pressFirst(): void {
    switch (this.session.tab) {
      case 'contents': {
        const row = this.getSelectedContentsRow();
        if (row) {
          // Measured in Windows 95 Paint: the push button on a book out of
          // view opens or closes it as Enter does, not scrolling it into
          // view first.
          this.runContents('Enter');
        }
        break;
      }
      case 'index':
        this.displayIndex();
        break;
      case 'find':
        this.displayFound();
        break;
    }
  }

  /**
   * Prints the selected topic, or the topics of the selected book and its
   * books. Not measured: printing (the measuring machine has no printer).
   */
  private print(): void {
    const row = this.getSelectedContentsRow();
    if (!row) {
      return;
    }
    const topics = row.topic
      ? [row.topic]
      : getBookTopics(this.content, row.id);
    this.request({ kind: 'print', topics });
  }

  private renderButton(
    button: HelpButton,
    left: number,
    top: number,
    action: () => void,
    isDefault = false,
  ): TemplateResult {
    return html`<paint-button
      ?default-button="${isDefault}"
      style="${inlineStyle({ left: `${left}px`, top: `${top}px` })}"
      tabindex="${ifDefined(button.disabled ? undefined : '0')}"
      aria-disabled="${ifDefined(button.disabled ? 'true' : undefined)}"
      data-stop
      @click="${action}"
      >${
        button.mnemonic
          ? renderMnemonic(button.caption, button.mnemonic)
          : button.caption
      }</paint-button
    >`;
  }

  // ---------------------------------------------------------------- keys

  /**
   * The keys of the window, wherever the focus is in it.
   *
   * Measured in Windows 95 Paint: Esc closes the window; Ctrl+Tab and
   * Ctrl+Shift+Tab change the tab; Alt+O and Alt+L open and close the
   * selected book while the first push button reads that word; Alt+C did
   * nothing on Contents. On the Index tab Alt+T goes to the edit control
   * with its text selected, Alt+C to the list, Alt+D is Display. On the
   * Find tab Alt+T goes to the edit control, Alt+S to the list of words,
   * Alt+C to the list of topics, Alt+E clears the edit control, Alt+D is
   * Display; Alt+F and Alt+M, whose push buttons are grey, and Alt+A do
   * nothing. Alt+R (Rebuild...) opens the original's set-up of its word
   * list, which is not built: grey here.
   */
  private onKeyDown(event: KeyboardEvent): void {
    if (this.chooser) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.request({ kind: 'close' });
      return;
    }
    if (event.key === 'Tab') {
      this.moveByTab(event);
      return;
    }
    if (event.key === 'Enter') {
      const target = event.composedPath()[0] as Element;
      if (target.localName !== 'paint-button') {
        event.preventDefault();
        this.pressFirst();
      }
      return;
    }
    if (event.altKey) {
      this.onMnemonic(event);
    } else if (this.session.tab === 'index') {
      this.onIndexKey(event);
    } else if (this.session.tab === 'find') {
      this.onFindKey(event);
    }
  }

  /**
   * Moves the focus with Tab and Shift+Tab, and changes the tab with Ctrl.
   *
   * Measured in Windows 95 Paint: with Ctrl, from the tab strip the focus
   * stays there, from inside a page it goes to the new tab's first part.
   */
  private moveByTab(event: KeyboardEvent): void {
    event.preventDefault();
    if (!event.ctrlKey) {
      this.focusNext(event.shiftKey ? -1 : 1);
      return;
    }
    const next = getNextTab(this.session.tab, event.shiftKey);
    const onStrip = (event.composedPath()[0] as Element).classList?.contains(
      'tabs',
    );
    if (next) {
      this.chooseTab(next, !onStrip);
    }
  }

  /**
   * Moves through the Find tab's lists by the keys: in the list of words
   * the arrows, PgDn, PgUp, Home and End move only the focus rectangle and
   * Space chooses, in the list of topics they move the selection. A plain
   * letter in either list acts as the letter of the dialog's controls with
   * Alt.
   *
   * Measured in Windows 95 Paint: PgDn and PgUp move 7 rows in both lists,
   * Home and End to the first and the last row, the arrows one row; in the
   * list of words the selection and the count stay, also with Ctrl held,
   * Space selects only the focused word and Ctrl+Space adds or takes it
   * away, Shift+Space does nothing, and Shift+Down and Shift+Up choose a
   * range, see pressFindWord(); Ctrl+A and "/" do nothing; in the list of
   * topics the arrows move the selection and scroll it to the 7th row, the
   * one cut at the bottom; a letter does not search but goes to its
   * control (C to the list of topics, D displays), a letter of no control
   * does nothing. Shift with PgDn, PgUp, Home and End chooses a range by
   * the same rule as with the arrows.
   */
  private onFindKey(event: KeyboardEvent): void {
    const target = event.composedPath()[0] as Element;
    const words = target.closest?.('.find-words');
    if (!words && !target.closest?.('.find-topics')) {
      return;
    }
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      getMnemonicKey(event) !== undefined
    ) {
      this.onMnemonic(event);
      return;
    }
    if (words) {
      this.moveWordFocus(event);
    } else {
      this.moveFoundTopic(event);
    }
  }

  private moveWordFocus(event: KeyboardEvent): void {
    const count = getFindWordList(this.getWords(), this.session.findText).words
      .length;
    if (event.key === ' ') {
      event.preventDefault();
      // Measured in Windows 95 Paint: Shift+Space does nothing.
      if (!event.shiftKey) {
        this.pressWord(
          this.session.findWordFocus,
          event.ctrlKey || event.metaKey ? 'toggle' : 'only',
        );
      }
      return;
    }
    const keys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];
    const row = keys.includes(event.key)
      ? getListKeyRow(event.key, this.session.findWordFocus, count, FIND_PAGE)
      : undefined;
    if (row !== undefined) {
      event.preventDefault();
      if (event.shiftKey) {
        this.pressWord(row, 'range');
      }
      this.session.findWordFocus = row;
      this.session.findWordsTop = keepRowInView(
        this.session.findWordsTop,
        row,
        FIND_ROWS,
      );
      this.requestUpdate();
    }
  }

  private moveFoundTopic(event: KeyboardEvent): void {
    const count = getSortedTopics(this.content, this.found).length;
    const row = getListKeyRow(
      event.key,
      this.session.findTopic,
      count,
      FIND_PAGE,
    );
    if (row !== undefined) {
      event.preventDefault();
      this.session.findTopic = row;
      // Measured in Windows 95 Paint: PgDn from the first topic lands on
      // the bottom row, the one that is cut (the top row goes to 1, then 8).
      this.session.findTop = keepRowInView(
        this.session.findTop,
        row,
        FIND_ROWS,
      );
      this.requestUpdate();
    }
  }

  private onMnemonic(event: KeyboardEvent): void {
    const key = getMnemonicKey(event);
    const { tab } = this.session;
    const [first, print] = getHelpButtons(
      tab,
      this.session.contents.button,
      this.hasSelection(),
    );
    const focus = (selector: string) => () =>
      this.shadowRoot?.querySelector<HTMLElement>(selector)?.focus();
    const actions: Partial<Record<string, () => void>> = {
      [first.mnemonic?.toLowerCase() ?? '']: first.disabled
        ? undefined
        : () => {
            if (tab === 'contents' && first.caption !== 'Display') {
              this.runContents(first.caption === 'Open' ? 'open' : 'close');
            } else {
              this.pressFirst();
            }
          },
      p: print.disabled ? undefined : () => this.print(),
      ...(tab === 'index'
        ? {
            t: () => {
              const field = this.shadowRoot?.querySelector('input');
              field?.focus();
              field?.select();
            },
            c: focus('.index-list'),
          }
        : {}),
      ...(tab === 'find'
        ? {
            t: focus('input'),
            s: focus('.find-words'),
            c: focus('.find-topics'),
            // Measured in Windows 95 Paint: Clear's letter is E; Alt+A does
            // nothing.
            e: () => this.setFindText(''),
          }
        : {}),
    };
    const action = key === undefined ? undefined : actions[key];
    if (action) {
      event.preventDefault();
      action();
    }
  }

  private onFocusIn(event: FocusEvent): void {
    const part = event.composedPath()[0];
    if (part instanceof HTMLElement) {
      this.lastFocus = part;
    }
    this.markDefaultButton();
  }

  /**
   * Keeps the keys with the window when a press on it lands on no part
   * that takes the focus, see takesHelpFocus(): the part that had the
   * focus last gets it back, else the chosen tab's first part. Not
   * measured: a press on the title bar or the face of a help window that
   * was not active, done as Windows activates a window.
   */
  private onWindowMouseDown(event: MouseEvent): void {
    const window = event.currentTarget as Window;
    if (!takesHelpFocus(event.composedPath() as HTMLElement[], window)) {
      event.preventDefault();
      this.restoreFocus();
    }
  }

  private restoreFocus(): void {
    const last = this.lastFocus;
    if (
      last &&
      this.shadowRoot?.contains(last) &&
      !last.hasAttribute('aria-disabled')
    ) {
      last.focus({ preventScroll: true });
    } else {
      void this.focusTab();
    }
  }

  private focusNext(step: 1 | -1): void {
    const root = this.shadowRoot;
    const stops = [
      ...(root?.querySelectorAll<HTMLElement>('[data-stop], input') ?? []),
    ].filter((stop) => !stop.hasAttribute('aria-disabled'));
    getNextStop(stops, root?.activeElement, step)?.focus();
  }

  // -------------------------------------------------------------- render

  render(): TemplateResult {
    const { width, height } = getHelpTopicsSize(this.session.findShown);
    const { tab } = this.session;
    const [first, print] = getHelpButtons(
      tab,
      this.session.contents.button,
      this.hasSelection(),
    );
    const chosen = TABS[tab];
    const place = this.getPlace();
    return html`<paint-window
        modeless
        help
        close
        caption="Help Topics: Paint Help"
        ?inactive="${!this.active || !!this.chooser}"
        style="${inlineStyle({
          transform: `translate(${place.x}px, ${place.y}px)`,
          width: `${width}px`,
          height: `${height}px`,
        })}"
        @close="${() => this.request({ kind: 'close' })}"
        @keydown="${this.onKeyDown}"
        @mousedown="${this.onWindowMouseDown}"
        @focusin="${this.onFocusIn}"
        @focusout="${this.markDefaultButton}"
      >
        <div
          class="content"
          style="${inlineStyle({
            width: `${width - 6}px`,
            height: `${height - 25}px`,
          })}"
        >
          <div
            class="page"
            style="${inlineStyle({
              width: `${width - 18}px`,
              height: `${height - 87}px`,
            })}"
          ></div>
          <div
            class="tabs"
            role="tablist"
            tabindex="0"
            data-stop
            data-part="tabs"
            @keydown="${this.onTabKey}"
          >
            ${HELP_TABS.filter((other) => other !== tab).map((other) =>
              this.renderTab(other, false),
            )}
            ${this.renderTab(tab, true)}
          </div>
          <div
            class="page-edge"
            ?hidden="${chosen.left !== TABS.contents.left}"
          ></div>
          ${tab === 'contents' ? this.renderContents() : nothing}
          ${tab === 'index' ? this.renderIndex() : nothing}
          ${tab === 'find' ? this.renderFind() : nothing}
          ${this.renderButton(
            first,
            width - 249,
            height - 54,
            () => this.pressFirst(),
            true,
          )}
          ${this.renderButton(print, width - 168, height - 54, () =>
            this.print(),
          )}
          ${this.renderButton(
            { caption: 'Cancel', disabled: false },
            width - 87,
            height - 54,
            () => this.request({ kind: 'close' }),
          )}
        </div>
      </paint-window>
      ${
        this.chooser
          ? html`<paint-dialog-help-chooser
              .topics="${getSortedTopics(this.content, this.chooser)}"
              .place="${{
                x: place.x + TOPICS_FOUND_OFFSET.x,
                y: place.y + TOPICS_FOUND_OFFSET.y,
              }}"
              @help-choose="${(event: CustomEvent<string | undefined>) => {
                this.chooser = undefined;
                if (event.detail) {
                  this.request({ kind: 'display', topic: event.detail });
                } else {
                  void this.focusTab();
                }
              }}"
            ></paint-dialog-help-chooser>`
          : nothing
      }`;
  }

  private renderTab(tab: HelpTab, chosen: boolean): TemplateResult {
    const { caption, left, width } = TABS[tab];
    const shapeWidth = chosen ? width + 4 : width;
    return html`<div
      class="tab ${chosen ? 'chosen' : ''}"
      role="tab"
      aria-selected="${chosen}"
      style="${inlineStyle({
        left: `${(chosen ? left - 2 : left) - 3}px`,
        width: `${shapeWidth}px`,
      })}"
      @pointerdown="${(event: PointerEvent) => this.pressTab(event, tab)}"
      @mousedown="${(event: MouseEvent) => {
        // The tab strip does not take the focus from the press.
        if (event.button === 0) {
          event.preventDefault();
        }
      }}"
    >
      ${renderTabShape(shapeWidth, chosen ? 21 : 18)}
      <span>${caption}</span>
    </div>`;
  }
}
