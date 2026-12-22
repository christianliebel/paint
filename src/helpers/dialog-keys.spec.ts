import {
  clearDefaultButton,
  findDefaultButton,
  findMnemonic,
  focusNextStop,
  getDefaultButton,
  getMnemonicKey,
  handleDialogKey,
  isMnemonicPress,
  isTabStop,
  setDefaultButton,
} from './dialog-keys';

/**
 * Returns a part of a dialog that records whether it got the focus, whether
 * its text was selected, whether it was clicked and which attributes it was
 * given.
 */
function createPart(
  tagName: string,
  input?: Partial<Pick<HTMLInputElement, 'type' | 'checked' | 'disabled'>>,
) {
  return {
    tagName,
    ...input,
    focus: jest.fn(),
    select: jest.fn(),
    click: jest.fn(),
    toggleAttribute: jest.fn(),
  };
}

type Part = ReturnType<typeof createPart>;

/**
 * Returns whether a part matches a list of selectors made of tag names,
 * each with or without an attribute that the part must have
 * (`input, a[href]`).
 */
function matchesSelector(part: Part, selectors: string): boolean {
  return selectors.split(',').some((selector) => {
    const match = /^\s*([a-z-]+)(?:\[([a-z]+)\])?\s*$/.exec(selector);
    if (!match) {
      throw new Error(`Selector not understood: ${selector}`);
    }
    const [, tagName, attribute = ''] = match;
    return (
      part.tagName.toLowerCase() === tagName &&
      (attribute === '' || attribute in part)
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

  test('does nothing without a root', () => {
    expect(() => focusNextStop(null, 1)).not.toThrow();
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

  test('leaves Enter to a push button that has the focus', () => {
    const event = createEvent('Enter', CANCEL);

    expect(press(event, createRoot(PARTS, CANCEL))).toBe(true);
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
