import { join } from 'node:path';
import {
  expectToDragLikeWindows95WithShift,
  expectToDrawLikeWindows95,
  readShapes,
  readShiftDrags,
  shapeToolBehaviors,
  ToolStage,
} from '../testing/win95-shapes';
import {
  createSidesHistory,
  type SidesHistory,
} from '../testing/sides-history';
import { EllipseTool } from './ellipse';

const shapes = readShapes(join(__dirname, '__fixtures__'), [
  'win95-ellipse-outline.txt',
  'win95-ellipse-wide-outline.txt',
  'win95-ellipse-filled.txt',
  'win95-ellipse-solid.txt',
  'win95-ellipse-directions.txt',
]);

const shiftDrags = readShiftDrags(join(__dirname, '__fixtures__'), 'ellipse');

describe('EllipseTool', () => {
  test.each(shapes)(
    'draws like Windows 95: %s, line width %i, %s',
    (...shape) => {
      expectToDrawLikeWindows95(new EllipseTool(), shape);
    },
  );

  test.each(shiftDrags)(
    'draws a %s dragged by %s with the Shift key like Windows 95: as if it ended at %s',
    (...drag) => {
      expectToDragLikeWindows95WithShift(new EllipseTool(), drag);
    },
  );

  test.each(shapeToolBehaviors)('%s', (_behavior, check) => {
    check(
      new EllipseTool(),
      ['.####.', '#....#', '#....#', '.####.'],
      ['.oooo.', 'oooooo', 'oooooo', '.oooo.'],
    );
  });

  describe('over sides that Undo left on the screen', () => {
    function createSidesStage(hasSides = true): SidesHistory & {
      stage: ToolStage;
    } {
      const stage = new ToolStage(new EllipseTool());
      const sides = createSidesHistory(hasSides);
      stage.drawingContext.history = sides.history;
      return { ...sides, stage };
    }

    test('wipes them at the release with the box between the corners of the drag', () => {
      const { stage, wipeLeftPixels } = createSidesStage();

      stage.drag([2, 3], [6, 8]);

      expect(wipeLeftPixels).toHaveBeenCalledTimes(1);
      expect(wipeLeftPixels).toHaveBeenCalledWith({
        x: 2,
        y: 3,
        width: 4,
        height: 5,
      });
    });

    // Measured in Windows 95 Paint with the Rectangle.
    test('makes them part of the picture when the drag is cancelled', () => {
      const { stage, wipeLeftPixels, keepLeftPixels } = createSidesStage();

      stage.press([2, 3]);
      stage.moveTo([6, 8]);
      stage.tool.onCancel?.(stage.drawingContext);
      stage.tool.onCancel?.(stage.drawingContext);

      expect(keepLeftPixels).toHaveBeenCalledTimes(1);
      expect(wipeLeftPixels).not.toHaveBeenCalled();
    });

    test('keeps nothing once the drag has ended', () => {
      const { stage, wipeLeftPixels, keepLeftPixels } = createSidesStage();

      stage.drag([2, 3], [6, 8]);
      stage.tool.onCancel?.(stage.drawingContext);

      expect(wipeLeftPixels).toHaveBeenCalledTimes(1);
      expect(keepLeftPixels).not.toHaveBeenCalled();
    });

    test('wipes nothing for a press that took none off the screen', () => {
      const { stage, wipeLeftPixels } = createSidesStage(false);

      stage.drag([2, 3], [6, 8]);

      expect(wipeLeftPixels).not.toHaveBeenCalled();
    });
  });
});
