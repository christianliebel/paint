import { intersectBox, subtractBox } from './pixel-blocks';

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

describe('intersectBox', () => {
  const box = { x: 248, y: 88, width: 5, height: 25 };

  test('keeps the part of a block in the box', () => {
    expect(
      intersectBox([{ x: 200, y: 100, width: 101, height: 1 }], box),
    ).toEqual([{ x: 248, y: 100, width: 5, height: 1 }]);
  });

  test('drops blocks outside the box, also ones that only touch it', () => {
    expect(
      intersectBox(
        [
          { x: 300, y: 101, width: 1, height: 79 },
          { x: 243, y: 100, width: 5, height: 1 },
          { x: 248, y: 113, width: 5, height: 1 },
        ],
        box,
      ),
    ).toEqual([]);
  });
});
