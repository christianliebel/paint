import { DEFAULT_COLORS, DEFAULT_PALETTE } from '../data/colors';
import type { DrawingContext } from '../models/drawing-context';
import { Picture } from '../testing/picture';
import { BLACK_AND_WHITE_PALETTE } from './black-and-white';
import {
  enterBlackAndWhite,
  leaveBlackAndWhite,
  turnBlackAndWhite,
  turnColors,
} from './black-and-white-mode';

describe('black and white', () => {
  let picture: Picture;
  let calls: string[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    // Red, blue, silver and white.
    picture = new Picture(['rbs.']);
    calls = [];
    drawingContext = {
      blackAndWhite: false,
      canvas: picture,
      context: picture,
      palette: [...DEFAULT_PALETTE],
      colors: { primary: '#FF0000', secondary: '#FFFF00' },
      document: { dirty: false },
      history: {
        clear: () => calls.push('clear'),
        commit: () => calls.push('commit'),
      },
    } as unknown as DrawingContext;
  });

  // Measured in Windows 95 Paint: red and blue became black, silver white;
  // red and yellow as the colors black and white; Undo afterwards took back
  // nothing, not even what had been drawn before.
  test('converts the picture, its colors and leaves nothing to undo', () => {
    turnBlackAndWhite(drawingContext);

    expect(picture.rows).toEqual(['##..']);
    expect(drawingContext.blackAndWhite).toBe(true);
    expect(drawingContext.palette).toEqual(BLACK_AND_WHITE_PALETTE);
    expect(drawingContext.colors).toEqual({
      primary: '#000000',
      secondary: '#FFFFFF',
    });
    expect(drawingContext.document.dirty).toBe(true);
    expect(calls).toEqual(['clear', 'commit']);
  });

  test('converts nothing without a picture', () => {
    drawingContext.context = null;

    turnBlackAndWhite(drawingContext);

    expect(drawingContext.blackAndWhite).toBe(false);
    expect(calls).toEqual([]);
  });

  // Measured in Windows 95 Paint: back to Colors through the dialog, the
  // picture stays as it is and the colors stay the greys they were.
  test('gives the palette back and keeps the picture and the colors', () => {
    drawingContext.blackAndWhite = true;
    drawingContext.palette = [...BLACK_AND_WHITE_PALETTE];
    drawingContext.colors = { primary: '#2E2E2E', secondary: '#B6B6B6' };

    turnColors(drawingContext);

    expect(drawingContext.blackAndWhite).toBe(false);
    expect(drawingContext.palette).toEqual(DEFAULT_PALETTE);
    expect(drawingContext.colors).toEqual({
      primary: '#2E2E2E',
      secondary: '#B6B6B6',
    });
    expect(picture.rows).toEqual(['rbs.']);
    expect(calls).toEqual([]);
  });

  test('leaves black and white with black and white as the colors', () => {
    drawingContext.blackAndWhite = true;

    leaveBlackAndWhite(drawingContext);

    expect(drawingContext.blackAndWhite).toBe(false);
    expect(drawingContext.palette).toEqual(DEFAULT_PALETTE);
    expect(drawingContext.colors).toEqual(DEFAULT_COLORS);
  });

  // Measured in Windows 95 Paint: a file of one bit shows in its own colors.
  test('turns black and white on for a file without converting it', () => {
    enterBlackAndWhite(drawingContext);

    expect(drawingContext.blackAndWhite).toBe(true);
    expect(drawingContext.palette).toEqual(BLACK_AND_WHITE_PALETTE);
    expect(drawingContext.colors).toEqual(DEFAULT_COLORS);
    expect(picture.rows).toEqual(['rbs.']);
  });
});
