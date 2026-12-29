import type { DrawingContext } from '../models/drawing-context';
import { Picture } from '../testing/picture';
import { copyBlocks, History } from './history';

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

  describe('keepShownPixels()', () => {
    /**
     * Returns a white picture of 4 by 3 pixels recorded as a step, then
     * painted red on the screen.
     */
    function createRedPicture(): { picture: Picture; history: History } {
      const picture = new Picture(['....', '....', '....']);
      const history = new History({
        canvas: picture,
        previewCanvas: {},
        context: picture,
        document: { dirty: false },
      } as unknown as DrawingContext);
      history.commit();
      picture.fillStyle = '#ff0000';
      picture.fillRect(0, 0, 4, 3);
      return { picture, history };
    }

    test('puts the shown pixels into the steps before, as far as the picture reaches', () => {
      const { picture, history } = createRedPicture();

      history.keepShownPixels([
        { x: -1, y: -1, width: 2, height: 2 },
        { x: 3, y: 2, width: 3, height: 3 },
        { x: 1, y: 1, width: 1, height: 1 },
      ]);
      history.commit();
      history.undo();

      expect(picture.rows).toEqual(['r...', '.r..', '...r']);
    });

    test('changes no step for blocks beside the picture', () => {
      const { picture, history } = createRedPicture();

      history.keepShownPixels([
        { x: 4, y: 0, width: 1, height: 1 },
        { x: 0, y: 3, width: 2, height: 1 },
        { x: -2, y: 0, width: 2, height: 3 },
      ]);
      history.commit();
      history.undo();

      expect(picture.rows).toEqual(['....', '....', '....']);
    });

    test('reads only the part of the picture that the blocks cover', () => {
      const { picture, history } = createRedPicture();
      const getImageData = jest.spyOn(picture, 'getImageData');

      history.keepShownPixels([{ x: 2, y: 1, width: 5, height: 5 }]);
      history.keepShownPixels([{ x: 4, y: 0, width: 2, height: 2 }]);
      history.keepShownPixels([{ x: 1, y: 0, width: 1, height: 1 }]);

      expect(getImageData.mock.calls).toEqual([
        [2, 1, 2, 2],
        [1, 0, 1, 1],
      ]);
    });

    test('puts them into the steps before only where the Undo of the steps after those leaves them', () => {
      const picture = new Picture(['.g.']);
      const history = new History({
        canvas: picture,
        previewCanvas: {},
        context: picture,
        document: { dirty: false },
      } as unknown as DrawingContext);
      history.commit();
      // A step of the whole picture, then two steps of a pixel each.
      picture.fillStyle = '#ffffff';
      picture.fillRect(0, 0, 3, 1);
      history.commit();
      paint(picture, '#00ff00');
      history.commit({ x: 0, y: 0, width: 1, height: 1 });
      picture.fillStyle = '#00ff00';
      picture.fillRect(2, 0, 1, 1);
      history.commit([{ x: 2, y: 0, width: 1, height: 1 }]);
      picture.fillStyle = '#ff0000';
      picture.fillRect(1, 0, 2, 1);

      history.keepShownPixels([{ x: 1, y: 0, width: 2, height: 1 }], true);
      history.undo();
      expect(picture.rows).toEqual(['gr.']);
      history.undo();
      expect(picture.rows).toEqual(['.r.']);
      history.undo();
      expect(picture.rows).toEqual(['.g.']);
    });

    /**
     * Returns a history of the given picture that has recorded it as its
     * first step.
     */
    function recordPicture(picture: Picture): History {
      const history = new History({
        canvas: picture,
        previewCanvas: {},
        context: picture,
        document: { dirty: false },
      } as unknown as DrawingContext);
      history.commit();
      return history;
    }

    /**
     * Paints the given pixels of the first row red, on the screen only.
     */
    function paintRed(picture: Picture, ...columns: number[]): void {
      picture.fillStyle = '#ff0000';
      for (const x of columns) {
        picture.fillRect(x, 0, 1, 1);
      }
    }

    test('puts them into every step before without asUndoLeavesThem', () => {
      const picture = new Picture(['.g.']);
      const history = recordPicture(picture);
      picture.fillStyle = '#ffffff';
      picture.fillRect(0, 0, 3, 1);
      history.commit();
      paintRed(picture, 1);

      history.keepShownPixels([{ x: 1, y: 0, width: 1, height: 1 }]);
      history.undo();

      expect(picture.rows).toEqual(['.r.']);
    });

    test('leaves out the steps that Repeat can bring back', () => {
      const picture = new Picture(['...']);
      const history = recordPicture(picture);
      paint(picture, '#00ff00');
      history.commit({ x: 0, y: 0, width: 1, height: 1 });
      history.undo();
      paintRed(picture, 1);

      history.keepShownPixels([{ x: 1, y: 0, width: 1, height: 1 }], true);
      history.redo();

      expect(picture.rows).toEqual(['g..']);
    });

    test('leaves out the box of the pixels in which a step differs from the one before', () => {
      const picture = new Picture(['.....', '.....', '.....']);
      const history = recordPicture(picture);
      picture.fillStyle = '#00ff00';
      picture.fillRect(1, 1, 1, 1);
      picture.fillRect(3, 1, 1, 1);
      history.commit();
      picture.fillStyle = '#ff0000';
      picture.fillRect(0, 1, 5, 1);
      picture.fillRect(2, 0, 1, 1);
      picture.fillRect(2, 2, 1, 1);

      history.keepShownPixels(
        [
          { x: 0, y: 1, width: 5, height: 1 },
          { x: 2, y: 0, width: 1, height: 1 },
          { x: 2, y: 2, width: 1, height: 1 },
        ],
        true,
      );
      history.undo();

      expect(picture.rows).toEqual(['..r..', 'r...r', '..r..']);
    });

    test('leaves out the box of a change at the first pixel only', () => {
      const picture = new Picture(['...']);
      const history = recordPicture(picture);
      paint(picture, '#00ff00');
      history.commit();
      paintRed(picture, 0, 1);

      history.keepShownPixels([{ x: 0, y: 0, width: 2, height: 1 }], true);
      history.undo();

      expect(picture.rows).toEqual(['.r.']);
    });

    test('leaves out the box of a change down the first column', () => {
      const picture = new Picture(['..', '..']);
      const history = recordPicture(picture);
      picture.fillStyle = '#00ff00';
      picture.fillRect(0, 0, 1, 2);
      history.commit();
      picture.fillStyle = '#ff0000';
      picture.fillRect(0, 0, 2, 1);
      picture.fillRect(0, 1, 1, 1);

      history.keepShownPixels(
        [
          { x: 0, y: 0, width: 2, height: 1 },
          { x: 0, y: 1, width: 1, height: 1 },
        ],
        true,
      );
      history.undo();

      expect(picture.rows).toEqual(['.r', '..']);
    });

    test('leaves out the whole picture for a step of another height', () => {
      const picture = new Picture(['...', '...']);
      const history = recordPicture(picture);
      Object.assign(picture, { height: 3 });
      history.commit();
      paintRed(picture, 1);

      history.keepShownPixels([{ x: 1, y: 0, width: 1, height: 1 }], true);
      history.undo();

      expect(picture.rows).toEqual(['...', '...']);
    });

    test('keeps them in the step before one that changed no pixel', () => {
      const picture = new Picture(['...']);
      const history = recordPicture(picture);
      history.commit({ x: 0, y: 0, width: 3, height: 1 });
      paintRed(picture, 1);

      history.keepShownPixels([{ x: 1, y: 0, width: 1, height: 1 }], true);
      history.undo();

      expect(picture.rows).toEqual(['.r.']);
    });

    test('leaves out the whole picture for a step that changes all of it', () => {
      const picture = new Picture(['.g.']);
      const history = recordPicture(picture);
      paint(picture, '#00ff00');
      history.commit(undefined, true);
      paintRed(picture, 2);

      history.keepShownPixels([{ x: 2, y: 0, width: 1, height: 1 }], true);
      history.undo();

      expect(picture.rows).toEqual(['.g.']);
    });

    test('takes the pixels out of those that Undo left on the screen', () => {
      const { picture, history } = createRedPicture();
      history.leavePixels([{ x: 0, y: 1, width: 4, height: 1 }], '#000000');
      picture.fillStyle = '#ff0000';
      picture.fillRect(1, 1, 1, 1);

      history.keepShownPixels([{ x: 1, y: 1, width: 1, height: 1 }]);
      // The step of that pixel does not make it a side again.
      history.commit({ x: 1, y: 1, width: 1, height: 1 });
      history.undo();

      expect(picture.rows[1]).toBe('#r##');
    });
  });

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

  describe('with pixels left over the picture', () => {
    /**
     * Returns a history over the given picture that has recorded it, and the
     * first pixel painted blue, as steps.
     */
    function createSteps(rows: string[]): {
      picture: Picture;
      history: History;
    } {
      const picture = new Picture(rows);
      const history = new History({
        canvas: picture,
        previewCanvas: {},
        context: picture,
        document: { dirty: false },
      } as unknown as DrawingContext);
      history.commit();
      paint(picture, '#0000ff');
      history.commit();
      return { picture, history };
    }

    /**
     * Returns a picture whose first pixel was painted blue as a step after
     * the first one, with a black pixel left at its end.
     */
    function createLeft(): { picture: Picture; history: History } {
      const { picture, history } = createSteps(['rrrr']);
      history.leavePixels([{ x: 3, y: 0, width: 1, height: 1 }], '#000000');
      return { picture, history };
    }

    /**
     * The steps of createSteps() on five pixels, with four black pixels
     * left over them from the second one on.
     */
    function createWideLeft(): { picture: Picture; history: History } {
      const { picture, history } = createSteps(['rrrrr']);
      history.leavePixels([{ x: 1, y: 0, width: 4, height: 1 }], '#000000');
      return { picture, history };
    }

    /**
     * Expects each of the given rows after one more Undo.
     */
    function expectUndos(
      picture: Picture,
      history: History,
      ...rows: string[]
    ): void {
      for (const row of rows) {
        history.undo();
        expect(picture.rows).toEqual([row]);
      }
    }

    /**
     * Fills the given pixel in the given colour and records that as a step
     * of that pixel's box.
     */
    function dot(
      picture: Picture,
      history: History,
      x: number,
      color: string,
      y = 0,
    ): void {
      picture.fillStyle = color;
      picture.fillRect(x, y, 1, 1);
      history.commit({ x, y, width: 1, height: 1 });
    }

    test('draws them as no step', () => {
      const { picture, history } = createLeft();

      expect(picture.rows).toEqual(['brr#']);
      expect(history.canRedo()).toBe(false);
      history.undo();
      expect(picture.rows).toEqual(['rrr#']);
      expect(history.canUndo()).toBe(false);
    });

    test('keeps them through Undo and Repeat', () => {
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

    test('records no step for the picture as it shows', () => {
      const { history } = createLeft();

      expect(history.commitIfChanged()).toBe(false);
    });

    test('takes them off the screen when they are wiped', () => {
      const { picture, history } = createLeft();

      expect(history.wipeLeftPixels()).toBe(true);
      expect(picture.rows).toEqual(['brrr']);
      history.undo();
      expect(picture.rows).toEqual(['rrrr']);
      expect(history.wipeLeftPixels()).toBe(false);
    });

    test('gives the steps the part in a box when held ones are wiped', () => {
      const { picture, history } = createSteps(['rrrrr']);
      history.leavePixels(
        [
          { x: 2, y: 0, width: 1, height: 1 },
          { x: 4, y: 0, width: 1, height: 1 },
        ],
        '#000000',
      );
      dot(picture, history, 1, '#00ff00');
      history.hideLeftPixels();

      expect(history.wipeLeftPixels({ x: 2, y: 0, width: 2, height: 1 })).toBe(
        false,
      );
      expect(picture.rows).toEqual(['bgrrr']);
      expectUndos(picture, history, 'br#rr', 'rr#rr');
    });

    test('reads nothing of the picture when a box misses them', () => {
      const { picture, history } = createWideLeft();
      dot(picture, history, 0, '#00ff00');
      picture.pixelsRead = 0;

      history.leaveOutPixels({ x: 0, y: 1, width: 5, height: 1 });

      expect(picture.pixelsRead).toBe(0);
      expect(picture.rows).toEqual(['g####']);
    });

    test('reads only the part of the picture around the ones a box hits', () => {
      const { picture, history } = createWideLeft();
      dot(picture, history, 0, '#00ff00');
      picture.pixelsRead = 0;

      history.leaveOutPixels({ x: 2, y: 0, width: 2, height: 1 });

      expect(picture.pixelsRead).toBe(2);
      expect(picture.rows).toEqual(['g#rr#']);
      expectUndos(picture, history, 'b#rr#');
    });

    test('tells whether a step has been recorded since they were left', () => {
      const { picture, history } = createLeft();

      expect(history.hasHeldPixels()).toBe(false);
      dot(picture, history, 1, '#00ff00');
      expect(history.hasHeldPixels()).toBe(true);
    });

    test.each<[string, (history: History) => void, string, boolean]>([
      [
        'takes the part in a box off the screen into the steps, and leaves the others',
        (history) =>
          history.takeLeftPixels({ x: 1, y: 0, width: 2, height: 1 }),
        'grr##',
        true,
      ],
      [
        'shows them again and makes all of them part of the steps',
        (history) => {
          history.hideLeftPixels();
          history.keepLeftPixels();
        },
        'g####',
        false,
      ],
    ])('%s', (_, act, shown, isLeft) => {
      const { picture, history } = createWideLeft();
      dot(picture, history, 0, '#00ff00');

      act(history);

      expect(picture.rows).toEqual([shown]);
      expect(history.hideLeftPixels()).toBe(isLeft);
      history.showLeftPixels();
      expectUndos(picture, history, 'b####', 'r####');
    });

    // Measured in Windows 95 Paint (2 of 2): a Rectangle cancelled by Esc
    // over the sides, then Undo, Undo and Repeat.
    test('makes them part of the steps that Repeat can bring back as well', () => {
      const { picture, history } = createWideLeft();
      dot(picture, history, 0, '#00ff00');
      history.undo();

      history.keepLeftPixels();

      history.undo();
      expect(picture.rows).toEqual(['r####']);
      history.redo();
      history.redo();
      expect(picture.rows).toEqual(['g####']);
    });

    test('takes them all off the screen when held ones that show are wiped with a box', () => {
      const { picture, history } = createSteps(['rrrrr']);
      history.leavePixels([{ x: 2, y: 0, width: 3, height: 1 }], '#000000');
      dot(picture, history, 1, '#00ff00');

      expect(history.wipeLeftPixels({ x: 2, y: 0, width: 1, height: 1 })).toBe(
        true,
      );
      expect(picture.rows).toEqual(['bgrrr']);
      history.undo();
      expect(picture.rows).toEqual(['br#rr']);
    });

    test('gives the steps nothing when ones that are not held are wiped', () => {
      const { picture, history } = createLeft();

      history.wipeLeftPixels({ x: 0, y: 0, width: 4, height: 1 });
      history.undo();

      expect(picture.rows).toEqual(['rrrr']);
    });

    test('makes the ones in the blocks of a step part of it', () => {
      const { picture, history } = createWideLeft();
      picture.fillStyle = '#00ff00';
      picture.fillRect(1, 0, 1, 1);
      history.commit([
        { x: 1, y: 0, width: 1, height: 1 },
        { x: 3, y: 0, width: 1, height: 1 },
      ]);

      expect(picture.rows).toEqual(['bg###']);
      history.wipeLeftPixels();
      expect(picture.rows).toEqual(['bgr#r']);
      history.undo();
      expect(picture.rows).toEqual(['b#r#r']);
    });

    test('leaves them over a step whose box does not cover them', () => {
      const { picture, history } = createLeft();
      dot(picture, history, 1, '#00ff00');

      expect(picture.rows).toEqual(['bgr#']);
      history.undo();
      expect(picture.rows).toEqual(['brr#']);
      history.redo();
      expect(picture.rows).toEqual(['bgr#']);
      history.wipeLeftPixels();
      expect(picture.rows).toEqual(['bgrr']);
      history.undo();
      expect(picture.rows).toEqual(['brrr']);
    });

    test.each([
      ['a box that covers them', { x: 2, y: 0, width: 2, height: 1 }],
      ['no box', undefined],
    ])('makes them part of a step of %s and of the steps before', (_, box) => {
      const { picture, history } = createLeft();
      picture.fillStyle = '#00ff00';
      picture.fillRect(2, 0, 1, 1);
      history.commit(box);

      expect(history.hideHeldPixels()).toBe(false);
      expect(history.wipeLeftPixels()).toBe(false);
      expect(picture.rows).toEqual(['brg#']);
      expectUndos(picture, history, 'brr#', 'rrr#');
    });

    // Measured in Windows 95 Paint (every scene twice): a red Pencil stroke
    // across a side, then a press of the Polygon tool and Esc, then Undo.
    test('keeps the pixels that a stroke across them covers', () => {
      const { picture, history } = createWideLeft();
      dot(picture, history, 2, '#ff0000');
      expect(picture.rows).toEqual(['b#r##']);

      expect(history.hideHeldPixels()).toBe(true);
      expect(picture.rows).toEqual(['brrrr']);
      history.showLeftPixels();
      expect(picture.rows).toEqual(['b#r##']);
      history.undo();
      expect(picture.rows).toEqual(['b####']);
      history.wipeLeftPixels();
      expect(picture.rows).toEqual(['br#rr']);
      history.undo();
      expect(picture.rows).toEqual(['rr#rr']);
    });

    test.each([
      [
        'past the right edge',
        { x: 2, y: 0, width: 4, height: 1 },
        ['br##', 'rrrr'],
      ],
      [
        'past the left edge',
        { x: -1, y: 1, width: 2, height: 1 },
        ['brrr', '#rrr'],
      ],
    ])(
      'makes blocks %s part of the steps in their own rows',
      (_, block, rows) => {
        const { picture, history } = createSteps(['rrrr', 'rrrr']);
        history.leavePixels([block], '#000000');
        history.commit();

        history.undo();

        expect(picture.rows).toEqual(rows);
      },
    );

    test('takes them off the screen and back on', () => {
      const { picture, history } = createLeft();

      expect(history.hideLeftPixels()).toBe(true);
      expect(picture.rows).toEqual(['brrr']);
      expect(history.hideLeftPixels()).toBe(false);
      expect(history.commitIfChanged()).toBe(false);
      history.showLeftPixels();
      expect(picture.rows).toEqual(['brr#']);
      expect(history.commitIfChanged()).toBe(false);
    });

    test('can take them off the screen again after giving them back', () => {
      const { history } = createLeft();

      history.hideLeftPixels();
      history.showLeftPixels();

      expect(history.hideLeftPixels()).toBe(true);
    });

    test('wipes them for good after taking them off the screen', () => {
      const { picture, history } = createLeft();
      dot(picture, history, 1, '#00ff00');

      history.hideLeftPixels();
      history.wipeLeftPixels();
      history.showLeftPixels();
      expect(picture.rows).toEqual(['bgrr']);
      history.undo();
      expect(picture.rows).toEqual(['brrr']);
    });

    test('takes them off the screen only once a step has been recorded over them', () => {
      const { picture, history } = createLeft();

      expect(history.hideHeldPixels()).toBe(false);
      expect(picture.rows).toEqual(['brr#']);
      dot(picture, history, 1, '#00ff00');
      expect(history.hideHeldPixels()).toBe(true);
      expect(picture.rows).toEqual(['bgrr']);
    });

    test('makes them part of a step that the release of a tool has changed', () => {
      const { picture, history } = createLeft();
      picture.fillStyle = '#00ff00';
      picture.fillRect(1, 0, 1, 1);

      expect(history.commitIfChanged()).toBe(true);
      expect(history.wipeLeftPixels()).toBe(false);
      history.undo();
      expect(picture.rows).toEqual(['brr#']);
    });

    // Measured in Windows 95 Paint: Undo of an open polygon right after
    // Image > Attributes.
    test('forgets them when the picture changes its size', () => {
      const { picture, history } = createSteps(['rrrr', 'rrrr']);
      Object.assign(picture, { height: 1 });
      history.commit();
      history.leavePixels([{ x: 1, y: 0, width: 3, height: 1 }], '#000000');

      history.undo();

      expect(picture.rows).toEqual(['brrr', 'rrrr']);
      expect(history.wipeLeftPixels()).toBe(false);
      history.redo();
      expect(picture.rows).toEqual(['brrr']);
    });

    test('leaves what has been drawn over them alone while a press has taken them off the screen', () => {
      const { picture, history } = createLeft();
      history.hideLeftPixels();
      picture.fillStyle = '#00ff00';
      picture.fillRect(3, 0, 1, 1);

      expect(history.wipeLeftPixels()).toBe(false);
      expect(picture.rows).toEqual(['brrg']);
    });

    test('takes no part off the screen that a press has taken off it already', () => {
      const { picture, history } = createLeft();
      history.hideLeftPixels();
      picture.fillStyle = '#00ff00';
      picture.fillRect(3, 0, 1, 1);

      history.leaveOutPixels({ x: 3, y: 0, width: 1, height: 1 });

      expect(picture.rows).toEqual(['brrg']);
    });

    test('does not draw them for Undo while a press has taken them off the screen', () => {
      const { picture, history } = createLeft();
      history.hideLeftPixels();

      history.undo();

      expect(picture.rows).toEqual(['rrrr']);
      history.showLeftPixels();
      expect(picture.rows).toEqual(['rrr#']);
    });

    test('takes the part in a box off the screen for good', () => {
      const { picture, history } = createLeft();
      history.leavePixels([{ x: 1, y: 0, width: 3, height: 1 }], '#000000');

      history.leaveOutPixels({ x: 0, y: 0, width: 3, height: 1 });
      expect(picture.rows).toEqual(['brr#']);
      history.undo();
      expect(picture.rows).toEqual(['rrr#']);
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
      dot(picture, history, 1, '#00ff00');

      history.dropLast();
      expect(picture.rows).toEqual(['brr#']);
      history.wipeLeftPixels();
      expect(picture.rows).toEqual(['brrr']);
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

  // Measured in Windows 95 Paint: a cancelled press of Pick Color or of the
  // Magnifier loses the last step, and after an Undo it brings the undone
  // step back.
  describe('loseLastStep()', () => {
    function undoAll(history: History, picture: Picture): string[] {
      const rows = [picture.rows[0]];
      while (history.canUndo()) {
        history.undo();
        rows.push(picture.rows[0]);
      }
      return rows;
    }

    /**
     * Plays the steps on a white picture of four pixels: a digit draws a
     * line, the pixel of that number in black; U is Undo, R Repeat, P a
     * cancelled press. Returns the picture afterwards and after each Undo.
     */
    function play(steps: string): string[] {
      const picture = new Picture(['....']);
      const history = new History({
        canvas: picture,
        previewCanvas: {},
        context: picture,
        document: { dirty: false },
      } as unknown as DrawingContext);
      history.commit();
      for (const step of steps) {
        if (step === 'U') {
          history.undo();
        } else if (step === 'R') {
          history.redo();
        } else if (step === 'P') {
          history.loseLastStep();
        } else {
          picture.fillStyle = '#000000';
          picture.fillRect(Number(step) - 1, 0, 1, 1);
          history.commit();
        }
      }
      return undoAll(history, picture);
    }

    // Measured in Windows 95 Paint, with lines drawn as the steps: the
    // picture after the cancel, then after each Undo. After an Undo the
    // step brought back stays undone there, so that Undo takes back the
    // step before it under it; here Undo takes it back first.
    test.each([
      ['P', ['....']],
      ['12P', ['#...', '#...', '....']],
      ['12PP', ['#...', '#...', '....']],
      ['12UP', ['##..', '#...', '....']],
      ['12UPP', ['##..', '#...', '....']],
      ['123UUP', ['##..', '#...', '....']],
      ['123P4P', ['##..', '##..', '##..', '#...']],
      ['123UP4P', ['###.', '###.', '##..', '#...']],
      ['12URP', ['#...', '#...', '....']],
      ['123UURP', ['#...', '#...', '....']],
    ])('plays %s', (steps, shown) => {
      expect(play(steps)).toEqual(shown);
    });

    test('goes back to the step before the last one for good', () => {
      const { picture, history } = createHistory();
      paint(picture, '#0000ff');
      history.commit();
      paint(picture, '#00ff00');
      history.commit();

      history.loseLastStep();

      expect(picture.rows).toEqual(['br']);
      expect(history.canRedo()).toBe(false);
      expect(undoAll(history, picture)).toEqual(['br', 'br', 'rr']);
      history.redo();
      history.redo();
      expect(picture.rows).toEqual(['br']);
    });

    test('loses nothing more the second time', () => {
      const { picture, history } = createHistory();
      paint(picture, '#0000ff');
      history.commit();
      paint(picture, '#00ff00');
      history.commit();

      history.loseLastStep();
      history.loseLastStep();

      expect(undoAll(history, picture)).toEqual(['br', 'br', 'rr']);
    });

    test('brings back the step that Undo has taken back', () => {
      const { picture, history } = createHistory();
      paint(picture, '#0000ff');
      history.commit();
      paint(picture, '#00ff00');
      history.commit();
      history.undo();

      history.loseLastStep();

      expect(picture.rows).toEqual(['gr']);
    });

    test('changes nothing without a step', () => {
      const { picture, history } = createHistory();

      history.loseLastStep();

      expect(picture.rows).toEqual(['rr']);
      expect(history.canUndo()).toBe(false);
    });

    // Not built: Windows 95 keeps the new size and puts the pixels of the
    // picture before at its top left.
    test('keeps a last step that changed the size of the picture', () => {
      const { picture, history } = createHistory();
      picture.width = 3;
      history.commit();

      history.loseLastStep();

      expect(picture.width).toBe(3);
      history.undo();
      expect(picture.width).toBe(2);
    });

    test('keeps a last step that changed only the height of the picture', () => {
      const { picture, history } = createHistory();
      picture.height = 2;
      history.commit();

      history.loseLastStep();

      expect(picture.height).toBe(2);
      history.undo();
      expect(picture.height).toBe(1);
    });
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

  test('copies blocks as far as both pictures reach', () => {
    const image = (width: number, height: number, value: number): ImageData =>
      ({
        width,
        height,
        data: new Uint8ClampedArray(4 * width * height).fill(value),
      }) as ImageData;
    const source = image(4, 2, 1);
    const target = image(2, 2, 0);

    copyBlocks(source, target, [{ x: -1, y: -1, width: 6, height: 2 }]);

    expect(
      [...target.data].map((value, index) => (index % 4 ? '' : value)).join(''),
    ).toBe('1100');
  });
});
