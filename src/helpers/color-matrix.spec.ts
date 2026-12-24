import {
  getArrowRow,
  getBarLum,
  getCrossCenter,
  getLumBands,
  getMatrixBlocks,
  getMatrixColor,
  isOnColors,
  LUM_BAR_SIZE,
  MATRIX_SIZE,
  getNextCrossPlace,
  showsCross,
  type CrossEvent,
} from './color-matrix';
import type { Field } from './edit-colors-fields';
import { hlsToRgb } from './hls';

/**
 * Turns cases of numbers, separated by commas or line breaks, into the
 * arguments of the tests.
 */
function rows(cases: string): number[][] {
  return cases
    .split(/[,\n]/)
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => row.split(' ').map(Number));
}

describe('getMatrixBlocks', () => {
  const blocks = getMatrixBlocks();

  test('covers the matrix with 60 by 30 blocks', () => {
    expect(blocks).toHaveLength(1800);
    const area = blocks.reduce((sum, b) => sum + b.width * b.height, 0);
    expect(area).toBe(MATRIX_SIZE.width * MATRIX_SIZE.height);
  });

  // Measured in Windows 95 Paint at True Color: the columns begin at x 239,
  // 242, 245, 248, 251, 254, 257, 259 of the screen, the rows at y 72, 78,
  // 84, 90, 96, 103.
  test('begins the columns and rows where measured', () => {
    expect(blocks.slice(0, 8).map(({ x }) => x)).toEqual([
      0, 3, 6, 9, 12, 15, 18, 20,
    ]);
    expect(
      blocks
        .filter(({ x }) => x === 0)
        .map(({ y }) => y)
        .slice(0, 6),
    ).toEqual([0, 6, 12, 18, 24, 31]);
    expect(blocks[1799]).toMatchObject({ x: 172, y: 180, width: 3, height: 7 });
  });

  // Measured in Windows 95 Paint at True Color: the first row 255,0,0;
  // 255,26,0; 255,51,0.
  test.each([
    [0, { r: 255, g: 0, b: 0 }],
    [1, { r: 255, g: 26, b: 0 }],
    [2, { r: 255, g: 51, b: 0 }],
  ])('shows block %i of the first row', (index, rgb) => {
    expect(hlsToRgb(blocks[index].color)).toEqual(rgb);
  });

  test('takes Hue 4 i, Sat 240 - 8 j and Lum 120', () => {
    expect(blocks[61].color).toEqual({ h: 4, s: 232, l: 120 });
    expect(blocks[1799].color).toEqual({ h: 236, s: 8, l: 120 });
  });
});

describe('getLumBands', () => {
  // Measured in Windows 95 Paint at True Color: the bands begin at the rows
  // 72 + 0, 4, 10, ..., 178, 183 of the screen, Lum 240 - 8 k.
  test('has 31 bands, the first and the last 4 rows high', () => {
    const bands = getLumBands();

    expect(bands).toHaveLength(31);
    expect(bands.map(({ y }) => y + 72)).toEqual([
      72, 76, 82, 88, 94, 100, 107, 113, 119, 125, 132, 138, 144, 150, 157, 163,
      169, 175, 181, 188, 194, 200, 206, 213, 219, 225, 231, 238, 244, 250, 255,
    ]);
    expect(bands[0]).toEqual({ y: 0, height: 4, l: 240 });
    expect(bands[1]).toEqual({ y: 4, height: 6, l: 232 });
    expect(bands[6]).toEqual({ y: 35, height: 6, l: 192 });
    expect(bands[30]).toEqual({ y: 183, height: 4, l: 0 });
    expect(bands.reduce((sum, { height }) => sum + height, 0)).toBe(
      LUM_BAR_SIZE.height,
    );
  });
});

describe('getCrossCenter', () => {
  // Measured in Windows 95 Paint at True Color: the boxes of the cross on
  // the screens of these colors, less (239, 72).
  test.each(
    rows(`
    0 240 0 0, 1 239 1 1, 100 101 73 108, 120 120 88 93, 160 0 117 186, 200 30 146 163
    239 0 175 186, 60 200 44 31, 87 93 64 114, 87 94 64 113, 88 93 64 114
    `),
  )('puts %i/%i at (%i, %i)', (h, s, x, y) => {
    expect(getCrossCenter({ h, s })).toEqual({ x, y });
  });

  test('rounds a half of y up', () => {
    // Measured in Windows 95 Paint: Sat 100 typed put the cross at y 181 of
    // the screen (108.5 from the top of the colors).
    expect(getCrossCenter({ h: 84, s: 100 }).y).toBe(109);
  });
});

