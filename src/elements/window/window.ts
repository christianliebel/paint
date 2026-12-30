import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { getAppRoom } from '../../helpers/app-room';
import { leavesMenuToBrowser } from '../../helpers/dialog-help';
import { stopAtPageEdge } from '../../helpers/page-edge';
import { isRightButtonRelease } from '../../helpers/mouse-buttons';
import { leavesTitleDragBox } from '../../helpers/title-drag';
import type { Point } from '../../models/point';
import type { PointerPosition } from '../../models/pointer-position';
import type { Box } from '../../models/selection';
// The menus of the title bars hear the keys before the help does.
import { getTitleMenu, setDialogWindowShown } from './title-menu';
import { attachHelp, detachHelp } from './window-help';

/**
 * Moves a window that lies where its owner says, see Window.setPlace().
 */
export interface WindowMover {
  getPlace(): Point;
  setPlace(place: Point, done: boolean): void;
}

/**
 * Sizes a window that can be resized, see Window.sizer.
 */
export interface WindowSizer {
  getBox(): Box;
  setBox(box: Box, done: boolean): void;
}

@customElement('paint-window')
export class Window extends LitElement {
  @property({ type: String }) caption = '';
  @property({ type: Boolean }) help = false;
  @property({ type: Boolean }) close = false;
  /**
   * Whether the close button is greyed and does nothing.
   */
  @property({ type: Boolean }) closeDisabled = false;
  /**
   * Shows the title bar of a window that does not have the focus.
   */
  @property({ type: Boolean, reflect: true }) inactive = false;
  /**
   * Shows the minimize and the maximize button, and the restore button
   * instead of the maximize button while the window is maximized. They
   * tell the window's owner with a "minimize" and a "maximize" event.
   */
  @property({ type: Boolean }) minimize = false;
  @property({ type: Boolean }) maximize = false;
  @property({ type: Boolean }) maximized = false;
  /**
   * Hides the title bar, for a tool window that is docked.
   */
  @property({ type: Boolean, reflect: true }) untitled = false;

  position: Point = { x: 100, y: 50 };
  /**
   * Moves the window for its owner, for a window whose place the owner
   * keeps. Without it, the window moves itself.
   */
  mover?: WindowMover;
  /**
   * Sizes the window for its owner, for a window that can be resized.
   */
  sizer?: WindowSizer;
  mousePosition: PointerPosition | null = null;
  /**
   * The pointer that holds the title, see onPointerDown(): another finger
   * on the page does not move the window.
   */
  private dragPointerId?: number;
  /**
   * The kind of that pointer: a mouse, a pen or a finger.
   */
  private dragPointerType = '';
  /**
   * Where the window lay when its title was taken, see getRestingPlace().
   */
  private pressPlace: Point | null = null;
  /**
   * Whether the window has moved since its title was taken: it does not
   * until the pointer leaves the box around the press, see
   * leavesTitleDragBox().
   */
  private titleMoved = false;

  pointerUpListener: (event: PointerEvent) => void;
  pointerMoveListener: (event: PointerEvent) => void;

