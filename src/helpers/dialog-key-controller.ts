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
 * How many dialogs and message boxes are open in each application, by the
 * shadow root of the application that they lie in.
 */
const openDialogs = new WeakMap<Node, number>();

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
   * Whether the dialog takes no notice of the repeats of a held Enter.
   *
   * Measured in Windows 95 Paint: every repeat of Enter held in Image >
   * Attributes acted, also in the message boxes that the key brought. With
   * a text of more than five characters typed in Width, the key-downs
   * brought the message, did nothing, closed it, brought it again, closed
   * it, and so on. That the key-down that seemed to do nothing closed the
   * message and brought a second one that looked the same is deduced, not
   * seen: the first OK after typing brings that message twice.
   *
   * Not measured: a dialog or message box that opens while none of its
   * application is open, such as Help > About Paint chosen with Enter in
   * the menu, or a message that follows a dialog closed by Enter. It takes
   * no notice of the repeats of an Enter that is already down, until the
   * key is pressed again, so that the key that opened it does not close or
   * answer it.
   */
  private skipsEnterRepeats = false;

  /**
   * How many message boxes of the dialog are shown, see showMessage().
   */
  private messages = 0;

  /**
   * The shadow root of the application that the dialog was opened in, see
   * openDialogs.
   */
  private openIn?: Node;

  private readonly actions: DialogKeyActions = {
    ...this.options,
    takesKeys: () => this.host.isConnected && !this.showsMessage,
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
   * what it resolves with. No push button of the dialog shows the default
   * line meanwhile, see clearDefaultButton().
   */
  async showMessage<T>(show: () => Promise<T>): Promise<T> {
    this.messages++;
    this.showDefaultButton();
    try {
      return await show();
    } finally {
      this.messages--;
      this.showDefaultButton();
    }
  }

  hostConnected(): void {
    const openIn = this.host.getRootNode();
    const open = openDialogs.get(openIn) ?? 0;
    this.skipsEnterRepeats = open === 0;
    openDialogs.set(openIn, open + 1);
    this.openIn = openIn;
    window.addEventListener('keydown', this.keyDownListener, true);
    this.host.renderRoot.addEventListener('focusin', this.focusListener);
    this.host.renderRoot.addEventListener('focusout', this.blurListener);
    // A dialog that is put back into the page has lost the focus meanwhile.
    this.showDefaultButton();
  }

  hostDisconnected(): void {
    if (this.openIn) {
      openDialogs.set(this.openIn, (openDialogs.get(this.openIn) ?? 1) - 1);
    }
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

  private onKeyDown(event: KeyboardEvent): void {
    if (this.showsMessage) {
      return;
    }
    if (event.key === 'Enter') {
      if (!event.repeat) {
        this.skipsEnterRepeats = false;
      } else if (this.skipsEnterRepeats) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
    }
    if (!handleDialogKey(event, this.host.shadowRoot, this.actions)) {
      this.options.onOtherKey?.(event);
    }
  }
}
