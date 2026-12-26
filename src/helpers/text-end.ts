import type { Point } from '../models/point';

/**
 * A press next to an open box for a text that has ended the box, pressed
 * at the pixel `at` of the picture: for a box without a text, its release
 * is a step (isStep true) or only marks the picture as changed (false), see
 * TextArea.commitTextBox(); for a box with a text, which has become a step
 * at the press, the release adds nothing. `step` is the step the history
 * was at when the press came, see History.currentStep.
 */
export interface TextEnd {
  pointerId: number;
  button: number;
  isStep?: boolean;
  at: Point;
  step: unknown;
}

/**
 * What a pointer event does to such a press: `settle` it (its release),
 * `cancel` it (the other button, which then brings up no menu either),
 * `drop` it (the release has not arrived or will not count), or `keep` it.
 */
export type TextEndAnswer = 'settle' | 'cancel' | 'drop' | 'keep';

/**
 * Returns what the given pointer event does to the given press, see
 * TextEnd. The events of another pointer leave it alone; a second finger
 * that turns the press into a pan is taken elsewhere, as it cancels every
 * press of the first finger.
 *
 * Measured in Windows 95 Paint, for the left button: its release settles
 * it, and the right button pressed while it is held cancels it, as Esc
 * does: no step, and the picture does not count as changed. So does the
 * left button pressed while a press of the right one is held, in either
 * order of the releases. For a box with a text, Windows 95 Paint throws
 * the text away then; here it is a step at the press already and stays,
 * see Canvas.textEnd. The
 * application's own rules: a pointer that the browser cancels, a press of
 * the same pointer, and a move without a button held mean that the
 * release has not arrived, and drop it.
 */
export function getTextEndAnswer(
  { pointerId, button }: TextEnd,
  event: Pick<PointerEvent, 'type' | 'pointerId' | 'buttons'>,
): TextEndAnswer {
  if (event.pointerId !== pointerId) {
    return 'keep';
  }

  if (event.type === 'pointerup') {
    return 'settle';
  }

  if (event.type !== 'pointermove' || event.buttons === 0) {
    return 'drop';
  }

  const otherButton = button === 2 ? 1 : 2;
  return (event.buttons & otherButton) === 0 ? 'keep' : 'cancel';
}

/**
 * Returns what the release of the given press at the given pixel of the
 * picture records, see TextEnd: a step, a change of the picture without a
 * step, or nothing.
 *
 * Measured in Windows 95 Paint: an empty box ended by a press next to it
 * that is dragged away before its release marks nothing, as the drag
 * begins the next box; a click marks the picture as changed. A box whose
 * text was typed and deleted again is a step either way. The drag was
 * read 100 pixels away. Not measured: a release 1 pixel away from the
 * press, and one over the tool box or outside of the window, which mark
 * nothing here either.
 */
export function getTextEndRecord(
  { isStep, at }: TextEnd,
  release: Point,
): 'step' | 'change' | undefined {
  if (isStep) {
    return 'step';
  }

  const isClick = release.x === at.x && release.y === at.y;
  return isStep === false && isClick ? 'change' : undefined;
}
