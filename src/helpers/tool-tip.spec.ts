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
    expect(events).toEqual(['page on', 'page on']);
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

  test('brings tips again on another button after a press', () => {
    rest('Fill');
    timer.press();
    events = [];
    timer.move('Select', at(5, 6));
    expect(events).toEqual(['page on']);
    jest.advanceTimersByTime(TOOL_TIP_DELAY);
    expect(events).toEqual(['page on', 'show Select 5,6']);
  });

  test('counts the wait on another button after a press from the last move', () => {
    rest('Fill');
    timer.press();
    events = [];
    timer.move('Select', at(5, 6));
    jest.advanceTimersByTime(1000);
    timer.move('Select', at(7, 8));
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
    expect(events).toEqual(['page on', 'page on']);
    jest.advanceTimersByTime(1);
    expect(events).toEqual(['page on', 'page on', 'show Select 7,8']);
  });

  test('brings tips again after a press when the pointer left and came back', () => {
    rest('Fill');
    timer.press();
    timer.move(undefined, at(300, 300));
    events = [];
    rest('Fill');
    expect(events).toEqual(['page on', 'show Fill 1,2']);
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
    // Not measured: the edges.
    ['ending at the right edge', 790, 79, size, screen, 763, 102],
    ['above the hot spot at the bottom edge', 45, 570, size, screen, 45, 553],
    ['below the hot spot where it fits', 45, 560, size, screen, 45, 583],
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
    // Under a zoom, a tip may be 23.75 or 23.25 pixels high: it is drawn 24
    // or 23 pixels high and counts as such at the bottom edge.
    ['below, ending at the bottom edge', 45, 553, taller, screen, 45, 576],
    ['below, 1 pixel above the bottom edge', 45, 552, taller, screen, 45, 575],
    ['above, 1 pixel past the bottom edge', 45, 554, taller, screen, 45, 530],
    ['below, ending there when shorter', 45, 554, shorter, screen, 45, 577],
    ['above, 1 pixel past it when shorter', 45, 555, shorter, screen, 45, 532],
    // Half a pixel counts as a whole one.
    [
      'above, 1 pixel past it for half a pixel',
      45,
      554,
      { width: 37, height: 23.5 },
      screen,
      45,
      530,
    ],
  ])('lies %s', (_name, x, y, tipSize, bounds, expectedX, expectedY) => {
    expect(getToolTipPlace({ x, y }, tipSize, bounds)).toEqual({
      x: expectedX,
      y: expectedY,
    });
  });
});
