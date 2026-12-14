import {
  getPatternLevel,
  isPatternBlack,
  parseColor,
  PATTERN_PIXELS,
} from './black-and-white';

/**
 * The setters of the fill style that bypass the patterns, by context.
 */
const solidSetters = new WeakMap<
  CanvasRenderingContext2D,
  (value: string) => void
>();

/**
 * The patterns made for a context so far, by their level.
 */
const patterns = new WeakMap<
  CanvasRenderingContext2D,
  Map<number, CanvasPattern | null>
>();

/**
 * Lets everything that is filled into the context take the pattern of its
 * color while the picture is black and white: every tool, command and
 * helper that sets the fill style to a color and fills rectangles,
 * whatever it draws, draws the pattern then. The patterns repeat from the
 * upper left corner of the canvas, see isPatternBlack().
 *
 * The fill style reads back as the color it was given.
 */
export function fillWithPatterns(
  context: CanvasRenderingContext2D,
  isBlackAndWhite: () => boolean,
): void {
  const descriptor = Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(context),
    'fillStyle',
  );
  if (!descriptor?.get || !descriptor.set) {
    return;
  }

  const setStyle = descriptor.set.bind(context);
  let style: unknown = descriptor.get.call(context);
  solidSetters.set(context, (value) => {
    style = value;
    setStyle(value);
  });
  Object.defineProperty(context, 'fillStyle', {
    configurable: true,
    get: () => style,
    set: (value: string | CanvasGradient | CanvasPattern) => {
      style = value;
      const pattern =
        typeof value === 'string' && isBlackAndWhite()
          ? getPattern(context, value)
          : undefined;
      setStyle(pattern ?? value);
    },
  });
}

/**
 * Returns the pattern of a color for the given context, or undefined if
 * the text is not a color of the drawing context.
 */
function getPattern(
  context: CanvasRenderingContext2D,
  color: string,
): CanvasPattern | undefined {
  const rgb = parseColor(color);
  if (!rgb) {
    return undefined;
  }

  const level = getPatternLevel(rgb);
  let byLevel = patterns.get(context);
  if (!byLevel) {
    byLevel = new Map();
    patterns.set(context, byLevel);
  }
  if (!byLevel.has(level)) {
    byLevel.set(level, createPattern(context, level));
  }
  return byLevel.get(level) ?? undefined;
}

/**
 * Makes the pattern of the given level as a repeating fill of the context.
 */
function createPattern(
  context: CanvasRenderingContext2D,
  level: number,
): CanvasPattern | null {
  const size = Math.sqrt(PATTERN_PIXELS);
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const tileContext = tile.getContext('2d');
  if (!tileContext) {
    return null;
  }

  const pixels = tileContext.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = isPatternBlack(level, x, y) ? 0 : 255;
      pixels.data.set([value, value, value, 255], 4 * (y * size + x));
    }
  }
  tileContext.putImageData(pixels, 0, 0);
  return context.createPattern(tile, 'repeat');
}

/**
 * Sets a color as the fill style that stays a color in black and white:
 * for what the screen shows while something is dragged or edited, like
 * the line of the Free-Form Select tool, which is not part of the picture.
 */
export function setSolidFillStyle(
  context: CanvasRenderingContext2D,
  color: string,
): void {
  const setSolid = solidSetters.get(context);
  if (setSolid) {
    setSolid(color);
  } else {
    context.fillStyle = color;
  }
}
