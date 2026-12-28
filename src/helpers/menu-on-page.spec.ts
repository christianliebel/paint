import {
  getMenuBarMenuLeft,
  getMenuBarMenuTop,
  getMenuBesideTitleLeft,
  getMenuMargin,
  getScale,
  getSubMenuLeft,
  getSubMenuShiftToScreenPixels,
  getSubMenuTop,
} from './menu-on-page';

describe('getMenuBarMenuLeft', () => {
  // Measured in Windows 95 Paint, Paint's window at (525, 172) of a screen
  // of 800 pixels: Image and Help were moved, File stayed at its title (its
  // width is the application's, not measured).
  test.each([
    ['Image', 622, 183, 617],
    ['Help', 711, 105, 695],
    ['File', 529, 219, 529],
  ])('places the menu of %s below the title at %i', (_, title, width, left) => {
    expect(getMenuBarMenuLeft(title, width, 800)).toBe(left);
  });

  test('ends a moved menu on the page’s last column', () => {
    const left = getMenuBarMenuLeft(622, 183, 800);
    expect(left + 183 - 1).toBe(799);
  });

  // Not measured: a menu wider than the page.
  test('begins at the page’s first column if the page is narrower', () => {
    expect(getMenuBarMenuLeft(100, 219, 200)).toBe(0);
  });
});

describe('getSubMenuLeft', () => {
  // Measured in Windows 95 Paint: View's menu at 62..203, the sub menu of
  // Zoom at 198..378 on a screen of 800 pixels.
  test('opens to the right where it fits', () => {
    expect(getSubMenuLeft(198, 181, 62, 800)).toBe(198);
  });

  // Measured in Windows 95 Paint: View's menu from 587, the sub menu at
  // 409..589, its last column 2 right of the menu's first one. To the right
  // it would have begun at 723 (the View menu 142 pixels wide).
  test('opens to the left where it would reach past the page', () => {
    const left = getSubMenuLeft(723, 181, 587, 800);
    expect(left).toBe(409);
    expect(left + 181 - 1).toBe(587 + 2);
  });

  // Not measured: the sub menu's last column on the page's last one.
  test.each([
    [619, 619],
    [620, 409],
  ])('to the right from %i begins at %i', (rightLeft, left) => {
    expect(getSubMenuLeft(rightLeft, 181, 587, 800)).toBe(left);
  });

  // Not measured: a page too narrow on either side of the menu (View's menu
  // of the application at 57..198, its sub menu 179 pixels wide).
  test.each([
    [320, 141],
    [275, 96],
    [150, 0],
  ])(
    'on a page of %i pixels ends at its last column, from %i',
    (page, left) => {
      expect(getSubMenuLeft(193, 179, 57, page)).toBe(left);
    },
  );

  test('opens to the left where that begins at the page’s first column', () => {
    expect(getSubMenuLeft(198, 181, 178, 300)).toBe(0);
  });

  test('ends at the page’s last column where the left begins before it', () => {
    expect(getSubMenuLeft(198, 181, 177, 300)).toBe(119);
  });
});

/**
 * A screen of 800 by 600 pixels, the page of the readings.
 */
const SCREEN = { pageWidth: 800, pageHeight: 600 };

