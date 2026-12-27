import {
  dropsHeldButton,
  getAnswerByKey,
  getArrowKeyAction,
} from './message-box-keys';

/**
 * Returns a key press of the given key at the given place.
 */
function press(key: string, code: string, modifiers = {}) {
  return { key, code, ctrlKey: false, metaKey: false, ...modifiers };
}

describe('getAnswerByKey', () => {
  // Measured in Windows 95 Paint: Y answered Yes and N No.
  test.each([
    ['y', 'KeyY', 'yes'],
    ['Y', 'KeyY', 'yes'],
    ['n', 'KeyN', 'no'],
    // A German keyboard: the key marked Y lies where a US keyboard has Z.
    ['y', 'KeyZ', 'yes'],
    ['z', 'KeyY', undefined],
    // Option on a Mac: the key types no Latin letter, its place counts.
    ['¥', 'KeyY', 'yes'],
    ['a', 'KeyA', undefined],
    ['Enter', 'Enter', undefined],
  ])('answers %p at %p with %p', (key, code, answer) => {
    expect(getAnswerByKey(press(key, code), 'yes-no')).toBe(answer);
    expect(getAnswerByKey(press(key, code), 'yes-no-cancel')).toBe(answer);
  });

  test('gives no answer in a message box with OK only', () => {
    expect(getAnswerByKey(press('y', 'KeyY'), 'ok')).toBeUndefined();
  });

  test.each([{ ctrlKey: true }, { metaKey: true }])(
    'gives no answer with %p',
    (modifier) => {
      expect(
        getAnswerByKey(press('y', 'KeyY', modifier), 'yes-no'),
      ).toBeUndefined();
    },
  );
});

