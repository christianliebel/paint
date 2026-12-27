import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  nothing,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import {
  HELP_CONTENT,
  type HelpContent,
  type HelpTopic,
} from '../data/help-topics';
import { setToolWindowActive } from '../helpers/active-window';
import { listenToPresses } from '../helpers/app-presses';
import { getWindowRoom } from '../helpers/app-room';
import { showDialog } from '../helpers/dialog';
import { findHelpTopic, getCopiedText } from '../helpers/help-content';
import {
  createHelpSession,
  type HelpSession,
  openHelpTopics,
} from '../helpers/help-session';
import type { TopicRequest } from '../helpers/help-topic';
import {
  addToHistory,
  fromScreen,
  getHelpTopicsPlace,
  getHelpTopicsSize,
  getMovedPlace,
  getPushedHelpTopicsPlace,
  getStoredHelpTopicsPlace,
  getTopicBarRows,
  getTopicWindowHeight,
  goBack,
  keepHelpWindowInRoom,
  NOT_FOUND_PLACE,
  storeHelpTopicsPlace,
  TOPIC_WINDOW,
  TOPICS_FOUND_SIZE,
} from '../helpers/help-windows';
import { getFocusedElement } from '../helpers/get-focused-element';
import { getOwnApp } from '../helpers/own-app';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type {
  HelpTopicsDialog,
  HelpTopicsRequest,
} from './dialogs/help-topics';
import type { HelpTopicWindow } from './dialogs/help-topic';
import './dialogs/help-chooser';
import './dialogs/help-topic';
import './dialogs/help-topics';

/**
 * The attribute that the application has while it prints a topic of the
 * help instead of the picture, see the application's styles for print.
 */
export const PRINTING_HELP = 'printing-help';

/**
 * The help of an application: Help Topics and the topic window, and what
 * they keep while the help runs, see HelpSession. Help > Help Topics and
 * F1 open it, see showTopics().
 *
 * The help of Windows 95 is a program of its own, with windows of its own
 * on the screen, beside Paint's. Here its windows belong to the
 * application, as its thumbnail does, and that is how they behave:
 * - They lie over the application where they were placed on Windows 95's
 *   screen, Paint maximized, see fromScreen(), and are kept inside the
 *   application's room; their title moves them.
 * - They leave the application usable. Measured in Windows 95 Paint: a
 *   click on Paint brings Paint to the front, and Help Topics then lies
 *   behind Paint's maximized window, still open; Help > Help Topics brings
 *   it back at once, at the same place, as it was. The topic window stays
 *   in front of Paint (Keep Help on Top > Default) and only becomes
 *   inactive. Here a window "behind" the application is hidden: without a
 *   task bar and without Alt+Tab, Help > Help Topics, F1 and the next topic
 *   shown are the ways back, the same as Windows 95 offers within Paint.
 *   Minimizing the topic window hides it in the same way (measured: only
 *   its button on the task bar is left).
 * - Paint's title bar is inactive while a window of the help is active,
 *   see isPaintActive(), and the keys go to the help: none of the
 *   application's shortcuts and menus act on them, see isFromHelp().
 * - Measured in Windows 95 Paint: closing Paint closed the help too; the
 *   application closes with its page here, and so does its help.
 *
 * Not built: the task bar button of the topic window and Alt+Tab, which a
 * page does not have; the topic window in front of the application's
 * dialogs (measured: with Default, it lay over Paint's question whether to
 * save the changes), where it lies behind them here, as the thumbnail does.
 */
@customElement('paint-help')
export class HelpElement extends LitElement {
  @property({ attribute: false }) content: HelpContent = HELP_CONTENT;

