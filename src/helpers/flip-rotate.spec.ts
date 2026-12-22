import type { FlipRotateResult } from '../elements/dialogs/flip-and-rotate';
import { Picture } from '../testing/picture';
import {
  flipRotateMask,
  flipRotatePath,
  flipRotatePixels,
  getCutArea,
  getFlipRotatedBox,
  getTurnedAreaMask,
} from './flip-rotate';

const FLIP_HORIZONTAL: FlipRotateResult = {
  action: 'flip',
  param: 'horizontal',
};
const FLIP_VERTICAL: FlipRotateResult = { action: 'flip', param: 'vertical' };

function rotate(param: 90 | 180 | 270): FlipRotateResult {
  return { action: 'rotate', param };
}

/**
 * Returns the rows of the given picture flipped or rotated.
 */
function change(rows: string[], result: FlipRotateResult): string[] {
  const picture = new Picture(rows);
  const pixels = picture.getImageData(
    0,
    0,
    picture.width,
    picture.height,
  ) as ImageData;
  const changed = flipRotatePixels(
    picture as unknown as CanvasRenderingContext2D,
    pixels,
    result,
  );
  const target = new Picture(
    Array.from({ length: changed.height }, () => ' '.repeat(changed.width)),
  );
  target.putImageData(changed, 0, 0);
  return target.rows;
}

describe('flipRotatePixels', () => {
  // Measured in Windows 95 Paint, also at odd sizes (301 by 201 pixels): 90
  // degrees turn clockwise and 270 the other way, and no pixel is lost or
  // doubled.
  const rows = ['#rg', '.bs'];

  test.each<[string, FlipRotateResult, string[]]>([
    ['Flip horizontal', FLIP_HORIZONTAL, ['gr#', 'sb.']],
    ['Flip vertical', FLIP_VERTICAL, ['.bs', '#rg']],
    ['90 degrees', rotate(90), ['.#', 'br', 'sg']],
    ['180 degrees', rotate(180), ['sb.', 'gr#']],
    ['270 degrees', rotate(270), ['gs', 'rb', '#.']],
  ])('changes the pixels by %s', (_name, result, expected) => {
    expect(change(rows, result)).toEqual(expected);
  });
});

describe('flipRotateMask', () => {
  test('turns the selected pixels like the pixels of the box', () => {
    const mask = Uint8Array.from([1, 1, 0, 0, 1, 0]);

    expect([
      ...flipRotateMask(mask, { x: 0, y: 0, width: 3, height: 2 }, rotate(90)),
    ]).toEqual([0, 1, 1, 1, 0, 0]);
  });
});

describe('getTurnedAreaMask', () => {
  // Measured in Windows 95 Paint: the mask is not turned with the pixels;
  // at 270 degrees it is read from the far corner of the new box, and what
  // lies outside of the new box is lost.
  const mask = Uint8Array.from([1, 1, 0, 0, 1, 0]);

  test.each<[90 | 270, number[]]>([
    [90, [1, 1, 0, 1, 0, 0]],
    [270, [0, 0, 1, 0, 1, 1]],
  ])('keeps the mask unturned at %p degrees', (degrees, expected) => {
    expect([
      ...getTurnedAreaMask(mask, { width: 3, height: 2 }, rotate(degrees)),
    ]).toEqual(expected);
  });
});

describe('flipRotatePath', () => {
  const path = [
    { x: 100, y: 100 },
    { x: 140, y: 100 },
    { x: 140, y: 120 },
  ];

  test.each<[string, FlipRotateResult, [number, number][]]>([
    [
      'Flip horizontal',
      FLIP_HORIZONTAL,
      [
        [140, 100],
        [100, 100],
        [100, 120],
      ],
    ],
    [
      '90 degrees',
      rotate(90),
      [
        [120, 100],
        [120, 140],
        [100, 140],
      ],
    ],
    [
      '270 degrees',
      rotate(270),
      [
        [100, 140],
        [100, 100],
        [120, 100],
      ],
    ],
  ])('keeps the corner of the path at %s', (_name, result, corners) => {
    expect(flipRotatePath(path, result).map(({ x, y }) => [x, y])).toEqual(
      corners,
    );
  });

  test('keeps the corner of a path that begins elsewhere', () => {
    const reversed = [...path].reverse();

    expect(
      flipRotatePath(reversed, FLIP_HORIZONTAL).map(({ x, y }) => [x, y]),
    ).toEqual([
      [100, 120],
      [100, 100],
      [140, 100],
    ]);
  });
});

describe('getCutArea', () => {
  // Measured in Windows 95 Paint: the box of an area at the picture's edge
  // is cut there, 42 by 43 pixels at (0, 9) for a path from x 0 to 40.
  test('cuts the box and its selected pixels at the edges', () => {
    const mask = Uint8Array.from([0, 0, 0, 0, 1, 0, 0, 1, 1]);

    const cut = getCutArea(
      { x: -1, y: -1, width: 3, height: 3, mask },
      { width: 2, height: 5 },
    );

    expect(cut).toMatchObject({ x: 0, y: 0, width: 2, height: 2 });
    expect([...(cut.mask ?? [])]).toEqual([1, 0, 1, 1]);
  });

  test('cuts a box without selected pixels', () => {
    expect(
      getCutArea({ x: 5, y: 0, width: 10, height: 3 }, { width: 8, height: 2 }),
    ).toEqual({ x: 5, y: 0, width: 3, height: 2 });
  });
});

describe('getFlipRotatedBox', () => {
  // Measured in Windows 95 Paint.
  test.each<[string, FlipRotateResult]>([
    ['Flip horizontal', FLIP_HORIZONTAL],
    ['Flip vertical', FLIP_VERTICAL],
    ['180 degrees', rotate(180)],
  ])('keeps the box where it is at %s', (_name, result) => {
    const box = { x: 100, y: 100, width: 61, height: 21 };

    expect(getFlipRotatedBox(box, result)).toEqual(box);
  });

  // Measured in Windows 95 Paint, the same for 90 and 270 degrees:
  // floor((w - h) / 2) in place of the rule would fail the box of 60 by 21.
  test.each([
    [60, 20, 120, 80],
    [61, 20, 120, 80],
    [21, 60, 80, 120],
    [60, 21, 120, 80],
  ])(
    'turns a box of %p by %p pixels around its middle',
    (width, height, x, y) => {
      const box = { x: 100, y: 100, width, height };
      const turned = { x, y, width: height, height: width };

      expect(getFlipRotatedBox(box, rotate(90))).toEqual(turned);
      expect(getFlipRotatedBox(box, rotate(270))).toEqual(turned);
    },
  );

  // Measured in Windows 95 Paint: a box selected at 400 %, 30 by 10 pixels
  // at (10, 10), lies at (20, 0) afterwards.
  test('turns a small box by the same rule', () => {
    expect(
      getFlipRotatedBox({ x: 10, y: 10, width: 30, height: 10 }, rotate(90)),
    ).toEqual({ x: 20, y: 0, width: 10, height: 30 });
  });
});
