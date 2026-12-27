import type { DrawingContext } from '../models/drawing-context';
import type { Box, Selection } from '../models/selection';
import { Picture } from '../testing/picture';
import {
  commitStaleHole,
  getOverlap,
  keepStaleHole,
  restoreStaleBox,
  restoreStaleCopyPlace,
} from './stale-before';

/**
 * A picture whose box of 4 by 2 pixels at (1, 1) was red before a command
 * and is blue now, and a history that keeps the rows of every picture it
 * records in place of the last step.
 */
function createContext() {
  const picture = new Picture([
    '..........',
    '.bbbb.....',
    '.bbbb.....',
    '..........',
  ]);
  const before = new Picture(['rrrr', 'rrrr']).getImageData(0, 0, 4, 2);
  const recorded: string[][] = [];
  const replaceLast = jest.fn(() => recorded.push(picture.rows));
  const drawingContext = {
    context: picture,
    history: { replaceLast },
    lastLift: {},
  } as unknown as DrawingContext;
  return {
    picture,
    recorded,
    drawingContext,
    before: { x: 1, y: 1, pixels: before as unknown as ImageData },
  };
}

describe('getOverlap()', () => {
  test.each<[string, Box, Box | undefined]>([
    [
      'overlaps',
      { x: 3, y: 2, width: 4, height: 2 },
      { x: 3, y: 2, width: 2, height: 1 },
    ],
    ['touches', { x: 5, y: 1, width: 4, height: 2 }, undefined],
    ['lies apart', { x: 7, y: 0, width: 2, height: 2 }, undefined],
  ])('returns the common part of a box that %s', (_name, other, part) => {
    expect(getOverlap({ x: 1, y: 1, width: 4, height: 2 }, other)).toEqual(
      part,
    );
  });
});

describe('restoreStaleCopyPlace()', () => {
  // Measured in Windows 95 Paint, see restoreStaleCopyPlace(): a copy moved
  // by half of the box to the right or down overlaps it, and its rectangle
  // shows the picture before the command in the step; a copy moved by more
  // than the box leaves the step as it was.
  test.each<[string, Box, string[] | undefined]>([
    [
      'by half of its width to the right',
      { x: 3, y: 1, width: 4, height: 2 },
      ['..........', '.bbrr.....', '.bbrr.....', '..........'],
    ],
    [
      'by half of its height down',
      { x: 1, y: 2, width: 4, height: 2 },
      ['..........', '.bbbb.....', '.rrrr.....', '..........'],
    ],
    ['by more than its width', { x: 6, y: 1, width: 4, height: 2 }, undefined],
  ])('records the picture before where a copy lies %s', (_name, copy, rows) => {
    const { picture, recorded, drawingContext, before } = createContext();
    const shown = picture.rows;

    restoreStaleCopyPlace(drawingContext, {
      ...copy,
      before,
    } as Selection);

    expect(recorded).toEqual(rows ? [rows] : []);
    expect(picture.rows).toEqual(shown);
  });
});

describe('restoreStaleBox()', () => {
  test('puts the pixels before back and records them as the last step', () => {
    const { picture, recorded, drawingContext, before } = createContext();

    restoreStaleBox(drawingContext, before);

    const rows = ['..........', '.rrrr.....', '.rrrr.....', '..........'];
    expect(recorded).toEqual([rows]);
    expect(picture.rows).toEqual(rows);
  });
});

describe('keepStaleHole() and commitStaleHole()', () => {
  // Measured in Windows 95 Paint: Del after the trail of an emptied box
  // records the picture with the rectangle of the last box lifted, one
  // column and one row larger, as it was before the trail, and the trail
  // shows on. That box need not be the emptied one.
  test('records the last lift as it was before the trail', () => {
    const picture = new Picture(['yyy..', 'yyy..', '.....']);
    const recorded: string[][] = [];
    const commit = jest.fn(() => recorded.push(picture.rows));
    const selection = {
      x: 3,
      y: 1,
      width: 2,
      height: 2,
      hole: { x: 3, y: 1, width: 2, height: 2 },
    } as Selection;
    const drawingContext = {
      context: picture,
      history: { commit },
      selection,
      lastLift: { box: { x: 0, y: 0, width: 2, height: 1 } },
    } as unknown as DrawingContext;

    keepStaleHole(drawingContext, selection);
    picture.fillStyle = '#ff0000';
    picture.fillRect(0, 0, 5, 3);

    expect(commitStaleHole(drawingContext)).toBe(true);
    expect(recorded).toEqual([['yyyrr', 'yyyrr', 'rrrrr']]);
    expect(picture.rows).toEqual(['rrrrr', 'rrrrr', 'rrrrr']);
  });

  test('records nothing for a box without a hole kept', () => {
    const picture = new Picture(['...']);
    const commit = jest.fn();
    const drawingContext = {
      context: picture,
      history: { commit },
      selection: { x: 0, y: 0, width: 1, height: 1 },
      lastLift: {},
    } as unknown as DrawingContext;

    expect(commitStaleHole(drawingContext)).toBe(false);
    expect(commit).not.toHaveBeenCalled();
  });
});
