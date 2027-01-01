import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { DIALOG_HELP_TEXTS } from '../../data/dialog-help';
import { listenToPagePointer } from '../../helpers/app-presses';
import { placesOwnWindows } from '../../helpers/app-room';
import {
  blockBrowserClick,
  blockRestOfPress,
} from '../../helpers/block-next-click';
import {
  DEFERRED_CLICK,
  type DialogHelpKey,
  findHelpPart,
  getHelpStep,
  type HelpInput,
  type HelpState,
  type HelpStep,
  type HelpTarget,
  type KeptKey,
  type KeyInput,
  getKeptFieldEdit,
  getKeptText,
  getOpenMenuKeyStep,
  KeyQueue,
  sendKeptKey,
  type SettleView,
  waitsForActivation,
  holdsPress,
  joinBoxes,
  keepsFocusFromMenu,
} from '../../helpers/dialog-help';
import { DIALOG_HELP_PARTS } from '../../helpers/dialog-help-parts';
import { findPassedThrough, PASSED_THROUGH } from '../../helpers/dialog-focus';
import {
  getActiveApp,
  isActiveApp,
  onActiveAppChange,
} from '../../helpers/active-app';
import {
  isWaitingAfterAlt,
  keepsWaiting,
  waitAsAfterAlt,
} from '../../helpers/dialog-key-controller';
import { getFocusedElement } from '../../helpers/get-focused-element';
import { inlineStyle } from '../../helpers/inline-style';
import { getOwnApp, isFocusOutsideOwnApp } from '../../helpers/own-app';
import type { MenuEntry } from '../../models/menu';
import type { Point } from '../../models/point';
import type { Box } from '../../models/selection';
import type { Menu } from '../menu';
import { setHelpBusyCheck } from './title-menu';
import type { Window } from './window';
import '../context-menu';
import './help-window';

/**
 * A part of a dialog with its help text's key and its box on the page.
 */
interface ShownPart {
  key: DialogHelpKey;
  box: Box;
}

const toBox = ({ left, top, width, height }: DOMRect): Box => ({
  x: left,
  y: top,
  width,
  height,
});

const inside = ({ x, y }: Point, box: DOMRect): boolean =>
  x >= box.left && x < box.right && y >= box.top && y < box.bottom;

/**
 * The question mark of a dialog's title bar and the help windows of the
 * dialog's parts, see getHelpStep(). It lies above everything else of the
 * application, the dialog included: the layer that catches the mouse while
 * the pointer has the question mark, the pointer itself, the help window
 * and the menu "What's This?".
 */
@customElement('paint-window-help')
export class WindowHelp extends LitElement {
  /**
   * The window of the dialog, whose title bar has the question-mark button.
   */
  window?: Window;

  @state() private helpState: HelpState = 'idle';
  /**
   * Where the pointer with the question mark is drawn, while it is over the
   * dialog's window.
   */
  @state() private pointer?: Point;
  @state() private shown?: ShownPart;
  @state() private menuPosition?: Point;
  /**
   * The part whose menu "What's This?" is open.
   */
  private menuPart?: ShownPart;
  /**
   * Whether the right button opened the menu "What's This?", not a key.
   */
  private menuByPointer = false;
  /**
   * Is told once the menu "What's This?" that openMenuOf() opened closes,
   * and whether Esc closed it; nothing for a menu opened otherwise.
   */
  private onMenuClose?: (byEscape: boolean) => void;
  /**
   * Whether the title bar was shown inactive before a help window made it
   * so.
   */
  private wasInactive = false;
  /**
   * What had the focus before the menu "What's This?" took it.
   */
  private focusBeforeMenu: Element | null = null;
  private stopFollowingActivity?: () => void;
  /** Stops hearing the presses of the page, see notePressedControl(). */
  private stopHearingPresses?: () => void;
  /**
   * The keys kept while the question-mark button is pressed again, see
   * getHelpStep().
   */
  private keptKeys: KeptKey[] = [];
  /**
   * The option button whose press the help window that shows interrupted,
   * and the one of the help window that went last, see DEFERRED_CLICK.
   */
  private deferredClick?: Element;
  private endedClick?: Element;
  /**
   * The finger or pen whose press the layer took and that has not been
   * lifted yet, see endTap().
   */
  @state() private tapPointer: number | undefined;

  private readonly menuEntries: MenuEntry[] = [
    {
      caption: "What's This?",
      mnemonic: 'W',
      helpText: '',
      instance: {
        execute: () => {
          if (this.menuPart) {
            this.show(this.menuPart);
          }
        },
      },
    },
  ];

  static get styles(): CSSResultGroup {
    return css`
      /*
       * The layer covers the application on a page that embeds it, and
       * nothing of the page around it; elsewhere, as on the application's
       * own page, the browser's view, see willUpdate().
       */
      :host {
        position: absolute;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
      }

      div.catcher {
        position: absolute;
        inset: 0;
        pointer-events: auto;
        cursor: default;
        touch-action: none;
      }

      div.catcher.over-window {
        cursor: none;
      }

      svg.pointer {
        position: fixed;
        shape-rendering: crispEdges;
      }

      paint-context-menu {
        pointer-events: auto;
      }
    `;
  }

  constructor() {
    super();
    // Measured in Windows 95 Paint: the status bar keeps its text while the
    // entry of the menu "What's This?" is highlighted.
    this.addEventListener('set-help-text', (event) => event.stopPropagation());
  }

