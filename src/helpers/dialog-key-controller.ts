import type { LitElement, ReactiveController } from 'lit';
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
}

/**
 * The keys and the default button that every dialog and message box
 * shares, see handleDialogKey() and setDefaultButton(). The dialog takes
 * the keys wherever the focus is, also on its title bar, before the
 * application sees them: Esc must not let go of a selected box behind it.
 */
export class DialogKeys implements ReactiveController {
  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKeyDown(event);

  private readonly focusListener = (): void => this.showDefaultButton();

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
    this.host.renderRoot.addEventListener('focusin', this.focusListener);
    this.host.renderRoot.addEventListener('focusout', this.blurListener);
    // A dialog that is put back into the page has lost the focus meanwhile.
    this.showDefaultButton();
  }

  hostDisconnected(): void {
    this.afterMessages = [];
    window.removeEventListener('keydown', this.keyDownListener, true);
    this.host.renderRoot.removeEventListener('focusin', this.focusListener);
    this.host.renderRoot.removeEventListener('focusout', this.blurListener);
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
    if (this.showsMessage) {
      return;
    }
    if (!handleDialogKey(event, this.host.shadowRoot, this.actions)) {
      this.options.onOtherKey?.(event);
    }
  }
}
