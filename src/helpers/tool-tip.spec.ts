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

  // Measured in Windows 95 Paint: the tip showed between 1.05 and 1.21
  // seconds after the pointer's last move.
  test('shows the tip once the pointer has rested for the delay', () => {
    timer.move('Fill', at(40, 57));
    jest.advanceTimersByTime(1050);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1050);
    expect(events).toEqual(['page on', 'show Fill 40,57']);
    expect(TOOL_TIP_DELAY).toBeGreaterThanOrEqual(1050);
    expect(TOOL_TIP_DELAY).toBeLessThanOrEqual(1210);
  });

  test('counts the delay from the last move, placed by it', () => {
    timer.move('Fill', at(40, 57));
    jest.advanceTimersByTime(1000);
    timer.move('Fill', at(41, 58));
    jest.advanceTimersByTime(1000);
    expect(events).not.toContain('show Fill 40,57');
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1000);
    expect(events[events.length - 1]).toBe('show Fill 41,58');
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
    expect(events[events.length - 1]).toBe('show Select 45,54');
  });

  test("does not show the neighbour's tip at once while one waits", () => {
    timer.move('Fill', at(45, 79));
    jest.advanceTimersByTime(1000);
    timer.move('Select', at(45, 54));
    jest.advanceTimersByTime(1000);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1000);
    expect(events[events.length - 1]).toBe('show Select 45,54');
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

  test('forgets a waiting tip off the buttons', () => {
    timer.move('Fill', at(1, 2));
    timer.move(undefined, at(300, 300));
    jest.advanceTimersByTime(TOOL_TIP_DELAY * 2);
    expect(events).toEqual(['page on', 'page off']);
  });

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

  // Not measured: a press before the tip shows.
  test('waits the full delay on another button after a press while waiting', () => {
    timer.move('Fill', at(1, 2));
    timer.press();
    events = [];
    timer.move('Select', at(5, 6));
    jest.advanceTimersByTime(1000);
    timer.move('Select', at(7, 8));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'show Select 7,8']);
  });

  // Measured in Windows 95 Paint: Ctrl pressed 0.57, 0.77 or 0.89 seconds
  // after the pointer came to rest: the tip came at its time, as without a
  // key.
  test.each([570, 770, 890])(
    'lets a waiting tip come at its time after a key at %i ms',
    (time) => {
      timer.move('Fill', at(45, 79));
      jest.advanceTimersByTime(time);
      timer.key();
      jest.advanceTimersByTime(TOOL_TIP_DELAY - time - 1);
      expect(events).toEqual(['page on']);
      jest.advanceTimersByTime(1);
      expect(events).toEqual(['page on', 'show Fill 45,79']);
    },
  );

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

  // Not measured: after a press, off the buttons and back onto the same or
  // another button, the full delay applies.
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

  test('hears the page only while a tip waits or shows', () => {
    timer.press();
    timer.reset();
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