  connectedCallback(): void {
    super.connectedCallback();
    // The question mark ends and a help window goes away, as with Esc, once
    // the application stops being active, see Activity. The application's
    // own rule: also by a press on an element of the page around the
    // application, which the layer does not cover, as a press outside of the
    // dialog ends them. Not handled: a press on the bare page around it, its
    // root or body element itself, leaves the application active and so
    // leaves them as they are.
    this.stopFollowingActivity = onActiveAppChange(() => {
      if (
        !isActiveApp(this) &&
        (this.helpState === 'question' || this.helpState === 'shown')
      ) {
        // The application's own: no option button acts late then.
        this.deferredClick = undefined;
        this.handle({ type: 'key', key: 'Escape', shiftKey: false });
      }
    });
    // The page sees a press in a closed shadow root around the application
    // only on the root's host: the control that it holds is told once the
    // press reaches the application, see listenToPagePointer(). One that
    // is heard late lay beside this application and holds none of its
    // controls; the control that it holds in another application there is
    // told by that application's help.
    this.stopHearingPresses = listenToPagePointer(
      this,
      'pointerdown',
      (event, late) => {
        if (!late) {
          notePressedControl(event);
        }
      },
    );
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopFollowingActivity?.();
    this.stopHearingPresses?.();
    this.stopHearingPresses = undefined;
  }

