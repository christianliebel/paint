import type { DrawingContext } from '../models/drawing-context';
import type { ToolDefinition } from '../models/tool-definition';
import { MagnifierTool } from './magnifier';

describe('MagnifierTool', () => {
  const pencil = { tooltip: 'Pencil' } as ToolDefinition;
  const magnifier = { tooltip: 'Magnifier' } as ToolDefinition;
  let events: { type: string; detail: unknown }[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    events = [];
    const element = {
      viewSize: { width: 715, height: 434 },
      dispatchEvent: (event: CustomEvent) => {
        events.push({ type: event.type, detail: event.detail });
        return true;
      },
    };
    drawingContext = {
      canvas: { width: 1024, height: 768 },
      element,
      magnifierSize: 1,
      previousMagnifierSize: 4,
      tool: magnifier,
      previousEditingTool: pencil,
    } as unknown as DrawingContext;
    (element as unknown as { drawingContext: DrawingContext }).drawingContext =
      drawingContext;
  });

  function eventsOfType(type: string): unknown[] {
    return events
      .filter((event) => event.type === type)
      .map((event) => event.detail);
  }

  test('shows the frame of the last zoom factor around the pointer', () => {
    new MagnifierTool().onPointerHover(334, 203, drawingContext);
    expect(eventsOfType('magnifier-frame')).toEqual([
      { x: 245, y: 149, width: 178, height: 108 },
    ]);
  });

  // Measured in Windows 95 Paint: over the strip around the picture and while
  // the picture is enlarged, no frame shows.
  test.each<[string, number, number, number]>([
    ['left of the picture', -2, 100, 1],
    ['below the picture', 100, 768, 1],
    ['while the picture is enlarged', 100, 100, 4],
  ])('shows no frame %s', (_case, x, y, magnifierSize) => {
    drawingContext.magnifierSize = magnifierSize;
    new MagnifierTool().onPointerHover(x, y, drawingContext);
    expect(eventsOfType('magnifier-frame')).toEqual([null]);
  });

  test('enlarges the picture with the press and scrolls it to the frame', () => {
    new MagnifierTool().onPointerDown(334, 203, drawingContext);
    expect(drawingContext.magnifierSize).toBe(4);
    expect(eventsOfType('scroll-picture')).toEqual([{ x: 246, y: 150 }]);
    // The frame goes with the press.
    expect(eventsOfType('magnifier-frame')).toEqual([null]);
    expect(eventsOfType('drawing-context-changed')).toHaveLength(1);
    expect(drawingContext.tool).toBe(magnifier);
  });

  test('brings an enlarged picture back to its normal size', () => {
    drawingContext.magnifierSize = 6;
    drawingContext.previousMagnifierSize = 6;
    new MagnifierTool().onPointerDown(10, 10, drawingContext);
    expect(drawingContext.magnifierSize).toBe(1);
    expect(drawingContext.previousMagnifierSize).toBe(6);
    // The canvas keeps the pixel in the upper left corner.
    expect(eventsOfType('scroll-picture')).toEqual([]);
  });

  // Measured in Windows 95 Paint: a press on the enlarged picture brings it
  // back to its normal size, and no frame shows while the button is held,
  // wherever the pointer moves.
  test('shows no frame while the button is held', () => {
    const tool = new MagnifierTool();
    drawingContext.magnifierSize = 4;
    tool.onPointerDown(10, 10, drawingContext);
    expect(drawingContext.magnifierSize).toBe(1);

    tool.onPointerHover(334, 203, drawingContext);

    expect(eventsOfType('magnifier-frame')).toEqual([null, null]);

    // The frame is back once the button is released.
    tool.onPointerUp(334, 203, drawingContext);
    tool.onPointerHover(334, 203, drawingContext);
    expect(eventsOfType('magnifier-frame')).toEqual([
      null,
      null,
      { x: 245, y: 149, width: 178, height: 108 },
    ]);
  });

  test('chooses the tool before it with the release', () => {
    new MagnifierTool().onPointerUp(334, 203, drawingContext);
    expect(drawingContext.tool).toBe(pencil);
  });

  test('chooses the tool before it when the press is cancelled', () => {
    const tool = new MagnifierTool();
    tool.onPointerDown(334, 203, drawingContext);
    expect(tool.onDragCancel(drawingContext)).toBe(true);
    expect(drawingContext.tool).toBe(pencil);
    expect(drawingContext.magnifierSize).toBe(4);
  });
});
