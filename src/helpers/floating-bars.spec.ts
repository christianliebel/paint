import {
  type Bar,
  type BarDocks,
  type BarDragStart,
  type BarOutline,
  type BarPlace,
  type DockSide,
  FIRST_BAR_PLACES,
  getBarOfSide,
  getBarOutline,
  getDockedOutline,
  getFloatingWindow,
  getReleasedBarPlace,
  isInBarDragArea,
  keepBarReachable,
} from './floating-bars';

// The cases are readings of Windows 95 Paint on its screen of 800 by 600
// pixels: the tool box's column begins at (4, 42) at the left and at
// (739, 42) at the right, and takes the rows 42 to 495 (with the line above
// the colour box's row, as the application lays it out); the colour box's
// row begins at (4, 494) at the bottom and at (4, 42) at the top, and is as
// wide as the screen less the columns 0 to 3 and 796 to 799.
const DOCKS: BarDocks = {
  left: { corner: { x: 4, y: 42 }, room: 454 },
  right: { corner: { x: 739, y: 42 }, room: 454 },
  bottom: { corner: { x: 4, y: 494 }, room: 792 },
  top: { corner: { x: 4, y: 42 }, room: 792 },
};
const docked = (side: DockSide, offset = 0): BarPlace => ({
  docked: true,
  side,
  offset,
});
const floating = (x: number, y: number): BarPlace => ({
  docked: false,
  x,
  y,
});
const start = (
  bar: Bar,
  place: BarPlace,
  x: number,
  y: number,
): BarDragStart => ({ bar, docks: DOCKS, place, pointer: { x, y } });
const TOOLS = floating(296, 124);
const COLORS = floating(200, 276);

describe('getDockedOutline', () => {
  test.each`
    side        | x      | y      | offset | box
    ${'left'}   | ${4}   | ${42}  | ${0}   | ${[3, 43, 59, 271]}
    ${'bottom'} | ${4}   | ${494} | ${0}   | ${[3, 495, 257, 49]}
    ${'left'}   | ${4}   | ${42}  | ${93}  | ${[3, 136, 59, 271]}
    ${'bottom'} | ${4}   | ${494} | ${200} | ${[203, 495, 257, 49]}
    ${'right'}  | ${739} | ${42}  | ${0}   | ${[738, 43, 59, 271]}
    ${'top'}    | ${4}   | ${42}  | ${200} | ${[203, 43, 257, 49]}
    ${'top'}    | ${4}   | ${42}  | ${100} | ${[103, 43, 257, 49]}
    ${'left'}   | ${4}   | ${91}  | ${0}   | ${[3, 92, 59, 271]}
  `(
    'gives the outline docked $offset pixels along the $side',
    ({ side, x, y, offset, box }) => {
      // Measured: the outlines at the presses of the docked bars, the last
      // one below the colour box docked at the top.
      const outline = getDockedOutline(side, { x, y }, offset);
      expect([outline.x, outline.y, outline.width, outline.height]).toEqual(
        box,
      );
    },
  );
});

