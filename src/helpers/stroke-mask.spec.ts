import { getLine } from './fill-line';
import type { PixelBlock } from './wide-line';
import { StrokeMask } from './stroke-mask';

/**
 * Returns a block of the given place and size.
 */
function box(x: number, y: number, width: number, height = 1): PixelBlock {
  return { x, y, width, height };
}

/**
 * Returns the blocks of the given text, see the table below.
 */
function parseBlocks(text: string): PixelBlock[] {
  return text
    .split(' ')
    .filter(Boolean)
    .map((item) => {
      const [x, y, width, height] = item.split(',').map(Number);
      return box(x, y, width, height);
    });
}

describe('StrokeMask', () => {
  // Each row: its name, the size of the picture, the blocks marked one
  // after the other with their marks, the runs of mark 1 and of mark 2, and
  // the number of pixels that the box holds at the end. A block is
  // x,y,width[,height].
  test.each(
    [
      'keeps the higher mark of a pixel, whatever the order | 10x10 | 0,0,3:1 1,0,1:2 0,0,3:1 | 0,0,1 2,0,1 | 1,0,1 | 3',
      'returns runs that reach the end of their rows | 10x10 | 4,2,3,2:1 | 4,2,3 4,3,3 |  | 6',
      'marks only the pixels inside the picture | 4x2 | -2,-1,8,5:1 4,0,2,2:2 | 0,0,4 0,1,4 |  | 8',
      'grows as far as a picture reaches that is taller than wide | 4x20 | 1,1,1:1 1,15,1:1 | 1,1,1 1,15,1 |  | 15',
      'keeps its marks when it grows in every direction | 20x20 | 5,5,1:1 0,0,1:2 19,19,1:1 6,5,1:1 | 5,5,2 19,19,1 | 0,0,1 | 400',
      'starts with a box around the first block | 100x100 | 50,50,2,2:1 | 50,50,2 50,51,2 |  | 4',
      'grows only to the right, by half of its width | 100x10 | 40,5,20:1 61,5,1:1 | 40,5,20 61,5,1 |  | 30',
      'grows only to the left, by half of its width | 100x10 | 40,5,20:1 38,5,1:1 | 38,5,1 40,5,20 |  | 30',
      'grows as far as a block needs where that is more than half | 100x10 | 40,5,2:1 50,5,1:1 | 40,5,2 50,5,1 |  | 11',
      'grows only downwards for a block that ends where the box does | 100x100 | 40,40,20,2:1 40,42,20:1 | 40,40,20 40,41,20 40,42,20 |  | 60',
      'grows no further than the edges of the picture | 25x10 | 2,5,20:1 1,5,1:1 23,5,1:1 | 1,5,21 23,5,1 |  | 25',
      'ignores a block that is outside the picture in one direction | 10x10 | 3,3,1:1 3,20,1:1 | 3,3,1 |  | 1',
      'marks only the rows of a block inside the picture where it reaches above it | 4x4 | 1,-1,2,3:1 | 1,0,2 1,1,2 |  | 4',
      'marks only the rows of a block inside the picture where it reaches below it | 4x4 | 1,2,2,3:1 | 1,2,2 1,3,2 |  | 4',
      'marks only the columns of a block inside the picture where it reaches beyond its right edge | 4x4 | 3,1,2:1 | 3,1,1 |  | 1',
    ].map((row) => row.split(' | ')),
  )('%s', (_, picture, marks, ones, twos, size) => {
    const [width, height] = picture.split('x').map(Number);
    const mask = new StrokeMask({ width, height });

    for (const item of marks.split(' ')) {
      const [block, mark] = item.split(':');
      mask.mark(parseBlocks(block), Number(mark));
    }

    expect(mask.getRuns(1)).toEqual(parseBlocks(ones));
    expect(mask.getRuns(2)).toEqual(parseBlocks(twos));
    expect(mask.size).toBe(Number(size));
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
