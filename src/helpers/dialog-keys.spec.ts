import {
  clearDefaultButton,
  dropsHeldButton,
  findDefaultButton,
  findMnemonic,
  focusNextStop,
  getDefaultButton,
  getHeldButton,
  getMnemonicKey,
  handleDialogKey,
  isAltKey,
  isMnemonicPress,
  isPressRefused,
  isTabStop,
  setDefaultButton,
} from './dialog-keys';

/**
 * Returns a part of a dialog that records whether it got the focus, whether
 * its text was selected, whether it was clicked and which attributes it was
 * given. `attributes` are the attributes it has.
 */
function createPart(
  tagName: string,
  input?: Partial<Pick<HTMLInputElement, 'type' | 'checked' | 'disabled'>> & {
    spaceHeld?: boolean;
    href?: string;
  },
  attributes: Record<string, string> = {},
) {
  return {
    tagName,
    ...input,
    attributes,
    hasAttribute: (name: string) => name in attributes,
    focus: jest.fn(),
    select: jest.fn(),
    click: jest.fn(),
    forgetSpace: jest.fn(),
    toggleAttribute: jest.fn(),
  };
}

type Part = ReturnType<typeof createPart>;

/**
 * Returns whether a part matches a list of selectors made of tag names,
 * each with or without a property that the part must have, and of
 * attributes with the value the part must give them
 * (`input, a[href], [role="listbox"]`).
 */
function matchesSelector(part: Part, selectors: string): boolean {
  return selectors.split(',').some((selector) => {
    const match = /^([a-z-]*)(?:\[([a-z]+)(?:="([a-z]+)")?\])?$/.exec(
      selector.trim(),
    );
    if (!match) {
      throw new Error(`Selector not understood: ${selector}`);
    }
    const [, tagName, property = '', value] = match;
    if (value) {
      return part.attributes[property] === value;
    }
    return (
      part.tagName.toLowerCase() === tagName &&
      (property === '' || property in part)
    );
  });
}

/**
 * Returns a shadow root that holds the given parts, one of them focused.
 * It gives the parts that match the selector it is asked for.
 */
function createRoot(parts: Part[], activeElement?: Part | null): ShadowRoot {
  return {
    querySelectorAll: (selector: string) =>
      parts.filter((part) => matchesSelector(part, selector)),
    activeElement,
  } as unknown as ShadowRoot;
}

interface KeyOptions {
  shiftKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  code?: string;
  repeat?: boolean;
}

/**
 * Returns a key event whose target is the given part.
 */
function createEvent(key: string, target?: Part, options?: KeyOptions) {
  return {
    key,
    code: '',
    shiftKey: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    repeat: false,
    ...options,
    composedPath: () => (target ? [target] : []),
    preventDefault: jest.fn(),
    stopImmediatePropagation: jest.fn(),
  };
}

const WIDTH = createPart('INPUT', { type: 'text' });
const CHOSEN = createPart('INPUT', { type: 'radio', checked: true });
const OTHER = createPart('INPUT', { type: 'radio', checked: false });
const GREY = createPart('INPUT', {
  type: 'radio',
  checked: true,
  disabled: true,
});
const OK = createPart('PAINT-BUTTON');
const CANCEL = createPart('PAINT-BUTTON');
// A part that is not an input stops Tab whatever its other properties say.
const GREY_BUTTON = createPart('PAINT-BUTTON', { disabled: true });
const GREYED_BUTTON = createPart(
  'PAINT-BUTTON',
  {},
  { 'aria-disabled': 'true' },
);
const UNCHOSEN_BUTTON = createPart('PAINT-BUTTON', {
  type: 'radio',
  checked: false,
});
const PARTS = [WIDTH, OTHER, CHOSEN, GREY, OK, CANCEL];

