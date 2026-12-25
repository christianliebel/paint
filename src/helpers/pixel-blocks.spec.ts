import { subtractBox } from './pixel-blocks';

describe('subtractBox', () => {
  const block = { x: 2, y: 2, width: 6, height: 4 };

  test('keeps a block that the box does not touch', () => {
    expect(subtractBox([block], { x: 8, y: 0, width: 3, height: 9 })).toEqual([
      block,
    ]);
  });

  test('drops a block that the box covers whole', () => {
    expect(subtractBox([block], { x: 0, y: 0, width: 9, height: 9 })).toEqual(
      [],
    );
  });

  test('keeps the parts around a box inside the block', () => {
    expect(subtractBox([block], { x: 4, y: 3, width: 2, height: 1 })).toEqual([
      { x: 2, y: 2, width: 6, height: 1 },
      { x: 2, y: 4, width: 6, height: 2 },
      { x: 2, y: 3, width: 2, height: 1 },
      { x: 6, y: 3, width: 2, height: 1 },
    ]);
  });

  test('keeps the part right of a box over the left end', () => {
    expect(subtractBox([block], { x: 0, y: 0, width: 5, height: 9 })).toEqual([
      { x: 5, y: 2, width: 3, height: 4 },
    ]);
  });
});
