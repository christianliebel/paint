import {
  BASIC_COLORS,
  DEFAULT_CUSTOM_COLORS,
  DEFAULT_PALETTE,
} from '../data/colors';
import { createDrawingContext } from '../data/drawing-context';
import type { DrawingContext } from '../models/drawing-context';
import {
  applyEditedColor,
  CELL_ROWS,
  choosesLetterHere,
  findStartCells,
  getCellOffset,
  getEditColorsRequest,
  isFocusCornerDot,
  getNextCustomCell,
  moveCellFocus,
  rgbToHex,
} from './edit-colors';

describe('BASIC_COLORS', () => {
  // Measured in Windows 95 Paint: the numbers of the six fields after a
  // click on each cell, and the cells' pixels on a screen of True Color.
  test.each([
    [0, '#FF8080'],
    [8, '#FF0000'],
    [19, '#008080'],
    [38, '#400040'],
    [40, '#000000'],
    [45, '#C0C0C0'],
    [46, '#400040'],
    [47, '#FFFFFF'],
  ])('cell %i is %s', (index, color) => {
    expect(BASIC_COLORS[index]).toBe(color);
  });

  test('holds the 48 colors row by row', () => {
    // Measured in Windows 95 Paint: the table of the six fields, Red, Green
    // and Blue of each cell, rows from the top, columns from the left.
    const rows = [
      'FF8080 FFFF80 80FF80 00FF80 80FFFF 0080FF FF80C0 FF80FF',
      'FF0000 FFFF00 80FF00 00FF40 00FFFF 0080C0 8080C0 FF00FF',
      '804040 FF8040 00FF00 008080 004080 8080FF 800040 FF0080',
      '800000 FF8000 008000 008040 0000FF 0000A0 800080 8000FF',
      '400000 804000 004000 004040 000080 000040 400040 400080',
      '000000 808000 808040 808080 408080 C0C0C0 400040 FFFFFF',
    ];
    expect(BASIC_COLORS.map((color) => color.slice(1))).toEqual(
      rows.join(' ').split(' '),
    );
  });

  test('has 8 columns of 6 rows, and 16 white custom colors', () => {
    expect(BASIC_COLORS).toHaveLength(48);
    expect(DEFAULT_CUSTOM_COLORS).toEqual(Array(16).fill('#FFFFFF'));
  });
});

describe('getCellOffset', () => {
  // Measured in Windows 95 Paint: basic cell (c, r) at x 19 + 25 c, y 90 +
  // 22 r, custom cell at x 19 + 25 c, y 256 + 22 r.
  test.each([
    [0, { x: 0, y: 0 }],
    [1, { x: 25, y: 0 }],
    [7, { x: 175, y: 0 }],
    [8, { x: 0, y: 22 }],
    [19, { x: 75, y: 44 }],
    [47, { x: 175, y: 110 }],
  ])('cell %i', (index, offset) => {
    expect(getCellOffset(index)).toEqual(offset);
  });
});

describe('isFocusCornerDot', () => {
  // Measured in Windows 95 Paint: basic cells 1, 19 and 40, custom cell 0.
  test.each([
    [0, true],
    [1, false],
    [19, false],
    [40, true],
  ])('cell %i: %p', (index, dot) => {
    expect(isFocusCornerDot(index)).toBe(dot);
  });
});

