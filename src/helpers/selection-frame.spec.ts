import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Selection } from '../models/selection';
import { readRunPixels } from '../testing/fixtures';
import {
  FRAME_PATTERN_SIZE,
  getHandleCursor,
  getSelectionFrame,
  hitSelectionFrame,
  SelectionFrame,
} from './selection-frame';

/**
 * A frame measured in Windows 95 Paint: the factor the picture is enlarged
 * by, the selected box as "x,y,width,height" and the dark pixels of the frame
 * on the screen, counted from the corner of the picture.
 */
type Win95Frame = [zoom: number, box: string, pixels: string[]];

/**
 * Reads the frames of the fixture. Every line holds the zoom factor, the
 * box, the position of the first row ("<left>,<top>") and the rows from top
 * to bottom, separated by "/". A row lists its runs of dark pixels as
 * "<first>-<last>" or as a single column, counted from that left position.
 */
function readFrames(): Win95Frame[] {
  return readFileSync(
    join(__dirname, '..', 'tools', '__fixtures__', 'win95-selection-frame.txt'),
    'utf8',
  )
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [zoom, box, origin, rows] = line.split(' ');
      return [Number(zoom), box, readRunPixels(origin, rows)];
    });
}

function parseBox(box: string): Selection {
  const [x, y, width, height] = box.split(',').map(Number);
  return { x, y, width, height };
}

/**
 * Returns the dark pixels of a frame, the way the canvas shows it: the line
 * from corner to corner shows the pattern of squares, which begins the
 * pattern's offset before the upper left corner, and every handle is a dark
 * square of three by three pixels.
 */
function paint(frame: SelectionFrame): string[] {
  const { left, top, right, bottom, patternOffset, handles } = frame;
  const square = FRAME_PATTERN_SIZE / 2;
  const pixels = new Set<string>();

  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const isOnLine = x === left || x === right || y === top || y === bottom;
      const column = (x - left + patternOffset.x) % FRAME_PATTERN_SIZE;
      const row = (y - top + patternOffset.y) % FRAME_PATTERN_SIZE;
      if (isOnLine && column < square !== row < square) {
        pixels.add(`${x},${y}`);
      }
    }
  }

  for (const handle of handles) {
    for (const dx of [-1, 0, 1]) {
      for (const dy of [-1, 0, 1]) {
        pixels.add(`${handle.x + dx},${handle.y + dy}`);
      }
    }
  }

  return [...pixels];
}

describe('getSelectionFrame', () => {
  test.each(readFrames())(
    'frames a box like Windows 95: zoom %i, box %s',
    (zoom, box, pixels) => {
      const frame = getSelectionFrame(parseBox(box), zoom);

      expect(new Set(paint(frame))).toEqual(new Set(pixels));
    },
  );

  test('lies two pixels of the screen outside of the box', () => {
    const box = { x: 10, y: 8, width: 16, height: 13 };

    expect(getSelectionFrame(box, 1)).toMatchObject({
      left: 8,
      top: 6,
      right: 27,
      bottom: 22,
    });
    expect(getSelectionFrame(box, 4)).toMatchObject({
      left: 38,
      top: 30,
      right: 105,
      bottom: 85,
    });
  });

  test('has handles on the corners and in the middle of the sides', () => {
    const { handles } = getSelectionFrame(
      { x: 10, y: 8, width: 16, height: 13 },
      4,
    );

    expect(handles).toEqual([
      { x: 38, y: 30 },
      { x: 72, y: 30 },
      { x: 105, y: 30 },
      { x: 38, y: 58 },
      { x: 105, y: 58 },
      { x: 38, y: 85 },
      { x: 72, y: 85 },
      { x: 105, y: 85 },
    ]);
  });

  // A side of 25 pixels has a pixel in its middle, the thirteenth. The handle
  // is on the fourteenth.
  test('puts a handle after the middle of a side of odd length', () => {
    const { left, handles } = getSelectionFrame(
      { x: 55, y: 45, width: 21, height: 16 },
      1,
    );

    expect(handles[1].x - left).toBe(13);
  });

  test('keeps the pattern still for a box at the edge of the picture', () => {
    const { left, top, patternOffset } = getSelectionFrame(
      { x: 0, y: 0, width: 5, height: 5 },
      1,
    );

    expect({ left, top }).toEqual({ left: -2, top: -2 });
    expect(patternOffset).toEqual({ x: 6, y: 5 });
  });

  // Measured in Windows 95 Paint: the pattern stays on the screen when the
  // view is scrolled, read with the view scrolled by 178 and 108 pixels at
  // 100 %, and at 400 %. A frame that lies at the same place of the screen
  // shows the same pattern, scrolled or not.
  test.each([
    [{ x: 183, y: 113 }, 1, { x: 178, y: 108 }],
    [{ x: 300, y: 200 }, 1, { x: 1, y: 2 }],
    [{ x: 64, y: 37 }, 4, { x: 176, y: 108 }],
  ])(
    'keeps the pattern on the screen for a box at %p at %d times its size scrolled by %p',
    (corner, zoom, scrolled) => {
      const box = { ...corner, width: 30, height: 20 };
      const onScreen = {
        x: corner.x - scrolled.x / zoom,
        y: corner.y - scrolled.y / zoom,
      };

      const frame = getSelectionFrame(box, zoom, scrolled);
      const unscrolled = getSelectionFrame({ ...box, ...onScreen }, zoom);

      expect(frame.left - scrolled.x).toBe(unscrolled.left);
      expect(frame.patternOffset).toEqual(unscrolled.patternOffset);
    },
  );

  test('counts the pattern from the screen for a scrolled view', () => {
    const { patternOffset } = getSelectionFrame(
      { x: 5, y: 5, width: 100, height: 60 },
      1,
      { x: 178, y: 108 },
    );

    expect(patternOffset).toEqual({ x: 1, y: 6 });
  });
});

