import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { keyed } from 'lit/directives/keyed.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { isActiveApp, onActiveAppChange } from '../helpers/active-app';
import { listenToPagePointer } from '../helpers/app-presses';
import { getFocusedElement } from '../helpers/get-focused-element';
import { getFocusRoot } from '../helpers/own-app';
import { inlineStyle } from '../helpers/inline-style';
import { isMenuKeyKeptByRightButton } from '../helpers/menu-keys';
import { keepMenuOnScreen } from '../helpers/selection-menu';
import type { MenuEntry, MenuSeparator } from '../models/menu';
import type { Point } from '../models/point';
import type { Menu } from './menu';

/**
 * The menus of this kind that are open, see isContextMenuOpen().
 */
const openMenus = new Set<ContextMenu>();

/**
 * Returns whether a menu of this kind is open anywhere: the menu of a
 * selection, of a box for a text, of a title bar or "What's This?". One menu
 * shows at a time; the menu bar leaves the keys to it meanwhile.
 */
export function isContextMenuOpen(): boolean {
  return openMenus.size > 0;
}

/**
 * A menu that opens at a place of the window instead of below the menu bar,
 * like the menu of a selection. It is the menu of the menu bar, see
 * paint-menu, with its look, its entries and its keys, and it shows no
 * shortcuts unless it is told to. The application opens it at a place of
 * the window and learns from the event "close-context-menu" that it has
 * closed.
 *
 * Measured in Windows 95 Paint, for the menu of a selection: while it is
 * open, the keys belong to it, see getMenuKeyResult(); the shortcuts of the
 * menus do nothing. A press of either mouse button outside of it closes it,
 * and the press does what it does anyway: a left click next to a selected
 * box lets go of it, a left drag selects a new box, the right button opens
 * the menu again. Choosing an entry closes it.
 */
