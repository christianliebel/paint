import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
import { Airbrush, getSprayArea } from './airbrush';

/**
 * Draws the pixels of the area as rows of "#" and ".".
 */
function draw(size: number): string[] {
  const area = getSprayArea(size);
  const reach = Math.max(...area.map(({ x }) => x));
  return Array.from({ length: 2 * reach + 1 }, (_row, y) =>
    Array.from({ length: 2 * reach + 1 }, (_pixel, x) =>
      area.some((point) => point.x === x - reach && point.y === y - reach)
        ? '#'
        : '.',
    ).join(''),
  );
}

describe('getSprayArea', () => {
  // These areas are what the airbrush of Windows 95 Paint fills when it sprays
  // on one spot for some seconds. The tool box offers the sizes 9, 17 and 25;
  // the others are set with the plus and the minus key of the numeric keypad.
  test.each<[number[], string[]]>([
    [
      [2, 3, 4, 5],
      ['..#..', '.###.', '#####', '.###.', '..#..'],
    ],
    [
      [6, 7],
      [
        '...#...',
        '.#####.',
        '.#####.',
        '#######',
        '.#####.',
        '.#####.',
        '...#...',
      ],
    ],
    [
      [8, 9],
      [
        '....#....',
        '..#####..',
        '.#######.',
        '.#######.',
        '#########',
        '.#######.',
        '.#######.',
        '..#####..',
        '....#....',
      ],
    ],
    [
      [10, 11],
      [
        '.....#.....',
        '..#######..',
        '.#########.',
        '.#########.',
        '.#########.',
        '###########',
        '.#########.',
        '.#########.',
        '.#########.',
        '..#######..',
        '.....#.....',
      ],
    ],
    [
      [17],
      [
        '........#........',
        '.....#######.....',
        '...###########...',
        '..#############..',
        '..#############..',
        '.###############.',
        '.###############.',
        '.###############.',
        '#################',
        '.###############.',
        '.###############.',
        '.###############.',
        '..#############..',
        '..#############..',
        '...###########...',
        '.....#######.....',
        '........#........',
      ],
    ],
  ])('sprays the area of Windows 95 for the sizes %j', (sizes, rows) => {
    for (const size of sizes) {
      expect(draw(size)).toEqual(rows);
    }
  });

  test('sprays up to half the size away from the pointer', () => {
    const area = getSprayArea(25);

    expect(Math.min(...area.map(({ x }) => x))).toBe(-12);
    expect(Math.max(...area.map(({ y }) => y))).toBe(12);
  });
});