describe('getMenuMargin', () => {
  test.each([
    ['unchanged', 1],
    ['shrunk', 0.5],
    ['enlarged', 2],
  ])('moves a menu of the menu bar in its own pixels, %s', (_, scale) => {
    const margin = getMenuMargin({
      left: 622 * scale,
      top: 213 * scale,
      width: 183 * scale,
      height: 91 * scale,
      pageWidth: 800 * scale,
      pageHeight: 600 * scale,
      scale,
    });
    expect(margin).toEqual({ x: -5, y: 0 });
  });

  test.each([
    ['unchanged', 1],
    ['shrunk', 0.75],
    ['enlarged', 1.5],
  ])('opens a sub menu to the left in its own pixels, %s', (_, scale) => {
    const margin = getMenuMargin({
      left: 723 * scale,
      top: 273 * scale,
      width: 181 * scale,
      height: 100 * scale,
      menuLeft: 587 * scale,
      entry: { top: 276 * scale, bottom: 293 * scale },
      pageWidth: 800 * scale,
      pageHeight: 600 * scale,
      scale,
    });
    expect(margin.x).toBeCloseTo(409 - 723, 10);
    expect(margin.y).toBeCloseTo(0, 10);
  });

  test('moves a menu of the menu bar that begins left of the page', () => {
    const margin = getMenuMargin({
      left: -10,
      top: 0,
      width: 183,
      height: 91,
      ...SCREEN,
      scale: 1,
    });
    expect(margin.x).toBe(10);
  });

  test('opens the sub menu of a menu at the page’s first column', () => {
    // To the right it would end past the page; to the left of the menu it
    // would begin before the page, so it ends at the page's last column.
    const margin = getMenuMargin({
      left: 137,
      top: 0,
      width: 181,
      height: 100,
      menuLeft: 0,
      pageWidth: 300,
      pageHeight: 600,
      scale: 1,
    });
    expect(margin.x).toBe(119 - 137);
  });

  test('leaves a menu that fits where it is', () => {
    expect(
      getMenuMargin({
        left: 93,
        top: 19,
        width: 178,
        height: 91,
        title: { left: 93, right: 133, top: 0, bottom: 19 },
        pageWidth: 1024,
        pageHeight: 768,
        scale: 1,
      }),
    ).toEqual({ x: 0, y: 0 });
  });

  // Measured in Windows 95 Paint: File at wy 270 and wx 550 / 551 opened by
  // a click, and the same by keys.
  test.each([
    [550, true, 582],
    [551, true, 337],
    [551, false, 555],
    [600, false, 582],
  ])(
    'places File pushed up with the window at %i (pointer %s) at %i',
    (wx, byPointer, left) => {
      const margin = getMenuMargin({
        left: wx + 4,
        top: 311,
        width: 218,
        height: 306,
        title: { left: wx + 4, right: wx + 32, top: 293, bottom: 311 },
        byPointer,
        ...SCREEN,
        scale: 1,
      });
      expect(margin).toEqual({ x: left - (wx + 4), y: 294 - 311 });
    },
  );

  test.each([
    ['shrunk', 0.5],
    ['enlarged', 2],
  ])('pushes a menu up in its own pixels, %s', (_, scale) => {
    // File at wy 270, opened by keys, as on a screen of 800 by 600.
    const margin = getMenuMargin({
      left: 4 * scale,
      top: 311 * scale,
      width: 218 * scale,
      height: 306 * scale,
      title: {
        left: 4 * scale,
        right: 32 * scale,
        top: 293 * scale,
        bottom: 311 * scale,
      },
      pageWidth: 800 * scale,
      pageHeight: 600 * scale,
      scale,
    });
    expect(margin).toEqual({ x: 0, y: 294 - 311 });
  });

  // Measured in Windows 95 Paint: a menu that fits below its title opens
  // there also by a click, File at wy 230 at (4, 271).
  test('leaves a menu opened by a click below its title where it fits', () => {
    const margin = getMenuMargin({
      left: 4,
      top: 271,
      width: 218,
      height: 306,
      title: { left: 4, right: 32, top: 253, bottom: 271 },
      byPointer: true,
      ...SCREEN,
      scale: 1,
    });
    expect(margin).toEqual({ x: 0, y: 0 });
  });

  // Measured in Windows 95 Paint: with View at wy 430 the sub menu of Zoom
  // was flipped up to (198, 454).
  test('flips the sub menu up', () => {
    const margin = getMenuMargin({
      left: 198,
      top: 531,
      width: 181,
      height: 100,
      menuLeft: 62,
      entry: { top: 534, bottom: 551 },
      ...SCREEN,
      scale: 1,
    });
    expect(margin).toEqual({ x: 0, y: 454 - 531 });
  });
});

/**
 * The menus of the menu bar of Windows 95 Paint: their heights and the
 * rows of the title's highlight from the window's top (wy + 23 to wy + 40).
 */
const MENU_HEIGHTS = {
  File: 306,
  Edit: 177,
  View: 117,
  Image: 91,
  Options: 74,
  Help: 49,
};
const titleAt = (wy: number) => ({ top: wy + 23, bottom: wy + 41 });

describe('getMenuBarMenuTop', () => {
  // Measured in Windows 95 Paint: the menus' tops with Paint's window at
  // row wy of a screen of 600, by keys and by the mouse.
  test.each([
    'File 230 271',
    'File 253 294',
    'File 254 294 covers',
    'File 270 294 covers',
    'File 282 294 covers',
    'File 283 0',
    'File 360 77',
    'File 382 99',
    'File 459 176',
    'File 522 239',
    'Edit 382 423',
    'Edit 383 229',
    'Edit 459 305',
    'Edit 522 368',
    'View 430 471',
    'View 459 365',
    'View 522 428',
    'Image 459 500',
    'Image 522 454',
    'Options 459 500',
    'Options 522 471',
    'Help 459 500',
    'Help 522 496',
  ])('opens the menu of "%s"', (line) => {
    const [menu, wy, top, covers] = line.split(' ');
    expect(
      getMenuBarMenuTop(
        titleAt(Number(wy)),
        MENU_HEIGHTS[menu as keyof typeof MENU_HEIGHTS],
        600,
      ),
    ).toEqual({ top: Number(top), covers: covers === 'covers' });
  });
});