  @state() private session?: HelpSession;
  /**
   * Whether Help Topics shows, and whether it lies behind the application.
   */
  @state() private topicsOpen = false;
  @state() private topicsBehind = false;
  /**
   * The topic of the topic window while it is open, and whether it lies
   * behind the application or is minimized.
   */
  @state() private topic?: string;
  @state() private topicBehind = false;
  @state() private textHeight = 0;
  @state() private maximized?: Point;
  /**
   * The help window that is active, if one is.
   */
  @state() private active?: 'topics' | 'topic';
  /**
   * The topics that the topic window's Related Topics offer, while Topics
   * Found shows for them.
   */
  @state() private related?: string[];
  /**
   * The topics that are printed, while they are.
   */
  @state() private printing?: readonly string[];
  /**
   * Whether the message that a word is not in the index shows.
   */
  @state() private sayingNotFound = false;

  @query('paint-dialog-help-topics')
  private readonly topicsWindow?: HelpTopicsDialog;
  @query('paint-dialog-help-topic')
  private readonly topicWindow?: HelpTopicWindow;

  /**
   * Where Help Topics was left, also in an earlier session.
   *
   * Measured in Windows 95 Paint: Help Topics opens where it was dragged
   * or pushed to, see getPushedHelpTopicsPlace(), also in the next
   * session (4 of 4) and after Paint was started again (2 of 2), see
   * getStoredHelpTopicsPlace(); the topic window opens at its own place
   * each time, not where it was dragged to (2 of 2, and 5 of 5 beyond the
   * screen's edges), and fitted to its text, not with a height it was
   * dragged to.
   */
  private topicsPlace?: Point;
  /**
   * How high the topic window may be for the topic it shows: the room
   * below the place it lay at when the topic was displayed, see
   * getTopicWindowHeight().
   */
  private topicRoom?: number;
  /**
   * The size that the topic window's frame was dragged to: the width for
   * every topic of the same window, the height until the next topic.
   *
   * Measured in Windows 95 Paint: a width set by the frame is kept by the
   * topics displayed into the same window (2 of 2), and a new window has
   * its own width again (2 of 2); the height is set anew for each topic,
   * also after the window was made taller (3 of 3) or shorter (fitted,
   * where no scroll bar showed; for a scroll bar, see getTopicRoom()).
   * Restored from being maximized, the window has its size from before,
   * as measured (2 of 2), its text wrapped wider, see topicWideWrap.
   */
  @state() private topicWidth?: number;
  @state() private topicHeight?: number;
  /**
   * Whether the text of the topic window wraps as if no scroll bar showed,
   * see TOPIC_WRAP_EXTRA: from its restoring until the next topic is
   * displayed or its size changes.
   */
  @state() private topicWideWrap = false;
  /**
   * Where Help Topics opened this time, to tell whether it was moved.
   */
  private topicsOpenedAt?: Point;

  static get styles(): CSSResultGroup {
    return css`
      [hidden] {
        display: none;
      }

      .print-only {
        display: none;
      }

      @media print {
        paint-dialog-help-topics,
        paint-dialog-help-chooser {
          display: none;
        }

        paint-dialog-help-topic,
        paint-dialog-help-topic[hidden],
        .print-only {
          display: block;
        }
      }
    `;
  }

  private stopListening?: () => void;
  private readonly afterPrint = (): void => this.endPrinting();

  constructor() {
    super();
    // The keys typed in a window of the help are the help's: they go no
    // further, to the application's shortcuts and to the picture.
    this.addEventListener('keydown', (event) => {
      if (event.key === 'F1') {
        event.preventDefault();
      }
      event.stopPropagation();
    });
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.stopListening = listenToPresses(this, (event, inApp) =>
      this.onPressElsewhere(event, inApp),
    );
    globalThis.addEventListener('afterprint', this.afterPrint);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
    globalThis.removeEventListener('afterprint', this.afterPrint);
    setToolWindowActive('help', false);
  }

  private setActive(active: 'topics' | 'topic' | undefined): void {
    this.active = active;
    setToolWindowActive('help', !!active);
  }

  private getSession(): HelpSession {
    this.session ??= createHelpSession(this.content);
    return this.session;
  }

