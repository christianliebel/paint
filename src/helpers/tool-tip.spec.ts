import {
  bringsToolTips,
  getToolTipPlace,
  TOOL_TIP_DELAY,
  ToolTipTimer,
} from './tool-tip';

describe('bringsToolTips', () => {
  // The application's own: a hovering pen counts like the mouse, a finger
  // brings no tip.
  test.each([
    ['mouse', true],
    ['pen', true],
    ['touch', false],
  ])('%s: %s', (pointerType, expected) => {
    expect(bringsToolTips(pointerType)).toBe(expected);
  });
});

describe('ToolTipTimer', () => {
  let events: string[];
  let timer: ToolTipTimer<string>;
  const at = (x: number, y: number) => ({ x, y });

  beforeEach(() => {
    jest.useFakeTimers();
    events = [];
    timer = new ToolTipTimer<string>({
      show: (button, { x, y }) => events.push(`show ${button} ${x},${y}`),
      hide: () => events.push('hide'),
      hearPage: (hear) => events.push(hear ? 'page on' : 'page off'),
    });
  });

  afterEach(() => {
    timer.reset();
    jest.useRealTimers();
  });

  /** Moves onto the button and waits until its tip shows. */
  function rest(button: string, x = 1, y = 2): void {
    timer.move(button, at(x, y));
    jest.advanceTimersByTime(TOOL_TIP_DELAY);
  }

  // Measured in Windows 95 Paint: no tip about 0.63 seconds after the
  // pointer's last message, the tip by about 0.67 seconds.
  test('shows the tip once the pointer has rested for the delay', () => {
    timer.move('Fill', at(40, 57));
    jest.advanceTimersByTime(627);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 627);
    expect(events).toEqual(['page on', 'show Fill 40,57']);
    expect(TOOL_TIP_DELAY).toBeGreaterThan(627);
    expect(TOOL_TIP_DELAY).toBeLessThanOrEqual(675);
  });

  // Measured in Windows 95 Paint: every move within the button, even of 1
  // pixel and also 1 pixel away and back, begins the wait again; the tip
  // shows the delay after the last move.
  test.each([
    ['1 pixel away', [[46, 79]], '46,79'],
    [
      '1 pixel away and back',
      [
        [46, 79],
        [45, 79],
      ],
      '45,79',
    ],
    [
      'in moves of 1 pixel',
      [
        [46, 79],
        [45, 79],
        [46, 79],
        [45, 79],
      ],
      '45,79',
    ],
  ])('begins the wait again at a move %s', (_name, moves, place) => {
    timer.move('Fill', at(45, 79));
    (moves as number[][]).forEach(([x, y]) => {
      jest.advanceTimersByTime(300);
      timer.move('Fill', at(x, y));
    });
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', `show Fill ${place}`]);
  });

  // Measured in Windows 95 Paint: a pointer message at the same place does
  // nothing.
  test('lets the wait run on at a message at the same place', () => {
    timer.move('Fill', at(45, 79));
    jest.advanceTimersByTime(300);
    timer.move('Fill', at(45, 79));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 300);
    expect(events).toEqual(['page on', 'show Fill 45,79']);
  });

  // Measured in Windows 95 Paint: with a tip shown, one move of 1 pixel and
  // moves of 1 pixel for 2 seconds keep it where it is.
  test('keeps a shown tip in place while the pointer moves within it', () => {
    rest('Fill', 45, 79);
    for (let step = 0; step < 20; step++) {
      timer.move('Fill', at(45 + (step % 2), 79));
      jest.advanceTimersByTime(100);
    }
    jest.advanceTimersByTime(TOOL_TIP_DELAY * 2);
    expect(events).toEqual(['page on', 'show Fill 45,79']);
  });

  // Measured in Windows 95 Paint: still there after 32 seconds.
  test('keeps the tip while the pointer rests', () => {
    rest('Fill');
    jest.advanceTimersByTime(60_000);
    expect(events[events.length - 1]).toBe('show Fill 1,2');
  });

  // Measured in Windows 95 Paint: 2 pixels to the right, the tip did not
  // move.
  test('keeps the tip where it is at a move within the button', () => {
    rest('Fill', 45, 79);
    timer.move('Fill', at(47, 79));
    jest.advanceTimersByTime(TOOL_TIP_DELAY * 2);
    expect(events).toEqual(['page on', 'show Fill 45,79']);
  });

  // Measured in Windows 95 Paint: the neighbour's tip came in the first
  // picture, placed by the new pointer.
  test("shows the neighbour's tip at once while a tip shows", () => {
    rest('Fill', 45, 79);
    timer.move('Select', at(45, 54));
    expect(events.at(-1)).toBe('show Select 45,54');
  });

  // Measured in Windows 95 Paint: another button always begins a full wait.
  test("does not show the neighbour's tip at once while one waits", () => {
    const most = TOOL_TIP_DELAY - 100;
    timer.move('Fill', at(45, 79));
    jest.advanceTimersByTime(most);
    timer.move('Select', at(45, 54));
    jest.advanceTimersByTime(most);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(TOOL_TIP_DELAY - most);
    expect(events.at(-1)).toBe('show Select 45,54');
  });

  // Measured in Windows 95 Paint: out to the picture, the tip goes at once;
  // back after 1.5 seconds, the full delay again.
  test('hides the tip off the buttons; back, the full delay applies', () => {
    rest('Fill');
    timer.move(undefined, at(300, 300));
    expect(events).toEqual(['page on', 'show Fill 1,2', 'hide', 'page off']);
    jest.advanceTimersByTime(1500);
    events = [];
    timer.move('Fill', at(1, 2));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Fill 1,2']);
  });

  // Measured in Windows 95 Paint: about 0.14 or 0.34 seconds off the
  // buttons with the tip shown, the full delay again after the return.
  test.each([140, 340])(
    'waits the full delay again after %i ms off the buttons',
    (time) => {
      rest('Fill', 45, 79);
      timer.move(undefined, at(71, 79));
      jest.advanceTimersByTime(time);
      events = [];
      timer.move('Fill', at(45, 79));
      jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
      expect(events).toEqual(['page on']);
      jest.advanceTimersByTime(1);
      expect(events).toEqual(['page on', 'show Fill 45,79']);
    },
  );

  // Measured in Windows 95 Paint: the wait begun on a button runs on while
  // the pointer is on the picture, the colour box or the tool box's empty
  // part. Back on the button at exactly the pixel left before it ends, the
  // tip shows when it ends; back 1 or 5 pixels away, or after the wait
  // ended, a full wait begins at the return. Another button always begins
  // a full wait. Read with about half the delay on the button.
  const half = Math.round(TOOL_TIP_DELAY / 2);
  const full = TOOL_TIP_DELAY;
  // "<case>: <button back on> <x back> <time off> <wait after the return>".
  test.each([
    ['the same pixel before the wait ends', 'Fill', 45, 90, full - half - 90],
    ['the same pixel as the wait ends', 'Fill', 45, full - half - 1, 1],
    ['1 pixel away', 'Fill', 46, 90, full],
    ['5 pixels away', 'Fill', 50, 90, full],
    ['the same pixel after the wait ended', 'Fill', 45, 770, full],
    ['5 pixels away after the wait ended', 'Fill', 50, 770, full],
    ['another button soon', 'Eraser', 21, 90, full],
    ['another button later', 'Eraser', 21, 1320, full],
  ])(
    'lets the wait run on off the buttons, back on %s',
    (_name, button, x, off, wait) => {
      timer.move('Fill', at(45, 79));
      jest.advanceTimersByTime(half);
      timer.move(undefined, at(71, 79));
      jest.advanceTimersByTime(off);
      events = [];
      timer.move(button, at(x, 79));
      jest.advanceTimersByTime(wait - 1);
      expect(events).not.toContain(`show ${button} ${x},79`);
      jest.advanceTimersByTime(1);
      expect(events).toContain(`show ${button} ${x},79`);
    },
  );

  test('shows no tip when the wait ends off the buttons', () => {
    timer.move('Fill', at(1, 2));
    timer.move(undefined, at(300, 300));
    jest.advanceTimersByTime(TOOL_TIP_DELAY * 2);
    expect(events).toEqual(['page on', 'page off']);
  });

  // Measured in Windows 95 Paint: onto the options box below the buttons
  // for 2 or 3.1 seconds, the tip went; back on a button, its tip at once.
  // Onto the colour box or the tool box's empty part for 3 seconds, back:
  // the full delay.
  test.each([
    ['the options box', [true], 0],
    ['the options box, then the empty part', [true, false], TOOL_TIP_DELAY],
    ['the empty part', [false], TOOL_TIP_DELAY],
  ])('brings the tip back after %s as read', (_name, parts, wait) => {
    rest('Pencil', 20, 129);
    events = [];
    (parts as boolean[]).forEach((toOptions) =>
      timer.leave(toOptions, at(20, 259)),
    );
    expect(events).toEqual(['hide', 'page off']);
    jest.advanceTimersByTime(3000);
    events = [];
    timer.move('Pencil', at(20, 129));
    if (wait > 0) {
      jest.advanceTimersByTime(wait - 1);
      expect(events).toEqual(['page on']);
      jest.advanceTimersByTime(1);
    }
    expect(events.at(-1)).toBe('show Pencil 20,129');
  });

  // Measured in Windows 95 Paint: the options box changes the kept place:
  // back from it at the same pixel or 5 pixels away, a full wait.
  test.each([45, 40])(
    'begins a full wait back from the options box at x %i',
    (x) => {
      timer.move('Fill', at(45, 79));
      jest.advanceTimersByTime(300);
      timer.leave(true, at(45, 259));
      jest.advanceTimersByTime(150);
      events = [];
      timer.move('Fill', at(x, 79));
      jest.advanceTimersByTime(full - 1);
      expect(events).not.toContain(`show Fill ${x},79`);
      jest.advanceTimersByTime(1);
      expect(events).toContain(`show Fill ${x},79`);
    },
  );

  // Measured in Windows 95 Paint: a key (Shift) and a press of the mouse
  // button remove the tip; after the release, no tip came within 3 seconds.
  test('hides the tip at a press and does not bring it back', () => {
    rest('Fill');
    timer.press();
    expect(events).toEqual(['page on', 'show Fill 1,2', 'hide', 'page off']);
    timer.move('Fill', at(2, 2));
    jest.advanceTimersByTime(10_000);
    expect(events).toHaveLength(4);
  });

  test('stops a waiting tip at a press', () => {
    timer.move('Fill', at(1, 2));
    timer.press();
    jest.advanceTimersByTime(TOOL_TIP_DELAY * 2);
    expect(events).toEqual(['page on', 'page off']);
  });

  // Measured in Windows 95 Paint: after a click on the button whose tip
  // showed, a move within it brought no tip in 3 seconds, a move onto the
  // neighbour its tip at once.
  test("shows the neighbour's tip at once after a press hid a tip", () => {
    rest('Pencil', 20, 129);
    timer.press();
    timer.move('Pencil', at(22, 129));
    jest.advanceTimersByTime(3000);
    events = [];
    timer.move('Brush', at(45, 129));
    expect(events).toEqual(['page on', 'show Brush 45,129']);
  });

  // Measured in Windows 95 Paint: a click on the Pencil about half the
  // delay after the arrival: no tip in 3 seconds; then onto the Brush: its
  // tip at once.
  test("shows the neighbour's tip at once after a press while waiting", () => {
    timer.move('Pencil', at(20, 129));
    jest.advanceTimersByTime(half);
    timer.press();
    jest.advanceTimersByTime(3000);
    expect(events).toEqual(['page on', 'page off']);
    timer.move('Brush', at(46, 129));
    expect(events).toEqual([
      'page on',
      'page off',
      'page on',
      'show Brush 46,129',
    ]);
  });

  // Measured in Windows 95 Paint: pressed on the Pencil with its tip shown,
  // held onto the Brush and released there: no tip in 3 seconds, also after
  // a move of 1 pixel.
  test('shows no tip after a press held onto another button', () => {
    rest('Pencil', 20, 129);
    timer.press();
    timer.drag(undefined);
    timer.drag('Brush');
    events = [];
    timer.move('Brush', at(46, 129));
    jest.advanceTimersByTime(3000);
    timer.move('Brush', at(47, 129));
    jest.advanceTimersByTime(3000);
    expect(events).toEqual([]);
  });

  // Measured in Windows 95 Paint: after such a drag, 0.5 seconds later onto
  // the Text button: its tip at once; out to the picture for 1 second and
  // back onto the Brush instead: a full wait.
  test('shows the tip of a third button at once after a press held onto another', () => {
    rest('Pencil', 20, 129);
    timer.press();
    timer.drag('Brush');
    timer.move('Brush', at(46, 129));
    jest.advanceTimersByTime(500);
    timer.move('Text', at(46, 155));
    expect(events.at(-1)).toBe('show Text 46,155');
  });

  test('waits the full delay after such a drag, the picture and back', () => {
    rest('Pencil', 20, 129);
    timer.press();
    timer.drag('Brush');
    timer.move('Brush', at(46, 129));
    timer.move(undefined, at(72, 129));
    jest.advanceTimersByTime(1000);
    events = [];
    timer.move('Brush', at(46, 129));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Brush 46,129']);
  });

  // Measured in Windows 95 Paint: a click on the Pencil before its tip,
  // 10 seconds of rest, then onto the Brush: its tip at once.
  test("shows the neighbour's tip at once after a click and 10 seconds' rest", () => {
    timer.move('Pencil', at(20, 129));
    jest.advanceTimersByTime(310);
    timer.press();
    jest.advanceTimersByTime(10_000);
    timer.move('Brush', at(46, 129));
    expect(events.at(-1)).toBe('show Brush 46,129');
  });

  // Measured in Windows 95 Paint: Ctrl pressed 0.57, 0.77 or 0.89 seconds
  // after the pointer came to rest: the tip came at its time, as without a
  // key. Those times were read with pictures that slow the guest down,
  // with a delay of about 1.1 seconds. The times below are not readings:
  // they are those times scaled by TOOL_TIP_DELAY / 1100.
  test.each(
    [570, 770, 890].map((time) => Math.round((time * TOOL_TIP_DELAY) / 1100)),
  )('lets a waiting tip come at its time after a key at %i ms', (time) => {
    timer.move('Fill', at(45, 79));
    jest.advanceTimersByTime(time);
    timer.key();
    jest.advanceTimersByTime(TOOL_TIP_DELAY - time - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Fill 45,79']);
  });

  // Measured in Windows 95 Paint: Shift, Ctrl and x remove a shown tip, and
  // it stays away while the pointer rests.
  test('hides a shown tip at a key and does not bring it back at rest', () => {
    rest('Fill', 45, 79);
    timer.key();
    timer.key();
    jest.advanceTimersByTime(10_000);
    expect(events).toEqual(['page on', 'show Fill 45,79', 'hide', 'page off']);
  });

  // Measured in Windows 95 Paint: after Shift removed the tip, a move of 2
  // pixels within the button, a move onto the neighbour and a move off the
  // buttons and back each brought a tip after the full delay, placed by the
  // new pointer.
  test.each([
    ['within the button', 'Fill', 47, 79],
    ['onto another button', 'Select', 45, 54],
  ])(
    'brings a tip after a key and a move %s after the full delay',
    (_name, button, x, y) => {
      rest('Fill', 45, 79);
      timer.key();
      events = [];
      timer.move(button, at(x, y));
      jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
      expect(events).toEqual(['page on']);
      jest.advanceTimersByTime(1);
      expect(events).toEqual(['page on', `show ${button} ${x},${y}`]);
    },
  );

  test('brings a tip after a key, off the buttons and back after the full delay', () => {
    rest('Fill', 45, 79);
    timer.key();
    timer.move(undefined, at(80, 79));
    jest.advanceTimersByTime(1500);
    events = [];
    timer.move('Fill', at(45, 79));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Fill 45,79']);
  });

  // Measured in Windows 95 Paint: after a click, onto the picture for 0.36
  // or 1.91 seconds and then onto the neighbour: its tip after the full
  // delay. Not measured: back onto the clicked button.
  test.each(['Fill', 'Select'])(
    'waits the full delay after a press, off the buttons and onto %s',
    (button) => {
      rest('Fill');
      timer.press();
      timer.move(undefined, at(300, 300));
      events = [];
      timer.move(button, at(1, 2));
      jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
      expect(events).toEqual(['page on']);
      jest.advanceTimersByTime(1);
      expect(events).toEqual(['page on', `show ${button} 1,2`]);
    },
  );

  // Measured in Windows 95 Paint: after a click the neighbour's tip came at
  // once; after Shift removed a tip, another button's tip came after the
  // full delay.
  test('waits the full delay after a key that hid the tip shown at once after a press', () => {
    rest('Pencil', 20, 129);
    timer.press();
    timer.move('Brush', at(45, 129));
    timer.key();
    events = [];
    timer.move('Airbrush', at(20, 154));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Airbrush 20,154']);
  });

  // Measured in Windows 95 Paint: with the tip shown, moves over the options
  // box for 2 or 3.1 seconds, then back on a button: its tip at once.
  test('keeps the tips at once over several moves on the options box', () => {
    rest('Pencil', 20, 129);
    [259, 260, 261].forEach((y) => {
      timer.leave(true, at(20, y));
      jest.advanceTimersByTime(1000);
    });
    timer.move('Pencil', at(20, 129));
    expect(events.at(-1)).toBe('show Pencil 20,129');
  });

  test('hears the page while a wait runs off the buttons', () => {
    timer.move('Fill', at(45, 79));
    timer.leave(false, at(71, 79));
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(TOOL_TIP_DELAY);
    expect(events).toEqual(['page on', 'page off']);
  });

  // Not measured: a scroll or a resize forgets that the tips show at once.
  test('waits the full delay after a press and a reset', () => {
    rest('Pencil', 20, 129);
    timer.press();
    timer.reset();
    events = [];
    timer.move('Brush', at(46, 129));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Brush 46,129']);
  });

  // Not measured: a button held that was not pressed by the left button,
  // such as the right one, does not change the button.
  test('ignores a drag without a press', () => {
    rest('Pencil', 20, 129);
    timer.drag('Brush');
    timer.move('Brush', at(46, 129));
    expect(events.at(-1)).toBe('show Brush 46,129');
  });

  // Not measured: a drag held off the buttons does not count.
  test('ignores a drag off the buttons after a press', () => {
    rest('Pencil', 20, 129);
    timer.press();
    timer.drag(undefined);
    events = [];
    timer.move('Pencil', at(20, 129));
    jest.advanceTimersByTime(TOOL_TIP_DELAY * 3);
    expect(events).toEqual([]);
  });

  test('stops hearing the page at a press while waiting', () => {
    timer.move('Fill', at(1, 2));
    timer.press();
    expect(events).toEqual(['page on', 'page off']);
  });

  test('hears the page only while a tip waits or shows', () => {
    timer.press();
    timer.reset();
    expect(events).toEqual([]);
  });

  // Measured in Windows 95 Paint (2 of 2): with the pointer resting on
  // Line and its tip shown, the menu opened by Alt+V took the tip away, and
  // none showed within 3 seconds, also after a move of 1 pixel.
  test('hides a shown tip while the menu bar is active, also after a move', () => {
    rest('Line');
    timer.holdBack(true);
    timer.move('Line', at(2, 2));
    jest.advanceTimersByTime(3000);
    expect(events).toEqual(['page on', 'show Line 1,2', 'hide', 'page off']);
  });

  // Measured in Windows 95 Paint (2 of 2 each): with the bar active, the
  // pointer moved onto a tool brought no tip; Esc, which ended the bar,
  // brought it at once, without a move.
  test('shows the tip under the pointer at once when the menu bar ends', () => {
    timer.holdBack(true);
    timer.move('Fill', at(44, 79));
    jest.advanceTimersByTime(3000);
    expect(events).toEqual([]);
    timer.holdBack(false);
    expect(events).toEqual(['page on', 'show Fill 44,79']);
  });

  // Measured in Windows 95 Paint: with the pointer resting on Line and its
  // tip shown, Alt and Right twice, then Alt or Esc ended the bar without
  // a tip, also after 1 second (1 of 1 each); a move of 1 pixel brought it
  // about 1 second later (2 of 2 each; read with pictures that slow the
  // guest down, see TOOL_TIP_DELAY).
  test('shows no tip at the end of the bar over the button the pointer rested on', () => {
    rest('Line');
    timer.holdBack(true);
    timer.holdBack(false);
    jest.advanceTimersByTime(3000);
    expect(events).toEqual(['page on', 'show Line 1,2', 'hide', 'page off']);
    events = [];
    timer.move('Line', at(2, 2));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Line 2,2']);
  });

  test('stops a wait that runs as the menu bar becomes active', () => {
    timer.move('Line', at(1, 2));
    timer.holdBack(true);
    jest.advanceTimersByTime(3000);
    timer.holdBack(false);
    jest.advanceTimersByTime(3000);
    expect(events).toEqual(['page on', 'page off']);
  });

  test('changes nothing when told twice that the bar is active or ended', () => {
    timer.holdBack(false);
    timer.holdBack(true);
    timer.move('Fill', at(44, 79));
    timer.holdBack(true);
    timer.holdBack(false);
    timer.holdBack(false);
    expect(events).toEqual(['page on', 'show Fill 44,79']);
  });

  // The application's own: the bar ends the tips of the next buttons at
  // once that a press began.
  test('waits the full delay on the next button after a press and the bar', () => {
    rest('Line');
    timer.press();
    timer.holdBack(true);
    timer.holdBack(false);
    events = [];
    timer.move('Fill', at(44, 79));
    expect(events).toEqual(['page on']);
  });

  test('shows no tip at the end of the bar after a press during it', () => {
    timer.holdBack(true);
    timer.move('Fill', at(44, 79));
    timer.press();
    timer.holdBack(false);
    jest.advanceTimersByTime(3000);
    expect(events).not.toContain('show Fill 44,79');
  });

  test('shows the tip at the end of the bar on a button reached after a press', () => {
    rest('Line');
    timer.press();
    timer.holdBack(true);
    events = [];
    timer.move('Fill', at(44, 79));
    timer.holdBack(false);
    expect(events).toEqual(['page on', 'show Fill 44,79']);
  });

  test('shows no tip at the end of the bar after a move within the button during it', () => {
    rest('Line');
    timer.holdBack(true);
    events = [];
    timer.move('Line', at(2, 2));
    timer.holdBack(false);
    jest.advanceTimersByTime(3000);
    expect(events).toEqual([]);
  });

  test('forgets an arrival during the bar once the bar has ended', () => {
    timer.holdBack(true);
    timer.move('Fill', at(44, 79));
    timer.holdBack(false);
    timer.holdBack(true);
    events = [];
    timer.holdBack(false);
    jest.advanceTimersByTime(3000);
    expect(events).toEqual([]);
  });

  test('shows no tip when the menu bar ends off the buttons', () => {
    timer.holdBack(true);
    timer.move('Fill', at(44, 79));
    timer.leave(false, at(400, 300));
    timer.holdBack(false);
    jest.advanceTimersByTime(3000);
    expect(events).toEqual([]);
  });
});

