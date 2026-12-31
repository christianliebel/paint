import type { DrawingContext } from '../models/drawing-context';
import { MAGNIFIER, PENCIL } from '../tools/all';
import { TOOL_BUTTON_HINT_DELAY, ToolButtonHint } from './tool-button-hint';

const HINT = 'Changes the magnification.';
const IDLE = 'idle';

function createContext(tool = PENCIL, isPointerHeld = false): DrawingContext {
  return { tool, element: { isPointerHeld } } as unknown as DrawingContext;
}

/**
 * A hint whose texts for the status bar are written down, IDLE for the
 * idle text.
 */
function createHint(): { hint: ToolButtonHint; shown: string[] } {
  const shown: string[] = [];
  const hint = new ToolButtonHint((text) => shown.push(text ?? IDLE));
  return { hint, shown };
}

/** The pointer enters the button and rests there until its hint shows. */
function rest(hint: ToolButtonHint, text = HINT, context = createContext()) {
  hint.enter(text, context);
  jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY);
}

describe('ToolButtonHint', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  // Measured in Windows 95 Paint: the idle text came after a wait of 0.5
  // seconds on another button, not after one of 0.2 seconds; 0.3 seconds
  // here.
  test('waits between 0.2 and 0.5 seconds before the hint shows', () => {
    expect(TOOL_BUTTON_HINT_DELAY).toBeGreaterThan(200);
    expect(TOOL_BUTTON_HINT_DELAY).toBeLessThan(500);
  });

  test('shows the hint once the pointer has rested on the button', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY - 1);

    expect(shown).toEqual([]);
    jest.advanceTimersByTime(1);
    expect(shown).toEqual([HINT]);
  });

  // Measured in Windows 95 Paint: a button the pointer rested on without a
  // click puts back the idle text when the pointer leaves it, the button
  // that was clicked last as well.
  test('puts the text back as the pointer leaves a button it did not click', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.leave();

    expect(shown).toEqual([HINT, IDLE]);
  });

  // Measured in Windows 95 Paint (2 of 2): a pass over other buttons
  // without a rest, and a wait of 0.2 seconds on one, keep the kept hint.
  test('changes nothing for a pass of the pointer without a rest', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY - 1);
    hint.leave();
    jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY);

    expect(shown).toEqual([]);
  });

  // Measured in Windows 95 Paint: the hint of every tool's button stays
  // after a click, also over the picture (2 of 2).
  test('keeps the hint of a button that was clicked as the pointer leaves it', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.click(HINT);
    hint.leave();

    expect(shown).toEqual([HINT]);
  });

  test('shows the hint at once for a click before it has shown', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    hint.click(HINT);

    expect(shown).toEqual([HINT]);
    jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY);
    hint.leave();
    expect(shown).toEqual([HINT]);
  });

  // Measured in Windows 95 Paint (2 of 2): a second click on the
  // Magnifier's button keeps the Magnifier's hint.
  test('keeps the hint after a second click on the same button', () => {
    const { hint, shown } = createHint();
    rest(hint, HINT, createContext(MAGNIFIER));
    hint.click(HINT);
    hint.click(HINT);
    hint.leave();

    expect(shown).toEqual([HINT]);
  });

  test('puts the text back again once the pointer comes back without a click', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.click(HINT);
    hint.leave();
    rest(hint);
    hint.leave();

    expect(shown).toEqual([HINT, HINT, IDLE]);
  });

  // Measured in Windows 95 Paint (3 of 3): with a button of the Magnifier
  // held in the picture, the left part keeps the Magnifier's hint over the
  // tool box, and after the release there and back over the picture.
  test('changes nothing while a press of the Magnifier is held', () => {
    const { hint, shown } = createHint();
    rest(hint, 'The Brush', createContext(MAGNIFIER, true));
    hint.leave();

    expect(shown).toEqual([]);
  });

  test('shows the hint while another tool is held', () => {
    const { hint, shown } = createHint();
    rest(hint, HINT, createContext(PENCIL, true));

    expect(shown).toEqual([HINT]);
  });

  test('shows the hint while the Magnifier is chosen but not held', () => {
    const { hint, shown } = createHint();
    rest(hint, HINT, createContext(MAGNIFIER, false));
    hint.leave();

    expect(shown).toEqual([HINT, IDLE]);
  });

  test('shows the hint without a drawing context', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT);
    jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY);

    expect(shown).toEqual([HINT]);
  });

  test('puts the text back only once per visit of the pointer', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.leave();
    hint.leave();

    expect(shown).toEqual([HINT, IDLE]);
  });

  test('begins the wait again for a second entry without a leave', () => {
    const { hint, shown } = createHint();
    hint.enter('first', createContext());
    hint.enter(HINT, createContext());
    jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY);

    expect(shown).toEqual([HINT]);
  });

  test('shows nothing once the wait is stopped', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    hint.cancel();
    jest.advanceTimersByTime(TOOL_BUTTON_HINT_DELAY);

    expect(shown).toEqual([]);
  });
});
