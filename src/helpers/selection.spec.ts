import type { DrawingContext } from '../models/drawing-context';
import type { Selection } from '../models/selection';
import { palette, Picture } from '../testing/picture';
import { getFreeFormSelection } from './free-form';
import {
  chooseDrawOpaque,
  chooseSecondaryColor,
  clearSelection,
  discardSelection,
  getSelectionPixels,
  letGoOfSelection,
  liftSelection,
  moveScaledSelection,
  pressScaledSelection,
  showSelection,
  stampSelection,
  stretchSelection,
} from './selection';
import type { ScaledLeftOut } from './selection';

/**
 * A picture of six by four pixels with a box of three by two pixels
 * selected in it, which holds red, green and blue pixels. Blue is the
 * secondary color. The preview above the picture shows nothing.
 */
function createStage(drawOpaque = true): {
  picture: Picture;
  preview: Picture;
  drawingContext: DrawingContext;
} {
  const picture = new Picture(['......', '.rgb..', '.bgr..', '......']);
  const preview = new Picture(['      ', '      ', '      ', '      ']);
  const drawingContext = {
    context: picture,
    previewContext: preview,
    colors: { primary: palette['#'], secondary: palette.b },
    drawOpaque,
    selection: { x: 1, y: 1, width: 3, height: 2 },
    history: { revert: jest.fn(), leaveOutPixels: jest.fn() },
    lastLift: {},
  } as unknown as DrawingContext;
  return { picture, preview, drawingContext };
}

/**
 * The same stage with the box lifted off the picture and moved by the
 * given distance.
 */
function createFloatingStage(
  dx: number,
  dy: number,
  drawOpaque = true,
): ReturnType<typeof createStage> {
  const stage = createStage(drawOpaque);
  liftSelection(stage.drawingContext, false);
  const selection = stage.drawingContext.selection as Selection;
  selection.x += dx;
  selection.y += dy;
  return stage;
}

describe('liftSelection', () => {
  test('leaves the secondary color where the box was', () => {
    const { picture, drawingContext } = createStage();

    liftSelection(drawingContext, false);

    expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
    expect(drawingContext.selection?.pixels?.width).toBe(3);
  });

  test('leaves the picture as it is if the box carries a copy', () => {
    const { picture, drawingContext } = createStage();

    liftSelection(drawingContext, true);

    expect(picture.rows).toEqual(['......', '.rgb..', '.bgr..', '......']);
    expect(drawingContext.selection?.pixels).toBeTruthy();
  });

  test('does not lift a box that floats already', () => {
    const { picture, drawingContext } = createFloatingStage(2, 1);
    const pixels = drawingContext.selection?.pixels;

    liftSelection(drawingContext, false);

    expect(drawingContext.selection?.pixels).toBe(pixels);
    expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
  });
});

describe('stretchSelection', () => {
  // Measured in Windows 95: the secondary color shows where the box was.
  test('lifts the box off the picture and stretches it', () => {
    const { picture, preview, drawingContext } = createStage();

    stretchSelection(drawingContext, { x: 0, y: 1, width: 6, height: 2 });

    expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
    expect(drawingContext.selection).toMatchObject({
      x: 0,
      y: 1,
      width: 6,
      height: 2,
    });
    showSelection(drawingContext);
    expect(preview.rows).toEqual(['      ', 'rrggbb', 'bbggrr', '      ']);
  });

  // Measured in Windows 95: columns that were lost do not come back.
  test('stretches a floating box as it is', () => {
    const { picture, preview, drawingContext } = createFloatingStage(2, 1);

    stretchSelection(drawingContext, { x: 0, y: 2, width: 1, height: 2 });
    stretchSelection(drawingContext, { x: 0, y: 2, width: 3, height: 2 });

    showSelection(drawingContext);
    expect(preview.rows).toEqual(['      ', '      ', 'bbb   ', 'rrr   ']);
    // The picture has lost the box once, where it was selected.
    expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
  });

  test('does nothing if nothing is selected', () => {
    const { picture, drawingContext } = createStage();
    drawingContext.selection = null;

    stretchSelection(drawingContext, { x: 0, y: 0, width: 6, height: 4 });

    expect(picture.rows).toEqual(['......', '.rgb..', '.bgr..', '......']);
  });
});

