import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { isActiveApp, onActiveAppChange } from '../helpers/active-app';
import { getKeyPath, listenToPagePointer } from '../helpers/app-presses';
import { isDialogOpen } from '../helpers/dialog';
import { getFocusedElement } from '../helpers/get-focused-element';
import { isPointerHeld } from '../helpers/is-pointer-held';
import { hasFocusInApp } from '../helpers/own-app';
import {
  blurMenuBar,
  clickMenuBarEntry,
  enterMenuBarItem,
  enterSubMenuWindow,
  getMenuBarHelpText,
  getMenuBarKeyStep,
  getOutsidePress,
  highlightMenuBarEntry,
  isMenuBarActive,
  leaveMenuBarEntry,
  leaveSubMenuEntryForFrame,
  MENU_BAR_OFF,
  type MenuBarState,
  type MenuBarStep,
  passSubMenuDelay,
  pressMenuBarItem,
  pressOutsideMenuBar,
  reachMenuBarSeparator,
  endMenuBarPointer,
  releaseMenuBarEntry,
  releaseMenuBarItem,
  releaseOutsideMenuBar,
  SUB_MENU_DELAY,
  takesHelpText,
} from '../helpers/menu-bar';
import {
  blockNextClick,
  followsReleaseWithClick,
} from '../helpers/block-next-click';
import { isMenuEntryEnabled } from '../helpers/menu-keys';
import { renderMnemonic } from '../helpers/render-mnemonic';
import type { MenuEntry } from '../models/menu';
import { isContextMenuOpen } from './context-menu';
import type { Menu, MenuPointerDetail } from './menu';
import { isFromHelp } from '../helpers/help-keys';

/**
 * Returns whether a key's target is a field that takes typed text.
 */
const isTextField = (target: EventTarget | undefined): boolean =>
  target instanceof HTMLTextAreaElement ||
  (target instanceof HTMLInputElement &&
    !['button', 'checkbox', 'radio'].includes(target.type)) ||
  (target instanceof HTMLElement && target.isContentEditable);

/**
 * The menu bar with the application's menus: what the mouse, the keys and
 * the pointer of a touch screen do with it follows the rules of
 * src/helpers/menu-bar.ts, measured in Windows 95 Paint.
 *
 * The keys are heard on the whole page, before anything else of the
 * application: while the bar is active they all belong to it, the
 * shortcuts of the menus included. While it is not active, only Alt, F10
 * and Alt with a letter are taken, and only when the application is the
 * active one of the page (see Activity), nothing of the page outside of
 * the application has the focus, no dialog shows, no other menu is open
 * and no mouse button is held in the picture. A press anywhere on the page
 * outside of the bar closes it.
 *
 * The application's own rules, where a browser has no Windows 95 to follow:
 * a touch screen works the bar like the mouse, a finger that slides from
 * an item along the bar or into a menu moving the pointer, and a tap on an
 * entry with a sub menu opens it at once, as a click does. Alt with a key
 * that types a character into a text field (the Option key of a Mac) is
 * left to the field.
 *
 * Measured in Windows 95 Paint: Alt+V with the menu of a selection open
 * closes that menu and opens View. Alt+F4 while the bar is active, with
 * the picture unchanged, quits Paint (2 of 2): Alt ends the bar at its
 * press, so F4 then quits as with the bar not active. Not measured: the
 * same with a changed picture.
 */
