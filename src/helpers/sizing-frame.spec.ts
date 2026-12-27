import { limitFrameDrag } from './sizing-frame';

// Not measured: the application's own rule that a dragged side stops at
// the room's edge, wherever in the frame the pointer took hold of it.
describe('the drag of a sizing frame', () => {
  const room = { x: 0, y: 0, width: 800, height: 600 };
  const box = { x: 10, y: 20, width: 281, height: 300 };
  it.each`
    horizontal  | vertical    | dx      | dy     | x       | y
    ${'left'}   | ${'middle'} | ${-11}  | ${0}   | ${-10}  | ${0}
    ${'left'}   | ${'middle'} | ${-5}   | ${0}   | ${-5}   | ${0}
    ${'left'}   | ${'middle'} | ${40}   | ${0}   | ${40}   | ${0}
    ${'middle'} | ${'top'}    | ${-50}  | ${-30} | ${-50}  | ${-20}
    ${'right'}  | ${'bottom'} | ${600}  | ${400} | ${509}  | ${280}
    ${'right'}  | ${'bottom'} | ${-100} | ${10}  | ${-100} | ${10}
  `(
    'drags the $horizontal $vertical handle by ($x, $y) for ($dx, $dy)',
    ({ horizontal, vertical, dx, dy, x, y }) => {
      expect(
        limitFrameDrag(box, { horizontal, vertical }, { x: dx, y: dy }, room),
      ).toEqual({ x, y });
    },
  );

  // A side already past the edge goes no further out, but back in.
  it.each`
    x      | y      | horizontal  | vertical    | dx     | dy     | toX    | toY
    ${-50} | ${0}   | ${'left'}   | ${'middle'} | ${-10} | ${0}   | ${0}   | ${0}
    ${-50} | ${0}   | ${'left'}   | ${'middle'} | ${20}  | ${0}   | ${20}  | ${0}
    ${600} | ${0}   | ${'right'}  | ${'middle'} | ${10}  | ${0}   | ${0}   | ${0}
    ${600} | ${0}   | ${'right'}  | ${'middle'} | ${-20} | ${0}   | ${-20} | ${0}
    ${0}   | ${-40} | ${'middle'} | ${'top'}    | ${0}   | ${-10} | ${0}   | ${0}
    ${0}   | ${-40} | ${'middle'} | ${'top'}    | ${0}   | ${20}  | ${0}   | ${20}
    ${0}   | ${400} | ${'middle'} | ${'bottom'} | ${0}   | ${10}  | ${0}   | ${0}
    ${0}   | ${400} | ${'middle'} | ${'bottom'} | ${0}   | ${-20} | ${0}   | ${-20}
  `(
    'drags the $horizontal $vertical handle of a box at ($x, $y) by ($toX, $toY) for ($dx, $dy)',
    ({ x, y, horizontal, vertical, dx, dy, toX, toY }) => {
      const outside = { x, y, width: 281, height: 300 };
      expect(
        limitFrameDrag(
          outside,
          { horizontal, vertical },
          { x: dx, y: dy },
          room,
        ),
      ).toEqual({ x: toX, y: toY });
    },
  );
});
