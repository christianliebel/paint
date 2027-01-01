import type { DrawingContext } from '../models/drawing-context';
import { MAGNIFIER, PENCIL } from '../tools/all';
import { showsAtOnce, ToolButtonHint } from './tool-button-hint';
import { TOOL_TIP_DELAY, ToolTipTimer } from './tool-tip';

const HINT = 'Changes the magnification.';
const IDLE = 'idle';
const MOUSE = { pointerType: 'mouse', buttons: 0 };
const MOUSE_HELD = { pointerType: 'mouse', buttons: 1 };
const FINGER = { pointerType: 'touch', buttons: 1 };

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

/** The pointer enters the button and rests there until its tip shows. */
function rest(hint: ToolButtonHint, context = createContext()): void {
  hint.enter(HINT, context);
  hint.tipShown(HINT);
}

describe('showsAtOnce', () => {
  test.each([
    ['mouse', 0, false],
    ['pen', 0, false],
    ['mouse', 1, true],
    ['mouse', 2, true],
    ['mouse', 4, true],
    ['pen', 1, true],
    ['touch', 0, true],
    ['touch', 1, true],
  ])('%s with buttons %i: %s', (pointerType, buttons, expected) => {
    expect(showsAtOnce({ pointerType, buttons })).toBe(expected);
  });
});

describe('ToolButtonHint', () => {
  test('shows the text as the tool tip shows', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());

    expect(shown).toEqual([]);
    hint.tipShown(HINT);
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
  // without a rest keeps the kept hint.
  test('changes nothing for a pass of the pointer without its tip', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    hint.leave();

    expect(shown).toEqual([]);
  });

  test('shows nothing for a tip after the pointer has left', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    hint.leave();
    hint.tipShown(HINT);

    expect(shown).toEqual([]);
  });

  test('shows the text once while the tip shows again', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.tipShown(HINT);

    expect(shown).toEqual([HINT]);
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

  test('shows the text again with the next tip after the menu bar', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.menuBarTookField();
    hint.tipShown(HINT);

    expect(shown).toEqual([HINT, HINT]);
  });

  // Measured in Windows 95 Paint (2 of 2): the menu mode ends the kept hint
  // of the button clicked last. The text with the next tip and the idle text
  // as the pointer leaves are those of a hover.
  test('keeps the hint of a click before the menu bar no longer', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.click(HINT);
    hint.menuBarTookField();
    hint.tipShown(HINT);
    hint.leave();

    expect(shown).toEqual([HINT, HINT, IDLE]);
  });

  // Not measured: a right or middle press after the menu bar ended, with the
  // pointer resting on the button since before, which shows nothing here.
  test('shows nothing for a press after the menu bar over a shown text', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.menuBarTookField();
    hint.menuBarTookField();
    hint.press(HINT);

    expect(shown).toEqual([HINT]);
  });

  // Not measured: a press after the menu bar on a button whose text had not
  // shown before shows the text at once, as a press without the bar.
  test('shows the text for a press after the menu bar over no text', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    hint.menuBarTookField();
    hint.press(HINT);

    expect(shown).toEqual([HINT]);
  });

  // Not measured: a press before the text has shown shows it at once, and
  // without a click the idle text comes back as the pointer leaves.
  test('shows the text at once for a press before the tip', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext(), MOUSE);
    hint.press(HINT);

    expect(shown).toEqual([HINT]);
    hint.leave();
    expect(shown).toEqual([HINT, IDLE]);
  });

  test('shows nothing at a press while a press of the Magnifier is held', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext(MAGNIFIER, true));
    hint.press(HINT);

    expect(shown).toEqual([]);
  });

  test('shows the hint at once for a click before the tip', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext());
    hint.click(HINT);
    hint.leave();

    expect(shown).toEqual([HINT]);
  });

  // Measured in Windows 95 Paint (2 of 2): a second click on the
  // Magnifier's button keeps the Magnifier's hint.
  test('keeps the hint after a second click on the same button', () => {
    const { hint, shown } = createHint();
    rest(hint, createContext(MAGNIFIER));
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
    rest(hint, createContext(MAGNIFIER, true));
    hint.leave();

    expect(shown).toEqual([]);
  });

  // Not measured: a stroke of another tool dragged over the button shows
  // its text at once, without the tip, and the idle text as it leaves.
  test('shows the hint at once for a pointer held while another tool is held', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext(PENCIL, true), MOUSE_HELD);

    expect(shown).toEqual([HINT]);
    hint.leave();
    expect(shown).toEqual([HINT, IDLE]);
  });

  test('shows nothing at once while a press of the Magnifier is held', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext(MAGNIFIER, true), MOUSE_HELD);

    expect(shown).toEqual([]);
  });

  test('waits for the tip for a mouse without a button held', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext(), MOUSE);

    expect(shown).toEqual([]);
  });

  // Not measured (Windows 95 knows no finger): a tap shows the text at
  // once, and the idle text comes back as the finger goes up, before the
  // click, which keeps nothing.
  test('puts the idle text back after a tap of a finger', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT, createContext(), FINGER);
    hint.leave();
    hint.click(HINT);

    expect(shown).toEqual([HINT, IDLE]);
  });

  test('shows the hint while the Magnifier is chosen but not held', () => {
    const { hint, shown } = createHint();
    rest(hint, createContext(MAGNIFIER, false));
    hint.leave();

    expect(shown).toEqual([HINT, IDLE]);
  });

  test('shows the hint without a drawing context', () => {
    const { hint, shown } = createHint();
    hint.enter(HINT);
    hint.tipShown(HINT);

    expect(shown).toEqual([HINT]);
  });

  test('puts the text back only once per visit of the pointer', () => {
    const { hint, shown } = createHint();
    rest(hint);
    hint.leave();
    hint.leave();

    expect(shown).toEqual([HINT, IDLE]);
  });
});

