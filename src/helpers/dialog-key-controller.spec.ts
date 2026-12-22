import type { LitElement } from 'lit';
import { DialogKeys } from './dialog-key-controller';

/**
 * Returns a push button that records which attributes it was given.
 */
function createButton() {
  const attributes = new Set<string>();
  return {
    tagName: 'PAINT-BUTTON',
    attributes,
    click: jest.fn(),
    forgetSpace: jest.fn(),
    toggleAttribute: (name: string, force: boolean) => {
      if (force) {
        attributes.add(name);
      } else {
        attributes.delete(name);
      }
      return force;
    },
  };
}

type Button = ReturnType<typeof createButton>;

/**
 * Returns a dialog with the buttons OK and Cancel and the controller of its
 * keys, which is connected.
 */
function createDialog(letter = jest.fn()) {
  const ok = createButton();
  const cancelButton = createButton();
  const root = Object.assign(new EventTarget(), {
    activeElement: null as Button | null,
    querySelectorAll: (selector: string) =>
      selector === 'paint-button' ? [ok, cancelButton] : [],
  });
  const host = {
    addController: jest.fn(),
    renderRoot: root,
    shadowRoot: root,
    isConnected: true,
  };
  const cancel = jest.fn();
  const keys = new DialogKeys(host as unknown as LitElement, {
    cancel,
    mnemonic: (event) => (event.key === 'i' ? letter : undefined),
  });
  return { ok, cancelButton, root, cancel, keys, host };
}

function isDefault(button: Button): boolean {
  return button.attributes.has('default');
}

/**
 * Sends a key event to the window, as the keyboard does, and returns it.
 */
function sendKey(type: 'keydown' | 'keyup', key: string, repeat = false) {
  const event = Object.assign(new Event(type, { cancelable: true }), {
    key,
    repeat,
    composedPath: () => [],
  });
  window.dispatchEvent(event);
  return event;
}

/**
 * Shows a message box of a dialog that stays until the function that it
 * adds to `closes` is called.
 */
function showMessageUntilClosed(
  keys: DialogKeys,
  closes: (() => void)[],
): Promise<void> {
  return keys.showMessage(
    () => new Promise<void>((resolve) => closes.push(resolve)),
  );
}

function focusOut(target: EventTarget, relatedTarget: unknown): void {
  target.dispatchEvent(Object.assign(new Event('focusout'), { relatedTarget }));
}

