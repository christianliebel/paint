import type { LitElement, ReactiveController } from 'lit';
import type { Window as DraggedWindow } from '../elements/window/window';
import { isActiveApp, onActiveAppChange } from './active-app';
import {
  getAltTapKeyDownStep,
  getAltTapKeyUpState,
  type AltTapState,
} from './dialog-alt-tap';
import {
  clearDefaultButton,
  dropsHeldButton,
  getHeldButton,
  handleDialogKey,
  isAltKey,
  setDefaultButton,
  type DialogKeyActions,
} from './dialog-keys';
import { getArrowKeyAction } from './message-box-keys';

/**
 * What a dialog tells the keys it shares with the others.
 */
export interface DialogKeyOptions extends DialogKeyActions {
  /**
   * Handles the keys that are the dialog's own, after the shared ones.
   */
  onOtherKey?: (event: KeyboardEvent) => void;
  /**
   * The menu of the dialog's title bar: Down opens it while the dialog
   * waits after Alt, and Alt released while it is open leaves the dialog
   * not waiting.
   */
  titleMenu?: DialogTitleMenu;
  /**
   * Whether Alt pressed and released alone makes the dialog wait, see
   * getAltTapKeyDownStep(); without this, it always does. Where it does
   * not, Alt does nothing in the dialog, unless it ends a waiting that F10
   * started. F10 makes the dialog wait all the same.
   */
  altWaits?: () => boolean;
  /**
   * Whether the arrow keys move the focus among the dialog's push buttons,
   * see moveAmongButtons(); without this, they do.
   */
  buttonArrows?: boolean;
}

/**
 * The menu of a dialog's title bar, as far as the keys need it.
 */
export interface DialogTitleMenu {
  /**
   * Opens it with the keys, as Alt+Space does.
   */
  open(): void;
  isOpen(): boolean;
}

/**
 * The dialogs that wait after Alt, see getAltTapKeyDownStep().
 */
const waitingDialogs = new WeakSet<Element>();

/**
 * The dialogs whose title menu waits for the next key after it was closed,
 * see startTitleMenuWaiting().
 */
const menuWaitingDialogs = new WeakSet<Element>();

/**
 * Notes that the menu of a dialog's title bar waits for the next key after
 * it was closed, see leavesMenuWaiting(): the dialog then counts as waiting
 * for its help, see isWaitingAfterAlt(), until endTitleMenuWaiting().
 */
export function startTitleMenuWaiting(dialog: Element): void {
  menuWaitingDialogs.add(dialog);
}

/**
 * Notes that the menu of a dialog's title bar no longer waits, see
 * startTitleMenuWaiting().
 */
export function endTitleMenuWaiting(dialog: Element): void {
  menuWaitingDialogs.delete(dialog);
}

/**
 * Moves the waiting of a title menu from the window it was for to the one
 * it is for now, either of them none, see startTitleMenuWaiting(). A
 * window counts by the host of the shadow root that holds it: the dialog
 * or message box for their windows, the application for its tool windows
 * (which no dialog keys follow).
 */
export function moveTitleMenuWaiting(
  before: Node | undefined,
  after: Node | undefined,
): void {
  const hostOf = (window: Node | undefined) =>
    (window?.getRootNode() as Partial<ShadowRoot> | undefined)?.host;
  const from = hostOf(before);
  if (from) {
    endTitleMenuWaiting(from);
  }
  const to = hostOf(after);
  if (to) {
    startTitleMenuWaiting(to);
  }
}

/**
 * Returns whether a dialog waits after Alt pressed and released alone, see
 * getAltTapKeyDownStep(), or after its title menu was closed, see
 * startTitleMenuWaiting(): its help then opens no menu and hears only the
 * left button, see DialogKeys.
 *
 * Measured in Windows 95 Paint, in Image > Attributes after an Alt tap,
 * Down and Esc: a right click on Width, on Inches or on OK opened nothing,
 * and the second Esc closed the dialog.
 */
export function isWaitingAfterAlt(dialog: Element | undefined): boolean {
  return (
    !!dialog && (waitingDialogs.has(dialog) || menuWaitingDialogs.has(dialog))
  );
}

/**
 * The dialogs that can wait after Alt, by their element, see waitAsAfterAlt().
 */
const dialogKeys = new WeakMap<Element, DialogKeys>();

/**
 * Makes a dialog wait as after Alt pressed and released alone, see
 * getAltTapKeyDownStep().
 */
