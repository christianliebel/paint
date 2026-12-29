import type { History } from '../helpers/history';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
import type { ToolDefinition } from '../models/tool-definition';
import { Picture } from '../testing/picture';
import { PickTool } from './pick';

const WHITE = 'rgb(255 255 255)';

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

  // Measured in Windows 95 Paint: released outside the part of the picture
  // that shows, also over a hidden part of a larger picture behind a scroll
  // bar, Pick Color picks white, whatever the secondary colour is; the
  // options box shows white while the pointer is outside, and the colour
  // under it again once it is back over the picture.
  test('picks white where the pointer is not over the picture that shows', () => {
    drawingContext.element = {
      viewSize: { width: 10, height: 10 },
      scrollOffset: { x: 0, y: 0 },
      dispatchEvent: () => true,
    } as unknown as DrawingContext['element'];
    drawingContext.canvas = { width: 2, height: 1 } as HTMLCanvasElement;
    drawingContext.magnifierSize = 1;
    drawingContext.colors.secondary = 'rgb(255 0 0)';
    tool.onPointerDown(1, 0, drawingContext);
    // Left of the picture, over the tool box.
    tool.onPointerMove(-5, 0, drawingContext);

    expect(drawingContext.previewColor).toBe('rgb(255 255 255)');

    tool.onPointerMove(1, 0, drawingContext);

    expect(drawingContext.previewColor).toBe('rgb(0 0 255)');

    tool.onPointerUp(1, 3, drawingContext, primaryButton);

    expect(drawingContext.colors).toEqual({
      primary: 'rgb(255 255 255)',
      secondary: 'rgb(255 0 0)',
    });
  });

  // Measured in Windows 95 Paint: beside a small picture, above it over the
  // menu bar, and with the right button for the secondary colour.
  test.each([
    ['beside the picture', 5, 0, 'primary'],
    ['above the picture', 0, -4, 'primary'],
    ['beside the picture with the right button', 5, 0, 'secondary'],
  ] as const)('picks white %s', (_, x, y, key) => {
    drawingContext.element = {
      viewSize: { width: 40, height: 40 },
      scrollOffset: { x: 0, y: 0 },
      dispatchEvent: () => true,
    } as unknown as DrawingContext['element'];
    drawingContext.canvas = { width: 2, height: 1 } as HTMLCanvasElement;
    drawingContext.magnifierSize = 1;
    drawingContext.colors = {
      primary: 'rgb(255 0 0)',
      secondary: 'rgb(255 255 0)',
    };
    const button = key === 'primary' ? primaryButton : secondaryButton;
    tool.onPointerDown(1, 0, drawingContext);
    tool.onPointerUp(x, y, drawingContext, button);

    expect(drawingContext.colors).toEqual({
      primary: key === 'primary' ? 'rgb(255 255 255)' : 'rgb(255 0 0)',
      secondary: key === 'primary' ? 'rgb(255 255 0)' : 'rgb(255 255 255)',
    });
  });

  /**
   * Shows a picture of four pixels, red and blue over green and yellow, in
   * a view of the given size, enlarged and scrolled as given.
   */
  function showFourPixels(
    view: { width: number; height: number },
    scrollOffset: { x: number; y: number },
    zoom: number,
  ): void {
    drawingContext.context = new Picture(['rb', 'gy']) as never;
    drawingContext.element = {
      viewSize: view,
      scrollOffset,
      dispatchEvent: () => true,
    } as unknown as DrawingContext['element'];
    drawingContext.canvas = { width: 2, height: 2 } as HTMLCanvasElement;
    drawingContext.magnifierSize = zoom;
  }

  // The edges of the picture and of the view: the view begins with the
  // strip of three pixels around the picture, scrolled by the offset.
  test.each([
    ['left of the picture', -1, 0, 0, 0, 10, WHITE],
    ['right of the picture', 2, 0, 0, 0, 10, WHITE],
    ['above the picture', 0, -1, 0, 0, 10, WHITE],
    ['below the picture', 0, 2, 0, 0, 10, WHITE],
    ['in its last column and row', 1, 1, 0, 0, 10, 'rgb(255 255 0)'],
    ['scrolled off to the left', 0, 0, 4, 0, 10, WHITE],
    ['at the left edge of the view', 1, 0, 4, 0, 10, 'rgb(0 0 255)'],
    ['scrolled off to the top', 0, 0, 0, 4, 10, WHITE],
    ['at the top edge of the view', 0, 1, 0, 4, 10, 'rgb(0 255 0)'],
    ['below the bottom edge of the view', 0, 1, 0, 0, 4, WHITE],
    ['at the bottom edge of the view', 0, 0, 0, 0, 4, 'rgb(255 0 0)'],
  ])('picks %s', (_, x, y, scrollX, scrollY, viewHeight, picked) => {
    showFourPixels(
      { width: 10, height: viewHeight },
      { x: scrollX, y: scrollY },
      1,
    );
    tool.onPointerDown(0, 0, drawingContext);
    tool.onPointerUp(x, y, drawingContext, primaryButton);

    expect(drawingContext.colors.primary).toBe(picked);
  });

  interface EdgeCase {
    zoom: number;
    scroll: { x: number; y: number };
    view: { width: number; height: number };
    pointer: { x: number; y: number };
    picked: string;
  }

  /**
   * The cases at the four edges of the view and beside the picture for a
   * zoom: scrolled so that the second row or column begins above or left of
   * the view, or in a view that ends inside the first one.
   */
  function edgeCases(zoom: number): EdgeCase[] {
    const scroll = zoom + 5;
    const inside = zoom + 2.5;
    const short = zoom + 2;
    const at = (
      scrollX: number,
      scrollY: number,
      width: number,
      height: number,
      x: number,
      y: number,
      picked: string,
    ): EdgeCase => ({
      zoom,
      scroll: { x: scrollX, y: scrollY },
      view: { width, height },
      pointer: { x, y },
      picked,
    });
    return [
      at(0, scroll, 40, 40, 1.5, inside, 'rgb(0 255 0)'),
      at(0, scroll, 40, 40, 1.5, inside - 1, WHITE),
      at(scroll, 0, 40, 40, inside, 1.5, 'rgb(0 0 255)'),
      at(scroll, 0, 40, 40, inside - 1, 1.5, WHITE),
      at(0, 0, 40, short, 1.5, zoom - 1.5, 'rgb(255 0 0)'),
      at(0, 0, 40, short, 1.5, zoom - 0.5, WHITE),
      at(0, 0, short, 40, zoom - 1.5, 1.5, 'rgb(255 0 0)'),
      at(0, 0, short, 40, zoom - 0.5, 1.5, WHITE),
      at(0, 0, 40, 40, 2 * zoom + 0.5, 1.5, WHITE),
    ];
  }

  // Enlarged and scrolled by a part of a pixel: where the pointer is in the
  // view counts, not where the pixel under it begins.
  test.each([...edgeCases(4), ...edgeCases(8)])(
    'at $zoom times, scrolled by $scroll, in a view of $view, picks at $pointer $picked',
    ({ zoom, scroll, view, pointer, picked }) => {
      showFourPixels(view, scroll, zoom);
      const x = Math.floor(pointer.x / zoom);
      const y = Math.floor(pointer.y / zoom);
      tool.onPointerDown(0, 0, drawingContext);
      tool.onPointerUp(x, y, drawingContext, primaryButton, pointer);

      expect(drawingContext.colors.primary).toBe(picked);
    },
  );

  test('shows the colour under the pointer itself while the button is held', () => {
    showFourPixels({ width: 40, height: 40 }, { x: 0, y: 9 }, 4);
    tool.onPointerDown(0, 1, drawingContext, primaryButton, { x: 1.5, y: 6.5 });

    expect(drawingContext.previewColor).toBe('rgb(0 255 0)');

    tool.onPointerMove(0, 1, drawingContext, primaryButton, { x: 1.5, y: 5.5 });

    expect(drawingContext.previewColor).toBe(WHITE);

    tool.onPointerMove(0, 1, drawingContext, primaryButton, { x: 1.5, y: 7.5 });

    expect(drawingContext.previewColor).toBe('rgb(0 255 0)');
  });

  // Without the pointer's place, the upper left corner of the pixel counts,
  // in pixels of the screen: scrolled by 9 at 400 %, the corner of the
  // second row or column lies outside the view, though most of it shows.
  test.each([
    [0, 9, 0, 1, WHITE],
    [0, 5, 0, 1, 'rgb(0 255 0)'],
    [9, 0, 1, 0, WHITE],
    [5, 0, 1, 0, 'rgb(0 0 255)'],
  ])(
    'picks by the corner of the pixel at 400 %%, scrolled by %i and %i',
    (scrollX, scrollY, x, y, picked) => {
      showFourPixels({ width: 40, height: 40 }, { x: scrollX, y: scrollY }, 4);
      tool.onPointerDown(0, 0, drawingContext);
      tool.onPointerUp(x, y, drawingContext, primaryButton);

      expect(drawingContext.colors.primary).toBe(picked);
    },
  );

  // A pixel of the picture that lies behind a scroll bar, outside the area
  // of the view: the view begins with the strip of three pixels around the
  // picture.
  test.each([
    [4, 'rgb(0 0 255)'],
    [3, 'rgb(255 255 255)'],
  ])(
    'picks white behind a scroll bar, in a view %i pixels wide',
    (width, picked) => {
      drawingContext.element = {
        viewSize: { width, height: 10 },
        scrollOffset: { x: 1, y: 0 },
        dispatchEvent: () => true,
      } as unknown as DrawingContext['element'];
      drawingContext.canvas = { width: 2, height: 1 } as HTMLCanvasElement;
      drawingContext.magnifierSize = 1;
      tool.onPointerDown(1, 0, drawingContext);
      tool.onPointerUp(1, 0, drawingContext, primaryButton);

      expect(drawingContext.colors.primary).toBe(picked);
    },
  );

  test('goes back to the tool that was chosen before', () => {
    tool.onPointerDown(0, 0, drawingContext);
    tool.onPointerUp(0, 0, drawingContext, primaryButton);

    expect(drawingContext.tool).toBe(previousTool);
  });

  // Measured in Windows 95 Paint: Esc or the other button while the button
  // is held chooses the tool before at once, the release picks nothing, and
  // the last step is lost.
  test('chooses the tool before and loses the last step when the press is cancelled', () => {
    const loseLastStep = jest.fn();
    drawingContext.history = { loseLastStep } as unknown as History;
    drawingContext.tool.instance = tool;
    tool.onPointerDown(0, 0, drawingContext);

    expect(tool.onDragCancel(drawingContext)).toBe(true);

    expect(drawingContext.previewColor).toBeNull();
    expect(drawingContext.tool).toBe(previousTool);
    expect(loseLastStep).toHaveBeenCalledTimes(1);
    expect(drawingContext.colors.primary).toBe('#000000');
  });

  // The application's own rule: a second finger only ends the press.
  test('stays chosen and keeps the steps when the press is taken away', () => {
    const loseLastStep = jest.fn();
    drawingContext.history = { loseLastStep } as unknown as History;
    drawingContext.tool.instance = tool;
    tool.onPointerDown(0, 0, drawingContext);

    expect(tool.onDragCancel(drawingContext, 'other-button', true)).toBe(false);

    expect(drawingContext.previewColor).toBeNull();
    expect(drawingContext.tool.tooltip).toBe('Pick Color');
    expect(loseLastStep).not.toHaveBeenCalled();
  });

  // Another tool that is chosen while the button is held cancels the press.
  test('keeps a tool that was chosen while the button is held, and the steps', () => {
    const loseLastStep = jest.fn();
    drawingContext.history = { loseLastStep } as unknown as History;
    tool.onPointerDown(0, 0, drawingContext);
    const brush = { tooltip: 'Brush' } as ToolDefinition;
    drawingContext.tool = brush;

    expect(tool.onDragCancel(drawingContext)).toBe(true);

    expect(drawingContext.tool).toBe(brush);
    expect(drawingContext.previewColor).toBeNull();
    expect(loseLastStep).not.toHaveBeenCalled();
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