describe('findStartCells', () => {
  const custom = [...DEFAULT_CUSTOM_COLORS];
  custom[1] = '#0AC81E';

  // Measured in Windows 95 Paint on a screen of True Color.
  test.each([
    ['black', '#000000', 'basic', 40, { basic: 40, custom: 0 }],
    ['red', '#FF0000', 'basic', 8, { basic: 8, custom: 0 }],
    ['008080 written as rgb()', 'rgb(0 128 128)', 'basic', 19],
    ['a custom color', 'rgb(10 200 30)', 'custom', 1, { basic: 0, custom: 1 }],
    ['a color that no cell holds', '#6496C8', 'basic', 0],
  ])(
    '%s',
    (_case, color, group, index, focus = { basic: index, custom: 0 }) => {
      expect(findStartCells(color, BASIC_COLORS, custom)).toEqual({
        chosen: { group, index },
        focus,
      });
    },
  );

  // Not measured: a color in cell 0 of either group; it is found as any
  // other cell.
  test.each([
    ['basic cell 0', '#FF8080', DEFAULT_CUSTOM_COLORS, 'basic'],
    ['custom cell 0', '#0AC81E', ['#0AC81E'], 'custom'],
  ] as const)('finds %s', (_case, color, customColors, group) => {
    expect(findStartCells(color, BASIC_COLORS, customColors)).toEqual({
      chosen: { group, index: 0 },
      focus: { basic: 0, custom: 0 },
    });
  });

  test('takes 10,200,30 as no cell holds it with white custom colors', () => {
    // Measured in Windows 95 Paint: basic cell 0 had both marks.
    expect(
      findStartCells('#0AC81E', BASIC_COLORS, DEFAULT_CUSTOM_COLORS).chosen,
    ).toEqual({ group: 'basic', index: 0 });
  });

  test('takes the first of two basic cells (Not measured)', () => {
    expect(
      findStartCells('#400040', BASIC_COLORS, DEFAULT_CUSTOM_COLORS).chosen,
    ).toEqual({ group: 'basic', index: 38 });
  });
});

describe('moveCellFocus', () => {
  const { basic, custom } = CELL_ROWS;

  // Measured in Windows 95 Paint, from basic cell 40 and custom cell 0.
  test.each([
    [40, 'ArrowRight', basic, 41],
    [46, 'ArrowRight', basic, 47],
    [47, 'ArrowRight', basic, 47],
    [47, 'ArrowLeft', basic, 46],
    [46, 'ArrowDown', basic, 46],
    [46, 'ArrowUp', basic, 38],
    [38, 'Home', basic, 0],
    [0, 'End', basic, 47],
    [0, 'ArrowLeft', basic, 0],
    [0, 'ArrowUp', basic, 0],
    [0, 'ArrowRight', custom, 1],
    [1, 'ArrowDown', custom, 9],
    [9, 'ArrowDown', custom, 9],
    [9, 'ArrowUp', custom, 1],
    [1, 'ArrowUp', custom, 1],
    [7, 'ArrowRight', custom, 7],
  ])('from %i, %s with %i rows: %i', (index, key, rows, expected) => {
    expect(moveCellFocus(index, key, rows)).toBe(expected);
  });

  test('goes to the last custom cell with End (Not measured)', () => {
    expect(moveCellFocus(3, 'End', custom)).toBe(15);
  });

  test.each(['PageDown', 'a', 'Tab'])('leaves %s alone', (key) => {
    expect(moveCellFocus(3, key, basic)).toBeUndefined();
  });
});

function createContext(): DrawingContext {
  const drawingContext = createDrawingContext();
  drawingContext.colors = { primary: '#FF0000', secondary: '#008080' };
  drawingContext.selectedPaletteIndex = 16;
  return drawingContext;
}

describe('getEditColorsRequest', () => {
  // Measured in Windows 95 Paint.
  test('by the menu: the primary color and the last left-clicked well', () => {
    const drawingContext = createContext();
    drawingContext.colors.primary = 'rgb(0 128 128)';

    expect(getEditColorsRequest(drawingContext, 'menu')).toEqual({
      color: 'rgb(0 128 128)',
      well: 16,
      slot: 'primary',
    });
  });

  test('by a double click: the well and the primary color', () => {
    expect(getEditColorsRequest(createContext(), 'left', 5)).toEqual({
      color: '#008080',
      well: 5,
      slot: 'primary',
    });
  });

  test('by two right clicks: the well and the secondary color', () => {
    expect(getEditColorsRequest(createContext(), 'right', 5)).toEqual({
      color: '#008080',
      well: 5,
      slot: 'secondary',
    });
  });
});

