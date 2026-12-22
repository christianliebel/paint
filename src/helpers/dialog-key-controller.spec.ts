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
 * The shadow root of the application that the dialogs lie in.
 */
const APP = {};

/**
 * Returns a dialog with the buttons OK and Cancel and the controller of its
 * keys, which is connected.
 */
function createDialog(app: object = APP, letter = jest.fn()) {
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
    getRootNode: () => app,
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
    const show = () =>
      keys.showMessage(
        () => new Promise<void>((resolve) => closes.push(resolve)),
      );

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

  test.each([
    ['brings a message box', 'message'],
    ['closes the dialog', 'close'],
  ])(
    'lets Alt and a letter do nothing after a press that %s',
    (_case, result) => {
      const letter = jest.fn();
      const { cancelButton, root, keys, host } = createDialog(APP, letter);
      keys.hostConnected();
      Object.assign(cancelButton, { spaceHeld: true });
      root.activeElement = cancelButton;
      cancelButton.click.mockImplementation(() => {
        if (result === 'message') {
          void keys.showMessage(() => new Promise(() => undefined));
        } else {
          host.isConnected = false;
        }
      });

      window.dispatchEvent(
        Object.assign(new Event('keydown', { cancelable: true }), {
          key: 'i',
          code: 'KeyI',
          altKey: true,
          composedPath: () => [cancelButton],
        }),
      );
      keys.hostDisconnected();

      expect(cancelButton.click).toHaveBeenCalledTimes(1);
      expect(letter).not.toHaveBeenCalled();
    },
  );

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

    test('forgets the key as the dialog it went down in closes', () => {
      // A dialog closed by Enter: a dialog that opens afterwards, while the
      // key is still down, must not count on that key.
      const closed = createDialog();
      closed.keys.hostConnected();
      sendKey('keydown', 'Enter');
      closed.keys.hostDisconnected();
      const { ok, keys } = createDialog();
      keys.hostConnected();

      sendKey('keydown', 'Enter', true);
      sendKey('keydown', 'Enter', true);
      keys.hostDisconnected();

      expect(ok.click).not.toHaveBeenCalled();
    });

    test('lets the dialogs of another application not count', () => {
      // Two applications on one page: a dialog open in the other one does
      // not make this one take the repeats.
      const other = createDialog({});
      other.keys.hostConnected();
      sendKey('keydown', 'Enter');
      const { ok, keys } = createDialog();
      keys.hostConnected();

      sendKey('keydown', 'Enter', true);
      keys.hostDisconnected();
      other.keys.hostDisconnected();

      expect(other.ok.click).toHaveBeenCalledTimes(2);
      expect(ok.click).not.toHaveBeenCalled();
    });

    test('keeps a skipped repeat from anything else', () => {
      // Otherwise the push button that has the focus would take it.
      const { keys } = createDialog();
      keys.hostConnected();
      const behind = jest.fn();
      window.addEventListener('keydown', behind);

      const event = sendKey('keydown', 'Enter', true);
      window.removeEventListener('keydown', behind);
      keys.hostDisconnected();

      expect(event.defaultPrevented).toBe(true);
      expect(behind).not.toHaveBeenCalled();
    });

    test('takes no repeat of a key that went down before it opened', () => {
      // Not measured: Help > About Paint chosen with Enter in the menu, the
      // key held. No dialog saw it go down.
      const { ok, keys } = createDialog();
      keys.hostConnected();

      sendKey('keydown', 'Enter', true);
      sendKey('keydown', 'Enter', true);
      const whileHeld = ok.click.mock.calls.length;
      sendKey('keyup', 'Enter');
      sendKey('keydown', 'Enter');
      sendKey('keydown', 'Enter', true);
      keys.hostDisconnected();

      expect(whileHeld).toBe(0);
      expect(ok.click).toHaveBeenCalledTimes(2);
    });
  });
});