  /**
   * Ends the help when its last window closes, see HelpSession.
   */
  private endIfClosed(): void {
    if (!this.topicsOpen && this.topic === undefined) {
      this.session = undefined;
      this.forgetTopicWindow();
      this.related = undefined;
      this.setActive(undefined);
    }
  }

  /**
   * Returns whether a window of the help shows.
   */
  isOpen(): boolean {
    return this.topicsOpen || this.topic !== undefined;
  }

  /**
   * Opens Help Topics in front, for Help > Help Topics and F1.
   *
   * Measured in Windows 95 Paint: Help Topics opens on the tab it showed
   * last; while it is open behind Paint, Help > Help Topics brings the same
   * window to the front at once. F1 while a topic window is open closes the
   * topic window and opens Help Topics on the last tab with its last
   * selection, and so does Help > Help Topics.
   */
  showTopics(): void {
    this.getSession();
    if (this.topic !== undefined) {
      this.topic = undefined;
      this.forgetTopicWindow();
    }
    this.openTopics();
  }

  private openTopics(): void {
    if (!this.topicsOpen) {
      openHelpTopics(this.getSession());
      this.topicsOpenedAt = this.getTopicsPlace();
      this.keepPushedPlace();
    }
    this.topicsOpen = true;
    this.topicsBehind = false;
    this.related = undefined;
    this.setActive('topics');
    // Measured in Windows 95 Paint: the Index tab's text is selected.
    void this.updateComplete.then(() =>
      this.topicsWindow?.focusTab(this.session?.tab === 'index'),
    );
  }

  private closeTopics(): void {
    this.keepTopicsPlace();
    this.topicsOpen = false;
    if (this.topic !== undefined && !this.topicBehind) {
      this.setActive('topic');
      void this.topicWindow?.takeFocus();
    }
    this.endIfClosed();
  }

  /**
   * Shows a topic in the topic window, which opens for it or shows it in
   * place of the topic before, and closes Help Topics.
   *
   * Measured in Windows 95 Paint: Help Topics closes and the topic window
   * opens; the next topic replaces the text in the same window, which is
   * fitted to it.
   */
  private display(topic: string, remember = true): void {
    const session = this.getSession();
    if (remember) {
      session.history = addToHistory(session.history, topic);
    }
    if (this.topicsOpen) {
      this.keepTopicsPlace();
      this.topicsOpen = false;
    }
    this.topic = topic;
    this.topicRoom = this.getTopicRoom();
    this.topicHeight = undefined;
    this.topicWideWrap = false;
    this.topicBehind = false;
    this.related = undefined;
    this.setActive('topic');
    void this.updateComplete.then(() => this.topicWindow?.takeFocus());
  }

  private closeTopic(): void {
    this.topic = undefined;
    this.forgetTopicWindow();
    this.related = undefined;
    if (this.topicsOpen && !this.topicsBehind) {
      this.setActive('topics');
    }
    this.endIfClosed();
  }

  private onTopicsRequest(request: HelpTopicsRequest): void {
    switch (request.kind) {
      case 'close':
        this.closeTopics();
        break;
      case 'display':
        this.display(request.topic);
        break;
      case 'print':
        this.print(request.topics);
        break;
      case 'not-found':
        void this.sayNotFound();
        break;
    }
  }

  /**
   * Measured in Windows 95 Paint: a message box "Windows Help" with the
   * information icon and OK, 500 by 119 pixels, its text on one line, says
   * that the typed word is not in the index, at a fixed place, see
   * NOT_FOUND_PLACE; Help Topics' title is grey and it takes no clicks
   * while it shows, but Paint stays usable (a click on it brings Paint to
   * the front and acts, 6 of 6). Not built: here the box keeps the whole
   * application from being used, as Paint's own messages do.
   */
  private async sayNotFound(): Promise<void> {
    this.sayingNotFound = true;
    await showDialog(this, 'paint-dialog-message-box', {
      title: 'Windows Help',
      prompt:
        'The word you have typed is not in the Index. Type another word or select one from the list.',
      icon: 'information',
      layout: 'ok',
      width: 500,
      place: fromScreen(NOT_FOUND_PLACE),
    });
    this.sayingNotFound = false;
    void this.topicsWindow?.focusTab();
  }

