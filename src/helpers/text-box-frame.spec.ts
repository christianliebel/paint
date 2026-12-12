import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { FrameHandle } from './selection-frame';
import {
  getTextBoxFrameCursor,
  hitTextBoxFrame,
  moveTextBox,
  resizeTextBox,
} from './text-box-frame';

const boxAt = (x: number, y: number, width: number, height: number): Box => ({
  x,
  y,
  width,
  height,
});

const handle = (
  horizontal: FrameHandle['horizontal'],
  vertical: FrameHandle['vertical'],
): FrameHandle => ({ horizontal, vertical });

/**
 * The box of the measurements of the pointer: pixels 200 to 399 and 200 to
 * 279, frame lines at the columns 198 and 401 and the rows 198 and 281.
 */
const box = boxAt(200, 200, 200, 80);

/**
 * The pointer at a pixel, as a letter: x the crosshair, i the I-beam, a the
 * arrow, d the double arrow from the upper left to the lower right, v the
 * vertical and h the horizontal double arrow.
 */
function readPointer(x: number, y: number): string {
  const hit = hitTextBoxFrame(box, 1, { x, y });
  if (!hit) {
    const isInside = x >= 200 && x < 400 && y >= 200 && y < 280;
    return isInside ? 'i' : 'x';
  }

  const letters: Record<string, string> = {
    default: 'a',
    'nwse-resize': 'd',
    'ns-resize': 'v',
    'ew-resize': 'h',
  };
  return letters[getTextBoxFrameCursor(hit)] ?? '?';
}

describe('hitTextBoxFrame', () => {
  // Measured in Windows 95 Paint: the shape of the pointer on every pixel of
  // 11 by 11 around three handles, row by row from the given upper left
  // pixel.
  test.each<[string, Point, string]>([
    [
      'upper left',
      { x: 193, y: 193 },
      'xxxxxxxxxxx xxxxxxxxxxx xxxxxxxxxxx xxxxxxxxxxx xxxxaaaaaaa xxxxaddaaaa ' +
        'xxxxaddaaaa xxxxaaaiiii xxxxaaaiiii xxxxaaaiiii xxxxaaaiiii',
    ],
    [
      'top',
      { x: 295, y: 193 },
      'xxxxxxxxxxx xxxxxxxxxxx xxxxxxxxxxx xxxxxxxxxxx aaaaaaaaaaa aaaavvvaaaa ' +
        'aaaavvvaaaa iiiiiiiiiii iiiiiiiiiii iiiiiiiiiii iiiiiiiiiii',
    ],
    [
      'lower right',
      { x: 396, y: 276 },
      'iiiiaaaxxxx iiiiaaaxxxx iiiiaaaxxxx iiiiaaaxxxx aaaadddxxxx aaaadddxxxx ' +
        'aaaadddxxxx xxxxxxxxxxx xxxxxxxxxxx xxxxxxxxxxx xxxxxxxxxxx',
    ],
  ])('shows the pointers around the %s handle', (_name, corner, rows) => {
    const read = rows
      .split(' ')
      .map((row, dy) =>
        [...row].map((_, dx) => readPointer(corner.x + dx, corner.y + dy)),
      )
      .map((row) => row.join(''))
      .join(' ');
    expect(read).toBe(rows);
  });

  // Measured in Windows 95 Paint: single pixels on the sides and on the
  // handles in the middle of the right and the bottom side.
  it('shows the measured pointers at single pixels', () => {
    const pixels =
      '250,196 x 250,197 a 254,198 a 250,199 a 250,200 i 197,250 a 198,250 a ' +
      '199,250 a 400,250 a 402,250 a 403,250 x 401,239 h 401,240 h 300,281 v ' +
      '300,282 v 401,281 d';
    const words = pixels.split(' ');
    const cases = words.flatMap((word, index) =>
      index % 2 === 0 ? [`${word} ${words[index + 1]}`] : [],
    );
    expect(cases).toHaveLength(16);
    for (const pixel of cases) {
      const [place, pointer] = pixel.split(' ');
      const [x, y] = place.split(',').map(Number);
      expect(`${place} ${readPointer(x, y)}`).toBe(`${place} ${pointer}`);
    }
  });

  it('counts the pixels of the screen of an enlarged picture', () => {
    expect(hitTextBoxFrame(boxAt(10, 10, 20, 14), 4, { x: 38, y: 39 })).toEqual(
      handle('left', 'top'),
    );
    expect(
      hitTextBoxFrame(boxAt(10, 10, 20, 14), 4, { x: 40, y: 40 }),
    ).toBeUndefined();
  });

  it('takes the pixel of the screen under the pointer, not the nearest one', () => {
    // Not measured: a picture enlarged four times, where the pointer is in
    // the last pixel of the screen before the box.
    const box = boxAt(10, 10, 20, 14);
    const moves = handle('middle', 'middle');
    expect(hitTextBoxFrame(box, 4, { x: 39, y: 41 })).toEqual(moves);
    expect(hitTextBoxFrame(box, 4, { x: 41, y: 39 })).toEqual(moves);
  });
});

