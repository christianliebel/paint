import { createStorage, createThrowingStorage } from '../testing/storage';
import {
  addToHistory,
  fromScreen,
  getHelpButtons,
  getHelpTopicsPlace,
  getHelpTopicsSize,
  getFrameDelta,
  getFrameKeyStep,
  getMovedPlace,
  getNextTab,
  getPushedHelpTopicsPlace,
  getStoredHelpTab,
  getStoredHelpTopicsPlace,
  getTopicBarRows,
  getTopicTextTop,
  getTopicsFoundLayout,
  getTopicsFoundPlace,
  getTopicsFoundWidth,
  getTopicWindowHeight,
  goBack,
  HELP_TAB_KEY,
  HELP_TOPICS_PLACE_KEY,
  hitTopicWindowFrame,
  keepHelpWindowInRoom,
  stepTopicFrame,
  type FrameHold,
  resizeTopicWindow,
  storeHelpTab,
  storeHelpTopicsPlace,
  TOPIC_SCROLL_BAR,
  TOPIC_TEXT_RIGHT,
  TOPIC_WRAP_EXTRA,
} from './help-windows';
import { limitFrameDrag } from './sizing-frame';

describe('the help windows', () => {
  // Measured: Ctrl+Tab and Ctrl+Shift+Tab do not wrap.
  it.each`
    tab           | back     | next
    ${'contents'} | ${false} | ${'index'}
    ${'index'}    | ${false} | ${'find'}
    ${'find'}     | ${false} | ${undefined}
    ${'find'}     | ${true}  | ${'index'}
    ${'contents'} | ${true}  | ${undefined}
  `('goes from $tab to $next', ({ tab, back, next }) => {
    expect(getNextTab(tab, back)).toBe(next);
  });

  // Measured: Help Topics at (200, 50) on the screen, Paint maximized.
  it('places the windows by the screen of Windows 95', () => {
    expect(fromScreen({ x: 200, y: 50 })).toEqual({ x: 200, y: 32 });
  });

  // Measured: 434 by 428, and 443 by 443 once Find has been shown.
  it('grows Help Topics once the Find tab was shown', () => {
    expect(getHelpTopicsSize(false)).toEqual({ width: 434, height: 428 });
    expect(getHelpTopicsSize(true)).toEqual({ width: 443, height: 443 });
  });

  // Measured: Open (O), Close (l), Display (D), Print... (P); grey Print...
  // on Index and Find; Display on Find also with no topic found.
  it.each`
    tab           | button       | selected | first        | mnemonic | firstGrey | printGrey
    ${'contents'} | ${'Open'}    | ${true}  | ${'Open'}    | ${'O'}   | ${false}  | ${false}
    ${'contents'} | ${'Close'}   | ${true}  | ${'Close'}   | ${'l'}   | ${false}  | ${false}
    ${'contents'} | ${'Display'} | ${true}  | ${'Display'} | ${'D'}   | ${false}  | ${false}
    ${'contents'} | ${'Open'}    | ${false} | ${'Open'}    | ${'O'}   | ${true}   | ${true}
    ${'index'}    | ${'Open'}    | ${false} | ${'Display'} | ${'D'}   | ${false}  | ${true}
    ${'find'}     | ${'Close'}   | ${true}  | ${'Display'} | ${'D'}   | ${false}  | ${true}
    ${'find'}     | ${'Close'}   | ${false} | ${'Display'} | ${'D'}   | ${false}  | ${true}
  `(
    'shows $first on $tab ($selected)',
    ({ tab, button, selected, first, mnemonic, firstGrey, printGrey }) => {
      const [one, print] = getHelpButtons(tab, button, selected);
      expect(one).toEqual({ caption: first, mnemonic, disabled: firstGrey });
      expect(print).toEqual({
        caption: 'Print...',
        mnemonic: 'P',
        disabled: printGrey,
      });
    },
  );

  // Measured: the last tab is remembered across sessions.
  it('remembers the last tab', () => {
    const storage = createStorage();
    expect(getStoredHelpTab(storage)).toBe('contents');
    storeHelpTab('find', storage);
    expect(storage.getItem(HELP_TAB_KEY)).toBe('find');
    expect(getStoredHelpTab(storage)).toBe('find');
    storage.setItem(HELP_TAB_KEY, 'other');
    expect(getStoredHelpTab(storage)).toBe('contents');
    expect(getStoredHelpTab(null)).toBe('contents');
  });

  it('keeps going without a storage that works', () => {
    const broken = createThrowingStorage();
    expect(getStoredHelpTab(broken)).toBe('contents');
    expect(() => storeHelpTab('index', broken)).not.toThrow();
    expect(getStoredHelpTopicsPlace(broken)).toBeUndefined();
    expect(() => storeHelpTopicsPlace({ x: 1, y: 2 }, broken)).not.toThrow();
  });

  it('keeps a place only when the window was moved', () => {
    expect(getMovedPlace({ x: 1, y: 2 }, { x: 1, y: 2 })).toBeUndefined();
    expect(getMovedPlace({ x: 1, y: 2 }, { x: 1, y: 3 })).toEqual({
      x: 1,
      y: 3,
    });
    expect(getMovedPlace({ x: 1, y: 2 }, { x: 0, y: 2 })).toEqual({
      x: 0,
      y: 2,
    });
    expect(getMovedPlace(undefined, { x: 1, y: 2 })).toEqual({ x: 1, y: 2 });
    expect(getMovedPlace({ x: 1, y: 2 }, undefined)).toBeUndefined();
  });

  // Measured on a screen of 800 by 600, its windows' bottoms limited to
  // row 568, which the room stands for here (from row 18, so that the
  // room's places are the screen's): Help Topics grown to 443 by 443 at
  // three places opened pushed just into the screen; at 434 by 428 from
  // (0, 350); at its own place nothing is kept.
  it.each`
    left                  | width  | height | kept
    ${{ x: 360, y: 170 }} | ${443} | ${443} | ${{ x: 357, y: 125 }}
    ${{ x: 200, y: 140 }} | ${443} | ${443} | ${{ x: 200, y: 125 }}
    ${{ x: 43, y: 140 }}  | ${443} | ${443} | ${{ x: 43, y: 125 }}
    ${{ x: 0, y: 350 }}   | ${434} | ${428} | ${{ x: 0, y: 140 }}
    ${{ x: 357, y: 125 }} | ${434} | ${428} | ${undefined}
    ${undefined}          | ${434} | ${428} | ${undefined}
  `(
    'keeps $kept for Help Topics left at $left',
    ({ left, width, height, kept }) => {
      const room = { x: 0, y: 18, width: 800, height: 550 };
      expect(getPushedHelpTopicsPlace(left, room, { width, height })).toEqual(
        kept,
      );
    },
  );

  // Measured: Help Topics opens where it was dragged to after a restart.
  it('remembers where Help Topics was left', () => {
    const storage = createStorage();
    expect(getStoredHelpTopicsPlace(storage)).toBeUndefined();
    storeHelpTopicsPlace({ x: 120, y: -4 }, storage);
    expect(getStoredHelpTopicsPlace(storage)).toEqual({ x: 120, y: -4 });
    storage.setItem(HELP_TOPICS_PLACE_KEY, '{"x":1.5,"y":2}');
    expect(getStoredHelpTopicsPlace(storage)).toBeUndefined();
    storage.setItem(HELP_TOPICS_PLACE_KEY, 'null');
    expect(getStoredHelpTopicsPlace(storage)).toBeUndefined();
    expect(getStoredHelpTopicsPlace(null)).toBeUndefined();
  });

  // Measured: 46 rows above the text and 6 below; 315 high for a text of
  // 263 rows; at most 508.
  it('fits the topic window to its text', () => {
    expect(getTopicWindowHeight(263)).toBe(315);
    expect(getTopicWindowHeight(93)).toBe(145);
    expect(getTopicWindowHeight(600)).toBe(508);
    expect(getTopicWindowHeight(263, 300)).toBe(300);
    expect(getTopicWindowHeight(0)).toBe(52);
    // Not measured: a room lower than the window's frame and bar.
    expect(getTopicWindowHeight(263, 30)).toBe(52);
  });

  // Measured: narrowed by its frame, the bar shows one row from 207 pixels
  // on, two from 142 to 206, three below; the text begins 21 rows lower
  // for each row more.
  it.each`
    width  | rows | textTop
    ${281} | ${1} | ${46}
    ${208} | ${1} | ${46}
    ${207} | ${1} | ${46}
    ${206} | ${2} | ${67}
    ${205} | ${2} | ${67}
    ${143} | ${2} | ${67}
    ${142} | ${2} | ${67}
    ${141} | ${3} | ${88}
    ${140} | ${3} | ${88}
    ${120} | ${3} | ${88}
    ${113} | ${3} | ${88}
  `(
    'shows the bar in $rows rows at $width pixels',
    ({ width, rows, textTop }) => {
      expect(getTopicBarRows(width)).toBe(rows);
      expect(getTopicTextTop(rows)).toBe(textTop);
    },
  );

  // Not measured: the height of a window with a bar of two rows, by the
  // text's top that was measured.
  it('fits the text below a bar of more rows', () => {
    expect(getTopicWindowHeight(263, Number.POSITIVE_INFINITY, 2)).toBe(336);
    expect(getTopicWindowHeight(0, Number.POSITIVE_INFINITY, 3)).toBe(94);
  });

  // Measured on the window (510, 59)-(790, 566): the sizing frame is its
  // outer 4 pixels at every side and corner; each corner reaches 22 pixels
  // along both of its sides.
  it.each`
    x      | y      | horizontal  | vertical
    ${510} | ${300} | ${'left'}   | ${'middle'}
    ${513} | ${300} | ${'left'}   | ${'middle'}
    ${514} | ${300} | ${'-'}      | ${'-'}
    ${509} | ${300} | ${'-'}      | ${'-'}
    ${789} | ${300} | ${'right'}  | ${'middle'}
    ${650} | ${60}  | ${'middle'} | ${'top'}
    ${650} | ${563} | ${'middle'} | ${'bottom'}
    ${650} | ${566} | ${'middle'} | ${'bottom'}
    ${650} | ${562} | ${'-'}      | ${'-'}
    ${650} | ${567} | ${'-'}      | ${'-'}
    ${531} | ${566} | ${'left'}   | ${'bottom'}
    ${532} | ${566} | ${'middle'} | ${'bottom'}
    ${790} | ${545} | ${'right'}  | ${'bottom'}
    ${790} | ${544} | ${'right'}  | ${'middle'}
    ${511} | ${60}  | ${'left'}   | ${'top'}
    ${789} | ${565} | ${'right'}  | ${'bottom'}
    ${789} | ${60}  | ${'right'}  | ${'top'}
    ${511} | ${565} | ${'left'}   | ${'bottom'}
    ${510} | ${80}  | ${'left'}   | ${'top'}
    ${510} | ${81}  | ${'left'}   | ${'middle'}
    ${769} | ${59}  | ${'right'}  | ${'top'}
    ${768} | ${59}  | ${'middle'} | ${'top'}
    ${513} | ${62}  | ${'left'}   | ${'top'}
    ${514} | ${63}  | ${'-'}      | ${'-'}
    ${650} | ${62}  | ${'middle'} | ${'top'}
    ${650} | ${63}  | ${'-'}      | ${'-'}
    ${787} | ${300} | ${'right'}  | ${'middle'}
    ${786} | ${300} | ${'-'}      | ${'-'}
  `(
    'takes the frame at ($x, $y) at $horizontal $vertical',
    ({ x, y, horizontal, vertical }) => {
      const handle = hitTopicWindowFrame(
        { x: x - 510, y: y - 59 },
        { width: 281, height: 508 },
      );
      expect(handle ?? { horizontal: '-', vertical: '-' }).toEqual({
        horizontal,
        vertical,
      });
    },
  );

  // Measured: the left side dragged 60 to the left gave (450, 59), 341
  // wide; dragged smaller, the window stopped at 112 by 27.
  it('sizes the topic window by its frame down to 112 by 27', () => {
    const box = { x: 510, y: 59, width: 281, height: 508 };
    expect(
      resizeTopicWindow(
        box,
        { horizontal: 'left', vertical: 'middle' },
        { x: -60, y: 0 },
      ),
    ).toEqual({ x: 450, y: 59, width: 341, height: 508 });
    expect(
      resizeTopicWindow(
        box,
        { horizontal: 'right', vertical: 'bottom' },
        { x: -400, y: -600 },
      ),
    ).toEqual({ x: 510, y: 59, width: 112, height: 27 });
    expect(
      resizeTopicWindow(
        box,
        { horizontal: 'middle', vertical: 'bottom' },
        { x: 0, y: 60 },
      ),
    ).toEqual({ x: 510, y: 59, width: 281, height: 568 });
  });

  // Measured: Topics Found pushed to the screen's right edge.
  it('keeps a window inside the room', () => {
    const room = { x: 0, y: 0, width: 800, height: 582 };
    expect(
      keepHelpWindowInRoom({ x: 537, y: 170, width: 294, height: 238 }, room),
    ).toEqual({ x: 506, y: 170 });
    expect(
      keepHelpWindowInRoom({ x: 10, y: 400, width: 900, height: 238 }, room),
    ).toEqual({ x: 0, y: 344 });
  });

  // Measured: rectangle, ellipse, straight line, then Back grey.
  it('goes back through the topics shown, without a way forward', () => {
    let history = addToHistory([], 'rectangle');
    expect(goBack(history)).toBeUndefined();
    history = addToHistory(addToHistory(history, 'ellipse'), 'line');
    history = goBack(history)!;
    expect(history).toEqual(['rectangle', 'ellipse']);
    history = goBack(history)!;
    expect(history).toEqual(['rectangle']);
    expect(goBack(history)).toBeUndefined();
  });

  // Measured: Help Topics opens where it was dragged to; kept in the room.
  it('opens Help Topics where it was left, kept in the room', () => {
    const size = { width: 434, height: 428 };
    const large = { x: 0, y: 0, width: 1400, height: 813 };
    const small = { x: 10, y: 20, width: 700, height: 500 };
    expect(getHelpTopicsPlace(undefined, large, size)).toEqual({
      x: 200,
      y: 32,
    });
    expect(getHelpTopicsPlace(undefined, small, size)).toEqual({
      x: 210,
      y: 52,
    });
    expect(getHelpTopicsPlace({ x: 900, y: 300 }, large, size)).toEqual({
      x: 900,
      y: 300,
    });
    expect(getHelpTopicsPlace({ x: 900, y: 300 }, small, size)).toEqual({
      x: 276,
      y: 92,
    });
    expect(
      getHelpTopicsPlace({ x: 900, y: 300 }, { ...small, width: 400 }, size),
    ).toEqual({ x: 10, y: 92 });
  });

  // Measured: an arrow along a side held moved it, kept at the left and
  // the right side and at each corner, lost at the top and the bottom; an
  // arrow across a side held moved nothing and joined the side it points
  // to.
  it.each`
    horizontal  | vertical    | x     | y     | toH         | toV         | byX   | byY   | keptX    | keptY
    ${'middle'} | ${'bottom'} | ${0}  | ${9}  | ${'middle'} | ${'bottom'} | ${0}  | ${9}  | ${false} | ${false}
    ${'middle'} | ${'top'}    | ${0}  | ${-9} | ${'middle'} | ${'top'}    | ${0}  | ${-9} | ${false} | ${false}
    ${'right'}  | ${'middle'} | ${-9} | ${0}  | ${'right'}  | ${'middle'} | ${-9} | ${0}  | ${true}  | ${false}
    ${'left'}   | ${'middle'} | ${-9} | ${0}  | ${'left'}   | ${'middle'} | ${-9} | ${0}  | ${true}  | ${false}
    ${'right'}  | ${'bottom'} | ${9}  | ${0}  | ${'right'}  | ${'bottom'} | ${9}  | ${0}  | ${true}  | ${true}
    ${'right'}  | ${'bottom'} | ${0}  | ${9}  | ${'right'}  | ${'bottom'} | ${0}  | ${9}  | ${true}  | ${true}
    ${'middle'} | ${'bottom'} | ${9}  | ${0}  | ${'right'}  | ${'bottom'} | ${0}  | ${0}  | ${false} | ${false}
    ${'right'}  | ${'middle'} | ${0}  | ${9}  | ${'right'}  | ${'bottom'} | ${0}  | ${0}  | ${true}  | ${false}
    ${'middle'} | ${'top'}    | ${-9} | ${0}  | ${'left'}   | ${'top'}    | ${0}  | ${0}  | ${false} | ${false}
    ${'left'}   | ${'top'}    | ${-9} | ${0}  | ${'left'}   | ${'top'}    | ${-9} | ${0}  | ${true}  | ${true}
    ${'left'}   | ${'top'}    | ${0}  | ${-9} | ${'left'}   | ${'top'}    | ${0}  | ${-9} | ${true}  | ${true}
    ${'right'}  | ${'top'}    | ${9}  | ${0}  | ${'right'}  | ${'top'}    | ${9}  | ${0}  | ${true}  | ${true}
    ${'right'}  | ${'top'}    | ${0}  | ${-9} | ${'right'}  | ${'top'}    | ${0}  | ${-9} | ${true}  | ${true}
    ${'left'}   | ${'bottom'} | ${-9} | ${0}  | ${'left'}   | ${'bottom'} | ${-9} | ${0}  | ${true}  | ${true}
    ${'left'}   | ${'bottom'} | ${0}  | ${9}  | ${'left'}   | ${'bottom'} | ${0}  | ${9}  | ${true}  | ${true}
    ${'middle'} | ${'bottom'} | ${-9} | ${0}  | ${'left'}   | ${'bottom'} | ${0}  | ${0}  | ${false} | ${false}
    ${'right'}  | ${'middle'} | ${0}  | ${-9} | ${'right'}  | ${'top'}    | ${0}  | ${0}  | ${true}  | ${false}
  `(
    'steps the $horizontal $vertical frame by ($x, $y)',
    ({ horizontal, vertical, x, y, toH, toV, byX, byY, keptX, keptY }) => {
      expect(getFrameKeyStep({ horizontal, vertical }, { x, y })).toEqual({
        handle: { horizontal: toH, vertical: toV },
        by: { x: byX, y: byY },
        kept: { x: keptX, y: keptY },
      });
    },
  );

  describe('an arrow on the frame held', () => {
    const room = { x: 0, y: 0, width: 1024, height: 768 };
    const box = { x: 510, y: 59, width: 281, height: 300 };
    const hold = (
      horizontal: 'left' | 'middle' | 'right',
      vertical: 'top' | 'middle' | 'bottom',
      by = { x: 0, y: 0 },
    ) => ({
      handle: { horizontal, vertical },
      start: { x: 100, y: 200 },
      box,
      by,
    });

    /**
     * Holds the frame at the given handle, drags it by the given way, sends
     * the arrows' steps, then moves the pointer by the last way, as the
     * window does; returns the window's box then.
     */
    const run = (
      horizontal: 'left' | 'middle' | 'right',
      vertical: 'top' | 'middle' | 'bottom',
      drag: { x: number; y: number },
      steps: { x: number; y: number }[],
      last: { x: number; y: number },
    ) => {
      let held: FrameHold = hold(horizontal, vertical, drag);
      for (const step of steps) {
        held = stepTopicFrame(held, step, room).hold;
      }
      const by = {
        x: 100 + drag.x + last.x - held.start.x,
        y: 200 + drag.y + last.y - held.start.y,
      };
      return resizeTopicWindow(
        held.box,
        held.handle,
        limitFrameDrag(held.box, held.handle, by, room),
      );
    };
    const DOWN = { x: 0, y: 9 };
    const UP = { x: 0, y: -9 };
    const RIGHT = { x: 9, y: 0 };

    // Measured: an arrow across a side held made the next move size the
    // window at that corner, the side joined following the pointer from
    // there, also after an arrow along the side held before.
    it.each`
      label                    | horizontal  | vertical    | drag                 | steps            | last                | right  | bottom
      ${'bottom, Down, Right'} | ${'middle'} | ${'bottom'} | ${{ x: 15, y: -60 }} | ${[DOWN, RIGHT]} | ${{ x: 30, y: 30 }} | ${821} | ${329}
      ${'right, Right, Down'}  | ${'right'}  | ${'middle'} | ${{ x: -60, y: 20 }} | ${[RIGHT, DOWN]} | ${{ x: 30, y: 30 }} | ${770} | ${389}
      ${'right, Down'}         | ${'right'}  | ${'middle'} | ${{ x: 20, y: 15 }}  | ${[DOWN]}        | ${{ x: 0, y: 0 }}   | ${811} | ${359}
      ${'bottom, Right'}       | ${'middle'} | ${'bottom'} | ${{ x: 15, y: 20 }}  | ${[RIGHT]}       | ${{ x: 0, y: 0 }}   | ${791} | ${379}
    `(
      'joins a side without a jump: $label',
      ({ horizontal, vertical, drag, steps, last, right, bottom }) => {
        const to = run(horizontal, vertical, drag, steps, last);
        expect(to.x + to.width).toBe(right);
        expect(to.y + to.height).toBe(bottom);
      },
    );

    const LEFT = { x: -9, y: 0 };

    // Measured: after an arrow across the bottom side held, a second arrow
    // moved the side joined 9 pixels its way at once; Left with the bottom
    // side held joined the left side, Up with the right side held the top
    // side, each then following the pointer.
    it.each`
      label                     | horizontal  | vertical    | steps             | last                | left   | top   | right  | bottom
      ${'bottom, Right, Right'} | ${'middle'} | ${'bottom'} | ${[RIGHT, RIGHT]} | ${{ x: 0, y: 0 }}   | ${510} | ${59} | ${800} | ${359}
      ${'bottom, Right, Left'}  | ${'middle'} | ${'bottom'} | ${[RIGHT, LEFT]}  | ${{ x: 0, y: 0 }}   | ${510} | ${59} | ${782} | ${359}
      ${'bottom, Left'}         | ${'middle'} | ${'bottom'} | ${[LEFT]}         | ${{ x: -30, y: 0 }} | ${480} | ${59} | ${791} | ${359}
      ${'right, Up'}            | ${'right'}  | ${'middle'} | ${[UP]}           | ${{ x: 0, y: -30 }} | ${510} | ${29} | ${791} | ${359}
    `(
      'moves the side joined: $label',
      ({ horizontal, vertical, steps, last, left, top, right, bottom }) => {
        const to = run(horizontal, vertical, { x: 0, y: 0 }, steps, last);
        expect([to.x, to.y, to.x + to.width, to.y + to.height]).toEqual([
          left,
          top,
          right,
          bottom,
        ]);
      },
    );

    // Measured: the bottom side held at the least height, Up did nothing,
    // Down moved it 9 pixels at once, and the next move put it back under
    // the pointer.
    it('moves the bottom side at the least height', () => {
      let held: FrameHold = hold('middle', 'bottom', { x: 0, y: -600 });
      const up = stepTopicFrame(held, UP, room);
      expect(up.box.height).toBe(27);
      held = up.hold;
      const down = stepTopicFrame(held, DOWN, room);
      expect(down.box.height).toBe(36);
      expect(
        run('middle', 'bottom', { x: 0, y: -600 }, [UP, DOWN], { x: 0, y: 0 })
          .height,
      ).toBe(27);
    });

    // Not measured: a corner pushed past the least height keeps no step,
    // so the arrow back makes the window taller at once.
    it('keeps no step of a corner at the least height', () => {
      const to = run('right', 'bottom', { x: 0, y: -600 }, [UP, DOWN], {
        x: 0,
        y: 0,
      });
      expect(to.height).toBe(36);
    });

    // Measured: the bottom side held 20 lower, Down moved it 9 more, and
    // the next move put it back under the pointer.
    it('moves the bottom side until the pointer moves', () => {
      const { hold: next, box: to } = stepTopicFrame(
        hold('middle', 'bottom', { x: 0, y: 20 }),
        { x: 0, y: 9 },
        room,
      );
      expect(to.height).toBe(329);
      expect(next.start).toEqual({ x: 100, y: 200 });
      expect(next.by).toEqual({ x: 0, y: 29 });
    });

    // Measured: the right side held 20 further, Right moved it 9 more, and
    // the moves that followed kept that.
    it('moves the right side for good', () => {
      const { hold: next, box: to } = stepTopicFrame(
        hold('right', 'middle', { x: 20, y: 0 }),
        { x: 9, y: 0 },
        room,
      );
      expect(to.width).toBe(310);
      expect(next.start).toEqual({ x: 91, y: 200 });
    });

    // Measured: Right with the bottom side held moved nothing; the next
    // move sized the window at the corner.
    it('joins the side an arrow across points to, without a jump', () => {
      const { hold: next, box: to } = stepTopicFrame(
        hold('middle', 'bottom', { x: 15, y: 20 }),
        { x: 9, y: 0 },
        room,
      );
      expect(to).toEqual({ ...box, height: 320 });
      expect(next.handle).toEqual({ horizontal: 'right', vertical: 'bottom' });
      expect(next.start).toEqual({ x: 115, y: 200 });
      expect(next.by).toEqual({ x: 0, y: 20 });
    });

    // Measured: the bottom right corner dragged to the least size, Right
    // moved the right side 9 pixels at once, and the next move sized the
    // window at the corner from there, both sides following at once.
    it('moves a corner at the least size from where it lies', () => {
      const drag = { x: -300, y: -300 };
      const held = hold('right', 'bottom', drag);
      expect(stepTopicFrame(held, RIGHT, room).box).toEqual({
        ...box,
        width: 121,
        height: 27,
      });
      const to = run('right', 'bottom', drag, [RIGHT], { x: 150, y: 150 });
      expect(to).toEqual({ ...box, width: 271, height: 177 });
    });

    // Taken as the same as Right: Down at the corner dragged to the least
    // size makes the window taller at once.
    it('moves a corner at the least height from where it lies', () => {
      const drag = { x: -300, y: -300 };
      const held = hold('right', 'bottom', drag);
      expect(stepTopicFrame(held, DOWN, room).box.height).toBe(36);
      const to = run('right', 'bottom', drag, [DOWN], { x: 150, y: 150 });
      expect(to).toEqual({ ...box, width: 262, height: 186 });
    });

    // Not measured: a side dragged past the room's edge steps from the
    // edge, so the arrow back moves it at once.
    it("steps a side dragged past the room's edge from the edge", () => {
      const held = hold('right', 'middle', { x: 400, y: 0 });
      expect(stepTopicFrame(held, LEFT, room).box.width).toBe(505);
    });

    // Measured: the right side held at the least width, Left did nothing
    // and Right moved it 9 pixels at once. Known difference: the step is
    // kept by the next move here, see stepTopicFrame().
    it('moves the right side at the least width', () => {
      const drag = { x: -300, y: 0 };
      const held = hold('right', 'middle', drag);
      expect(stepTopicFrame(held, LEFT, room).box.width).toBe(112);
      expect(stepTopicFrame(held, RIGHT, room).box.width).toBe(121);
      const to = run('right', 'middle', drag, [LEFT, RIGHT], { x: 0, y: 30 });
      expect(to.width).toBe(121);
    });

    // Measured: at the least size the arrow toward smaller did nothing.
    it('keeps nothing at the least size', () => {
      const least = { ...hold('right', 'middle'), box: { ...box, width: 112 } };
      const { hold: next, box: to } = stepTopicFrame(
        least,
        { x: -9, y: 0 },
        room,
      );
      expect(to.width).toBe(112);
      expect(next.start).toEqual({ x: 100, y: 200 });
      expect(stepTopicFrame(next, { x: 9, y: 0 }, room).box.width).toBe(121);
    });
  });

  it.each`
    horizontal  | vertical    | to                                            | x     | y
    ${'left'}   | ${'middle'} | ${{ x: 501, y: 59, width: 290, height: 300 }} | ${-9} | ${0}
    ${'right'}  | ${'bottom'} | ${{ x: 510, y: 59, width: 290, height: 309 }} | ${9}  | ${9}
    ${'middle'} | ${'top'}    | ${{ x: 510, y: 50, width: 281, height: 309 }} | ${0}  | ${-9}
  `(
    'finds the $horizontal $vertical sides moved by ($x, $y)',
    ({ horizontal, vertical, to, x, y }) => {
      expect(
        getFrameDelta({ x: 510, y: 59, width: 281, height: 300 }, to, {
          horizontal,
          vertical,
        }),
      ).toEqual({ x, y });
    },
  );

  // Measured: restored from being maximized, a topic with a scroll bar
  // wrapped 16 pixels wider, its ink ending before the scroll bar. Here
  // 10, so that no line ends under it.
  it('wraps a restored text no wider than its lines keep from the edge', () => {
    expect(TOPIC_SCROLL_BAR).toBe(16);
    expect(TOPIC_TEXT_RIGHT).toBe(10);
    expect(TOPIC_WRAP_EXTRA).toBe(10);
  });
  // Measured in Windows' own help: the longest title's advance width is
  // taken as its ink from the text's start plus the empty columns after
  // its last character (one; two for keyword 13), see the doc comment.
  it.each`
    longest  | width  | keyword
    ${180}   | ${294} | ${44}
    ${234}   | ${294} | ${36}
    ${242}   | ${296} | ${33}
    ${245}   | ${299} | ${11}
    ${248}   | ${302} | ${6}
    ${268}   | ${322} | ${13}
    ${328}   | ${382} | ${23}
    ${361}   | ${415} | ${12}
    ${406}   | ${460} | ${15}
    ${241.3} | ${296} | ${'not measured'}
  `(
    'makes Topics Found $width wide for $longest (keyword $keyword)',
    ({ longest, width }) => {
      expect(getTopicsFoundWidth(longest)).toBe(width);
    },
  );

  // Measured: list box, Display and Cancel at the least width and wider.
  it.each`
    width  | list   | display | cancel
    ${294} | ${267} | ${125}  | ${206}
    ${296} | ${268} | ${126}  | ${207}
    ${302} | ${274} | ${132}  | ${213}
    ${357} | ${329} | ${187}  | ${268}
    ${460} | ${432} | ${290}  | ${371}
  `('lays out Topics Found $width wide', ({ width, list, display, cancel }) => {
    expect(getTopicsFoundLayout(width)).toEqual({ list, display, cancel });
  });

  // Measured on Windows 95's screen, the help kept above row 568: Help
  // Topics at (300, 50), (400, 50), (-50, 50), (200, 195), (200, 205),
  // (200, 250) and (-300, -18); the same moved by a room that does not
  // start at 0. The row before the last is not measured: a window wider
  // than the room.
  it.each`
    left    | top    | width   | x      | y
    ${327}  | ${176} | ${302}  | ${327} | ${176}
    ${327}  | ${176} | ${460}  | ${327} | ${176}
    ${427}  | ${176} | ${460}  | ${340} | ${176}
    ${-23}  | ${176} | ${294}  | ${0}   | ${176}
    ${227}  | ${321} | ${294}  | ${227} | ${321}
    ${227}  | ${331} | ${294}  | ${227} | ${330}
    ${227}  | ${376} | ${294}  | ${227} | ${330}
    ${327}  | ${176} | ${2454} | ${0}   | ${176}
    ${-273} | ${108} | ${294}  | ${0}   | ${108}
  `(
    'opens Topics Found $width wide from ($left, $top) at ($x, $y)',
    ({ left, top, width, x, y }) => {
      const at = (dx: number, dy: number) => ({
        room: { x: dx, y: dy, width: 800, height: 568 },
        place: { x: left + dx, y: top + dy },
      });
      for (const [dx, dy] of [
        [0, 0],
        [40, 30],
      ]) {
        const { room, place } = at(dx, dy);
        expect(getTopicsFoundPlace(place, width, room)).toEqual({
          x: x + dx,
          y: y + dy,
        });
      }
    },
  );

  // The upper edge cannot be reached in the original. A room lower than
  // the window keeps its top in the room, as the application's other
  // windows do.
  it.each`
    top    | height | y
    ${-18} | ${220} | ${10}
    ${158} | ${220} | ${10}
    ${-40} | ${568} | ${10}
    ${20}  | ${568} | ${20}
  `(
    'opens Topics Found from $top in a room $height high at $y',
    ({ top, height, y }) => {
      const room = { x: 5, y: 10, width: 600, height };
      expect(getTopicsFoundPlace({ x: 30, y: top }, 294, room)).toEqual({
        x: 30,
        y,
      });
    },
  );
});
