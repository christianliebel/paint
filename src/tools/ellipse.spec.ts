import { join } from 'node:path';
import {
  expectToDrawLikeWindows95,
  readShapes,
  shapeToolBehaviors,
} from '../testing/win95-shapes';
import { EllipseTool } from './ellipse';

const shapes = readShapes(join(__dirname, '__fixtures__'), [
  'win95-ellipse-outline.txt',
  'win95-ellipse-wide-outline.txt',
  'win95-ellipse-filled.txt',
  'win95-ellipse-solid.txt',
  'win95-ellipse-directions.txt',
]);

describe('EllipseTool', () => {
  test.each(shapes)(
    'draws like Windows 95: %s, line width %i, %s',
    (...shape) => {
      expectToDrawLikeWindows95(new EllipseTool(), shape);
    },
  );

  test.each(shapeToolBehaviors)('%s', (_behavior, check) => {
    check(
      new EllipseTool(),
      ['.####.', '#....#', '#....#', '.####.'],
      ['.oooo.', 'oooooo', 'oooooo', '.oooo.'],
    );
  });
});