  private onTopicRequest(request: TopicRequest): void {
    const session = this.getSession();
    switch (request.kind) {
      case 'close':
        this.closeTopic();
        break;
      case 'back': {
        const history = goBack(session.history);
        const topic = history?.at(-1);
        if (history && topic !== undefined) {
          session.history = history;
          this.display(topic, false);
        }
        break;
      }
      case 'topics':
        // Measured in Windows 95 Paint: the topic window stays open behind
        // Help Topics, which shows the last tab and row.
        this.openTopics();
        break;
      case 'related':
        this.related = [
          ...(findHelpTopic(this.content, this.topic ?? '')?.related ?? []),
        ];
        break;
      case 'copy':
        void this.copy(request.text);
        break;
      case 'print':
        this.print(this.topic === undefined ? [] : [this.topic]);
        break;
      case 'minimize':
        this.topicBehind = true;
        this.setActive(undefined);
        break;
      case 'maximize':
        this.toggleMaximized();
        break;
      case 'size':
        this.topicWidth = request.width;
        this.topicHeight = request.height;
        this.topicWideWrap = false;
        break;
      case 'text-height':
        this.textHeight = request.height;
        break;
    }
  }

  /**
   * Maximizes the topic window to the application's room, or gives it its
   * place back.
   *
   * Measured in Windows 95 Paint: maximized, the window fills the screen's
   * work area and its text wraps anew; restored, it has its place and size
   * from before. The application's room stands for the work area here.
   */
  private toggleMaximized(): void {
    if (this.maximized) {
      this.topicWindow?.setPlace(this.maximized);
      this.maximized = undefined;
    } else {
      this.maximized = this.getTopicPlace();
    }
    this.topicWideWrap = !this.maximized;
  }

  /**
   * Forgets what the topic window was given as it closes: the next one
   * opens at its own place.
   */
  private forgetTopicWindow(): void {
    this.maximized = undefined;
    this.topicRoom = undefined;
    this.topicWidth = undefined;
    this.topicHeight = undefined;
    this.topicWideWrap = false;
  }

  /**
   * Copies the topic's text, as Options > Copy and Ctrl+C do, see
   * getCopiedText().
   */
  private async copy(given?: string): Promise<void> {
    const topic = findHelpTopic(this.content, this.topic ?? '');
    const text = given ?? (topic && getCopiedText(topic));
    if (text !== undefined) {
      try {
        await navigator.clipboard?.writeText(text);
      } catch {
        // The browser refused: nothing is copied.
      }
    }
  }

  /**
   * Prints topics with the browser's printing, the application showing
   * only them meanwhile. The application's own: the measuring machine had
   * no printer, and the application prints through the browser.
   */
  private print(topics: readonly string[]): void {
    const app = getOwnApp(this);
    if (!app || topics.length === 0) {
      return;
    }
    this.printing = topics;
    void this.updateComplete.then(() => {
      app.toggleAttribute(PRINTING_HELP, true);
      globalThis.print();
    });
  }

  private endPrinting(): void {
    getOwnApp(this)?.toggleAttribute(PRINTING_HELP, false);
    this.printing = undefined;
  }

  /**
   * Takes the help windows away from the front when the application is
   * pressed, see HelpElement.
   */
  private onPressElsewhere(event: PointerEvent, inApp: boolean): void {
    const path = event.composedPath();
    if (path.includes(this)) {
      return;
    }
    if (this.isOpen() && this.active) {
      this.setActive(undefined);
      // The keys are Paint's again, as its window is the active one. The
      // focus is looked for in the help's own root: the document does not
      // see it where the application lies in a closed shadow root.
      const focused = this.shadowRoot && getFocusedElement(this.shadowRoot);
      if (focused instanceof HTMLElement) {
        focused.blur();
      }
    }
    if (!inApp || path.some(isMenu)) {
      return;
    }
    if (this.topicsOpen) {
      this.topicsBehind = true;
    }
  }