describe('DialogKeys', () => {
  beforeAll(() => {
    Object.assign(globalThis, { window: new EventTarget() });
  });

  afterAll(() => {
    Reflect.deleteProperty(globalThis, 'window');
  });

  test('marks OK as the dialog is connected', () => {
    const { ok, cancelButton, keys } = createDialog();

    keys.hostConnected();

    expect([isDefault(ok), isDefault(cancelButton)]).toEqual([true, false]);
    keys.hostDisconnected();
  });

  test('moves the line to Cancel as it gets the focus', () => {
    const { ok, cancelButton, root, keys } = createDialog();
    keys.hostConnected();

    root.activeElement = cancelButton;
    root.dispatchEvent(new Event('focusin'));

    expect([isDefault(ok), isDefault(cancelButton)]).toEqual([false, true]);
    keys.hostDisconnected();
  });

  test('gives the line back to OK as the focus leaves the dialog', () => {
    const { ok, cancelButton, root, keys } = createDialog();
    keys.hostConnected();
    root.activeElement = cancelButton;
    root.dispatchEvent(new Event('focusin'));

    // While the focus leaves, Cancel still has it.
    focusOut(root, null);

    expect([isDefault(ok), isDefault(cancelButton)]).toEqual([true, false]);
    keys.hostDisconnected();
  });

  test('keeps the line on Cancel as the focus goes there from a field', () => {
    const { ok, cancelButton, root, keys } = createDialog();
    keys.hostConnected();

    focusOut(root, cancelButton);

    expect([isDefault(ok), isDefault(cancelButton)]).toEqual([false, true]);
    keys.hostDisconnected();
  });

  test('no longer follows the focus once it is disconnected', () => {
    const { ok, cancelButton, root, keys } = createDialog();
    keys.hostConnected();
    keys.hostDisconnected();

    root.activeElement = cancelButton;
    root.dispatchEvent(new Event('focusin'));
    focusOut(root, cancelButton);

    expect([isDefault(ok), isDefault(cancelButton)]).toEqual([true, false]);
  });

  test('marks OK again as a dialog that lost the focus is put back', () => {
    const { ok, cancelButton, root, keys } = createDialog();
    keys.hostConnected();
    root.activeElement = cancelButton;
    root.dispatchEvent(new Event('focusin'));
    keys.hostDisconnected();

    root.activeElement = null;
    keys.hostConnected();

    expect([isDefault(ok), isDefault(cancelButton)]).toEqual([true, false]);
    keys.hostDisconnected();
  });

  test('takes the keys while connected and no message box is shown', async () => {
    const { cancel, keys } = createDialog();
    let close: () => void = () => undefined;

    keys.hostConnected();
    sendKey('keydown', 'Escape');
    const message = keys.showMessage(
      () => new Promise<void>((resolve) => (close = resolve)),
    );
    sendKey('keydown', 'Escape');
    close();
    await message;
    sendKey('keydown', 'Escape');
    keys.hostDisconnected();
    sendKey('keydown', 'Escape');

    expect(cancel).toHaveBeenCalledTimes(2);
  });

  test('takes no keys and shows no line until all its messages are closed', async () => {
    const { ok, cancel, keys } = createDialog();
    keys.hostConnected();
    const closes: (() => void)[] = [];
    const show = () => showMessageUntilClosed(keys, closes);

    const first = show();
    const second = show();
    closes[0]();
    await first;
    sendKey('keydown', 'Escape');
    const lineWithOneLeft = isDefault(ok);
    closes[1]();
    await second;
    sendKey('keydown', 'Escape');
    keys.hostDisconnected();

    expect(lineWithOneLeft).toBe(false);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(isDefault(ok)).toBe(true);
  });

  test('shows no default line while its message box is in front', async () => {
    // Measured in Windows 95 Paint: with Default or Cancel focused, none of
    // the three buttons showed the default line beside the message box;
    // after it OK had the line again.
    const { ok, cancelButton, root, keys } = createDialog();
    keys.hostConnected();
    root.activeElement = cancelButton;
    root.dispatchEvent(new Event('focusin'));
    let close: () => void = () => undefined;

    const message = keys.showMessage(
      () => new Promise<void>((resolve) => (close = resolve)),
    );
    const meanwhile = [isDefault(ok), isDefault(cancelButton)];
    // The focus goes to the message box and back into the dialog, here to
    // a field, while the message box closes.
    focusOut(root, null);
    root.activeElement = null;
    root.dispatchEvent(new Event('focusin'));
    const closing = [isDefault(ok), isDefault(cancelButton)];
    close();
    await message;

    expect(meanwhile).toEqual([false, false]);
    expect(closing).toEqual([false, false]);
    expect([isDefault(ok), isDefault(cancelButton)]).toEqual([true, false]);
    expect(keys.showsMessage).toBe(false);
    keys.hostDisconnected();
  });

  /**
   * Sends Esc with the space bar held on Cancel, whose press does what
   * `press` says.
   */
  function escapeHeldCancel(
    press: (dialog: ReturnType<typeof createDialog>) => void,
  ) {
    const dialog = createDialog();
    const { cancelButton, root, keys } = dialog;
    keys.hostConnected();
    Object.assign(cancelButton, { spaceHeld: true });
    root.activeElement = cancelButton;
    cancelButton.click.mockImplementation(() => press(dialog));
    window.dispatchEvent(
      Object.assign(new Event('keydown', { cancelable: true }), {
        key: 'Escape',
        code: 'Escape',
        composedPath: () => [cancelButton],
      }),
    );
    keys.hostDisconnected();
    return dialog;
  }

  test('lets Esc close the dialog after a held button that leaves it open', () => {
    // Measured in Windows 95 Paint: with the space bar held on Default of
    // Image > Attributes, Esc closed the dialog.
    const { cancel, cancelButton } = escapeHeldCancel(() => undefined);

    expect(
      [cancelButton.click, cancel].map((f) => f.mock.calls.length),
    ).toEqual([1, 1]);
  });

  test('lets Esc do nothing more after a held button that closed the dialog', () => {
    // Measured in Windows 95 Paint: with the space bar held on OK, Esc
    // closed the dialogs with their changes applied.
    const { cancel } = escapeHeldCancel((dialog) => {
      dialog.host.isConnected = false;
    });

    expect(cancel).not.toHaveBeenCalled();
  });

  /**
   * Sends Alt+I with the space bar held on Cancel, whose press does what
   * `press` says.
   */
  function pressHeldCancel(
    press: (dialog: ReturnType<typeof createDialog>) => void,
  ) {
    const letter = jest.fn();
    const dialog = createDialog(letter);
    const { cancelButton, root, keys } = dialog;
    keys.hostConnected();
    Object.assign(cancelButton, { spaceHeld: true });
    root.activeElement = cancelButton;
    cancelButton.click.mockImplementation(() => press(dialog));
    window.dispatchEvent(
      Object.assign(new Event('keydown', { cancelable: true }), {
        key: 'i',
        code: 'KeyI',
        altKey: true,
        composedPath: () => [cancelButton],
      }),
    );
    return { ...dialog, letter };
  }

  test('lets Alt and a letter act after the messages of the press', async () => {
    // Measured in Windows 95 Paint: with the space bar held on OK of Image >
    // Attributes and "123456" in Width, Alt+M brought the two messages of
    // the refused OK, and after them the dialog showed Cm chosen.
    const closes: (() => void)[] = [];
    let messages: Promise<void>[] = [];
    const { keys, letter } = pressHeldCancel((dialog) => {
      messages = [
        showMessageUntilClosed(dialog.keys, closes),
        showMessageUntilClosed(dialog.keys, closes),
      ];
    });

    const withTwo = letter.mock.calls.length;
    closes[0]();
    await messages[0];
    const withOne = letter.mock.calls.length;
    closes[1]();
    await messages[1];
    keys.hostDisconnected();

    expect([withTwo, withOne]).toEqual([0, 0]);
    expect(letter).toHaveBeenCalledTimes(1);
  });

  test('lets Alt and a letter do nothing after a press that closes the dialog', () => {
    // Measured in Windows 95 Paint: Alt+H with the space bar held on Cancel
    // of Image > Attributes closed the dialog.
    const { keys, letter } = pressHeldCancel((dialog) => {
      dialog.host.isConnected = false;
    });
    keys.hostDisconnected();

    expect(letter).not.toHaveBeenCalled();
  });

  describe('with Enter held', () => {
    test('presses again at every repeat of a key pressed in the dialog', () => {
      // Measured in Windows 95 Paint: every repeat of a held Enter acts.
      const { ok, keys } = createDialog();
      keys.hostConnected();

      sendKey('keydown', 'Enter');
      sendKey('keydown', 'Enter', true);
      sendKey('keydown', 'Enter', true);
      sendKey('keyup', 'Enter');
      keys.hostDisconnected();

      expect(ok.click).toHaveBeenCalledTimes(3);
    });

    test('lets a message box that the key brought take every repeat', () => {
      // Measured in Windows 95 Paint: the repeats of Enter held in Image >
      // Attributes closed the message boxes that the key had brought.
      const dialog = createDialog();
      dialog.keys.hostConnected();
      sendKey('keydown', 'Enter');
      void dialog.keys.showMessage(() => new Promise(() => undefined));
      const message = createDialog();
      message.keys.hostConnected();

      const clicks = [1, 2, 3].map(() => {
        sendKey('keydown', 'Enter', true);
        return message.ok.click.mock.calls.length;
      });
      sendKey('keyup', 'Enter');
      message.keys.hostDisconnected();
      dialog.keys.hostDisconnected();

      expect(clicks).toEqual([1, 2, 3]);
      expect(dialog.ok.click).toHaveBeenCalledTimes(1);
    });

    test('keeps the key while another dialog stays open', () => {
      // A message box closed by a repeat: the one that follows it takes the
      // repeats as well.
      const dialog = createDialog();
      dialog.keys.hostConnected();
      sendKey('keydown', 'Enter');
      void dialog.keys.showMessage(() => new Promise(() => undefined));
      const first = createDialog();
      first.keys.hostConnected();
      sendKey('keydown', 'Enter', true);
      first.keys.hostDisconnected();
      const second = createDialog();
      second.keys.hostConnected();

      sendKey('keydown', 'Enter', true);
      sendKey('keyup', 'Enter');
      second.keys.hostDisconnected();
      dialog.keys.hostDisconnected();

      expect(second.ok.click).toHaveBeenCalledTimes(1);
    });

    test('takes the repeats of a key that went down before it opened', () => {
      // Measured in Windows 95 Paint: Help > About Paint chosen with Enter
      // in the menu, the key held, opened at the key-down and closed at the
      // first repeat; Image > Attributes opened by the mouse with Enter
      // held closed at the first repeat as well.
      const closed = createDialog();
      closed.keys.hostConnected();
      sendKey('keydown', 'Enter');
      closed.keys.hostDisconnected();
      const { ok, keys } = createDialog();
      keys.hostConnected();

      sendKey('keydown', 'Enter', true);
      const atFirstRepeat = ok.click.mock.calls.length;
      sendKey('keydown', 'Enter', true);
      keys.hostDisconnected();

      expect(atFirstRepeat).toBe(1);
      expect(ok.click).toHaveBeenCalledTimes(2);
    });
  });
});
