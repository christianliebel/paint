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
    },
    {
      name: 'returns runs that reach the end of their rows',
      picture: [10, 10],
      marks: [[box(4, 2, 3, 2), 1]],
      ones: [box(4, 2, 3), box(4, 3, 3)],
      twos: [],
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
    },
  ])('$name', ({ picture: [width, height], marks, ones, twos }) => {
    const mask = new StrokeMask({ width, height });

    for (const [block, mark] of marks) {
      mask.mark([block], mark);
    }

    expect(mask.getRuns(1)).toEqual(ones);
    expect(mask.getRuns(2)).toEqual(twos);
  });
});