  protected willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    // Where the application does not place its windows on itself, see
    // placesOwnWindows(), the browser's view stands for the screen.
    this.style.position = placesOwnWindows(this) ? '' : 'fixed';
  }

  render(): TemplateResult {
    const question = this.helpState === 'question';
    const catches = this.catchesMouse || this.tapPointer !== undefined;
    // Measured in Windows 95 Paint: over the menu "What's This?" and while
    // it is open, the pointer is the arrow.
    const pointer = this.menuPosition ? undefined : this.pointer;
    const catcherClass = pointer ? 'catcher over-window' : 'catcher';
    return html`${
        catches
          ? html`<div
              class="${catcherClass}"
              @pointerdown="${this.onCatcherDown}"
              @pointerup="${this.onCatcherUp}"
              @pointermove="${this.onCatcherMove}"
              @contextmenu="${(event: Event) => event.preventDefault()}"
            ></div>`
          : ''
      }
      ${question && pointer ? this.renderPointer(pointer) : ''}
      <paint-help-window
        .text="${this.shown ? DIALOG_HELP_TEXTS[this.shown.key] : ''}"
        .partBox="${this.shown?.box}"
      ></paint-help-window>
      <paint-context-menu
        label="What's This?"
        .entries="${this.menuEntries}"
        .position="${this.menuPosition}"
        @close-context-menu="${() => this.onMenuClosed()}"
      ></paint-context-menu>`;
  }

  /**
   * Draws the pointer with the question mark, its tip at the given place.
   * Measured in Windows 95 Paint: 22 by 19 pixels, the arrow's tip is its
   * hot spot.
   */
  private renderPointer({ x, y }: Point): TemplateResult {
    const style = inlineStyle({
      left: `${Math.floor(x)}px`,
      top: `${Math.floor(y)}px`,
    });
    return html`<svg
      class="pointer"
      style="${style}"
      viewBox="0 0 22 19"
      width="22"
      height="19"
      aria-hidden="true"
    >
      <path
        fill="#000"
        d="M0,0h1v1H0zM0,1h2v1H0zM0,2h1v11H0zM2,2h1v1H2zM12,2h7v1H12zM3,3h1v1H3zM11,3h3v1H11zM16,3h4v1H16zM4,4h1v1H4zM10,4h3v4H10zM17,4h4v3H17zM5,5h1v1H5zM6,6h1v1H6zM7,7h1v1H7zM17,7h3v1H17zM8,8h1v1H8zM16,8h3v1H16zM9,9h1v1H9zM15,9h3v1H15zM6,10h5v1H6zM14,10h3v3H14zM3,11h1v1H3zM6,11h1v1H6zM2,12h1v1H2zM4,12h1v2H4zM7,12h1v2H7zM0,13h2v1H0zM0,14h1v1H0zM5,14h1v2H5zM8,14h1v2H8zM14,14h3v1H14zM13,15h5v1H13zM6,16h1v2H6zM9,16h1v2H9zM14,16h3v1H14zM7,18h2v1H7z"
      />
      <path
        fill="#fff"
        d="M12,1h7v1H12zM1,2h1v1H1zM11,2h1v1H11zM19,2h1v1H19zM1,3h2v1H1zM10,3h1v1H10zM14,3h2v1H14zM20,3h1v1H20zM1,4h3v1H1zM9,4h1v4H9zM13,4h1v4H13zM16,4h1v4H16zM21,4h1v3H21zM1,5h4v1H1zM1,6h5v1H1zM1,7h6v1H1zM20,7h1v1H20zM1,8h7v1H1zM9,8h5v1H9zM15,8h1v1H15zM19,8h1v1H19zM1,9h8v1H1zM14,9h1v1H14zM18,9h1v1H18zM1,10h5v1H1zM13,10h1v3H13zM17,10h1v3H17zM1,11h2v1H1zM4,11h2v1H4zM1,12h1v1H1zM5,12h2v2H5zM14,13h3v1H14zM6,14h2v2H6zM13,14h1v1H13zM17,14h1v1H17zM12,15h1v1H12zM18,15h1v1H18zM7,16h2v2H7zM13,16h1v1H13zM17,16h1v1H17zM14,17h3v1H14z"
      />
    </svg>`;
  }

  /**
   * Returns the shadow root of the dialog the window belongs to.
   */
  private getDialogRoot(): ShadowRoot | undefined {
    const root = this.window?.getRootNode();
    return root instanceof ShadowRoot ? root : undefined;
  }

  /**
   * Returns whether the dialog is the window in front: no message box or
   * other window of its own lies above it. Only then does its help hear the
   * mouse and the keys.
   */
  isInFront(): boolean {
    const host = this.getDialogRoot()?.host;
    const windows = [...(host?.parentNode?.children ?? [])].filter(
      (element) => !(element instanceof WindowHelp),
    );
    return !!host && windows[windows.length - 1] === host;
  }

  /**
   * Returns the element of the dialog that lies under a point, or nothing
   * if something else lies in front of the dialog there.
   */
  private getHit({ x, y }: Point): Element | undefined {
    const root = this.getDialogRoot();
    const outer = root?.host.getRootNode() as DocumentOrShadowRoot | undefined;
    const top = outer
      ?.elementsFromPoint(x, y)
      .find((element) => !(element instanceof WindowHelp));
    if (!root || top !== root.host) {
      return undefined;
    }
    // A disabled field or option button lets presses through to the dialog,
    // which keeps the focus where it is, and so lies under no point for the
    // browser; it still has its help.
    return (
      findPassedThrough(
        [...root.querySelectorAll(PASSED_THROUGH)],
        { x, y },
        (element) => toBox(element.getBoundingClientRect()),
      ) ??
      root.elementsFromPoint(x, y).find((element) => root.contains(element))
    );
  }

  /**
   * Returns the part of the dialog an element belongs to, if it has help,
   * with the box of the part on the page.
   */
  private getPartOf(hit: Element | undefined | null): ShownPart | undefined {
    const root = this.getDialogRoot();
    if (!root || !hit) {
      return undefined;
    }

    const parts = (DIALOG_HELP_PARTS[root.host.localName] ?? []).map(
      ({ key, selectors }) => ({
        key,
        elements: selectors
          .map((selector) => root.querySelector(selector))
          .filter((element): element is Element => !!element),
      }),
    );
    const part = findHelpPart(hit, parts, (element, inner) =>
      element.contains(inner),
    );
    const box =
      part &&
      joinBoxes(
        part.elements.map((element) => toBox(element.getBoundingClientRect())),
      );
    return part && box ? { key: part.key, box } : undefined;
  }

  /**
   * Returns where a point lies, for getHelpStep(): by what lies under it.
   */
  getTarget(point: Point): HelpTarget {
    const hit = this.getHit(point);
    const own = this.window?.shadowRoot;
    if (!hit) {
      return 'outside';
    }
    if (own?.host === hit) {
      const inner = own
        .elementsFromPoint(point.x, point.y)
        .find((element) => own.contains(element));
      if (inner?.closest('paint-window-title-bar-button[help]')) {
        return 'help-button';
      }
      if (inner?.closest('paint-window-title-bar-button[close]')) {
        return 'close-button';
      }
      return inner?.closest('div.title-bar') ? 'title-bar' : 'face';
    }
    if (!this.getPartOf(hit)) {
      return 'face';
    }
    // Measured in Windows 95 Paint: a disabled field shows the menu "What's
    // This?" like the other parts, not a menu of its own.
    return hit instanceof HTMLInputElement &&
      hit.type === 'text' &&
      !hit.disabled
      ? 'field'
      : 'part';
  }

  /**
   * Follows an input, see getHelpStep().
   */
  handle(input: HelpInput, point?: Point): HelpStep {
    const step = getHelpStep(this.helpState, input);
    let { state: helpState } = step;
    if (step.hide) {
      this.hide();
    }
    if (step.lateClick) {
      this.sendDeferredClick();
    }
    if (step.close) {
      this.window?.onClose();
    }
    if (step.titleMenu && point) {
      this.window?.openTitleMenuAt(point);
    }
    if (step.show) {
      const part = this.getPartOf(
        step.show === 'focused'
          ? this.getFocused()
          : point && this.getHit(point),
      );
      if (part) {
        this.show(part);
      } else {
        helpState = 'idle';
      }
    }
    if (step.menu) {
      this.openMenu(step.menu, point);
    }
    this.setHelpState(helpState, step.menu === 'focused' ? undefined : point);
    this.followKeptKeys(input, step);
    return step;
  }

  /**
   * Keeps a key until a release or lets the keys kept act, see keep and
   * replay of HelpStep; they are dropped once the question-mark button is no
   * longer pressed again. See KeyQueue and replayKey().
   */
  private followKeptKeys(input: HelpInput, step: HelpStep) {
    if (step.keep && input.type === 'key') {
      this.keptKeys.push({ type: 'keydown', input });
    }
    const kept = this.keptKeys;
    if (this.helpState !== 'held-again') {
      this.keptKeys = [];
    }
    if (step.replay) {
      // Released on the button, the keys are the dialog's only.
      const app = getOwnApp(this);
      const within =
        this.helpState === 'question' ? this.getDialogRoot() : undefined;
      keyQueue.add(kept.map((key) => ({ app, key, within })));
    }
  }

  /**
   * Keeps the release of a key while the question-mark button is pressed
   * again, with the keys kept meanwhile, see followKeptKeys(): they are
   * sent again at the release in the order they came, so that a key held
   * with another one, as Shift, is down while that one is.
   */
  keepKeyUp(input: KeyInput): boolean {
    if (this.helpState !== 'held-again') {
      return false;
    }
    this.keptKeys.push({ type: 'keyup', input });
    return true;
  }

  /**
   * Opens the menu "What's This?" of the part under a point, or of the one
   * that has the focus (`focused`), at the point. Without a point, which
   * the page gives only once the pointer has moved over it, the menu of
   * the focused part opens at its middle (the application's own).
   */
  private openMenu(of: true | 'focused', point?: Point): void {
    const part = this.getPartOf(
      of === 'focused' ? this.getFocused() : point && this.getHit(point),
    );
    const at = point ?? (part && middleOf(part.box));
    this.setMenu(at ? part : undefined, at, of === true, undefined);
  }

  /**
   * Opens the menu "What's This?" of the part an element belongs to at a
   * point, whatever lies under it, as the right button released there
   * does; `onClose` is told once it closes. Nothing opens while the
   * pointer has the question mark or a help window shows, nor for an
   * element of no part. Returns whether the menu opened.
   */
  openMenuOf(
    element: Element,
    point: Point,
    onClose: (byEscape: boolean) => void,
  ): boolean {
    if (this.helpState !== 'idle') {
      return false;
    }
    this.setMenu(this.getPartOf(element), point, true, onClose);
    return this.isMenuOpen;
  }

  private setMenu(
    part: ShownPart | undefined,
    at: Point | undefined,
    byPointer: boolean,
    onClose: ((byEscape: boolean) => void) | undefined,
  ): void {
    this.menuPart = part;
    this.menuPosition = part && at ? { ...at } : undefined;
    this.menuByPointer = byPointer;
    this.focusBeforeMenu = this.getFocused();
    this.onMenuClose = onClose;
  }

  /**
   * Returns the element that has the focus, looked for from the root the
   * application lies in, which the document does not see into when it is a
   * closed one.
   */
  getFocused(): Element | null {
    return getFocusedElement(
      (getOwnApp(this)?.getRootNode() as DocumentOrShadowRoot | undefined) ??
        document,
    );
  }

  /**
   * Returns whether a point lies on the help window that shows.
   */
  isOnHelpWindow(point: Point): boolean {
    const box = this.renderRoot
      .querySelector('paint-help-window')
      ?.shadowRoot?.querySelector('div.window')
      ?.getBoundingClientRect();
    return !!this.shown && !!box && inside(point, box);
  }

  /**
   * Returns whether the dialog waits after Alt pressed and released alone:
   * its help then hears only the left button, see keepsWaiting(), and
   * leaves it the keys, see leavesKey().
   */
  isDialogWaiting(): boolean {
    return isWaitingAfterAlt(this.getDialogRoot()?.host);
  }

  /**
   * Whether the layer catches the mouse itself: with the question mark, and
   * while the left button is held after a press with it on a part that does
   * not show help, see getHelpStep().
   */
  get catchesMouse(): boolean {
    return CATCHING_STATES.has(this.helpState);
  }

  /**
   * Ends a press that the help holds, see holdsPress(), whose pointer the
   * browser has cancelled, as a finger that moves the page does: as a
   * release outside of the dialog. The application's own, as Windows 95
   * cancels no press.
   */
  cancelPress(): void {
    if (holdsPress(this.helpState)) {
      this.handle({ type: 'release', button: 'left', target: 'outside' });
    }
  }

  private setHelpState(helpState: HelpState, point?: Point): void {
    this.helpState = helpState;
    this.pushHelpButton(PUSHED_HELP_STATES.has(helpState));
    this.window?.shadowRoot
      ?.querySelector('paint-window-title-bar-button[close]')
      ?.toggleAttribute('pressed', helpState === 'closing');
    this.movePointer(point);
  }

  private pushHelpButton(pushed: boolean): void {
    this.window?.shadowRoot
      ?.querySelector('paint-window-title-bar-button[help]')
      ?.toggleAttribute('pressed', pushed);
  }

  private movePointer(point?: Point): void {
    const box = this.window?.getBoundingClientRect();
    this.pointer =
      this.helpState === 'question' && point && box && inside(point, box)
        ? point
        : undefined;
  }

  /**
   * Shows the help window of a part. Measured in Windows 95 Paint: the
   * dialog's title bar is inactive while it shows.
   */
  private show(part: ShownPart): void {
    if (this.window && !this.shown) {
      this.wasInactive = this.window.inactive;
      this.window.inactive = true;
    }
    this.shown = part;
    this.helpState = 'shown';
  }

  private hide(): void {
    if (this.shown && this.window) {
      this.window.inactive = this.wasInactive;
    }
    this.shown = undefined;
    this.endedClick = this.deferredClick;
    this.deferredClick = undefined;
  }

  /**
   * Remembers the option button held while the help window was shown, see
   * DEFERRED_CLICK.
   */
  deferClick(control: Element | undefined): void {
    this.deferredClick =
      control instanceof HTMLInputElement && control.type === 'radio'
        ? control
        : undefined;
  }

  /**
   * Sends the option button of the help window that went last its late
   * click, see DEFERRED_CLICK.
   */
  private sendDeferredClick(): void {
    this.endedClick?.dispatchEvent(
      new CustomEvent(DEFERRED_CLICK, { bubbles: true }),
    );
    this.endedClick = undefined;
  }

  get isMenuOpen(): boolean {
    return !!this.menuPosition;
  }

  get state(): HelpState {
    return this.helpState;
  }

  /**
   * Returns whether the focus is in the dialog, so that its keys are meant
   * for it and not for a message in front of it.
   */
  hasFocus(): boolean {
    const focused = this.getFocused();
    const root = this.window?.getRootNode();
    return !!focused && root instanceof ShadowRoot && root.contains(focused);
  }

  private onCatcherDown(event: PointerEvent): void {
    event.preventDefault();
    if (event.pointerType !== 'mouse') {
      this.tapPointer = event.pointerId;
    }
    if (event.button === 0 || event.button === 2) {
      this.handle(
        {
          type: 'press',
          button: event.button === 0 ? 'left' : 'right',
          target: this.getTarget(pointOf(event)),
        },
        pointOf(event),
      );
    }
  }

  /**
   * Follows a release on the layer that catches the mouse, and the release
   * of a press that began before it did, see onLayerButton().
   */
  onCatcherUp(event: PointerEvent): void {
    if (event.button === 0 || event.button === 2) {
      this.handle(
        {
          type: 'release',
          button: event.button === 0 ? 'left' : 'right',
          target: this.getTarget(pointOf(event)),
        },
        pointOf(event),
      );
    }
  }

  /**
   * Ends the tap of a finger or a pen that the layer took, at its release
   * or its cancel. The application's own, as Windows 95 has no touch: so
   * that such a tap with the question mark does what the mouse does, the
   * layer stays under it until it is lifted, though the press has changed
   * the dialog (a help window shows, the question mark has ended): the
   * release then goes to the layer, to where the press began or to what
   * lies under the pointer, as the browser sends it. The click that the
   * browser may send a moment later, once the layer has gone, is kept from
   * the page, see blockBrowserClick(), as it would go to what lies there:
   * the part under the question mark, or what lay under a dialog that the
   * release closed; a click that is not the browser's, as a page sends by
   * script, passes (a pen sends none in Chrome). The next press of any
   * pointer ends a tap that waits for its release, see endStalePress().
   * Seen in Chrome; Safari on iOS, which sends the click to what lies under
   * the finger at the end, is reasoned only.
   */
  endTap(event: PointerEvent): void {
    if (this.tapPointer === undefined || event.pointerId !== this.tapPointer) {
      return;
    }
    this.tapPointer = undefined;
    if (event.type === 'pointerup') {
      blockBrowserClick();
    }
  }

  /**
   * Ends what waits for a release, at the next press of any pointer: a tap
   * that keeps the layer over the application, see endTap(), and a press
   * that the help holds, see cancelPress(), which ends as a release outside
   * of the dialog. The application's own rule for touch, as Windows 95 has
   * one pointer only: it covers a release that was not heard, and a press
   * of another finger as well, so that a finger that holds the
   * question-mark button or the close button while another one taps
   * elsewhere neither brings the question mark nor closes the dialog when
   * it is lifted.
   */
  endStalePress(): void {
    this.tapPointer = undefined;
    this.cancelPress();
  }

  /**
   * Measured in Windows 95 Paint: the question-mark button pressed again
   * with the question mark comes up while the pointer is moved off it, and
   * is pushed again when the pointer comes back onto it; released there,
   * the question mark stays (2 of 2), as here.
   */
  private onCatcherMove(event: PointerEvent): void {
    const point = pointOf(event);
    this.movePointer(point);
    if (this.helpState === 'held-again') {
      this.pushHelpButton(this.getTarget(point) === 'help-button');
    }
  }

  /**
   * Carries out a key in the menu "What's This?", see getOpenMenuKeyStep().
   * The keys of a dialog are heard before those of the menu, so the menu
   * hears them from here. Measured in Windows 95 Paint: Down and Enter
   * choose its entry, as W does; a press outside of the menu closes it and
   * acts where it is (a click on Cancel closed the dialog).
   */
  handleMenuKey(event: KeyboardEvent): HelpStep {
    const menu = this.renderRoot
      .querySelector('paint-context-menu')
      ?.shadowRoot?.querySelector<Menu>('paint-menu');
    const step = getOpenMenuKeyStep(
      event.key,
      event.shiftKey,
      (menu?.highlighted ?? -1) >= 0,
      this.menuByPointer,
    );
    if (step === 'closes' || step === 'waits') {
      this.onMenuClosed();
    }
    if (step === 'waits') {
      waitAsAfterAlt(this.getDialogRoot()?.host);
    } else if (step === 'menu' && menu?.handleKey(event)) {
      this.onMenuClosed(event.key === 'Escape');
    }
    return { state: this.helpState, swallow: true };
  }

  /**
   * Measured in Windows 95 Paint: Esc on the menu ends the question mark,
   * and choosing its entry shows the help window, which ends it too.
   */
  private onMenuClosed(byEscape = false): void {
    if (!this.menuPosition) {
      return;
    }

    this.menuPosition = undefined;
    this.menuPart = undefined;
    this.setHelpState(this.shown ? 'shown' : 'idle');
    const previous = this.focusBeforeMenu;
    this.focusBeforeMenu = null;
    if (
      previous instanceof HTMLElement &&
      previous.isConnected &&
      !isFocusOutsideOwnApp(this, getFocusedElement())
    ) {
      previous.focus({ preventScroll: true });
    }
    this.onMenuClose?.(byEscape);
  }
}

