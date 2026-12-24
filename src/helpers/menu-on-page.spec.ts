import {
  getMenuBarMenuLeft,
  getMenuMargin,
  getScale,
  getSubMenuLeft,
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

describe('getMenuMargin', () => {
  test.each([
    ['unchanged', 1],
    ['shrunk', 0.5],
    ['enlarged', 2],
  ])('moves a menu of the menu bar in its own pixels, %s', (_, scale) => {
    const margin = getMenuMargin({
      left: 622 * scale,
      width: 183 * scale,
      pageWidth: 800 * scale,
      scale,
    });
    expect(margin).toBe(-5);
  });

  test.each([
    ['unchanged', 1],
    ['shrunk', 0.75],
    ['enlarged', 1.5],
  ])('opens a sub menu to the left in its own pixels, %s', (_, scale) => {
    const margin = getMenuMargin({
      left: 723 * scale,
      width: 181 * scale,
      menuLeft: 587 * scale,
      pageWidth: 800 * scale,
      scale,
    });
    expect(margin).toBeCloseTo(409 - 723, 10);
  });

  test('moves a menu of the menu bar that begins left of the page', () => {
    expect(
      getMenuMargin({ left: -10, width: 183, pageWidth: 800, scale: 1 }),
    ).toBe(10);
  });

  test('opens the sub menu of a menu at the page’s first column', () => {
    // To the right it would end past the page; to the left of the menu it
    // would begin before the page, so it ends at the page's last column.
    expect(
      getMenuMargin({
        left: 137,
        width: 181,
        menuLeft: 0,
        pageWidth: 300,
        scale: 1,
      }),
    ).toBe(119 - 137);
  });

  test('leaves a menu that fits where it is', () => {
    expect(
      getMenuMargin({ left: 93, width: 178, pageWidth: 1024, scale: 1 }),
    ).toBe(0);
  });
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
