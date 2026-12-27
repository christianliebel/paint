import { createStorage, createThrowingStorage } from '../testing/storage';
import {
  addToHistory,
  fromScreen,
  getHelpButtons,
  getHelpTopicsPlace,
  getHelpTopicsSize,
  getMovedPlace,
  getNextTab,
  getPushedHelpTopicsPlace,
  getStoredHelpTab,
  getStoredHelpTopicsPlace,
  getTopicWindowHeight,
  goBack,
  HELP_TAB_KEY,
  HELP_TOPICS_PLACE_KEY,
  keepHelpWindowInRoom,
  storeHelpTab,
  storeHelpTopicsPlace,
} from './help-windows';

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
});