export function waitAsAfterAlt(dialog: Element | undefined): void {
  if (dialog) {
    dialogKeys.get(dialog)?.waitAsAfterAlt();
  }
}

/**
 * The events of the mouse that a dialog waiting after Alt hears before its
 * parts do, see DialogKeys.
 */
const POINTER_EVENTS = ['pointerdown', 'pointerup', 'contextmenu'];

/**
 * Returns whether a press, a release or the browser's request for its menu
 * leaves a dialog waiting after Alt, see getAltTapKeyDownStep(): all but
 * those of the left button. They do nothing then.
 */
export function keepsWaiting(
  event: Pick<MouseEvent, 'type' | 'button'>,
): boolean {
  return event.type === 'contextmenu' || event.button !== 0;
}

/**
 * The keys and the default button that every dialog and message box
 * shares, see handleDialogKey() and setDefaultButton(), and the mode that
 * Alt pressed and released alone puts a dialog into, see
 * getAltTapKeyDownStep(). The dialog takes the keys wherever the focus is,
 * also on its title bar, before the application sees them: Esc must not
 * let go of a selected box behind it. While its application is not the
 * active one of the page, see Activity, it leaves the keys to the page.
 *
 * The application's own: F10 is taken in a dialog, so that the browser
 * does not act on it.
 */
export class DialogKeys implements ReactiveController {
  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKeyDown(event);

  private readonly keyUpListener = (event: KeyboardEvent): void =>
    this.onKeyUp(event);

  private readonly focusListener = (): void => this.showDefaultButton();

  /**
   * A press of the left mouse button ends the mode after Alt, and does what
   * it does anyway; the other buttons neither end it nor open a menu, see
   * keepsWaiting().
   *
   * Measured in Windows 95 Paint, in Image > Attributes, two rounds each: a
   * click into Width placed the caret there, a click on the face, on
   * Default (which acted) or on the chosen Colors (which got the focus),
   * and a click on the picture behind the dialog ended the mode: one Esc
   * then closed the dialog. The right button on the face, on Width, on OK
   * and on the title bar opened nothing (no menu of the field, no "What's
   * This?", no menu of the title bar), and the middle button on the face
   * did nothing; after each the dialog still waited. A left click on the
   * title bar without a move showed nothing and ended the mode: one Esc
   * then closed the dialog, as without the waiting (2 of 2). Not measured:
   * the buttons of the title bar, which act here as they do without the
   * waiting, and end it.
   *
   * The same holds while the menu of the title bar waits after it was
   * closed, see isWaitingAfterAlt(). Measured in Windows 95 Paint, in
   * Image > Attributes after an Alt tap, Down and Esc: a right click on OK
   * changed only the pointer's pixels, and Width kept the focus. Measured
   * as well, two rounds each: in this waiting a right click on the title,
   * on "?" and on Close opened nothing and pushed nothing, and a middle
   * click on OK, Cancel, Default, Width, Inches, the face and the title
   * changed nothing (the focus and the default frame stayed); after each
   * the dialog still waited. A middle click on OK and on Width after the
   * Alt tap did nothing either. Not measured: a pen's barrel press, and a
   * left click on "?" or on Close while the title menu waits.
   *
   * A press beside the dialog, which lies over the whole application,
   * leaves the focus where it is in the dialog. Measured in Windows 95
   * Paint, after the Alt tap: the click on the picture changed nothing on
   * the screen (Width kept its selected text). Without the tap as well: a
   * click on the picture changed nothing, and an x then replaced the text
   * of Width, so the focus stayed in the dialog (2 of 2).
   */
  private readonly pointerListener = (event: Event): void => {
    if (isWaitingAfterAlt(this.host) && keepsWaiting(event as MouseEvent)) {
      event.preventDefault();
      event.stopPropagation();
    } else if (event.type === 'pointerdown') {
      this.setAltTap('off');
      if (
        event.composedPath()[0] === this.host &&
        this.host.shadowRoot?.activeElement
      ) {
        event.preventDefault();
      }
    }
  };

  /**
   * Where the focus leaves the page's window while Alt is down, its release
   * may come back without its press (Alt+Tab on Windows): the mode starts
   * only from a press and a release that the dialog both heard. A mode
   * that waits already ends as well when the focus leaves; not measured.
   */
  private readonly windowBlurListener = (): void => {
    this.setAltTap('off');
  };

  /**
   * Where the dialog stands with the mode after Alt, see
   * getAltTapKeyDownStep().
   */
  private altTap: AltTapState = 'off';

