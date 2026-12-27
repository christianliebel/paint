import type { ToolStage } from './win95-shapes';

/**
 * Expects the step of a stroke from (250, 90) down to (250, 110) and back
 * to (248, 100), and then of a click at (220, 101), to change the boxes
 * around their points, wider by the given margin on every side.
 */
export function expectStepBoxes(stage: ToolStage, margin: number): void {
  stage.press([250, 90]);
  stage.moveTo([250, 110]);
  stage.moveTo([248, 100]);

  expect(stage.tool.getStepBox?.()).toEqual({
    x: 248 - margin,
    y: 90 - margin,
    width: 3 + 2 * margin,
    height: 21 + 2 * margin,
  });
  stage.press([220, 101]);
  expect(stage.tool.getStepBox?.()).toEqual({
    x: 220 - margin,
    y: 101 - margin,
    width: 1 + 2 * margin,
    height: 1 + 2 * margin,
  });
}
