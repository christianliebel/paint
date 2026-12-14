import type { Point } from '../models/point';
import {
  type Bar,
  type BarPlace,
  getBarOutline,
  getDockedOutline,
  getFloatingWindow,
  getReleasedBarPlace,
  isInBarDragArea,
  keepBarReachable,
} from './floating-bars';

// The cases are readings of Windows 95 Paint on its screen of 800 by 600
// pixels: the tool box's column begins at (4, 42), the colour box's row at
// (4, 494).
const DOCKS: Record<Bar, Point> = {
  toolBox: { x: 4, y: 42 },
  colorBox: { x: 4, y: 494 },
};
const DOCKED: BarPlace = { docked: true, offset: 0 };

describe('getDockedOutline', () => {
  test.each`
    bar           | offset | box
    ${'toolBox'}  | ${0}   | ${[3, 43, 59, 271]}
    ${'colorBox'} | ${0}   | ${[3, 495, 257, 49]}
    ${'toolBox'}  | ${93}  | ${[3, 136, 59, 271]}
    ${'colorBox'} | ${200} | ${[203, 495, 257, 49]}
  `(
    'gives the outline of the $bar docked $offset pixels along its edge',
    ({ bar, offset, box }: { bar: Bar; offset: number; box: number[] }) => {
      // Measured: the outlines at the presses of the first places, and of
      // the tool box and the colour box docked further along their edges.
      const { x, y, width, height } = getDockedOutline(bar, DOCKS[bar], offset);
      expect([x, y, width, height]).toEqual(box);
    },
  );
});

describe('getFloatingWindow', () => {
  test('grows the outline by the frame and the title bar', () => {
    // Measured: the tool box's outline (299, 143) to (357, 413) floated in a
    // window at (296, 124) to (360, 416).
    expect(
      getFloatingWindow({ x: 299, y: 143, width: 59, height: 271 }),
    ).toEqual({ x: 296, y: 124, width: 65, height: 293 });
  });
});

describe('isInBarDragArea', () => {
  test.each`
    bar           | x      | y      | takes
    ${'toolBox'}  | ${4}   | ${200} | ${true}
    ${'toolBox'}  | ${59}  | ${242} | ${true}
    ${'toolBox'}  | ${4}   | ${44}  | ${true}
    ${'toolBox'}  | ${30}  | ${314} | ${true}
    ${'toolBox'}  | ${3}   | ${242} | ${false}
    ${'toolBox'}  | ${60}  | ${242} | ${false}
    ${'toolBox'}  | ${4}   | ${43}  | ${false}
    ${'toolBox'}  | ${30}  | ${315} | ${false}
    ${'colorBox'} | ${4}   | ${500} | ${true}
    ${'colorBox'} | ${260} | ${500} | ${true}
    ${'colorBox'} | ${100} | ${497} | ${true}
    ${'colorBox'} | ${100} | ${542} | ${true}
    ${'colorBox'} | ${3}   | ${500} | ${false}
    ${'colorBox'} | ${261} | ${500} | ${false}
    ${'colorBox'} | ${100} | ${496} | ${false}
    ${'colorBox'} | ${100} | ${543} | ${false}
  `(
    'a press of the $bar at ($x, $y) takes it: $takes',
    ({
      bar,
      x,
      y,
      takes,
    }: {
      bar: Bar;
      x: number;
      y: number;
      takes: boolean;
    }) => {
      // Measured: presses at these points of the screen.
      const outline = getDockedOutline(bar, DOCKS[bar], 0);
      expect(isInBarDragArea(bar, { x: x - outline.x, y: y - outline.y })).toBe(
        takes,
      );
    },
  );
});