describe('getBarOfSide', () => {
  test('gives the tool box the left and the right, the colour box the rest', () => {
    // Measured: the tool box docked at the left and the right only, the
    // colour box at the bottom and the top only.
    expect(
      (['left', 'right', 'top', 'bottom'] as const).map(getBarOfSide),
    ).toEqual(['toolBox', 'toolBox', 'colorBox', 'colorBox']);
    expect(FIRST_BAR_PLACES.toolBox).toEqual(docked('left'));
    expect(FIRST_BAR_PLACES.colorBox).toEqual(docked('bottom'));
  });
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
    bar           | side        | x      | y      | takes
    ${'toolBox'}  | ${'left'}   | ${4}   | ${200} | ${true}
    ${'toolBox'}  | ${'left'}   | ${59}  | ${242} | ${true}
    ${'toolBox'}  | ${'left'}   | ${4}   | ${44}  | ${true}
    ${'toolBox'}  | ${'left'}   | ${30}  | ${314} | ${true}
    ${'toolBox'}  | ${'left'}   | ${3}   | ${242} | ${false}
    ${'toolBox'}  | ${'left'}   | ${60}  | ${242} | ${false}
    ${'toolBox'}  | ${'left'}   | ${4}   | ${43}  | ${false}
    ${'toolBox'}  | ${'left'}   | ${30}  | ${315} | ${false}
    ${'toolBox'}  | ${'right'}  | ${740} | ${200} | ${true}
    ${'toolBox'}  | ${'right'}  | ${795} | ${200} | ${true}
    ${'toolBox'}  | ${'right'}  | ${739} | ${200} | ${false}
    ${'toolBox'}  | ${'right'}  | ${796} | ${200} | ${false}
    ${'toolBox'}  | ${'right'}  | ${797} | ${200} | ${false}
    ${'toolBox'}  | ${'right'}  | ${741} | ${44}  | ${true}
    ${'toolBox'}  | ${'right'}  | ${741} | ${314} | ${true}
    ${'toolBox'}  | ${'right'}  | ${741} | ${43}  | ${false}
    ${'toolBox'}  | ${'right'}  | ${741} | ${315} | ${false}
    ${'colorBox'} | ${'bottom'} | ${4}   | ${500} | ${true}
    ${'colorBox'} | ${'bottom'} | ${260} | ${500} | ${true}
    ${'colorBox'} | ${'bottom'} | ${100} | ${497} | ${true}
    ${'colorBox'} | ${'bottom'} | ${100} | ${542} | ${true}
    ${'colorBox'} | ${'bottom'} | ${3}   | ${500} | ${false}
    ${'colorBox'} | ${'bottom'} | ${261} | ${500} | ${false}
    ${'colorBox'} | ${'bottom'} | ${100} | ${496} | ${false}
    ${'colorBox'} | ${'bottom'} | ${100} | ${543} | ${false}
    ${'colorBox'} | ${'top'}    | ${4}   | ${88}  | ${true}
    ${'colorBox'} | ${'top'}    | ${260} | ${88}  | ${true}
    ${'colorBox'} | ${'top'}    | ${3}   | ${88}  | ${false}
    ${'colorBox'} | ${'top'}    | ${261} | ${88}  | ${false}
    ${'colorBox'} | ${'top'}    | ${100} | ${44}  | ${true}
    ${'colorBox'} | ${'top'}    | ${100} | ${89}  | ${true}
    ${'colorBox'} | ${'top'}    | ${100} | ${43}  | ${false}
    ${'colorBox'} | ${'top'}    | ${100} | ${90}  | ${false}
  `(
    'a press of the $bar at the $side at ($x, $y) takes it: $takes',
    ({
      bar,
      side,
      x,
      y,
      takes,
    }: {
      bar: Bar;
      side: DockSide;
      x: number;
      y: number;
      takes: boolean;
    }) => {
      // Measured: presses at these points of the screen.
      const outline = getDockedOutline(side, DOCKS[side].corner, 0);
      expect(
        isInBarDragArea(bar, side, { x: x - outline.x, y: y - outline.y }),
      ).toBe(takes);
    },
  );
});

/**
 * Returns an outline as a row of a table: the box and the side it docks at,
 * or `float`.
 */
function describeOutline(outline: BarOutline): unknown[] {
  const { x, y, width, height } = outline.box;
  return [[x, y, width, height], outline.docks ? outline.side : 'float'];
}

describe('getBarOutline', () => {
  const tools = (x: number, y: number) =>
    start('toolBox', docked('left'), x, y);
  const colors = (x: number, y: number) =>
    start('colorBox', docked('bottom'), x, y);

  test.each`
    case                              | from                                              | x      | y      | box                     | dock
    ${'tool box pressed'}             | ${tools(4, 200)}                                  | ${4}   | ${200} | ${[3, 43, 59, 271]}     | ${'left'}
    ${'tool box right by 58'}         | ${tools(4, 200)}                                  | ${62}  | ${200} | ${[61, 43, 59, 271]}    | ${'left'}
    ${'tool box right by 59'}         | ${tools(4, 200)}                                  | ${63}  | ${200} | ${[59, 24, 65, 293]}    | ${'float'}
    ${'tool box down by 269'}         | ${tools(4, 200)}                                  | ${4}   | ${469} | ${[3, 312, 59, 271]}    | ${'left'}
    ${'tool box down by 270'}         | ${tools(4, 200)}                                  | ${4}   | ${470} | ${[0, 294, 65, 293]}    | ${'float'}
    ${'tool box up to row 113'}       | ${tools(4, 312)}                                  | ${4}   | ${112} | ${[3, -157, 59, 271]}   | ${'left'}
    ${'tool box up to row 41'}        | ${tools(4, 312)}                                  | ${4}   | ${40}  | ${[3, -229, 59, 271]}   | ${'left'}
    ${'tool box up to row 40'}        | ${tools(4, 300)}                                  | ${4}   | ${27}  | ${[0, -249, 65, 293]}   | ${'float'}
    ${'tool box up to row 41 again'}  | ${tools(4, 300)}                                  | ${4}   | ${28}  | ${[3, -229, 59, 271]}   | ${'left'}
    ${'right tool box up to row 41'}  | ${start('toolBox', docked('right'), 744, 310)}    | ${744} | ${38}  | ${[738, -229, 59, 271]} | ${'right'}
    ${'right tool box up to row 40'}  | ${start('toolBox', docked('right'), 744, 310)}    | ${744} | ${37}  | ${[735, -249, 65, 293]} | ${'float'}
    ${'tool box up to row 37'}        | ${tools(4, 312)}                                  | ${4}   | ${36}  | ${[0, -252, 65, 293]}   | ${'float'}
    ${'tool box up to row 23'}        | ${tools(4, 312)}                                  | ${4}   | ${22}  | ${[0, -266, 65, 293]}   | ${'float'}
    ${'tool box taken off'}           | ${tools(4, 200)}                                  | ${300} | ${300} | ${[296, 124, 65, 293]}  | ${'float'}
    ${'tool box to column 736'}       | ${tools(4, 200)}                                  | ${737} | ${200} | ${[733, 24, 65, 293]}   | ${'float'}
    ${'tool box to column 737'}       | ${tools(4, 200)}                                  | ${738} | ${200} | ${[737, 43, 59, 271]}   | ${'right'}
    ${'tool box to column 797'}       | ${tools(4, 200)}                                  | ${798} | ${200} | ${[797, 43, 59, 271]}   | ${'right'}
    ${'tool box to column 798'}       | ${tools(4, 200)}                                  | ${799} | ${200} | ${[795, 24, 65, 293]}   | ${'float'}
    ${'right tool box left by 58'}    | ${start('toolBox', docked('right'), 770, 243)}    | ${712} | ${243} | ${[680, 43, 59, 271]}   | ${'right'}
    ${'right tool box left by 59'}    | ${start('toolBox', docked('right'), 770, 243)}    | ${711} | ${243} | ${[676, 24, 65, 293]}   | ${'float'}
    ${'right tool box to the left'}   | ${start('toolBox', docked('right'), 770, 243)}    | ${35}  | ${243} | ${[3, 43, 59, 271]}     | ${'left'}
    ${'colour box up by 48'}          | ${colors(100, 500)}                               | ${100} | ${452} | ${[3, 447, 257, 49]}    | ${'bottom'}
    ${'colour box up by 49'}          | ${colors(100, 500)}                               | ${100} | ${451} | ${[0, 427, 263, 71]}    | ${'float'}
    ${'colour box up by 50'}          | ${colors(100, 500)}                               | ${100} | ${450} | ${[0, 426, 263, 71]}    | ${'float'}
    ${'colour box taken off'}         | ${colors(100, 500)}                               | ${300} | ${300} | ${[200, 276, 263, 71]}  | ${'float'}
    ${'colour box to row 43'}         | ${colors(100, 500)}                               | ${300} | ${48}  | ${[203, 43, 257, 49]}   | ${'top'}
    ${'colour box to row 44'}         | ${colors(100, 500)}                               | ${300} | ${49}  | ${[200, 25, 263, 71]}   | ${'float'}
    ${'colour box over the title'}    | ${colors(100, 500)}                               | ${300} | ${0}   | ${[203, -5, 257, 49]}   | ${'top'}
    ${'top colours along the top'}    | ${start('colorBox', docked('top', 200), 300, 46)} | ${200} | ${46}  | ${[103, 43, 257, 49]}   | ${'top'}
    ${'top colours down by 48'}       | ${start('colorBox', docked('top', 100), 200, 46)} | ${200} | ${94}  | ${[103, 91, 257, 49]}   | ${'top'}
    ${'top colours down by 49'}       | ${start('colorBox', docked('top', 100), 200, 46)} | ${200} | ${95}  | ${[100, 73, 263, 71]}   | ${'float'}
    ${'top colours to the bottom'}    | ${start('colorBox', docked('top', 200), 300, 46)} | ${300} | ${498} | ${[200, 476, 263, 71]}  | ${'float'}
    ${'tools to column 5'}            | ${start('toolBox', TOOLS, 320, 135)}              | ${26}  | ${135} | ${[5, 136, 59, 271]}    | ${'left'}
    ${'tools to column 6'}            | ${start('toolBox', TOOLS, 320, 135)}              | ${27}  | ${135} | ${[3, 124, 65, 293]}    | ${'float'}
    ${'tools past the edge'}          | ${start('toolBox', TOOLS, 320, 135)}              | ${20}  | ${135} | ${[-1, 136, 59, 271]}   | ${'left'}
    ${'tools to row 496'}             | ${start('toolBox', TOOLS, 320, 135)}              | ${20}  | ${495} | ${[-1, 496, 59, 271]}   | ${'left'}
    ${'tools to row 497'}             | ${start('toolBox', TOOLS, 320, 135)}              | ${20}  | ${496} | ${[-4, 485, 65, 293]}   | ${'float'}
    ${'tools to column 736'}          | ${start('toolBox', TOOLS, 320, 135)}              | ${757} | ${135} | ${[733, 124, 65, 293]}  | ${'float'}
    ${'tools to column 737'}          | ${start('toolBox', TOOLS, 320, 135)}              | ${758} | ${135} | ${[737, 136, 59, 271]}  | ${'right'}
    ${'tools right to row 496'}       | ${start('toolBox', TOOLS, 320, 135)}              | ${770} | ${495} | ${[749, 496, 59, 271]}  | ${'right'}
    ${'tools right to row 497'}       | ${start('toolBox', TOOLS, 320, 135)}              | ${770} | ${496} | ${[746, 485, 65, 293]}  | ${'float'}
    ${'tools moved by the title'}     | ${start('toolBox', TOOLS, 320, 135)}              | ${200} | ${135} | ${[176, 124, 65, 293]}  | ${'float'}
    ${'tools by the free area'}       | ${start('toolBox', TOOLS, 320, 412)}              | ${20}  | ${412} | ${[-1, 143, 59, 271]}   | ${'left'}
    ${'tools free area to the right'} | ${start('toolBox', TOOLS, 320, 412)}              | ${770} | ${200} | ${[749, -69, 59, 271]}  | ${'right'}
    ${'tools by the left frame'}      | ${start('toolBox', TOOLS, 297, 270)}              | ${2}   | ${270} | ${[3, 143, 59, 271]}    | ${'left'}
    ${'tools by the top frame'}       | ${start('toolBox', TOOLS, 328, 125)}              | ${20}  | ${125} | ${[-9, 126, 59, 271]}   | ${'left'}
    ${'tools by the bottom frame'}    | ${start('toolBox', TOOLS, 328, 415)}              | ${20}  | ${415} | ${[-9, 143, 59, 271]}   | ${'left'}
    ${'tools by the right frame'}     | ${start('toolBox', TOOLS, 359, 270)}              | ${770} | ${270} | ${[707, 124, 65, 293]}  | ${'float'}
    ${'colours to bottom 543'}        | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${494} | ${[200, 483, 263, 71]}  | ${'float'}
    ${'colours to bottom 544'}        | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${495} | ${[203, 496, 257, 49]}  | ${'bottom'}
    ${'colours to bottom 545'}        | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${496} | ${[203, 497, 257, 49]}  | ${'bottom'}
    ${'colours to top 545'}           | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${544} | ${[203, 545, 257, 49]}  | ${'bottom'}
    ${'colours to top 546'}           | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${545} | ${[203, 546, 257, 49]}  | ${'bottom'}
    ${'colours to top 547'}           | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${546} | ${[200, 535, 263, 71]}  | ${'float'}
    ${'colours to row 43'}            | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${42}  | ${[203, 43, 257, 49]}   | ${'top'}
    ${'colours to row 44'}            | ${start('colorBox', COLORS, 300, 287)}            | ${300} | ${43}  | ${[200, 32, 263, 71]}   | ${'float'}
    ${'colour cells to bottom 543'}   | ${start('colorBox', COLORS, 300, 301)}            | ${300} | ${501} | ${[200, 476, 263, 71]}  | ${'float'}
    ${'colour cells to bottom 544'}   | ${start('colorBox', COLORS, 300, 301)}            | ${300} | ${502} | ${[203, 496, 257, 49]}  | ${'bottom'}
    ${'colour cells to top 546'}      | ${start('colorBox', COLORS, 300, 301)}            | ${300} | ${552} | ${[203, 546, 257, 49]}  | ${'bottom'}
    ${'colour cells to top 547'}      | ${start('colorBox', COLORS, 300, 301)}            | ${300} | ${553} | ${[200, 528, 263, 71]}  | ${'float'}
    ${'colour cells to row 43'}       | ${start('colorBox', COLORS, 300, 301)}            | ${300} | ${49}  | ${[203, 43, 257, 49]}   | ${'top'}
    ${'colour cells to row 44'}       | ${start('colorBox', COLORS, 300, 301)}            | ${300} | ${50}  | ${[200, 25, 263, 71]}   | ${'float'}
  `('$case', ({ from, x, y, box, dock }) => {
    // Measured: the outlines of these drags, read from the screen (at the
    // screen's edges and over the title bar as far as they showed).
    expect(describeOutline(getBarOutline(from, { x, y }, false))).toEqual([
      box,
      dock,
    ]);
  });

  test('shows the window with the Ctrl key pressed during the drag', () => {
    // Measured: Ctrl pressed while the floating tool box's thin outline
    // showed at the left edge turned it into the thick one.
    expect(
      getBarOutline(start('toolBox', TOOLS, 320, 135), { x: 20, y: 136 }, true),
    ).toEqual({ box: { x: -4, y: 125, width: 65, height: 293 }, docks: false });
  });

  test('shows the window of a docked bar with Ctrl pressed during the drag', () => {
    // Measured: the docked tool box pressed at (4, 200), moved by (5, 1),
    // with Ctrl pressed: the thick outline at (5, 25).
    expect(getBarOutline(tools(4, 200), { x: 9, y: 201 }, true)).toEqual({
      box: { x: 5, y: 25, width: 65, height: 293 },
      docks: false,
    });
  });
});

describe('getReleasedBarPlace', () => {
  test.each`
    side        | box                    | place
    ${'left'}   | ${[5, 136, 59, 271]}   | ${docked('left', 93)}
    ${'bottom'} | ${[203, 497, 257, 49]} | ${docked('bottom', 200)}
    ${'left'}   | ${[3, 36, 59, 271]}    | ${docked('left')}
    ${'bottom'} | ${[-47, 495, 257, 49]} | ${docked('bottom')}
    ${'right'}  | ${[737, 43, 59, 271]}  | ${docked('right')}
    ${'right'}  | ${[738, 93, 59, 271]}  | ${docked('right', 50)}
    ${'right'}  | ${[738, -7, 59, 271]}  | ${docked('right')}
    ${'top'}    | ${[203, 43, 257, 49]}  | ${docked('top', 200)}
    ${'top'}    | ${[103, 43, 257, 49]}  | ${docked('top', 100)}
    ${'float'}  | ${[296, 124, 65, 293]} | ${floating(296, 124)}
  `(
    'puts the bar where the outline $box was',
    ({ side, box: [x, y, width, height], place }) => {
      // Measured: the places after these releases.
      const box = { x, y, width, height };
      const outline: BarOutline =
        side === 'float' ? { box, docks: false } : { box, docks: true, side };
      expect(getReleasedBarPlace(DOCKS, outline)).toEqual(place);
    },
  );

  test('keeps a docked bar within its dock', () => {
    // Not measured: the application's own rule; Windows 95 Paint docked the
    // tool box with its outline's top at row 496, hidden behind the colour
    // box.
    expect(
      getReleasedBarPlace(DOCKS, {
        box: { x: -1, y: 496, width: 59, height: 271 },
        docks: true,
        side: 'left',
      }),
    ).toEqual(docked('left', 183));
  });
});

describe('keepBarReachable', () => {
  // Not measured: the application's own rule for a page that is smaller than
  // the places of the bars. The page here is 1100 by 713 pixels.
  const PAGE = { width: 1100, height: 713 };
  test.each`
    case                              | bar           | place                   | room   | kept
    ${'a window on the page'}         | ${'toolBox'}  | ${floating(296, 124)}   | ${0}   | ${floating(296, 124)}
    ${'its frame past the left'}      | ${'toolBox'}  | ${floating(-4, 124)}    | ${0}   | ${floating(-4, 124)}
    ${'its title past the left'}      | ${'toolBox'}  | ${floating(-50, 124)}   | ${0}   | ${floating(-38, 124)}
    ${'its close button past right'}  | ${'toolBox'}  | ${floating(1245, 124)}  | ${0}   | ${floating(1041, 124)}
    ${'its title above the page'}     | ${'toolBox'}  | ${floating(270, -287)}  | ${0}   | ${floating(270, -4)}
    ${'its title below the page'}     | ${'colorBox'} | ${floating(500, 786)}   | ${0}   | ${floating(500, 694)}
    ${'the colours past the right'}   | ${'colorBox'} | ${floating(1000, -65)}  | ${0}   | ${floating(843, -4)}
    ${'a docked bar within its dock'} | ${'toolBox'}  | ${docked('left', 100)}  | ${400} | ${docked('left', 100)}
    ${'a docked bar past its dock'}   | ${'toolBox'}  | ${docked('right', 350)} | ${300} | ${docked('right', 29)}
    ${'a dock too short for a bar'}   | ${'colorBox'} | ${docked('bottom', 40)} | ${200} | ${docked('bottom')}
    ${'colours within their dock'}    | ${'colorBox'} | ${docked('top', 100)}   | ${300} | ${docked('top', 43)}
  `('keeps $case', ({ bar, place, room, kept }) => {
    expect(keepBarReachable(bar, place, room, PAGE)).toEqual(kept);
  });

  // Not measured: the application's own rule for a page that embeds the
  // application, whose part of the view, 600 by 500 pixels at (150, 94),
  // stands for the page. "<bar> <x y> <kept x y>".
  test.each([
    'toolBox 296 124 296 124',
    'toolBox 50 124 112 124',
    'toolBox 1245 124 691 124',
    'toolBox 270 -287 270 90',
    'colorBox 500 786 493 575',
    'colorBox 1000 -65 493 90',
  ])('keeps a window in a room "%s"', (row) => {
    const [bar, ...numbers] = row.split(' ');
    const [x, y, keptX, keptY] = numbers.map(Number);
    const room = { x: 150, y: 94, width: 600, height: 500 };
    expect(
      keepBarReachable(bar as 'toolBox' | 'colorBox', floating(x, y), 0, room),
    ).toEqual(floating(keptX, keptY));
  });
});
