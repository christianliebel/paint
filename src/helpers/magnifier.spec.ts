import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { readFixture } from '../testing/fixtures';
import {
  getMagnifiedScrollPosition,
  getMagnifierFrame,
  resetView,
  scrollPictureTo,
  setMagnifierSize,
} from './magnifier';
import { getMaxPosition, getScrollMetrics } from './scroll-bar';
import { useOwnLocalStorage } from '../testing/storage';

/**
 * The area of the window that shows a picture on the screen of 800 by 600
 * pixels of Windows 95, with both scroll bars.
 */
const AREA_WITH_BARS: Size = { width: 715, height: 434 };
const PICTURE: Size = { width: 1024, height: 768 };
const PICTURE_MARGIN = 3;

function toSize(text: string): Size {
  const [width, height] = text.split('x').map(Number);
  return { width, height };
}

function toPoint(text: string): Point {
  const [x, y] = text.split(',').map(Number);
  return { x, y };
}

/**
 * Returns the part of the frame that shows in the area of the window, as the
 * first and the last column and row of the picture it lies on. The area
 * begins with the strip around the picture, three pixels before the first
 * pixel of the picture that shows.
 */
function getVisibleFrame(frame: Box, area: Size, scrolled: Point): string {
  const left = scrolled.x - PICTURE_MARGIN;
  const top = scrolled.y - PICTURE_MARGIN;
  return [
    Math.max(left, frame.x),
    Math.max(top, frame.y),
    Math.min(left + area.width - 1, frame.x + frame.width - 1),
    Math.min(top + area.height - 1, frame.y + frame.height - 1),
  ].join(',');
}

/**
 * Returns how far a picture of the given size can be scrolled at most at the
 * given zoom factor, in pixels of the picture.
 */
function getLastPosition(length: number, area: number, zoom: number): number {
  return getMaxPosition(
    getScrollMetrics(0, area, length * zoom + 2 * PICTURE_MARGIN, zoom),
  );
}

const fixture = readFixture('win95-magnifier.txt').map(
  ([picture, area, areaAfter, zoom, scrolled, pointer, frame, after]) =>
    [
      `picture ${picture}, ${zoom}x, scrolled to ${scrolled}, pointer at ${pointer}`,
      toSize(picture),
      toSize(area),
      toSize(areaAfter),
      Number(zoom),
      toPoint(scrolled),
      toPoint(pointer),
      frame,
      after,
    ] as const,
);

describe('getMagnifierFrame', () => {
  // Measured in Windows 95 Paint: the frame is as large as the area of the
  // window divided by the zoom factor, rounded down.
  test.each<[number, Size]>([
    [2, { width: 357, height: 217 }],
    [4, { width: 178, height: 108 }],
    [6, { width: 119, height: 72 }],
    [8, { width: 89, height: 54 }],
  ])('is as large as what shows at %ix', (zoom, size) => {
    const frame = getMagnifierFrame(
      { x: 334, y: 203 },
      AREA_WITH_BARS,
      PICTURE,
      zoom,
    );
    expect({ width: frame.width, height: frame.height }).toEqual(size);
  });

  // Each case: picture, area of the window, zoom factor, pointer, frame
  // (x,y,width,height), all measured in Windows 95 Paint.
  test.each<[string, string]>([
    ['around the pointer', '1024x768 715x434 4 334,203 245,149,178,108'],
    ['around the pointer at 800 %', '1024x768 715x434 8 334,203 290,176,89,54'],
    [
      'inside of the picture at its start',
      '1024x768 715x434 4 0,0 0,0,178,108',
    ],
    [
      'inside of the picture at its end',
      '1024x768 715x434 4 1023,767 846,660,178,108',
    ],
    [
      'in a larger area without scroll bars',
      '300x200 731x450 4 150,100 59,44,182,112',
    ],
    ['on the whole of a smaller picture', '100x60 731x450 4 34,33 0,0,100,60'],
  ])('lies %s', (_case, line) => {
    const [picture, area, zoom, pointer, frame] = line.split(' ');
    const { x, y, width, height } = getMagnifierFrame(
      toPoint(pointer),
      toSize(area),
      toSize(picture),
      Number(zoom),
    );
    expect(`${x},${y},${width},${height}`).toBe(frame);
  });

  // The fixture holds every frame read from the screen of Windows 95.
  test.each(fixture.filter(([, , , , , , , frame]) => /\d/.test(frame)))(
    'shows like Windows 95: %s',
    (_name, picture, area, _areaAfter, zoom, scrolled, pointer, frame) => {
      const box = getMagnifierFrame(pointer, area, picture, zoom);
      expect(getVisibleFrame(box, area, scrolled)).toBe(frame);
    },
  );
});

