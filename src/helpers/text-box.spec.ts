import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import {
  hasRoomToPaste,
  getDragReach,
  getGrownTextBoxHeight,
  getOpenTextBox,
  getTextBox,
  getTextBoxBottom,
  getTextBoxGrowthBottom,
  getTextBoxHeightWithoutRoom,
  hasRoomForText,
  holdPointer,
  isTooNarrowForText,
} from './text-box';

const picture = { width: 1024, height: 768 };

/**
 * The smallest box of a click with Arial 12, measured in Windows 95 Paint.
 */
const arial12 = { width: 40, height: 19 };

/**
 * The smallest box of a click with Abadi MT Condensed Light 8, measured in
 * Windows 95 Paint.
 */
const abadi8 = { width: 20, height: 14 };

const at = (x: number, y: number): Point => ({ x, y });

const boxAt = (x: number, y: number, width: number, height: number): Box => ({
  x,
  y,
  width,
  height,
});

describe('getTextBox', () => {
  // Measured in Windows 95 Paint: the box covers the pixel of the press but
  // not the one of the release, whichever way it is dragged.
  test.each<[string, Point, Point]>([
    ['down and to the right', { x: 100, y: 100 }, { x: 220, y: 140 }],
    ['up and to the left', { x: 220, y: 140 }, { x: 100, y: 100 }],
    ['down and to the left', { x: 220, y: 100 }, { x: 100, y: 140 }],
  ])('makes a box of 120 by 40 for a drag %s', (_way, press, release) => {
    expect(getTextBox(press, release, arial12, picture)).toEqual<Box>({
      x: 100,
      y: 100,
      width: 120,
      height: 40,
    });
  });

  // Measured in Windows 95 Paint with Arial 12: a click or a short drag
  // gives the smallest box at the press, each direction by itself.
  test.each<[string, Point, Box]>([
    ['a click', { x: 0, y: 0 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['1 by 1', { x: 1, y: 1 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['5 by 3', { x: 5, y: 3 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['20 by 10', { x: 20, y: 10 }, { x: 100, y: 100, width: 40, height: 19 }],
    ['120 by 0', { x: 120, y: 0 }, { x: 100, y: 100, width: 120, height: 19 }],
    ['0 by 40', { x: 0, y: 40 }, { x: 100, y: 100, width: 40, height: 40 }],
  ])('makes the smallest box for %s', (_drag, { x, y }, box) => {
    const press = { x: 100, y: 100 };
    const release = { x: press.x + x, y: press.y + y };
    expect(getTextBox(press, release, arial12, picture)).toEqual(box);
  });

  // Measured in Windows 95 Paint on a picture of 200 by 120: a box that is
  // dragged beyond the picture is cut one column or row after it.
  test.each<[string, number[], Box]>([
    ['to the right and downwards', [150, 80, 270, 160], boxAt(150, 80, 51, 41)],
    ['to the right', [150, 80, 270, 100], boxAt(150, 80, 51, 20)],
    ['downwards', [150, 100, 180, 160], boxAt(150, 100, 30, 21)],
  ])('cuts a box that is dragged out of the picture %s', (_way, drag, box) => {
    const [pressX, pressY, releaseX, releaseY] = drag;
    const small = { width: 200, height: 120 };
    expect(
      getTextBox(at(pressX, pressY), at(releaseX, releaseY), abadi8, small),
    ).toEqual(box);
  });

  // Measured in Windows 95 Paint with a smallest box of 20 by 14: a box
  // that is too small grows to the right and downwards from its upper left
  // corner, which is the release if the drag went to the left or upwards.
  test.each<[string, Point, Box]>([
    ['forwards', at(150, 205), boxAt(140, 200, 20, 14)],
    ['backwards, and long enough', at(120, 230), boxAt(120, 200, 20, 30)],
    ['backwards in both directions', at(130, 195), boxAt(130, 195, 20, 14)],
    ['to the left', at(120, 200), boxAt(120, 200, 20, 14)],
    ['upwards', at(140, 180), boxAt(140, 180, 20, 20)],
  ])('makes the smallest box for a short drag %s', (_way, release, box) => {
    expect(getTextBox(at(140, 200), release, abadi8, picture)).toEqual(box);
  });

  // Measured in Windows 95 Paint on a picture of 200 by 120 with a smallest
  // box of 20 by 14: a box at the edge is cut one column or row after the
  // picture.
  test.each<[Point, Box]>([
    [at(190, 60), boxAt(190, 60, 11, 14)],
    [at(100, 115), boxAt(100, 115, 20, 6)],
    [at(195, 115), boxAt(195, 115, 6, 6)],
  ])(
    'cuts the box of a click at %o at the edge of the picture',
    (click, box) => {
      const small = { width: 200, height: 120 };
      expect(getTextBox(click, click, abadi8, small)).toEqual(box);
    },
  );

  // Measured in Windows 95 Paint: a box is cut where the window stops
  // showing the picture, and the picture is not scrolled for it. There, no
  // column or row is added. The window shows 712 by 431 pixels.
  // Each case: how far the picture is scrolled, the press, the release.
  test.each<[string, number[], Box]>([
    [
      'a click at the right edge',
      [0, 0, 708, 200, 708, 200],
      boxAt(708, 200, 4, 14),
    ],
    [
      'a click at the lower edge',
      [0, 0, 300, 428, 300, 428],
      boxAt(300, 428, 20, 3),
    ],
    [
      'a drag that leaves it',
      [0, 0, 600, 400, 800, 500],
      boxAt(600, 400, 112, 31),
    ],
    [
      'a drag to the upper left of a scrolled picture',
      [100, 50, 200, 150, 20, 10],
      boxAt(100, 50, 100, 100),
    ],
  ])('cuts the box of %s of what the window shows', (_case, numbers, box) => {
    const [x, y, pressX, pressY, releaseX, releaseY] = numbers;
    const visible = { x, y, width: 712, height: 431 };
    expect(
      getTextBox(
        at(pressX, pressY),
        at(releaseX, releaseY),
        abadi8,
        picture,
        visible,
      ),
    ).toEqual(box);
  });

  test('ends a drag that leaves the picture upwards or to the left at that edge', () => {
    expect(
      getTextBox(
        { x: 30, y: 25 },
        { x: -40, y: -10 },
        { width: 20, height: 14 },
        { width: 200, height: 120 },
      ),
    ).toEqual<Box>({ x: 0, y: 0, width: 30, height: 25 });
  });
});

describe('holdPointer', () => {
  // Measured in Windows 95 Paint on a picture of 200 by 120: beyond the
  // picture, its last column and row count for the status bar (50x40 for a
  // drag from (150, 80) by 120 and 80 pixels).
  test('holds the pointer at the last pixel of the picture', () => {
    const small = { width: 200, height: 120 };
    expect(holdPointer(at(270, 160), small)).toEqual(at(199, 119));
    expect(holdPointer(at(-5, -1), small)).toEqual(at(0, 0));
    expect(holdPointer(at(180, 90), small)).toEqual(at(180, 90));
  });

  // Measured in Windows 95 Paint: the pointer stops one column or row after
  // the last one that the window shows of a larger picture (712 and 431 for
  // the columns 0 to 711 and the rows 0 to 430).
  test('holds the pointer one pixel after what the window shows', () => {
    const shown = { x: 100, y: 50, width: 712, height: 431 };
    expect(holdPointer(at(900, 600), picture, shown)).toEqual(at(812, 481));
    expect(holdPointer(at(20, 10), picture, shown)).toEqual(at(100, 50));
  });
});

describe('getTextBoxBottom', () => {
  // Measured in Windows 95 Paint: a box ends one row after a picture of 120
  // rows, or where the window stops showing a larger one.
  test.each<[string, Box | undefined, number]>([
    ['one row after the picture', undefined, 121],
    ['where the window stops showing it', boxAt(0, 0, 712, 100), 100],
    ['one row after a picture shown to its end', boxAt(0, 20, 712, 100), 121],
  ])('lies %s', (_case, visible, bottom) => {
    expect(getTextBoxBottom({ width: 200, height: 120 }, visible)).toBe(bottom);
  });
});

describe('getTextBoxGrowthBottom', () => {
  // Measured in Windows 95 Paint: where the window shows the rows up to
  // 430 of a larger picture, a grown box ends on the row 427 at the
  // latest; at the end of a picture of 120 rows, one row after it.
  test.each<[string, Size, Box | undefined, number]>([
    ['three rows inside of what shows', picture, boxAt(0, 0, 712, 431), 428],
    // Not measured: a view that ends one row before the picture's end.
    [
      'three rows inside of what shows just before the end',
      { width: 200, height: 120 },
      boxAt(0, 0, 712, 119),
      116,
    ],
    ['one row after the picture', { width: 200, height: 120 }, undefined, 121],
    [
      'one row after a picture shown to its end',
      { width: 200, height: 120 },
      boxAt(0, 20, 712, 100),
      121,
    ],
  ])('lies %s', (_case, size, visible, bottom) => {
    expect(getTextBoxGrowthBottom(size, visible)).toBe(bottom);
  });
});

describe('getGrownTextBoxHeight', () => {
  // Measured in Windows 95 Paint. Each case: the first row and the height
  // of the box, the lines before and after the key, the pitch, the row
  // before which the box ends at the latest, and the height after the key;
  // "-" stands for a key that is refused.
  test.each([
    // Arial 12 in boxes of 60, 40 and 45 pixels.
    '100 60 3 4 19 768 79',
    '100 79 4 5 19 768 98',
    '100 98 5 7 19 768 136',
    '100 40 2 3 19 768 59',
    '100 45 2 3 19 768 64',
    // Arial 8 in a box of 35 pixels.
    '100 35 3 4 14 768 63',
    // Enter on the last line of a box of 60 by 28, Abadi 8.
    '100 28 2 3 14 768 42',
    // A line filled exactly, a line deleted.
    '100 14 1 1 14 768 14',
    '100 42 3 2 14 768 42',
    // At the bottom of what the window shows, rows 0 to 430: the frame
    // stays inside of it, see getTextBoxGrowthBottom().
    '380 28 2 3 14 428 42',
    '386 28 2 3 14 428 42',
    '387 28 2 3 14 428 -',
    '390 28 2 3 14 428 -',
    // At the bottom of a picture of 120 rows, also in a box cut by it.
    '60 42 3 4 14 121 56',
    '60 56 4 5 14 121 -',
    '80 40 2 3 14 121 -',
    // The first line of a box of 10 rows at the lower edge.
    '111 10 0 1 14 121 10',
    // A larger size chosen in a box of 25 by 14 pixels: the next key lets
    // it grow for the four lines its text then has.
    '150 14 3 4 35 768 154',
    // Not measured, by the same rule: a single line of a larger size.
    '20 19 1 1 35 201 54',
    '100 20 1 1 35 768 55',
    // Not measured at the picture's edge: a box whose new line ends
    // exactly where it may end at the latest grows, one row further down
    // it does not.
    '93 14 1 2 14 121 28',
    '94 14 1 2 14 121 -',
  ])('gives %s', (numbers) => {
    const [y, height, before, after, pitch, bottom, grown] = numbers
      .split(' ')
      .map((number) => (number === '-' ? undefined : Number(number)));
    const box = boxAt(10, y ?? 0, 60, height ?? 0);
    expect(
      getGrownTextBoxHeight(
        box,
        before ?? 0,
        after ?? 0,
        pitch ?? 0,
        bottom ?? 0,
      ),
    ).toBe(grown);
  });

  // Not measured: a key that adds no line is taken although the text is
  // higher than the box after a larger size was chosen.
  test('takes a key that adds no line when the box cannot grow', () => {
    expect(getGrownTextBoxHeight(boxAt(10, 100, 25, 14), 4, 4, 35, 121)).toBe(
      14,
    );
  });
});

describe('getOpenTextBox', () => {
  test.each<[string, boolean, Box | undefined]>([
    ['the box while it is open', true, { x: 1, y: 2, width: 3, height: 4 }],
    ['nothing once the text has ended', false, undefined],
  ])('returns %s', (_description, active, box) => {
    const text = {
      font: 'Arial',
      size: 12,
      showToolbar: false,
      bold: false,
      italic: false,
      underline: false,
    };
    expect(
      getOpenTextBox({ ...text, active, x: 1, y: 2, width: 3, height: 4 }),
    ).toEqual(box);
  });
});

describe('hasRoomForText', () => {
  // Measured in Windows 95 Paint with boxes cut by the edge of the picture.
  // Each case: the width and the height of the box, the width of an average
  // character, the pitch of the lines, and whether a typed letter showed.
  test.each([
    // Abadi MT Condensed Light 8.
    [5, 14, 4, 14, false],
    [6, 14, 4, 14, false],
    [7, 14, 4, 14, true],
    [12, 14, 4, 14, true],
    [20, 6, 4, 14, false],
    [6, 6, 4, 14, false],
    // Arial 12.
    [5, 19, 8, 19, false],
    [10, 19, 8, 19, false],
    [11, 19, 8, 19, true],
    [14, 19, 8, 19, true],
    [40, 19, 8, 19, true],
    [40, 18, 8, 19, false],
    [40, 17, 8, 19, false],
  ])(
    'tells for a box of %i by %i, characters of %i and lines of %i: %s',
    (width, height, average, pitch, hasRoom) => {
      expect(hasRoomForText({ width, height }, average, pitch)).toBe(hasRoom);
    },
  );
});

describe('hasRoomForText for a box that was dragged', () => {
  // Measured in Windows 95 Paint with both fonts, in boxes that the edge of
  // a picture of 200 by 120 pixels cut to 5 columns or to a few rows. Each
  // case: the size of the box, how far the drag reached, and whether a
  // typed letter showed. Characters of 4 pixels, lines of 14.
  test.each([
    // Drags by 30 columns and 3 to 12 rows at the right edge.
    [5, 14, 3, 3, false],
    [5, 14, 3, 7, false],
    [5, 14, 3, 8, true],
    [5, 14, 3, 12, true],
    // A drag by 3 columns and 30 rows.
    [5, 30, 3, 30, true],
    // Pressed on the last column of the picture and on the one before it.
    [2, 14, 0, 14, false],
    [3, 14, 1, 14, true],
    // At the lower edge, pressed 7 and 8 rows before the last row.
    [60, 9, 60, 7, false],
    [60, 10, 60, 8, true],
    // Dragged straight down for 9 rows.
    [20, 10, 0, 9, false],
    // A click.
    [5, 14, 0, 0, false],
    [20, 6, 0, 0, false],
    // A box with room needs no drag.
    [20, 14, 0, 0, true],
  ])(
    'tells for a box of %i by %i made by a drag over %i columns and %i rows: %s',
    (width, height, columns, rows, hasRoom) => {
      const reach = { width: columns, height: rows };
      expect(hasRoomForText({ width, height }, 4, 14, reach)).toBe(hasRoom);
    },
  );
});

describe('getDragReach', () => {
  const picture = { width: 200, height: 120 };

  // The pointer is held on the last pixel of the picture: a drag pressed
  // at (198, 5) reaches one column, whatever the pointer does beyond.
  test.each<[Point, Point, number, number]>([
    [{ x: 196, y: 5 }, { x: 226, y: 13 }, 3, 8],
    [{ x: 198, y: 5 }, { x: 252, y: 19 }, 1, 14],
    [{ x: 199, y: 5 }, { x: 253, y: 19 }, 0, 14],
    [{ x: 100, y: 111 }, { x: 160, y: 141 }, 60, 8],
    [{ x: 100, y: 112 }, { x: 160, y: 142 }, 60, 7],
    // Backwards.
    [{ x: 140, y: 100 }, { x: 120, y: 90 }, 20, 10],
    // A click.
    [{ x: 50, y: 50 }, { x: 50, y: 50 }, 0, 0],
  ])('measures the drag from %o to %o as %i by %i', (press, release, w, h) => {
    expect(getDragReach(press, release, picture)).toEqual({
      width: w,
      height: h,
    });
  });

  // Measured in Windows 95 Paint where the window showed the rows up to
  // 430 of a larger picture: a drag pressed on row 422 and released below
  // the window reached 8 rows (its letter showed), one pressed on row 423
  // reached 7 (it did not). So the last pixel that shows counts there too.
  test.each([
    [422, 8],
    [423, 7],
  ])(
    'measures a drag from row %i beyond what the window shows as %i rows',
    (row, rows) => {
      const reach = getDragReach(
        { x: 300, y: row },
        { x: 360, y: row + 30 },
        { width: 1024, height: 768 },
        { x: 0, y: 0, width: 712, height: 431 },
      );
      expect(reach).toEqual({ width: 60, height: rows });
    },
  );

  // Not measured at the right side: taken to be as at the lower one.
  test('measures a drag beyond the right side of what the window shows', () => {
    const reach = getDragReach(
      { x: 700, y: 400 },
      { x: 900, y: 410 },
      { width: 1024, height: 768 },
      { x: 0, y: 0, width: 712, height: 431 },
    );
    expect(reach).toEqual({ width: 11, height: 10 });
  });

  test('measures a drag within a scrolled view from its first pixel', () => {
    const reach = getDragReach(
      { x: 520, y: 620 },
      { x: 400, y: 500 },
      { width: 3000, height: 2000 },
      { x: 500, y: 600, width: 700, height: 500 },
    );
    expect(reach).toEqual({ width: 20, height: 20 });
  });
});

describe('isTooNarrowForText', () => {
  // The widths of hasRoomForText(): boxes made by a click with characters of
  // 4 and of 8 pixels.
  test.each([
    [3, 4, true],
    [5, 4, true],
    [6, 4, true],
    [7, 4, false],
    [10, 8, true],
    [11, 8, false],
  ])(
    'tells for a box of %i pixels and characters of %i: %s',
    (width, average, isTooNarrow) => {
      expect(isTooNarrowForText(width, average)).toBe(isTooNarrow);
    },
  );
});

describe('getTextBoxHeightWithoutRoom', () => {
  // Measured in Windows 95 Paint. Each case: the first row and the height
  // of the box, the pitch, the row before which the box ends at the
  // latest, and the height after the first key.
  test.each([
    // Boxes of 5 pixels at the right edge of a picture of 120 rows.
    [5, 14, 14, 121, 112],
    [5, 19, 19, 121, 114],
    [60, 14, 14, 121, 56],
    // At the lower edge of what the window shows: rows 0 to 430.
    [200, 14, 14, 428, 224],
    // Not measured: whole lines that end exactly where the box may end at
    // the latest count.
    [9, 14, 14, 121, 112],
    [10, 14, 14, 121, 98],
    // Boxes lower than a line at the lower edge of the picture.
    [115, 6, 14, 121, 6],
    [103, 18, 19, 121, 18],
    // Grown already.
    [5, 112, 14, 121, 112],
  ])(
    'lets a box at row %i, %i high, with lines of %i before row %i be %i high',
    (y, height, pitch, bottom, grown) => {
      const box = boxAt(10, y, 5, height);
      expect(getTextBoxHeightWithoutRoom(box, pitch, bottom)).toBe(grown);
    },
  );
});

describe('hasRoomToPaste', () => {
  // Measured in Windows 95 Paint with Abadi MT Condensed Light at 8
  // points, 14 pixels from line to line: four lines and the line break
  // after them make five.
  test.each([
    ['refuses five lines in a box of 60 x 14', 14, 1, 5, false],
    ['takes five lines in a box of 200 x 80', 80, 1, 5, true],
    // Not measured: the application's rule for a paste that adds no line,
    // and the lines that fill the box exactly or one line more.
    ['takes a paste that adds no line', 14, 3, 3, true],
    ['takes five lines in a box of 70 rows', 70, 1, 5, true],
    ['refuses five lines in a box of 69 rows', 69, 1, 5, false],
    ['refuses a sixth line in a box of 70 rows', 70, 5, 6, false],
  ])('%s', (_, height, before, after, expected) => {
    expect(hasRoomToPaste(height, before, after, 14)).toBe(expected);
  });
});