  private onWindowPress(window: 'topics' | 'topic'): void {
    this.setActive(window);
  }

  private getRoom(): Box {
    return getWindowRoom(this);
  }

  /**
   * Returns where Help Topics was left, in this visit or an earlier one.
   */
  private getLeftTopicsPlace(): Point | undefined {
    const room = this.getRoom();
    const stored = getStoredHelpTopicsPlace();
    return (
      this.topicsPlace ??
      (stored && { x: room.x + stored.x, y: room.y + stored.y })
    );
  }

  private getTopicsPlace(): Point {
    return getHelpTopicsPlace(
      this.getLeftTopicsPlace(),
      this.getRoom(),
      this.getTopicsSize(),
    );
  }

  private getTopicsSize(): Size {
    return getHelpTopicsSize(this.session?.findShown ?? false);
  }

  /**
   * Keeps the place that Help Topics opens at when it was pushed into the
   * room, for this visit and the next, see getPushedHelpTopicsPlace().
   * While it is open, it is not pushed: growing, it keeps its corner, as
   * measured.
   */
  private keepPushedPlace(): void {
    const pushed = getPushedHelpTopicsPlace(
      this.getLeftTopicsPlace(),
      this.getRoom(),
      this.getTopicsSize(),
    );
    if (pushed) {
      this.storeTopicsPlace(pushed);
    }
  }

  private storeTopicsPlace(place: Point): void {
    this.topicsPlace = place;
    const room = this.getRoom();
    storeHelpTopicsPlace({ x: place.x - room.x, y: place.y - room.y });
  }

  /**
   * Keeps where Help Topics is as it closes, for this visit and the next,
   * see getStoredHelpTopicsPlace(), if it was moved since it opened. A
   * drag that has not ended places nothing, see Window.getRestingPlace();
   * Esc and Enter end it, see getTitleDragKey().
   */
  private keepTopicsPlace(): void {
    const place = getMovedPlace(
      this.topicsOpenedAt,
      this.topicsWindow?.getLeftPlace(),
    );
    if (place) {
      this.storeTopicsPlace(place);
    }
  }

  /**
   * Returns where the topic window lies: where it was moved to while it is
   * open, else at its own place, see TOPIC_WINDOW.
   *
   * Measured in Windows 95 Paint: a topic displayed into the topic window
   * leaves it where it was moved to, also beyond the screen's edges (2 of
   * 2 at the right and the bottom, 1 at the left).
   */
  private getTopicPlace(): Point {
    const lies = this.topicWindow?.getPlace();
    if (lies) {
      return lies;
    }
    const room = this.getRoom();
    const place = fromScreen(TOPIC_WINDOW.place);
    return keepHelpWindowInRoom(
      {
        x: room.x + place.x,
        y: room.y + place.y,
        width: TOPIC_WINDOW.width,
        height: 0,
      },
      room,
    );
  }

  private getTopicBox(): Box {
    const room = this.getRoom();
    if (this.maximized) {
      return room;
    }
    const width = this.topicWidth ?? TOPIC_WINDOW.width;
    return {
      ...this.getTopicPlace(),
      width,
      height:
        this.topicHeight ??
        getTopicWindowHeight(
          this.textHeight,
          this.topicRoom ?? this.getTopicRoom(),
          getTopicBarRows(width),
        ),
    };
  }

  /**
   * Returns the room below the place where the topic window lies, which
   * its height is kept in as a topic is displayed, see display().
   *
   * Measured in Windows 95 Paint: with the window moved, the fitted height
   * of a topic displayed into it ends at the same row as at its own place,
   * 5 rows above the task bar, from where it lies: 308 at a top of 259 for
   * the topics higher than that (7 of 7), 108 at 459 (4 of 4); one moved
   * afterwards keeps its height, also past the screen's bottom. Known
   * difference: a taller topic displayed while the window shows a scroll
   * bar is not fitted in the original but gets a height between the old
   * one and the fitted one (22 readings), which follows no rule that was
   * found; it is fitted here.
   */
  private getTopicRoom(): number {
    const room = this.getRoom();
    return room.y + room.height - this.getTopicPlace().y;
  }