/**
 * The states in which the layer catches the mouse, see catchesMouse.
 */
const CATCHING_STATES = new Set<HelpState>([
  'question',
  'held-again',
  'held-ending',
  'closing',
  'title-held',
]);

/**
 * The states in which the question-mark button shows pushed. Measured in
 * Windows 95 Paint: it stays pushed while it is held again with the
 * question mark, after Esc too, and the pointer is the arrow meanwhile; a
 * press on the close button with the question mark pushes that one and
 * leaves the question-mark button at rest.
 */
const PUSHED_HELP_STATES = new Set<HelpState>([
  'question',
  'held-again',
  'held-ending',
]);

/**
 * A key to let act, see keyQueue: of an application, and, for the keys
 * kept until a release on the question-mark button, only while the dialog
 * that they are kept `within` is open.
 */
interface QueuedKey {
  app: HTMLElement | null;
  key: KeptKey;
  within?: ShadowRoot;
}

/**
 * Lets a key kept until a release act, see KeyQueue: it is sent again to
 * what has the focus at that moment, as a key pressed then goes there: a
 * field or button of the dialog, of a dialog that a key before it opened,
 * or the page once a key before it closed the dialog, where the
 * application's shortcuts hear it. The page cannot send a key as the
 * user's, so the browser does nothing of its own with it; what it would do
 * is done here, unless a listener prevented it: a character is put into
 * the field with the focus as typing does, the keys of getKeptFieldEdit()
 * change the field, and the space bar chooses the option button with the
 * focus. Nothing is sent for an application taken off the page, nor for a
 * key that is the dialog's only once the dialog has closed. What it did
 * settles in sendKeptKey().
 *
 * The keys are sent so that they pass the page as keys do, as the
 * dialog and its help hear the keys on the browser's window; the page
 * around the application sees them as keys that are not the user's
 * (isTrusted false), in the order they came, and it saw none of them at
 * the time they were kept.
 *
 * Known differences: in Windows 95 Paint, Alt+F4 kept until a release off
 * the button closed the dialog, and Esc then Ctrl+R opened Flip and
 * Rotate. Pressed directly, these keys reach the browser (which closes
 * the page or loads it again); kept and sent again, they do nothing. 1
 * then Ctrl+Z gave "1024" back, selected, there; here the kept Ctrl+Z
 * does not undo the kept typing, which the page puts into the field
 * outside the browser's own undo. Open, Save and View Bitmap, which the
 * browser lets the page do only right after the user's own input (see
 * waitsForActivation()), do nothing when they are sent after that, where
 * the original opened them.
 */
