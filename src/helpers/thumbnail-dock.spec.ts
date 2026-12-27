import {
  getDockedThumbnailClip,
  getDockedThumbnailSize,
  getKeptDockedThumbnailSize,
  getThumbnailUndockOutline,
  getUndockedThumbnailSize,
  hitDockedThumbnailFrame,
  isInThumbnailDockZone,
  NOT_SETTLED,
  settleView,
  resizeDockedThumbnail,
} from './thumbnail-dock';

describe('isInThumbnailDockZone', () => {
  // Measured in Windows 95 Paint: "<view x y> <place after the first move>
  // <result>".
  test.each([
    '63 44 108 56 docks',
    '63 44 109 56 floats',
    '63 44 13 56 docks',
    '63 44 12 56 floats',
    '63 44 75 89 docks',
    '63 44 75 90 floats',
    '63 44 108 89 docks',
    '63 44 108 90 floats',
    '63 44 79 56 docks',
    '63 44 75 0 docks',
    '63 44 108 -6 docks',
    '63 44 109 -6 floats',
    '63 44 13 -6 docks',
    '63 44 12 -6 floats',
    '63 44 101 -1 docks',
    '63 44 87 87 docks',
    '63 44 104 64 docks',
    '63 44 111 30 floats',
    '63 93 75 138 docks',
    '63 93 75 139 floats',
    '63 93 83 98 docks',
    '6 44 51 56 docks',
    '6 44 52 56 floats',
  ])('view and window at "%s"', (line) => {
    const [vx, vy, x, y] = line.split(' ').map(Number);
    expect(isInThumbnailDockZone({ x, y }, { x: vx, y: vy })).toBe(
      line.endsWith('docks'),
    );
  });
});

describe('getDockedThumbnailSize', () => {
  // Measured in Windows 95 Paint: "<floating> <view> <docked>".
  test.each([
    '120 120 716 434 120 104',
    '80 88 716 434 80 72',
    '220 180 716 434 220 164',
    '64 64 716 434 72 72',
    '68 64 716 434 72 72',
    '72 64 716 434 72 72',
    '80 64 716 434 80 72',
    '96 64 716 434 96 72',
    '500 400 716 434 357 217',
    '500 400 773 434 386 217',
    '500 400 716 482 357 241',
    '726 545 716 434 357 217',
  ])('docks "%s"', (line) => {
    const [width, height, vw, vh, dw, dh] = line.split(' ').map(Number);
    expect(
      getDockedThumbnailSize(getKeptDockedThumbnailSize({ width, height }), {
        width: vw,
        height: vh,
      }),
    ).toEqual({ width: dw, height: dh });
  });

  // Measured in Windows 95 Paint: "<kept> <view> <made>".
  test.each([
    '120 104 716 434 120 104',
    '500 384 716 434 357 217',
    '600 400 716 434 357 217',
    '40 40 716 434 72 72',
    // Read: 95 by 131; the width is one pixel narrower here, see
    // getDockedThumbnailCap().
    '500 384 190 263 94 131',
    // The application's own, not measured: a stored value in parts of a
    // pixel.
    '120.4 104.6 716 434 120 105',
  ])('makes "%s"', (line) => {
    const [width, height, vw, vh, dw, dh] = line.split(' ').map(Number);
    expect(
      getDockedThumbnailSize({ width, height }, { width: vw, height: vh }),
    ).toEqual({ width: dw, height: dh });
  });
});

describe('getKeptDockedThumbnailSize', () => {
  // Measured in Windows 95 Paint: "<floating> <kept>", uncapped.
  test.each(['500 400 500 384', '120 120 120 104', '64 64 64 48'])(
    'keeps "%s"',
    (line) => {
      const [width, height, kw, kh] = line.split(' ').map(Number);
      expect(getKeptDockedThumbnailSize({ width, height })).toEqual({
        width: kw,
        height: kh,
      });
    },
  );
});

describe('getUndockedThumbnailSize', () => {
  // Measured in Windows 95 Paint: "<docked> <floating>".
  test.each(['72 72 72 88', '357 217 357 233', '220 164 220 180'])(
    'floats "%s"',
    (line) => {
      const [width, height, fw, fh] = line.split(' ').map(Number);
      expect(getUndockedThumbnailSize({ width, height })).toEqual({
        width: fw,
        height: fh,
      });
    },
  );
});