describe('moveTextBox in a scrolled picture', () => {
  // Not measured: the window shows the columns 100 to 399 and the rows 50
  // to 249 of a larger picture.
  const shown = boxAt(100, 50, 300, 200);
  const small = boxAt(150, 100, 60, 30);

  test.each<[Point, Point]>([
    [
      { x: -500, y: -500 },
      { x: 100, y: 50 },
    ],
    [
      { x: 500, y: 500 },
      { x: 340, y: 220 },
    ],
  ])('holds the box inside what shows when moved by %o', (by, place) => {
    expect(moveTextBox(small, by, shown)).toEqual({ ...small, ...place });
  });

  it('never moves a box back against the drag at the left and the top', () => {
    // A box that begins before what shows.
    const before = boxAt(95, 45, 60, 30);
    expect(moveTextBox(before, { x: -5, y: -5 }, shown)).toEqual(before);
  });
});

describe('moveTextBox', () => {
  const view = boxAt(0, 0, 712, 431);

  // Measured in Windows 95 Paint, the window showing the columns up to 711
  // and the rows up to 430.
  test.each<[string, Point, Point]>([
    ['by (60, 40)', { x: 60, y: 40 }, { x: 260, y: 240 }],
    ['far up and to the left', { x: -400, y: -300 }, { x: 0, y: 0 }],
    ['far down and to the right', { x: 600, y: 300 }, { x: 512, y: 351 }],
  ])('moves a box %s', (_name, by, place) => {
    expect(moveTextBox(box, by, view)).toEqual({ ...box, ...place });
  });

  it('stops a box at the edges of a small picture', () => {
    // Measured in Windows 95 Paint on a picture of 200 by 120 pixels.
    const picture = boxAt(0, 0, 200, 120);
    const small = boxAt(60, 40, 60, 30);
    expect(moveTextBox(small, { x: 200, y: 0 }, picture)).toEqual(
      boxAt(140, 40, 60, 30),
    );
    expect(moveTextBox(small, { x: 0, y: 200 }, picture)).toEqual(
      boxAt(60, 90, 60, 30),
    );
    expect(
      moveTextBox(boxAt(20, 20, 60, 30), { x: -200, y: 0 }, picture),
    ).toEqual(boxAt(0, 20, 60, 30));
  });

  it('never moves a box against the drag', () => {
    // A box that reaches one column beyond the picture, as a box can that
    // is made at its edge.
    const atEdge = boxAt(150, 80, 51, 41);
    const picture = boxAt(0, 0, 200, 120);
    expect(moveTextBox(atEdge, { x: 5, y: 5 }, picture)).toEqual(atEdge);
    expect(moveTextBox(atEdge, { x: 0, y: 0 }, picture)).toEqual(atEdge);
    expect(moveTextBox(atEdge, { x: -5, y: -5 }, picture)).toEqual(
      boxAt(145, 75, 51, 41),
    );
  });
});

