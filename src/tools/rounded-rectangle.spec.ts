import { join } from 'node:path';
import {
  expectToDragLikeWindows95WithShift,
  expectToDrawLikeWindows95,
  readShapes,
  readShiftDrags,
  shapeToolBehaviors,
} from '../testing/win95-shapes';
import { RoundedRectangleTool } from './rounded-rectangle';

const shapes = readShapes(join(__dirname, '__fixtures__'), [
  'win95-rounded-rectangle-outline.txt',
  'win95-rounded-rectangle-wide-outline.txt',
  'win95-rounded-rectangle-filled.txt',
  'win95-rounded-rectangle-solid.txt',
  'win95-rounded-rectangle-directions.txt',
]);

const shiftDrags = readShiftDrags(
  join(__dirname, '__fixtures__'),
  'rounded-rectangle',
);

describe('RoundedRectangleTool', () => {
  test.each(shapes)(
    'draws like Windows 95: %s, line width %i, %s',
    (...shape) => {
      expectToDrawLikeWindows95(new RoundedRectangleTool(), shape);
    },
  );

  test.each(shiftDrags)(
    'draws a %s dragged by %s with the Shift key like Windows 95: as if it ended at %s',
    (...drag) => {
      expectToDragLikeWindows95WithShift(new RoundedRectangleTool(), drag);
    },
  );

  test.each(shapeToolBehaviors)('%s', (_behavior, check) => {
    check(
      new RoundedRectangleTool(),
      ['.####.', '#....#', '#....#', '.####.'],
      ['.oooo.', 'oooooo', 'oooooo', '.oooo.'],
    );
  });
});