describe('getArrowKeyAction', () => {
  const SAVE = ['Yes', 'No', 'Cancel'];
  const BW = ['Yes', 'No'];
  const OK = ['OK'];
  const arrow = (key: string, altKey = false) => ({
    key,
    altKey,
    shiftKey: false,
    ctrlKey: false,
  });

  // Measured in Windows 95 Paint: the buttons, the button that has the
  // focus, an arrow key pressed one time after the other, and the buttons
  // that had the focus after each press (and the default line with it).
  test.each([
    [SAVE, 'Yes', 'ArrowRight', 'No Cancel Yes No'],
    [SAVE, 'No', 'ArrowLeft', 'Yes Cancel No Yes'],
    [SAVE, 'Yes', 'ArrowDown', 'No Cancel Yes'],
    [SAVE, 'Yes', 'ArrowUp', 'Cancel No Yes'],
    [BW, 'Yes', 'ArrowRight', 'No Yes No'],
    [BW, 'No', 'ArrowLeft', 'Yes No Yes'],
    [BW, 'Yes', 'ArrowDown', 'No'],
    [BW, 'No', 'ArrowUp', 'Yes'],
    [OK, 'OK', 'ArrowRight', 'OK'],
    [OK, 'OK', 'ArrowLeft', 'OK'],
    [OK, 'OK', 'ArrowDown', 'OK'],
    [OK, 'OK', 'ArrowUp', 'OK'],
  ])('in %p from %p, %p focuses %p', (buttons, from, key, expected) => {
    let focused = from;
    for (const next of expected.split(' ')) {
      const action = getArrowKeyAction(arrow(key), buttons, focused, false);
      expect(action).toEqual({ focus: next, press: undefined });
      focused = next;
    }
  });

  // Measured in Windows 95 Paint, in the question to save: Shift+Right from
  // Yes gave No, Ctrl+Right Cancel, Shift+Left from Cancel No, Ctrl+Left Yes.
  test.each([
    ['Yes', 'ArrowRight', { shiftKey: true }, 'No'],
    ['No', 'ArrowRight', { ctrlKey: true }, 'Cancel'],
    ['Cancel', 'ArrowLeft', { shiftKey: true }, 'No'],
    ['No', 'ArrowLeft', { ctrlKey: true }, 'Yes'],
  ])('from %p, %p with %p focuses %p', (from, key, modifier, to) => {
    const event = { ...arrow(key), ...modifier };
    expect(getArrowKeyAction(event, SAVE, from, false)?.focus).toBe(to);
  });

  // Measured in Windows 95 Paint: Alt+Right on Cancel and Alt+Left on Yes
  // of the question to save left the focus where it was. Not measured:
  // Alt+Up and Alt+Down.
  test.each(['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'])(
    'does nothing with Alt+%p',
    (key) => {
      expect(getArrowKeyAction(arrow(key, true), SAVE, 'No', false)).toEqual(
        {},
      );
      expect(getArrowKeyAction(arrow(key, true), SAVE, 'No', true)).toEqual({});
    },
  );

  // Measured in Windows 95 Paint: Home and End did nothing; the other keys
  // are not the arrows'.
  test.each(['Home', 'End', 'Tab', 'Enter', ' ', 'y'])(
    'leaves %p alone',
    (key) => {
      expect(getArrowKeyAction(arrow(key), SAVE, 'Yes', false)).toBeUndefined();
    },
  );

  // Measured in Windows 95 Paint: with the space bar held on Yes of the
  // question to save, Right pressed Yes at once; held on No, Left, Down and
  // Up pressed No. Not measured: the other message boxes.
  test.each([
    [SAVE, 'Yes', 'ArrowRight', 'No'],
    [SAVE, 'No', 'ArrowLeft', 'Yes'],
    [SAVE, 'No', 'ArrowDown', 'Cancel'],
    [SAVE, 'Cancel', 'ArrowRight', 'Yes'],
    [SAVE, 'Yes', 'ArrowLeft', 'Cancel'],
    [SAVE, 'No', 'ArrowUp', 'Yes'],
    [BW, 'No', 'ArrowDown', 'Yes'],
    [OK, 'OK', 'ArrowRight', 'OK'],
  ])('in %p with %p held, %p presses it', (buttons, held, key, to) => {
    expect(getArrowKeyAction(arrow(key), buttons, held, true)).toEqual({
      focus: to,
      press: held,
    });
  });

  // Measured in Windows 95 Paint, with the space bar held on No of the
  // question to save: Shift+Up, Ctrl+Left and Ctrl+Down pressed nothing and
  // moved the focus; held on Cancel, Shift+Right the same. Not measured:
  // the Command key, taken as Ctrl.
  test.each([
    ['No', 'ArrowUp', { shiftKey: true }, 'Yes'],
    ['No', 'ArrowLeft', { ctrlKey: true }, 'Yes'],
    ['No', 'ArrowDown', { ctrlKey: true }, 'Cancel'],
    ['Cancel', 'ArrowRight', { shiftKey: true }, 'Yes'],
    ['No', 'ArrowLeft', { metaKey: true }, 'Yes'],
  ])(
    'with %p held, %p with %p presses nothing and focuses %p',
    (held, key, modifier, to) => {
      const event = { ...arrow(key), ...modifier };
      expect(getArrowKeyAction(event, SAVE, held, true)).toEqual({
        focus: to,
        press: undefined,
      });
    },
  );

  // Not measured: the focus on none of the buttons.
  test('starts at either end without a focused button', () => {
    expect(getArrowKeyAction(arrow('ArrowRight'), SAVE, null, true)).toEqual({
      focus: 'Yes',
      press: undefined,
    });
    expect(getArrowKeyAction(arrow('ArrowLeft'), SAVE, null, false)).toEqual({
      focus: 'Cancel',
      press: undefined,
    });
  });
});

describe('dropsHeldButton', () => {
  // Measured in Windows 95 Paint: Shift pressed alone with the space bar
  // held on No of the question to save let go of No. Not measured: Ctrl
  // and the Command key alone, which keep it here.
  test.each([
    ['Shift', true],
    ['Control', false],
    ['Meta', false],
    ['ArrowUp', false],
    [' ', false],
  ])('%p: %p', (key, drops) => {
    expect(dropsHeldButton({ key })).toBe(drops);
  });
});