describe('stampSelection', () => {
  test.each<[string, boolean, number, number, string[]]>([
    [
      'the whole box with the opaque option',
      true,
      2,
      1,
      ['......', '.bbb..', '.bbrgb', '...bgr'],
    ],
    [
      'the box without its pixels of the secondary color otherwise',
      false,
      2,
      1,
      ['......', '.bbb..', '.bbrg.', '....gr'],
    ],
    [
      'the part of an opaque box that lies in the picture',
      true,
      -2,
      -2,
      ['gr....', '.bbb..', '.bbb..', '......'],
    ],
    [
      'the part of a transparent box that lies in the picture',
      false,
      4,
      2,
      ['......', '.bbb..', '.bbb..', '.....r'],
    ],
  ])('draws %s', (_part, drawOpaque, dx, dy, rows) => {
    const { picture, drawingContext } = createFloatingStage(dx, dy, drawOpaque);

    stampSelection(drawingContext);

    expect(picture.rows).toEqual(rows);
    // The box goes on floating.
    expect(drawingContext.selection?.pixels).toBeTruthy();
  });

  test('draws nothing of a box that lies outside of the picture', () => {
    const { picture, drawingContext } = createFloatingStage(9, 9, false);

    stampSelection(drawingContext);

    expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
  });

  // Measured in Windows 95: the box changes at once when another secondary
  // color is chosen while it floats.
  test('leaves out the secondary color as it is now', () => {
    const { picture, drawingContext } = createFloatingStage(2, 1, false);
    drawingContext.colors.secondary = palette.r;

    stampSelection(drawingContext);

    // Where red is left out, the picture keeps the color the box left behind.
    expect(picture.rows).toEqual(['......', '.bbb..', '.bbbgb', '...bg.']);
  });
});

describe('showSelection', () => {
  test.each<[string, boolean, string[]]>([
    ['opaque', true, ['      ', '      ', '   rgb', '   bgr']],
    ['transparent', false, ['      ', '      ', '   rg ', '    gr']],
  ])(
    'shows a floating %s box above the picture',
    (_option, drawOpaque, rows) => {
      const { picture, preview, drawingContext } = createFloatingStage(
        2,
        1,
        drawOpaque,
      );

      showSelection(drawingContext);

      expect(preview.rows).toEqual(rows);
      expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
    },
  );

  // Measured in Windows 95 Paint: after the plus key while a handle is
  // held and the other mouse button, the box floats but does not show; nor
  // does it after the plus key while the box itself is held.
  test.each(['hidden', 'hiddenWhileHeld'])(
    'shows nothing of a box that is %s',
    (state) => {
      const { preview, drawingContext } = createFloatingStage(2, 1);
      showSelection(drawingContext);
      Object.assign(drawingContext.selection ?? {}, { [state]: true });

      showSelection(drawingContext);

      expect(preview.rows).toEqual(['      ', '      ', '      ', '      ']);
    },
  );

  // It happens with every move of the pointer.
  test('does not read back what the preview shows', () => {
    const { preview, drawingContext } = createFloatingStage(2, 1, false);

    showSelection(drawingContext);

    expect(preview.pixelsRead).toBe(0);
  });

  test('removes what was shown before', () => {
    const { preview, drawingContext } = createFloatingStage(2, 1);
    showSelection(drawingContext);
    (drawingContext.selection as Selection).x = 0;

    showSelection(drawingContext);

    expect(preview.rows).toEqual(['      ', '      ', 'rgb   ', 'bgr   ']);
  });

  // Another tool may be showing something there.
  test('leaves the preview alone while the box does not float', () => {
    const { preview, drawingContext } = createStage();
    preview.fillStyle = palette.r;
    preview.fillRect(0, 0, 1, 1);

    showSelection(drawingContext);

    expect(preview.rows[0]).toBe('r     ');
  });
});

