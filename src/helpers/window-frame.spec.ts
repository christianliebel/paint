import {
  fromWindowFrame,
  getWindowFrame,
  toWindowFrame,
  toWindowFrameBox,
} from './window-frame';

describe('toWindowFrame', () => {
  // The application's own: "<origin x y> <scale> <point x y> <own x y>".
  test.each([
    '0 0 1 161 98 161 98',
    '0 -60 1 161 38 161 98',
    '-40 -30 1 110 68 150 98',
    '100 20 0.5 150 70 100 100',
  ])('turns a point of the view into the frame "%s"', (line) => {
    const [x, y, scale, px, py, ox, oy] = line.split(' ').map(Number);
    expect(
      toWindowFrame({ x: px, y: py }, { origin: { x, y }, scale }),
    ).toEqual({ x: ox, y: oy });
  });
});

describe('fromWindowFrame', () => {
  // The application's own: "<origin x y> <scale> <own x y> <view x y>".
  test.each([
    '0 0 1 161 98 161 98',
    '150 94 1 10 20 160 114',
    '-100 -60 1 300 200 200 140',
    '150 94 0.75 100 40 225 124',
  ])('turns a point of the frame into the view "%s"', (row) => {
    const [x, y, scale, ownX, ownY, viewX, viewY] = row.split(' ').map(Number);
    expect(
      fromWindowFrame({ x: ownX, y: ownY }, { origin: { x, y }, scale }),
    ).toEqual({ x: viewX, y: viewY });
  });
});

describe('toWindowFrameBox', () => {
  // The application's own: "<origin x y> <scale> <box x y w h> <own x y w
  // h>", the view of 1024 by 500 pixels in a frame whose corner lies above
  // it by more than its height, left of it by more than its width, and in
  // one shown at three quarters of its size.
  test.each([
    '0 -900 1 0 0 1024 500 0 900 1024 500',
    '-1100 0 1 0 0 1024 500 1100 0 1024 500',
    '150 -60 0.75 0 0 1024 500 -200 80 1365.33 666.67',
  ])('turns a box of the view into the frame "%s"', (line) => {
    const [x, y, scale, ...rest] = line.split(' ').map(Number);
    const [bx, by, bw, bh, ox, oy, ow, oh] = rest;
    const own = toWindowFrameBox(
      { x: bx, y: by, width: bw, height: bh },
      { origin: { x, y }, scale },
    );
    expect(own.x).toBeCloseTo(ox);
    expect(own.y).toBeCloseTo(oy);
    expect(own.width).toBeCloseTo(ow);
    expect(own.height).toBeCloseTo(oh);
  });
});

describe('getWindowFrame', () => {
  /**
   * Returns an application whose shadow root places an element at (0, 0)
   * at the given place of the view, in the given width, and what happened
   * to that element.
   */
  function createApp(rect: { left: number; top: number; width: number }) {
    const events: string[] = [];
    const probe = {
      style: {} as Record<string, string>,
      getBoundingClientRect: () => {
        events.push('measured');
        return rect;
      },
      remove: () => events.push('removed'),
    };
    const app = {
      shadowRoot: { appendChild: () => events.push('added') },
      ownerDocument: { createElement: () => probe },
    } as unknown as HTMLElement;
    return { app, probe, events };
  }

  test('finds the corner and the scale of the frame', () => {
    const { app } = createApp({ left: 100, top: -60, width: 75 });

    expect(getWindowFrame(app)).toEqual({
      origin: { x: 100, y: -60 },
      scale: 0.75,
    });
  });

  test('places its element at (0, 0), out of sight, and takes it away', () => {
    const { app, probe, events } = createApp({ left: 0, top: 0, width: 100 });

    getWindowFrame(app);

    expect(probe.style).toMatchObject({
      position: 'absolute',
      left: '0',
      top: '0',
      width: '100px',
      visibility: 'hidden',
    });
    expect(events).toEqual(['added', 'measured', 'removed']);
  });

  // An element that is not drawn has no width: the scale is then taken
  // as 1.
  test('takes the scale as 1 where its element has no width', () => {
    const { app } = createApp({ left: 10, top: 20, width: 0 });

    expect(getWindowFrame(app)).toEqual({
      origin: { x: 10, y: 20 },
      scale: 1,
    });
  });

  test('has no frame without a shadow root', () => {
    expect(getWindowFrame({ shadowRoot: null } as HTMLElement)).toBeUndefined();
  });
});
