import { getLine } from './fill-line';
import type { PixelBlock } from './wide-line';
import { StrokeMask } from './stroke-mask';

/**
 * Returns a block of the given place and size.
 */
function box(x: number, y: number, width: number, height = 1): PixelBlock {
  return { x, y, width, height };
}

describe('StrokeMask', () => {
  test.each<{
    name: string;
    picture: [number, number];
    marks: [PixelBlock, number][];
    ones: PixelBlock[];
    twos: PixelBlock[];
    size: number;
  }>([
    {
      name: 'keeps the higher mark of a pixel, whatever the order',
      picture: [10, 10],
      marks: [
        [box(0, 0, 3), 1],
        [box(1, 0, 1), 2],
        [box(0, 0, 3), 1],
      ],
      ones: [box(0, 0, 1), box(2, 0, 1)],
      twos: [box(1, 0, 1)],
      size: 3,
    },
    {
      name: 'returns runs that reach the end of their rows',
      picture: [10, 10],
      marks: [[box(4, 2, 3, 2), 1]],
      ones: [box(4, 2, 3), box(4, 3, 3)],
      twos: [],
      size: 6,
    },
    {
      name: 'marks only the pixels inside the picture',
      picture: [4, 2],
      marks: [
        [box(-2, -1, 8, 5), 1],
        [box(4, 0, 2, 2), 2],
      ],
      ones: [box(0, 0, 4), box(0, 1, 4)],
      twos: [],
      size: 8,
    },
    {
      name: 'grows as far as a picture reaches that is taller than wide',
      picture: [4, 20],
      marks: [
        [box(1, 1, 1), 1],
        [box(1, 15, 1), 1],
      ],
      ones: [box(1, 1, 1), box(1, 15, 1)],
      twos: [],
      size: 15,
    },
    {
      name: 'keeps its marks when it grows in every direction',
      picture: [20, 20],
      marks: [
        [box(5, 5, 1), 1],
        [box(0, 0, 1), 2],
        [box(19, 19, 1), 1],
        [box(6, 5, 1), 1],
      ],
      ones: [box(5, 5, 2), box(19, 19, 1)],
      twos: [box(0, 0, 1)],
      size: 400,
    },
    {
      name: 'starts with a box around the first block',
      picture: [100, 100],
      marks: [[box(50, 50, 2, 2), 1]],
      ones: [box(50, 50, 2), box(50, 51, 2)],
      twos: [],
      size: 4,
    },
    {
      name: 'grows only to the right, by half of its width',
      picture: [100, 10],
      marks: [
        [box(40, 5, 20), 1],
        [box(61, 5, 1), 1],
      ],
      ones: [box(40, 5, 20), box(61, 5, 1)],
      twos: [],
      size: 30,
    },
    {
      name: 'grows only to the left, by half of its width',
      picture: [100, 10],
      marks: [
        [box(40, 5, 20), 1],
        [box(38, 5, 1), 1],
      ],
      ones: [box(38, 5, 1), box(40, 5, 20)],
      twos: [],
      size: 30,
    },
    {
      name: 'grows as far as a block needs where that is more than half',
      picture: [100, 10],
      marks: [
        [box(40, 5, 2), 1],
        [box(50, 5, 1), 1],
      ],
      ones: [box(40, 5, 2), box(50, 5, 1)],
      twos: [],
      size: 11,
    },
    {
      name: 'grows only downwards for a block that ends where the box does',
      picture: [100, 100],
      marks: [
        [box(40, 40, 20, 2), 1],
        [box(40, 42, 20), 1],
      ],
      ones: [box(40, 40, 20), box(40, 41, 20), box(40, 42, 20)],
      twos: [],
      size: 60,
    },
    {
      name: 'grows no further than the edges of the picture',
      picture: [25, 10],
      marks: [
        [box(2, 5, 20), 1],
        [box(1, 5, 1), 1],
        [box(23, 5, 1), 1],
      ],
      ones: [box(1, 5, 21), box(23, 5, 1)],
      twos: [],
      size: 25,
    },
    {
      name: 'ignores a block that is outside the picture in one direction',
      picture: [10, 10],
      marks: [
        [box(3, 3, 1), 1],
        [box(3, 20, 1), 1],
      ],
      ones: [box(3, 3, 1)],
      twos: [],
      size: 1,
    },
  ])('$name', ({ picture: [width, height], marks, ones, twos, size }) => {
    const mask = new StrokeMask({ width, height });

    for (const [block, mark] of marks) {
      mask.mark([block], mark);
    }

    expect(mask.getRuns(1)).toEqual(ones);
    expect(mask.getRuns(2)).toEqual(twos);
    expect(mask.size).toBe(size);
  });

  test('takes in one call only the parts of the blocks inside the picture', () => {
    const mask = new StrokeMask({ width: 10, height: 10 });

    mask.mark(
      [box(3, 3, 1), box(10, 3, 2), box(3, 10, 1, 2), box(3, 20, 1)],
      1,
    );

    expect(mask.getRuns(1)).toEqual([box(3, 3, 1)]);
    expect(mask.size).toBe(1);
  });

  test('marks the same pixels as a mask of the whole picture', () => {
    // A fixed sequence of numbers that looks random.
    let seed = 1;
    const next = (from: number, to: number): number => {
      seed = (seed * 16807) % 2147483647;
      return from + (seed % (to - from + 1));
    };
    for (let stroke = 0; stroke < 300; stroke++) {
      const width = next(1, 120);
      const height = next(1, 120);
      const size = next(2, 9);
      const mask = new StrokeMask({ width, height });
      const whole = new Uint8Array(width * height);
      const mark = (blocks: PixelBlock[], value: number): void => {
        mask.mark(blocks, value);
        for (const block of blocks) {
          for (
            let y = Math.max(0, block.y);
            y < Math.min(height, block.y + block.height);
            y++
          ) {
            for (
              let x = Math.max(0, block.x);
              x < Math.min(width, block.x + block.width);
              x++
            ) {
              whole[y * width + x] = Math.max(whole[y * width + x], value);
            }
          }
        }
      };
      let from = { x: next(-10, width + 10), y: next(-10, height + 10) };
      for (let move = next(1, 60); move > 0; move--) {
        const to = { x: from.x + next(-15, 15), y: from.y + next(-15, 15) };
        mark(getLine(from, to, size), 1);
        mark(getLine(from, to, 1), 2);
        from = to;
      }

      const expected = [1, 2].map((value) => {
        const runs: PixelBlock[] = [];
        for (let y = 0; y < height; y++) {
          let start = -1;
          for (let x = 0; x <= width; x++) {
            const isMarked = x < width && whole[y * width + x] === value;
            if (isMarked && start < 0) {
              start = x;
            } else if (!isMarked && start >= 0) {
              runs.push(box(start, y, x - start));
              start = -1;
            }
          }
        }
        return runs;
      });
      expect([mask.getRuns(1), mask.getRuns(2)]).toEqual(expected);
      expect(mask.size).toBeLessThanOrEqual(width * height);
    }
  });
});
