import type { Box } from '../models/selection';
import {
  getThumbnailPart,
  getThumbnailViewSize,
  fitThumbnailWindow,
  getOwnThumbnailPlace,
  getThumbnailWindow,
  hitThumbnailFrame,
  opensThumbnailMenu,
  resizeThumbnailWindow,
  THUMBNAIL_FIRST_SIZE,
  THUMBNAIL_MIN_SIZE,
} from './thumbnail';

/**
 * Where the picture's first pixel lay on the screen of Windows 95 Paint in
 * the measurements, and the screen of 800 by 600 pixels as the page.
 */
const PICTURE = { x: 66, y: 47 };
const PAGE = { width: 800, height: 600 };

const toBox = ([x, y, width, height]: number[]): Box => ({
  x,
  y,
  width,
  height,
});

describe('the thumbnail window', () => {
  it('has the measured sizes', () => {
    expect(THUMBNAIL_FIRST_SIZE).toEqual({ width: 120, height: 120 });
    expect(THUMBNAIL_MIN_SIZE).toEqual({ width: 64, height: 64 });
  });

  // Measured in Windows 95 Paint: the window's size and its view's size.
  test.each([
    [120, 120, 108, 92],
    [270, 220, 258, 192],
    [220, 180, 208, 152],
    [64, 64, 52, 36],
  ])('of %i by %i pixels has a view of %i by %i', (w, h, viewW, viewH) => {
    expect(getThumbnailViewSize({ width: w, height: h })).toEqual({
      width: viewW,
      height: viewH,
    });
  });
  // Measured in Windows 95 Paint: the docked window's size and its view's.
  test.each([
    [112, 96, 100, 84],
    [80, 72, 68, 60],
  ])(
    'docked at %i by %i pixels has a view of %i by %i',
    (w, h, viewW, viewH) => {
      expect(getThumbnailViewSize({ width: w, height: h }, true)).toEqual({
        width: viewW,
        height: viewH,
      });
    },
  );
});

/**
 * Returns what the view shows as [x, y, width, height] of the picture and
 * [x, y] in the view, given the scroll position, the picture's size and the
 * view's size as [x, y, width, height, width, height].
 */
const partFor = (input: number[]): number[] => {
  const [scrollX, scrollY, pictureW, pictureH, viewW, viewH] = input;
  const { source, target } = getThumbnailPart(
    { x: scrollX, y: scrollY },
    { width: pictureW, height: pictureH },
    { width: viewW, height: viewH },
  );
  return [source.x, source.y, source.width, source.height, target.x, target.y];
};

describe('getThumbnailPart', () => {
  // Measured in Windows 95 Paint, at 400 % (800 % for the second case): the
  // scroll position of the main view, the picture's size, the view's size,
  // and what the view showed: the box of the picture and where it began.
  test.each<[string, number[], number[]]>([
    ['not scrolled', [0, 0, 1024, 768, 108, 92], [0, 0, 105, 89, 3, 3]],
    ['at 800 %', [0, 0, 1024, 768, 208, 152], [0, 0, 205, 149, 3, 3]],
    ['scrolled right', [176, 0, 1024, 768, 108, 92], [176, 0, 108, 89, 0, 3]],
    [
      'scrolled down',
      [176, 108, 1024, 768, 108, 92],
      [176, 108, 108, 92, 0, 0],
    ],
    [
      'larger, at its start',
      [0, 0, 300, 200, 258, 192],
      [0, 0, 255, 189, 3, 3],
    ],
    [
      'larger, at its end',
      [124, 94, 300, 200, 258, 192],
      [42, 8, 258, 192, 0, 0],
    ],
    ['smaller', [0, 0, 200, 150, 258, 192], [0, 0, 200, 150, 0, 0]],
    ['smaller, scrolled', [0, 44, 200, 150, 258, 192], [0, 0, 200, 150, 0, 0]],
    ['without scroll bars', [0, 0, 100, 60, 258, 192], [0, 0, 100, 60, 0, 0]],
  ])('%s', (_case, input, expected) => {
    expect(partFor(input)).toEqual(expected);
  });

  // Not measured: a picture larger than the view in one direction only, and
  // one as large as the view.
  test.each<[number[], number[]]>([
    [
      [50, 0, 1024, 100, 258, 192],
      [50, 0, 258, 100, 0, 0],
    ],
    [
      [0, 0, 258, 192, 258, 192],
      [0, 0, 258, 192, 0, 0],
    ],
  ])('for %j shows %j', (input, expected) => {
    expect(partFor(input)).toEqual(expected);
  });
});