describe('isTabStop', () => {
  test.each([
    ['a field', WIDTH, true],
    ['the chosen radio button', CHOSEN, true],
    ['another radio button', OTHER, false],
    ['a radio button that cannot be chosen', GREY, false],
    ['a button', OK, true],
    ['a part that is not an input but has disabled set', GREY_BUTTON, true],
    ['a greyed push button', GREYED_BUTTON, false],
    [
      'a part that is not an input but looks like a radio',
      UNCHOSEN_BUTTON,
      true,
    ],
  ])('says for %s: %p', (_, part, stop) => {
    expect(isTabStop(part)).toBe(stop);
  });
});

describe('focusNextStop', () => {
  beforeEach(() => jest.clearAllMocks());

  test('goes from a field to the chosen radio button', () => {
    focusNextStop(createRoot(PARTS, WIDTH), 1);

    expect(CHOSEN.focus).toHaveBeenCalled();
    expect(OTHER.focus).not.toHaveBeenCalled();
    // Only the text of a field is selected, not a radio button.
    expect(CHOSEN.select).not.toHaveBeenCalled();
  });

  test('goes from the first part back to the last one', () => {
    focusNextStop(createRoot(PARTS, WIDTH), -1);

    expect(CANCEL.focus).toHaveBeenCalled();
  });

  test('selects the text of a field it goes to', () => {
    focusNextStop(createRoot(PARTS, CANCEL), 1);

    expect(WIDTH.focus).toHaveBeenCalled();
    expect(WIDTH.select).toHaveBeenCalled();
  });

  test('goes to the links of the About dialog, not to other parts', () => {
    // The application's own About dialog has links; Tab goes to them.
    const link = createPart('A', { href: 'https://example.com' });
    const anchor = createPart('A');
    const parts = [OK, createPart('DIV'), anchor, link];

    focusNextStop(createRoot(parts, OK), 1);
    focusNextStop(createRoot(parts, link), 1);

    expect(link.focus).toHaveBeenCalledTimes(1);
    expect(anchor.focus).not.toHaveBeenCalled();
    expect(OK.focus).toHaveBeenCalledTimes(1);
  });

  test('does nothing without a root', () => {
    expect(() => focusNextStop(null, 1)).not.toThrow();
  });

  describe('in Options > Edit Colors', () => {
    // Measured in Windows 95 Paint: Tab goes from the basic colors to the
    // custom colors, Define Custom Colors, OK, Cancel and back to the basic
    // colors; Shift+Tab goes back.
    const basic = createPart('DIV', {}, { role: 'listbox' });
    const custom = createPart('DIV', {}, { role: 'listbox' });
    const define = createPart('PAINT-BUTTON');
    const label = createPart('SPAN');
    const parts = [label, basic, custom, define, OK, CANCEL];

    beforeEach(() => jest.clearAllMocks());

    test.each([
      ['the basic colors', basic, custom],
      ['the custom colors', custom, define],
      ['Cancel', CANCEL, basic],
    ])('goes on from %s', (_case, from, to) => {
      focusNextStop(createRoot(parts, from), 1);

      expect(to.focus).toHaveBeenCalled();
    });

    test('goes back from the basic colors to Cancel', () => {
      focusNextStop(createRoot(parts, basic), -1);

      expect(CANCEL.focus).toHaveBeenCalled();
      expect(label.focus).not.toHaveBeenCalled();
    });
  });
});

