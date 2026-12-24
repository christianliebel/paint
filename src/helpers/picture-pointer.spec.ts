import { getPicturePointer, type PicturePointerState } from './picture-pointer';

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
