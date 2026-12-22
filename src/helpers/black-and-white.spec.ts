import { DEFAULT_PALETTE } from '../data/colors';
import {
  becomesWhite,
  BLACK_AND_WHITE_PALETTE,
  convertToBlackAndWhite,
  getBlackAndWhitePalette,
  getBlackOrWhite,
  getFramedPatternPath,
  getLineColor,
  getPatternLevel,
  getPixelColor,
  isPatternBlack,
  parseColor,
  stampLetters,
} from './black-and-white';

/**
 * Measured in Windows 95 Paint, in black and white: a color, and the pattern
 * a filled rectangle of that color had, as eight rows of eight pixels in
 * hexadecimal (a set bit is a black pixel, the highest bit the leftmost
 * pixel), the rows and columns counted from the picture's upper left corner.
 * The first 28 are the wells of the color box, the others were typed into
 * Edit Colors.
 */
const READINGS = `
  0,0,0 ffffffffffffffff; 9,9,9 7ffffffff7ffffff; 18,18,18 77ffffff77ffffff
  27,27,27 77ffddff77fffdff; 37,37,37 57ffddff77ffddff; 46,46,46 55ffddff75ffddff
  55,55,55 55ff5dff55ffd5ff; 63,63,63 77dd77dd77dd77dd; 73,73,73 55bf55ff55fb55ff
  82,82,82 55bb55ff55bb55ff; 92,92,92 55bb55ee55bb55fe; 101,101,101 55ab55ee55bb55ee
  110,110,110 55aa55ee55ba55ee; 119,119,119 55aa55ae55aa55ea; 255,255,255 0000000000000000
  250,250,250 0000000800000080; 242,242,242 0000008800000088; 212,212,212 0022008a002200aa
  201,201,201 002a00aa00a200aa; 191,191,191 2288228822882288; 182,182,182 00aa04aa00aa44aa
  159,159,159 11aa44aa11aa44aa; 128,128,128 55aa55aa55aa55aa; 173,173,173 00aa44aa10aa44aa
  164,164,164 01aa44aa11aa44aa; 155,155,155 11aa44aa11aa54aa; 146,146,146 11aa55aa11aa55aa
  137,137,137 15aa55aa51aa55aa; 3,3,3 7fffffffffffffff; 11,11,11 77fffffff7ffffff
  19,19,19 77ffdfff77ffffff; 23,23,23 77ffdfff77fffdff; 31,31,31 77ffddff77ffddff
  39,39,39 57ffddff75ffddff; 47,47,47 55ffddff55ffddff; 51,51,51 55ff5dff55ffddff
  59,59,59 55ff55ff55ffd5ff; 67,67,67 55bf55ff55ff55ff; 75,75,75 55bb55ff55fb55ff
  83,83,83 55bb55ef55bb55ff; 87,87,87 55bb55ef55bb55fe; 95,95,95 55bb55ee55bb55ee
  103,103,103 55ab55ee55ba55ee; 111,111,111 55aa55ee55aa55ee; 115,115,115 55aa55ae55aa55ee
  123,123,123 55aa55aa55aa55ea; 131,131,131 15aa55aa55aa55aa; 139,139,139 11aa55aa51aa55aa
  147,147,147 11aa45aa11aa55aa; 151,151,151 11aa45aa11aa54aa; 167,167,167 01aa44aa10aa44aa
  175,175,175 00aa44aa00aa44aa; 183,183,183 00aa04aa00aa40aa; 187,187,187 00aa00aa00aa40aa
  195,195,195 002a00aa00aa00aa; 203,203,203 002200aa00a200aa; 207,207,207 002200aa002200aa
  215,215,215 0022008a002200a8; 219,219,219 00220088002200a8; 223,223,223 0022008800220088
  227,227,227 0002008800220088; 231,231,231 0002008800200088; 235,235,235 0000008800200088
  243,243,243 0000000800000088; 251,251,251 0000000000000080; 62,62,62 55ff55ff55ffd5ff
  190,190,190 00aa00aa00aa40aa; 2,2,2 ffffffffffffffff; 255,0,0 55bb55ff55fb55ff
  0,255,0 11aa45aa11aa55aa; 0,0,255 77ffddff77fffdff; 255,255,0 0022008800220088
  0,255,255 00aa44aa00aa44aa; 255,0,255 55ab55ee55ba55ee; 128,0,0 57ffddff77ffddff
  0,128,0 55bb55ff55fb55ff; 0,0,128 77fffffff7ffffff; 100,150,200 11aa55aa51aa55aa
`;

