import { join } from 'node:path';
import {
  expectToDrawLikeWindows95,
  readShapes,
  shapeToolBehaviors,
} from '../testing/win95-shapes';
import { RectangleTool } from './rectangle';

const shapes = readShapes(join(__dirname, '__fixtures__'), [
  'win95-rectangle-outline.txt',
  'win95-rectangle-filled.txt',
  'win95-rectangle-solid.txt',
  'win95-rectangle-directions.txt',
]);

describe('RectangleTool', () => {
  test.each(shapes)(
    'draws like Windows 95: %s, line width %i, %s',
    (...shape) => {
      expectToDrawLikeWindows95(new RectangleTool(), shape);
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