describe('getMenuBarMenuTop on a page lower than the menu', () => {
  // Not measured.
  test('begins at the page’s first row', () => {
    expect(getMenuBarMenuTop({ top: 1, bottom: 19 }, 255, 200)).toEqual({
      top: 0,
      covers: true,
    });
  });
});

describe('getMenuBesideTitleLeft', () => {
  // Measured in Windows 95 Paint: File pushed up and opened by a click,
  // with Paint's window at column wx; its title from wx + 4 to wx + 32.
  test.each([
    [0, 32],
    [525, 557],
    [530, 562],
    [550, 582],
    [551, 337],
    [560, 346],
    [600, 386],
  ])('places File with the window at %i at %i', (wx, left) => {
    expect(
      getMenuBesideTitleLeft({ left: wx + 4, right: wx + 32 }, 218, 800),
    ).toBe(left);
  });

  // Not measured: a page too narrow on both sides of the title.
  test('does not begin before the page’s first column', () => {
    expect(getMenuBesideTitleLeft({ left: 4, right: 32 }, 218, 200)).toBe(0);
  });
});

describe('getSubMenuTop', () => {
  // Measured in Windows 95 Paint: View > Zoom's sub menu, 100 rows high,
  // at the Zoom entry's rows (first row and the row below the last one).
  test.each([
    [503, 520, 500],
    [504, 521, 424],
    [534, 551, 454],
    [428, 445, 425],
    [491, 508, 488],
  ])('opens at the entry %i..%i at row %i', (top, bottom, row) => {
    expect(getSubMenuTop({ top, bottom }, 100, 600)).toBe(row);
  });

  // Not measured: a page too low for it on either side of the entry, and
  // flipped up to the page's first row.
  test.each([
    [60, 77, 150, 50],
    [80, 97, 150, 0],
    [60, 77, 80, 0],
  ])(
    'on a low page, the entry at %i..%i of %i rows, begins at row %i',
    (top, bottom, page, row) => {
      expect(getSubMenuTop({ top, bottom }, 100, page)).toBe(row);
    },
  );
});

describe('getScale', () => {
  test.each([
    [208.40625, 208.406, 1],
    [156.304688, 208.406, 0.75],
    [312.609375, 208.406, 1.5],
    [100, 300, 0.333],
    [200, 300, 0.667],
    [0, 0, 1],
    [100, Number.NaN, 1],
  ])('takes %f pixels of %f as a scale of %f', (view, own, scale) => {
    expect(getScale(view, own)).toBe(scale);
  });
});

describe('getSubMenuShiftToScreenPixels', () => {
  // Not measured: pages placed inside of a pixel and screens with other
  // than one pixel to a pixel of the view are the app's own.
  test.each([
    ['already on a whole pixel', 193, 180, 1, false, 0],
    ['less than half a pixel past a whole one', 192.3, 180, 1, false, -0.3],
    ['more than half a pixel past a whole one', 192.7, 180, 1, false, 0.3],
    ['half a pixel past a whole one', 192.5, 180, 1, false, 0.5],
    ['on a screen with two pixels to one', 193.3, 180, 2, false, 0.2],
    ['to the left by its last column', 630.1, 179.6, 1, true, 0.3],
  ])('moves a sub menu %s', (_, left, width, ratio, opensLeft, shift) => {
    expect(
      getSubMenuShiftToScreenPixels(left, width, ratio, opensLeft),
    ).toBeCloseTo(shift, 9);
  });

  test.each([
    ['where its other edge would move a pixel', 192.6, 179.8, 1, false],
    ['to the left where its first column would move', 630.6, 179.6, 1, true],
    ['on a screen with a part of a pixel to one', 192.3, 180, 1.25, false],
    ['on a screen with one and a half pixels to one', 192.3, 180, 1.5, false],
  ])('keeps a sub menu %s', (_, left, width, ratio, opensLeft) => {
    expect(getSubMenuShiftToScreenPixels(left, width, ratio, opensLeft)).toBe(
      0,
    );
  });
});