describe('Airbrush', () => {
  const color = { stroke: { key: 'primary', value: '#000' } } as ToolColor;

  /**
   * Returns an airbrush of the given size, a drawing context for it and the
   * dots it sprays: the pixels it colors, in the order it colors them.
   */
  function createStage(airbrushSize = 9) {
    const dots: [x: number, y: number][] = [];
    const context = {
      fillStyle: '',
      fillRect: (x: number, y: number) => dots.push([x, y]),
    } as unknown as CanvasRenderingContext2D;
    const drawingContext = { airbrushSize, context } as DrawingContext;
    return { tool: new Airbrush(), drawingContext, context, dots };
  }

  /**
   * Returns how far the given dots lie from a position at most, in pixels.
   */
  function getReach(dots: [number, number][], x: number, y: number): number {
    return Math.max(
      ...dots.map(([dotX, dotY]) => Math.hypot(dotX - x, dotY - y)),
    );
  }

  beforeEach(() => {
    jest.useFakeTimers();
    // The furthest pixel of the area is the last one in its middle row or
    // below; picking the last pixel shows how far the airbrush sprays.
    jest.spyOn(Math, 'random').mockReturnValue(0.999);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  // Measured in Windows 95 Paint (four readings, two of them one pixel
  // more).
  test('changes only the pixels of its dots', () => {
    const { tool, drawingContext, dots } = createStage();

    tool.onPointerDown(20, 10, drawingContext, color);
    tool.onPointerMove(40, 30, drawingContext);
    tool.onPointerUp();

    expect(tool.getStepBox()).toEqual(
      dots.map(([x, y]) => ({ x, y, width: 1, height: 1 })),
    );
    expect(tool.getStepBox()).toHaveLength(20);
    tool.onPointerDown(5, 6, drawingContext, color);
    tool.onPointerUp();
    expect(tool.getStepBox()).toHaveLength(10);
  });

  // Measured in Windows 95 Paint: however short the press is, it leaves ten
  // dots.
  test('sprays a burst of ten dots when the button is pressed', () => {
    const { tool, drawingContext, context, dots } = createStage();

    tool.onPointerDown(20, 10, drawingContext, color);
    tool.onPointerUp();

    expect(dots).toHaveLength(10);
    expect(getReach(dots, 20, 10)).toBe(4);
    expect(context.fillStyle).toBe('#000');
  });

  // Measured in Windows 95 Paint: about 18 bursts a second, the pace of its
  // timers.
  test('sprays another burst every 55 milliseconds while the button is held', () => {
    const { tool, drawingContext, dots } = createStage();

    tool.onPointerDown(20, 10, drawingContext, color);
    jest.advanceTimersByTime(54);
    expect(dots).toHaveLength(10);

    jest.advanceTimersByTime(1);
    expect(dots).toHaveLength(20);

    jest.advanceTimersByTime(110);
    expect(dots).toHaveLength(40);
  });

  test('stops spraying when the button is released', () => {
    const { tool, drawingContext, dots } = createStage();

    tool.onPointerDown(20, 10, drawingContext, color);
    tool.onPointerUp();
    jest.advanceTimersByTime(1000);
    tool.onPointerMove(30, 10, drawingContext);

    expect(dots).toHaveLength(10);
  });

  // Measured in Windows 95 Paint: the other mouse button and the Esc key take
  // the stroke back, and nothing is sprayed until the button is released.
  test('stops spraying when the stroke is cancelled', () => {
    const { tool, drawingContext, dots } = createStage();

    tool.onPointerDown(20, 10, drawingContext, color);
    expect(tool.onCancel()).toBe(false);
    jest.advanceTimersByTime(1000);
    tool.onPointerMove(30, 10, drawingContext);

    expect(dots).toHaveLength(10);
  });

  // Measured in Windows 95 Paint: every position a pointer jumps to gets a
  // burst, however quickly it jumps on.
  test('sprays a burst around the new position when the pointer moves', () => {
    const { tool, drawingContext, dots } = createStage();

    tool.onPointerDown(20, 10, drawingContext, color);
    tool.onPointerMove(50, 10, drawingContext);
    tool.onPointerMove(80, 30, drawingContext);

    expect(dots).toHaveLength(30);
    expect(getReach(dots.slice(10, 20), 50, 10)).toBe(4);
    expect(getReach(dots.slice(20), 80, 30)).toBe(4);
  });

  test('goes on spraying where the pointer has moved to', () => {
    const { tool, drawingContext, dots } = createStage();

    tool.onPointerDown(20, 10, drawingContext, color);
    tool.onPointerMove(50, 10, drawingContext);
    jest.advanceTimersByTime(55);

    expect(dots).toHaveLength(30);
    expect(getReach(dots.slice(20), 50, 10)).toBe(4);
  });

  test('sprays nothing when the pointer moves without a pressed button', () => {
    const { tool, drawingContext, dots } = createStage();

    tool.onPointerMove(50, 10, drawingContext);

    expect(dots).toHaveLength(0);
  });

  // Measured in Windows 95 Paint: 27 000 sprayed pixels were spread evenly
  // over the area, from its center to its edge.
  test('sprays every pixel of its area equally often', () => {
    const { tool, drawingContext, dots } = createStage();
    const area = getSprayArea(9);
    // As many random numbers as there are dots, spread evenly from 0 to 1.
    const numbers = 10 * area.length;
    let count = 0;
    jest
      .spyOn(Math, 'random')
      .mockImplementation(() => ((count++ % numbers) + 0.5) / numbers);

    // 49 bursts of ten dots for the 49 pixels of the area.
    tool.onPointerDown(20, 10, drawingContext, color);
    jest.advanceTimersByTime(48 * 55);
    tool.onPointerUp();

    const hits = new Map<string, number>();
    for (const dot of dots) {
      hits.set(dot.join(), (hits.get(dot.join()) ?? 0) + 1);
    }
    expect(hits.size).toBe(area.length);
    expect(new Set(hits.values())).toEqual(new Set([10]));
  });

  // Measured in Windows 95 Paint: the plus key makes the airbrush spray a
  // larger area while the mouse button is still held.
  test('sprays with the size that is selected now, not the one from the press', () => {
    const { tool, drawingContext: current, dots } = createStage();
    const pressed = {
      ...current,
      element: { drawingContext: current },
    } as unknown as DrawingContext;

    tool.onPointerDown(0, 0, pressed, color);
    jest.advanceTimersByTime(55);
    const before = getReach(dots, 0, 0);
    // The size changes: the canvas now works with a copy of the context.
    (
      pressed.element as unknown as { drawingContext: DrawingContext }
    ).drawingContext = { ...current, airbrushSize: 17 };
    dots.length = 0;
    jest.advanceTimersByTime(55);
    tool.onPointerUp();

    expect(before).toBe(4);
    expect(getReach(dots, 0, 0)).toBe(8);
  });
});