describe('applyEditedColor', () => {
  // Measured in Windows 95 Paint on a screen of True Color.
  test('changes the well and the primary color', () => {
    const drawingContext = createContext();

    applyEditedColor(
      drawingContext,
      getEditColorsRequest(drawingContext, 'menu'),
      '#0AC81E',
    );

    expect(drawingContext.palette[16]).toBe('#0AC81E');
    expect(drawingContext.colors).toEqual({
      primary: '#0AC81E',
      secondary: '#008080',
    });
    expect(drawingContext.document.dirty).toBe(false);
    expect(
      drawingContext.palette.filter((c, i) => c !== DEFAULT_PALETTE[i]),
    ).toHaveLength(1);
  });

  test('changes the well and the secondary color after right clicks', () => {
    const drawingContext = createContext();

    applyEditedColor(
      drawingContext,
      getEditColorsRequest(drawingContext, 'right', 7),
      '#3C5A78',
    );

    expect(drawingContext.palette[7]).toBe('#3C5A78');
    expect(drawingContext.colors).toEqual({
      primary: '#FF0000',
      secondary: '#3C5A78',
    });
  });

  // Measured in Windows 95 Paint on a screen of True Color: in black and
  // white, Edit Colors opened again on the well started with 76,76,76 after
  // 255,0,0; the primary color filled the pattern of 255,0,0 itself.
  test('gives the well the grey of the color in black and white', () => {
    const drawingContext = createContext();
    drawingContext.blackAndWhite = true;
    drawingContext.colors.primary = '#000000';

    applyEditedColor(
      drawingContext,
      getEditColorsRequest(drawingContext, 'left', 3),
      '#FF0000',
    );

    expect(drawingContext.palette[3]).toBe('#4C4C4C');
    expect(drawingContext.colors.primary).toBe('#FF0000');
  });

  test('lets a floating stretched box draw its white again', () => {
    // As for any new secondary color, see chooseSecondaryColor(). Not
    // measured after Edit Colors.
    const drawingContext = createContext();
    drawingContext.selection = {
      leftOutLight: true,
    } as unknown as DrawingContext['selection'];

    applyEditedColor(
      drawingContext,
      getEditColorsRequest(drawingContext, 'right', 7),
      '#3C5A78',
    );

    expect(drawingContext.selection?.leftOutLight).toBeUndefined();
  });
});

describe('rgbToHex', () => {
  // Measured in Windows 95 Paint at True Color: the wells showed 0AC81E and
  // C89664 after 10,200,30 and 200,150,100.
  test.each([
    [{ r: 10, g: 200, b: 30 }, '#0AC81E'],
    [{ r: 200, g: 150, b: 100 }, '#C89664'],
    [{ r: 0, g: 0, b: 0 }, '#000000'],
  ])('writes %o as %s', (rgb, hex) => {
    expect(rgbToHex(rgb)).toBe(hex);
  });
});

describe('getNextCustomCell', () => {
  test('fills the custom cells column by column', () => {
    // Measured in Windows 95 Paint: 17 colors added in one opening.
    const cells = [0];
    for (let i = 1; i < 17; i++) {
      cells.push(getNextCustomCell(cells[i - 1]));
    }
    expect(cells).toEqual([
      0, 8, 1, 9, 2, 10, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15, 0,
    ]);
  });

  test('goes on below a cell that was clicked', () => {
    // Measured in Windows 95 Paint: after a click on cell 5, 5 and then 13.
    expect(getNextCustomCell(5)).toBe(13);
  });
});

describe('choosesLetterHere', () => {
  // Measured in Windows 95 Paint: D, C, E and A alone did nothing with the
  // focus on the basic colors. Not measured: a letter alone on a push
  // button, which chooses here.
  test.each([
    [false, true, false],
    [true, true, true],
    [false, false, true],
    [true, false, true],
  ])('Alt %p, on the cells %p: %p', (altKey, onCells, chooses) => {
    expect(choosesLetterHere({ altKey }, onCells)).toBe(chooses);
  });
});