  /**
   * The dialog no longer waits after Alt once its application stops being
   * active, see Activity: by a press or the focus in another application
   * or elsewhere on the page. A press beside the dialog in its own
   * application ends the mode as a press in it does, see pointerListener.
   * Measured in Windows 95 Paint: another task used meanwhile (its task bar
   * button, then Paint's) ends the waiting, and the first Esc then closed
   * Attributes (2 of 2). Each application of the page stands for one here.
   */
  private stopFollowingActivity?: () => void;

  /**
   * Where the focus leaves a push button for something outside the dialog
   * (a click on the picture, say), no push button of the dialog has it any
   * more, and the default line goes back to the one Enter then presses.
   */
  private readonly blurListener = (event: Event): void =>
    this.showDefaultButton((event as FocusEvent).relatedTarget);

  /**
   * How many message boxes of the dialog are shown, see showMessage().
   */
  private messages = 0;

  /**
   * What underlined letters do once the message boxes of the dialog are
   * closed, see afterPress().
   */
  private afterMessages: (() => void)[] = [];

  private readonly actions: DialogKeyActions = {
    ...this.options,
    afterPress: (action) => this.afterPress(action),
  };

  constructor(
    private readonly host: LitElement,
    private readonly options: DialogKeyOptions,
  ) {
    host.addController(this);
  }

  /**
   * Whether a message box of the dialog lies in front of it: the message
   * box takes the keys meanwhile.
   */
  get showsMessage(): boolean {
    return this.messages > 0;
  }

  /**
   * Shows a message box of the dialog, see showsMessage, and resolves with
   * what it resolves with. `show` shows the message boxes and does what
   * follows them in the dialog: an underlined letter whose key pressed a
   * push button that brought them acts after all of it, see afterPress().
   * No push button of the dialog shows the default line meanwhile, see
   * clearDefaultButton().
   */
  async showMessage<T>(show: () => Promise<T>): Promise<T> {
    this.messages++;
    this.showDefaultButton();
    try {
      return await show();
    } finally {
      this.messages--;
      this.showDefaultButton();
      if (!this.showsMessage) {
        this.afterMessages
          .splice(0)
          .forEach((action) => this.afterPress(action));
      }
    }
  }

  hostConnected(): void {
    window.addEventListener('keydown', this.keyDownListener, true);
    dialogKeys.set(this.host, this);
    window.addEventListener('keyup', this.keyUpListener, true);
    window.addEventListener('blur', this.windowBlurListener);
    POINTER_EVENTS.forEach((type) =>
      this.host.addEventListener(type, this.pointerListener, true),
    );
    this.host.renderRoot.addEventListener('focusin', this.focusListener);
    this.host.renderRoot.addEventListener('focusout', this.blurListener);
    this.stopFollowingActivity = onActiveAppChange(() => {
      if (!isActiveApp(this.host)) {
        this.setAltTap('off');
      }
    });
    // A dialog that is put back into the page has lost the focus meanwhile.
    this.showDefaultButton();
  }

  hostDisconnected(): void {
    this.afterMessages = [];
    this.setAltTap('off');
    dialogKeys.delete(this.host);
    window.removeEventListener('keydown', this.keyDownListener, true);
    window.removeEventListener('keyup', this.keyUpListener, true);
    window.removeEventListener('blur', this.windowBlurListener);
    POINTER_EVENTS.forEach((type) =>
      this.host.removeEventListener(type, this.pointerListener, true),
    );
    this.host.renderRoot.removeEventListener('focusin', this.focusListener);
    this.host.renderRoot.removeEventListener('focusout', this.blurListener);
    this.stopFollowingActivity?.();
  }

  hostUpdated(): void {
    this.showDefaultButton();
  }

  /**
   * `focused` is what gets the focus, by default what has it in the dialog.
   */
  private showDefaultButton(focused?: unknown): void {
    const root = this.host.shadowRoot;
    if (!root) {
      return;
    }
    if (this.showsMessage) {
      clearDefaultButton(root);
    } else {
      setDefaultButton(root, focused);
    }
  }