describe('getThumbnailUndockOutline', () => {
  const view = { x: 63, y: 44 };

  // Measured in Windows 95 Paint, docked at (75, 56), 140 by 124 pixels,
  // and at (75, 92), 120 by 104 pixels, outside the zone, where no move
  // leaves it docked: "<docked> <pointer moved by> <outline> <floats>".
  test.each([
    ['75 56 140 124', '1 0', '76 56 140 124', false],
    ['75 56 140 124', '4 0', '79 56 140 124', false],
    ['75 56 140 124', '33 0', '108 56 140 124', false],
    ['75 56 140 124', '34 0', '109 56 140 140', true],
    ['75 56 140 124', '0 33', '75 89 140 124', false],
    ['75 56 140 124', '0 34', '75 90 140 140', true],
    ['75 56 140 124', '-62 0', '13 56 140 124', false],
    ['75 56 140 124', '-63 0', '12 56 140 140', true],
    ['75 56 140 124', '50 0', '125 56 140 140', true],
    ['75 56 140 124', '0 0', '75 56 140 124', false],
    ['75 92 120 104', '0 0', '75 92 120 104', false],
    ['75 92 120 104', '1 0', '76 92 120 120', true],
    ['75 92 120 104', '5 0', '80 92 120 120', true],
  ])(
    'docked at "%s", moved by "%s": "%s", floats %s',
    (at, by, box, floats) => {
      const [dx, dy, dw, dh] = at.split(' ').map(Number);
      const [x, y] = by.split(' ').map(Number);
      const [bx, by2, width, height] = box.split(' ').map(Number);
      expect(
        getThumbnailUndockOutline(
          { x: dx, y: dy, width: dw, height: dh },
          { x, y },
          view,
        ),
      ).toEqual({ box: { x: bx, y: by2, width, height }, floats });
    },
  );
});

describe('getDockedThumbnailClip', () => {
  const view = { x: 63, y: 44, width: 716, height: 434 };

  // Measured in Windows 95 Paint: docked at (20, -1) the window showed from
  // (63, 44); docked at (75, 56) all of it showed. The rest is the
  // application's own: "<window> <top right bottom left>".
  test.each([
    ['20 -1 120 104', '45 0 0 43'],
    ['75 56 120 104', '0 0 0 0'],
    ['700 400 120 104', '0 41 26 0'],
    ['63 44 716 434', '0 0 0 0'],
  ])('cuts "%s" by "%s"', (window, cut) => {
    const [x, y, width, height] = window.split(' ').map(Number);
    const [top, right, bottom, left] = cut.split(' ').map(Number);
    expect(getDockedThumbnailClip({ x, y, width, height }, view)).toEqual({
      top,
      right,
      bottom,
      left,
    });
  });
});

describe('hitDockedThumbnailFrame', () => {
  const size = { width: 120, height: 104 };

  // Measured in Windows 95 Paint, docked at (75, 56), 120 by 104 pixels:
  // "<screen x y> <pointer or what a drag does>".
  test.each([
    '76 100 nothing',
    '76 58 nothing',
    '76 150 nothing',
    '100 57 nothing',
    '150 57 nothing',
    '190 57 nothing',
    '193 58 nothing',
    '193 66 nothing',
    '193 77 nothing',
    '193 78 right-middle',
    '193 100 right-middle',
    '194 100 right-middle',
    '193 137 right-middle',
    '193 138 right-bottom',
    '193 158 right-bottom',
    '185 158 right-bottom',
    '173 158 right-bottom',
    '172 158 middle-bottom',
    '135 158 middle-bottom',
    '97 158 middle-bottom',
    '96 158 nothing',
    '76 158 nothing',
    '79 100 nothing',
    '135 60 nothing',
    '85 158 nothing',
    '135 110 undock',
    // The application's own, not measured: the last pixels of the sunken
    // edge, and the sunken edge along the right and the bottom side.
    '80 100 nothing',
    '135 61 nothing',
    '81 62 undock',
    '188 153 undock',
    '188 154 nothing',
    '189 100 nothing',
    '190 100 nothing',
    '191 100 right-middle',
    '135 155 nothing',
    '135 156 middle-bottom',
  ])('"%s"', (line) => {
    const [x, y, expected] = line.split(' ');
    const press = hitDockedThumbnailFrame(
      { x: Number(x) - 75, y: Number(y) - 56 },
      size,
    );
    const { does, handle } = press;
    expect(handle ? `${handle.horizontal}-${handle.vertical}` : does).toBe(
      expected,
    );
  });
});

