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
  beforeEach(() => {
    jest.useFakeTimers();
    // The furthest pixel of the area is the last one in its middle row or
    // below; picking the last pixel shows how far the airbrush sprays.
    jest.spyOn(Math, 'random').mockReturnValue(1);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  // Measured in Windows 95 Paint: the plus key makes the airbrush spray a
  // larger area while the mouse button is still held.
  test('sprays with the size that is selected now, not the one from the press', () => {
    const rows: number[] = [];
    const context = {
      fillRect: (_x: number, y: number) => rows.push(y),
    } as unknown as CanvasRenderingContext2D;
    const current = { airbrushSize: 9, context } as DrawingContext;
    const pressed = {
      airbrushSize: 9,
      context,
      element: { drawingContext: current },
    } as unknown as DrawingContext;
    const color = { stroke: { key: 'primary', value: '#000' } } as ToolColor;
    const tool = new Airbrush();

    tool.onPointerDown(0, 0, pressed, color);
    jest.advanceTimersByTime(30);
    const before = Math.max(...rows);
    // The size changes: the canvas now works with a copy of the context.
    (
      pressed.element as unknown as { drawingContext: DrawingContext }
    ).drawingContext = { ...current, airbrushSize: 17 };
    rows.length = 0;
    jest.advanceTimersByTime(30);
    tool.onPointerUp();

    expect(before).toBe(4);
    expect(Math.max(...rows)).toBe(8);
  });
});