describe('getArrowRow', () => {
  // Measured in Windows 95 Paint at True Color: the tip at y 258, 257, 256,
  // 253, 212, 165, 164, 73 and 72 of the screen.
  test.each(
    rows(`
    0 186, 1 185, 2 184, 6 181, 60 140, 120 93
    121 92, 239 1, 240 0
    `),
  )('points at Lum %i with row %i', (l, row) => {
    expect(getArrowRow(l)).toBe(row);
  });
});

describe('getMatrixColor', () => {
  // Measured in Windows 95 Paint: clicks at x 239 to 250, 300 to 305 and
  // 406 to 413 of the screen.
  test.each(
    rows(`
    239 0, 240 1, 241 3, 242 4, 243 5, 244 7
    245 8, 246 10, 247 11, 248 12, 249 14, 250 15
    300 84, 301 85, 302 87, 303 88, 304 89, 305 91
    406 229, 407 231, 408 232, 409 234, 410 235, 411 236
    412 238, 413 239
    `),
  )('takes Hue at x %i as %i', (x, h) => {
    expect(getMatrixColor({ x: x - 239, y: 93 }).h).toBe(h);
  });

  // Measured in Windows 95 Paint: clicks at y 72 to 78, 160 to 165 and 252
  // to 258 of the screen.
  test.each(
    rows(`
    72 240, 73 239, 74 237, 75 236, 76 235, 77 234
    78 232, 160 126, 161 125, 162 124, 163 123, 164 121
    165 120, 252 8, 253 6, 254 5, 255 4, 256 3
    257 1, 258 0
    `),
  )('takes Sat at y %i as %i', (y, s) => {
    expect(getMatrixColor({ x: 61, y: y - 72 }).s).toBe(s);
  });

  // Measured in Windows 95 Paint: pressed at (300, 100), moved to (350,
  // 150), (500, 300) and (200, 20) of the screen.
  test.each(
    rows(`
    300 100 84 204, 350 150 152 139, 500 300 239 0, 200 20 0 240
    `),
  )('follows a drag at (%i, %i) with %i/%i', (x, y, h, s) => {
    expect(getMatrixColor({ x: x - 239, y: y - 72 })).toEqual({ h, s });
  });
});

describe('getBarLum', () => {
  // Measured in Windows 95 Paint: clicks at y 72 to 77, 160 to 165 and 253
  // to 258 of the screen, and a drag to y 100, 200, 330 and 40.
  test.each(
    rows(`
    72 240, 73 239, 74 237, 75 236, 76 235, 77 234
    160 126, 161 125, 162 124, 163 123, 164 121, 165 120
    253 6, 254 5, 255 4, 256 3, 257 1, 258 0
    100 204, 200 75, 330 0, 40 240
    `),
  )('takes Lum at y %i as %i', (y, l) => {
    expect(getBarLum(y - 72)).toBe(l);
  });
});

describe('isOnColors', () => {
  // Measured in Windows 95 Paint: clicks at x 237, 238, 414 and 416 (y 165)
  // and at y 70, 71, 259 and 261 (x 300) changed nothing; x 239 and 413, y
  // 72 and 258 did.
  test.each([
    [237, 165, false],
    [238, 165, false],
    [239, 165, true],
    [413, 165, true],
    [414, 165, false],
    [416, 165, false],
    [300, 70, false],
    [300, 71, false],
    [300, 72, true],
    [300, 258, true],
    [300, 259, false],
    [300, 261, false],
  ])('takes (%i, %i) on the matrix: %s', (x, y, on) => {
    expect(isOnColors({ x: x - 239, y: y - 72 }, MATRIX_SIZE)).toBe(on);
  });

  // Measured in Windows 95 Paint: x 429, 442 and 445 (y 165) and y 70 and
  // 260 (x 435) beside the bar changed nothing.
  test.each([
    [429, 165, false],
    [435, 165, true],
    [442, 165, false],
    [445, 165, false],
    [435, 70, false],
    [435, 260, false],
  ])('takes (%i, %i) on the bar: %s', (x, y, on) => {
    expect(isOnColors({ x: x - 431, y: y - 72 }, LUM_BAR_SIZE)).toBe(on);
  });
});