  static get styles(): CSSResultGroup {
    return css`
      /*
       * Measured in Windows 95 Paint at True Color: the frame's outer line is
       * the light edge colour above and left and black below and right.
       */
      :host {
        border: 1px solid var(--button-face-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        background-color: var(--button-face);
        display: flex;
        position: absolute;
        /*
         * The position moves the window from the cover's left edge, also on
         * a page written from right to left, where it would lie at the right
         * edge and move with its width.
         */
        left: 0;
        z-index: var(--z-index-dialog);
        box-sizing: border-box;
      }

      .wrapper {
        border: 1px solid var(--button-light);
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
        padding: 1px;
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      div.title-bar {
        background-color: var(--highlight);
        color: var(--highlight-text);
        height: 18px;
        display: flex;
        font-weight: bold;
        align-items: center;
        box-sizing: border-box;
        padding: 1px 2px;
        margin-bottom: 1px;
        /*
         * A finger on the title moves the window in every direction: the
         * browser does not take its moves to scroll or zoom the page.
         */
        touch-action: none;
      }

      :host([untitled]) div.title-bar {
        display: none;
      }

      :host([inactive]) div.title-bar {
        background-color: var(--button-dark);
        color: var(--button-face);
      }

      /*
       * A tool window. Measured in Windows 95 Paint, in the Fonts window: the
       * title bar is 15 pixels high, the controls lie right below it, and
       * the close button is 13 by 11 pixels, 2 pixels from its top and its
       * end. The lower and the right edge of the frame cover the corners
       * they share with the upper and the left one. The title is bold in the
       * font of the dialogs' titles, in the same size (in the thumbnail
       * window: capitals 9 pixels high, from the bar's fourth row).
       */
      :host([tool]) {
        border: 0;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light);
      }

      :host([tool]) .wrapper {
        border: 0;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-dark),
          inset 1px 1px var(--button-light);
      }

      :host([tool]) div.title-bar {
        height: 15px;
        padding: 0 2px 0 3px;
        margin-bottom: 0;
      }

      /*
       * A tool window that can be resized. Measured in Windows 95 Paint, in
       * the thumbnail window: its frame is 4 pixels wide, one more silver
       * row and column inside, and the title is cut off where the window is
       * too narrow for it. The windows of the floating tool box and colour
       * box have the same frame.
       */
      :host([tool][sizable]) .wrapper,
      :host([tool][bar]) .wrapper {
        padding: 3px;
        min-width: 0;
      }

      /*
       * A window of its own that can be resized, not a tool window.
       * Measured in Windows 95, on the topic window of Paint's help: its
       * frame is 4 pixels wide, one more silver row and column inside than
       * that of a dialog.
       */
      :host([sizable]:not([tool])) .wrapper {
        padding: 2px;
        min-width: 0;
      }

      /*
       * Measured in Windows 95, on the topic window of Paint's help: made
       * narrower, its title stays whole while the last column of its ink
       * lies at least 59 pixels left of the window's right edge; else it is
       * cut by whole characters and ends in three dots, a space before them
       * kept ("Paint H..." at a width of 141, "Paint ..." at 130, "Pai..."
       * at 113), the icon and the caption buttons staying at every width.
       * The padding puts that bound 3 pixels left of the buttons. Where it
       * cuts depends on the font, which differs from the original's.
       */
      :host([sizable]:not([tool])) span.title {
        min-width: 0;
        padding-right: 3px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      /* The window's small icon, before its title. */
      ::slotted([slot='icon']) {
        margin-right: 2px;
      }

      :host([tool][sizable]) span.title {
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
      }

      div.title-bar span.title {
        flex: 1;
      }

      paint-window-title-bar-button:last-of-type {
        margin-left: 2px;
      }
    `;
  }

  constructor() {
    super();

    this.pointerMoveListener = this.onPointerMove.bind(this);
    this.pointerUpListener = this.onPointerUp.bind(this);
    document.addEventListener('pointermove', this.pointerMoveListener);
    document.addEventListener('pointerup', this.pointerUpListener);
    // A drag that the browser takes over ends as at a release.
    document.addEventListener('pointercancel', this.pointerUpListener);
    // Heard before the owner of the window, which may keep presses of the
    // right button from the title bar.
    this.addEventListener('pointerdown', (event) => this.onTitlePress(event), {
      capture: true,
    });
    this.addEventListener('pointerup', (event) => this.onTitleRelease(event), {
      capture: true,
    });
    this.addEventListener(
      'pointermove',
      (event) => this.onTitleRelease(event),
      { capture: true },
    );
    // The browser's own menu stays away, see leavesMenuToBrowser().
    this.addEventListener('contextmenu', (event) => {
      if (!leavesMenuToBrowser(event.composedPath()[0] as Element)) {
        event.preventDefault();
      }
    });

    this.moveWindow();
  }

