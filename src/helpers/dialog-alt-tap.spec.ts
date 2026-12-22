import {
  getAltTapKeyDownStep,
  getAltTapKeyUpState,
  type AltTapState,
} from './dialog-alt-tap';

const CODES: Partial<Record<string, string>> = {
  Alt: 'AltLeft',
  AltGraph: 'AltRight',
  ' ': 'Space',
  i: 'KeyI',
  '4': 'Digit4',
};

/**
 * Plays key-downs (a name) and key-ups (`^` and a name) from the given
 * state and returns the states after each and whether each key-down was
 * taken (`!` after the state) or opened the menu (`menu`).
 */
function play(keys: string[], state: AltTapState = 'off'): string[] {
  let now = state;
  return keys.map((name) => {
    const up = name.startsWith('^');
    const key = up ? name.slice(1) : name.replace(/\*$/, '');
    if (up) {
      now = getAltTapKeyUpState(now, { key });
      return now;
    }
    const step = getAltTapKeyDownStep(now, {
      key,
      code: CODES[key] ?? key,
      repeat: name.endsWith('*'),
    });
    now = step.state;
    return now + (step.takes ? '!' : '') + (step.opensMenu ? ' menu' : '');
  });
}

describe('the mode after Alt', () => {
  // Measured in Windows 95 Paint, in Image > Attributes: after Alt pressed
  // and released, the first Esc did not close the dialog, the second did.
  test('waits after Alt pressed and released alone, until Esc', () => {
    expect(play(['Alt', '^Alt', 'Escape', 'Escape'])).toEqual([
      'armed',
      'waiting',
      'off!',
      'off',
    ]);
  });

  // Measured in Windows 95 Paint: the same after F10. The right Alt key
  // was read only with the space bar held on a push button; alone it is
  // taken as Alt here, not measured.
  test.each(['F10', 'AltGraph'])('waits after %s as well', (key) => {
    expect(play([key, `^${key}`]).pop()).toBe('waiting');
  });

  test('takes F10, which the browser would act on', () => {
    expect(play(['F10', 'F10*'])).toEqual(['armed!', 'armed!']);
  });

  // Measured in Windows 95 Paint: in the menu bar, a held Alt counts as
  // one press.
  test('counts a held Alt as one press', () => {
    expect(play(['Alt', 'Alt*', 'Alt*', '^Alt'])).toEqual([
      'armed',
      'armed',
      'armed',
      'waiting',
    ]);
  });

  // Not measured: whether Esc is eaten after Alt with a letter (Alt+W gave
  // Width the focus); here such an Alt is no tap.
  test.each([
    [['Alt', 'w', '^Alt'], 'off'],
    [['Alt', 'Tab', '^Alt'], 'off'],
  ])('does not wait after Alt with another key: %p', (keys, last) => {
    expect(play(keys).pop()).toBe(last);
  });

  // Not measured: Shift, Ctrl or the Command key between, which leave the
  // tap a tap here; Windows sends Ctrl with AltGr.
  test.each(['Shift', 'Control', 'Meta'])(
    'still waits with %s pressed between',
    (key) => {
      expect(play([key, 'Alt', key, '^Alt', `^${key}`]).pop()).toBe('waiting');
    },
  );

  test('ends the mode with a second Alt held down', () => {
    expect(play(['Alt', 'Alt*', '^Alt'], 'waiting')).toEqual([
      'off!',
      'off',
      'off',
    ]);
  });

  // Measured in Windows 95 Paint: Alt+Space, Alt+Shift+Space and then three
  // Esc closed the dialog, no Esc more; the space bar's press is taken by
  // the menu of the title bar before the dialog hears it.
  test.each([
    [['Alt', '^ ', '^Alt'], 'off'],
    [['Alt', 'Shift', '^ ', '^Shift', '^Alt'], 'off'],
    [['Alt', '^Shift', '^Alt'], 'waiting'],
  ])('disarms at the release of another key: %p', (keys, last) => {
    expect(play(keys).pop()).toBe(last);
  });

  test('does not wait after Alt released while the menu is open', () => {
    expect(getAltTapKeyUpState('armed', { key: 'Alt' }, true)).toBe('off');
  });

  test('does not wait after the release of an Alt pressed elsewhere', () => {
    expect(play(['^Alt'])).toEqual(['off']);
  });

  // Measured in Windows 95 Paint: Tab, a second Alt and the letter I ended
  // the mode without anything else (the focus stayed, I was not typed and
  // Inches not chosen); one Esc then closed the dialog.
  test.each([
    [['Tab'], ['off!']],
    [
      ['Alt', '^Alt'],
      ['off!', 'off'],
    ],
    [['i'], ['off!']],
  ])('ends the mode with %p and takes it', (keys, expected) => {
    expect(play(keys, 'waiting')).toEqual(expected);
  });

  // Measured in Windows 95 Paint: Alt and then Down opened the dialog's
  // menu with Move highlighted.
  test('opens the menu of the title bar with Down', () => {
    expect(play(['ArrowDown'], 'waiting')).toEqual(['off! menu']);
  });

  // Not measured: digits and punctuation marks, taken as letters; the
  // space bar, Enter and other keys, which end the mode and act anyway;
  // Shift alone, which leaves it.
  test.each([
    ['4', 'off!'],
    [',', 'off!'],
    ['Enter', 'off'],
    [' ', 'off'],
    ['ArrowUp', 'off'],
    ['Delete', 'off'],
    ['Shift', 'waiting'],
  ])('takes %p while waiting: %p', (key, expected) => {
    expect(play([key], 'waiting')).toEqual([expected]);
  });
});