describe('getBarOutline', () => {
  const docked = (bar: Bar, x: number, y: number) => ({
    bar,
    dock: DOCKS[bar],
    place: DOCKED,
    pointer: { x, y },
  });
  const floating = (bar: Bar, place: BarPlace, x: number, y: number) => ({
    bar,
    dock: DOCKS[bar],
    place,
    pointer: { x, y },
  });
  const TOOLS_FLOATING: BarPlace = { docked: false, x: 296, y: 124 };
  const COLORS_FLOATING: BarPlace = { docked: false, x: 200, y: 276 };

  test.each`
    case                          | start                                              | x      | y      | box                    | docks
    ${'tool box pressed'}         | ${docked('toolBox', 4, 200)}                       | ${4}   | ${200} | ${[3, 43, 59, 271]}    | ${true}
    ${'tool box right by 58'}     | ${docked('toolBox', 4, 200)}                       | ${62}  | ${200} | ${[61, 43, 59, 271]}   | ${true}
    ${'tool box right by 59'}     | ${docked('toolBox', 4, 200)}                       | ${63}  | ${200} | ${[59, 24, 65, 293]}   | ${false}
    ${'tool box down by 269'}     | ${docked('toolBox', 4, 200)}                       | ${4}   | ${469} | ${[3, 312, 59, 271]}   | ${true}
    ${'tool box down by 270'}     | ${docked('toolBox', 4, 200)}                       | ${4}   | ${470} | ${[0, 294, 65, 293]}   | ${false}
    ${'tool box taken off'}       | ${docked('toolBox', 4, 200)}                       | ${300} | ${300} | ${[296, 124, 65, 293]} | ${false}
    ${'colour box up by 48'}      | ${docked('colorBox', 100, 500)}                    | ${100} | ${452} | ${[3, 447, 257, 49]}   | ${true}
    ${'colour box up by 49'}      | ${docked('colorBox', 100, 500)}                    | ${100} | ${451} | ${[0, 427, 263, 71]}   | ${false}
    ${'colour box up by 50'}      | ${docked('colorBox', 100, 500)}                    | ${100} | ${450} | ${[0, 426, 263, 71]}   | ${false}
    ${'colour box taken off'}     | ${docked('colorBox', 100, 500)}                    | ${300} | ${300} | ${[200, 276, 263, 71]} | ${false}
    ${'tools to column 5'}        | ${floating('toolBox', TOOLS_FLOATING, 320, 135)}   | ${26}  | ${135} | ${[5, 136, 59, 271]}   | ${true}
    ${'tools to column 6'}        | ${floating('toolBox', TOOLS_FLOATING, 320, 135)}   | ${27}  | ${135} | ${[3, 124, 65, 293]}   | ${false}
    ${'tools past the edge'}      | ${floating('toolBox', TOOLS_FLOATING, 320, 135)}   | ${20}  | ${135} | ${[-1, 136, 59, 271]}  | ${true}
    ${'colours to bottom 543'}    | ${floating('colorBox', COLORS_FLOATING, 300, 287)} | ${300} | ${494} | ${[200, 483, 263, 71]} | ${false}
    ${'colours to bottom 545'}    | ${floating('colorBox', COLORS_FLOATING, 300, 287)} | ${300} | ${496} | ${[203, 497, 257, 49]} | ${true}
    ${'colours to top 545'}       | ${floating('colorBox', COLORS_FLOATING, 300, 287)} | ${300} | ${544} | ${[203, 545, 257, 49]} | ${true}
    ${'colours to top 547'}       | ${floating('colorBox', COLORS_FLOATING, 300, 287)} | ${300} | ${546} | ${[200, 535, 263, 71]} | ${false}
    ${'tools moved by the title'} | ${floating('toolBox', TOOLS_FLOATING, 320, 135)}   | ${200} | ${135} | ${[176, 124, 65, 293]} | ${false}
  `(
    '$case',
    ({
      start,
      x,
      y,
      box,
      docks,
    }: {
      start: Parameters<typeof getBarOutline>[0];
      x: number;
      y: number;
      box: number[];
      docks: boolean;
    }) => {
      // Measured: the outlines of these drags, read from the screen.
      const outline = getBarOutline(start, { x, y }, false);
      const { x: left, y: top, width, height } = outline.box;
      expect([[left, top, width, height], outline.docks]).toEqual([box, docks]);
    },
  );

  test('shows the window with the Ctrl key pressed during the drag', () => {
    // Measured: Ctrl pressed while the floating tool box's thin outline
    // showed at the left edge turned it into the thick one.
    const outline = getBarOutline(
      floating('toolBox', TOOLS_FLOATING, 320, 135),
      { x: 20, y: 136 },
      true,
    );
    expect(outline).toEqual({
      box: { x: -4, y: 125, width: 65, height: 293 },
      docks: false,
    });
  });
});

