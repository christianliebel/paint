import type { DrawingContext } from '../models/drawing-context';
import { createElement } from '../testing/app';
import {
  getTextEditing,
  setTextEditing,
  type TextEditing,
} from './text-editing';

/**
 * Returns an application, the element of its canvas and a box for a text
 * in it.
 */
function createApp(): {
  app: ReturnType<typeof createElement>;
  canvas: Node;
  box: TextEditing;
} {
  const app = createElement('paint-app');
  return { app, canvas: app.inside('paint-canvas'), box: {} as TextEditing };
}

const contextOf = (canvas: Node, active: boolean): Partial<DrawingContext> =>
  ({ element: canvas, text: { active } }) as Partial<DrawingContext>;

describe('getTextEditing', () => {
  // Two applications on one page: the commands of each act on its own box.
  test("returns the box of the drawing context's application", () => {
    const first = createApp();
    const second = createApp();
    setTextEditing(first.canvas, first.box);
    setTextEditing(second.canvas, second.box);

    expect(getTextEditing(contextOf(first.canvas, true))).toBe(first.box);
    expect(getTextEditing(contextOf(second.canvas, true))).toBe(second.box);
  });

  test('returns none while no box is open', () => {
    const { canvas, box } = createApp();
    setTextEditing(canvas, box);

    expect(getTextEditing(contextOf(canvas, false))).toBeUndefined();
  });

  test('returns none for an application without a box', () => {
    const first = createApp();
    setTextEditing(first.canvas, first.box);

    expect(getTextEditing(contextOf(createApp().canvas, true))).toBeUndefined();
  });

  // Its shortcuts may still be heard; they must not act on its text.
  test('returns none for an application taken off the page', () => {
    const { app, canvas, box } = createApp();
    setTextEditing(canvas, box);
    app.host.isConnected = false;

    expect(getTextEditing(contextOf(canvas, true))).toBeUndefined();
  });
});

describe('setTextEditing', () => {
  test('keeps no box outside of every application', () => {
    const outside = createElement('host-element').inside('paint-text-area');
    expect(() => setTextEditing(outside, {} as TextEditing)).not.toThrow();
    expect(getTextEditing(contextOf(outside, true))).toBeUndefined();
  });
});
