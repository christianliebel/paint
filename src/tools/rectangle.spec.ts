import { join } from 'node:path';
import {
  expectToDragLikeWindows95WithShift,
  expectToDrawLikeWindows95,
  readShapes,
  readShiftDrags,
  shapeToolBehaviors,
} from '../testing/win95-shapes';
import { RectangleTool } from './rectangle';

const shapes = readShapes(join(__dirname, '__fixtures__'), [
  'win95-rectangle-outline.txt',
  'win95-rectangle-filled.txt',
  'win95-rectangle-solid.txt',
  'win95-rectangle-directions.txt',
]);

const shiftDrags = readShiftDrags(join(__dirname, '__fixtures__'), 'rectangle');

describe('RectangleTool', () => {
  test.each(shapes)(
    'draws like Windows 95: %s, line width %i, %s',
    (...shape) => {
      expectToDrawLikeWindows95(new RectangleTool(), shape);
    },
  );

  test.each(shiftDrags)(
    'draws a %s dragged by %s with the Shift key like Windows 95: as if it ended at %s',
    (...drag) => {
      expectToDragLikeWindows95WithShift(new RectangleTool(), drag);
    },
  );

  test.each(shapeToolBehaviors)('%s', (_behavior, check) => {
    check(
      new RectangleTool(),
      ['######', '#....#', '#....#', '######'],
      ['oooooo', 'oooooo', 'oooooo', 'oooooo'],
    );
  });
});