describe('getMagnifiedScrollPosition', () => {
  test.each<[string, Box, Point]>([
    [
      'the second column and row of the frame',
      { x: 245, y: 149, width: 178, height: 108 },
      { x: 246, y: 150 },
    ],
    [
      'also at the first pixel of the picture',
      { x: 0, y: 0, width: 178, height: 108 },
      { x: 1, y: 1 },
    ],
  ])('scrolls to %s', (_case, frame, expected) => {
    expect(getMagnifiedScrollPosition(frame)).toEqual(expected);
  });

  // In Windows 95, the picture is not scrolled beyond its last position,
  // counted in whole pixels of the picture. The canvas leaves the last
  // position to the browser, which counts in pixels of the screen and may
  // stop a few of them earlier while the picture is enlarged: that is not
  // tested here.
  test.each(fixture.filter(([, , , , , , , , after]) => after !== '-'))(
    'scrolls like Windows 95: %s',
    (_name, picture, area, areaAfter, zoom, _scrolled, pointer, _f, after) => {
      const frame = getMagnifierFrame(pointer, area, picture, zoom);
      const { x, y } = getMagnifiedScrollPosition(frame);
      const lastX = getLastPosition(picture.width, areaAfter.width, zoom);
      const lastY = getLastPosition(picture.height, areaAfter.height, zoom);
      expect(`${Math.min(x, lastX)},${Math.min(y, lastY)}`).toBe(after);
    },
  );
});

describe('setMagnifierSize', () => {
  const getStorage = useOwnLocalStorage();

  test.each<[number, number, number]>([
    [2, 4, 2],
    [8, 4, 8],
    [1, 6, 6],
  ])(
    'shows the picture at %ix and keeps the size of the frame other than 1x',
    (size, previous, expectedPrevious) => {
      const drawingContext = {
        magnifierSize: 1,
        previousMagnifierSize: previous,
      } as DrawingContext;
      setMagnifierSize(drawingContext, size);
      expect(drawingContext.magnifierSize).toBe(size);
      expect(drawingContext.previousMagnifierSize).toBe(expectedPrevious);
    },
  );

  // Measured in Windows 95 Paint: back at 100 % from 400 %, by Normal Size,
  // Custom 100 %, the Magnifier and the entry 1x of its options box, the
  // thumbnail was turned off; Custom 800 % kept it.
  test.each([
    [4, 1, false],
    [4, 8, true],
  ])('from %ix to %ix keeps the thumbnail on: %s', (from, to, on) => {
    const drawingContext = {
      magnifierSize: from,
      previousMagnifierSize: 4,
      view: { thumbnail: true },
    } as DrawingContext;
    setMagnifierSize(drawingContext, to);
    expect(drawingContext.view.thumbnail).toBe(on);
    expect(getStorage().getItem('paint.showThumbnail')).toBe(
      on ? null : 'false',
    );
  });
});

/**
 * A drawing context whose canvas keeps what it is told.
 */
function createContext(values: Partial<DrawingContext>): {
  drawingContext: DrawingContext;
  events: { type: string; detail: unknown }[];
} {
  const events: { type: string; detail: unknown }[] = [];
  const element = {
    dispatchEvent: (event: CustomEvent): boolean => {
      events.push({ type: event.type, detail: event.detail });
      return true;
    },
  };
  const drawingContext = { ...values, element } as unknown as DrawingContext;
  return { drawingContext, events };
}

describe('scrollPictureTo', () => {
  test('tells the canvas how far to scroll the picture', () => {
    const { drawingContext, events } = createContext({});
    scrollPictureTo(drawingContext, { x: 246, y: 150 });
    expect(events).toEqual([
      { type: 'scroll-picture', detail: { x: 246, y: 150 } },
    ]);
  });
});

describe('resetView', () => {
  useOwnLocalStorage();

  // Measured in Windows 95 Paint: a new picture shows at its normal size and
  // is not scrolled, and the frame of the Magnifier has the size of 400 %.
  test.each<[number, number]>([
    [4, 2],
    [1, 8],
  ])(
    'shows the picture at its normal size and not scrolled (from %ix, frame %ix)',
    (magnifierSize, previousMagnifierSize) => {
      const { drawingContext, events } = createContext({
        magnifierSize,
        previousMagnifierSize,
        view: { thumbnail: true } as DrawingContext['view'],
      });

      resetView(drawingContext);

      expect(drawingContext.magnifierSize).toBe(1);
      expect(drawingContext.previousMagnifierSize).toBe(4);
      // Measured in Windows 95 Paint: File > New at 400 % hid the thumbnail.
      // Not measured: File > New at 100 % with the thumbnail turned on.
      expect(drawingContext.view.thumbnail).toBe(magnifierSize === 1);
      expect(events).toEqual([
        { type: 'scroll-picture', detail: { x: 0, y: 0 } },
      ]);
    },
  );
});
