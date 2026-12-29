import type { LitElement } from 'lit';
import { isActiveApp, onActiveAppChange } from './active-app';
import {
  DialogKeys,
  type DialogKeyOptions,
  isWaitingAfterAlt,
  endTitleMenuWaiting,
  startTitleMenuWaiting,
  keepsWaiting,
  moveTitleMenuWaiting,
  waitAsAfterAlt,
} from './dialog-key-controller';

// The dialogs lie in the active application of the page, unless a test says
// otherwise.
jest.mock('./active-app', () => ({
  isActiveApp: jest.fn(() => true),
  onActiveAppChange: jest.fn(() => () => undefined),
}));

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
    hasAttribute: (name: string) => attributes.has(name),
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
function createDialog(letter = jest.fn(), extra?: Partial<DialogKeyOptions>) {
  const ok = createButton();
  const cancelButton = createButton();
  // The window of the dialog, whose title is not held.
  const paintWindow = {
    endDragByKey: jest.fn<boolean, [KeyboardEvent]>(() => false),
    dropsKeyOfDrag: jest.fn<boolean, [KeyboardEvent]>(() => false),
  };
  const root = Object.assign(new EventTarget(), {
    activeElement: null as Button | null,
    querySelector: (selector: string) =>
      selector === 'paint-window' ? paintWindow : null,
    querySelectorAll: (selector: string) =>
      selector === 'paint-button' ? [ok, cancelButton] : [],
  });
  const host = Object.assign(new EventTarget(), {
    addController: jest.fn(),
    renderRoot: root,
    shadowRoot: root,
    isConnected: true,
  });
  const cancel = jest.fn();
  const keys = new DialogKeys(host as unknown as LitElement, {
    cancel,
    mnemonic: (event) => (event.key === 'i' ? letter : undefined),
    ...extra,
  });
  return { ok, cancelButton, root, cancel, keys, host, paintWindow };
}

function isDefault(button: Button): boolean {
  return button.attributes.has('default');
}

/**
 * Sends a key event to the window, as the keyboard does, and returns it.
 */
