import {
  getPictureMarginPointer,
  getPicturePointer,
  type PicturePointerState,
  showsHandlePointers,
} from './picture-pointer';

describe('getPicturePointer', () => {
  const tool = 'tool';
  const spot = 'spot';
  const handle = 'handle';

  test.each<[string, Partial<PicturePointerState>, string]>([
    ['the tool’s own pointer', { toolPointer: tool }, tool],
    ['the arrow for a tool without one', {}, 'default'],
    ['the pointer of the spot', { toolPointer: tool, spotPointer: spot }, spot],
    [
      'the arrow after a cancelled drag',
      { toolPointer: tool, spotPointer: spot, cancelled: true },
      'default',
    ],
    [
      'the arrow while the menu bar is active',
      { toolPointer: tool, menuBarActive: true },
      'default',
    ],
    [
      'the arrow over a spot while the menu bar is active',
      { toolPointer: tool, spotPointer: spot, menuBarActive: true },
      'default',
    ],
    [
      'the double arrow of a held handle',
      { toolPointer: tool, heldHandle: handle },
      handle,
    ],
    [
      'the double arrow of a held handle while the menu bar is active',
      { heldHandle: handle, menuBarActive: true },
      handle,
    ],
    [
      'the double arrow of a held handle after a cancel',
      { heldHandle: handle, cancelled: true },
      handle,
    ],
  ])('gives %s', (_case, state, pointer) => {
    expect(
      getPicturePointer({ cancelled: false, menuBarActive: false, ...state }),
    ).toBe(pointer);
  });
});

describe('the handles next to the picture', () => {
  const spot = 'ew-resize';
  const handle = 'nwse-resize';

  // Measured: the arrow over the picture's handles and over the handle of
  // a selected box right of the picture while the menu bar is active, the
  // double arrows again after Esc.
  test.each<[string, Partial<PicturePointerState>, string, boolean]>([
    ['the handles’ own pointers', {}, '', true],
    [
      'the arrow while the menu bar is active',
      { menuBarActive: true },
      'default',
      false,
    ],
    ['the handle of a box', { spotPointer: spot }, spot, false],
    [
      'the arrow over the handle of a box while the menu bar is active',
      { spotPointer: spot, menuBarActive: true },
      'default',
      false,
    ],
    ['nothing after a cancelled drag', { cancelled: true }, '', false],
    [
      'the double arrow of a held handle',
      { heldHandle: handle, spotPointer: handle },
      handle,
      false,
    ],
  ])('gives %s', (_case, state, pointer, own) => {
    const full = { cancelled: false, menuBarActive: false, ...state };
    expect(getPictureMarginPointer(full)).toBe(pointer);
    expect(showsHandlePointers(full)).toBe(own);
  });
});