@customElement('paint-context-menu')
export class ContextMenu extends LitElement {
  @property({ attribute: false }) entries: (MenuEntry | MenuSeparator)[] = [];
  @property({ attribute: false }) drawingContext = DRAWING_CONTEXT;
  /**
   * What the menu is called for those who cannot see it.
   */
  @property() label?: string;
  /**
   * Whether the shortcuts of the entries show, as in the menu of a window's
   * title bar.
   */
  @property({ type: Boolean }) showShortcuts = false;
  /**
   * The entry that is highlighted when the menu opens, or -1 for none.
   */
  @property({ type: Number }) highlight = -1;
  /**
   * Where the menu is meant to open, in pixels of the window, or nothing
   * while it is closed.
   */
  @property({ attribute: false }) position?: Point;
  /**
   * Whether this is the menu of a selection, which follows rules of the
   * mouse buttons that were measured there only: the keys while the right
   * button is held, see isMenuKeyKeptByRightButton(), and the left click
   * while it is held, see Menu.leftClickStopsRightChoice.
   */
  @property({ type: Boolean }) isSelectionMenu = false;
  /**
   * Where the menu lies, once it is known whether it fits there.
   */
  @state() private place?: Point;
  @query('paint-menu') private readonly menu?: Menu;
  /**
   * What had the focus before the menu opened and took it.
   */
  private previousFocus: Element | null = null;
  /**
   * The mouse buttons that the pointer's last event told of as held.
   */
  private heldButtons = 0;

  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKeyDown(event);
  private readonly pointerDownListener = (event: PointerEvent): void =>
    this.onPointerDown(event);
  private readonly buttonsListener = (event: PointerEvent): void =>
    this.followButtons(event);
  private readonly resizeListener = (): void => this.close();
  private stopFollowingActivity?: () => void;
  /**
   * Stops hearing the presses of the page.
   */
  private stopListeningToPresses?: () => void;

  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: contents;
      }
    `;
  }

  constructor() {
    super();
    this.addEventListener('action-executed', () => this.close());
    // The browser's own menu does not show over this one, for example when
    // the right button that opened it is released on it.
    this.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Before anything else of the application hears of a key or a press.
    window.addEventListener('keydown', this.keyDownListener, true);
    // Also where the application lies in a closed shadow root, whose
    // presses the page cannot place.
    this.stopListeningToPresses = listenToPagePointer(
      this,
      'pointerdown',
      this.pointerDownListener,
    );
    window.addEventListener('pointermove', this.buttonsListener, true);
    window.addEventListener('pointerup', this.buttonsListener, true);
    // The window of a browser can change its size while the menu is open,
    // and the menu might no longer lie where it can be seen as a whole. It
    // closes then, as the menus of the system do. Not measured: the screen
    // of Windows 95 keeps its size.
    window.addEventListener('resize', this.resizeListener);
    // A press outside of the menu closes it anyway.
    this.stopFollowingActivity = onActiveAppChange((kind) => {
      if (kind !== 'press' && !isActiveApp(this)) {
        this.close();
      }
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    openMenus.delete(this);
    window.removeEventListener('keydown', this.keyDownListener, true);
    this.stopListeningToPresses?.();
    window.removeEventListener('pointermove', this.buttonsListener, true);
    window.removeEventListener('pointerup', this.buttonsListener, true);
    window.removeEventListener('resize', this.resizeListener);
    this.stopFollowingActivity?.();
  }

  willUpdate(changedProperties: Map<string, unknown>): void {
    if (changedProperties.has('position')) {
      this.place = this.position;
    }
  }

  render(): TemplateResult {
    const place = this.place;
    if (!place) {
      return html``;
    }

    // Every place the menu is opened at gets a menu of its own. A press of
    // the right button that closes the menu and opens it again elsewhere
    // would find the entry still highlighted that a key had highlighted
    // before, and Enter would choose it. Measured in Windows 95 Paint: the
    // menu opens without a highlighted entry.
    const menu = html`<paint-menu
      ?hideShortcuts="${!this.showShortcuts}"
      ?leftClickStopsRightChoice="${this.isSelectionMenu}"
      .highlighted="${this.highlight}"
      .label="${this.label}"
      .entries="${this.entries}"
      .drawingContext="${this.drawingContext}"
      style="${inlineStyle({
        position: 'fixed',
        left: `${place.x}px`,
        top: `${place.y}px`,
      })}"
    ></paint-menu>`;
    return html`${keyed(this.position, menu)}`;
  }

  updated(changedProperties: Map<string, unknown>): void {
    if (this.position) {
      openMenus.add(this);
    } else {
      openMenus.delete(this);
    }
    // A menu that its owner closed without close() keeps nothing of before.
    if (changedProperties.has('position') && !this.position) {
      this.previousFocus = null;
    }
    void this.keepOnScreen();
    if (changedProperties.has('position') && this.position) {
      void this.takeFocus();
    }
  }

  /**
   * Gives the menu that has just opened the focus, so that a screen reader
   * says that a menu has opened and reads out its entries as the keys
   * highlight them. The keys reach the menu wherever the focus is.
   */
  private async takeFocus(): Promise<void> {
    const { menu } = this;
    await menu?.updateComplete;
    if (menu?.isConnected) {
      this.previousFocus = getFocusedElement(getFocusRoot(this));
      menu.takeFocus();
    }
  }

  /**
   * Gives the focus back to what had it before the menu opened, unless
   * something else has taken it meanwhile, like a dialog that an entry of
   * the menu has opened.
   */
  private restoreFocus(): void {
    const previous = this.previousFocus;
    this.previousFocus = null;
    if (
      this.menu?.matches(':focus-within') &&
      previous instanceof HTMLElement &&
      previous.isConnected
    ) {
      previous.focus({ preventScroll: true });
    }
  }

  /**
   * Moves the menu where it can be seen as a whole, see keepMenuOnScreen().
   * Its size is known once its entries are drawn, which happens after this
   * element is drawn, and still before the menu shows.
   */
  private async keepOnScreen(): Promise<void> {
    const { menu } = this;
    await menu?.updateComplete;
    const { position, place } = this;
    if (!menu?.isConnected || !position || !place) {
      return;
    }

    const { width, height } = menu.getBoundingClientRect();
    const newPlace = keepMenuOnScreen(
      position,
      { width, height },
      { width: window.innerWidth, height: window.innerHeight },
    );
    if (newPlace.x !== place.x || newPlace.y !== place.y) {
      this.place = newPlace;
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    // The keys of an application that is not active are the page's, see
    // Activity.
    if (!this.position || !this.menu || !isActiveApp(this)) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();
    if (this.isSelectionMenu && isMenuKeyKeptByRightButton(this.heldButtons)) {
      return;
    }
    if (this.menu.handleKey(event)) {
      this.close();
    }
  }

  /**
   * Notes which mouse buttons are held, see isSelectionMenu.
   */
  private followButtons(event: PointerEvent): void {
    this.heldButtons = event.pointerType === 'mouse' ? event.buttons : 0;
  }

  private onPointerDown(event: PointerEvent): void {
    this.followButtons(event);
    if (
      this.position &&
      this.menu &&
      !event.composedPath().includes(this.menu)
    ) {
      this.close();
    }
  }

  private close(): void {
    if (!this.position) {
      return;
    }

    this.restoreFocus();
    this.dispatchEvent(
      new CustomEvent('set-help-text', { bubbles: true, composed: true }),
    );
    this.dispatchEvent(
      new CustomEvent('close-context-menu', { bubbles: true, composed: true }),
    );
  }
}
