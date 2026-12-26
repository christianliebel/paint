import {
  getHelpWheelStep,
  getWheelNotches,
  scrollByWheel,
  WHEEL_STEPS,
} from './help-wheel';

function wheel(deltaY: number, deltaMode = 0, ctrlKey = false): WheelEvent {
  return {
    deltaY,
    deltaMode,
    ctrlKey,
    preventDefault: jest.fn(),
  } as unknown as WheelEvent;
}

describe('the wheel in the help', () => {
  // The application's own: a notch is 100 pixels or three lines.
  it.each`
    deltaY | deltaMode | notches
    ${100} | ${0}      | ${1}
    ${-50} | ${0}      | ${-0.5}
    ${3}   | ${1}      | ${1}
    ${-6}  | ${1}      | ${-2}
    ${1}   | ${2}      | ${16 / 3}
  `(
    'counts $deltaY in mode $deltaMode as $notches notches',
    ({ deltaY, deltaMode, notches }) => {
      expect(getWheelNotches(deltaY, deltaMode, 16)).toBeCloseTo(notches);
    },
  );

  it('scrolls three steps a notch', () => {
    expect(WHEEL_STEPS).toBe(3);
    expect(getHelpWheelStep(0, 20, 3, 3)).toEqual({
      position: 3,
      prevents: true,
      remainder: 0,
    });
    expect(getHelpWheelStep(10, 20, -3, -3).position).toBe(7);
  });

  it('stops at the ends, and leaves the wheel to the page there', () => {
    expect(getHelpWheelStep(19, 20, 3, 3)).toEqual({
      position: 20,
      prevents: true,
      remainder: 0,
    });
    expect(getHelpWheelStep(20, 20, 3, 3)).toEqual({
      position: 20,
      prevents: false,
      remainder: 0,
    });
    expect(getHelpWheelStep(1, 20, -3, -3).position).toBe(0);
    expect(getHelpWheelStep(0, 0, 3, 3).prevents).toBe(false);
    expect(getHelpWheelStep(0, -4, 3, 3)).toEqual({
      position: 0,
      prevents: false,
      remainder: 0,
    });
  });

  it('adds up parts of a step', () => {
    const first = getHelpWheelStep(5, 20, 0.6, 0.6);
    expect(first).toEqual({ position: 5, prevents: true, remainder: 0.6 });
    expect(getHelpWheelStep(5, 20, first.remainder + 0.6, 0.6)).toEqual({
      position: 6,
      prevents: true,
      remainder: expect.closeTo(0.2) as number,
    });
  });

  it('keeps a negative part of a step for the next event', () => {
    expect(getHelpWheelStep(10, 20, -1.5, -1.5)).toEqual({
      position: 9,
      prevents: true,
      remainder: -0.5,
    });
  });

  // A view of 17 rows out of 40, from row 5, with 0.6 rows left over.
  it.each`
    deltaY | deltaMode | ctrlKey  | top   | left    | scrolled     | prevented | after
    ${100} | ${0}      | ${false} | ${5}  | ${0}    | ${8}         | ${true}   | ${0}
    ${20}  | ${0}      | ${false} | ${5}  | ${0.6}  | ${6}         | ${true}   | ${0.2}
    ${20}  | ${0}      | ${false} | ${5}  | ${0}    | ${undefined} | ${true}   | ${0.6}
    ${-20} | ${0}      | ${false} | ${5}  | ${0.6}  | ${undefined} | ${true}   | ${-0.6}
    ${-50} | ${0}      | ${false} | ${5}  | ${-0.6} | ${3}         | ${true}   | ${-0.1}
    ${1}   | ${2}      | ${false} | ${0}  | ${0}    | ${16}        | ${true}   | ${0}
    ${0}   | ${0}      | ${false} | ${5}  | ${0.6}  | ${undefined} | ${false}  | ${0.6}
    ${100} | ${0}      | ${true}  | ${5}  | ${0.6}  | ${undefined} | ${false}  | ${0.6}
    ${100} | ${0}      | ${false} | ${23} | ${0}    | ${undefined} | ${false}  | ${0}
    ${-3}  | ${1}      | ${false} | ${1}  | ${0}    | ${0}         | ${true}   | ${0}
  `(
    'scrolls $deltaY (mode $deltaMode, Ctrl $ctrlKey) from row $top with $left left to $scrolled',
    ({ deltaY, deltaMode, ctrlKey, top, left, scrolled, prevented, after }) => {
      const event = wheel(deltaY, deltaMode, ctrlKey);
      const onScroll = jest.fn();
      const remainder = scrollByWheel(
        event,
        { top, visible: 17, count: 40, left },
        onScroll,
      );
      expect(onScroll.mock.calls).toEqual(
        scrolled === undefined ? [] : [[scrolled]],
      );
      expect(event.preventDefault).toHaveBeenCalledTimes(prevented ? 1 : 0);
      expect(remainder).toBeCloseTo(after);
    },
  );

  it('scrolls a text by its lines', () => {
    const onScroll = jest.fn();
    scrollByWheel(
      wheel(100),
      { top: 30, visible: 300, count: 900, left: 0, step: 15 },
      onScroll,
    );
    expect(onScroll).toHaveBeenCalledWith(75);
  });
});