describe('getDefaultButton', () => {
  // Measured in Windows 95 Paint: OK is the default button as a dialog opens
  // and while a field or an option button has the focus; the default line
  // follows the focus to Cancel and to Default.
  const buttons = ['OK', 'Cancel', 'Default'];

  test.each([
    ['nothing focused, as the dialog opens', null, 'OK'],
    ['a field or an option button focused', 'Width', 'OK'],
    ['Cancel focused', 'Cancel', 'Cancel'],
    ['Default focused', 'Default', 'Default'],
    ['OK focused', 'OK', 'OK'],
  ])('%s: %s', (_case, focused, expected) => {
    expect(getDefaultButton(buttons, focused)).toBe(expected);
  });

  test('gives none without buttons', () => {
    expect(getDefaultButton([], null)).toBeUndefined();
  });

  // Measured in Windows 95 Paint, in Options > Edit Colors: OK is the
  // default button while the cells have the focus, though Define Custom
  // Colors comes first; the line goes to each push button with the focus.
  test.each([
    ['the cells focused', 'Cells', 'OK'],
    ['Define Custom Colors focused', 'Define', 'Define'],
    ['Cancel focused', 'Cancel', 'Cancel'],
  ])(
    'takes OK while no push button has the focus, with %s',
    (_case, focused, expected) => {
      expect(getDefaultButton(['Define', 'OK', 'Cancel'], focused, 'OK')).toBe(
        expected,
      );
    },
  );
});

describe('findDefaultButton', () => {
  test.each([
    ['a field', WIDTH, OK],
    ['Cancel', CANCEL, CANCEL],
    ['nothing in the dialog', null, OK],
  ])('finds it with %s focused', (_case, focused, expected) => {
    expect(findDefaultButton(createRoot(PARTS, focused))).toBe(expected);
  });

  test('finds it for what gets the focus', () => {
    const root = createRoot(PARTS, CANCEL);

    expect(findDefaultButton(root, null)).toBe(OK);
    expect(findDefaultButton(root, WIDTH)).toBe(OK);
  });

  test('finds none without a root', () => {
    expect(findDefaultButton(null)).toBeUndefined();
  });

  test('takes the push button marked as the default while none has the focus', () => {
    const define = createPart('PAINT-BUTTON');
    const ok = createPart('PAINT-BUTTON', {}, { 'default-button': '' });
    const root = createRoot([define, ok, CANCEL], null);

    expect(findDefaultButton(root)).toBe(ok);
    expect(findDefaultButton(root, define)).toBe(define);
  });
});

describe('setDefaultButton', () => {
  beforeEach(() => jest.clearAllMocks());

  test.each([
    ['a field', WIDTH, [true, false]],
    ['Cancel', CANCEL, [false, true]],
    ['nothing in the dialog', null, [true, false]],
  ])('marks the default button with %s focused', (_case, focused, marks) => {
    setDefaultButton(createRoot(PARTS, focused));

    expect(OK.toggleAttribute).toHaveBeenCalledWith('default', marks[0]);
    expect(CANCEL.toggleAttribute).toHaveBeenCalledWith('default', marks[1]);
    expect(WIDTH.toggleAttribute).not.toHaveBeenCalled();
  });

  test('marks OK again where the focus leaves Cancel for the outside', () => {
    // The focus has not moved yet while it is leaving Cancel; what gets it
    // lies outside the dialog.
    setDefaultButton(createRoot(PARTS, CANCEL), null);

    expect(OK.toggleAttribute).toHaveBeenCalledWith('default', true);
    expect(CANCEL.toggleAttribute).toHaveBeenCalledWith('default', false);
  });
});

describe('clearDefaultButton', () => {
  beforeEach(() => jest.clearAllMocks());

  test('takes the line from every push button', () => {
    clearDefaultButton(createRoot(PARTS, CANCEL));

    expect(OK.toggleAttribute).toHaveBeenCalledWith('default', false);
    expect(CANCEL.toggleAttribute).toHaveBeenCalledWith('default', false);
    expect(WIDTH.toggleAttribute).not.toHaveBeenCalled();
  });
});

describe('getHeldButton', () => {
  const held = createPart('PAINT-BUTTON', { spaceHeld: true });

  test.each([
    ['a button with the space bar held', held, held],
    ['a button without it', OK, undefined],
    ['a field', WIDTH, undefined],
    ['nothing', undefined, undefined],
  ])('finds it with %s focused', (_case, focused, expected) => {
    expect(getHeldButton(createRoot(PARTS, focused))).toBe(expected);
  });
});