describe('getNextCrossPlace', () => {
  const at = (x: number, y: number) => ({ x: x - 239, y: y - 72 });
  const press = (x: number, y: number) =>
    getNextCrossPlace(
      at(239, 72),
      { type: 'press', point: at(x, y) },
      { h: 0, s: 240 },
      getMatrixColor(at(x, y)),
    );

  // Measured in Windows 95 Paint at True Color: clicks, the cross at the
  // click; the first 18 in columns where the numbers give the next one, the
  // others where they agree, then ten clicks predicted before.
  test.each(
    rows(`
    278 72, 286 258, 300 165, 326 120, 327 120, 345 200
    346 200, 395 73, 396 73, 397 73, 411 257, 412 257
    413 257, 413 140, 370 78, 370 83, 383 250, 383 255
    277 72, 279 72, 285 258, 287 258, 299 165, 301 165
    328 120, 347 200, 239 140, 240 140
    309 90, 313 230, 338 100, 354 150, 365 180, 380 240
    403 110, 408 72, 319 258, 374 200
    `),
  )('puts the cross at the click at (%i, %i)', (x, y) => {
    expect(press(x, y)).toEqual(at(x, y));
  });

  // Measured in Windows 95 Paint: drags beyond each edge from (300, 165)
  // left the pointer and the cross at the edge. Not measured: the last row,
  // presses one pixel beyond the last column and the last row.
  test.each(
    rows(`
    500 165 413 165, 100 165 239 165, 300 20 300 72, 300 400 300 258
    414 258 413 258, 413 259 413 258
    `),
  )('keeps (%i, %i) inside at (%i, %i)', (x, y, cx, cy) => {
    expect(press(x, y)).toEqual(at(cx, cy));
  });

  // Measured in Windows 95 Paint: after a click at (300, 165), 84/120/120,
  // the cross at (300, 165) and these changes.
  const clicked = at(300, 165);
  const hls = { h: 84, s: 120 };
  // What happened (a field and the text typed into it, a cell, or other:
  // Tab, the bar, Add or the face), Hue and Sat afterwards, the cross.
  test.each(
    `
    h 84 | 84 120 | 301 165
    s 120 | 84 120 | 300 165
    s 100 | 84 100 | 300 181
    l 100 | 84 120 | 300 165
    r 64 | 84 120 | 301 165
    r 95 | 84 119 | 301 166
    cell | 0 240 | 239 72
    cell | 84 101 | 301 180
    cell | 84 120 | 300 165
    other | 84 120 | 300 165
    `
      .trim()
      .split('\n')
      .map((row) => row.split('|').map((part) => part.trim())),
  )('after %s, %s', (what, after, cross) => {
    const [field, text] = what.split(' ');
    const event: CrossEvent =
      field === 'cell' || field === 'other'
        ? { type: field }
        : { type: 'type', field: field as Field, text, refused: false };
    const [h, s] = after.split(' ').map(Number);
    const [x, y] = cross.split(' ').map(Number);
    expect(getNextCrossPlace(clicked, event, hls, { h, s })).toEqual(at(x, y));
  });

  // Every row that a press reaches is also the row of its numbers, so the
  // place before has been made up here, to tell "y stays" from the numbers.
  test('leaves y at a keystroke in Hue', () => {
    const typed = { type: 'type', field: 'h', text: '84', refused: false };
    expect(
      getNextCrossPlace(at(300, 100), typed as CrossEvent, hls, hls),
    ).toEqual(at(301, 100));
  });

  test('moves the cross for a cell of another Hue and the same Sat (Not measured)', () => {
    expect(
      getNextCrossPlace(clicked, { type: 'cell' }, hls, { h: 0, s: 120 }),
    ).toEqual(at(239, 165));
  });

  // Not measured: a refused keystroke and an emptied field.
  test.each([
    { type: 'type', field: 'h', text: '8a', refused: true },
    { type: 'type', field: 'r', text: '', refused: false },
  ] as const)('leaves the cross after %o', (event) => {
    expect(getNextCrossPlace(clicked, event, hls, { h: 0, s: 0 })).toEqual(
      clicked,
    );
  });
});

describe('showsCross', () => {
  // Measured in Windows 95 Paint at True Color: the button held on the
  // matrix, on the bar, and released.
  test.each([
    ['matrix', false],
    ['bar', true],
    [undefined, true],
  ] as const)('with the button held on %s: %s', (held, shown) => {
    expect(showsCross(held)).toBe(shown);
  });
});