  render(): TemplateResult {
    return html`
      <div class="wrapper">
        <div
          class="title-bar"
          @pointerdown="${this.onPointerDown}"
          @contextmenu="${(event: Event) => event.preventDefault()}"
        >
          <slot name="icon"></slot>
          <span class="title">${this.caption}</span>
          ${this.minimize
            ? html`<paint-window-title-bar-button
                minimize
                @click="${() => this.dispatchEvent(new CustomEvent('minimize'))}"
              ></paint-window-title-bar-button>`
            : ''}
          ${this.maximize
            ? html`<paint-window-title-bar-button
                ?maximize="${!this.maximized}"
                ?restore="${this.maximized}"
                @click="${() => this.dispatchEvent(new CustomEvent('maximize'))}"
              ></paint-window-title-bar-button>`
            : ''}
          ${this.help
            ? html`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`
            : ''}
          ${this.close
            ? html`<paint-window-title-bar-button
                close
                ?small="${this.hasAttribute('tool')}"
                ?disabled="${this.closeDisabled}"
                @click="${this.onClose}"
              ></paint-window-title-bar-button>`
            : ''}
        </div>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `;
  }

  /**
   * Tells assistive technology what the window is: a dialog that lies in
   * front of everything else until it is closed, with the caption as its
   * name. The window of a toolbar is none, and a window that says itself
   * what it is, like that of a message box, keeps that.
   *
   * A window with the attribute "modeless" is a dialog that leaves the
   * application usable, as the windows of the help: it is not modal, its
   * question-mark button shows but has no help of its own, and Alt+Space
   * does not open the menu of its title bar from the application.
   */
  connectedCallback(): void {
    super.connectedCallback();
    const modeless = this.hasAttribute('modeless');
    if (this.hasAttribute('help') && !modeless) {
      attachHelp(this);
    }
    if (this.hasAttribute('tool')) {
      return;
    }

    if (!modeless) {
      setDialogWindowShown(this, true);
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'dialog');
    }
    this.setAttribute('aria-modal', String(!modeless));
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (changedProperties.has('caption') && this.hasAttribute('role')) {
      this.setAttribute('aria-label', this.caption);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    detachHelp(this);
    setDialogWindowShown(this, false);

    document.removeEventListener('pointermove', this.pointerMoveListener);
    document.removeEventListener('pointerup', this.pointerUpListener);
    document.removeEventListener('pointercancel', this.pointerUpListener);
  }

  /**
   * Moves the window by its title with the left button.
   *
   * Measured in Windows 95 Paint: the right button pressed on a title and
   * moved moves nothing (the message box, the thumbnail).
   */
  onPointerDown(event: PointerEvent): void {
    if (event.button === 0) {
      // A second finger that takes the title over goes on with the drag.
      this.pressPlace ??= { ...this.position };
      this.mousePosition = { clientX: event.clientX, clientY: event.clientY };
      this.dragPointerId = event.pointerId;
      this.dragPointerType = event.pointerType;
    }
  }