@customElement('paint-menu-bar')
export class MenuBar extends LitElement {
  @property({ attribute: false }) entries: MenuEntry[] = [];
  @property({ attribute: false }) drawingContext = DRAWING_CONTEXT;
  @state() private state: MenuBarState = MENU_BAR_OFF;
  @query('paint-menu') private readonly menu?: Menu;
  /**
   * The timer of the sub menus, see SUB_MENU_DELAY.
   */
  private subMenuTimer?: ReturnType<typeof setTimeout>;
  /**
   * Whether the left button was pressed on the bar or one of its menus and
   * has not been released yet.
   */
  private heldFromBar = false;
  /**
   * Whether the menu that shows was opened by the pointer, see
   * Menu.byPointer.
   */
  private openedByPointer = false;
  /**
   * Whether the press of the right button that the bar kept from the rest
   * of the application is still to be kept from the browser's own menu.
   */
  private keepsContextMenu = false;
  /**
   * Where the pointer rests while the keys show a menu under it, see
   * isResting().
   */
  private resting?: { at?: string };
  /**
   * Where the pointer was at its last move on the page, see isResting().
   */
  private pointerAt?: string;
  /**
   * What had the focus before a menu opened and took it.
   */
  private focusBefore: Element | null = null;
  /**
   * The text the bar last gave the status bar.
   */
  private helpText?: string;
  /**
   * The key that ended the active bar without choosing an entry, until the
   * bar has told that it is no longer active, see endingKey.
   */
  private endKey?: string;

  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKey(event, 'down');
  private readonly keyUpListener = (event: KeyboardEvent): void =>
    this.onKey(event, 'up');
  private readonly pointerDownListener = (
    event: PointerEvent,
    late: boolean,
  ): void => this.onPagePointerDown(event, late);
  private readonly pointerUpListener = (event: PointerEvent): void =>
    this.onPagePointerUp(event);
  private readonly pointerMoveListener = (event: PointerEvent): void => {
    this.pointerAt = `${event.clientX},${event.clientY}`;
  };
  private readonly pointerCancelListener = (): void => this.onPointerEnd();
  private readonly contextMenuListener = (event: Event): void =>
    this.onPageContextMenu(event);
  private readonly resizeListener = (): void => this.close();
  private readonly blurListener = (): void => this.onWindowBlur();
  /**
   * The bar closes when its application stops being active other than by
   * a press, which closes it anyway, see Activity.
   */
  private stopFollowingActivity?: () => void;
  /**
   * Stops hearing the presses and releases of the page.
   */
  private stopListeningToPointer: (() => void)[] = [];
  private readonly visibilityListener = (): void => {
    if (document.hidden) {
      this.onWindowBlur();
    }
  };

