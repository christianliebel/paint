import { join } from 'node:path';
import {
  expectToDrawLikeWindows95,
  readShapes,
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

describe('RoundedRectangleTool', () => {
  test.each(shapes)(
    'draws like Windows 95: %s, line width %i, %s',
    (...shape) => {
      expectToDrawLikeWindows95(new RoundedRectangleTool(), shape);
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