describe('getReleasedBarPlace', () => {
  test.each`
    bar           | box                    | docks    | place
    ${'toolBox'}  | ${[5, 136, 59, 271]}   | ${true}  | ${{ docked: true, offset: 93 }}
    ${'colorBox'} | ${[203, 497, 257, 49]} | ${true}  | ${{ docked: true, offset: 200 }}
    ${'toolBox'}  | ${[3, 36, 59, 271]}    | ${true}  | ${{ docked: true, offset: 0 }}
    ${'colorBox'} | ${[-47, 495, 257, 49]} | ${true}  | ${{ docked: true, offset: 0 }}
    ${'toolBox'}  | ${[296, 124, 65, 293]} | ${false} | ${{ docked: false, x: 296, y: 124 }}
  `(
    'puts the $bar where the outline $box was',
    ({
      bar,
      box: [x, y, width, height],
      docks,
      place,
    }: {
      bar: Bar;
      box: number[];
      docks: boolean;
      place: BarPlace;
    }) => {
      // Measured: the places after these releases.
      expect(
        getReleasedBarPlace(bar, DOCKS[bar], 1000, {
          box: { x, y, width, height },
          docks,
        }),
      ).toEqual(place);
    },
  );

  test('keeps a docked bar within its dock', () => {
    // Not measured: how far along its edge a bar can dock.
    expect(
      getReleasedBarPlace('toolBox', DOCKS.toolBox, 400, {
        box: { x: 3, y: 300, width: 59, height: 271 },
        docks: true,
      }),
    ).toEqual({ docked: true, offset: 129 });
  });
});

describe('getBarOutline with Ctrl', () => {
  test('shows the window of a docked bar with Ctrl pressed during the drag', () => {
    // Measured: the docked tool box pressed at (4, 200), moved by (5, 1),
    // with Ctrl pressed: the thick outline at (5, 25).
    const outline = getBarOutline(
      {
        bar: 'toolBox',
        dock: DOCKS.toolBox,
        place: DOCKED,
        pointer: { x: 4, y: 200 },
      },
      { x: 9, y: 201 },
      true,
    );
    expect(outline).toEqual({
      box: { x: 5, y: 25, width: 65, height: 293 },
      docks: false,
    });
  });
});

describe('keepBarReachable', () => {
  // Not measured: the application's own rule for a page that is smaller than
  // the places of the bars. The page here is 1100 by 713 pixels.
  const PAGE = { width: 1100, height: 713 };
  test.each`
    case                              | bar           | place                                 | room   | kept
    ${'a window on the page'}         | ${'toolBox'}  | ${{ docked: false, x: 296, y: 124 }}  | ${0}   | ${{ docked: false, x: 296, y: 124 }}
    ${'its frame past the left'}      | ${'toolBox'}  | ${{ docked: false, x: -4, y: 124 }}   | ${0}   | ${{ docked: false, x: -4, y: 124 }}
    ${'its title past the left'}      | ${'toolBox'}  | ${{ docked: false, x: -50, y: 124 }}  | ${0}   | ${{ docked: false, x: -38, y: 124 }}
    ${'its close button past right'}  | ${'toolBox'}  | ${{ docked: false, x: 1245, y: 124 }} | ${0}   | ${{ docked: false, x: 1041, y: 124 }}
    ${'its title above the page'}     | ${'toolBox'}  | ${{ docked: false, x: 270, y: -287 }} | ${0}   | ${{ docked: false, x: 270, y: -4 }}
    ${'its title below the page'}     | ${'colorBox'} | ${{ docked: false, x: 500, y: 786 }}  | ${0}   | ${{ docked: false, x: 500, y: 694 }}
    ${'the colours past the right'}   | ${'colorBox'} | ${{ docked: false, x: 1000, y: -65 }} | ${0}   | ${{ docked: false, x: 843, y: -4 }}
    ${'a docked bar within its dock'} | ${'toolBox'}  | ${{ docked: true, offset: 100 }}      | ${400} | ${{ docked: true, offset: 100 }}
    ${'a docked bar past its dock'}   | ${'toolBox'}  | ${{ docked: true, offset: 350 }}      | ${300} | ${{ docked: true, offset: 29 }}
    ${'a dock too short for a bar'}   | ${'colorBox'} | ${{ docked: true, offset: 40 }}       | ${200} | ${{ docked: true, offset: 0 }}
    ${'colours within their dock'}    | ${'colorBox'} | ${{ docked: true, offset: 100 }}      | ${300} | ${{ docked: true, offset: 43 }}
  `(
    'keeps $case',
    ({
      bar,
      place,
      room,
      kept,
    }: {
      bar: Bar;
      place: BarPlace;
      room: number;
      kept: BarPlace;
    }) => {
      expect(keepBarReachable(bar, place, room, PAGE)).toEqual(kept);
    },
  );
});
