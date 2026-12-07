import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
import type { ToolDefinition } from '../models/tool-definition';
import { Picture } from '../testing/picture';
import { PickTool } from './pick';

describe('PickTool', () => {
  const primaryButton = { stroke: { key: 'primary' } } as ToolColor;
  const secondaryButton = { stroke: { key: 'secondary' } } as ToolColor;
  const previousTool = { tooltip: 'Brush' } as ToolDefinition;
  let drawingContext: DrawingContext;
  let tool: PickTool;

  beforeEach(() => {
    // A red and a blue pixel.
    const picture = new Picture(['rb']);
    drawingContext = {
      context: picture,
      colors: { primary: '#000000', secondary: '#ffffff' },
      previewColor: null,
      tool: { tooltip: 'Pick Color' },
      previousEditingTool: previousTool,
    } as unknown as DrawingContext;
    tool = new PickTool();
  });

  // Measured in Windows 95 Paint: the options box shows the color under the
  // pointer while the button is held and follows the pointer.
  test('shows the color under the pointer while the button is held', () => {
    tool.onPointerDown(0, 0, drawingContext);
    expect(drawingContext.previewColor).toBe('rgb(255 0 0)');

    tool.onPointerMove(1, 0, drawingContext);
    expect(drawingContext.previewColor).toBe('rgb(0 0 255)');
  });

  // Measured in Windows 95 Paint: the color where the button is released
  // counts, not the one where it was pressed.
  test.each([
    [
      'primary',
      primaryButton,
      { primary: 'rgb(0 0 255)', secondary: '#ffffff' },
    ],
    [
      'secondary',
      secondaryButton,
      { primary: '#000000', secondary: 'rgb(0 0 255)' },
    ],
  ])(
    'sets the %s color to the one under the pointer at the release',
    (_name, button, colors) => {
      tool.onPointerDown(0, 0, drawingContext);
      tool.onPointerMove(1, 0, drawingContext);
      tool.onPointerUp(1, 0, drawingContext, button);

      expect(drawingContext.colors).toEqual(colors);
      expect(drawingContext.previewColor).toBeNull();
    },
  );

  test('goes back to the tool that was chosen before', () => {
    tool.onPointerDown(0, 0, drawingContext);
    tool.onPointerUp(0, 0, drawingContext, primaryButton);

    expect(drawingContext.tool).toBe(previousTool);
  });

  test('no longer shows a color and sets none when the press is cancelled', () => {
    tool.onPointerDown(0, 0, drawingContext);

    expect(tool.onCancel(drawingContext)).toBe(false);

    expect(drawingContext.previewColor).toBeNull();
    expect(drawingContext.colors).toEqual({
      primary: '#000000',
      secondary: '#ffffff',
    });
    expect(drawingContext.tool.tooltip).toBe('Pick Color');
  });
});