/**
 * The tool box's tips and the buttons' texts together, as the tool box
 * joins them: a shown tip brings its button's text.
 */
describe('ToolButtonHint with the tool tips', () => {
  let shown: string[];
  let hints: Record<string, ToolButtonHint>;
  let timer: ToolTipTimer<string>;
  const at = (x: number, y: number) => ({ x, y });

  beforeEach(() => {
    jest.useFakeTimers();
    shown = [];
    hints = {};
    for (const button of ['Line', 'Curve', 'Brush']) {
      hints[button] = new ToolButtonHint((text) => shown.push(text ?? IDLE));
    }
    timer = new ToolTipTimer<string>({
      show: (button) => hints[button].tipShown(button),
      hide: () => undefined,
      hearPage: () => undefined,
    });
  });

  afterEach(() => {
    timer.reset();
    jest.useRealTimers();
  });

  /** The pointer goes from the picture onto the button at the given place. */
  function onto(button: string, x: number, y: number): void {
    hints[button].enter(button, createContext());
    timer.move(button, at(x, y));
  }

  /** The pointer goes from the button onto the picture. */
  function off(button: string): void {
    hints[button].leave();
    timer.move(undefined, at(300, 300));
  }

  // Measured in Windows 95 Paint: no text 0.50 seconds after the move
  // command had returned, the text with the tip 0.55 seconds after it (2 of
  // 2 each).
  test('shows the text with the tip after the delay', () => {
    onto('Line', 20, 150);
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);

    expect(shown).toEqual([]);
    jest.advanceTimersByTime(1);
    expect(shown).toEqual(['Line']);
  });

  // Measured in Windows 95 Paint: the text never came while the pointer
  // moved; every move within the button, also of 2 pixels, began the wait
  // again (3 of 3).
  test('begins the wait again at every move within the button', () => {
    onto('Line', 20, 150);
    for (let x = 22; x <= 30; x += 2) {
      jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);
      timer.move('Line', at(x, 150));
    }
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);

    expect(shown).toEqual([]);
    jest.advanceTimersByTime(1);
    expect(shown).toEqual(['Line']);
  });

  // Measured in Windows 95 Paint: with Line's hint kept, Brush's own text
  // after the delay, the idle text as the pointer leaves it.
  test('replaces a kept hint with the own text after the delay', () => {
    onto('Line', 20, 150);
    hints.Line.click('Line');
    timer.press();
    off('Line');
    onto('Brush', 44, 132);
    jest.advanceTimersByTime(TOOL_TIP_DELAY - 1);

    expect(shown).toEqual(['Line']);
    jest.advanceTimersByTime(1);
    expect(shown).toEqual(['Line', 'Brush']);
    off('Brush');
    expect(shown).toEqual(['Line', 'Brush', IDLE]);
  });

  // Measured in Windows 95 Paint (2 of 2 each): with the pointer resting on
  // Line, the bar made active and ended by Esc or Alt, a move of 1 pixel
  // brought Line's tip and text together.
  test('shows the text again with the tip after the menu bar has ended', () => {
    onto('Line', 20, 150);
    jest.advanceTimersByTime(TOOL_TIP_DELAY);
    hints.Line.menuBarTookField();
    timer.holdBack(true);
    timer.holdBack(false);
    jest.advanceTimersByTime(TOOL_TIP_DELAY);

    expect(shown).toEqual(['Line']);
    timer.move('Line', at(21, 150));
    jest.advanceTimersByTime(TOOL_TIP_DELAY);
    expect(shown).toEqual(['Line', 'Line']);
  });

  // Measured in Windows 95 Paint (2 of 2): with the pointer moved onto a
  // tool while the bar was active, the Esc that ended it brought the
  // tool's tip and text at once.
  test('shows the text at once with the tip as the menu bar ends', () => {
    hints.Line.menuBarTookField();
    timer.holdBack(true);
    onto('Line', 20, 150);
    timer.holdBack(false);

    expect(shown).toEqual(['Line']);
  });

  // Measured in Windows 95 Paint (8 of 8): once Line's text and tip show,
  // Curve's text and tip come at once after a move onto it.
  test("shows the next button's text at once while a tip shows", () => {
    onto('Line', 20, 150);
    jest.advanceTimersByTime(TOOL_TIP_DELAY);
    hints.Line.leave();
    onto('Curve', 44, 150);

    expect(shown).toEqual(['Line', IDLE, 'Curve']);
  });
});
