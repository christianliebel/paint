import { readFixture, readRunPixels } from '../testing/fixtures';
import { drawViewFrame, getCentering, getViewFrame } from './view-frame';

/**
 * The screen of the measurements: a picture that fits on it is shown in
 * its middle.
 */
const SCREEN = { width: 800, height: 600 };

const UNCENTERED = { x: false, y: false };
const CENTERED = { x: true, y: true };

function parseBox(box: string): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const [x, y, width, height] = box.split(',').map(Number);
  return { x, y, width, height };
}

describe('getCentering', () => {
  it.each<[number, number, boolean, boolean]>([
    [799, 300, true, true],
    [800, 300, true, true],
    [801, 300, false, true],
    [400, 599, true, true],
    [400, 600, true, true],
    [400, 601, true, false],
    [801, 601, false, false],
  ])(
    'centers a picture of %d by %d pixels along x %s and along y %s',
    (width, height, x, y) => {
      expect(getCentering({ width, height }, SCREEN)).toEqual({ x, y });
    },
  );

  it('centers along no axis without a screen', () => {
    expect(getCentering({ width: 1, height: 1 })).toEqual({
      x: false,
      y: false,
    });
  });
});

describe('getViewFrame', () => {
  it.each(readFixture('win95-view-bitmap-frame-lines.txt'))(
    'puts the lines of the box %s in a picture of %s as Windows 95 Paint',
    (picture, box, lines) => {
      const [pictureWidth, pictureHeight] = picture.split(',').map(Number);
      const centered = getCentering(
        { width: pictureWidth, height: pictureHeight },
        SCREEN,
      );
      const pixels = getViewFrame(parseBox(box), centered);
      const columns = pixels.map(({ x }) => x);
      const rows = pixels.map(({ y }) => y);

      expect(
        [
          Math.min(...columns),
          Math.min(...rows),
          Math.max(...columns),
          Math.max(...rows),
        ].join(),
      ).toBe(lines);
    },
  );

  it.each(readFixture('win95-view-bitmap-frame.txt'))(
    'draws the navy pixels of the box %s as Windows 95 Paint',
    (box, origin, rows) => {
      const navy = getViewFrame(parseBox(box), UNCENTERED)
        .filter(({ dark }) => dark)
        .map(({ x, y }) => `${x},${y}`);
      const measured = readRunPixels(origin, rows);
      expect(navy).toHaveLength(measured.length);
      expect(new Set(navy)).toEqual(new Set(measured));
    },
  );

  it('leaves out the corners and the pixels next to them', () => {
    const pixels = getViewFrame(
      { x: 80, y: 85, width: 80, height: 60 },
      UNCENTERED,
    ).map(({ x, y }) => `${x},${y}`);
    for (const corner of ['78,83', '79,83', '78,84', '155,140', '154,140']) {
      expect(pixels).not.toContain(corner);
    }
    expect(pixels).toContain('80,83');
    expect(pixels).toContain('153,140');
    expect(pixels).toContain('155,85');
    expect(pixels).toContain('155,138');
    expect(pixels).not.toContain('155,139');
  });

  // Measured in Windows 95 Paint: a paste dragged half beyond the upper left
  // corner of the picture has its lines at the right and the bottom where
  // the rule puts them.
  it('puts the lines of a box that lies partly outside of the picture', () => {
    const pixels = getViewFrame(
      { x: -20, y: -15, width: 40, height: 30 },
      UNCENTERED,
    );
    expect(Math.max(...pixels.map(({ x }) => x))).toBe(15);
    expect(Math.max(...pixels.map(({ y }) => y))).toBe(10);
  });

  it('shifts the lines only along the axis on which the picture is centered', () => {
    const box = { x: 100, y: 100, width: 40, height: 30 };
    const columns = getViewFrame(box, { x: true, y: false }).map(({ x }) => x);
    const rows = getViewFrame(box, { x: true, y: false }).map(({ y }) => y);
    expect(Math.min(...columns)).toBe(101);
    expect(Math.min(...rows)).toBe(98);
  });

  it('draws the light pixels of the line white over the picture', () => {
    const pixels = getViewFrame(
      { x: 80, y: 85, width: 80, height: 60 },
      UNCENTERED,
    );
    // Measured: the row of the line over a black line of the picture shows
    // white between the dashes.
    expect(pixels).toContainEqual({ x: 102, y: 140, dark: false });
    expect(pixels).toContainEqual({ x: 106, y: 140, dark: true });
  });
});

describe('drawViewFrame', () => {
  it('fills one pixel of the picture for each pixel of the line', () => {
    const fills: string[] = [];
    const context = {
      fillStyle: '',
      fillRect(x: number, y: number, width: number, height: number): void {
        fills.push(`${x},${y},${width},${height},${context.fillStyle}`);
      },
    };
    const box = { x: 10, y: 10, width: 20, height: 12 };

    drawViewFrame(
      context as unknown as CanvasRenderingContext2D,
      box,
      CENTERED,
    );

    expect(fills).toEqual(
      getViewFrame(box, CENTERED).map(
        ({ x, y, dark }) =>
          `${x},${y},1,1,${dark ? 'rgb(0 0 128)' : '#ffffff'}`,
      ),
    );
  });
});
