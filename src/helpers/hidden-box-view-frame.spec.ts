import { readFixture, readRunPixels } from '../testing/fixtures';
import {
  drawHiddenBoxViewFrame,
  getHiddenBoxViewFrame,
} from './hidden-box-view-frame';

describe('getHiddenBoxViewFrame', () => {
  it.each(readFixture('win95-view-bitmap-hidden-box.txt'))(
    'draws the navy pixels of the box %s as Windows 95 Paint',
    (box, origin, rows) => {
      const [x, y, width, height] = box.split(',').map(Number);
      const navy = getHiddenBoxViewFrame({ x, y, width, height })
        .filter(({ dark }) => dark)
        .map(({ x: column, y: row }) => `${column},${row}`);
      const measured = readRunPixels(origin, rows);
      expect(navy).toHaveLength(measured.length);
      expect(new Set(navy)).toEqual(new Set(measured));
    },
  );

  it('leaves out the corners and the pixels next to them', () => {
    const pixels = getHiddenBoxViewFrame({
      x: 80,
      y: 85,
      width: 80,
      height: 60,
    }).map(({ x, y }) => `${x},${y}`);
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
    const pixels = getHiddenBoxViewFrame({
      x: 80,
      y: 85,
      width: 80,
      height: 60,
    });
    // Measured: the row of the line over a black line of the picture shows
    // white between the dashes.
    expect(pixels).toContainEqual({ x: 102, y: 140, dark: false });
    expect(pixels).toContainEqual({ x: 106, y: 140, dark: true });
  });
});

describe('drawHiddenBoxViewFrame', () => {
  it('fills one pixel of the picture for each pixel of the line', () => {
    const fills: string[] = [];
    const context = {
      fillStyle: '',
      fillRect(x: number, y: number, width: number, height: number): void {
        fills.push(`${x},${y},${width},${height},${context.fillStyle}`);
      },
    };
    const box = { x: 10, y: 10, width: 20, height: 12 };

    drawHiddenBoxViewFrame(context as unknown as CanvasRenderingContext2D, box);

    const pixels = getHiddenBoxViewFrame(box);
    expect(fills).toEqual(
      pixels.map(
        ({ x, y, dark }) =>
          `${x},${y},1,1,${dark ? 'rgb(0 0 128)' : '#ffffff'}`,
      ),
    );
  });
});
