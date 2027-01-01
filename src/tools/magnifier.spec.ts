import type { History } from '../helpers/history';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolDefinition } from '../models/tool-definition';
import { MagnifierTool } from './magnifier';

describe('MagnifierTool', () => {
  const pencil = { tooltip: 'Pencil' } as ToolDefinition;
  const brush = { tooltip: 'Brush' } as ToolDefinition;
  let magnifier: ToolDefinition;
  let events: { type: string; detail: unknown }[];
  let element: {
    viewSize: { width: number; height: number };
    isPointerHeld: boolean;
    dispatchEvent: (event: CustomEvent) => boolean;
  };
  let drawingContext: DrawingContext;

  beforeEach(() => {
    events = [];
    magnifier = { tooltip: 'Magnifier' } as ToolDefinition;
    element = {
      viewSize: { width: 715, height: 434 },
      isPointerHeld: false,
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
      view: { thumbnail: false },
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

    element.isPointerHeld = true;
    tool.onPointerHover(334, 203, drawingContext);

    expect(eventsOfType('magnifier-frame')).toEqual([null, null]);

    // The frame is back once the button is released.
    element.isPointerHeld = false;
    tool.onPointerHover(334, 203, drawingContext);
    expect(eventsOfType('magnifier-frame')).toEqual([
      null,
      null,
      { x: 245, y: 149, width: 178, height: 108 },
    ]);
  });

  // Measured in Windows 95 Paint (3 of 3): the position field keeps the
  // pixel of the press while a button is held, wherever the pointer goes.
  test('keeps the position of the press in the status bar while held', () => {
    expect(new MagnifierTool().keepsPressPosition()).toBe(true);
  });

  test('chooses the tool before it with the release', () => {
    new MagnifierTool().onPointerUp(334, 203, drawingContext);
    expect(drawingContext.tool).toBe(pencil);
  });

  // Measured in Windows 95 Paint: Esc with the frame showing and no button
  // held chooses the tool before, and the picture keeps its size.
  test('chooses the tool before it with Esc while its frame shows', () => {
    new MagnifierTool().onEscape(drawingContext, true);
    expect(drawingContext.tool).toBe(pencil);
    expect(drawingContext.magnifierSize).toBe(1);
    expect(eventsOfType('scroll-picture')).toEqual([]);
  });

  // Not measured: Esc while no frame shows keeps the Magnifier chosen.
  test('stays chosen with Esc while no frame shows', () => {
    drawingContext.magnifierSize = 4;
    new MagnifierTool().onEscape(drawingContext, false);
    expect(drawingContext.tool).toBe(magnifier);
    expect(drawingContext.magnifierSize).toBe(4);
  });

  // Measured in Windows 95 Paint: the cancel loses the last step as well.
  test('chooses the tool before it and loses the last step when the press is cancelled', () => {
    const loseLastStep = jest.fn();
    drawingContext.history = { loseLastStep } as unknown as History;
    const tool = new MagnifierTool();
    magnifier.instance = tool;
    tool.onPointerDown(334, 203, drawingContext);
    expect(tool.onDragCancel(drawingContext)).toBe(true);
    expect(drawingContext.tool).toBe(pencil);
    expect(drawingContext.magnifierSize).toBe(4);
    expect(loseLastStep).toHaveBeenCalledTimes(1);
  });

  // The application's own rule: a second finger only ends the press.
  test('keeps the steps when the press is taken away', () => {
    const loseLastStep = jest.fn();
    drawingContext.history = { loseLastStep } as unknown as History;
    const tool = new MagnifierTool();
    magnifier.instance = tool;
    tool.onPointerDown(334, 203, drawingContext);

    expect(tool.onDragCancel(drawingContext, 'other-button', true)).toBe(true);

    expect(drawingContext.tool).toBe(pencil);
    expect(loseLastStep).not.toHaveBeenCalled();
  });

  // Another tool that is chosen while the button is held cancels the press.
  test('keeps a tool that was chosen while the button is held, and the steps', () => {
    const loseLastStep = jest.fn();
    drawingContext.history = { loseLastStep } as unknown as History;
    const tool = new MagnifierTool();
    magnifier.instance = tool;
    tool.onPointerDown(334, 203, drawingContext);
    drawingContext.tool = brush;

    expect(tool.onDragCancel(drawingContext)).toBe(true);

    expect(drawingContext.tool).toBe(brush);
    expect(drawingContext.magnifierSize).toBe(4);
    expect(loseLastStep).not.toHaveBeenCalled();
  });
});