describe('resizeDockedThumbnail', () => {
  const view = { width: 716, height: 434 };

  // Measured in Windows 95 Paint, with a view of 716 by 434 pixels:
  // "<window> <handle> <by> <window afterwards>".
  test.each([
    '75 56 120 104 right-middle 20 0 75 56 140 104',
    '75 56 140 104 middle-bottom 0 20 75 56 140 124',
    '75 56 120 104 right-bottom 10 10 75 56 130 114',
    '75 56 120 104 middle-bottom 0 10 75 56 120 114',
    '75 56 120 104 right-middle -200 0 75 56 72 104',
    '75 56 120 104 middle-bottom 0 -150 75 56 120 72',
    '75 56 120 104 right-middle 900 0 75 56 357 104',
    '75 56 120 104 middle-bottom 0 600 75 56 120 217',
    // Only the right and the bottom side size it; its place never moves.
    '75 56 120 104 left-top 10 10 75 56 120 104',
    // Larger than the view now allows, it is cut to the cap, see below;
    // the application's own, not measured: in parts of a pixel it is
    // rounded.
    '75 56 120 241 middle-bottom 0 10 75 56 120 217',
    '75 56 120 104 right-middle 0.4 0 75 56 120 104',
  ])('"%s"', (line) => {
    const parts = line.split(' ');
    const [x, y, width, height] = parts.slice(0, 4).map(Number);
    const [horizontal, vertical] = parts[4].split('-');
    const [dx, dy, ...after] = parts.slice(5).map(Number);
    expect(
      resizeDockedThumbnail(
        { x, y, width, height },
        { horizontal, vertical } as Parameters<typeof resizeDockedThumbnail>[1],
        { x: dx, y: dy },
        view,
      ),
    ).toEqual({
      x: after[0],
      y: after[1],
      width: after[2],
      height: after[3],
    });
  });

  // Measured in Windows 95 Paint, in a view of 190 by 263 pixels: the
  // window made at the cap, 95 by 131, stayed so; the cap here is one
  // pixel narrower, see getDockedThumbnailCap().
  test.each([
    ['right-middle', 2, 0],
    ['right-middle', 40, 0],
    ['middle-bottom', 0, 2],
    ['middle-bottom', 0, 40],
  ] as const)('stays at the cap of a small view: %s by %d %d', (side, x, y) => {
    const [horizontal, vertical] = side.split('-');
    const box = { x: 63, y: 44, width: 94, height: 131 };
    expect(
      resizeDockedThumbnail(
        box,
        { horizontal, vertical } as Parameters<typeof resizeDockedThumbnail>[1],
        { x, y },
        { width: 190, height: 263 },
      ),
    ).toEqual(box);
  });
});

describe('resizeDockedThumbnail in a view that got smaller', () => {
  const view = { width: 190, height: 263 };

  // Measured in Windows 95 Paint, in a view of 190 by 263 pixels (the cap
  // there 95 wide, here 94, see getDockedThumbnailCap()): "<window> <bottom
  // by> <window afterwards>".
  test.each([
    '357 217 -10 94 131',
    '94 131 10 94 131',
    '94 131 -10 94 121',
    '94 121 10 94 131',
  ])('"%s"', (line) => {
    const [width, height, by, ...after] = line.split(' ').map(Number);
    expect(
      resizeDockedThumbnail(
        { x: 63, y: 44, width, height },
        { horizontal: 'middle', vertical: 'bottom' },
        { x: 0, y: by },
        view,
      ),
    ).toEqual({ x: 63, y: 44, width: after[0], height: after[1] });
  });
});

describe('settleView', () => {
  // The application's own: "<sizes frame by frame> <settled after each>".
  test.each([
    ['0x0 0x0 0x0', 'no no no'],
    ['1260x804 1244x788 1244x788 1244x788', 'no no no yes'],
    ['1244x788 1244x788 1244x788 1243x788', 'no no yes no'],
    ['1244x0 1244x0 1244x0', 'no no no'],
  ])('"%s" settles "%s"', (sizes, expected) => {
    let state = NOT_SETTLED;
    const settled = sizes.split(' ').map((text) => {
      const [width, height] = text.split('x').map(Number);
      state = settleView(state, { width, height });
      return state.settled ? 'yes' : 'no';
    });
    expect(settled.join(' ')).toBe(expected);
  });
});