describe('getThumbnailWindow', () => {
  // Measured in Windows 95 Paint: "<picture x y> <thumbnail x y>", where
  // the thumbnail showed first, 120 by 120 pixels, with the picture's first
  // pixel at the given place. With the bars at their first places, Paint's
  // window maximized, at (10, 10), (-100, -18), (650, 299), (200, 100) and
  // (420, 60), the picture at (66, 47) from its corner, also where that
  // lies past the screen's edges; then with the window at (100, 60), all
  // bars docked or the colour box or the status bar hidden (166, 107), the
  // tool box hidden, floating or docked at the right (109, 107), each read
  // twice, the colour box docked at the top (166, 156), read twice, and
  // both at the right and at the top (109, 156), read once.
  test.each([
    '66 47 75 56',
    '76 57 85 66',
    '-34 29 -25 38',
    '716 346 725 355',
    '266 147 275 156',
    '486 107 495 116',
    '166 107 175 116',
    '109 107 118 116',
    '166 156 175 165',
    '109 156 118 165',
  ])('shows first at the picture "%s"', (line) => {
    const [x, y, left, top] = line.split(' ').map(Number);
    expect(getThumbnailWindow(undefined, { x, y }, PAGE)).toEqual(
      toBox([left, top, 120, 120]),
    );
  });

  // Measured in Windows 95 Paint: shown again where it was, as large as it
  // was.
  test('shows again where it was', () => {
    const kept = toBox([75, 56, 220, 180]);
    const shown = getThumbnailWindow(kept, PICTURE, PAGE);
    expect(shown).toEqual(kept);
    // The window that shows changes its own box, not the one kept.
    expect(shown).not.toBe(kept);
  });

  // Not measured, the application's own rule: a window off the page is
  // moved by the least amount so that its title bar and close button can be
  // reached, as the floating bars are.
  test.each([
    [-120, 56, -93, 56],
    [75, -120, 75, -4],
    [800, 56, 686, 56],
    [75, 600, 75, 581],
    [870, 642, 686, 581],
    [-93, -4, -93, -4],
    [686, 581, 686, 581],
  ])('shown again after (%i, %i) lies at (%i, %i)', (x, y, shownX, shownY) => {
    const kept = toBox([x, y, 120, 120]);
    expect(getThumbnailWindow(kept, PICTURE, PAGE)).toEqual(
      toBox([shownX, shownY, 120, 120]),
    );
  });
});

describe('fitThumbnailWindow', () => {
  // Not measured, the application's own rule: the page shrank from 1024 by
  // 768 to 480 by 360 pixels under a window of 220 by 180 at (700, 500).
  test('keeps the title bar and the close button on a smaller page', () => {
    expect(
      fitThumbnailWindow(toBox([700, 500, 220, 180]), {
        width: 480,
        height: 360,
      }),
    ).toEqual(toBox([266, 341, 220, 180]));
  });

  test('leaves a window that can be reached where it is', () => {
    const box = toBox([5, 8, 357, 233]);
    expect(fitThumbnailWindow(box, PAGE)).toEqual(box);
  });

  // Not measured, the application's own rule: on a page that embeds the
  // application, its part of the view, 600 by 500 pixels at (150, 94),
  // stands for the page.
  test('keeps the window in the room of an embedded application', () => {
    expect(
      fitThumbnailWindow(toBox([900, 700, 120, 120]), {
        x: 150,
        y: 94,
        width: 600,
        height: 500,
      }),
    ).toEqual(toBox([636, 575, 120, 120]));
  });
});

describe('getOwnThumbnailPlace', () => {
  const places = { own: { x: 700, y: 500 }, shown: { x: 266, y: 341 } };

  // Not measured, the application's own rule.
  test('is where the window lies if it was never moved for the page', () => {
    expect(getOwnThumbnailPlace({ x: 10, y: 20 }, undefined)).toEqual({
      x: 10,
      y: 20,
    });
  });

  test('is the place it was put at while it lies where the page moved it', () => {
    expect(getOwnThumbnailPlace({ x: 266, y: 341 }, places)).toEqual({
      x: 700,
      y: 500,
    });
  });

  test.each([
    [266, 300],
    [200, 341],
  ])('is where it was moved to since, (%i, %i)', (x, y) => {
    expect(getOwnThumbnailPlace({ x, y }, places)).toEqual({ x, y });
  });
});

