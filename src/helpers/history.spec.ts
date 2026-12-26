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

  test('records a step that changes no pixel', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();
    history.commit();

    history.undo();
    expect(picture.rows).toEqual(['br']);
    history.undo();
    expect(picture.rows).toEqual(['rr']);
    expect(history.canUndo()).toBe(false);
  });

  test('marks the picture as changed without a step', () => {
    const { picture, history } = createHistory();
    const { document } = history['drawingContext'];
    document.dirty = false;

    history.markChanged();

    expect(document.dirty).toBe(true);
    expect(history.canUndo()).toBe(false);
    expect(picture.rows).toEqual(['rr']);
  });

  test('keeps the pixels of a step that changes none once', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();
    history.commit();
    const putImageData = jest.spyOn(picture, 'putImageData');

    history.undo();
    history.redo();

    const [[before], [after]] = putImageData.mock.calls;
    expect(after).toBe(before);
  });

  test('keeps the pixels of a step that changes none once after Undo', () => {
    const { picture, history } = createHistory();
    paint(picture, '#0000ff');
    history.commit();
    paint(picture, '#00ff00');
    history.commit();
    history.undo();
    history.undo();
    history.commit();
    const putImageData = jest.spyOn(picture, 'putImageData');

    history.undo();
    history.redo();

    expect(picture.rows).toEqual(['rr']);
    expect(history.canRedo()).toBe(false);
    const [[before], [after]] = putImageData.mock.calls;
    expect(after).toBe(before);
  });

  describe('with pixels left in the picture', () => {
    /**
     * Returns a picture whose first pixel was painted blue as a step after
     * the first one, with a black pixel left at its end.
     */
    function createLeft(): { picture: Picture; history: History } {
      const picture = new Picture(['rrrr']);
      const history = new History({
        canvas: picture,
        previewCanvas: {},
        context: picture,
        document: { dirty: false },
      } as unknown as DrawingContext);
      history.commit();
      paint(picture, '#0000ff');
      history.commit();
      history.leavePixels([{ x: 3, y: 0, width: 1, height: 1 }], '#000000');
      return { picture, history };
    }

    test('draws them as no step', () => {
      const { picture, history } = createLeft();

      expect(picture.rows).toEqual(['brr#']);
      expect(history.canRedo()).toBe(false);
      history.undo();
      expect(picture.rows).toEqual(['rrr#']);
      expect(history.canUndo()).toBe(false);
    });

    test('keeps them through Undo and Repeat of the steps before', () => {
      const { picture, history } = createLeft();

      history.undo();
      history.redo();

      expect(picture.rows).toEqual(['brr#']);
    });

    test('keeps the colour of the tool', () => {
      const { picture, history } = createLeft();
      picture.fillStyle = '#00ff00';

      history.undo();

      expect(picture.fillStyle).toBe('#00ff00');
    });

    test('lets a step drawn over them hold them as they are then', () => {
      const { picture, history } = createLeft();
      picture.fillStyle = '#00ff00';
      picture.fillRect(2, 0, 2, 1);
      history.commit();

      history.undo();
      expect(picture.rows).toEqual(['brr#']);
      history.redo();
      expect(picture.rows).toEqual(['brgg']);
    });

    test('puts back the last step when they are wiped', () => {
      const { picture, history } = createLeft();

      expect(history.wipeLeftPixels()).toBe(true);
      expect(picture.rows).toEqual(['brrr']);
      history.undo();
      expect(picture.rows).toEqual(['rrrr']);
      expect(history.wipeLeftPixels()).toBe(false);
    });

    test('leaves a step that holds them when they are wiped', () => {
      const { picture, history } = createLeft();
      picture.fillStyle = '#00ff00';
      picture.fillRect(1, 0, 1, 1);
      history.commit();

      history.wipeLeftPixels();
      expect(picture.rows).toEqual(['bgr#']);
      history.undo();
      expect(picture.rows).toEqual(['brrr']);
    });

    test('keeps them for a step that repeats one from before', () => {
      const { picture, history } = createLeft();

      history.repeatLast();
      history.undo();
      history.redo();
      expect(picture.rows).toEqual(['brr#']);
      history.wipeLeftPixels();
      expect(picture.rows).toEqual(['brrr']);
    });

    test('can still wipe them after the last step was dropped', () => {
      const { picture, history } = createLeft();
      picture.fillStyle = '#00ff00';
      picture.fillRect(1, 0, 1, 1);
      history.commit();

      history.dropLast();
      expect(picture.rows).toEqual(['brr#']);
      history.wipeLeftPixels();
      expect(picture.rows).toEqual(['brrr']);
    });

    test('takes the part in a box out of the picture and the steps', () => {
      const { picture, history } = createLeft();
      history.leavePixels([{ x: 1, y: 0, width: 3, height: 1 }], '#000000');

      history.leaveOutPixels({ x: 0, y: 0, width: 3, height: 1 });
      expect(picture.rows).toEqual(['brr#']);
      history.undo();
      expect(picture.rows).toEqual(['rrr#']);
    });

    test('hides them until Undo goes back to a step from before', () => {
      const { picture, history } = createLeft();

      history.hideLeftPixels();
      expect(picture.rows).toEqual(['brrr']);
      history.undo();
      expect(picture.rows).toEqual(['rrr#']);
    });

    test('shows them again after hiding them', () => {
      const { picture, history } = createLeft();

      history.hideLeftPixels();
      history.showLeftPixels();

      expect(picture.rows).toEqual(['brr#']);
      expect(history.commitIfChanged()).toBe(false);
    });

    test('records a step without them that changes no pixel while hidden', () => {
      const { picture, history } = createLeft();

      history.hideLeftPixels();
      history.commit();
      history.undo();
      expect(picture.rows).toEqual(['brr#']);
      history.redo();
      expect(picture.rows).toEqual(['brrr']);
    });

    test('records no step for a picture as it shows after hiding them', () => {
      const { history } = createLeft();

      history.hideLeftPixels();

      expect(history.commitIfChanged()).toBe(false);
    });

    test('forgets them for a new picture', () => {
      const { picture, history } = createLeft();

      history.clear();
      // A new picture, as File > New gives it.
      picture.fillStyle = '#ff0000';
      picture.fillRect(0, 0, 4, 1);
      history.commit();
      paint(picture, '#0000ff');
      history.commit();
      history.undo();

      expect(picture.rows).toEqual(['rrrr']);
      // No step of the old picture can come back, so the record is the
      // only thing that tells whether they were forgotten.
      expect(
        (history as unknown as { leftPixels?: unknown }).leftPixels,
      ).toBeUndefined();
      expect(history.wipeLeftPixels()).toBe(false);
    });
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
