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

  // Setting the size of a canvas clears it. Measured in Windows 95 Paint:
  // the sides of a polygon that Undo and Repeat leave on the screen stay
  // shown, see PolygonTool.
  test.each<[string, number, number]>([
    ['keeps the preview while the size stays', 2, 0],
    ['gives the preview a new size with the picture', 3, 2],
  ])('%s', (_name, width, sizes) => {
    const picture = new Picture(['rr']);
    let sizesSet = 0;
    const previewCanvas = { width, height: 1 };
    const counted = {
      get width(): number {
        return previewCanvas.width;
      },
      set width(value: number) {
        sizesSet++;
        previewCanvas.width = value;
      },
      get height(): number {
        return previewCanvas.height;
      },
      set height(value: number) {
        sizesSet++;
        previewCanvas.height = value;
      },
    };
    const history = new History({
      canvas: picture,
      previewCanvas: counted,
      context: picture,
      document: { dirty: false },
    } as unknown as DrawingContext);
    history.commit();
    paint(picture, '#0000ff');
    history.commit();

    history.undo();

    expect(sizesSet).toBe(sizes);
    expect(previewCanvas.width).toBe(2);
  });

  test('has nothing to take back after the first step', () => {
    const { history } = createHistory();

    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
  });

  // Measured in Windows 95 Paint: a finished curve is a step even if it
  // draws nothing. Undo takes it back first, and what was undone before
  // cannot be repeated after it.
  test('records a step that is asked for even if the picture has not changed', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();
    history.undo();

    history.commit();

    expect(history.canRedo()).toBe(false);
    expect(history.canUndo()).toBe(true);
    history.undo();
    expect(picture.rows).toEqual(['rr']);
  });

  describe('for a release that may have left the picture as it was', () => {
    // The Select tool and a click that ends a text that is already recorded
    // leave the picture as it is. Undo must not do nothing then.
    test('records no step for a picture that has not changed', () => {
      const { picture, history } = createHistory();
      paint(picture, '#0000ff');
      history.commit();

      expect(history.commitIfChanged()).toBe(false);
      expect(history.commitIfChanged()).toBe(false);

      history.undo();
      expect(picture.rows).toEqual(['rr']);
      expect(history.canUndo()).toBe(false);
    });

    test('records a step for a picture that has changed', () => {
      const { picture, history } = createHistory();
      paint(picture, '#0000ff');

      expect(history.commitIfChanged()).toBe(true);

      history.undo();
      expect(picture.rows).toEqual(['rr']);
      history.redo();
      expect(picture.rows).toEqual(['br']);
    });

    test('keeps the steps to repeat if the picture has not changed', () => {
      const { picture, history } = createHistory();
      paint(picture, '#0000ff');
      history.commit();
      history.undo();

      history.commitIfChanged();

      expect(history.canRedo()).toBe(true);
      history.redo();
      expect(picture.rows).toEqual(['br']);
    });

    test('marks the document as changed only if the picture has changed', () => {
      const picture = new Picture(['rr']);
      const document = { dirty: false };
      const history = new History({
        canvas: picture,
        context: picture,
        document,
      } as unknown as DrawingContext);
      history.commit();
      document.dirty = false;

      history.commitIfChanged();
      expect(document.dirty).toBe(false);

      paint(picture, '#0000ff');
      history.commitIfChanged();
      expect(document.dirty).toBe(true);
    });

    test('records a picture that has the same pixels in another size', () => {
      const { picture, history } = createHistory();
      Object.assign(picture, { width: 1, height: 2 });

      history.commitIfChanged();

      expect(history.canUndo()).toBe(true);
    });

    test('records the first step', () => {
      const picture = new Picture(['rr']);
      const history = new History({
        canvas: picture,
        context: picture,
        document: { dirty: false },
      } as unknown as DrawingContext);

      history.commitIfChanged();
      paint(picture, '#0000ff');
      history.commit();

      expect(history.canUndo()).toBe(true);
    });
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

  // Measured in Windows 95 Paint: a drag of a selected box with Ctrl that
  // is cancelled loses the last step this way, see SelectTool.
  test('replaces the last step by the one before it', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();
    paint(picture, '#00ff00');
    history.commit();

    history.dropLast();

    expect(picture.rows).toEqual(['br']);
    expect(history.canRedo()).toBe(false);
    history.undo();
    expect(picture.rows).toEqual(['br']);
    history.undo();
    expect(picture.rows).toEqual(['rr']);
    expect(history.canUndo()).toBe(false);
  });

  // Measured in Windows 95 Paint, see SelectTool: a box skewed horizontally
  // by Image > Stretch/Skew and dragged with a key records the last step
  // once more; a box stretched or skewed that a press with Shift does not
  // put down leaves the picture with the box lifted in place of the step
  // before.
  test.each([
    ['the last step once more', 'repeatLast', ['gr', 'br', 'rr']],
    ['the picture in place of the last step', 'replaceLast', ['gr', 'rr']],
  ] as const)('records %s', (_case, method, shown) => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();
    paint(picture, '#00ff00');

    history[method]();

    const rows = [picture.rows[0]];
    while (history.canUndo()) {
      history.undo();
      rows.push(picture.rows[0]);
    }
    expect(rows).toEqual(shown);
    expect(history.canRedo()).toBe(true);
  });

  test('records the picture as the only step in place of the first one', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');

    history.replaceLast();

    expect(history.canUndo()).toBe(false);
    paint(picture, '#00ff00');
    history.commit();
    history.undo();
    expect(picture.rows).toEqual(['br']);
    expect(history.canUndo()).toBe(false);
  });

  test('records the picture as the first step without a step', () => {
    const picture = new Picture(['rr']);
    const history = new History({
      canvas: picture,
      previewCanvas: {},
      context: picture,
      document: { dirty: false },
    } as unknown as DrawingContext);
    paint(picture, '#0000ff');

    history.replaceLast();

    expect(history.canUndo()).toBe(false);
    paint(picture, '#00ff00');
    history.commit();
    history.undo();
    expect(picture.rows).toEqual(['br']);
    expect(history.canUndo()).toBe(false);
  });

  test('records nothing once more without a step', () => {
    const picture = new Picture(['rr']);
    const document = { dirty: false };
    const history = new History({
      canvas: picture,
      previewCanvas: {},
      context: picture,
      document,
    } as unknown as DrawingContext);

    history.repeatLast();

    expect(document.dirty).toBe(false);
    expect(history.canUndo()).toBe(false);
    history.commit();
    expect(history.canUndo()).toBe(false);
  });

  test('goes back to the last step without a step before it', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');

    history.dropLast();

    expect(picture.rows).toEqual(['rr']);
    expect(history.canUndo()).toBe(false);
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