  /**
   * Ends the move of the window by its title with a key, for the keys of
   * its dialog, and returns whether the key did that.
   *
   * Measured in Windows 95 Paint, in Image > Attributes and in Image >
   * Stretch and Skew: Esc while the title is held and moved puts the window
   * back where it lay, and the dialog stays open; the release of the button
   * then does nothing. Held but not moved, Esc does nothing at all: the
   * window stays where it is, and the dialog stays open, and the pointer
   * moved after the release does not move it. A move while the title is
   * still held after Esc moves nothing, as Esc has ended the drag; neither
   * do the release and a move without a button (2 of 2). For the other
   * keys, see dropsKeyOfDrag().
   */
  endDragByKey(event: KeyboardEvent): boolean {
    if (event.key !== 'Escape' || !this.mousePosition || !this.pressPlace) {
      return false;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    this.mousePosition = null;
    this.titleMoved = false;
    this.position = { ...this.pressPlace };
    this.pressPlace = null;
    this.moveWindow();
    return true;
  }

  /**
   * Drops a key while the title is held, for the keys of its dialog, and
   * returns whether it did that; for Esc, see endDragByKey().
   *
   * Measured in Windows 95 Paint, in Image > Attributes, with the title held
   * and not moved: Enter, the space bar, Tab, Alt+I, x, Alt+Space and Alt+F4
   * did nothing at the key or at the release (OK was not pressed, Inches
   * not chosen, nothing typed, no menu), and in Stretch and Skew, Flip and
   * Rotate, Custom Zoom and About Paint, Enter did nothing as well. Moved,
   * Tab and x did nothing and the move went on; Alt+Space did nothing.
   *
   * Not built: Enter ended a move (it is dropped here, and the move goes
   * on); F1 and Shift+F1 showed the help window of the part that has the
   * focus at the release, and once moved at the key, with the window put
   * back (here Shift+F1 shows it at once where the window is, and F1 is
   * left to the browser); Alt+Space, which the menu of the title bar hears
   * first, still opens that menu here. Measured as well, held and not
   * moved: Down, Right, Home, Backspace, Delete and 5 did nothing at the
   * key or at the release, and the window did not follow the pointer
   * afterwards (2 of 2 each). Not measured: the keys other than those read,
   * dropped here.
   */
  dropsKeyOfDrag(event: KeyboardEvent): boolean {
    if (!this.mousePosition || event.key === 'F1') {
      return false;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    return true;
  }

  /**
   * Returns whether an event happened on the title bar, its buttons left
   * out.
   */
  private isOnTitle(event: Event): boolean {
    const path = event.composedPath();
    const title = this.shadowRoot?.querySelector('div.title-bar');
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

  /**
   * Notes a press of the right button on the title, whose release opens the
   * menu of the title bar there, see WindowTitleMenu.releaseTitle().
   *
   * The application's own rule: the menu opens for the right mouse button
   * and a pen's barrel button only. Windows 95 knows no touch, and a touch
   * opens no other menu of the application either.
   */
  private onTitlePress(event: PointerEvent): void {
    if (event.button === 2 && this.isOnTitle(event)) {
      getTitleMenu(this)?.pressTitle(this);
    }
  }

  /**
   * Opens the menu of the title bar at the release of the right button on
   * the title, see WindowTitleMenu.releaseTitle().
   *
   * Measured in Windows 95 Paint (2 of 2 each order): on the title of the
   * thumbnail, the left button pressed while the right one is held does
   * nothing, and the menu opens at the release of the right button, also
   * while the left one is still held; moved off the thumbnail before the
   * releases, no menu opens. Not measured: the titles of the other windows,
   * which take the same rule here.
   */
  private onTitleRelease(event: PointerEvent): void {
    if (isRightButtonRelease(event) && this.isOnTitle(event)) {
      getTitleMenu(this)?.releaseTitle(this, {
        x: event.clientX,
        y: event.clientY,
      });
    }
  }

  /**
   * Opens the menu of the title bar at a point, as a press and release of
   * the right button on the title do, for the help of a dialog, which
   * catches the press and the release itself, see getHelpStep().
   */
  openTitleMenuAt(point: Point): void {
    const menu = getTitleMenu(this);
    menu?.pressTitle(this);
    menu?.releaseTitle(this, point);
  }

  /**
   * Returns where the window lies on the page.
   */
  getPlace(): Point {
    return this.mover?.getPlace() ?? { ...this.position };
  }

  /**
   * Returns where the window lies, or, while its title is dragged, where it
   * lay before: a drag that has not ended has not placed it yet. A drag
   * that the browser cancels ends as at a release, see onPointerUp(), and
   * leaves the window where it was dragged to.
   */
  getRestingPlace(): Point {
    return this.mousePosition && this.pressPlace
      ? { ...this.pressPlace }
      : this.getPlace();
  }

  /**
   * Moves the window to a place of the page, while it is moved from the
   * menu of its title bar: itself, or by its owner, see mover. Done tells
   * that the move has ended.
   */
  setPlace(place: Point, done: boolean): void {
    if (this.mover) {
      this.mover.setPlace(place, done);
      return;
    }
    this.position = { ...place };
    this.moveWindow();
  }

  /**
   * Moves the window with the pointer while its title is held. The pointer
   * is taken to stop at the edge of the application's part of the view, see
   * stopAtPageEdge() and getAppRoom(), as at the screen's edge in Windows 95.
   * The window stays where it is until the pointer leaves the box around the
   * press, see leavesTitleDragBox(), and then jumps to follow it.
   */
  onPointerMove({
    clientX,
    clientY,
    pointerId,
  }: Pick<PointerEvent, 'clientX' | 'clientY' | 'pointerId'>): void {
    if (this.mousePosition && pointerId === this.dragPointerId) {
      ({ x: clientX, y: clientY } = stopAtPageEdge(
        { x: clientX, y: clientY },
        getAppRoom(this),
      ));
      if (!this.titleMoved && !this.startTitleMove(clientX, clientY)) {
        return;
      }
      const deltaX = clientX - this.mousePosition.clientX;
      const deltaY = clientY - this.mousePosition.clientY;
      this.position.x = this.position.x + deltaX;
      this.position.y = this.position.y + deltaY;
      this.mousePosition = { clientX, clientY };
      this.moveWindow();
    }
  }

  /**
   * Tells whether the first move of a title drag moves the window: not while
   * the pointer stays in the box around the press, see leavesTitleDragBox(),
   * and not when the window's owner keeps it from moving.
   *
   * The owner hears of that first move with a "title-drag-start" event,
   * whose detail holds the place the move puts the window at and the kind
   * of the pointer; when it cancels the event, the drag ends and the window
   * stays where it lay at the press, see endTitleDrag(). A "title-drag-end"
   * event tells when a drag that moved the window ends.
   */
  private startTitleMove(clientX: number, clientY: number): boolean {
    const press = this.mousePosition;
    if (
      !press ||
      !leavesTitleDragBox(
        { x: press.clientX, y: press.clientY },
        { x: clientX, y: clientY },
      )
    ) {
      return false;
    }
    const place = {
      x: this.position.x + clientX - press.clientX,
      y: this.position.y + clientY - press.clientY,
    };
    const started = new CustomEvent('title-drag-start', {
      cancelable: true,
      detail: { place, pointerType: this.dragPointerType },
    });
    if (!this.dispatchEvent(started)) {
      this.endTitleDrag(true);
      return false;
    }
    this.titleMoved = true;
    return true;
  }

  onPointerUp({ pointerId }: Pick<PointerEvent, 'pointerId'>): void {
    if (pointerId === this.dragPointerId) {
      const moved = this.titleMoved;
      this.mousePosition = null;
      this.titleMoved = false;
      this.dragPointerId = undefined;
      this.pressPlace = null;
      if (moved) {
        this.dispatchEvent(new CustomEvent('title-drag-end'));
      }
    }
  }

  /**
   * Returns the pointer that holds the title, while it is held.
   */
  getTitlePointer(): number | undefined {
    return this.mousePosition ? this.dragPointerId : undefined;
  }

  /**
   * Ends the move of the window by its title, if it is held: with the
   * window put back where it lay when the title was taken, or left where
   * it was moved to. Returns whether the title was held. The pointer then
   * moves the window no more, and its release does nothing.
   */
  endTitleDrag(back: boolean): boolean {
    if (!this.mousePosition || !this.pressPlace) {
      return false;
    }
    if (back) {
      this.position = { ...this.pressPlace };
      this.moveWindow();
    }
    this.mousePosition = null;
    this.titleMoved = false;
    this.dragPointerId = undefined;
    this.pressPlace = null;
    return true;
  }

  moveWindow(): void {
    this.style.transform = `translate(${this.position.x}px, ${this.position.y}px)`;
  }

  onClose(): void {
    if (this.closeDisabled) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent('close', { bubbles: true, composed: true }),
    );
  }
}