function replayKey({ app, key: { type, input }, within }: QueuedKey): void {
  if (!app?.isConnected) {
    return;
  }
  const root = app.getRootNode() as Document | ShadowRoot;
  const target =
    getFocusedElement(root) ?? document.activeElement ?? document.body;
  if (within && !within.host.isConnected) {
    return;
  }
  if (waitsForActivation(type, input, navigator.userActivation?.isActive)) {
    return;
  }
  const event = toKeyEvent(type, input);
  target.dispatchEvent(event);
  if (type === 'keydown' && !event.defaultPrevented) {
    actAsBrowser(target, input);
  }
}

/**
 * The longest wait for a frame, see nextFrame(); a page that is not shown
 * draws no frames.
 */
const FRAME_WAIT = 250;

/**
 * Returns once the next frame has been drawn, or after FRAME_WAIT.
 */
function nextFrame(): Promise<void> {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, FRAME_WAIT);
    requestAnimationFrame(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

/**
 * Returns what sendKeptKey() looks at in an application: its open
 * dialogs, see showDialog().
 */
function settleViewOf(app: HTMLElement | null): SettleView<Element> {
  return {
    dialogs: () =>
      new Set(
        [...(app?.shadowRoot?.children ?? [])].filter((element) =>
          element.localName.startsWith('paint-dialog-'),
        ),
      ),
    frame: nextFrame,
    rendered: (dialog) => (dialog as LitElement).updateComplete,
  };
}

/**
 * The keys kept until a release, let act one after another, see
 * replayKey() and followKeptKeys().
 */
const keyQueue = new KeyQueue<QueuedKey>((item) =>
  sendKeptKey(settleViewOf(item.app), () => replayKey(item)),
);

/**
 * Returns a key event like the one of a kept key, see replayKey().
 */
function toKeyEvent(type: 'keydown' | 'keyup', input: KeyInput): KeyboardEvent {
  const { key, code, shiftKey, ctrlKey, altKey, metaKey, isComposing } = input;
  return new KeyboardEvent(type, {
    key,
    code,
    shiftKey,
    ctrlKey,
    altKey,
    metaKey,
    isComposing,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
}

/**
 * Does what the browser does with a kept key that no listener prevented,
 * see replayKey().
 */
function actAsBrowser(target: Element, input: KeyInput): void {
  if (target instanceof HTMLInputElement && !target.disabled) {
    if (target.type === 'radio' && input.key === ' ') {
      target.click();
    } else if (target.type === 'text') {
      replayInField(target, input);
    }
  }
}

/**
 * Lets a key kept until a release act on a field, see replayKey().
 */
function replayInField(field: HTMLInputElement, input: KeyInput): void {
  const text = getKeptText(input);
  const start = field.selectionStart ?? field.value.length;
  const end = field.selectionEnd ?? field.value.length;
  if (text) {
    field.setRangeText(text, start, end, 'end');
  } else {
    const edit = getKeptFieldEdit(
      {
        value: field.value,
        start,
        end,
        backward: field.selectionDirection === 'backward',
      },
      input,
    );
    if (!edit) {
      return;
    }
    const changed = edit.value !== field.value;
    field.value = edit.value;
    field.setSelectionRange(
      edit.start,
      edit.end,
      edit.backward ? 'backward' : 'forward',
    );
    if (!changed) {
      return;
    }
  }
  field.dispatchEvent(
    new InputEvent('input', {
      bubbles: true,
      composed: true,
      inputType: text ? 'insertText' : 'deleteContent',
      data: text ?? null,
    }),
  );
}

const pointOf = ({ clientX, clientY }: MouseEvent): Point => ({
  x: clientX,
  y: clientY,
});

const middleOf = ({ x, y, width, height }: Box): Point => ({
  x: x + width / 2,
  y: y + height / 2,
});

/**
 * Where the pointer was last seen on the page, for the menu "What's This?"
 * that a key opens there, see isMenuKey().
 */
let lastPointer: Point | undefined;

/**
 * The pointer whose left button is held on a control whose release acts:
 * a push button, an option button or a check box, see onButton().
 */
let heldPointer: number | undefined;
let heldControl: Element | undefined;

const isControl = (target: EventTarget): boolean =>
  target instanceof Element &&
  (target.tagName === 'PAINT-BUTTON' ||
    (target instanceof HTMLInputElement &&
      (target.type === 'radio' || target.type === 'checkbox')));

/**
 * Notes the control whose release acts that the left button of a press
 * holds, if any, see heldControl.
 */
function notePressedControl(event: PointerEvent): void {
  if (event.button === 0) {
    heldControl = event.composedPath().find((target) => isControl(target)) as
      Element | undefined;
    heldPointer = heldControl ? event.pointerId : undefined;
  }
}

/**
 * Returns whether the help leaves a key to the dialog: the keys of a
 * message in front of the dialog are its own, and so are those of a dialog
 * that waits after Alt, see getAltTapKeyDownStep(). Measured in Windows 95
 * Paint, in the waiting: Shift+F10 and the context-menu key opened no menu
 * "What's This?", and Shift+F1 and Ctrl+F1 showed no help window.
 */
const leavesKey = (layer: WindowHelp): boolean =>
  !layer.hasFocus() || layer.isDialogWaiting();

/**
 * Returns whether the focus is in a field of the layer's dialog that can be
 * typed into.
 */
const isFocusInField = (layer: WindowHelp): boolean => {
  const focused = layer.getFocused();
  return (
    focused instanceof HTMLInputElement &&
    focused.type === 'text' &&
    !focused.disabled
  );
};

/**
 * Returns whether the focus is on a list of cells of the layer's dialog,
 * the colours of Edit Colors.
 */
const isFocusInCells = (layer: WindowHelp): boolean =>
  layer.getFocused()?.getAttribute('role') === 'listbox';

/**
 * Returns whether the focus is on a push button or an option button of the
 * layer's dialog.
 */
const isFocusOnButton = (layer: WindowHelp): boolean => {
  const focused = layer.getFocused();
  return (
    focused?.localName === 'paint-button' ||
    (focused instanceof HTMLInputElement && focused.type === 'radio')
  );
};

const buttonOf = ({
  button,
}: MouseEvent): 'left' | 'right' | 'middle' | undefined =>
  (({ 0: 'left', 1: 'middle', 2: 'right' }) as const)[button as 0 | 1 | 2];

/**
 * The help layers of the windows that are shown, the last one in front.
 */
const layers: WindowHelp[] = [];

/**
 * Returns the help layer that hears the mouse and the keys in the given
 * application: that of its last window shown, if nothing lies in front of
 * its dialog. Each application of the page has help of its own; without
 * one given, the active application's counts, see Activity.
 */
const front = (
  app: HTMLElement | undefined = getActiveApp(),
): WindowHelp | undefined => {
  const layer = [...layers]
    .reverse()
    .find((candidate) => !!app && getOwnApp(candidate) === app);
  return layer?.isInFront() ? layer : undefined;
};

/**
 * Returns the help layer that hears a press or a release: that of the
 * application it happens in, or else that of the active one.
 */
const frontFor = (event: Event): WindowHelp | undefined =>
  front(
    event
      .composedPath()
      .find(
        (target): target is HTMLElement =>
          (target as Element).localName === 'paint-app',
      ) ?? getActiveApp(),
  );

/**
 * Returns the help layers that hear a press or a release: that of the
 * application it happens in, and that of the active one, which hears every
 * press of the page as it would with no other application there (a press
 * anywhere takes a help window away), whether or not the page can tell
 * where in another application it happened. The active application is the
 * one of before the press, see Activity.
 */
const layersFor = (event: Event): WindowHelp[] => {
  const layers = new Set([frontFor(event), front()]);
  return [...layers].filter((layer): layer is WindowHelp => !!layer);
};

/**
 * Gives a window with a question-mark button its help, see WindowHelp. The
 * help goes into the window's application; a window outside of every
 * application on the page gets none.
 */
export function attachHelp(window: Window): void {
  const app = getOwnApp(window)?.shadowRoot;
  if (!app) {
    return;
  }
  const layer = document.createElement('paint-window-help') as WindowHelp;
  layer.window = window;
  app.appendChild(layer);
  layers.push(layer);
}

/**
 * Returns whether the help of a window has the keys: while the pointer has
 * the question mark, a help window shows or its menu "What's This?" is
 * open. The menu of the title bar does not open then, see getHelpStep().
 *
 * Measured in Windows 95 Paint, in Image > Attributes: nor does it while
 * the left button is held on OK; the release then presses it. Not
 * measured: the other controls whose release acts, which are treated
 * alike. Measured as well: with the title held, Alt+Space opened no menu;
 * here the menu of the title bar still opens then, a known difference.
 */
function isHelpBusy(window: Window): boolean {
  const layer = layers.find((candidate) => candidate.window === window);
  return (
    !!layer &&
    (layer.state !== 'idle' || layer.isMenuOpen || heldPointer !== undefined)
  );
}

setHelpBusyCheck(isHelpBusy);

/**
 * Opens the menu "What's This?" of the part of a window's dialog that an
 * element belongs to at a point, see WindowHelp.openMenuOf(). Returns
 * whether the menu opened.
 */
export function openWhatsThisOf(
  window: Window,
  element: Element,
  point: Point,
  onClose: (byEscape: boolean) => void,
): boolean {
  const layer = layers.find((candidate) => candidate.window === window);
  return !!layer?.openMenuOf(element, point, onClose);
}

/**
 * Takes the help of a window away again.
 */
export function detachHelp(window: Window): void {
  const index = layers.findIndex((layer) => layer.window === window);
  if (index >= 0) {
    layers[index].remove();
    layers.splice(index, 1);
  }
}

/**
 * Returns a key as the help hears it, see HelpInput.
 */
const keyInputOf = (event: KeyboardEvent, layer: WindowHelp): KeyInput => ({
  type: 'key',
  key: event.key,
  code: event.code,
  shiftKey: event.shiftKey,
  ctrlKey: event.ctrlKey,
  altKey: event.altKey,
  metaKey: event.metaKey,
  isComposing: event.isComposing,
  inField: isFocusInField(layer),
  onButton: isFocusOnButton(layer),
  inCells: isFocusInCells(layer),
});

/**
 * The release of a key while the question-mark button is pressed again is
 * kept as its press is, see keepKeyUp().
 */
addEventListener(
  'keyup',
  (event) => {
    const layer = front();
    if (layer?.keepKeyUp(keyInputOf(event, layer))) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

/**
 * The keys and the mouse are heard before anything else of the page, the
 * dialogs included: they are heard from the start, before any dialog.
 * While the pointer has the question mark, the layer catches the mouse
 * itself.
 */
addEventListener(
  'keydown',
  (event) => {
    // Only the active application of the page takes them, see Activity.
    const layer = front();
    if (
      !layer ||
      (layer.state === 'idle' && !layer.isMenuOpen && leavesKey(layer))
    ) {
      return;
    }

    const step = layer.isMenuOpen
      ? layer.handleMenuKey(event)
      : layer.handle(keyInputOf(event, layer), lastPointer);
    if (step.swallow) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    // Measured in Windows 95 Paint, in Image > Attributes: Shift+F1 while
    // the left button is held on OK shows OK's help window, and the release
    // then does nothing; held on Cancel and on Default the same (2 of 2
    // each): Cancel did not close, Default did not set its size. For an
    // option button see DEFERRED_CLICK. Measured as well: with the title held,
    // Shift+F1 showed the help window at the release, and with the window
    // moved at the key, the window put back; here it shows at once where
    // the window is, and the press ends as usual at its release, a known
    // difference.
    if (step.show && heldPointer !== undefined) {
      watchRestOfPress(heldPointer);
      layer.deferClick(heldControl);
    }
  },
  true,
);

/**
 * Follows a press or release of a mouse button outside of the question
 * mark, which catches the mouse itself.
 */
const onButton = (event: PointerEvent, type: 'press' | 'release'): void => {
  lastPointer = pointOf(event);
  if (type === 'press' && restOfPress?.pointerId === event.pointerId) {
    restOfPress.stop();
    restOfPress = undefined;
  }
  if (type === 'press') {
    layers.forEach((layer) => layer.endStalePress());
    notePressedControl(event);
  } else {
    if (event.pointerId === heldPointer) {
      heldPointer = undefined;
    }
    layers.forEach((layer) => layer.endTap(event));
  }
  for (const layer of layersFor(event)) {
    onLayerButton(layer, event, type);
  }
};

/**
 * The watch over the rest of a press, see blockRestOfPress(). It ends at
 * the next press of its pointer, which this listener may stop before the
 * watch hears it; a press of another pointer leaves it.
 */
let restOfPress: { pointerId: number; stop: () => void } | undefined;

function watchRestOfPress(pointerId: number): void {
  restOfPress?.stop();
  restOfPress = { pointerId, stop: blockRestOfPress(pointerId) };
}

/**
 * Returns whether a press or a release happens in the application of a
 * help layer. A press elsewhere on the page is never stopped or changed
 * (the application's own). In a closed shadow root the page sees only the
 * root's host, and the place tells.
 */
function isInApp(event: PointerEvent, layer: WindowHelp): boolean {
  const app = (layer.getRootNode() as ShadowRoot).host;
  const path = event.composedPath();
  if (path.includes(app)) {
    return true;
  }
  for (
    let root = app.getRootNode();
    root instanceof ShadowRoot;
    root = root.host.getRootNode()
  ) {
    if (path.includes(root.host)) {
      return inside(pointOf(event), app.getBoundingClientRect());
    }
  }
  return false;
}

/**
 * Follows a release that the layer which catches the mouse did not get: a
 * finger's release goes where it pressed, to the question-mark button held
 * before Esc brought the layer up. The application's own, for touch: the
 * pointer is not asked, so the release of another finger that pressed
 * before the layer came up ends the held press as well.
 */
function onUncaughtRelease(layer: WindowHelp, event: PointerEvent): void {
  if (holdsPress(layer.state) && !event.composedPath().includes(layer)) {
    layer.onCatcherUp(event);
  }
}

const onLayerButton = (
  layer: WindowHelp,
  event: PointerEvent,
  type: 'press' | 'release',
): void => {
  const button = buttonOf(event);
  if (layer.catchesMouse) {
    if (type === 'release') {
      onUncaughtRelease(layer, event);
    }
    return;
  }
  // A dialog that waits after Alt hears only the left button, which ends
  // the waiting and does what it does anyway, see DialogKeys.
  if (!button || (layer.isDialogWaiting() && keepsWaiting(event))) {
    return;
  }

  const point = pointOf(event);
  if (layer.isMenuOpen) {
    // The menu itself lies in the layer and has presses of its own.
    const input = { type, button, target: layer.getTarget(point) };
    if (
      !event.composedPath().includes(layer) &&
      isInApp(event, layer) &&
      keepsFocusFromMenu(input)
    ) {
      event.preventDefault();
    }
    return;
  }
  const onWindow =
    type === 'press' && button !== 'right' && layer.isOnHelpWindow(point);
  const step = layer.handle(
    { type, button, target: onWindow ? 'help-window' : layer.getTarget(point) },
    point,
  );
  if (!isInApp(event, layer)) {
    return;
  }
  if (step.keepFocus || step.state === 'held') {
    event.preventDefault();
  }
  if (type === 'press' && step.swallow) {
    event.preventDefault();
    event.stopImmediatePropagation();
    watchRestOfPress(event.pointerId);
  }
};

addEventListener('pointerdown', (event) => onButton(event, 'press'), true);
addEventListener('pointerup', (event) => onButton(event, 'release'), true);
addEventListener(
  'pointercancel',
  (event) => {
    if (event.pointerId === heldPointer) {
      heldPointer = undefined;
    }
    layers.forEach((layer) => layer.endTap(event));
    layersFor(event).forEach((layer) => layer.cancelPress());
  },
  true,
);
addEventListener(
  'pointermove',
  (event) => {
    lastPointer = pointOf(event);
    // A release that the page did not hear, outside of the browser.
    if (event.pointerId === heldPointer && !(event.buttons & 1)) {
      heldPointer = undefined;
    }
  },
  { capture: true, passive: true },
);

addEventListener(
  'contextmenu',
  (event) => {
    // The browser's own menu stays away from a part whose menu "What's
    // This?" opens.
    const layer = frontFor(event);
    if (
      layer?.isMenuOpen ||
      (layer?.state !== 'question' &&
        layer?.getTarget(pointOf(event)) === 'part')
    ) {
      event.preventDefault();
    }
  },
  true,
);
