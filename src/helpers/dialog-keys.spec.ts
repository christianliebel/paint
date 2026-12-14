import { focusNextStop, handleDialogKey, isTabStop } from './dialog-keys';

/**
 * Returns a part of a dialog that records whether it got the focus and
 * whether its text was selected.
 */
function createPart(tagName: string, input: Partial<HTMLInputElement> = {}) {
  return { tagName, focus: jest.fn(), select: jest.fn(), ...input };
}

type Part = ReturnType<typeof createPart>;

/**
 * Returns a shadow root that holds the given parts, one of them focused.
 */
function createRoot(parts: Part[], activeElement?: Part): ShadowRoot {
  return {
    querySelectorAll: () => parts,
    activeElement,
  } as unknown as ShadowRoot;
}

/**
 * Returns a key event whose target is the given part.
 */
function createEvent(key: string, target?: Part, shiftKey = false) {
  return {
    key,
    shiftKey,
    composedPath: () => (target ? [target] : []),
    preventDefault: jest.fn(),
    stopPropagation: jest.fn(),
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
// A part that is not an input stops Tab whatever its other properties say.
const GREY_BUTTON = createPart('PAINT-BUTTON', { disabled: true });
const UNCHOSEN_BUTTON = createPart('PAINT-BUTTON', {
  type: 'radio',
  checked: false,
});
const PARTS = [WIDTH, OTHER, CHOSEN, GREY, OK];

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

    expect(OK.focus).toHaveBeenCalled();
  });

  test('selects the text of a field it goes to', () => {
    focusNextStop(createRoot(PARTS, OK), 1);

    expect(WIDTH.focus).toHaveBeenCalled();
    expect(WIDTH.select).toHaveBeenCalled();
  });

  test('does nothing without a root', () => {
    expect(() => focusNextStop(null, 1)).not.toThrow();
  });
});

describe('handleDialogKey', () => {
  let ok: jest.Mock;
  let cancel: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    ok = jest.fn();
    cancel = jest.fn();
  });

  function press(event: ReturnType<typeof createEvent>, root?: ShadowRoot) {
    return handleDialogKey(
      event as unknown as KeyboardEvent,
      root ?? createRoot(PARTS, WIDTH),
      { ok, cancel },
    );
  }

  test('lets Esc cancel', () => {
    const event = createEvent('Escape', WIDTH);

    expect(press(event)).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  test('lets Enter in a field press OK', () => {
    const event = createEvent('Enter', WIDTH);

    expect(press(event)).toBe(true);
    expect(ok).toHaveBeenCalledTimes(1);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  test('leaves Enter to a button that has the focus', () => {
    const event = createEvent('Enter', OK);

    expect(press(event)).toBe(true);
    expect([ok.mock.calls.length, cancel.mock.calls.length]).toEqual([0, 0]);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  test.each([
    [false, CHOSEN],
    [true, OK],
  ])('moves the focus with Tab (Shift: %p)', (shiftKey, next) => {
    const event = createEvent('Tab', WIDTH, shiftKey);

    expect(press(event)).toBe(true);
    expect(next.focus).toHaveBeenCalled();
    // Otherwise the browser would move the focus a second time.
    expect(event.preventDefault).toHaveBeenCalled();
  });

  test('leaves other keys to the dialog', () => {
    const event = createEvent('a', WIDTH);

    expect(press(event)).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });
});
