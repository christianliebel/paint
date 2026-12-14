import { type BarDragEvent, getBarDragStep } from './bar-drag-step';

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
    case                                              | input                                             | step
    ${'a move follows'}                               | ${event('pointermove', -1, 1)}                    | ${'follow'}
    ${'the release places the bar'}                   | ${event('pointerup', 0, 0)}                       | ${'place'}
    ${'the right button cancels'}                     | ${event('pointermove', 2, 3)}                     | ${'cancel'}
    ${'the middle button changes nothing'}            | ${event('pointermove', 1, 5)}                     | ${'follow'}
    ${'a move after a cancel is plain hover'}         | ${event('pointermove', -1, 1, true, true)}        | ${'pass'}
    ${'the right release after a cancel'}             | ${event('pointermove', 2, 1, true, true)}         | ${'swallow'}
    ${'the left release after a cancel does nothing'} | ${event('pointerup', 0, 0, true, true)}           | ${'finish'}
    ${'no press reaches a tool after a cancel'}       | ${event('pointerdown', 0, 1, true, true)}         | ${'swallow'}
    ${'no click reaches a control after a cancel'}    | ${event('click', 0, 0, true, true)}               | ${'swallow'}
    ${'the capture given up at a cancel'}             | ${event('lostpointercapture', -1, 1, true, true)} | ${'swallow'}
    ${'no menu after a cancel'}                       | ${event('contextmenu', 2, 0, true, true)}         | ${'swallow'}
    ${'the hover of the picture during the drag'}     | ${event('pointerover', -1, 1)}                    | ${'swallow'}
  `('$case', ({ input, step }: { input: BarDragEvent; step: string }) => {
    expect(getBarDragStep(input)).toBe(step);
  });

  // Not measured: the application's own rules.
  test.each`
    case                                   | input                                       | step
    ${'a move without a button ends it'}   | ${event('pointermove', -1, 0)}              | ${'finish'}
    ${'a lost capture ends it'}            | ${event('lostpointercapture', -1, 1)}       | ${'finish'}
    ${'a cancel of the pointer ends it'}   | ${event('pointercancel', -1, 0)}            | ${'finish'}
    ${'a lost focus ends it'}              | ${event('blur', -1, 0)}                     | ${'finish'}
    ${'a hidden page ends it'}             | ${event('visibilitychange', -1, 0)}         | ${'finish'}
    ${'another pointer is kept away'}      | ${event('pointerdown', 0, 1, false)}        | ${'swallow'}
    ${'its moves too'}                     | ${event('pointermove', -1, 1, false)}       | ${'swallow'}
    ${'its moves pass after a cancel'}     | ${event('pointermove', -1, 1, false, true)} | ${'pass'}
    ${'its release does not end the drag'} | ${event('pointerup', 0, 0, false, true)}    | ${'swallow'}
  `('$case', ({ input, step }: { input: BarDragEvent; step: string }) => {
    expect(getBarDragStep(input)).toBe(step);
  });
});