function sendKey(
  type: 'keydown' | 'keyup',
  key: string,
  repeat = false,
  modifiers?: Partial<Pick<KeyboardEvent, 'ctrlKey'>>,
) {
  const event = Object.assign(new Event(type, { cancelable: true }), {
    key,
    repeat,
    ...modifiers,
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

  // Measured in Windows 95 Paint: Esc while the title is held and moved
  // puts the window back, and the dialog stays open.
  test('leaves a key that ends the move of its window to the window', () => {
    const { cancel, keys, paintWindow } = createDialog();
    paintWindow.endDragByKey.mockReturnValue(true);

    keys.hostConnected();
    sendKey('keydown', 'Escape');
    keys.hostDisconnected();

    expect(paintWindow.endDragByKey).toHaveBeenCalledTimes(1);
    expect(cancel).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: Enter and Alt with a mnemonic while the
  // title is held do nothing, and Esc then closes the dialog. Alt pressed
  // and released alone while the title is held was not read; here it
  // leaves no waiting after Alt.
  test('leaves the keys to the window while its title is held', () => {
    const letter = jest.fn();
    const { ok, cancel, keys, paintWindow } = createDialog(letter);
    paintWindow.dropsKeyOfDrag.mockReturnValue(true);

    keys.hostConnected();
    sendKey('keydown', 'Enter');
    sendKey('keydown', 'Alt');
    sendKey('keyup', 'Alt');
    sendKey('keydown', 'i');
    paintWindow.dropsKeyOfDrag.mockReturnValue(false);
    sendKey('keydown', 'Escape');
    keys.hostDisconnected();

    expect(ok.click).not.toHaveBeenCalled();
    expect(letter).not.toHaveBeenCalled();
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  test('leaves Esc to the window before the waiting after Alt', () => {
    const { cancel, keys, paintWindow } = createDialog();
    paintWindow.endDragByKey.mockImplementation(
      (event: KeyboardEvent) => event.key === 'Escape',
    );

    keys.hostConnected();
    sendKey('keydown', 'Alt');
    sendKey('keyup', 'Alt');
    sendKey('keydown', 'Escape');
    keys.hostDisconnected();

    expect(paintWindow.endDragByKey).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'Escape' }),
    );
    expect(cancel).not.toHaveBeenCalled();
  });

  // Another application of the page, or the page itself, was used last.
  test('leaves the keys alone while its application is not active', () => {
    const { cancel, keys, host } = createDialog();
    jest
      .mocked(isActiveApp)
      .mockImplementation((node) => node !== (host as unknown as Node));

    keys.hostConnected();
    const event = sendKey('keydown', 'Escape');
    keys.hostDisconnected();
    jest.mocked(isActiveApp).mockImplementation(() => true);

    expect(cancel).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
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

  // Measured in Windows 95 Paint: with the space bar held on OK of Image >
  // Attributes, Shift let go of OK; Shift held down before did not.
  test.each([
    [false, 1],
    [true, 0],
  ])(
    'lets go of the held button at Shift (repeat %p): %p times',
    (repeat, times) => {
      const { cancelButton, root, keys } = createDialog();
      keys.hostConnected();
      Object.assign(cancelButton, { spaceHeld: true });
      root.activeElement = cancelButton;

      sendKey('keydown', 'Shift', repeat);
      keys.hostDisconnected();

      expect(cancelButton.forgetSpace).toHaveBeenCalledTimes(times);
      expect(cancelButton.click).not.toHaveBeenCalled();
    },
  );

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

  test('lets Alt and a letter act once, not again after a later message', async () => {
    const closes: (() => void)[] = [];
    let message: Promise<void> = Promise.resolve();
    const { keys, letter } = pressHeldCancel((dialog) => {
      message = showMessageUntilClosed(dialog.keys, closes);
    });
    closes[0]();
    await message;

    const later = showMessageUntilClosed(keys, closes);
    closes[1]();
    await later;
    keys.hostDisconnected();

    expect(letter).toHaveBeenCalledTimes(1);
  });

  test('forgets the letter of a press once the dialog is taken off the page', async () => {
    const closes: (() => void)[] = [];
    let message: Promise<void> = Promise.resolve();
    const { keys, letter } = pressHeldCancel((dialog) => {
      message = showMessageUntilClosed(dialog.keys, closes);
    });

    // Put back into the page while its message is still up.
    keys.hostDisconnected();
    keys.hostConnected();
    closes[0]();
    await message;
    keys.hostDisconnected();

    expect(letter).not.toHaveBeenCalled();
  });

  describe('after Alt pressed and released alone', () => {
    /**
     * Returns a connected dialog that Alt was pressed and released in.
     */
    function tapAlt(extra?: Partial<DialogKeyOptions>) {
      const dialog = createDialog(jest.fn(), extra);
      dialog.keys.hostConnected();
      sendKey('keydown', 'Alt');
      sendKey('keyup', 'Alt');
      return dialog;
    }

    test('lets the first Esc only end the mode', () => {
      // Measured in Windows 95 Paint: the first Esc did not close Image >
      // Attributes, the second did.
      const { cancel, keys } = tapAlt();

      const first = sendKey('keydown', 'Escape');
      const atFirst = cancel.mock.calls.length;
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect([atFirst, first.defaultPrevented]).toEqual([0, true]);
      expect(cancel).toHaveBeenCalledTimes(1);
    });

    /**
     * Returns how often one Esc cancels the dialog after Alt, once the
     * activity of the page changed by the given kind: with its own
     * application no longer active, or another one.
     */
    function cancelsAfterChange(
      kind: 'press' | 'focus',
      ownStopped: boolean,
    ): number {
      const { cancel, keys } = tapAlt();
      const [listener] = jest.mocked(onActiveAppChange).mock.lastCall ?? [];

      jest.mocked(isActiveApp).mockImplementation(() => !ownStopped);
      listener?.(kind);
      jest.mocked(isActiveApp).mockImplementation(() => true);
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();
      return cancel.mock.calls.length;
    }

    // A script of the page gave one of its elements the focus, say.
    test('ends the mode once its application stops being active', () => {
      expect(cancelsAfterChange('focus', true)).toBe(1);
    });

    // Another application of the page was used meanwhile, say.
    test('ends the mode once its application stops being active by a press', () => {
      expect(cancelsAfterChange('press', true)).toBe(1);
    });

    test('keeps the mode when another application stops being active', () => {
      expect(cancelsAfterChange('focus', false)).toBe(0);
    });

    test('no longer follows the application once the dialog is gone', () => {
      const stop = jest.fn();
      jest.mocked(onActiveAppChange).mockReturnValueOnce(stop);
      const { keys } = tapAlt();

      keys.hostDisconnected();

      expect(stop).toHaveBeenCalledTimes(1);
    });

    /**
     * Sends a press or a release of a mouse button, or the browser's
     * request for its menu, to the dialog, and returns it.
     */
    function sendPointer(
      target: EventTarget,
      type: string,
      button = 0,
      from: unknown = target,
    ) {
      const event = Object.assign(new Event(type, { cancelable: true }), {
        button,
        composedPath: () => [from],
        stopPropagation: jest.fn(),
      });
      target.dispatchEvent(event);
      return event;
    }

    test('ends the mode at a press of the left button', () => {
      // Measured in Windows 95 Paint: after a click into Width, on the face,
      // on Default, on Colors or on the picture behind the dialog (which
      // the dialog covers here), one Esc closed the dialog.
      const { cancel, keys, host } = tapAlt();

      sendPointer(host, 'pointerdown');
      const waits = isWaitingAfterAlt(host as unknown as Element);
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect([waits, cancel.mock.calls.length]).toEqual([false, 1]);
    });

    test('keeps the mode at the right and the middle button', () => {
      // Measured in Windows 95 Paint, two rounds each: after the right
      // button on the face, on Width, on OK and on the title bar, and the
      // middle button on the face, nothing opened, and the first Esc did
      // not close the dialog.
      const { cancel, keys, host } = tapAlt();

      const events = [
        sendPointer(host, 'pointerdown', 2),
        sendPointer(host, 'pointerup', 2),
        sendPointer(host, 'contextmenu', 2),
        sendPointer(host, 'pointerdown', 1),
      ];
      const waits = isWaitingAfterAlt(host as unknown as Element);
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect(events.map((event) => event.defaultPrevented)).toEqual([
        true,
        true,
        true,
        true,
      ]);
      // The parts of the dialog do not hear them.
      expect(
        events.map((event) => event.stopPropagation.mock.calls.length),
      ).toEqual([1, 1, 1, 1]);
      expect([waits, cancel.mock.calls.length]).toEqual([true, 0]);
      expect(isWaitingAfterAlt(host as unknown as Element)).toBe(false);
    });

    test('keeps the parts from the right button while the title menu waits', () => {
      // Measured in Windows 95 Paint: after an Alt tap, Down and Esc in
      // Image > Attributes, a right click on OK left the focus in Width.
      const { keys, host } = createDialog();
      keys.hostConnected();
      startTitleMenuWaiting(host as unknown as Element);

      const right = sendPointer(host, 'pointerdown', 2);
      endTitleMenuWaiting(host as unknown as Element);
      const after = sendPointer(host, 'pointerdown', 2);
      keys.hostDisconnected();

      expect(right.defaultPrevented).toBe(true);
      expect(right.stopPropagation).toHaveBeenCalledTimes(1);
      expect(after.stopPropagation).not.toHaveBeenCalled();
    });

    test('keeps the waiting after Alt when the title menu stops waiting', () => {
      const { keys, host } = tapAlt();
      const dialog = host as unknown as Element;

      startTitleMenuWaiting(dialog);
      endTitleMenuWaiting(dialog);
      const waits = isWaitingAfterAlt(dialog);
      keys.hostDisconnected();

      expect(waits).toBe(true);
    });

    test('keeps the focus in the dialog at a press beside it', () => {
      // Measured in Windows 95 Paint, after the Alt tap: a click on the
      // picture behind the dialog left Width with its selected text.
      const { keys, host, root, ok } = createDialog();
      keys.hostConnected();
      root.activeElement = ok;

      const beside = sendPointer(host, 'pointerdown');
      // A press on a part of the dialog, which the host hears on its way.
      const inside = sendPointer(host, 'pointerdown', 0, ok);
      // A release and the browser's request for its menu beside it.
      const release = sendPointer(host, 'pointerup');
      const menu = sendPointer(host, 'contextmenu');
      root.activeElement = null;
      const unfocused = sendPointer(host, 'pointerdown');
      keys.hostDisconnected();

      expect(
        [beside, inside, release, menu, unfocused].map(
          (event) => event.defaultPrevented,
        ),
      ).toEqual([true, false, false, false, false]);
    });

    test('hears the mouse before the parts of the dialog do', () => {
      const { keys, host } = createDialog();
      const add = jest.spyOn(host, 'addEventListener');

      keys.hostConnected();
      keys.hostDisconnected();

      expect(
        add.mock.calls.map(([type, , capture]) => [type, capture]),
      ).toEqual(
        ['pointerdown', 'pointerup', 'contextmenu'].map((type) => [type, true]),
      );
    });

    test.each([
      [
        'a key',
        () => {
          sendKey('keydown', 'i');
        },
      ],
      [
        'being taken off the page',
        (keys: DialogKeys) => keys.hostDisconnected(),
      ],
    ])('no longer counts as waiting after %s', (_, end) => {
      const { keys, host } = tapAlt();
      const waits = isWaitingAfterAlt(host as unknown as Element);

      end(keys);
      const after = isWaitingAfterAlt(host as unknown as Element);
      keys.hostDisconnected();

      expect([waits, after]).toEqual([true, false]);
    });

    test('leaves the right button alone while not waiting', () => {
      const { keys, host } = createDialog();
      keys.hostConnected();

      const press = sendPointer(host, 'pointerdown', 2);
      keys.hostDisconnected();

      expect(press.defaultPrevented).toBe(false);
    });

    test.each([
      ['connected', true, 0],
      ['once taken off the page', false, 1],
    ])('waits as after Alt when told so, %s', (_, connected, cancels) => {
      // Measured in Windows 95 Paint: a second Shift+F10 closed the menu
      // "What's This?" and left the dialog waiting; the first Esc did not
      // close it.
      const { cancel, keys, host } = createDialog();
      keys.hostConnected();
      if (!connected) {
        keys.hostDisconnected();
      }

      waitAsAfterAlt(host as unknown as Element);
      if (!connected) {
        keys.hostConnected();
      }
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect(cancel).toHaveBeenCalledTimes(cancels);
    });

    test('opens the menu of the title bar with Down', () => {
      // Measured in Windows 95 Paint: Alt and then Down opened the
      // dialog's menu.
      const open = jest.fn();
      const { keys } = tapAlt({ titleMenu: { open, isOpen: () => false } });

      sendKey('keydown', 'ArrowDown');
      keys.hostDisconnected();

      expect(open).toHaveBeenCalledTimes(1);
    });

    test('takes the letter that ends the mode', () => {
      // Measured in Windows 95 Paint: the letter I was not typed into Width.
      const { keys } = tapAlt();

      const letter = sendKey('keydown', 'i');
      keys.hostDisconnected();

      expect(letter.defaultPrevented).toBe(true);
    });

    test('lets Ctrl with a letter end the mode and do nothing else', () => {
      // Measured in Windows 95 Paint: after the tap, Ctrl+V pasted nothing,
      // and one Esc closed the dialog.
      const { cancel, keys } = tapAlt();

      const paste = sendKey('keydown', 'v', false, { ctrlKey: true });
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect(paste.defaultPrevented).toBe(true);
      expect(cancel).toHaveBeenCalledTimes(1);
    });

    test('does not wait after Alt+Space, which an earlier listener takes', () => {
      // Measured in Windows 95 Paint: Alt+Space and then three Esc closed
      // the dialog (the menu, its waiting, the dialog); the title bar's
      // menu takes the space bar before the dialog hears it.
      const { cancel, keys } = createDialog();
      const takeSpace = (event: Event) => {
        if ((event as KeyboardEvent).key === ' ') {
          event.stopImmediatePropagation();
        }
      };
      window.addEventListener('keydown', takeSpace, true);
      keys.hostConnected();

      sendKey('keydown', 'Alt');
      sendKey('keydown', ' ');
      sendKey('keyup', ' ');
      sendKey('keyup', 'Alt');
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();
      window.removeEventListener('keydown', takeSpace, true);

      expect(cancel).toHaveBeenCalledTimes(1);
    });

    test('does not wait after Alt released while the title menu is open', () => {
      const { cancel, keys } = createDialog(jest.fn(), {
        titleMenu: { open: jest.fn(), isOpen: () => true },
      });
      keys.hostConnected();

      sendKey('keydown', 'Alt');
      sendKey('keyup', 'Alt');
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect(cancel).toHaveBeenCalledTimes(1);
    });

    test('does not wait after Alt released when the window lost the focus', () => {
      // Alt+Tab on Windows: the release comes back without its press.
      const { cancel, keys } = createDialog();
      keys.hostConnected();

      sendKey('keydown', 'Alt');
      window.dispatchEvent(new Event('blur'));
      sendKey('keyup', 'Alt');
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect(cancel).toHaveBeenCalledTimes(1);
    });

    test('does not wait after Alt released while its message box shows', async () => {
      const { cancel, keys } = createDialog();
      keys.hostConnected();
      const closes: (() => void)[] = [];

      sendKey('keydown', 'Alt');
      const message = showMessageUntilClosed(keys, closes);
      sendKey('keyup', 'Alt');
      closes[0]();
      await message;
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect(cancel).toHaveBeenCalledTimes(1);
    });

    test('takes no key while its message box shows', () => {
      const { keys } = createDialog();
      keys.hostConnected();
      void keys.showMessage(() => new Promise(() => undefined));

      const f10 = sendKey('keydown', 'F10');
      keys.hostDisconnected();

      expect(f10.defaultPrevented).toBe(false);
    });

    test('does not wait once the dialog was put back into the page', () => {
      const { cancel, keys } = tapAlt();

      keys.hostDisconnected();
      keys.hostConnected();
      sendKey('keydown', 'Escape');
      keys.hostDisconnected();

      expect(cancel).toHaveBeenCalledTimes(1);
    });

    test('takes away every listener it adds', () => {
      const { keys, root, host } = createDialog();
      const listeners = new Map<string, number>();
      const count = (target: EventTarget) => {
        for (const [name, add] of [
          ['addEventListener', 1],
          ['removeEventListener', -1],
        ] as const) {
          jest
            .spyOn(target, name)
            .mockImplementation((...[type, listener, options]: unknown[]) => {
              const capture =
                typeof options === 'object'
                  ? !!(options as AddEventListenerOptions | null)?.capture
                  : !!options;
              // The same listener in the other phase is another one.
              const id = `${String(type)} ${String(listener)} ${String(capture)}`;
              listeners.set(id, (listeners.get(id) ?? 0) + add);
            });
        }
      };
      count(window);
      count(root);
      count(host);

      keys.hostConnected();
      const added = [...listeners.values()].filter((n) => n > 0).length;
      keys.hostDisconnected();
      jest.restoreAllMocks();

      expect(added).toBe(8);
      // Taking away one that was never added does nothing.
      expect([...listeners.values()].every((n) => n <= 0)).toBe(true);
    });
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

    test('lets the second message box take the repeat that closed the first', () => {
      // Measured in Windows 95 Paint: with two messages behind OK of Image
      // > Attributes, the second key-down of a held Enter closed the first
      // message and brought the second, which the next key-down closed.
      const dialog = createDialog();
      dialog.keys.hostConnected();
      sendKey('keydown', 'Enter');
      void dialog.keys.showMessage(() => new Promise(() => undefined));
      const first = createDialog();
      first.keys.hostConnected();
      first.ok.click.mockImplementation(() => first.keys.hostDisconnected());
      sendKey('keydown', 'Enter', true);
      const second = createDialog();
      second.keys.hostConnected();

      sendKey('keydown', 'Enter', true);
      sendKey('keyup', 'Enter');
      second.keys.hostDisconnected();
      dialog.keys.hostDisconnected();

      expect(
        [first.ok.click, second.ok.click, dialog.ok.click].map(
          (f) => f.mock.calls.length,
        ),
      ).toEqual([1, 1, 1]);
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
  describe('arrows between the push buttons', () => {
    /**
     * Returns a dialog with OK and Cancel whose buttons take the focus, the
     * given one focused.
     */
    function createFocusedDialog(
      focused: 'ok' | 'cancel',
      extra?: Partial<DialogKeyOptions>,
    ) {
      const dialog = createDialog(jest.fn(), extra);
      const { ok, cancelButton, root } = dialog;
      for (const button of [ok, cancelButton]) {
        Object.assign(button, {
          focus: () => (root.activeElement = button),
        });
      }
      root.activeElement = focused === 'ok' ? ok : cancelButton;
      dialog.keys.hostConnected();
      return dialog;
    }

    // Measured in Windows 95 Paint (2 of 2 each): in Flip and Rotate,
    // Stretch and Skew and View > Zoom > Custom every arrow went between OK
    // and Cancel; Shift with it changed nothing.
    test.each([
      ['ArrowRight', 'ok', 'cancel'],
      ['ArrowDown', 'ok', 'cancel'],
      ['ArrowLeft', 'ok', 'cancel'],
      ['ArrowUp', 'cancel', 'ok'],
      ['ArrowRight', 'cancel', 'ok'],
    ] as const)('moves the focus by %s from %s to %s', (key, from, to) => {
      const { ok, cancelButton, root, keys } = createFocusedDialog(from);

      const event = sendKey('keydown', key);
      keys.hostDisconnected();

      expect(root.activeElement).toBe(to === 'ok' ? ok : cancelButton);
      expect(event.defaultPrevented).toBe(true);
      expect(ok.click).not.toHaveBeenCalled();
      expect(cancelButton.click).not.toHaveBeenCalled();
    });

    // Measured in Windows 95 Paint (2 of 2 each): in Image > Attributes,
    // from OK, Right gave Cancel, Default and OK, Left Default, Cancel and
    // OK.
    test.each([
      ['ArrowRight', ['cancel', 'default', 'ok']],
      ['ArrowLeft', ['default', 'cancel', 'ok']],
    ] as const)('walks three push buttons by %s', (key, expected) => {
      const { ok, cancelButton, root, keys } = createFocusedDialog('ok');
      const defaultButton = createButton();
      Object.assign(defaultButton, {
        focus: () => (root.activeElement = defaultButton),
      });
      const buttons = { ok, cancel: cancelButton, default: defaultButton };
      root.querySelectorAll = (selector: string) =>
        selector === 'paint-button' ? [ok, cancelButton, defaultButton] : [];

      const walk = [1, 2, 3].map(() => {
        sendKey('keydown', key);
        return root.activeElement;
      });
      keys.hostDisconnected();

      expect(walk).toEqual(expected.map((name) => buttons[name]));
    });

    // Measured in Windows 95 Paint (2 of 2): Enter then pressed the button
    // that had the focus.
    test('lets Enter press the button that an arrow moved the focus to', () => {
      const { ok, cancelButton, keys } = createFocusedDialog('ok');

      sendKey('keydown', 'ArrowRight');
      sendKey('keydown', 'Enter');
      keys.hostDisconnected();

      expect(cancelButton.click).toHaveBeenCalledTimes(1);
      expect(ok.click).not.toHaveBeenCalled();
    });

    // As in the message boxes: an arrow while the space bar holds a button
    // down presses that button after the focus has moved on.
    test('presses the held button after moving the focus on', () => {
      const { ok, cancelButton, root, keys } = createFocusedDialog('ok');
      Object.assign(ok, { spaceHeld: true });
      let focusedAtPress: unknown;
      ok.click.mockImplementation(() => {
        focusedAtPress = root.activeElement;
      });

      sendKey('keydown', 'ArrowRight');
      keys.hostDisconnected();

      expect(ok.click).toHaveBeenCalledTimes(1);
      expect(focusedAtPress).toBe(cancelButton);
      expect(cancelButton.click).not.toHaveBeenCalled();
    });

    test('keeps a moving arrow from the dialog and from later listeners', () => {
      const onOtherKey = jest.fn();
      const later = jest.fn();
      const { keys } = createFocusedDialog('ok', { onOtherKey });
      window.addEventListener('keydown', later);

      sendKey('keydown', 'ArrowRight');
      window.removeEventListener('keydown', later);
      keys.hostDisconnected();

      expect(onOtherKey).not.toHaveBeenCalled();
      expect(later).not.toHaveBeenCalled();
    });

    test('moves the focus with Shift as without it', () => {
      const { cancelButton, root, keys } = createFocusedDialog('ok');

      window.dispatchEvent(
        Object.assign(new Event('keydown', { cancelable: true }), {
          key: 'ArrowRight',
          shiftKey: true,
          composedPath: () => [],
        }),
      );
      keys.hostDisconnected();

      expect(root.activeElement).toBe(cancelButton);
    });

    // Measured in Windows 95 Paint (2 of 2 each): in Options > Edit Colors
    // no arrow did anything on its push buttons.
    test('leaves the focus where the dialog keeps the arrows from them', () => {
      const onOtherKey = jest.fn();
      const { ok, root, keys } = createFocusedDialog('ok', {
        buttonArrows: false,
        onOtherKey,
      });

      sendKey('keydown', 'ArrowRight');
      keys.hostDisconnected();

      expect(root.activeElement).toBe(ok);
      expect(onOtherKey).toHaveBeenCalledTimes(1);
    });

    test('leaves another key on a push button to the dialog', () => {
      const onOtherKey = jest.fn();
      const { ok, root, keys } = createFocusedDialog('ok', { onOtherKey });

      sendKey('keydown', 'x');
      keys.hostDisconnected();

      expect(root.activeElement).toBe(ok);
      expect(onOtherKey).toHaveBeenCalledTimes(1);
    });

    test('leaves an arrow to the dialog where no push button has the focus', () => {
      const onOtherKey = jest.fn();
      const { root, keys } = createFocusedDialog('ok', { onOtherKey });
      root.activeElement = null;

      sendKey('keydown', 'ArrowRight');
      keys.hostDisconnected();

      expect(root.activeElement).toBeNull();
      expect(onOtherKey).toHaveBeenCalledTimes(1);
    });
  });
});

describe('keepsWaiting', () => {
  // Measured in Windows 95 Paint: the left button ended the waiting after
  // Alt and acted as it does anyway (also for the help of the dialog, which
  // hears only the presses that do not keep the waiting); the right and the
  // middle button did not, and opened nothing.
  test.each([
    ['pointerdown', 0, false],
    ['pointerup', 0, false],
    ['pointerdown', 2, true],
    ['pointerup', 2, true],
    ['pointerdown', 1, true],
    ['contextmenu', 0, true],
  ])('%s of button %i: %p', (type, button, keeps) => {
    expect(keepsWaiting({ type, button })).toBe(keeps);
  });
});

describe('startTitleMenuWaiting', () => {
  // Measured in Windows 95 Paint: after an Alt tap, Down and Esc, a right
  // click on Width, Inches or OK opened nothing, as in the waiting after
  // Alt.
  test('lets the dialog count as waiting while its title menu waits', () => {
    const dialog = {} as Element;
    expect(isWaitingAfterAlt(dialog)).toBe(false);
    startTitleMenuWaiting(dialog);
    expect(isWaitingAfterAlt(dialog)).toBe(true);
    endTitleMenuWaiting(dialog);
    expect(isWaitingAfterAlt(dialog)).toBe(false);
  });
});

describe('moveTitleMenuWaiting', () => {
  // A window in the shadow root of a dialog.
  const windowIn = (host: Element) =>
    ({ getRootNode: () => ({ host }) }) as unknown as Node;

  test('moves the waiting from the dialog of one window to another', () => {
    const first = {} as Element;
    const second = {} as Element;

    moveTitleMenuWaiting(undefined, windowIn(first));
    const firstWaits = isWaitingAfterAlt(first);
    moveTitleMenuWaiting(windowIn(first), windowIn(second));
    const moved = [isWaitingAfterAlt(first), isWaitingAfterAlt(second)];
    moveTitleMenuWaiting(windowIn(second), undefined);

    expect(firstWaits).toBe(true);
    expect(moved).toEqual([false, true]);
    expect(isWaitingAfterAlt(second)).toBe(false);
  });

  test('keeps the waiting when it moves to the same window', () => {
    const dialog = {} as Element;
    const window = windowIn(dialog);

    moveTitleMenuWaiting(undefined, window);
    moveTitleMenuWaiting(window, window);
    const waits = isWaitingAfterAlt(dialog);
    moveTitleMenuWaiting(window, undefined);

    expect(waits).toBe(true);
  });
});
