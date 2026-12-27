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

const HELD: Partial<Record<string, 'ctrlKey' | 'metaKey' | 'shiftKey'>> = {
  Control: 'ctrlKey',
  Meta: 'metaKey',
  Shift: 'shiftKey',
};

/**
 * Plays key-downs (a name) and key-ups (`^` and a name) from the given
 * state and returns the states after each and whether each key-down was
 * taken (`!` after the state) or opened the menu (`menu`). Shift, Ctrl and
 * the Command key count as held from their key-down to their key-up.
 */
function play(keys: string[], state: AltTapState = 'off'): string[] {
  let now = state;
  const held = new Set<string>();
  return keys.map((name) => {
    const up = name.startsWith('^');
    const key = up ? name.slice(1) : name.replace(/\*$/, '');
    const flag = HELD[key];
    if (up) {
      if (flag) {
        held.delete(flag);
      }
      now = getAltTapKeyUpState(now, { key });
      return now;
    }
    const step = getAltTapKeyDownStep(now, {
      key,
      code: CODES[key] ?? key,
      repeat: name.endsWith('*'),
      ctrlKey: held.has('ctrlKey'),
      metaKey: held.has('metaKey'),
      shiftKey: held.has('shiftKey'),
    });
    if (flag) {
      held.add(flag);
    }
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

  // Measured in Windows 95 Paint: the same after F10, after the right Alt
  // key of a US keyboard and after Ctrl+F10 (two rounds each).
  test.each([
    [['F10', '^F10']],
    [['AltGraph', '^AltGraph']],
    [['Control', 'F10', '^F10', '^Control']],
  ])('waits after %p as well', (keys) => {
    expect(play(keys).pop()).toBe('waiting');
  });

  // Measured in Windows 95 Paint, in Image > Attributes, two rounds each:
  // Shift down, Alt down, Alt up, Shift up made the dialog wait; with Ctrl
  // in place of Shift, in either order, one Esc closed it; Shift+F10 opened
  // the field's menu, and no waiting followed.
  test.each([
    [['Shift', 'Alt', '^Alt', '^Shift'], 'waiting'],
    [['Control', 'Alt', '^Alt', '^Control'], 'off'],
    [['Alt', 'Control', '^Control', '^Alt'], 'off'],
    [['Shift', 'F10', '^F10', '^Shift'], 'off'],
  ])('after %p: %s', (keys, last) => {
    expect(play(keys).pop()).toBe(last);
  });

  // Shift+F10 and Alt pressed while Ctrl is held are left to whatever else
  // acts on them: the field's menu opens, see isMenuKey().
  test.each([[['Shift', 'F10']], [['Control', 'Alt']]])(
    'takes no key of %p',
    (keys) => {
      expect(play(keys)).toEqual(['off', 'off']);
    },
  );

  // Not measured: Windows sends Ctrl with the AltGr key of a layout that
  // has one; the browser names that key AltGraph.
  test('waits after AltGraph pressed while Ctrl is held', () => {
    expect(play(['Control', 'AltGraph', '^Control', '^AltGraph']).pop()).toBe(
      'waiting',
    );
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

  // Not measured: Shift or the Command key between, which leave the tap a
  // tap here.
  test.each(['Shift', 'Meta'])('still waits with %s pressed between', (key) => {
    expect(play([key, 'Alt', key, '^Alt', `^${key}`]).pop()).toBe('waiting');
  });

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
  // Inches not chosen); one Esc then closed the dialog. The same with
  // Shift+Tab, 5, the full stop, the minus and the comma, with Ctrl+V,
  // Ctrl+Z and Ctrl+A, and with Shift+F10 (two rounds each).
  test.each([
    [['Tab'], ['off!']],
    [
      ['Alt', '^Alt'],
      ['off!', 'off'],
    ],
    [['i'], ['off!']],
    [
      ['Shift', 'Tab'],
      ['waiting', 'off!'],
    ],
    [['5'], ['off!']],
    [['.'], ['off!']],
    [['-'], ['off!']],
    [
      ['Control', 'v'],
      ['waiting', 'off!'],
    ],
    [
      ['Control', 'z'],
      ['waiting', 'off!'],
    ],
    [
      ['Control', 'a'],
      ['waiting', 'off!'],
    ],
    [
      ['Shift', 'F10'],
      ['waiting', 'off!'],
    ],
  ])('ends the mode with %p and takes it', (keys, expected) => {
    expect(play(keys, 'waiting')).toEqual(expected);
  });

  // Measured in Windows 95 Paint: the context-menu key opened nothing, and
  // the dialog still waited (the second Esc closed it, and the letter I
  // after the key was not chosen), in all five dialogs that wait. The same
  // in Image > Attributes after Shift+F1 (three rounds), Ctrl+F1 and
  // Ctrl+Tab.
  test.each([
    [
      ['ContextMenu', 'i'],
      ['waiting!', 'off!'],
    ],
    [
      ['Shift', 'F1', 'i'],
      ['waiting', 'waiting!', 'off!'],
    ],
    [
      ['Control', 'F1', 'i'],
      ['waiting', 'waiting!', 'off!'],
    ],
    [
      ['Control', 'Tab', 'i'],
      ['waiting', 'waiting!', 'off!'],
    ],
    // Measured in Windows 95 Paint, in Image > Attributes: Left, Right,
    // Ctrl+Left and Ctrl+Right with the focus on Pels, Right in Width, F2
    // and Ctrl+F2 did nothing, and the dialog still waited; the letter I
    // after F2 was not typed and ended it.
    [['ArrowLeft'], ['waiting!']],
    [['ArrowRight'], ['waiting!']],
    [
      ['Control', 'ArrowLeft'],
      ['waiting', 'waiting!'],
    ],
    [
      ['Control', 'ArrowRight'],
      ['waiting', 'waiting!'],
    ],
    [
      ['F2', 'i'],
      ['waiting!', 'off!'],
    ],
    [
      ['Control', 'F2', 'i'],
      ['waiting', 'waiting!', 'off!'],
    ],
    // Measured in Windows 95 Paint: Shift+Left and Shift+Right on Pels,
    // Shift+F2, F3, F4, F5 and F6 in Width did nothing, and the dialog
    // still waited.
    [
      ['Shift', 'ArrowLeft'],
      ['waiting', 'waiting!'],
    ],
    [
      ['Shift', 'ArrowRight'],
      ['waiting', 'waiting!'],
    ],
    [
      ['Shift', 'F2'],
      ['waiting', 'waiting!'],
    ],
    [['F3'], ['waiting!']],
    [['F4'], ['waiting!']],
    [['F5'], ['waiting!']],
    [['F6'], ['waiting!']],
  ])('passes %p over', (keys, expected) => {
    expect(play(keys, 'waiting')).toEqual(expected);
  });

  // Not measured: the Command key with a key, taken as Ctrl.
  test('ends the mode with the Command key and a letter', () => {
    expect(play(['Meta', 'v'], 'waiting')).toEqual(['waiting', 'off!']);
  });

  // Measured in Windows 95 Paint: Ctrl+Down, Ctrl+Up, Ctrl+Enter and
  // Ctrl+Space opened the menu of the title bar, as Down and the space bar
  // alone (three rounds) did; Ctrl+C copied nothing. Not measured: Ctrl
  // with Esc or a function key, and the Command key with a key that types
  // nothing, which do here what the key does without them.
  test.each([
    [['Control', 'ArrowDown'], 'off! menu'],
    [['Control', 'ArrowUp'], 'off! menu'],
    [['Control', 'Enter'], 'off! menu'],
    [['Control', ' '], 'off! menu'],
    [['Control', 'c'], 'off!'],
    [['Control', 'Escape'], 'off!'],
    [['Control', 'F5'], 'off'],
    [['Meta', 'F5'], 'off'],
    [['Meta', 'ArrowDown'], 'off! menu'],
  ])('after %p in the waiting: %s', (keys, last) => {
    expect(play(keys, 'waiting')).toEqual(['waiting', last]);
  });

  // Measured in Windows 95 Paint: Alt and then Down opened the dialog's
  // menu with Move highlighted, and so did the space bar (three rounds),
  // Up and Enter.
  test.each(['ArrowDown', ' ', 'ArrowUp', 'Enter'])(
    'opens the menu of the title bar with %p',
    (key) => {
      expect(play([key], 'waiting')).toEqual(['off! menu']);
    },
  );

  // Not measured: other keys, which end the mode and act anyway (F1, which
  // opens Help Topics in Windows 95, among them); Shift alone, which leaves
  // it.
  test.each([
    ['F1', 'off'],
    ['F7', 'off'],
    ['F12', 'off'],
    ['Delete', 'off'],
    ['Shift', 'waiting'],
  ])('takes %p while waiting: %p', (key, expected) => {
    expect(play([key], 'waiting')).toEqual([expected]);
  });

  // Measured in Windows 95 Paint: F10 ended the waiting (one Esc closed the
  // dialog).
  test('ends the mode with F10', () => {
    expect(play(['F10'], 'waiting')).toEqual(['off!']);
  });

  // Not measured: the Command key with Left, Right or F2, Shift or Ctrl
  // with F3 to F6, which end the mode here and act anyway.
  test.each([
    ['Meta', 'ArrowRight'],
    ['Meta', 'F2'],
    ['Shift', 'F3'],
    ['Control', 'F5'],
  ])('ends the mode with %p and %p', (modifier, key) => {
    expect(play([modifier, key], 'waiting')).toEqual(['waiting', 'off']);
  });

  // Not measured: the Command key with the context-menu key or Ctrl+Tab,
  // which are passed over here as without it.
  test.each([
    [
      ['Meta', 'ContextMenu'],
      ['waiting', 'waiting!'],
    ],
    [
      ['Meta', 'Control', 'Tab'],
      ['waiting', 'waiting', 'waiting!'],
    ],
    [
      ['Meta', 'Shift', 'F1'],
      ['waiting', 'waiting', 'waiting!'],
    ],
  ])('passes %p over', (keys, expected) => {
    expect(play(keys, 'waiting')).toEqual(expected);
  });
});