describe('hitThumbnailFrame', () => {
  // Measured in Windows 95 Paint on a window at (5, 8) to (361, 240): the
  // pixel of the screen and the pointer that showed there.
  const SIZE = { width: 357, height: 233 };
  test.each<[number, number, string | undefined]>([
    [5, 120, 'left middle'],
    [8, 120, 'left middle'],
    [9, 120, undefined],
    [180, 8, 'middle top'],
    [180, 11, 'middle top'],
    [180, 12, undefined],
    [358, 120, 'right middle'],
    [180, 237, 'middle bottom'],
    [361, 240, 'right bottom'],
    [5, 8, 'left top'],
    [5, 26, 'left top'],
    [5, 28, 'left middle'],
    [9, 8, 'left top'],
    [20, 8, 'left top'],
    [24, 8, 'middle top'],
    [180, 20, undefined],
    [180, 120, undefined],
  ])('at (%i, %i) is %s', (x, y, expected) => {
    const handle = hitThumbnailFrame({ x: x - 5, y: y - 8 }, SIZE);
    expect(handle && `${handle.horizontal} ${handle.vertical}`).toBe(expected);
  });

  test.each([
    [-1, 120],
    [120, -1],
    [357, 120],
    [120, 233],
    [-0.5, 120],
  ])('is nothing outside of the window, at (%d, %d)', (x, y) => {
    expect(hitThumbnailFrame({ x, y }, SIZE)).toBeUndefined();
  });

  // Not measured: the pointer lies between the pixels of the page. A pixel
  // counts from its first edge to the next one.
  test.each<[number, number, string | undefined]>([
    [3.9, 120.5, 'left middle'],
    [4.1, 120.5, undefined],
    [356.6, 120.5, 'right middle'],
    [180.5, 3.7, 'middle top'],
    [0.5, 18.9, 'left top'],
  ])('at (%d, %d) of the window is %s', (x, y, expected) => {
    const handle = hitThumbnailFrame({ x, y }, SIZE);
    expect(handle && `${handle.horizontal} ${handle.vertical}`).toBe(expected);
  });
});

describe('resizeThumbnailWindow', () => {
  // Measured in Windows 95 Paint: the window, the handle dragged, how far,
  // and the window afterwards. The last case was not measured.
  test.each<[number[], string, number[], number[]]>([
    [[5, 8, 357, 233], 'left middle', [30, 0], [35, 8, 327, 233]],
    [[35, 8, 327, 233], 'middle top', [0, 20], [35, 28, 327, 213]],
    [[250, 200, 120, 120], 'right bottom', [60, 40], [250, 200, 180, 160]],
    [[250, 200, 180, 160], 'right bottom', [-60, -40], [250, 200, 120, 120]],
    [[75, 56, 120, 120], 'right bottom', [100, 60], [75, 56, 220, 180]],
    [[75, 56, 120, 120], 'right bottom', [-200, -154], [75, 56, 64, 64]],
    [[75, 56, 120, 120], 'left top', [100, 100], [131, 112, 64, 64]],
  ])('%j at %s by %j gives %j', (box, handle, by, expected) => {
    const [horizontal, vertical] = handle.split(' ');
    expect(
      resizeThumbnailWindow(
        toBox(box),
        { horizontal, vertical } as Parameters<typeof resizeThumbnailWindow>[1],
        { x: by[0], y: by[1] },
      ),
    ).toEqual(toBox(expected));
  });
});

describe('opensThumbnailMenu', () => {
  // The sunken edge of the window at (75, 56), 120 by 120 pixels: its view
  // of 108 by 92 pixels and the edge around it, from (79, 76).
  const EDGE = { x: 79, y: 76, width: 112, height: 96 };

  // Measured in Windows 95 Paint: right clicks at these pixels.
  test.each<[number, number, boolean]>([
    [79, 120, false],
    [80, 120, false],
    [79, 150, false],
    [80, 150, false],
    [120, 76, false],
    [120, 77, false],
    [150, 76, false],
    [190, 120, false],
    [189, 120, false],
    [120, 171, false],
    [120, 170, false],
    [79, 76, false],
    [80, 77, false],
    [190, 76, false],
    [189, 77, false],
    [79, 171, false],
    [80, 170, false],
    [190, 171, false],
    [189, 170, false],
    [81, 120, true],
    [81, 130, true],
    [120, 78, true],
    [188, 120, true],
    [120, 169, true],
    [84, 120, true],
    [120, 81, true],
    [120, 120, true],
    [150, 130, true],
  ])('at (%i, %i): %s', (x, y, opens) => {
    expect(opensThumbnailMenu({ x, y }, EDGE)).toBe(opens);
  });
});
