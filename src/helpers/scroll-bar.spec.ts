import {
  clampPosition,
  getArrowLength,
  getArrowStep,
  getKeyPosition,
  getMaxPosition,
  getPageStep,
  getPositionFromThumbOffset,
  getScrollMetrics,
  getThumb,
  getTrackDirection,
  getVisibleBars,
  getWheelDistance,
  MIN_THUMB_LENGTH,
  ScrollMetrics,
  SCROLL_BAR_SIZE,
  settleWheel,
  WheelAxis,
} from './scroll-bar';

/**
 * The vertical bar of Windows 95 Paint with a picture of 1024 by 768 pixels
 * in a window of 800 by 600 pixels: 434 of the 774 rows of the picture and
 * its margin show, and the track between the arrow buttons is 402 pixels
 * long.
 */
const WIN95_VERTICAL = { track: 402, visible: 434, content: 774 };

describe('scroll bar', () => {
  describe('getThumb', () => {
    test.each([
      ['vertical', WIN95_VERTICAL, 225],
      ['horizontal', { track: 683, visible: 715, content: 1030 }, 474],
    ])(
      'has the length of the %s thumb of Windows 95 Paint',
      (_, { track, visible, content }, length) => {
        expect(getThumb(track, { position: 0, visible, content })).toEqual({
          offset: 0,
          length,
        });
      },
    );

    // At 400 %, the bars count in pixels of the picture: 108 of 770 rows
    // and 178 of 1026 columns show.
    test.each([
      ['vertical', { track: 402, visible: 108, content: 770 }, 56],
      ['horizontal', { track: 683, visible: 178, content: 1026 }, 118],
    ])(
      'has the length of the %s thumb of Windows 95 Paint at 400 %%',
      (_, { track, visible, content }, length) => {
        expect(getThumb(track, { position: 0, visible, content })?.length).toBe(
          length,
        );
      },
    );

    // Measured in Windows 95 after clicks on the arrows.
    test.each([
      [16, 8],
      [108, 56],
      [124, 65],
      [216, 112],
      [232, 121],
      [324, 169],
    ])('lies at the place of Windows 95 Paint: row %i', (position, offset) => {
      const { track, visible, content } = WIN95_VERTICAL;
      expect(getThumb(track, { position, visible, content })?.offset).toBe(
        offset,
      );
    });

    test('touches the end of the track when scrolled to the end', () => {
      const { track, visible, content } = WIN95_VERTICAL;
      const thumb = getThumb(track, { position: 340, visible, content });
      expect(thumb).toEqual({ offset: 177, length: 225 });
    });

    test('leaves the end of the track one pixel before the end', () => {
      const { track, visible, content } = WIN95_VERTICAL;
      const thumb = getThumb(track, { position: 339, visible, content });
      expect(thumb?.offset).toBe(176);
    });

    test('keeps a position beyond the ends within the track', () => {
      const { track, visible, content } = WIN95_VERTICAL;
      expect(getThumb(track, { position: -5, visible, content })?.offset).toBe(
        0,
      );
      expect(
        getThumb(track, { position: 1000, visible, content })?.offset,
      ).toBe(177);
    });

    test('fills the whole track for a picture one pixel too large', () => {
      expect(
        getThumb(100, { position: 0, visible: 300, content: 301 }),
      ).toEqual({ offset: 0, length: 100 });
      expect(
        getThumb(100, { position: 1, visible: 300, content: 301 }),
      ).toEqual({ offset: 0, length: 100 });
    });

    test('is not shorter than the shortest thumb', () => {
      const thumb = getThumb(100, {
        position: 99_990,
        visible: 10,
        content: 100_000,
      });
      expect(thumb).toEqual({ offset: 100 - MIN_THUMB_LENGTH, length: 8 });
    });

    test('is missing if the track is too short', () => {
      const metrics = { position: 0, visible: 10, content: 1000 };
      expect(getThumb(MIN_THUMB_LENGTH - 1, metrics)).toBeUndefined();
      expect(getThumb(0, metrics)).toBeUndefined();
      expect(getThumb(MIN_THUMB_LENGTH, metrics)).toEqual({
        offset: 0,
        length: MIN_THUMB_LENGTH,
      });
    });

    test('is missing if the whole picture shows', () => {
      expect(
        getThumb(100, { position: 0, visible: 300, content: 300 }),
      ).toBeUndefined();
    });

    test('moves by whole pixels from the start to the end', () => {
      const metrics = { position: 0, visible: 50, content: 1000 };
      const offsets = Array.from(
        { length: 951 },
        (_, position) => getThumb(37, { ...metrics, position })?.offset,
      );
      expect(offsets.every((offset) => Number.isInteger(offset))).toBe(true);
      expect(offsets[0]).toBe(0);
      expect(offsets[950]).toBe(37 - MIN_THUMB_LENGTH);
    });
  });

  describe('getPositionFromThumbOffset', () => {
    const { track, visible, content } = WIN95_VERTICAL;
    const metrics: ScrollMetrics = { position: 0, visible, content };

    test('reaches the first and the last position at the ends', () => {
      expect(getPositionFromThumbOffset(0, track, 225, metrics)).toBe(0);
      expect(getPositionFromThumbOffset(177, track, 225, metrics)).toBe(340);
    });

    // Measured in Windows 95: the thumb dragged down by 20, 50 and 120
    // pixels.
    test.each([
      [20, 38],
      [50, 96],
      [120, 231],
    ])('scrolls like Windows 95 Paint: %i pixels', (offset, position) => {
      expect(getPositionFromThumbOffset(offset, track, 225, metrics)).toBe(
        position,
      );
    });

    test('keeps the thumb within the track', () => {
      expect(getPositionFromThumbOffset(-40, track, 225, metrics)).toBe(0);
      expect(getPositionFromThumbOffset(500, track, 225, metrics)).toBe(340);
    });

    test('gives back the thumb it was taken from', () => {
      for (let offset = 0; offset <= 177; offset++) {
        const position = getPositionFromThumbOffset(
          offset,
          track,
          225,
          metrics,
        );
        expect(getThumb(track, { ...metrics, position })?.offset).toBe(offset);
      }
    });

    test('stays at the start if the thumb fills the track', () => {
      expect(getPositionFromThumbOffset(3, 100, 100, metrics)).toBe(0);
    });
  });

  describe('clampPosition', () => {
    const metrics: ScrollMetrics = { position: 0, visible: 100, content: 250 };

    test.each([
      [-1, 0],
      [0.4, 0],
      [74.5, 75],
      [150, 150],
      [151, 150],
    ])('keeps %p at %p', (position, clamped) => {
      expect(clampPosition(position, metrics)).toBe(clamped);
    });

    test('keeps a picture that fits at the start', () => {
      expect(
        clampPosition(20, { position: 0, visible: 100, content: 80 }),
      ).toBe(0);
      expect(getMaxPosition({ position: 0, visible: 100, content: 80 })).toBe(
        0,
      );
    });
  });

  describe('steps', () => {
    // Measured in Windows 95: rows and columns at 100 %, and of the picture
    // at 400 %.
    test.each([
      [434, 108, 432],
      [715, 178, 712],
      [108, 27, 108],
      [178, 44, 176],
    ])(
      'scrolls like Windows 95 Paint where %i pixels show',
      (visible, arrow, page) => {
        const metrics = { position: 0, visible, content: 5000 };

        expect(getArrowStep(metrics)).toBe(arrow);
        expect(getPageStep(metrics)).toBe(page);
      },
    );

    test('scrolls by a pixel at least', () => {
      const metrics = { position: 0, visible: 3, content: 774 };

      expect(getArrowStep(metrics)).toBe(1);
      expect(getPageStep(metrics)).toBe(4);
    });
  });

  describe('settleWheel', () => {
    // One direction of the picture; the other is asked nothing.
    const still = {
      asked: 0,
      delta: 0,
      moved: 0,
      position: 0,
      maxPosition: 1000,
    };
    const settle = (axis: Partial<WheelAxis>) =>
      settleWheel(still, { ...still, ...axis });

    test.each<[string, Partial<WheelAxis>, boolean, number]>([
      [
        'leaves a notch to the page at an end that lies at a part of a pixel',
        { asked: 100, delta: 100, position: 1616.667, maxPosition: 1617 },
        false,
        0,
      ],
      [
        'keeps a part of a pixel in the middle for the next event',
        { asked: 0.4, delta: 0.4, position: 300, maxPosition: 1617 },
        true,
        0.4,
      ],
      [
        'keeps what is left over from a move',
        { asked: 100.4, delta: 100, moved: 100, position: 300 },
        true,
        0.4,
      ],
      [
        'keeps nothing when the end was reached on the way',
        { asked: 100, delta: 100, moved: 50, position: 950 },
        true,
        0,
      ],
      [
        'leaves the wheel to the page where the picture cannot scroll',
        { asked: 0.4, delta: 0.4, position: 0, maxPosition: 0 },
        false,
        0,
      ],
      [
        'leaves a part of a pixel back to the page at a start that lies at a part of a pixel',
        { asked: -0.4, delta: -0.4, position: 0.333 },
        false,
        0,
      ],
      [
        'keeps a notch back from a start that lies at a part of a pixel',
        { asked: -100, delta: -100, moved: -0.333, position: 0.333 },
        true,
        0,
      ],
      [
        'keeps an event whose part of a pixel the one before has used up',
        { asked: 0, delta: 0.4, position: 300 },
        true,
        0,
      ],
      [
        'leaves a part of a pixel to the page at an end that lies at a part of a pixel',
        { asked: 0.4, delta: 0.4, position: 1616.667, maxPosition: 1617 },
        false,
        0,
      ],
      [
        'leaves an event that asks nothing to the page',
        { asked: 0, delta: 0, position: 300 },
        false,
        0,
      ],
      [
        'keeps nothing of a pixel or more that was not scrolled',
        { asked: 100, delta: 100, moved: 99, position: 300 },
        true,
        0,
      ],
      [
        'leaves a pixel or more that did not move the picture to the page',
        { asked: 1.5, delta: 1.5, position: 300 },
        false,
        0,
      ],
      [
        'goes by what is asked, not by the event alone',
        { asked: -0.2, delta: 0.4, position: 0.333 },
        false,
        0,
      ],
      [
        'leaves a part of a pixel to the page less than half a pixel before the end',
        { asked: 0.4, delta: 0.4, position: 1616.4, maxPosition: 1617 },
        false,
        0,
      ],
      [
        'leaves a part of a pixel back to the page more than half a pixel after the start',
        { asked: -0.4, delta: -0.4, position: 0.6 },
        false,
        0,
      ],
      [
        'keeps more than half a pixel that is left over from a move',
        { asked: 100.6, delta: 100, moved: 100, position: 300 },
        true,
        0.6,
      ],
      [
        'leaves a whole pixel that did not move the picture to the page',
        { asked: 1, delta: 1, position: 300 },
        false,
        0,
      ],
      [
        'leaves a pixel or more back that did not move the picture to the page',
        { asked: -1.5, delta: -1.5, position: 300 },
        false,
        0,
      ],
    ])('%s', (_case, axis, prevents, remainder) => {
      const outcome = settle(axis);

      expect(outcome.prevents).toBe(prevents);
      expect(outcome.remainder.x).toBe(0);
      expect(outcome.remainder.y).toBeCloseTo(remainder, 9);
    });

    test('counts a move to the side', () => {
      const side = { ...still, asked: 60, delta: 60, moved: 60 };

      expect(settleWheel(side, still)).toEqual({
        prevents: true,
        remainder: { x: 0, y: 0 },
      });
    });

    test('keeps a part of a pixel to the side for the next event', () => {
      const part = { ...still, asked: 0.4, delta: 0.4, position: 300 };

      expect(settleWheel(part, still)).toEqual({
        prevents: true,
        remainder: { x: 0.4, y: 0 },
      });
    });

    test('leaves the wheel to the page if any direction asks a pixel or more that did not move', () => {
      const atEnd = { ...still, asked: 100, delta: 100, position: 1000 };
      const part = { ...still, asked: 0.4, delta: 0.4, position: 300 };

      expect(settleWheel(atEnd, part).prevents).toBe(false);
    });

    // The browser scrolls by whole pixels here: five events of 0.4 pixels
    // down and five up bring the picture back to where it was.
    test('comes back after parts of a pixel down and up', () => {
      let position = 300;
      let remainder = 0;
      const positions: number[] = [];
      for (const delta of [
        0.4, 0.4, 0.4, 0.4, 0.4, -0.4, -0.4, -0.4, -0.4, -0.4,
      ]) {
        const asked = remainder + delta;
        const moved = Math.round(position + asked) - position;
        position += moved;
        const outcome = settle({
          asked,
          delta,
          moved,
          position: position - moved,
          maxPosition: 1617,
        });
        expect(outcome.prevents).toBe(true);
        remainder = outcome.remainder.y;
        positions.push(position);
      }

      expect(positions).toEqual([
        300, 301, 301, 302, 302, 302, 301, 301, 300, 300,
      ]);
    });
  });

  describe('getWheelDistance', () => {
    test('takes a distance in pixels as it is', () => {
      expect(getWheelDistance(-100, 0, 400)).toBe(-100);
    });

    test.each([
      ['lines', 1, 3, 400, 48],
      ['pages', 2, -1, 400, -384],
      ['pages of a small view', 2, 2, 10, 32],
    ])('counts %s in pixels', (_unit, mode, delta, visible, pixels) => {
      expect(getWheelDistance(delta, mode, visible)).toBe(pixels);
    });
  });

  describe('getScrollMetrics', () => {
    test('counts in pixels of the screen at 100 %', () => {
      expect(getScrollMetrics(124, 434, 774, 1)).toEqual({
        position: 124,
        visible: 434,
        content: 774,
      });
    });

    // Measured in Windows 95 at 400 %: 715 pixels of the screen show 178
    // pixels of a picture of 1024, which counts as 1026 with its margin.
    test('counts in pixels of the picture while it is enlarged', () => {
      expect(getScrollMetrics(176, 715, 4102, 4)).toEqual({
        position: 44,
        visible: 178,
        content: 1026,
      });
    });

    test('keeps a position between two pixels of the picture', () => {
      expect(getScrollMetrics(178, 715, 4102, 4).position).toBe(44.5);
    });

    // 4102 - 715 = 3387 pixels of the screen are not a whole number of
    // pixels of the picture, but the thumb is to touch the end of its track.
    test.each([3387, 3386.6])(
      'takes an area that is scrolled to its end (%p) for the last position',
      (scrolled) => {
        expect(getScrollMetrics(scrolled, 715, 4102, 4).position).toBe(848);
      },
    );

    test('stays at the start if everything shows', () => {
      expect(getScrollMetrics(0, 715, 306, 1).position).toBe(0);
    });
  });

  describe('getKeyPosition', () => {
    // 434 rows show of 2000: an arrow scrolls by 108 rows, the track by 432.
    const metrics: ScrollMetrics = {
      position: 500,
      visible: 434,
      content: 2000,
    };

    test.each<[string, boolean, number | undefined]>([
      ['ArrowDown', true, 608],
      ['ArrowUp', true, 392],
      ['ArrowRight', false, 608],
      ['ArrowLeft', false, 392],
      ['PageDown', true, 932],
      ['PageUp', true, 68],
      ['PageDown', false, 932],
      ['Home', true, 0],
      ['End', true, 1566],
      ['End', false, 1566],
      // The arrow keys across the bar are not the bar's.
      ['ArrowLeft', true, undefined],
      ['ArrowDown', false, undefined],
      ['a', true, undefined],
      ['Enter', false, undefined],
    ])(
      '%s on a bar (vertical: %p) asks for %p',
      (key, isVertical, position) => {
        expect(getKeyPosition(key, isVertical, metrics)).toBe(position);
      },
    );

    test('stays within the picture', () => {
      expect(getKeyPosition('PageUp', true, { ...metrics, position: 20 })).toBe(
        0,
      );
      expect(
        getKeyPosition('ArrowDown', true, { ...metrics, position: 1560 }),
      ).toBe(1566);
    });
  });

  describe('getTrackDirection', () => {
    const thumb = { offset: 20, length: 10 };

    test.each([
      [0, -1],
      [19, -1],
      [20, 0],
      [29, 0],
      [30, 1],
      [200, 1],
    ])('scrolls from offset %p in direction %p', (offset, direction) => {
      expect(getTrackDirection(offset, thumb)).toBe(direction);
    });
  });

  describe('getArrowLength', () => {
    test.each([
      [100, SCROLL_BAR_SIZE],
      [32, 16],
      [31, 15],
      [1, 0],
      [0, 0],
    ])('gives a bar of %p pixels buttons of %p', (length, arrow) => {
      expect(getArrowLength(length)).toBe(arrow);
    });
  });

  describe('getVisibleBars', () => {
    test.each([
      ['a picture that fits', 100, 100, 100, 100, false, false],
      ['a wide picture', 100, 100, 101, 50, true, false],
      ['a tall picture', 100, 100, 50, 101, false, true],
      ['a large picture', 100, 100, 200, 200, true, true],
      [
        'a wide picture that fits under one bar',
        100,
        100,
        101,
        84,
        true,
        false,
      ],
      ['a wide picture one row too tall', 100, 100, 101, 85, true, true],
      ['a tall picture one column too wide', 100, 100, 85, 101, true, true],
      ['a picture that fits exactly', 100, 100, 100, 85, false, false],
    ])(
      'shows the right bars for %s',
      (_, width, height, contentWidth, contentHeight, horizontal, vertical) => {
        expect(
          getVisibleBars(width, height, contentWidth, contentHeight),
        ).toEqual({ horizontal, vertical });
      },
    );
  });
});