describe('letGoOfSelection', () => {
  test('makes a floating box part of the picture', () => {
    const { picture, preview, drawingContext } = createFloatingStage(2, 1);
    showSelection(drawingContext);

    expect(letGoOfSelection(drawingContext)).toBe(true);

    expect(picture.rows).toEqual(['......', '.bbb..', '.bbrgb', '...bgr']);
    expect(preview.rows).toEqual(['      ', '      ', '      ', '      ']);
    expect(drawingContext.selection).toBeNull();
  });

  // Measured in Windows 95 Paint: a box whose pixels are hidden is put down
  // as well.
  test('makes a box whose pixels are hidden part of the picture', () => {
    const { picture, drawingContext } = createFloatingStage(2, 1);
    Object.assign(drawingContext.selection ?? {}, { hidden: true });

    expect(letGoOfSelection(drawingContext)).toBe(true);

    expect(picture.rows).toEqual(['......', '.bbb..', '.bbrgb', '...bgr']);
  });

  test('leaves the picture as it is if the box does not float', () => {
    const { picture, drawingContext } = createStage();

    expect(letGoOfSelection(drawingContext)).toBe(false);

    expect(picture.rows).toEqual(['......', '.rgb..', '.bgr..', '......']);
    expect(drawingContext.selection).toBeNull();
  });
});

describe('discardSelection', () => {
  test('goes back to the picture before the box was lifted', () => {
    const { preview, drawingContext } = createFloatingStage(2, 1);
    showSelection(drawingContext);

    expect(discardSelection(drawingContext)).toBe(true);

    expect(drawingContext.history?.revert).toHaveBeenCalledTimes(1);
    expect(preview.rows).toEqual(['      ', '      ', '      ', '      ']);
    expect(drawingContext.selection).toBeNull();
  });

  test('only lets go of a box that does not float', () => {
    const { drawingContext } = createStage();

    expect(discardSelection(drawingContext)).toBe(false);

    expect(drawingContext.history?.revert).not.toHaveBeenCalled();
    expect(drawingContext.selection).toBeNull();
  });
});

describe('clearSelection', () => {
  test('fills a box that does not float with the secondary color', () => {
    const { picture, drawingContext } = createStage();

    clearSelection(drawingContext);

    expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
    expect(drawingContext.selection).toBeNull();
  });

  // Measured in Windows 95: the box goes, what it left behind stays.
  test('removes a floating box and leaves the picture as it is', () => {
    const { picture, preview, drawingContext } = createFloatingStage(2, 1);
    showSelection(drawingContext);

    clearSelection(drawingContext);

    expect(picture.rows).toEqual(['......', '.bbb..', '.bbb..', '......']);
    expect(preview.rows).toEqual(['      ', '      ', '      ', '      ']);
    expect(drawingContext.selection).toBeNull();
  });
});

describe('getSelectionPixels', () => {
  test.each<[string, () => DrawingContext]>([
    ['from the picture', () => createStage().drawingContext],
    ['of a floating box', () => createFloatingStage(2, 1).drawingContext],
  ])('returns the pixels of the box %s', (_source, create) => {
    const pixels = getSelectionPixels(create());

    // The first pixel of the box is red.
    expect([pixels?.width, pixels?.height]).toEqual([3, 2]);
    expect([...(pixels?.data.slice(0, 3) ?? [])]).toEqual([255, 0, 0]);
  });

  test('returns nothing if nothing is selected', () => {
    const { drawingContext } = createStage();
    drawingContext.selection = null;

    expect(getSelectionPixels(drawingContext)).toBeUndefined();
  });
});

/**
 * The stage with an area of the Free-Form Select tool in place of the box:
 * of the box, the red and the blue pixel of the first row and the green and
 * the red pixel of the second row are selected.
 */
function createAreaStage(drawOpaque = true): ReturnType<typeof createStage> {
  const stage = createStage(drawOpaque);
  Object.assign(stage.drawingContext.selection as Selection, {
    mask: Uint8Array.from([1, 0, 1, 0, 1, 1]),
  });
  return stage;
}

