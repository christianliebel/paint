import type { DrawingContext } from '../models/drawing-context';
import { Picture } from '../testing/picture';
import { History } from './history';

describe('History', () => {
  /**
   * Returns a picture of two red pixels and a history that has recorded it as
   * its first step.
   */
  function createHistory(): { picture: Picture; history: History } {
    const picture = new Picture(['rr']);
    const drawingContext = {
      canvas: picture,
      previewCanvas: {},
      context: picture,
      document: { dirty: false },
    } as unknown as DrawingContext;
    const history = new History(drawingContext);
    history.commit();
    return { picture, history };
  }

  /**
   * Paints the first pixel of the picture in the given color.
   */
  function paint(picture: Picture, color: string): void {
    picture.fillStyle = color;
    picture.fillRect(0, 0, 1, 1);
  }

  test('takes the last step back and repeats it', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();

    history.undo();
    expect(picture.rows).toEqual(['rr']);

    history.redo();
    expect(picture.rows).toEqual(['br']);
  });

  test('has nothing to take back after the first step', () => {
    const { history } = createHistory();

    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
  });

  // What a tool has drawn before it was cancelled is no step: Undo then takes
  // back the step before, as measured in Windows 95 Paint.
  test('discards what has been drawn since the last step without recording a step', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();
    paint(picture, '#00ff00');

    history.revert();

    expect(picture.rows).toEqual(['br']);
    expect(history.canRedo()).toBe(false);
    history.undo();
    expect(picture.rows).toEqual(['rr']);
  });

  test('has nothing to discard before the first step', () => {
    const picture = new Picture(['rr']);
    const history = new History({
      canvas: picture,
      context: picture,
      document: { dirty: false },
    } as unknown as DrawingContext);

    history.revert();

    expect(picture.rows).toEqual(['rr']);
  });
});
