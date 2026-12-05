import { join } from 'node:path';
import {
  itBehavesLikeAShapeTool,
  itDrawsLikeWindows95,
} from '../testing/win95-shapes';
import { EllipseTool } from './ellipse';

describe('EllipseTool', () => {
  itDrawsLikeWindows95(
    () => new EllipseTool(),
    join(__dirname, '__fixtures__'),
    [
      'win95-ellipse-outline.txt',
      'win95-ellipse-wide-outline.txt',
      'win95-ellipse-filled.txt',
      'win95-ellipse-solid.txt',
    ],
  );

  itBehavesLikeAShapeTool(
    () => new EllipseTool(),
    ['.####.', '#....#', '#....#', '.####.'],
    ['.oooo.', 'oooooo', 'oooooo', '.oooo.'],
  );
});