describe('dropsHeldButton', () => {
  // Measured in Windows 95 Paint, with the space bar held on No of the
  // question to save: Shift, Ctrl, Alt+Up and Alt+Down let go of No; Shift
  // held down before did not. Not measured: the Command key, taken as Ctrl;
  // Alt+Left and Alt+Right.
  test.each([
    ['Shift', false, false, true],
    ['Control', false, false, true],
    ['Meta', false, false, true],
    ['Shift', false, true, false],
    ['ArrowUp', true, false, true],
    ['ArrowDown', true, false, true],
    ['ArrowLeft', true, false, false],
    ['ArrowUp', false, false, false],
    [' ', false, false, false],
    ['CapsLock', false, false, false],
    ['Alt', false, false, false],
  ])('%p, Alt %p, repeat %p: %p', (key, altKey, repeat, drops) => {
    expect(dropsHeldButton({ key, altKey, repeat })).toBe(drops);
  });
});

describe('isPressRefused', () => {
  // Measured in Windows 95 Paint: with the space bar held on Cancel, a
  // click on Default did not press it; without the space bar it did. With
  // the space bar held on OK of View > Zoom > Custom, a click on 200 % did
  // not choose it.
  const held = createPart('PAINT-BUTTON', { spaceHeld: true });

  test.each([
    ['another button, the space bar held on Cancel', held, OK, true],
    ['an option button, the space bar held on OK', held, OTHER, true],
    ['an option button, the space bar not held', OK, OTHER, false],
    ['the held button itself', held, held, false],
    ['a button, the space bar not held', CANCEL, OK, false],
    ['a button, nothing focused', undefined, OK, false],
  ])('says for %s: %p', (_case, focused, pressed, expected) => {
    expect(isPressRefused(createRoot(PARTS, focused), pressed)).toBe(expected);
  });
});

describe('isAltKey', () => {
  // Measured in Windows 95 Paint: the right Alt key with the space bar held
  // on a push button did what the left one does.
  test.each([
    ['Alt', true],
    ['AltGraph', true],
    ['Control', false],
    ['Shift', false],
    ['a', false],
  ])('takes %p as an Alt key: %p', (key, expected) => {
    expect(isAltKey(key)).toBe(expected);
  });
});

describe('getMnemonicKey', () => {
  test.each([
    // Letters as getKeyLetter() takes them, also by their place.
    ['I', 'KeyI', 'i'],
    ['ˆ', 'KeyI', 'i'],
    // Digits by the key they type or by their place (Alt with a digit on a
    // Mac types another character).
    ['4', 'Digit4', '4'],
    ['8', 'Numpad8', '8'],
    ['¡', 'Digit1', '1'],
    ['Enter', 'Enter', undefined],
    [' ', 'Space', undefined],
  ])('takes %p at %p for %p', (key, code, expected) => {
    expect(getMnemonicKey({ key, code })).toBe(expected);
  });
});

describe('isMnemonicPress', () => {
  // Measured in Windows 95 Paint: every underlined letter works alone while
  // the focus is not in a field; with Alt it works everywhere.
  const plain = { altKey: false, ctrlKey: false, metaKey: false };

  test.each([
    ['a letter alone on an option button', plain, CHOSEN, true],
    ['a letter alone on a push button', plain, OK, true],
    ['a letter alone in a field, which types it', plain, WIDTH, false],
    ['Alt and a letter in a field', { ...plain, altKey: true }, WIDTH, true],
    ['Ctrl and a letter', { ...plain, ctrlKey: true }, CHOSEN, false],
    ['the Command key and a letter', { ...plain, metaKey: true }, OK, false],
  ])('%s: %p', (_case, keys, target, expected) => {
    expect(isMnemonicPress(keys, target)).toBe(expected);
  });
});