describe('the helpers with an area of the Free-Form Select tool', () => {
  // Measured in Windows 95: only the selected pixels give way.
  test.each<[string, (drawingContext: DrawingContext) => void]>([
    ['lifted', (context) => liftSelection(context, false)],
    ['cleared', (context) => clearSelection(context)],
  ])(
    'leaves the secondary color where its pixels were when it is %s',
    (_action, act) => {
      const { picture, drawingContext } = createAreaStage();

      act(drawingContext);

      expect(picture.rows).toEqual(['......', '.bgb..', '.bbb..', '......']);
    },
  );

  // Measured in Windows 95: only the selected pixels are drawn.
  test.each<[string, boolean, string[]]>([
    ['opaque', true, ['......', '.bgb..', '.brbb.', '...gr.']],
    // Blue is the secondary color.
    ['transparent', false, ['......', '.bgb..', '.brb..', '...gr.']],
  ])(
    'draws only its selected pixels where it lies: %s',
    (_option, drawOpaque, rows) => {
      const { picture, drawingContext } = createAreaStage(drawOpaque);
      liftSelection(drawingContext, false);
      const selection = drawingContext.selection as Selection;
      selection.x += 1;
      selection.y += 1;

      stampSelection(drawingContext);

      expect(picture.rows).toEqual(rows);
    },
  );

  test('shows only its selected pixels', () => {
    const { preview, drawingContext } = createAreaStage();
    liftSelection(drawingContext, false);

    showSelection(drawingContext);

    expect(preview.rows).toEqual(['      ', ' r b  ', '  gr  ', '      ']);
  });

  // Measured in Windows 95: the pixels of the box that are not selected have
  // the secondary color of the moment the area is lifted.
  test.each<[string, (drawingContext: DrawingContext) => void]>([
    ['returned from the picture', () => undefined],
    [
      'of an area that was lifted before the color changed',
      (drawingContext): void => {
        liftSelection(drawingContext, false);
        drawingContext.colors.secondary = palette.r;
      },
    ],
  ])(
    'has the secondary color in the pixels that are not selected, %s',
    (_case, prepare) => {
      const { drawingContext } = createAreaStage();
      prepare(drawingContext);

      const pixels = getSelectionPixels(drawingContext);

      // The second and the fourth pixel are not selected: blue, opaque.
      expect([...(pixels?.data.slice(4, 8) ?? [])]).toEqual([0, 0, 255, 255]);
      expect([...(pixels?.data.slice(12, 16) ?? [])]).toEqual([0, 0, 255, 255]);
    },
  );

  /**
   * A picture with an area whose path selects two pixels of the second and
   * of the third row (the red and the white one, the green and the white
   * one), stretched to twice its width: every corner of the path lies twice
   * as far right then. Blue is the secondary color.
   */
  function createStretchedArea(): ReturnType<typeof createStage> {
    const picture = new Picture([
      '........',
      '.r.g....',
      '.g.r....',
      '........',
      '........',
    ]);
    const preview = new Picture(picture.rows.map(() => '        '));
    const drawingContext = {
      context: picture,
      previewContext: preview,
      colors: { primary: palette['#'], secondary: palette.b },
      drawOpaque: true,
      selection: getFreeFormSelection([
        { x: 1, y: 1 },
        { x: 3, y: 1 },
        { x: 3, y: 3 },
        { x: 1, y: 3 },
      ]),
      lastLift: {},
    } as unknown as DrawingContext;
    stretchSelection(drawingContext, { x: 0, y: 0, width: 10, height: 5 });
    return { picture, preview, drawingContext };
  }

  // Measured in Windows 95: a stretched area is drawn where its scaled path
  // selects pixels of its box, without its light pixels. The pixels of the
  // box that were not selected show the secondary color where the path
  // reaches them.
  test('draws a stretched area where its scaled path selects pixels', () => {
    const { picture, preview, drawingContext } = createStretchedArea();

    showSelection(drawingContext);
    // The pixels of the box that were not selected are blue, so the
    // stretched box holds "bbrr..bbbb" in its second row. The path selects
    // four pixels from the second one on: a blue one, the two red ones and a
    // white one, which is left out. Green is light, and left out as well.
    expect(preview.rows).toEqual([
      '        ',
      ' brr    ',
      ' b      ',
      '        ',
      '        ',
    ]);
    expect(letGoOfSelection(drawingContext)).toBe(true);
    expect(picture.rows).toEqual([
      '........',
      '.brr....',
      '.bbr....',
      '........',
      '........',
    ]);
  });

  // Measured in Windows 95: the white pixels are drawn again as soon as a
  // secondary color is chosen, also the one that is chosen already, or the
  // option is changed, also if that is undone. The canvas shows a floating
  // area anew with every change.
  test.each<[string, ((drawingContext: DrawingContext) => void)[]]>([
    [
      'another secondary color is chosen',
      [(drawingContext) => chooseSecondaryColor(drawingContext, palette.r)],
    ],
    [
      'another secondary color is chosen, then the first one again',
      [
        (drawingContext) => chooseSecondaryColor(drawingContext, palette.r),
        (drawingContext) => chooseSecondaryColor(drawingContext, palette.b),
      ],
    ],
    [
      'the secondary color that is chosen already is chosen again',
      [(drawingContext) => chooseSecondaryColor(drawingContext, palette.b)],
    ],
    [
      'the option is changed and changed back',
      [
        (drawingContext) => chooseDrawOpaque(drawingContext, false),
        (drawingContext) => chooseDrawOpaque(drawingContext, true),
      ],
    ],
  ])(
    'draws the white pixels of a stretched area again once %s',
    (_case, changes) => {
      const { preview, drawingContext } = createStretchedArea();
      showSelection(drawingContext);

      changes.forEach((change) => {
        change(drawingContext);
        showSelection(drawingContext);
      });

      expect(preview.rows[1]).toBe(' brr.   ');
    },
  );

  // Measured in Windows 95: the option that is chosen already changes
  // nothing. Neither does a secondary color that is only written in another
  // way, as the colors of a loaded palette are.
  test.each<[string, (drawingContext: DrawingContext) => void]>([
    [
      'the option that is chosen already is chosen again',
      (drawingContext) => chooseDrawOpaque(drawingContext, true),
    ],
    [
      'the secondary color is written in another way',
      (drawingContext) => (drawingContext.colors.secondary = 'rgb(0 0 255)'),
    ],
  ])('goes on leaving out white when %s', (_case, change) => {
    const { preview, drawingContext } = createStretchedArea();
    showSelection(drawingContext);

    change(drawingContext);
    showSelection(drawingContext);

    expect(preview.rows[1]).toBe(' brr    ');
  });

  // Measured in Windows 95: an area that draws its white pixels again
  // leaves them out once more when it is stretched again.
  test('leaves out white again after another stretch', () => {
    const { preview, drawingContext } = createStretchedArea();
    chooseSecondaryColor(drawingContext, palette.r);
    showSelection(drawingContext);
    expect(preview.rows[1]).toBe(' brr.   ');

    stretchSelection(drawingContext, { x: 0, y: 0, width: 12, height: 5 });
    showSelection(drawingContext);

    // No white pixel shows in the row of the red ones.
    expect(preview.rows[1]).not.toContain('.');
    expect(preview.rows[1]).toContain('r');
  });

  // Measured in Windows 95: the primary color changes nothing, and a
  // stretched area that is moved goes on leaving out its white pixels.
  test('goes on leaving out white when the area is moved', () => {
    const { preview, drawingContext } = createStretchedArea();
    showSelection(drawingContext);

    drawingContext.colors.primary = palette.r;
    (drawingContext.selection as Selection).y = 1;
    showSelection(drawingContext);

    expect(preview.rows[2]).toBe(' brr    ');
  });

  // Measured in Windows 95: the place an area was lifted from keeps the
  // secondary color of the lift. It is not filled again when the area is let
  // go with another secondary color.
  test('leaves the place of a stretched area as it was lifted', () => {
    const { picture, drawingContext } = createStretchedArea();
    (drawingContext.selection as Selection).x = 4;
    drawingContext.colors.secondary = palette.r;

    expect(letGoOfSelection(drawingContext)).toBe(true);

    // The two pixels of each row that the area was lifted from are blue.
    expect(picture.rows[1].slice(0, 4)).toBe('.bbg');
  });
});