describe('getToolTipPlace', () => {
  const size = { width: 37, height: 17 };
  const screen = { left: 0, top: 0, right: 800, bottom: 600 };
  const small = { left: 100, top: 100, right: 130, bottom: 120 };
  const taller = { width: 37, height: 23.75 };
  const shorter = { width: 37, height: 23.25 };
  const uneven = { left: 50.5, top: 110.5, right: 400.5, bottom: 300.5 };

  test.each([
    // Measured in Windows 95 Paint: hot spot (45, 79), frame at (45, 102).
    ['in the hot spot column, 23 rows below it', 45, 79, size, screen, 45, 102],
    ['ending at the right edge', 790, 79, size, screen, 763, 102],
    ['above the hot spot at the bottom edge', 45, 570, size, screen, 45, 542],
    ['below the hot spot where it fits', 45, 560, size, screen, 45, 583],
    // Not measured: bounds smaller than the tip.
    [
      'at the left and top edge of small bounds',
      120,
      110,
      size,
      small,
      100,
      100,
    ],
    // The tip lies on whole pixels; one drawn 42 pixels wide ends at the
    // edge, although its text is a little wider.
    [
      'whole for a size that is not',
      790,
      79,
      { width: 36.5, height: 17 },
      screen,
      763,
      102,
    ],
    ['whole for bounds that are not', 45, 79, size, uneven, 50, 110],
    [
      'at the edge for a width that is not whole',
      320,
      79,
      { width: 42.03, height: 17 },
      { ...screen, right: 329 },
      287,
      102,
    ],
    // Not measured, the application's own: under a zoom, a tip may be 23.75
    // or 23.25 pixels high: it is drawn 24 or 23 pixels high and counts as
    // such at the bottom edge, and above the pointer it begins 28 rows
    // above the hot spot as a tip of 17 rows does.
    ['below, ending at the bottom edge', 45, 553, taller, screen, 45, 576],
    ['below, 1 pixel above the bottom edge', 45, 552, taller, screen, 45, 575],
    ['above, 1 pixel past the bottom edge', 45, 554, taller, screen, 45, 526],
    ['below, ending there when shorter', 45, 554, shorter, screen, 45, 577],
    ['above, 1 pixel past it when shorter', 45, 555, shorter, screen, 45, 527],
    // Half a pixel counts as a whole one.
    [
      'above, 1 pixel past it for half a pixel',
      45,
      554,
      { width: 37, height: 23.5 },
      screen,
      45,
      526,
    ],
  ])('lies %s', (_name, x, y, tipSize, bounds, expectedX, expectedY) => {
    expect(getToolTipPlace({ x, y }, tipSize, bounds)).toEqual({
      x: expectedX,
      y: expectedY,
    });
  });
});