describe('findMnemonic', () => {
  test('finds the action of a letter or a digit', () => {
    const inches = jest.fn();
    const zoom = jest.fn();
    const find = findMnemonic({ i: inches, 8: zoom });

    find({ key: 'I', code: 'KeyI' } as KeyboardEvent)?.();
    find({ key: '8', code: 'Digit8' } as KeyboardEvent)?.();

    expect([inches, zoom].map((action) => action.mock.calls.length)).toEqual([
      1, 1,
    ]);
    expect(find({ key: 'x', code: 'KeyX' } as KeyboardEvent)).toBeUndefined();
    expect(find({ key: 'Tab', code: 'Tab' } as KeyboardEvent)).toBeUndefined();
  });
});

describe('handleDialogKey', () => {
  let cancel: jest.Mock;
  let mnemonicAction: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    cancel = jest.fn();
    mnemonicAction = jest.fn();
  });

  function press(event: ReturnType<typeof createEvent>, root?: ShadowRoot) {
    return handleDialogKey(
      event as unknown as KeyboardEvent,
      root ?? createRoot(PARTS, WIDTH),
      {
        cancel,
        mnemonic: findMnemonic({ i: mnemonicAction }),
      },
    );
  }

  test('lets Esc cancel', () => {
    const event = createEvent('Escape', WIDTH);

    expect(press(event)).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
  });

  test('lets Esc press the push button held with the space bar', () => {
    // Measured in Windows 95 Paint: with the space bar held on OK, Esc
    // closed Image > Attributes, Stretch and Skew, Flip and Rotate and
    // View > Zoom > Custom with their changes applied; with No held in the
    // question to enlarge the picture for a paste, Esc answered No.
    const order: string[] = [];
    const held = createPart('PAINT-BUTTON', { spaceHeld: true });
    held.click.mockImplementation(() => order.push('press'));
    cancel.mockImplementation(() => order.push('cancel'));
    const event = createEvent('Escape', held);

    expect(press(event, createRoot([WIDTH, held, CANCEL], held))).toBe(true);
    // Cancel follows as far as the dialog is still there, see DialogKeys.
    expect(order).toEqual(['press', 'cancel']);
    expect(held.forgetSpace).toHaveBeenCalledTimes(1);
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
  });

  test('lets Esc drop the held button where it does not close', () => {
    // Measured in Windows 95 Paint, in the question about black and white,
    // two rounds each: with Yes or No held with the space bar, Esc showed
    // the button at rest and pressed nothing; the question stayed.
    const held = createPart('PAINT-BUTTON', { spaceHeld: true });
    const event = createEvent('Escape', held);

    const taken = handleDialogKey(
      event as unknown as KeyboardEvent,
      createRoot([held, CANCEL], held),
      { cancel, cancels: () => false },
    );

    expect(taken).toBe(true);
    expect(held.forgetSpace).toHaveBeenCalledTimes(1);
    expect(held.click).not.toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
  });

  test.each([
    ['a field', WIDTH],
    ['an option button', CHOSEN],
  ])('lets Enter in %s press the default button', (_case, target) => {
    const event = createEvent('Enter', target);

    expect(press(event, createRoot(PARTS, target))).toBe(true);
    expect(OK.click).toHaveBeenCalledTimes(1);
    expect(CANCEL.click).not.toHaveBeenCalled();
    expect(event.preventDefault).toHaveBeenCalled();
  });

  test.each([
    ['a field', WIDTH],
    ['Cancel', CANCEL],
    ['nothing in the dialog', null],
  ])(
    'lets Enter press the button that shows the line with %s focused',
    (_case, focused) => {
      const root = createRoot(PARTS, focused);
      setDefaultButton(root);
      const marked = [OK, CANCEL].filter(({ toggleAttribute }) =>
        toggleAttribute.mock.calls.some(([, on]) => on === true),
      );
      // Enter is taken by the button that has the focus, see below; the
      // dialog's keys press the default button for any other part.
      handleDialogKey(createEvent('Enter') as unknown as KeyboardEvent, root, {
        cancel,
      });
      const pressed = [OK, CANCEL].filter(
        ({ click }) => click.mock.calls.length > 0,
      );

      expect(marked).toHaveLength(1);
      expect(pressed).toEqual(marked);
    },
  );

  test('presses the default button again on a repeat of a held Enter', () => {
    // Measured in Windows 95 Paint: every repeat of a held Enter acts.
    press(createEvent('Enter', WIDTH, { repeat: true }));

    expect(OK.click).toHaveBeenCalledTimes(1);
  });

  test.each([
    ['a push button', CANCEL],
    ['a link', createPart('A')],
  ])('leaves Enter to %s that has the focus', (_case, target) => {
    const event = createEvent('Enter', target);

    expect(press(event, createRoot(PARTS, target))).toBe(true);
    expect([OK.click, CANCEL.click, cancel].map((f) => f.mock.calls)).toEqual([
      [],
      [],
      [],
    ]);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  test.each([
    [false, CHOSEN],
    [true, CANCEL],
  ])('moves the focus with Tab (Shift: %p)', (shiftKey, next) => {
    const event = createEvent('Tab', WIDTH, { shiftKey });

    expect(press(event)).toBe(true);
    expect(next.focus).toHaveBeenCalled();
    // Otherwise the browser would move the focus a second time.
    expect(event.preventDefault).toHaveBeenCalled();
  });

  test('presses a button held with the space bar after Tab moved on', () => {
    // Measured in Windows 95 Paint: Tab while the space bar is held on
    // Cancel closed the dialog; on Default it filled in the default size,
    // and the focus went on to Width.
    const order: string[] = [];
    const held = createPart('PAINT-BUTTON', { spaceHeld: true });
    held.click.mockImplementation(() => order.push('click'));
    WIDTH.focus.mockImplementation(() => order.push('focus'));
    const event = createEvent('Tab', held);

    expect(press(event, createRoot([WIDTH, held], held))).toBe(true);
    expect(order).toEqual(['focus', 'click']);
  });

  test('presses no held button with Shift+Tab', () => {
    // Measured in Windows 95 Paint: Shift+Tab with the space bar held on
    // Default did not press it; the focus went to Cancel.
    const held = createPart('PAINT-BUTTON', { spaceHeld: true });
    const before = createPart('PAINT-BUTTON');
    const event = createEvent('Tab', held, { shiftKey: true });

    expect(press(event, createRoot([WIDTH, before, held], held))).toBe(true);
    expect(before.focus).toHaveBeenCalled();
    expect(held.click).not.toHaveBeenCalled();
  });

  test.each([
    ['with Alt presses it first', { altKey: true }, ['click', 'letter']],
    ['alone does not press it', {}, ['letter']],
  ])(
    'a letter while the space bar is held on a button %s',
    (_case, options, expected) => {
      // Measured in Windows 95 Paint: Alt+W with Default held gave the
      // default size, then Width had the focus; H alone with Cancel held
      // went to Height and pressed nothing.
      const order: string[] = [];
      const held = createPart('PAINT-BUTTON', { spaceHeld: true });
      held.click.mockImplementation(() => order.push('click'));
      mnemonicAction.mockImplementation(() => order.push('letter'));
      const event = createEvent('i', held, { code: 'KeyI', ...options });

      expect(press(event, createRoot([WIDTH, held], held))).toBe(true);
      expect(order).toEqual(expected);
      expect(held.forgetSpace).toHaveBeenCalledTimes(expected.length - 1);
    },
  );

  test.each([
    ['leaves it to the dialog when', true, 0],
    ['lets it act at once without', false, 1],
  ])(
    'a letter after the press of the held button %s the dialog says',
    (_case, later, atOnce) => {
      // Measured in Windows 95 Paint: Alt+W with Default held, where the
      // letter acts after the press; see DialogKeys for a press that
      // closes the dialog or brings a message box.
      const held = createPart('PAINT-BUTTON', { spaceHeld: true });
      const event = createEvent('i', held, { code: 'KeyI', altKey: true });
      const afterPress = jest.fn();

      handleDialogKey(
        event as unknown as KeyboardEvent,
        createRoot([WIDTH, held], held),
        {
          cancel,
          mnemonic: findMnemonic({ i: mnemonicAction }),
          ...(later ? { afterPress } : {}),
        },
      );

      expect(held.click).toHaveBeenCalledTimes(1);
      expect(afterPress.mock.calls).toEqual(later ? [[mnemonicAction]] : []);
      expect(mnemonicAction).toHaveBeenCalledTimes(atOnce);
    },
  );

  test('lets a letter act at once without a held button', () => {
    const event = createEvent('i', CHOSEN, { code: 'KeyI', altKey: true });
    const afterPress = jest.fn();

    handleDialogKey(
      event as unknown as KeyboardEvent,
      createRoot(PARTS, CHOSEN),
      { cancel, mnemonic: findMnemonic({ i: mnemonicAction }), afterPress },
    );

    expect(mnemonicAction).toHaveBeenCalledTimes(1);
    expect(afterPress).not.toHaveBeenCalled();
  });

  test.each([
    ['Alt and a letter no control has', 'x', { code: 'KeyX', altKey: true }, 1],
    [
      'Alt and a digit no control has',
      '9',
      { code: 'Digit9', altKey: true },
      1,
    ],
    ['Alt itself', 'Alt', { code: 'AltLeft', altKey: true }, 0],
    ['a letter alone', 'x', { code: 'KeyX' }, 0],
    [
      'Ctrl+Alt and a letter',
      'x',
      { code: 'KeyX', altKey: true, ctrlKey: true },
      0,
    ],
  ])(
    'lets the held button go without a press at %s (%#)',
    (_case, key, options, forgotten) => {
      // Measured in Windows 95 Paint: Alt+X with the space bar held on
      // Default of Image > Attributes, and Alt+9 or Alt+1 with it held on
      // OK of Flip and Rotate while the angles were disabled: the button
      // showed at rest, was not pressed, and the release did nothing. Alt
      // must not let it go as it goes down, as Alt and a letter of a
      // control press it. Not measured: a letter alone, and Ctrl with Alt
      // (as AltGr types); they leave it held.
      const held = createPart('PAINT-BUTTON', { spaceHeld: true });
      const event = createEvent(key, held, options);

      expect(press(event, createRoot([WIDTH, held], held))).toBe(false);
      expect(held.forgetSpace).toHaveBeenCalledTimes(forgotten);
      expect(held.click).not.toHaveBeenCalled();
    },
  );

  test('presses no button with Tab where the space bar is not held', () => {
    press(createEvent('Tab', OK), createRoot(PARTS, OK));

    expect(OK.click).not.toHaveBeenCalled();
  });

  test.each([
    ['alone on an option button', CHOSEN, {}, 1],
    ['alone on a push button', OK, {}, 1],
    ['with Alt in a field', WIDTH, { altKey: true }, 1],
    ['alone in a field', WIDTH, {}, 0],
    ['with Ctrl', CHOSEN, { ctrlKey: true }, 0],
  ])('does what the letter says %s', (_case, target, options, calls) => {
    const event = createEvent('i', target, { code: 'KeyI', ...options });

    expect(press(event, createRoot(PARTS, target))).toBe(calls > 0);
    expect(mnemonicAction).toHaveBeenCalledTimes(calls);
    expect(event.preventDefault).toHaveBeenCalledTimes(calls);
  });

  test('leaves other keys to the dialog', () => {
    const event = createEvent('a', CHOSEN, { code: 'KeyA' });

    expect(press(event)).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });
});
