import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import {
  getActiveApp,
  isActiveApp,
  onActiveAppChange,
} from '../../helpers/active-app';
import { getAppRoom } from '../../helpers/app-room';
import { isDialogOpen } from '../../helpers/dialog';
import { moveTitleMenuWaiting } from '../../helpers/dialog-key-controller';
import { getFocusedElement } from '../../helpers/get-focused-element';
import { inlineStyle } from '../../helpers/inline-style';
import { getFocusRoot, getOwnApp } from '../../helpers/own-app';
import {
  getKeyMenuPlace,
  getMoveCursor,
  getMoveStep,
  getSizeCursor,
  getSizeStep,
  getTitleMenuEntries,
  getWaitingKeyStep,
  isTitleMenuKey,
  leavesMenuWaiting,
  type MoveState,
  type SizeState,
  startMove,
  startSize,
  type TitleCommand,
  type TitleMenuOpener,
  type TitleModeEnd,
  type TitleModeInput,
} from '../../helpers/title-menu';
import { resizeThumbnailWindow } from '../../helpers/thumbnail';
import type { MenuEntry } from '../../models/menu';
import type { Point } from '../../models/point';
import type { Box } from '../../models/selection';
import type { Menu } from '../menu';
import type { MenuBar } from '../menu-bar';
import type { Window } from './window';
import '../context-menu';

/**
 * A window moved from its menu: where it lay, and where the point that holds
 * it lay then, see startMove().
 */
interface Moving {
  window: Window;
  from: Point;
  holdFrom: Point;
  state: MoveState;
}

/**
 * A window sized from its menu: its box before, see startSize().
 */
interface Sizing {
  window: Window;
  from?: Box;
  state: SizeState;
}

/**
 * Returns the box of a window's title bar on the page.
 */
const getTitleBox = (window: Window): Box => {
  const rect =
    window.shadowRoot
      ?.querySelector('div.title-bar')
      ?.getBoundingClientRect() ?? new DOMRect();
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
};

/**
 * The menu of a window's title bar, with Move, Size and Close, see
 * getTitleMenuEntries(), and what its entries do: the layer that catches
 * the mouse while a window is moved or sized with the keys. It lies above
 * everything else of the application, the dialogs included. There is one
 * for the whole application: one menu shows at a time.
 *
 * The right button released on a title opens the menu there, see
 * Window; Alt+Space opens it for the dialog in front, see
 * getKeyMenuPlace().
 */
@customElement('paint-window-title-menu')
export class WindowTitleMenu extends LitElement {
  @state() private menuPosition?: Point;
  @state() private highlight = -1;
  @state() private moving?: Moving;
  @state() private sizing?: Sizing;
  /**
   * The window whose menu is open.
   */
  private target?: Window;
  private opener: TitleMenuOpener = 'pointer';
  /**
   * The window whose menu waits for the next key, see leavesMenuWaiting().
   */
  private waitingWindow?: Window;

  private get waiting(): Window | undefined {
    return this.waitingWindow;
  }

  /**
   * The dialog of the window counts as waiting meanwhile, see
   * moveTitleMenuWaiting().
   */
  private set waiting(window: Window | undefined) {
    moveTitleMenuWaiting(this.waitingWindow, window);
    this.waitingWindow = window;
  }

  /**
   * The window on whose title the right button was pressed, see
   * pressTitle().
   */
  private pressed?: Window;
  /**
   * What had the focus before the menu took it.
   */
  private focusBefore: Element | null = null;

  static get styles(): CSSResultGroup {
    return css`
      :host {
        position: fixed;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 2);
        pointer-events: none;
      }

      div.catcher {
        position: fixed;
        inset: 0;
        pointer-events: auto;
        touch-action: none;
      }

      paint-context-menu {
        pointer-events: auto;
      }
    `;
  }

  /**
   * Leaves the menu and its modes when the application stops being active
   * other than by a press, which the layer follows anyway, see Activity.
   */
  private stopFollowingActivity?: () => void;

