import { join } from 'node:path';
import {
  itBehavesLikeAShapeTool,
  itDrawsLikeWindows95,
} from '../testing/win95-shapes';
import { RectangleTool } from './rectangle';

describe('RectangleTool', () => {
  itDrawsLikeWindows95(
    () => new RectangleTool(),
    join(__dirname, '__fixtures__'),
    [
      'win95-rectangle-outline.txt',
      'win95-rectangle-filled.txt',
      'win95-rectangle-solid.txt',
    ],
  );

  itBehavesLikeAShapeTool(
    () => new RectangleTool(),
    ['######', '#....#', '#....#', '######'],
    ['oooooo', 'oooooo', 'oooooo', 'oooooo'],
  );
});
