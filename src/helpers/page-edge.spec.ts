import { stopAtPageEdge } from './page-edge';

describe('stopAtPageEdge', () => {
  // Not measured: the application's own rule.
  test.each`
    x       | y      | stopped
    ${50}   | ${60}  | ${{ x: 50, y: 60 }}
    ${-10}  | ${60}  | ${{ x: 0, y: 60 }}
    ${1245} | ${786} | ${{ x: 1100, y: 713 }}
    ${50}   | ${-3}  | ${{ x: 50, y: 0 }}
  `('takes ($x, $y) as $stopped', ({ x, y, stopped }) => {
    expect(stopAtPageEdge({ x, y }, { width: 1100, height: 713 })).toEqual(
      stopped,
    );
  });
});