/**
 * Reads the regions of the fixture: the first pixel of a region and its rows
 * of symbols, one per pixel, for the pointer that Windows 95 Paint shows
 * there around a box of 30 by 30 pixels at (100, 60).
 */
function readPointers(): [origin: string, rows: string[]][] {
  return readFileSync(
    join(__dirname, '..', 'tools', '__fixtures__', 'win95-select-pointers.txt'),
    'utf8',
  )
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [origin, rows] = line.split(' ');
      return [origin, rows.split('/')];
    });
}

describe('hitSelectionFrame', () => {
  const frame = getSelectionFrame({ x: 100, y: 60, width: 30, height: 30 }, 1);
  // The symbols of the fixture for the pointers that the canvas shows.
  const symbols: Record<string, string> = {
    move: 'm',
    'ew-resize': 'h',
    'ns-resize': 'v',
    'nwse-resize': 'd',
    'nesw-resize': 'u',
  };

  test.each(readPointers())(
    'takes hold like Windows 95 in the region at %s',
    (origin, rows) => {
      const [left, top] = origin.split(',').map(Number);

      const pointers = rows.map((row, j) =>
        [...row]
          .map((_symbol, i) => {
            const hit = hitSelectionFrame(frame, { x: left + i, y: top + j });
            return hit ? symbols[getHandleCursor(hit)] : '.';
          })
          .join(''),
      );

      expect(pointers).toEqual(rows);
    },
  );

  // Measured in Windows 95 at 400 %: the handles take hold in the same
  // pixels of the screen, whatever size the picture is shown in.
  test('takes hold in pixels of the screen at every size of the picture', () => {
    const enlarged = getSelectionFrame(
      { x: 10, y: 8, width: 16, height: 13 },
      4,
    );
    const hits = [103, 104, 105, 106, 107].map((x) =>
      hitSelectionFrame(enlarged, { x, y: 58 }),
    );

    const box = { horizontal: 'middle', vertical: 'middle' };
    const handle = { horizontal: 'right', vertical: 'middle' };
    expect(hits).toEqual([box, handle, handle, handle, undefined]);
  });

  test('looks at the pixel of the screen that a position lies in', () => {
    expect(hitSelectionFrame(frame, { x: 97.9, y: 75.2 })).toEqual({
      horizontal: 'middle',
      vertical: 'middle',
    });
    expect(hitSelectionFrame(frame, { x: 98.1, y: 75.9 })).toEqual({
      horizontal: 'left',
      vertical: 'middle',
    });
  });
});
