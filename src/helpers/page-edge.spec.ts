import { stopAtPageEdge } from './page-edge';

describe('stopAtPageEdge', () => {
  // The application's own rule; the last pixel is measured: Windows 95
  // stops the pointer on the screen's last pixel. A window dragged by its
  // title (the thumbnail, the Fonts window, a floating bar) therefore ends
  // one pixel further in at the page's right and bottom edge than when the
  // pointer stopped one pixel past the page.
  test.each`
    x       | y      | stopped
    ${50}   | ${60}  | ${{ x: 50, y: 60 }}
    ${-10}  | ${60}  | ${{ x: 0, y: 60 }}
    ${1245} | ${786} | ${{ x: 1099, y: 712 }}
    ${50}   | ${-3}  | ${{ x: 50, y: 0 }}
    ${1099} | ${712} | ${{ x: 1099, y: 712 }}
    ${1100} | ${713} | ${{ x: 1099, y: 712 }}
  `('takes ($x, $y) as $stopped', ({ x, y, stopped }) => {
    expect(stopAtPageEdge({ x, y }, { width: 1100, height: 713 })).toEqual(
      stopped,
    );
  });
});