describe('the pixels that a stretched selection draws', () => {
  // Measured in Windows 95 Paint at True Color: red + 2 green + blue of 500,
  // 504 and 507 drawn, 508, 510, 520, 800 and white left out.
  const COLORS = 'acpemhl.';
  const DRAWN = 'acp';

  interface Stretch {
    shape: 'box' | 'area';
    drawOpaque: boolean;
    secondary?: string;
    options?: ScaledLeftOut;
    blackAndWhite?: boolean;
    pasted?: boolean;
  }

  /**
   * A row of the measured colors on black, selected as a box, or as an area
   * of the Free-Form Select tool around it, and stretched to two rows. The
   * picture is black, so that every pixel that is left out shows black.
   */
  function stretch({
    shape,
    drawOpaque,
    secondary = palette['.'],
    options,
    blackAndWhite = false,
    pasted,
  }: Stretch): ReturnType<typeof createStage> {
    const row = `#${COLORS}#`;
    const picture = new Picture([row, row, '#'.repeat(row.length)]);
    const preview = new Picture(
      picture.rows.map((line) => ' '.repeat(line.length)),
    );
    const box = { x: 1, y: 0, width: COLORS.length, height: 1, pasted };
    const drawingContext = {
      context: picture,
      previewContext: preview,
      colors: { primary: palette['#'], secondary },
      drawOpaque,
      blackAndWhite,
      selection:
        shape === 'box'
          ? { ...box }
          : getFreeFormSelection([
              { x: 0, y: 0 },
              { x: row.length - 1, y: 0 },
              { x: row.length - 1, y: 1 },
              { x: 0, y: 1 },
            ]),
      lastLift: {},
    } as unknown as DrawingContext;
    // The place of the box shows black as well.
    liftSelection(drawingContext, true);
    const selection = drawingContext.selection as Selection;
    stretchSelection(
      drawingContext,
      { ...selection, height: 2 * selection.height },
      options,
    );
    return { picture, preview, drawingContext };
  }

  function shownColors({
    preview,
    drawingContext,
  }: ReturnType<typeof stretch>) {
    showSelection(drawingContext);
    return colorsOf(preview.rows);
  }

  function drawnColors({
    picture,
    drawingContext,
  }: ReturnType<typeof stretch>) {
    // The picture is black where the box lies.
    picture.fillStyle = palette['#'];
    picture.fillRect(0, 0, picture.width, picture.height);
    stampSelection(drawingContext);
    return colorsOf(picture.rows);
  }

  function colorsOf(rows: string[]): string {
    return sorted(rows.join('').replaceAll(/[^a-z.]/g, ''));
  }

  function sorted(symbols: string): string {
    return [...new Set(symbols)].sort((a, b) => a.localeCompare(b)).join('');
  }

  test.each<['box' | 'area', boolean]>([
    ['area', true],
    ['area', false],
    ['box', false],
  ])('draws only the dark colors of a %s, opaque: %p', (shape, drawOpaque) => {
    const stage = stretch({ shape, drawOpaque });
    expect(shownColors(stage)).toBe(sorted(DRAWN));
    expect(drawnColors(stage)).toBe(sorted(DRAWN));
  });

  test('draws every color of a box with the opaque option', () => {
    expect(shownColors(stretch({ shape: 'box', drawOpaque: true }))).toBe(
      sorted(COLORS),
    );
  });

  // Measured in Windows 95 Paint: a dark secondary color is drawn, a light
  // one left out like any light color.
  test.each([
    ['dark', palette.a],
    ['light', palette.h],
  ])(
    'does not leave out a %s secondary color by itself',
    (_name, secondary) => {
      for (const shape of ['area', 'box'] as const) {
        const stage = stretch({ shape, drawOpaque: false, secondary });
        expect(shownColors(stage)).toBe(sorted(DRAWN));
      }
    },
  );

  // Measured in Windows 95 Paint: an area stretched vertically by Image >
  // Stretch/Skew draws its white pixels.
  test('draws every color but white of an area that is not told to', () => {
    const stage = stretch({
      shape: 'area',
      drawOpaque: false,
      options: { area: false },
    });
    expect(shownColors(stage)).toBe(sorted(COLORS.replace('.', '')));
  });

  // Measured in Windows 95 Paint: a pasted box leaves out its light pixels
  // as a box made with the Select tool does.
  test('draws only the dark colors of a pasted box', () => {
    const stage = stretch({ shape: 'box', drawOpaque: false, pasted: true });
    expect(shownColors(stage)).toBe(sorted(DRAWN));
  });

  // Not measured in black and white: a box draws as a moved box does, an
  // area leaves out white and, with the transparent option, the secondary
  // color.
  test.each<[Stretch, string]>([
    [{ shape: 'box', drawOpaque: false, secondary: palette.a }, 'a'],
    [{ shape: 'box', drawOpaque: false }, '.'],
    [{ shape: 'area', drawOpaque: false, secondary: palette.a }, 'a.'],
    [{ shape: 'area', drawOpaque: true, secondary: palette.a }, '.'],
  ])('keeps the rules of white in black and white: %p', (scene, leftOut) => {
    const stage = stretch({ ...scene, blackAndWhite: true });
    const expected = sorted(
      [...COLORS].filter((symbol) => !leftOut.includes(symbol)).join(''),
    );
    expect(shownColors(stage)).toBe(expected);
  });

  // Measured in Windows 95 Paint, with the transparent option: after a
  // press inside of the stretched box, its light pixels are drawn where it
  // is let go of, and shown once it moves; only the secondary color, white
  // here, is left out. With the opaque option, an area goes on hiding them.
  test.each<['box' | 'area', boolean, string, string]>([
    ['area', false, DRAWN, COLORS.replace('.', '')],
    ['box', false, DRAWN, COLORS.replace('.', '')],
    ['area', true, DRAWN, DRAWN],
  ])(
    'draws the light pixels of a %s after a press, opaque: %p',
    (shape, drawOpaque, shownBeforeMove, drawn) => {
      const stage = stretch({ shape, drawOpaque });
      const selection = stage.drawingContext.selection as Selection;

      pressScaledSelection(selection, drawOpaque);

      expect(shownColors(stage)).toBe(sorted(shownBeforeMove));
      expect(drawnColors(stage)).toBe(sorted(drawn));
      moveScaledSelection(selection);
      expect(shownColors(stage)).toBe(sorted(drawn));
    },
  );

  // Measured in Windows 95 Paint, with the transparent option and black or
  // yellow as the secondary color: after the press, white is drawn too.
  test('leaves out only a dark secondary color after a press', () => {
    const stage = stretch({
      shape: 'area',
      drawOpaque: false,
      secondary: palette.a,
    });

    pressScaledSelection(stage.drawingContext.selection as Selection, false);

    expect(drawnColors(stage)).toBe(sorted(COLORS.replace('a', '')));
  });

  // Not measured in black and white: a press and a move change nothing, the
  // area goes on leaving out white.
  test('keeps leaving out white in black and white after a press', () => {
    const stage = stretch({
      shape: 'area',
      drawOpaque: false,
      secondary: palette.a,
      blackAndWhite: true,
    });
    const selection = stage.drawingContext.selection as Selection;

    pressScaledSelection(selection, false);
    moveScaledSelection(selection);

    expect(shownColors(stage)).toBe(sorted(COLORS.replace(/[a.]/g, '')));
  });

  test('keeps hiding them after a move without a press', () => {
    const stage = stretch({ shape: 'area', drawOpaque: false });

    moveScaledSelection(stage.drawingContext.selection as Selection);

    expect(shownColors(stage)).toBe(sorted(DRAWN));
  });

  // Measured in Windows 95 Paint at True Color: changing the option ends
  // the hiding for good, also when it is changed back; choosing the option
  // that is chosen already changes nothing.
  test.each<['box' | 'area', boolean[], string]>([
    ['box', [true, false], COLORS.replace('.', '')],
    ['area', [true, false], COLORS.replace('.', '')],
    ['box', [false], DRAWN],
  ])('shows the light pixels of a %s after %p', (shape, options, shown) => {
    const stage = stretch({ shape, drawOpaque: false });

    options.forEach((drawOpaque) =>
      chooseDrawOpaque(stage.drawingContext, drawOpaque),
    );

    expect(shownColors(stage)).toBe(sorted(shown));
  });

  // Measured in Windows 95 Paint at True Color: an area that had the
  // opaque option when it was scaled draws its light pixels once the
  // transparent option is chosen (read once).
  test('shows the light pixels of an opaque area given the transparent option', () => {
    const stage = stretch({ shape: 'area', drawOpaque: true });

    chooseDrawOpaque(stage.drawingContext, false);

    expect(shownColors(stage)).toBe(sorted(COLORS.replace('.', '')));
  });

  // A secondary color that is changed in its place, as Edit Colors does,
  // ends the hiding for good, also when it is changed back.
  test.each([['#feffff'], ['#fffeff'], ['#fffffe']])(
    'shows the light pixels once the secondary color becomes %s',
    (changed) => {
      const stage = stretch({ shape: 'box', drawOpaque: false });
      const { colors } = stage.drawingContext;

      colors.secondary = changed;
      shownColors(stage);
      colors.secondary = palette['.'];

      expect(shownColors(stage)).toBe(sorted(COLORS.replace('.', '')));
    },
  );

  // Measured in Windows 95 Paint: Copy of a stretched box takes its light
  // pixels.
  test('keeps the light pixels for Copy', () => {
    const stage = stretch({ shape: 'box', drawOpaque: false });
    const pixels = getSelectionPixels(stage.drawingContext);
    // The seventh pixel of the first row is c8c8c8.
    expect([...(pixels?.data.slice(24, 28) ?? [])]).toEqual([
      200, 200, 200, 255,
    ]);
  });
});