describe('getToolTipPlace at the screen edges', () => {
  const screen = { left: 0, top: 0, right: 800, bottom: 600 };

  // Measured in Windows 95 Paint on a screen of 800 x 600 pixels: "<tool>
  // <hot spot x y> <tip width> <frame x y>", the pointer's hot spot on a
  // tool button and the upper left pixel of the tip's frame, which is 17
  // rows high.
  test.each([
    'Pencil 119 208 37 119 231',
    'Rounded Rectangle 144 308 104 144 331',
    'Rectangle, lower right 759 563 57 743 535',
    'Polygon, lower right 784 563 46 754 535',
    'Line, above the lower edge 759 538 28 759 561',
    'Line, lower edge 419 561 28 419 533',
    'Curve, lower edge 444 561 36 444 533',
    'Rounded Rectangle, lower right 784 568 104 696 540',
    'Ellipse, lower edge 759 568 38 759 540',
    'Ellipse, lower left 0 568 38 0 540',
    'Ellipse, near the lower left 2 566 38 2 538',
    'Rectangle, left edge 0 543 57 0 566',
    'Free-Form Select, upper left 0 43 88 0 66',
    'Select, upper right 784 43 38 762 66',
    'Eraser/Color Eraser, upper right 759 68 100 700 91',
  ])('places the tip as "%s"', (line) => {
    const [x, y, width, left, top] = line.split(' ').slice(-5).map(Number);
    const place = getToolTipPlace({ x, y }, { width, height: 17 }, screen);
    expect(place).toEqual({ x: left, y: top });
  });
});
