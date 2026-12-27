import { readFixture, readRunPixels } from '../testing/fixtures';
import { drawViewFrame, getViewFrame } from './view-frame';

/**
 * The screen of the measurements: a picture that fits on it is shown in
 * its middle.
 */
const SCREEN = { width: 800, height: 600 };

function parseBox(box: string): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const [x, y, width, height] = box.split(',').map(Number);
  return { x, y, width, height };
}

describe('getViewFrame', () => {
  it.each(readFixture('win95-view-bitmap-frame-lines.txt'))(
    'puts the lines of the box %s in a picture of %s as Windows 95 Paint',
    (picture, box, lines) => {
      const [pictureWidth, pictureHeight] = picture.split(',').map(Number);
      const centered =
        pictureWidth <= SCREEN.width && pictureHeight <= SCREEN.height;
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
      const navy = getViewFrame(parseBox(box), false)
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
      false,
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

  it('draws the light pixels of the line white over the picture', () => {
    const pixels = getViewFrame({ x: 80, y: 85, width: 80, height: 60 }, false);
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

    drawViewFrame(context as unknown as CanvasRenderingContext2D, box, true);

    expect(fills).toEqual(
      getViewFrame(box, true).map(
        ({ x, y, dark }) =>
          `${x},${y},1,1,${dark ? 'rgb(0 0 128)' : '#ffffff'}`,
      ),
    );
  });
});
