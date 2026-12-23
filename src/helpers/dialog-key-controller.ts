import type { LitElement, ReactiveController } from 'lit';
import { isActiveApp, onActiveAppChange } from './active-app';
import {
  getAltTapKeyDownStep,
  getAltTapKeyUpState,
  type AltTapState,
} from './dialog-alt-tap';
import {
  clearDefaultButton,
  handleDialogKey,
  setDefaultButton,
  type DialogKeyActions,
} from './dialog-keys';

/**
 * What a dialog tells the keys it shares with the others.
 */
export interface DialogKeyOptions extends DialogKeyActions {
  /**
   * Handles the keys that are the dialog's own, after the shared ones.
   */
  onOtherKey?: (event: KeyboardEvent) => void;
  /**
   * Whether Alt pressed and released alone leaves the dialog waiting for
   * the next key, see getAltTapKeyDownStep(); unless told otherwise, it
   * does.
   */
  waitsAfterAlt?: boolean;
  /**
   * The menu of the dialog's title bar: Down opens it while the dialog
   * waits after Alt, and Alt released while it is open leaves the dialog
   * not waiting.
   */
  titleMenu?: DialogTitleMenu;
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
   * A press of the mouse in the dialog ends the mode after Alt, and does
   * what it does anyway. Measured in Windows 95 Paint: a click into Width
   * placed the caret there, and one Esc then closed the dialog. Not
   * measured: a press elsewhere in the dialog and a press of another
   * button, treated alike, and a press outside of it (on the picture
   * behind it), which keeps the mode here.
   */
  private readonly pointerListener = (): void => {
    this.altTap = 'off';
  };

  /**
   * Where the focus leaves the page's window while Alt is down, its release
   * may come back without its press (Alt+Tab on Windows): the mode starts
   * only from a press and a release that the dialog both heard. A mode
   * that waits already ends as well when the focus leaves; not measured.
   */
  private readonly windowBlurListener = (): void => {
    this.altTap = 'off';
  };

  /**
   * Where the dialog stands with the mode after Alt, see
   * getAltTapKeyDownStep().
   */
  private altTap: AltTapState = 'off';

  /**
   * The dialog no longer waits after Alt once its application stops being
   * active other than by a press, see Activity: a press outside of the
   * dialog keeps the mode, see pointerListener.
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
    if (this.options.waitsAfterAlt !== false) {
      window.addEventListener('keyup', this.keyUpListener, true);
      window.addEventListener('blur', this.windowBlurListener);
      this.host.renderRoot.addEventListener(
        'pointerdown',
        this.pointerListener,
        true,
      );
    }
    this.host.renderRoot.addEventListener('focusin', this.focusListener);
    this.host.renderRoot.addEventListener('focusout', this.blurListener);
    this.stopFollowingActivity = onActiveAppChange((kind) => {
      if (kind !== 'press' && !isActiveApp(this.host)) {
        this.altTap = 'off';
      }
    });
    // A dialog that is put back into the page has lost the focus meanwhile.
    this.showDefaultButton();
  }

  hostDisconnected(): void {
    this.afterMessages = [];
    this.altTap = 'off';
    window.removeEventListener('keydown', this.keyDownListener, true);
    window.removeEventListener('keyup', this.keyUpListener, true);
    window.removeEventListener('blur', this.windowBlurListener);
    this.host.renderRoot.removeEventListener(
      'pointerdown',
      this.pointerListener,
      true,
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
   * seen; here it is after them. Not measured: the same with the message
   * of Image > Stretch and Skew, which is treated like this one.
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
    if (
      !isActiveApp(this.host) ||
      this.showsMessage ||
      this.takesAltTapKey(event)
    ) {
      return;
    }
    if (!handleDialogKey(event, this.host.shadowRoot, this.actions)) {
      this.options.onOtherKey?.(event);
    }
  }

  /**
   * Follows the mode after Alt, see getAltTapKeyDownStep(), and returns
   * whether the key does nothing else.
   */
  private takesAltTapKey(event: KeyboardEvent): boolean {
    if (this.options.waitsAfterAlt === false) {
      return false;
    }
    const step = getAltTapKeyDownStep(this.altTap, event);
    this.altTap = step.state;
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
      this.altTap = getAltTapKeyUpState(
        this.altTap,
        event,
        this.options.titleMenu?.isOpen(),
      );
    }
  }
}