  static get styles(): CSSResultGroup {
    return css`
      /* A larger font makes the bar higher (the app's own). */
      :host {
        background-color: var(--button-face);
        display: flex;
        flex-shrink: 0;
        min-height: 20px;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }

      ul {
        list-style-type: none;
        display: flex;
        margin: 0;
        padding: 1px 0;
      }

      li {
        padding: 1px 6px;
        position: relative;
      }

      /*
       * Measured in Windows 95 Paint: the item whose menu is open, and the
       * one that the keys mark, are navy with white text; an item under the
       * pointer shows nothing while the bar is not active.
       */
      li.active {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `;
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Before anything else of the application hears of a key or a press.
    window.addEventListener('keydown', this.keyDownListener, true);
    window.addEventListener('keyup', this.keyUpListener, true);
    // Also where the application lies in a closed shadow root, whose
    // presses the page cannot place.
    this.stopListeningToPointer = [
      listenToPagePointer(this, 'pointerdown', this.pointerDownListener),
      listenToPagePointer(this, 'pointerup', this.pointerUpListener),
    ];
    window.addEventListener('pointermove', this.pointerMoveListener, {
      capture: true,
      passive: true,
    });
    window.addEventListener('pointercancel', this.pointerCancelListener, true);
    window.addEventListener('contextmenu', this.contextMenuListener, true);
    // As the other menus: a menu that might no longer be seen as a whole
    // closes when the browser's window changes its size. Not measured.
    window.addEventListener('resize', this.resizeListener);
    window.addEventListener('blur', this.blurListener);
    document.addEventListener('visibilitychange', this.visibilityListener);
    this.stopFollowingActivity = onActiveAppChange((kind) => {
      if (kind !== 'press' && !isActiveApp(this)) {
        this.close();
      }
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.keyDownListener, true);
    window.removeEventListener('keyup', this.keyUpListener, true);
    this.stopListeningToPointer.forEach((stop) => stop());
    window.removeEventListener('pointermove', this.pointerMoveListener, true);
    window.removeEventListener(
      'pointercancel',
      this.pointerCancelListener,
      true,
    );
    window.removeEventListener('contextmenu', this.contextMenuListener, true);
    window.removeEventListener('resize', this.resizeListener);
    window.removeEventListener('blur', this.blurListener);
    document.removeEventListener('visibilitychange', this.visibilityListener);
    this.stopFollowingActivity?.();
    clearTimeout(this.subMenuTimer);
  }

  render(): TemplateResult {
    const { state } = this;
    return html`
      <ul
        role="menubar"
        @contextmenu="${(event: Event) => event.preventDefault()}"
        @menu-pointer="${(event: CustomEvent<MenuPointerDetail>) =>
          this.onMenuPointer(event.detail)}"
      >
        ${this.entries.map(
          (entry, index) => html`
            <li
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded="${state.open && state.item === index}"
              class="${state.item === index ? 'active' : ''}"
              @pointerdown="${(event: PointerEvent) =>
                this.onItemPointerDown(event, index)}"
              @pointerup="${(event: PointerEvent) =>
                this.onItemPointerUp(event)}"
              @pointermove="${(event: PointerEvent) =>
                this.onItemChord(event, index)}"
              @pointerenter="${(event: PointerEvent) =>
                this.onItemEnter(event, index)}"
              @mousedown="${(event: MouseEvent) => event.preventDefault()}"
            >
              ${renderMnemonic(entry.caption, entry.mnemonic)}
              ${
                state.open && state.item === index
                  ? html`<paint-menu
                      controlled
                      fitsPage
                      ?byPointer="${this.openedByPointer}"
                      .label="${entry.caption}"
                      .entries="${entry.entries ?? []}"
                      .drawingContext="${this.drawingContext}"
                      .highlighted="${state.highlight}"
                      .openSubmenu="${state.sub}"
                      .subHighlighted="${state.subHighlight}"
                    ></paint-menu>`
                  : ''
              }
            </li>
          `,
        )}
      </ul>
    `;
  }

  updated(changedProperties: Map<string, unknown>): void {
    const before = changedProperties.get('state') as MenuBarState | undefined;
    if (!before) {
      return;
    }
    const { state } = this;
    const opened = state.open && (!before.open || before.item !== state.item);
    if (opened) {
      void this.takeFocus(before.item < 0 || !before.open);
    }
    // The bar's text goes first: a tool under the pointer whose tip shows
    // as the bar ends puts its own text over it, see ToolButtonHint.
    const helpText = getMenuBarHelpText(state, this.entries);
    if (isMenuBarActive(before) || isMenuBarActive(state)) {
      if (helpText !== this.helpText || !isMenuBarActive(state)) {
        this.dispatchEvent(
          new CustomEvent('set-help-text', {
            detail: helpText,
            bubbles: true,
            composed: true,
          }),
        );
      }
    }
    this.helpText = helpText;
    if (isMenuBarActive(before) !== isMenuBarActive(state)) {
      this.dispatchEvent(
        new CustomEvent('menu-bar-active', {
          detail: isMenuBarActive(state),
          bubbles: true,
          composed: true,
        }),
      );
      this.endKey = undefined;
    }
  }

  /**
   * Closes the bar and its menus without choosing anything, as when another
   * menu opens.
   */
  close(): void {
    this.setState(MENU_BAR_OFF);
  }

  /**
   * Whether the bar is active, with a menu open or not.
   */
  get active(): boolean {
    return isMenuBarActive(this.state);
  }

  /**
   * The key that has just ended the active bar without choosing an entry,
   * while the bar tells that it is no longer active, see
   * TextToolbarDialog.menuBarActive; otherwise undefined.
   */
  get endingKey(): string | undefined {
    return this.endKey;
  }

  /**
   * Returns whether the status bar takes a text from the given event, see
   * takesHelpText().
   */
  takesHelpText(event: Event): boolean {
    return takesHelpText(this.state, event.composedPath().includes(this));
  }

  private readonly isEnabled = (entry: MenuEntry): boolean =>
    isMenuEntryEnabled(entry, this.drawingContext);

  private setState(state: MenuBarState, byPointer = false): void {
    if (state.open && (!this.state.open || state.item !== this.state.item)) {
      this.openedByPointer = byPointer;
    }
    if (!isMenuBarActive(state) || !state.open) {
      clearTimeout(this.subMenuTimer);
    }
    if (!state.open) {
      this.restoreFocus();
    }
    this.state = state;
  }

  /**
   * Shows the state that the pointer brings on the bar's titles: a menu it
   * opens counts as opened by the pointer, see Menu.byPointer, also one that
   * it opens by entering a title while a menu opened by keys shows (not
   * measured).
   */
  private setStateByPointer(state: MenuBarState): void {
    this.setState(state, true);
  }

  /**
   * Takes a step and carries out the entry it chooses, once the bar is
   * closed and the focus is given back.
   */
  private apply({ state, choose }: MenuBarStep): void {
    this.setState(state);
    const execute = choose?.instance?.execute;
    if (choose && execute && this.isEnabled(choose)) {
      this.dispatchEvent(
        new CustomEvent('invoke-action', {
          detail: execute.bind(choose.instance),
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  /**
   * Takes the step of a release of the button. If it closed the menu, by
   * choosing an entry or not, and a click follows such a release of this
   * kind of pointer, that click is kept from what lay below the menu, see
   * blockNextClick().
   */
  private release(step: MenuBarStep | MenuBarState, pointerType: string): void {
    const wasOpen = this.state.open;
    this.apply('state' in step ? step : { state: step });
    if (wasOpen && !this.state.open && followsReleaseWithClick(pointerType)) {
      blockNextClick();
    }
  }

  /**
   * What the bar does when the browser's window loses the focus or the page
   * is hidden, see blurMenuBar().
   */
  private onWindowBlur(): void {
    this.setState(blurMenuBar(this.state));
  }

  /**
   * Starts the delay of the sub menus again, see SUB_MENU_DELAY.
   */
  private restartSubMenuDelay(): void {
    clearTimeout(this.subMenuTimer);
    this.subMenuTimer = setTimeout(() => {
      this.setState(passSubMenuDelay(this.state, this.entries));
    }, SUB_MENU_DELAY);
  }

  /**
   * Takes the bar after the pointer has left an entry: a sub menu that
   * still shows without its entry highlighted closes once the delay has
   * passed, see leaveMenuBarEntry().
   */
  private leaveEntry(state: MenuBarState): void {
    this.setState(state);
    if (state.sub >= 0 && state.highlight !== state.sub) {
      this.restartSubMenuDelay();
    }
  }

  private onItemPointerDown(event: PointerEvent, item: number): void {
    if (!this.isOnItem(event) || isDialogOpen(this)) {
      return;
    }
    // A finger or a pen would keep the pointer to the item it touched.
    const target = event.target as Element;
    if (target.hasPointerCapture?.(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
    this.resting = undefined;
    if (event.button === 0) {
      this.heldFromBar = true;
      this.setStateByPointer(
        pressMenuBarItem(
          this.state,
          this.entries,
          item,
          event.timeStamp,
          event.pointerType,
          { x: event.clientX, y: event.clientY },
        ),
      );
    }
  }

  /**
   * Takes a press or a release of the left button while another button of
   * the mouse is held, which the browser tells as a move with the left
   * button as the one that changed, as a press or a release on the item.
   *
   * Measured in Windows 95 Paint (2 of 2): with the middle button held, a
   * left click on the title of the Image menu opened the menu, and it
   * stayed open after the release of the middle button. Not measured: the
   * right button held, which here does the same.
   */
  private onItemChord(event: PointerEvent, item: number): void {
    if (event.button !== 0) {
      return;
    }
    if ((event.buttons & 1) !== 0) {
      this.onItemPointerDown(event, item);
    } else {
      this.onItemPointerUp(event);
    }
  }

  private onItemPointerUp(event: PointerEvent): void {
    if (this.isOnItem(event) && event.button === 0) {
      this.release(releaseMenuBarItem(this.state), event.pointerType);
    }
  }

  private onItemEnter(event: PointerEvent, item: number): void {
    this.setStateByPointer(
      enterMenuBarItem(this.state, this.entries, item, event.pointerType),
    );
  }

  /**
   * What the pointer does on an entry of the open menu or its sub menu.
   */
  private onMenuPointer(detail: MenuPointerDetail): void {
    if (this.isResting(detail)) {
      return;
    }
    const { type, level, index, button, pointerType } = detail;
    const { state, entries } = this;
    if (type === 'highlight') {
      const [next, restart] = highlightMenuBarEntry(state, level, index);
      this.setState(next);
      if (restart) {
        this.restartSubMenuDelay();
      }
    } else if (type === 'leave' || (type === 'leave-frame' && !level)) {
      this.leaveEntry(leaveMenuBarEntry(state, level, type !== 'leave'));
    } else if (type === 'leave-frame') {
      this.setState(leaveSubMenuEntryForFrame(state));
    } else if (type === 'enter') {
      this.setState(enterSubMenuWindow(state));
    } else if (type === 'separator') {
      this.setState(reachMenuBarSeparator(state, index));
    } else if (type === 'click' && level === 0) {
      this.setState(clickMenuBarEntry(state, entries, index));
    } else if (type === 'release' && button === 0) {
      this.release(
        releaseMenuBarEntry(state, entries, level, index, this.isEnabled),
        pointerType,
      );
    }
  }

  /**
   * Returns whether the pointer only rests where the keys have just shown a
   * menu. A browser tells of the entry that comes to lie under a pointer
   * that does not move; the screen of Windows 95 does not, so the entry the
   * keys highlight stays highlighted until the pointer moves. Measured in
   * Windows 95 Paint, with the pointer resting on the separator of View's
   * menu and the menu opened by Alt, V, by Alt+V and by F10, Right, Right,
   * Down: Tool Box stays highlighted until the first move by one pixel,
   * which takes the highlight away; Down then highlights Zoom without
   * opening its sub menu (two runs of each).
   */
  private isResting({ type, clientX, clientY }: MenuPointerDetail): boolean {
    const { resting } = this;
    if (!resting || type === 'release' || type === 'click') {
      this.resting = undefined;
      return false;
    }
    const at = `${clientX},${clientY}`;
    if (resting.at === undefined || at === resting.at) {
      resting.at = at;
      return true;
    }
    this.resting = undefined;
    return false;
  }

  /**
   * Returns whether an event of an item is meant for the item itself, not
   * for its open menu, which lies inside of it. A browser can give a touch
   * on the item to the menu nearby: what counts then is the touched point.
   */
  private isOnItem(event: PointerEvent): boolean {
    const { menu } = this;
    if (!menu || !event.composedPath().includes(menu)) {
      return true;
    }
    const item = event.currentTarget as Element;
    const isIn = (rect: DOMRect): boolean =>
      event.clientX >= rect.left &&
      event.clientX < rect.right &&
      event.clientY >= rect.top &&
      event.clientY < rect.bottom;
    return (
      isIn(item.getBoundingClientRect()) && !isIn(menu.getBoundingClientRect())
    );
  }

  /**
   * Returns whether an event comes from an item of the bar or from its open
   * menu, which lies inside of its item. The bar's free part right of its
   * items counts as outside. Measured in Windows 95 Paint: a press there
   * with a menu open closes the menu and ends the active bar at the press,
   * the release changes nothing (2 of 2), as a press elsewhere does.
   */
  private isOnBar(event: Event): boolean {
    const items = new Set<EventTarget>(this.shadowRoot?.querySelectorAll('li'));
    return event.composedPath().some((target) => items.has(target));
  }

  /**
   * Takes a press anywhere on the page, see listenToPagePointer(). Where
   * the application lies in a closed shadow root, a press in it is heard
   * from the application itself, after the listeners of the page and of
   * the application on the window and the document have heard it: a press
   * that the bar keeps from the rest of the application reaches those, as
   * it does not elsewhere. A press beside it in that root is heard only
   * once it has gone through the page (late): the bar can no longer keep
   * it from anything, and the request for the browser's menu that comes
   * with it has passed as well where the system asks at the press (macOS);
   * where it asks at the release, the open menu has closed by then. It
   * changes the bar as any press outside.
   */
  private onPagePointerDown(event: PointerEvent, late: boolean): void {
    // A dialog that opened while the bar is active takes the presses, see
    // onKey(). Measured in Windows 95 Paint (3 of 3): after the message
    // answered with a click on OK the bar is active as after Enter.
    if (isMenuBarActive(this.state) && isDialogOpen(this)) {
      return;
    }
    if (this.isOnBar(event)) {
      this.heldFromBar = event.button === 0;
      return;
    }
    const inApp = event.composedPath().includes(this.getApp());
    const press = getOutsidePress(this.state, event.button, inApp, late);
    if (press === 'keep') {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.keepsContextMenu = true;
    } else if (press === 'press') {
      this.setState(pressOutsideMenuBar(this.state, event.button, inApp));
    }
  }

  private onPagePointerUp(event: PointerEvent): void {
    this.onPointerEnd();
    if (this.heldFromBar && !this.isOnBar(event)) {
      this.release(releaseOutsideMenuBar(this.state), event.pointerType);
    }
    if (event.button === 0) {
      this.heldFromBar = false;
    }
  }

  /**
   * A pointer was lifted or its touch was called off, anywhere on the page,
   * see endMenuBarPointer(). The page hears it before the bar's own items.
   */
  private onPointerEnd(): void {
    const state = endMenuBarPointer(this.state);
    if (state !== this.state) {
      this.state = state;
    }
  }

  /**
   * Keeps the browser's own menu away while a menu is open, and for the
   * press of the right button that the bar kept from the application.
   */
  private onPageContextMenu(event: Event): void {
    if (this.state.open || this.keepsContextMenu) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    this.keepsContextMenu = false;
  }

  /**
   * Returns whether a key of the page may make the bar active or open one
   * of its menus while it is not active.
   */
  private mayTakeKey(event: KeyboardEvent): boolean {
    if (
      !isActiveApp(this) ||
      isDialogOpen(this) ||
      isContextMenuOpen() ||
      isPointerHeld(this.drawingContext) ||
      event.isComposing ||
      isFromHelp(event)
    ) {
      return false;
    }
    const app = this.getApp();
    const path = getKeyPath(app, event.composedPath(), this.getFocusInApp());
    const target = path[0];
    const isOwn = path.includes(app);
    const isPage =
      target === window ||
      target === document ||
      target === document.body ||
      target === document.documentElement;
    // A key of the bare page belongs to the active application.
    if (!isOwn && !isPage) {
      return false;
    }
    // A field may keep Alt with a letter, see ComboBox.keepsAltLetters.
    const keepsLetter = (node: EventTarget): boolean =>
      !!(node as { keepsAltLetters?: boolean }).keepsAltLetters;
    if (event.altKey && event.key !== 'Alt' && path.some(keepsLetter)) {
      return false;
    }
    // The application's own: Alt with a key that types a character into a
    // field, as the Option key of a Mac does (Option+E is a dead key, Option+V
    // types "√"), is left to the field that has the focus. Anywhere else the
    // place of the key counts, see getMenuBarItem().
    const typesCharacter =
      event.key === 'Dead' ||
      (event.key.length === 1 && !/^[a-z]$/i.test(event.key));
    return !(event.altKey && typesCharacter && isTextField(target));
  }

  /**
   * Returns the element of the application that has the focus, or the
   * application itself where it has it, see hasFocusInApp(); none where
   * the application does not have the focus.
   */
  private getFocusInApp(): Element | null {
    const app = this.getApp();
    if (!hasFocusInApp(app)) {
      return null;
    }
    return (app.shadowRoot && getFocusedElement(app.shadowRoot)) ?? app;
  }

  /**
   * Returns the application this bar belongs to.
   */
  private getApp(): Element {
    return (this.getRootNode() as ShadowRoot).host ?? this;
  }

  private onKey(event: KeyboardEvent, type: 'down' | 'up'): void {
    const before = this.state;
    // Measured in Windows 95 Paint (3 of 3 each): a message that opened
    // while the bar is active takes the keys, Enter or Esc closes it, and
    // after it the bar is active as before with File highlighted, so that
    // V opens View.
    if (isMenuBarActive(before) && isDialogOpen(this)) {
      return;
    }
    if (!isMenuBarActive(before) && !this.mayTakeKey(event)) {
      if (before.armed) {
        this.setState({ ...before, armed: undefined });
      }
      return;
    }
    const step = getMenuBarKeyStep(
      before,
      this.entries,
      event,
      type,
      this.isEnabled,
    );
    if (isMenuBarActive(before) && !isMenuBarActive(step.state)) {
      this.endKey = step.choose ? undefined : event.key;
    }
    this.apply(step);
    const next = step.state;
    if (next.open && (next.item !== before.item || next.sub !== before.sub)) {
      this.resting = { at: this.pointerAt };
    }
    // Measured in Windows 95 Paint: Down from an entry that the pointer
    // moved to while the sub menu of another one still showed highlights
    // the entry with the sub menu, which does not open then, also after the
    // delay: the delay ends with the highlight that a key moves.
    if (next.highlight !== before.highlight || next.item !== before.item) {
      clearTimeout(this.subMenuTimer);
    }
    if (this.takesKey(event, type, before, next)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }

  /**
   * Whether the bar keeps a key from the rest of the page: every key that
   * goes down while the bar is active, the key that makes it active, and
   * F10.
   */
  private takesKey(
    event: KeyboardEvent,
    type: 'down' | 'up',
    before: MenuBarState,
    next: MenuBarState,
  ): boolean {
    if (!isMenuBarActive(before) && isMenuBarActive(next)) {
      return true;
    }
    return type === 'down' && (isMenuBarActive(before) || event.key === 'F10');
  }

  /**
   * Gives the menu that has just opened the focus, so that a screen reader
   * says that a menu has opened and reads out its entries as they are
   * highlighted; the keys reach the bar wherever the focus is. The first
   * menu notes what had the focus before.
   */
  private async takeFocus(first: boolean): Promise<void> {
    if (first) {
      this.focusBefore = getFocusedElement();
    }
    const { menu } = this;
    await menu?.updateComplete;
    if (menu?.isConnected) {
      menu.takeFocus();
    }
  }

  /**
   * Gives the focus back to what had it before a menu opened, unless
   * something else has taken it meanwhile.
   */
  private restoreFocus(): void {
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
}
