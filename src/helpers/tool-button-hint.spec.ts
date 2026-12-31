import type { DrawingContext } from '../models/drawing-context';
import { MAGNIFIER, PENCIL } from '../tools/all';
import { ToolButtonHint } from './tool-button-hint';

const HINT = 'Changes the magnification.';

function createContext(tool = PENCIL, isPointerHeld = false): DrawingContext {
  return { tool, element: { isPointerHeld } } as unknown as DrawingContext;
}

describe('ToolButtonHint', () => {
  test('shows the hint while the pointer is over the button', () => {
    const hint = new ToolButtonHint();

    expect(hint.enter(HINT, createContext())).toBe(HINT);
  });

  // Measured in Windows 95 Paint: a button the pointer rested on without a
  // click puts back the idle text when the pointer leaves it.
  test('puts the text back as the pointer leaves a button it did not click', () => {
    const hint = new ToolButtonHint();
    hint.enter(HINT, createContext());

    expect(hint.leave()).toBe(true);
  });

  // Measured in Windows 95 Paint: the hint of every tool's button stays
  // after a click, also over the picture (2 of 2).
  test('keeps the hint of a button that was clicked as the pointer leaves it', () => {
    const hint = new ToolButtonHint();
    hint.enter(HINT, createContext());
    hint.click();

    expect(hint.leave()).toBe(false);
  });

  // Measured in Windows 95 Paint (2 of 2): a second click on the
  // Magnifier's button keeps the Magnifier's hint.
  test('keeps the hint after a second click on the same button', () => {
    const hint = new ToolButtonHint();
    hint.enter(HINT, createContext(MAGNIFIER));
    hint.click();
    hint.click();

    expect(hint.leave()).toBe(false);
  });

  // Measured in Windows 95 Paint (2 of 2): another button hovered and left
  // after a click ends the kept hint; that button puts the idle text back.
  test('puts the text back as the pointer leaves another button after a click', () => {
    const clicked = new ToolButtonHint();
    const other = new ToolButtonHint();
    clicked.enter(HINT, createContext());
    clicked.click();
    clicked.leave();

    expect(other.enter('The Curve', createContext())).toBe('The Curve');
    expect(other.leave()).toBe(true);
  });

  test('puts the text back again once the pointer comes back without a click', () => {
    const hint = new ToolButtonHint();
    hint.enter(HINT, createContext());
    hint.click();
    hint.leave();
    hint.enter(HINT, createContext());

    expect(hint.leave()).toBe(true);
  });

  // Measured in Windows 95 Paint (3 of 3): with a button of the Magnifier
  // held in the picture, the left part keeps the Magnifier's hint over the
  // tool box, and after the release there and back over the picture.
  test('changes nothing while a press of the Magnifier is held', () => {
    const hint = new ToolButtonHint();

    expect(
      hint.enter('The Brush', createContext(MAGNIFIER, true)),
    ).toBeUndefined();
    expect(hint.leave()).toBe(false);
  });

  test('shows the hint while another tool is held', () => {
    const hint = new ToolButtonHint();

    expect(hint.enter(HINT, createContext(PENCIL, true))).toBe(HINT);
  });

  test('shows the hint while the Magnifier is chosen but not held', () => {
    const hint = new ToolButtonHint();

    expect(hint.enter(HINT, createContext(MAGNIFIER, false))).toBe(HINT);
    expect(hint.leave()).toBe(true);
  });

  test('shows the hint without a drawing context', () => {
    const hint = new ToolButtonHint();

    expect(hint.enter(HINT)).toBe(HINT);
    expect(hint.leave()).toBe(true);
  });

  test('puts the text back only once per visit of the pointer', () => {
    const hint = new ToolButtonHint();
    hint.enter(HINT, createContext());
    hint.leave();

    expect(hint.leave()).toBe(false);
  });
});