function parseReadings(): [string, string][] {
  return READINGS.split(/[;\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => entry.split(' ') as [string, string]);
}

/**
 * Returns the pattern of the given color, as in READINGS.
 */
function drawPattern(color: string): string {
  const [r, g, b] = color.split(',').map(Number);
  const level = getPatternLevel({ r, g, b });
  let hex = '';
  for (let y = 0; y < 8; y++) {
    let bits = 0;
    for (let x = 0; x < 8; x++) {
      bits = bits * 2 + (isPatternBlack(level, x, y) ? 1 : 0);
    }
    hex += bits.toString(16).padStart(2, '0');
  }
  return hex;
}

describe('getPatternLevel and isPatternBlack', () => {
  test.each(parseReadings())('draw %s as measured', (color, pattern) => {
    expect(drawPattern(color)).toBe(pattern);
  });

  test('repeat the pattern every eight pixels, also to the left', () => {
    for (const [x, y] of [
      [3, 5],
      [11, 13],
      [-5, -3],
    ]) {
      expect(isPatternBlack(20, x, y)).toBe(isPatternBlack(20, 3, 5));
    }
  });
});

/**
 * Returns the parts of a color written as "rrggbb".
 */
function rgb(hex: string) {
  return parseColor(`#${hex}`) ?? { r: -1, g: -1, b: -1 };
}

const BW = { blackAndWhite: true };
const COLORS = { blackAndWhite: false };

describe('becomesWhite and convertToBlackAndWhite', () => {
  // Measured in Windows 95 Paint: colors of the picture converted to black
  // and white. On a screen of True Color: 808080, 808040, the pairs on both
  // sides of the cut, and colors where 0.30 red + 0.59 green + 0.11 blue
  // gives the other result (0080FF, A060A0, FF00FF, 00FC00, 00FD00). The
  // other colors of the color box were measured on a screen of 256 colors.
  test.each([
    ...'808080 c0c0c0 ffff00 00ff00 00ffff 7f7f7f 00fe00 fe00fe fd00ff 0080fc a05ea0 0080ff a060a0 ff00ff'
      .split(' ')
      .map((c) => [c, true]),
    ...'808040 800000 808000 008000 008080 000080 800080 ff0000 0000ff 7e7e7e 00fd00 fc00ff 0081f8 a05ca0 00fc00'
      .split(' ')
      .map((c) => [c, false]),
  ] as [string, boolean][])('%s becomes white: %p', (color, white) => {
    expect(becomesWhite(rgb(color))).toBe(white);

    const { r, g, b } = rgb(color);
    const data = new Uint8ClampedArray([r, g, b, 255]);
    convertToBlackAndWhite(data);
    expect([...data]).toEqual(white ? [255, 255, 255, 255] : [0, 0, 0, 255]);
  });
});

describe('getBlackOrWhite', () => {
  // Measured in Windows 95 Paint: the primary and the secondary color at the
  // conversion, and what they drew afterwards.
  test.each([
    ['#FF0000', '#000000'],
    ['#FFFF00', '#FFFFFF'],
    ['#808080', '#FFFFFF'],
    ['#0000FF', '#000000'],
    ['rgb(128 128 64)', '#000000'],
    ['rgb(192 192 192)', '#FFFFFF'],
  ])('turns %s into %s', (color, result) => {
    expect(getBlackOrWhite(color)).toBe(result);
  });

  test('leaves a text that is not a color as it is', () => {
    expect(getBlackOrWhite('white')).toBe('white');
  });
});

describe('getLineColor', () => {
  // Measured in Windows 95 Paint: a line of one pixel drawn with each well
  // as the primary color was black for the upper row and the grey 128, and
  // white for the other greys; 6496C8 drew a white outline.
  test.each(
    BLACK_AND_WHITE_PALETTE.map((grey, index) => [
      grey,
      index < 14 || grey === '#808080' ? '#000000' : '#FFFFFF',
    ]),
  )('draws a line of %s in %s', (grey, color) => {
    expect(getLineColor(grey, 1, BW)).toBe(color);
  });

  // Measured in Windows 95 Paint: greys typed into Edit Colors, a line each.
  test.each([
    ['#808080', '#000000'],
    ...[129, 130, 131, 132, 133, 134, 135, 136].map((grey) => [
      `rgb(${grey} ${grey} ${grey})`,
      '#FFFFFF',
    ]),
  ])('draws a line of the typed grey %s in %s', (grey, color) => {
    expect(getLineColor(grey, 1, BW)).toBe(color);
  });

  test('draws a line of 6496C8 in white', () => {
    expect(getLineColor('#6496C8', 1, BW)).toBe('#FFFFFF');
  });

  test('leaves wider lines and colors as they are', () => {
    expect(getLineColor('#525252', 2, BW)).toBe('#525252');
    expect(getLineColor('#525252', 1, COLORS)).toBe('#525252');
    expect(getLineColor('white', 1, BW)).toBe('white');
  });
});

describe('getBlackAndWhitePalette', () => {
  test('gives the wells their greys', () => {
    expect(getBlackAndWhitePalette([...DEFAULT_PALETTE])).toEqual(
      BLACK_AND_WHITE_PALETTE,
    );
  });

  // Measured in Windows 95 Paint: the first well, changed to 8080C0 before,
  // kept that color.
  test('keeps a well that was changed', () => {
    const palette = [...DEFAULT_PALETTE];
    palette[0] = 'rgb(128 128 192)';
    const result = getBlackAndWhitePalette(palette);
    expect(result[0]).toBe('rgb(128 128 192)');
    expect(result.slice(1)).toEqual(BLACK_AND_WHITE_PALETTE.slice(1));
  });

  test('keeps a well that differs in blue only', () => {
    const palette = [...DEFAULT_PALETTE];
    palette[0] = '#000001';
    expect(getBlackAndWhitePalette(palette)[0]).toBe('#000001');
  });

  test('gives a well that a short palette lacks its grey', () => {
    const palette = DEFAULT_PALETTE.slice(0, 27);
    expect(getBlackAndWhitePalette(palette)).toEqual(BLACK_AND_WHITE_PALETTE);
  });

  test('takes a well written another way as unchanged', () => {
    const palette = DEFAULT_PALETTE.map((color) => color.toLowerCase());
    expect(getBlackAndWhitePalette(palette)).toEqual(BLACK_AND_WHITE_PALETTE);
  });
});

describe('getPixelColor', () => {
  test('gives black for a text that is not a color', () => {
    expect(getPixelColor('white', COLORS)(0, 0)).toEqual(rgb('000000'));
  });

  test('gives the color itself in colors', () => {
    expect(getPixelColor('#525252', COLORS)(3, 4)).toEqual(rgb('525252'));
  });

  test('gives the pixels of the pattern in black and white', () => {
    // The level 20 (grey 82): its fourth row is black, its first white at
    // every second pixel.
    const color = getPixelColor('#525252', BW);
    expect(color(5, 3)).toEqual(rgb('000000'));
    expect(color(2, 8)).toEqual(rgb('ffffff'));
    expect(color(3, 8)).toEqual(rgb('000000'));
  });
});

describe('parseColor', () => {
  test.each([
    ['#Ff0080', { r: 255, g: 0, b: 128 }],
    ['#ff008080', undefined],
    ['x#ff0080', undefined],
    ['rgb(1 2 3)', { r: 1, g: 2, b: 3 }],
    ['rgb(1, 2, 3)', { r: 1, g: 2, b: 3 }],
    ['white', undefined],
  ])('reads %s', (text, result) => {
    expect(parseColor(text)).toEqual(result);
  });
});

/**
 * Returns the rows of a path of squares of one pixel, "#" for a black pixel.
 */
function toRows({ path, size }: { path: string; size: number }): string[] {
  const rows = Array.from({ length: size }, () =>
    Array<string>(size).fill('.'),
  );
  for (const [, x, y] of path.matchAll(/M(\d+) (\d+)/g)) {
    rows[Number(y)][Number(x)] = '#';
  }
  return rows.map((row) => row.join(''));
}

describe('getFramedPatternPath', () => {
  // Measured in Windows 95 Paint, in black and white: the second well of the
  // upper row (the grey 9, level 2) inside its black frame, without the
  // frame's upper row and left column, which the well itself draws.
  test('draws a well of the color box', () => {
    expect(toRows(getFramedPatternPath(2, 13, 1))).toEqual(
      [
        '############',
        '############',
        '############',
        '###.#######',
        '############',
        '############',
        '############',
        '#######.####',
        '############',
        '############',
        '############',
        '############',
      ].map((row) => row.padEnd(12, '#')),
    );
  });

  // Measured in Windows 95 Paint: a white well has its frame on all sides.
  test('draws the frame of a white well', () => {
    const rows = toRows(getFramedPatternPath(64, 13, 1));
    expect(rows[0]).toBe('...........#');
    expect(rows[11]).toBe('############');
  });

  // Measured in Windows 95 Paint: the box of the grey 82 (level 20) as the
  // primary color, a black frame around 9 by 9 pixels of its pattern.
  test('draws a box of the indicator', () => {
    expect(toRows(getFramedPatternPath(20, 11, 0))).toEqual([
      '###########',
      '#.###.###.#',
      '##.#.#.#.##',
      '###########',
      '##.#.#.#.##',
      '#.###.###.#',
      '##.#.#.#.##',
      '###########',
      '##.#.#.#.##',
      '#.###.###.#',
      '###########',
    ]);
  });
});

describe('stampLetters', () => {
  // Measured in Windows 95 Paint: letters are plain black or white.
  test('gives the pixels a letter covers more than half its color', () => {
    // Four pixels of the layer: not covered, a quarter, a half, fully.
    const layer = new Uint8ClampedArray([
      0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 128, 0, 0, 0, 255,
    ]);
    // A blue pixel, a red one, white, white.
    const pixels = new Uint8ClampedArray([
      0, 0, 255, 255, 255, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255,
    ]);

    stampLetters(layer, pixels, { r: 0, g: 0, b: 0 });

    expect([...pixels]).toEqual([
      0, 0, 255, 255, 255, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255,
    ]);
  });

  test('takes a pixel covered by half and leaves one just below', () => {
    // The first pixel covered half, the second just under half.
    const layer = new Uint8ClampedArray([0, 0, 0, 128, 0, 0, 0, 127]);
    const pixels = new Uint8ClampedArray([0, 0, 255, 255, 0, 0, 255, 255]);

    stampLetters(layer, pixels, { r: 255, g: 255, b: 255 });

    expect([...pixels]).toEqual([255, 255, 255, 255, 0, 0, 255, 255]);
  });
});
