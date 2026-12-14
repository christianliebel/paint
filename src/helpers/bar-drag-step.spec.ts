import {
  type BarDragEvent,
  getBarDragStep,
  isLateDragEvent,
} from './bar-drag-step';

const event = (
  type: string,
  button: number,
  buttons: number,
  own = true,
  cancelled = false,
): BarDragEvent => ({ type, button, buttons, own, cancelled });

describe('getBarDragStep', () => {
  // Measured in Windows 95 Paint, the left button dragging a bar.
  test.each`
    case                                                   | input                                             | step
    ${'a move follows'}                                    | ${event('pointermove', -1, 1)}                    | ${'follow'}
    ${'the release places the bar'}                        | ${event('pointerup', 0, 0)}                       | ${'place'}
    ${'the right button cancels'}                          | ${event('pointermove', 2, 3)}                     | ${'cancel'}
    ${'the middle button changes nothing'}                 | ${event('pointermove', 1, 5)}                     | ${'follow'}
    ${'the left released while the middle is held places'} | ${event('pointermove', 0, 4)}                     | ${'place-held'}
    ${'the middle released after it is kept away'}         | ${event('pointerup', 1, 0, true, true)}           | ${'finish'}
    ${'a move with only the middle held is hover'}         | ${event('pointermove', -1, 4, true, true)}        | ${'pass'}
    ${'no double click after a cancel'}                    | ${event('dblclick', 0, 1, true, true)}            | ${'swallow'}
    ${'no mouse press after a cancel'}                     | ${event('mousedown', 0, 1, true, true)}           | ${'swallow'}
    ${'a move after a cancel is plain hover'}              | ${event('pointermove', -1, 1, true, true)}        | ${'pass'}
    ${'the right release after a cancel'}                  | ${event('pointermove', 2, 1, true, true)}         | ${'swallow'}
    ${'the left release after a cancel does nothing'}      | ${event('pointerup', 0, 0, true, true)}           | ${'finish'}
    ${'no press reaches a tool after a cancel'}            | ${event('pointerdown', 0, 1, true, true)}         | ${'swallow'}
    ${'no click reaches a control after a cancel'}         | ${event('click', 0, 0, true, true)}               | ${'swallow'}
    ${'the capture given up at a cancel'}                  | ${event('lostpointercapture', -1, 1, true, true)} | ${'swallow'}
    ${'no menu after a cancel'}                            | ${event('contextmenu', 2, 0, true, true)}         | ${'swallow'}
    ${'the hover of the picture during the drag'}          | ${event('pointerover', -1, 1)}                    | ${'swallow'}
  `('$case', ({ input, step }: { input: BarDragEvent; step: string }) => {
    expect(getBarDragStep(input)).toBe(step);
  });

  // Not measured: the application's own rules.
  test.each`
    case                                                 | input                                       | step
    ${'a move without a button ends it'}                 | ${event('pointermove', -1, 0)}              | ${'finish'}
    ${'a pen barrel button cancels as the right button'} | ${event('pointermove', 2, 3)}               | ${'cancel'}
    ${'a pen eraser button changes nothing'}             | ${event('pointermove', 5, 33)}              | ${'follow'}
    ${'a lost capture ends it'}                          | ${event('lostpointercapture', -1, 1)}       | ${'finish'}
    ${'a cancel of the pointer ends it'}                 | ${event('pointercancel', -1, 0)}            | ${'finish'}
    ${'another pointer is kept away'}                    | ${event('pointerdown', 0, 1, false)}        | ${'swallow'}
    ${'its moves too'}                                   | ${event('pointermove', -1, 1, false)}       | ${'swallow'}
    ${'its moves pass after a cancel'}                   | ${event('pointermove', -1, 1, false, true)} | ${'pass'}
    ${'its release does not end the drag'}               | ${event('pointerup', 0, 0, false, true)}    | ${'swallow'}
  `('$case', ({ input, step }: { input: BarDragEvent; step: string }) => {
    expect(getBarDragStep(input)).toBe(step);
  });
});

describe('isLateDragEvent', () => {
  // Not measured: the application's own rule for the events a browser sends
  // after the last release of a drag's buttons.
  test.each`
    case                                            | type             | fromPointer | elapsed | late
    ${'the left button click after its release'}    | ${'click'}       | ${true}     | ${0}    | ${true}
    ${'the right button menu, released last'}       | ${'contextmenu'} | ${true}     | ${2}    | ${true}
    ${'the right button click, released last'}      | ${'auxclick'}    | ${true}     | ${2}    | ${true}
    ${'the right button menu, released first'}      | ${'contextmenu'} | ${true}     | ${20}   | ${true}
    ${'a click of the keyboard right after a drag'} | ${'click'}       | ${false}    | ${1}    | ${false}
    ${'the menu key right after a drag'}            | ${'contextmenu'} | ${false}    | ${1}    | ${false}
    ${'a click just before the end of the time'}    | ${'click'}       | ${true}     | ${99}   | ${true}
    ${'a click at the end of the time'}             | ${'click'}       | ${true}     | ${100}  | ${false}
    ${'a click a second later'}                     | ${'click'}       | ${true}     | ${1000} | ${false}
    ${'another event right after a drag'}           | ${'dblclick'}    | ${true}     | ${0}    | ${false}
  `(
    '$case: $late',
    ({
      type,
      fromPointer,
      elapsed,
      late,
    }: {
      type: string;
      fromPointer: boolean;
      elapsed: number;
      late: boolean;
    }) => {
      expect(isLateDragEvent({ type, fromPointer, elapsed })).toBe(late);
    },
  );
});