  constructor() {
    super();
    // Measured in Windows 95 Paint: the status bar keeps its text while the
    // menu is open and its entries are highlighted.
    this.addEventListener('set-help-text', (event) => event.stopPropagation());
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.stopFollowingActivity = onActiveAppChange((kind) => {
      if (kind !== 'press' && !isActiveApp(this)) {
        this.leave();
      }
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopFollowingActivity?.();
  }

  /**
   * Takes a move or a change of size by the keys back, closes the menu and
   * ends its waiting, as Esc would.
   */
  private leave(): void {
    if (this.moving || this.sizing) {
      this.follow({ type: 'key', key: 'Escape' });
    }
    this.onMenuClosed();
    this.waiting = undefined;
  }

  render(): TemplateResult {
    const window = this.target;
    const entries = window ? this.getEntries(window) : [];
    return html`${this.renderCatcher()}
      <paint-context-menu
        showShortcuts
        .label="${window?.caption ?? ''}"
        .entries="${entries}"
        .position="${this.menuPosition}"
        .highlight="${this.highlight}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`;
  }

  /**
   * Catches the mouse while a window is moved or sized from its menu.
   */
  private renderCatcher(): TemplateResult {
    const { moving, sizing } = this;
    if (!moving && !sizing) {
      return html``;
    }
    const cursor = moving
      ? getMoveCursor(moving.state)
      : getSizeCursor((sizing as Sizing).state);
    return html`<div
      class="catcher"
      style="${inlineStyle({ cursor })}"
      @pointermove="${(event: PointerEvent) =>
        this.follow({ type: 'move', point: pointOf(event) })}"
      @pointerdown="${(event: PointerEvent) => {
        event.preventDefault();
        this.follow({ type: 'press' });
      }}"
      @contextmenu="${(event: Event) => event.preventDefault()}"
    ></div>`;
  }

  /**
   * Returns the entries of a window's menu.
   */
  private getEntries(window: Window): MenuEntry[] {
    const hasSize =
      window.hasAttribute('tool') &&
      (window.hasAttribute('sizable') || window.hasAttribute('bar'));
    return getTitleMenuEntries(hasSize, !window.closeDisabled).map(
      ({ command, caption, mnemonic, shortcut, isDefault }) => ({
        caption,
        mnemonic,
        shortcut,
        isDefault,
        helpText: '',
        instance: { execute: () => this.run(window, command) },
      }),
    );
  }

  /**
   * Notes that the right button was pressed on a window's title: its
   * release on the same title opens the menu.
   */
  pressTitle(window: Window): void {
    this.pressed = window;
  }

  /**
   * Opens the menu of a window's title bar where the right button was
   * released on it, if it was pressed there as well.
   *
   * Measured in Windows 95 Paint: the menu opens at the release, with its
   * upper left corner at the pointer, also after a move along the title
   * (pressed at (290, 208), released at (330, 208)). Pressed on the title,
   * moved off it and released, nothing opens and nothing moves.
   */
  releaseTitle(window: Window, point: Point): void {
    const pressed = this.pressed === window;
    this.pressed = undefined;
    if (pressed) {
      this.open(window, point, 'pointer');
    }
  }

  /**
   * Forgets a press of the right button that was not released on a title.
   */
  forgetPress(): void {
    this.pressed = undefined;
  }

  isOpenFor(window: Window): boolean {
    return !!this.menuPosition && this.target === window;
  }

  /**
   * Opens the menu of a window, with the entry Move highlighted if it is
   * opened by the keys. A menu of the menu bar that is open closes, as for
   * the menu of a selection, but for the menu of a dialog: the bar can be
   * active behind a dialog only where the dialog opened while it was.
   *
   * Measured in Windows 95 Paint with the message about the font size that
   * opened while the bar was active (3 of 3): F10 and Enter opened the
   * message's menu with Move highlighted, and after three Esc, the third
   * closing the message, the bar was active with File highlighted.
   */
  open(window: Window, point: Point, opener: TitleMenuOpener): void {
    const root = this.getRootNode() as ShadowRoot;
    if (!isDialogOpen(this)) {
      root.querySelector<MenuBar>('paint-menu-bar')?.close();
    }
    this.waiting = undefined;
    this.target = window;
    this.opener = opener;
    this.highlight = opener === 'key' ? 0 : -1;
    this.focusBefore = getFocusedElement(getFocusRoot(this));
    this.menuPosition = { ...point };
  }

  /**
   * Opens the menu of a window with the keys, below its title bar's left
   * end, see getKeyMenuPlace().
   */
  openByKey(window: Window): void {
    this.open(window, getKeyMenuPlace(getTitleBox(window)), 'key');
  }

  /**
   * Carries out a key, heard before anything else of the application, and
   * returns whether the key belongs to the menu or to its modes.
   */
  handleKey(event: KeyboardEvent): boolean {
    if (this.moving || this.sizing) {
      this.follow({ type: 'key', key: event.key });
      return true;
    }
    if (this.menuPosition) {
      const menu = this.renderRoot
        .querySelector('paint-context-menu')
        ?.shadowRoot?.querySelector<Menu>('paint-menu');
      if (menu?.handleKey(event)) {
        const window = this.target;
        const waits = leavesMenuWaiting(this.opener, event.key);
        this.onMenuClosed();
        this.waiting = waits ? window : undefined;
      }
      return true;
    }
    const waiting = this.waiting;
    if (waiting) {
      const step = getWaitingKeyStep(event.key);
      this.waiting = step === 'wait' ? waiting : undefined;
      if (waiting.isConnected && step === 'reopen') {
        this.openByKey(waiting);
      }
      return waiting.isConnected;
    }
    return false;
  }

  /**
   * Ends the waiting of a menu, see leavesMenuWaiting(), at the press of a
   * mouse button other than the right or the middle one; the press does
   * its work as usual.
   *
   * Measured in Windows 95 Paint, in Image > Attributes: a left click on
   * the dialog's face ended it and did nothing else; a left click on an
   * option button chose it and ended the waiting (the next Esc closed the
   * dialog); a left press on OK pushed it and its release carried OK out.
   * A right click on the dialog's face showed nothing and did NOT end the
   * waiting: the next Esc left the dialog open, the one after closed it.
   * A middle click on the dialog's face did not end it either (two
   * readings), nor did a right click on Width, on Inches or on OK, which
   * opened nothing and chose nothing. Neither did, two rounds each, a
   * right click on the title, on "?" or on Close, nor a middle click on
   * OK, Cancel, Default, Width, Inches or the title. A left click on the
   * title, single or double, ended it without moving the dialog.
   */
  endWaiting(button: number): void {
    if (button !== 1 && button !== 2) {
      this.waiting = undefined;
    }
  }

  /**
   * Closes the menu and gives the focus back to what had it before, unless
   * something else has taken it meanwhile.
   */
  private onMenuClosed(): void {
    if (!this.menuPosition) {
      return;
    }
    this.menuPosition = undefined;
    this.highlight = -1;
    const previous = this.focusBefore;
    this.focusBefore = null;
    if (
      this.matches(':focus-within') &&
      previous instanceof HTMLElement &&
      previous.isConnected
    ) {
      previous.focus({ preventScroll: true });
    }
  }

  /**
   * Carries out an entry of the menu.
   */
  private run(window: Window, command: TitleCommand): void {
    if (command === 'close') {
      window.onClose();
    } else if (command === 'move') {
      const title = getTitleBox(window);
      const holdFrom = {
        x: Math.floor(title.x + title.width / 2),
        y: Math.floor(title.y + title.height / 2),
      };
      this.moving = {
        window,
        from: window.getPlace(),
        holdFrom,
        state: startMove(holdFrom),
      };
    } else {
      this.sizing = {
        window,
        from: window.sizer?.getBox(),
        state: startSize(),
      };
    }
  }

  /**
   * Follows an input while a window is moved or sized from its menu, see
   * getMoveStep() and getSizeStep().
   */
  private follow(input: TitleModeInput): void {
    const { moving, sizing } = this;
    if (moving) {
      const { state, end } = getMoveStep(
        moving.state,
        input,
        getAppRoom(moving.window),
      );
      const { window, from, holdFrom } = moving;
      const place = {
        x: from.x + state.hold.x - holdFrom.x,
        y: from.y + state.hold.y - holdFrom.y,
      };
      window.setPlace(end === 'restore' ? from : place, !!end);
      this.moving = end ? undefined : { ...moving, state };
    } else if (sizing) {
      const { state, end } = getSizeStep(sizing.state, input);
      this.resize(sizing, state, end);
      this.sizing = end ? undefined : { ...sizing, state };
    }
  }

  /**
   * Gives a window that can be resized the size that sizing it from its
   * menu gives, see resizeThumbnailWindow(). The thumbnail is the only one.
   */
  private resize(
    { window, from }: Sizing,
    state: SizeState,
    end?: TitleModeEnd,
  ): void {
    if (from) {
      window.sizer?.setBox(
        end === 'restore'
          ? from
          : resizeThumbnailWindow(from, state.handle, state.by),
        !!end,
      );
    }
  }
}

const pointOf = ({ clientX, clientY }: MouseEvent): Point => ({
  x: clientX,
  y: clientY,
});

/**
 * The windows that are not tool windows, the last one in front: the dialogs
 * and the message boxes, whose menus Alt+Space opens.
 */
const dialogWindows: Window[] = [];

/**
 * Notes that a dialog's or a message box's window shows, or no longer does.
 */
export function setDialogWindowShown(window: Window, shown: boolean): void {
  const index = dialogWindows.indexOf(window);
  if (index >= 0) {
    dialogWindows.splice(index, 1);
  }
  if (shown) {
    dialogWindows.push(window);
  }
}

/**
 * The layers of the menus of the title bars, one in each application.
 */
const layers = new WeakMap<ParentNode, WindowTitleMenu>();

/**
 * The layer that was asked for last, which hears the keys and the mouse.
 */
let layer: WindowTitleMenu | undefined;

/**
 * Returns the layer of the menus of the title bars of the given window's
 * application, which it puts into the application the first time. It goes
 * first among the application's children, so that the dialogs that are
 * added later lie after it. A window outside of every application on the
 * page has none.
 */
export function getTitleMenu(window: Window): WindowTitleMenu | undefined {
  const app = getOwnApp(window)?.shadowRoot;
  if (!app) {
    return undefined;
  }
  let next = layers.get(app);
  if (!next?.isConnected) {
    next = document.createElement('paint-window-title-menu') as WindowTitleMenu;
    app.prepend(next);
    layers.set(app, next);
  }
  layer = next;
  return next;
}

/**
 * Returns the layer that was asked for last, unless its application was
 * taken off the page since.
 */
function getLiveLayer(): WindowTitleMenu | undefined {
  return layer?.isConnected ? layer : undefined;
}

/**
 * Returns the layer of the active application, see Activity, if it has
 * one.
 */
function getActiveLayer(): WindowTitleMenu | undefined {
  const app = getActiveApp()?.shadowRoot;
  const active = app ? layers.get(app) : undefined;
  return active?.isConnected ? active : undefined;
}

/**
 * Whether a key is kept from the dialog and its help: the help of the
 * dialog in front takes Alt+Space while its question mark or a help window
 * shows, see isHelpBusy().
 */
let isHelpBusy: ((window: Window) => boolean) | undefined;

export function setHelpBusyCheck(check: (window: Window) => boolean): void {
  isHelpBusy = check;
}

/**
 * The keys are heard before anything else of the page, the dialogs and
 * their help included: by the open menu, by a window that is moved or
 * sized from it, and by the menu that waits after Esc. Alt+Space opens the
 * menu of the dialog in front. A key's release passes, so that nothing
 * keeps a key as held that was let go meanwhile.
 *
 * Measured in Windows 95 Paint: Alt+Space opens the menu of a dialog and of
 * a message box; the tool windows never take the keys (after a click on
 * the Tools window's title, Alt+Space opened Paint's own menu, which is the
 * browser's window here). With the question mark of the help, Alt+Space did
 * nothing.
 *
 * Only the active application of the page takes them, see Activity: its
 * layer, and the dialog in front of it.
 */
addEventListener(
  'keydown',
  (event) => {
    let handled = getActiveLayer()?.handleKey(event) ?? false;
    const front = [...dialogWindows].reverse().find(isActiveApp);
    if (!handled && isTitleMenuKey(event) && front && !isHelpBusy?.(front)) {
      getTitleMenu(front)?.openByKey(front);
      handled = true;
    }
    if (handled) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

addEventListener(
  'pointerdown',
  (event) => getLiveLayer()?.endWaiting(event.button),
  true,
);
// A release of the right button that no title heard of.
addEventListener('pointerup', (event) => {
  if (event.button === 2) {
    getLiveLayer()?.forgetPress();
  }
});

/**
 * Returns whether the menu of the given window is open, so that a tool
 * window stays active meanwhile. Measured in Windows 95 Paint: the
 * thumbnail's and the Fonts window's titles stay navy while it is open.
 */
export function isTitleMenuOpenFor(window: Window | undefined): boolean {
  const app = getOwnApp(window ?? null)?.shadowRoot;
  return !!window && !!app && !!layers.get(app)?.isOpenFor(window);
}