describe('resizeTextBox', () => {
  const view = boxAt(0, 0, 712, 431);
  const large = { width: 1024, height: 768 };
  const made = { width: 200, height: 80 };

  // Measured in Windows 95 Paint: every handle of a box (200, 200) of 200 by
  // 80 pixels, dragged outwards.
  test.each<[FrameHandle, Point, Box]>([
    [handle('right', 'middle'), { x: 60, y: 0 }, boxAt(200, 200, 260, 80)],
    [handle('left', 'middle'), { x: -60, y: 0 }, boxAt(140, 200, 260, 80)],
    [handle('middle', 'top'), { x: 0, y: -40 }, boxAt(200, 160, 200, 120)],
    [handle('middle', 'bottom'), { x: 0, y: 40 }, boxAt(200, 200, 200, 120)],
    [handle('left', 'top'), { x: -30, y: -20 }, boxAt(170, 180, 230, 100)],
    [handle('right', 'top'), { x: 30, y: -20 }, boxAt(200, 180, 230, 100)],
    [handle('left', 'bottom'), { x: -30, y: 20 }, boxAt(170, 200, 230, 100)],
    [handle('right', 'bottom'), { x: 30, y: 20 }, boxAt(200, 200, 230, 100)],
  ])('drags the handle %o by %o', (grip, by, resized) => {
    expect(resizeTextBox(box, grip, by, made, view, large)).toEqual(resized);
  });

  // Measured in Windows 95 Paint: handles of the same box dragged inwards,
  // past the opposite side or not.
  test.each<[FrameHandle, Point]>([
    [handle('right', 'middle'), { x: -300, y: 0 }],
    [handle('right', 'middle'), { x: -100, y: 0 }],
    [handle('left', 'middle'), { x: 300, y: 0 }],
    [handle('middle', 'top'), { x: 0, y: 200 }],
    [handle('middle', 'bottom'), { x: 0, y: -200 }],
    [handle('right', 'bottom'), { x: -300, y: -200 }],
  ])('keeps the made size for the handle %o dragged by %o', (grip, by) => {
    expect(resizeTextBox(box, grip, by, made, view, large)).toEqual(box);
  });

  it('stops at the size the box was made with', () => {
    // Measured in Windows 95 Paint: a box made 120 by 40 pixels at (100,
    // 100), its lower right handle dragged by (-30, -10), (80, 40), (-50,
    // -20) and (-50, -20) again, then its left handle inwards by 30.
    const lowerRight = handle('right', 'bottom');
    const made120 = { width: 120, height: 40 };
    const steps: [Point, Box][] = [
      [{ x: -30, y: -10 }, boxAt(100, 100, 120, 40)],
      [{ x: 80, y: 40 }, boxAt(100, 100, 200, 80)],
      [{ x: -50, y: -20 }, boxAt(100, 100, 150, 60)],
      [{ x: -50, y: -20 }, boxAt(100, 100, 120, 40)],
    ];
    let resized = boxAt(100, 100, 120, 40);
    for (const [by, expected] of steps) {
      resized = resizeTextBox(resized, lowerRight, by, made120, view, large);
      expect(resized).toEqual(expected);
    }
    expect(
      resizeTextBox(
        resized,
        handle('left', 'middle'),
        { x: 30, y: 0 },
        made120,
        view,
        large,
      ),
    ).toEqual(resized);
  });

  it('takes a click box back down to its size', () => {
    // Measured in Windows 95 Paint with Arial 12: a click box of 40 by 19
    // pixels enlarged to 140 by 69 and made smaller in steps.
    const lowerRight = handle('right', 'bottom');
    const click = { width: 40, height: 19 };
    const enlarged = resizeTextBox(
      boxAt(100, 100, 40, 19),
      lowerRight,
      { x: 100, y: 50 },
      click,
      view,
      large,
    );
    expect(enlarged).toEqual(boxAt(100, 100, 140, 69));
    const back = resizeTextBox(
      enlarged,
      lowerRight,
      { x: -130, y: -65 },
      click,
      view,
      large,
    );
    expect(back).toEqual(boxAt(100, 100, 40, 19));
  });

  // Measured in Windows 95 Paint on a picture of 200 by 120 pixels, a box
  // (60, 40) of 40 by 28 pixels.
  test.each<[FrameHandle, Point, Box]>([
    [handle('right', 'middle'), { x: 150, y: 0 }, boxAt(60, 40, 140, 28)],
    [handle('middle', 'bottom'), { x: 0, y: 100 }, boxAt(60, 40, 40, 80)],
    [handle('left', 'middle'), { x: -100, y: 0 }, boxAt(0, 40, 100, 28)],
    [handle('middle', 'top'), { x: 0, y: -100 }, boxAt(60, 0, 40, 68)],
  ])('holds the handle %o inside the picture', (grip, by, resized) => {
    const picture = boxAt(0, 0, 200, 120);
    const small = boxAt(60, 40, 40, 28);
    expect(resizeTextBox(small, grip, by, small, picture, picture)).toEqual(
      resized,
    );
  });

  it('keeps the frame inside the part of the picture that shows', () => {
    // Measured in Windows 95 Paint where the window showed the columns up to
    // 711 and the rows up to 430 of a picture of 1024 by 768 pixels.
    const right = handle('right', 'middle');
    const bottom = handle('middle', 'bottom');
    const wide = boxAt(640, 300, 60, 28);
    const low = boxAt(300, 390, 60, 28);
    const by = { x: 100, y: 100 };
    expect(resizeTextBox(wide, right, by, wide, view, large)).toEqual(
      boxAt(640, 300, 69, 28),
    );
    expect(resizeTextBox(low, bottom, by, low, view, large)).toEqual(
      boxAt(300, 390, 60, 38),
    );
  });

  it('resizes a box in a scrolled picture', () => {
    // Not measured: the window shows the columns 100 to 399 and the rows 50
    // to 249 of a larger picture.
    const shown = boxAt(100, 50, 300, 200);
    const small = boxAt(150, 100, 60, 30);
    const far = { x: 500, y: 500 };
    const back = { x: -500, y: -500 };
    expect(
      resizeTextBox(small, handle('right', 'bottom'), far, small, shown, large),
    ).toEqual(boxAt(150, 100, 247, 147));
    expect(
      resizeTextBox(small, handle('left', 'top'), back, small, shown, large),
    ).toEqual(boxAt(100, 50, 110, 80));
    // A box that begins before what shows is not moved back.
    const before = boxAt(95, 45, 60, 30);
    expect(
      resizeTextBox(
        before,
        handle('left', 'top'),
        { x: -5, y: -5 },
        { width: 20, height: 14 },
        shown,
        large,
      ),
    ).toEqual(before);
  });

  it('does not shrink a grown box that reaches beyond the edge', () => {
    // Not measured: a box made 20 by 14 pixels at the lower edge of a
    // picture of 200 by 120 pixels and grown to 40 rows beyond it.
    const picture = boxAt(0, 0, 200, 120);
    const grown = boxAt(100, 100, 20, 40);
    expect(
      resizeTextBox(
        grown,
        handle('middle', 'bottom'),
        { x: 0, y: 5 },
        { width: 20, height: 14 },
        picture,
        picture,
      ),
    ).toEqual(grown);
  });

  it('leaves a box that reaches beyond the edge as it is', () => {
    const atEdge = boxAt(150, 80, 51, 41);
    const picture = boxAt(0, 0, 200, 120);
    const lowerRight = handle('right', 'bottom');
    expect(
      resizeTextBox(
        atEdge,
        lowerRight,
        { x: 5, y: 5 },
        atEdge,
        picture,
        picture,
      ),
    ).toEqual(atEdge);
  });
});