  /**
   * Lets an underlined letter act after its key pressed the push button
   * that the space bar was held on: at once, after the message boxes that
   * the button brought, or not at all if the button closed the dialog.
   *
   * Measured in Windows 95 Paint: Alt+H with the space bar held on Cancel
   * of Image > Attributes closed the dialog. With the space bar held on OK
   * and "123456" typed in Width, Alt+M brought the two messages of the
   * refused OK, and after them the dialog showed Cm chosen: the letter
   * acted as well. When behind the messages Cm was chosen could not be
   * seen; here it is after them. The same with the message of Image >
   * Stretch and Skew: Horizontal 0, the space bar held on OK, Alt+V brought
   * the message, and after Enter closed it, Vertical of Stretch was chosen
   * and focused (2 of 2).
   */
  private afterPress(action: () => void): void {
    if (!this.host.isConnected) {
      return;
    }
    if (this.showsMessage) {
      this.afterMessages.push(action);
    } else {
      action();
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (!isActiveApp(this.host) || this.showsMessage) {
      return;
    }
    if (dropsHeldButton(event)) {
      getHeldButton(this.host.shadowRoot)?.forgetSpace();
    }
    const dragged =
      this.host.shadowRoot?.querySelector<DraggedWindow>('paint-window');
    if (
      dragged?.endDragByKey(event) ||
      dragged?.dropsKeyOfDrag(event) ||
      this.takesAltTapKey(event)
    ) {
      return;
    }
    if (
      !handleDialogKey(event, this.host.shadowRoot, this.actions) &&
      !this.moveAmongButtons(event)
    ) {
      this.options.onOtherKey?.(event);
    }
  }

  /**
   * Lets an arrow key move the focus, and with it the default line, from
   * the push button that has it to the next one or the one before, and
   * press the button that the space bar holds down, see
   * getArrowKeyAction(); returns whether the key was such an arrow. The
   * buttons count in the order of the page, which is their tab order.
   *
   * Measured in Windows 95 Paint (2 of 2 each): in Image > Attributes, from
   * OK, Right and Down gave Cancel, Default, OK, Cancel, Left and Up
   * Default, Cancel, OK, Default; in Flip and Rotate, Stretch and Skew and
   * View > Zoom > Custom, every arrow went between OK and Cancel. The
   * default line went with the focus, the arrows never reached a field or
   * an option button, and no choice changed; Shift and Ctrl with the arrow
   * changed nothing. Enter then pressed the button with the focus (in
   * Image > Attributes: Cancel closed it as Cancel, Default set the fields
   * and left the dialog open). In Options > Edit Colors the arrows did
   * nothing on its push buttons, see buttonArrows. The message boxes, see
   * getArrowKeyAction(), do the same. Not measured in the dialogs, and
   * kept as in the message boxes: an arrow while the space bar holds a
   * button down, which presses that button; Alt with an arrow, which does
   * nothing. Not measured either: Enter after an arrow in the dialogs other
   * than Image > Attributes, which presses the button with the focus here;
   * the arrows in Help > About Paint, whose only button keeps the focus.
   */
  private moveAmongButtons(event: KeyboardEvent): boolean {
    const root = this.host.shadowRoot;
    const focused = root?.activeElement;
    const buttons = [
      ...(root?.querySelectorAll<HTMLElement>('paint-button') ?? []),
    ];
    if (
      this.options.buttonArrows === false ||
      !buttons.includes(focused as HTMLElement)
    ) {
      return false;
    }
    const action = getArrowKeyAction(
      event,
      buttons,
      focused,
      getHeldButton(root) !== undefined,
    );
    if (!action) {
      return false;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    action.focus?.focus();
    action.press?.click();
    return true;
  }

  /**
   * Follows the mode after Alt, see getAltTapKeyDownStep(), and returns
   * whether the key does nothing else.
   */
  private takesAltTapKey(event: KeyboardEvent): boolean {
    const startsWaiting = this.altTap !== 'waiting' && isAltKey(event.key);
    if (startsWaiting && this.options.altWaits?.() === false) {
      return false;
    }
    const step = getAltTapKeyDownStep(this.altTap, event);
    this.setAltTap(step.state);
    if (step.takes) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    if (step.opensMenu) {
      this.options.titleMenu?.open();
    }
    return step.takes;
  }

  private onKeyUp(event: KeyboardEvent): void {
    if (!this.showsMessage) {
      this.setAltTap(
        getAltTapKeyUpState(
          this.altTap,
          event,
          this.options.titleMenu?.isOpen(),
        ),
      );
    }
  }

  /**
   * Makes the dialog wait as after Alt pressed and released alone, see
   * waitAsAfterAlt().
   */
  waitAsAfterAlt(): void {
    this.setAltTap('waiting');
  }

  private setAltTap(state: AltTapState): void {
    this.altTap = state;
    if (state === 'waiting') {
      waitingDialogs.add(this.host);
    } else {
      waitingDialogs.delete(this.host);
    }
  }
}
