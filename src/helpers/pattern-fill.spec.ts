import { fillWithPatterns, setSolidFillStyle } from './pattern-fill';

/**
 * Stands in for a 2D context: it keeps the fill style that reaches it and
 * makes patterns that tell the pixels of their tile.
 */
class FakeContext {
  private style: unknown = '#000000';

  get fillStyle(): unknown {
    return this.style;
  }

  set fillStyle(value: unknown) {
    this.style = value;
  }

  createPattern = jest.fn((tile: { pixels: Uint8ClampedArray }) => ({
    black: [...Array(64).keys()].filter(
      (pixel) => tile.pixels[4 * pixel] === 0,
    ),
  }));
}

/**
 * Returns what reached the context underneath the fill style that reads
 * back.
 */
function applied(context: FakeContext): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(
    FakeContext.prototype,
    'fillStyle',
  );
  return descriptor?.get?.call(context);
}

describe('fillWithPatterns', () => {
  let blackAndWhite: boolean;
  let context: FakeContext;

  beforeAll(() => {
    // The tiles of the patterns are canvases of 8 by 8 pixels.
    (globalThis as unknown as { document: unknown }).document = {
      createElement: () => {
        const tile = {
          width: 0,
          height: 0,
          pixels: new Uint8ClampedArray() as Uint8ClampedArray<ArrayBufferLike>,
        };
        return Object.assign(tile, {
          getContext: () => ({
            createImageData: (width: number, height: number) => ({
              data: new Uint8ClampedArray(4 * width * height),
            }),
            putImageData: ({ data }: { data: Uint8ClampedArray }) => {
              tile.pixels = data;
            },
          }),
        });
      },
    };
  });

  afterAll(() => {
    delete (globalThis as unknown as { document?: unknown }).document;
  });

  beforeEach(() => {
    blackAndWhite = false;
    context = new FakeContext();
    fillWithPatterns(
      context as unknown as CanvasRenderingContext2D,
      () => blackAndWhite,
    );
  });

  test('leaves colors as they are in colors', () => {
    context.fillStyle = '#525252';

    expect(applied(context)).toBe('#525252');
    expect(context.createPattern).not.toHaveBeenCalled();
  });

  test('fills with the pattern of a color in black and white', () => {
    blackAndWhite = true;
    context.fillStyle = '#525252';

    // The level 20 (the grey 82): 44 of the 64 pixels are black.
    expect(applied(context)).toEqual({ black: expect.any(Array) });
    expect((applied(context) as { black: number[] }).black).toHaveLength(44);
    // The fill style reads back as the color.
    expect(context.fillStyle).toBe('#525252');
  });

  test('makes the pattern of a level once', () => {
    blackAndWhite = true;
    context.fillStyle = '#525252';
    const first = applied(context);
    context.fillStyle = 'rgb(82 82 82)';
    context.fillStyle = '#FFFFFF';

    expect(context.createPattern).toHaveBeenCalledTimes(2);
    context.fillStyle = '#525252';
    expect(applied(context)).toBe(first);
  });

  test('leaves a text that is not a color as it is', () => {
    blackAndWhite = true;
    context.fillStyle = 'white';

    expect(applied(context)).toBe('white');
  });

  test('sets a color that stays a color', () => {
    blackAndWhite = true;
    setSolidFillStyle(
      context as unknown as CanvasRenderingContext2D,
      '#000080',
    );

    expect(applied(context)).toBe('#000080');
    expect(context.fillStyle).toBe('#000080');
  });

  test('sets a color on a context without patterns', () => {
    const plain = new FakeContext();

    setSolidFillStyle(plain as unknown as CanvasRenderingContext2D, '#000080');

    expect(plain.fillStyle).toBe('#000080');
  });
});