  render(): TemplateResult {
    const { session } = this;
    if (!session) {
      return html``;
    }
    const topic =
      this.topic === undefined
        ? undefined
        : findHelpTopic(this.content, this.topic);
    const box = this.getTopicBox();
    return html`${
      this.topic === undefined
        ? nothing
        : html`<paint-dialog-help-topic
            ?hidden="${this.topicBehind}"
            .topic="${topic}"
            ?canGoBack="${session.history.length > 1}"
            ?active="${this.active === 'topic'}"
            ?maximized="${!!this.maximized}"
            ?blocked="${this.topicsOpen}"
            ?wideWrap="${this.topicWideWrap}"
            .box="${box}"
            .printed="${this.getPrinted()}"
            .room="${this.getRoom()}"
            @pointerdown="${() => this.onWindowPress('topic')}"
            @help-topic="${(event: CustomEvent<TopicRequest>) =>
              this.onTopicRequest(event.detail)}"
          ></paint-dialog-help-topic>`
    }
    ${
      this.topicsOpen
        ? html`<paint-dialog-help-topics
            ?hidden="${this.topicsBehind}"
            .session="${session}"
            .content="${this.content}"
            .place="${this.getTopicsPlace()}"
            ?active="${this.active === 'topics' && !this.sayingNotFound}"
            @pointerdown="${() => this.onWindowPress('topics')}"
            @help-topics="${(event: CustomEvent<HelpTopicsRequest>) =>
              this.onTopicsRequest(event.detail)}"
          ></paint-dialog-help-topics>`
        : nothing
    }
    ${this.related ? this.renderRelated(box) : nothing} ${this.renderPrinted()}`;
  }

  /**
   * Topics Found for the topic window's Related Topics.
   *
   * Measured in Windows 95 Paint: it lay at (506, 188), pushed to the
   * screen's right edge, and showed also for one topic (one reading). Not
   * measured: where it would lie without the edge; 129 rows below the topic
   * window's top here, as read, and kept inside the room.
   */
  private renderRelated(box: Box): TemplateResult {
    const room = this.getRoom();
    const place = keepHelpWindowInRoom(
      { x: box.x + box.width, y: box.y + 129, ...TOPICS_FOUND_SIZE },
      room,
    );
    return html`<paint-dialog-help-chooser
      .topics="${(this.related ?? [])
        .map((id) => findHelpTopic(this.content, id))
        .filter((found) => !!found)}"
      .place="${place}"
      @help-choose="${(event: CustomEvent<string | undefined>) => {
        this.related = undefined;
        if (event.detail) {
          this.display(event.detail);
        } else {
          void this.topicWindow?.takeFocus();
        }
      }}"
    ></paint-dialog-help-chooser>`;
  }

  /**
   * The topic window prints the topics: a hidden one of its own while no
   * topic window is open.
   */
  private renderPrinted(): TemplateResult {
    if (!this.printing || this.topic !== undefined) {
      return html``;
    }
    return html`<paint-dialog-help-topic
      class="print-only"
      .printed="${this.getPrinted()}"
    ></paint-dialog-help-topic>`;
  }

  private getPrinted(): HelpTopic[] {
    return (this.printing ?? []).flatMap((id) => {
      const topic = findHelpTopic(this.content, id);
      return topic ? [topic] : [];
    });
  }
}

/**
 * Returns whether an element of a press's path is a menu, which the help
 * windows lie below: a press on it does not take them away.
 */
function isMenu(target: EventTarget): boolean {
  return (
    target instanceof Element &&
    (target.localName === 'paint-menu' ||
      target.localName === 'paint-context-menu')
  );
}
