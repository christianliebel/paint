import type { MenuEntry, MenuSeparator } from '../models/menu';
import {
  blurMenuBar,
  clickMenuBarEntry,
  endMenuBarPointer,
  enterMenuBarItem,
  enterSubMenuWindow,
  getMenuBarHelpText,
  reachMenuBarSeparator,
  takesHelpText,
  getMenuBarItem,
  getMenuBarKeyStep,
  highlightMenuBarEntry,
  isMenuBarActive,
  getOutsidePress,
  isMenuBarHoldingRightButton,
  leaveMenuBarEntry,
  leaveSubMenuEntryForFrame,
  MENU_BAR_OFF,
  type MenuBarState,
  passSubMenuDelay,
  pressMenuBarItem,
  pressOutsideMenuBar,
  releaseMenuBarEntry,
  releaseMenuBarItem,
  releaseOutsideMenuBar,
  SUB_MENU_DELAY,
} from './menu-bar';

/**
 * Builds the entries of a menu from captions with their mnemonics after
 * "&", "|" for a separator, "-" before a grey entry and an array for a
 * sub menu, whose caption comes first.
 */
function build(
  items: (string | (string | string[])[])[],
): (MenuEntry | MenuSeparator)[] {
  return items.map((item) => {
    if (item === '|') {
      return { separator: true };
    }
    const [text, ...sub] = Array.isArray(item) ? item : [item];
    const caption = (text as string).replace(/^-/, '');
    const index = caption.indexOf('&');
    const plain = caption.replace('&', '');
    return {
      caption: plain,
      mnemonic: caption[index + 1],
      helpText: `${plain}.`,
      ...(sub.length ? { entries: build(sub as string[]) } : {}),
      ...((text as string).startsWith('-') ? { grey: true } : {}),
    };
  });
}

/**
 * Menus shaped like Paint's, with the entries that are grey with nothing
 * selected at 100 %.
 */
const MENUS: MenuEntry[] = build([
  ['&File', '&New', '&Open...', '|', 'E&xit'],
  ['&Edit', '&Undo', '-&Repeat', '|', '-Cu&t', '-&Copy', 'Select &All'],
  [
    '&View',
    '&Tool Box',
    '&Color Box',
    '&Status Bar',
    '|',
    ['&Zoom', '-&Normal Size', '&Large Size', 'C&ustom...', '|', '-Show &Grid'],
    '&View Bitmap',
    '-T&ext Toolbar',
  ],
  ['&Image', '&Flip/Rotate...', '&Invert Colors'],
  ['&Options', '&Edit Colors...'],
  ['&Help', '&Help Topics', '|', '&About Paint'],
]) as MenuEntry[];
const FILE = 0;
const EDIT = 1;
const VIEW = 2;
const IMAGE = 3;
const HELP = 5;
const ZOOM = 4;
const VIEW_BITMAP = 5;

const isEnabled = (entry: MenuEntry): boolean =>
  !(entry as MenuEntry & { grey?: boolean }).grey;

/**
 * The parts of a key press: a name, Alt and the code of its place.
 */
function keyOf(name: string, altKey = false, ctrlKey = false) {
  const code = /^[a-z]$/i.test(name) ? `Key${name.toUpperCase()}` : name;
  return { key: name, code, altKey, ctrlKey, metaKey: false };
}

/**
 * Feeds key presses (and the release of Alt or F10, written "^Alt") into
 * the bar, and returns the state and the last chosen entry.
 */
function keys(
  start: MenuBarState,
  ...names: string[]
): { state: MenuBarState; chosen?: string } {
  let state = start;
  let chosen: string | undefined;
  for (const name of names) {
    const up = name.startsWith('^');
    const [key, alt] = name.replace('^', '').split('+').reverse();
    const step = getMenuBarKeyStep(
      state,
      MENUS,
      // A browser tells of Alt held at the press of Alt itself as well.
      keyOf(key, !!alt || (!up && key === 'Alt')),
      up ? 'up' : 'down',
      isEnabled,
    );
    state = step.state;
    chosen = step.choose?.caption ?? chosen;
  }
  return { state, chosen };
}

/**
 * The bar with a menu open, as the keys or the mouse leave it.
 */
const open = (
  item: number,
  highlight = -1,
  more?: Partial<MenuBarState>,
): MenuBarState => ({ ...MENU_BAR_OFF, item, open: true, highlight, ...more });
const active = (item: number): MenuBarState => ({ ...MENU_BAR_OFF, item });

/**
 * Returns the parts of the state that the readings are about.
 */
const closedLater = (state: MenuBarState) => passSubMenuDelay(state, MENUS);

const shape = ({
  item,
  open: isOpen,
  highlight,
  sub,
  subHighlight,
}: MenuBarState) => ({ item, open: isOpen, highlight, sub, subHighlight });

describe('the mouse on the menu bar', () => {
  // Measured in Windows 95: the press opens the menu, nothing highlighted.
  test('a press on an item opens its menu', () => {
    expect(shape(pressMenuBarItem(MENU_BAR_OFF, MENUS, VIEW))).toEqual(
      shape(open(VIEW)),
    );
    expect(shape(pressMenuBarItem(active(FILE), MENUS, VIEW))).toEqual(
      shape(open(VIEW)),
    );
  });

  // Measured: the release after the opening press changes nothing; the
  // item of the open menu pressed again closes it at the release.
  test('the open item closes its menu at the release', () => {
    const opened = pressMenuBarItem(MENU_BAR_OFF, MENUS, VIEW);
    expect(releaseMenuBarItem(opened).open).toBe(true);
    const pressedAgain = pressMenuBarItem(open(VIEW), MENUS, VIEW);
    expect(pressedAgain.open).toBe(true);
    expect(releaseMenuBarItem(pressedAgain)).toEqual(MENU_BAR_OFF);
    // Measured: held from View along the bar and released on Image.
    const dragged = enterMenuBarItem(opened, MENUS, IMAGE);
    expect(shape(releaseMenuBarItem(dragged))).toEqual(shape(open(IMAGE)));
    // Measured: pressed again on View's open menu, moved to Image (its menu
    // opens) and released there: everything closes.
    const movedOn = enterMenuBarItem(pressedAgain, MENUS, IMAGE);
    expect(shape(movedOn)).toEqual(shape(open(IMAGE)));
    expect(releaseMenuBarItem(movedOn)).toEqual(MENU_BAR_OFF);
    // Measured: a press on the item marked by Alt opens its menu.
    expect(shape(pressMenuBarItem(active(VIEW), MENUS, VIEW))).toEqual(
      shape(open(VIEW)),
    );
  });

  // Measured, timed from press to press: two clicks on View up to 495 ms
  // apart kept the menu open, nothing highlighted; from 515 ms apart the
  // second click closed it (500 to 510 ms: either).
  test.each([
    [400, true],
    [495, true],
    [515, false],
    [560, false],
  ])('a second press %i ms after the first: open %s', (pause, stays) => {
    const opened = pressMenuBarItem(MENU_BAR_OFF, MENUS, VIEW, 1000);
    const second = pressMenuBarItem(
      releaseMenuBarItem(opened),
      MENUS,
      VIEW,
      1000 + pause,
    );
    expect(shape(releaseMenuBarItem(second))).toEqual(
      shape(stays ? open(VIEW) : MENU_BAR_OFF),
    );
  });

  // Measured: the pointer moved between two quick presses on View; the
  // menu stayed open from 2 to the left or above to 1 to the right or
  // below. Not measured: moves in both directions at once (the corners).
  test.each([
    [-2, 0, true],
    [-1, 0, true],
    [0, 0, true],
    [1, 0, true],
    [-3, 0, false],
    [2, 0, false],
    [3, 0, false],
    [6, 0, false],
    [12, 0, false],
    [0, -2, true],
    [0, -1, true],
    [0, 1, true],
    [0, -3, false],
    [0, 2, false],
    [0, 3, false],
    [-2, -2, true],
    [1, 1, true],
    [-3, 1, false],
  ])('a second press moved by (%i, %i): open %s', (dx, dy, stays) => {
    const first = { x: 79, y: 31 };
    const opened = pressMenuBarItem(
      MENU_BAR_OFF,
      MENUS,
      VIEW,
      1000,
      'mouse',
      first,
    );
    const second = pressMenuBarItem(
      releaseMenuBarItem(opened),
      MENUS,
      VIEW,
      1300,
      'pen',
      { x: first.x + dx, y: first.y + dy },
    );
    expect(shape(releaseMenuBarItem(second))).toEqual(
      shape(stays ? open(VIEW) : MENU_BAR_OFF),
    );
  });

  // Not measured: a third quick click is the first of the next double
  // click; a menu that the pointer opened along the bar, without a press,
  // has no first click. A pen clicks as the mouse does.
  test('a double click counts from the press that opened the menu', () => {
    const opened = pressMenuBarItem(MENU_BAR_OFF, MENUS, VIEW, 1000, 'pen');
    const second = releaseMenuBarItem(
      pressMenuBarItem(opened, MENUS, VIEW, 1200, 'pen'),
    );
    expect(shape(second)).toEqual(shape(open(VIEW)));
    const third = pressMenuBarItem(second, MENUS, VIEW, 1300);
    expect(releaseMenuBarItem(third)).toEqual(MENU_BAR_OFF);
    const entered = enterMenuBarItem(opened, MENUS, IMAGE);
    const pressed = pressMenuBarItem(entered, MENUS, IMAGE, 1100);
    expect(releaseMenuBarItem(pressed)).toEqual(MENU_BAR_OFF);
  });

  // The application's own: a second tap of a finger on the open item
  // closes the menu, however quickly it follows.
  test('two quick taps make no double click', () => {
    const tapped = releaseMenuBarItem(
      endMenuBarPointer(
        pressMenuBarItem(MENU_BAR_OFF, MENUS, VIEW, 1000, 'touch'),
      ),
    );
    expect(shape(tapped)).toEqual(shape(open(VIEW)));
    const again = pressMenuBarItem(tapped, MENUS, VIEW, 1100, 'touch');
    expect(releaseMenuBarItem(again)).toEqual(MENU_BAR_OFF);
    // A mouse press after a tap is no second click either.
    const clicked = pressMenuBarItem(tapped, MENUS, VIEW, 1100);
    expect(releaseMenuBarItem(clicked)).toEqual(MENU_BAR_OFF);
  });

  // Measured: the item under the pointer shows nothing while no menu is
  // open; with a menu open, its menu opens; with the bar made active by
  // Alt, the mark moves.
  test.each<[string, MenuBarState, MenuBarState]>([
    ['not active', MENU_BAR_OFF, MENU_BAR_OFF],
    ['a menu open', open(VIEW, 2), open(IMAGE)],
    ['the bar active', active(FILE), active(IMAGE)],
  ])('entering Image with %s', (_, start, expected) => {
    expect(shape(enterMenuBarItem(start, MENUS, IMAGE))).toEqual(
      shape(expected),
    );
  });

  // Measured: Status Bar chosen by a release after a press on View; a
  // click on a grey entry or a separator changes nothing.
  test.each<[string, number, string | undefined]>([
    ['Status Bar', 2, 'Status Bar'],
    ['the grey Text Toolbar', 6, undefined],
    ['a separator', 3, undefined],
    ['Zoom, which has a sub menu', ZOOM, undefined],
  ])('the release on %s', (_, index, chosen) => {
    const step = releaseMenuBarEntry(
      open(VIEW, index),
      MENUS,
      0,
      index,
      isEnabled,
    );
    expect(step.choose?.caption).toBe(chosen);
    expect(step.state.open).toBe(!chosen);
  });

  test('the release on an entry of the sub menu chooses it', () => {
    const state = open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 1 });
    expect(
      releaseMenuBarEntry(state, MENUS, 1, 1, isEnabled).choose?.caption,
    ).toBe('Large Size');
    expect(
      releaseMenuBarEntry(state, MENUS, 1, 0, isEnabled).choose,
    ).toBeUndefined();
  });

  // Measured: the left button closes the menu and acts; the right button
  // with a menu open does nothing at all; pressed on View and released on
  // the picture, everything closes.
  test('presses and releases outside of the menus', () => {
    expect(pressOutsideMenuBar(open(VIEW, 1), 0)).toEqual(MENU_BAR_OFF);
    expect(pressOutsideMenuBar(active(FILE), 0)).toEqual(MENU_BAR_OFF);
    expect(pressOutsideMenuBar(open(VIEW, 1), 2)).toEqual(open(VIEW, 1));
    expect(isMenuBarHoldingRightButton(open(VIEW, 1), 2)).toBe(true);
    expect(isMenuBarHoldingRightButton(open(VIEW, 1), 0)).toBe(false);
    expect(isMenuBarHoldingRightButton(MENU_BAR_OFF, 2)).toBe(false);
    expect(releaseOutsideMenuBar(open(VIEW))).toEqual(MENU_BAR_OFF);
    expect(releaseOutsideMenuBar(MENU_BAR_OFF)).toEqual(MENU_BAR_OFF);
  });

  // A press beside the application in a closed shadow root is heard only
  // after it has gone through the page: the request for the browser's menu
  // that comes with it has passed, and nothing can be kept any more.
  test('a press outside of the menus heard after it passed', () => {
    expect(getOutsidePress(open(VIEW, 1), 2, false, false)).toBe('keep');
    expect(getOutsidePress(open(VIEW, 1), 2, false, true)).toBe('leave');
    expect(getOutsidePress(active(FILE), 2, true, true)).toBe('leave');
    expect(getOutsidePress(open(VIEW, 1), 0, false, true)).toBe('press');
    expect(getOutsidePress(MENU_BAR_OFF, 2, false, false)).toBe('press');
  });

  // Measured: with only the bar active (Alt), the right button pressed and
  // released on the picture does nothing, File stays marked; one Esc then
  // ends the bar.
  test('the right button while the bar is only active', () => {
    expect(isMenuBarHoldingRightButton(active(FILE), 2)).toBe(true);
    expect(isMenuBarHoldingRightButton(active(FILE), 0)).toBe(false);
    const pressed = pressOutsideMenuBar(active(FILE), 2);
    expect(pressed).toEqual(active(FILE));
    const released = releaseOutsideMenuBar(pressed);
    expect(released).toEqual(active(FILE));
    expect(keys(released, 'Escape').state).toEqual(MENU_BAR_OFF);
  });

  // Outside of the application, a press with the bar only active ends it
  // and is not kept; with a menu open it is kept, as on the picture.
  test('the right button outside of the application', () => {
    expect(isMenuBarHoldingRightButton(active(FILE), 2, false)).toBe(false);
    expect(pressOutsideMenuBar(active(FILE), 2, false)).toEqual(MENU_BAR_OFF);
    expect(isMenuBarHoldingRightButton(open(VIEW, 1), 2, false)).toBe(true);
    expect(pressOutsideMenuBar(open(VIEW, 1), 2, false)).toEqual(open(VIEW, 1));
  });
});

describe('Down and Up in a sub menu that the pointer opened', () => {
  const shown = open(VIEW, ZOOM, { sub: ZOOM });

  // Measured: the sub menu takes the key, Down highlights its first entry,
  // Up its last, grey ones as well; Zoom stays highlighted. Esc closes the
  // sub menu, the second Esc the menu, the third the bar.
  test.each([
    ['ArrowDown', 0],
    ['ArrowUp', 4],
  ])('%s', (key, subHighlight) => {
    const taken = keys(shown, key).state;
    expect(shape(taken)).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM, subHighlight })),
    );
    expect(shape(keys(taken, 'Escape').state)).toEqual(shape(open(VIEW, ZOOM)));
    expect(shape(keys(taken, 'Escape', 'Escape').state)).toEqual(
      shape(active(VIEW)),
    );
    expect(keys(taken, 'Escape', 'Escape', 'Escape').state).toEqual(
      MENU_BAR_OFF,
    );
  });

  // Measured: the pointer moved into the sub menu (Normal Size) and back
  // onto Zoom: Normal Size stays highlighted, Down highlights Large Size in
  // the sub menu. Esc 1 highlights Normal Size again, Esc 2 closes the sub
  // menu, Esc 3 the menu, Esc 4 the bar.
  test('the pointer back on Zoom after it was in the sub menu', () => {
    const [inSub] = highlightMenuBarEntry(shown, 1, 0);
    const [back, restarts] = highlightMenuBarEntry(
      leaveMenuBarEntry(inSub, 1),
      0,
      ZOOM,
    );
    expect(restarts).toBe(false);
    expect(shape(back)).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 })),
    );
    const down = keys(back, 'ArrowDown').state;
    expect(shape(down)).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 1 })),
    );
    expect(shape(keys(down, 'Escape').state)).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 })),
    );
    expect(shape(keys(down, 'Escape', 'Escape').state)).toEqual(
      shape(open(VIEW, ZOOM)),
    );
    expect(shape(keys(down, 'Escape', 'Escape', 'Escape').state)).toEqual(
      shape(active(VIEW)),
    );
    expect(keys(down, 'Escape', 'Escape', 'Escape', 'Escape').state).toEqual(
      MENU_BAR_OFF,
    );
  });

  // Not measured: the pointer back in the sub menu after it had left it.
  test('the pointer back in the sub menu', () => {
    const [inSub] = highlightMenuBarEntry(shown, 1, 0);
    const [again] = highlightMenuBarEntry(leaveMenuBarEntry(inSub, 1), 1, 1);
    expect(shape(keys(again, 'Escape').state)).toEqual(shape(open(VIEW, ZOOM)));
  });

  // Measured: out of the sub menu onto the picture and back onto Zoom:
  // nothing highlighted in the sub menu, Down highlights its first entry,
  // Esc 1 closes the sub menu, Esc 2 the menu, Esc 3 the bar.
  test('the pointer back on Zoom from the picture', () => {
    const [inSub] = highlightMenuBarEntry(shown, 1, 0);
    const out = leaveMenuBarEntry(leaveMenuBarEntry(inSub, 1), 0);
    expect(shape(out)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    const [back] = highlightMenuBarEntry(out, 0, ZOOM);
    expect(shape(back)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    const down = keys(back, 'ArrowDown').state;
    expect(shape(down)).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 })),
    );
    expect(shape(keys(down, 'Escape').state)).toEqual(shape(open(VIEW, ZOOM)));
    expect(shape(keys(down, 'Escape', 'Escape').state)).toEqual(
      shape(active(VIEW)),
    );
  });

  // Measured: Right opens the next menu, Left closes the sub menu with Zoom
  // staying highlighted, Enter, V (View Bitmap), Home and End change
  // nothing, L chooses Large Size.
  test.each<[string, MenuBarState]>([
    ['ArrowRight', open(IMAGE, 0)],
    ['ArrowLeft', open(VIEW, ZOOM)],
    ['Enter', shown],
    ['v', shown],
    ['Home', shown],
    ['End', shown],
  ])('%s with nothing highlighted in it', (key, expected) => {
    const result = keys(shown, key);
    expect(shape(result.state)).toEqual(shape(expected));
    expect(result.chosen).toBeUndefined();
  });

  test('the letter of an entry of the sub menu chooses it', () => {
    const result = keys(shown, 'l');
    expect(result.chosen).toBe('Large Size');
    expect(result.state).toEqual(MENU_BAR_OFF);
  });

  // Once Down has given the keys to the sub menu, Enter chooses there.
  test('Enter after Down in the sub menu', () => {
    const taken = keys(shown, 'ArrowDown', 'ArrowDown').state;
    expect(taken.subActive).toBe(true);
    expect(keys(taken, 'Enter').chosen).toBe('Large Size');
  });

  // Measured: Enter after the pointer left the sub menu for the picture,
  // nothing highlighted in it, changes nothing.
  test('Enter after the pointer left the sub menu', () => {
    const [inSub] = highlightMenuBarEntry(shown, 1, 0);
    const out = leaveMenuBarEntry(leaveMenuBarEntry(inSub, 1), 0);
    const result = keys(out, 'Enter');
    expect(result.state).toEqual(out);
    expect(result.chosen).toBeUndefined();
  });

  // Enter in a sub menu that shows a highlight chooses it, also where the
  // keys have not been in it yet.
  test('Enter on a highlighted entry of the sub menu', () => {
    const result = keys({ ...shown, subHighlight: 1 }, 'Enter');
    expect(result.chosen).toBe('Large Size');
  });

  // Right opens the sub menu afresh: an entry the pointer left earlier
  // counts no more, and Esc closes it.
  test('a sub menu opened by Right', () => {
    const opened = keys(
      { ...open(VIEW, ZOOM), subLeft: 0 },
      'ArrowRight',
    ).state;
    expect(shape(opened)).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 })),
    );
    expect(shape(keys(opened, 'Escape').state)).toEqual(
      shape(open(VIEW, ZOOM)),
    );
  });

  // A sub menu closed and opened again forgets where the pointer left it:
  // Esc after Down then closes it.
  test('a sub menu opened again', () => {
    const [inSub] = highlightMenuBarEntry(shown, 1, 0);
    const left = leaveMenuBarEntry(inSub, 1);
    const closed = keys(left, 'ArrowLeft').state;
    const again = clickMenuBarEntry(closed, MENUS, ZOOM);
    const down = keys(again, 'ArrowDown').state;
    expect(shape(keys(down, 'Escape').state)).toEqual(shape(open(VIEW, ZOOM)));
  });
});

/**
 * Returns the parts of the state that the readings are about after each
 * further Esc, until the bar is no longer active.
 */
function escapeChain(state: MenuBarState) {
  const chain = [];
  for (let next = state; next.item >= 0 && chain.length < 5;) {
    next = keys(next, 'Escape').state;
    chain.push(shape(next));
  }
  return chain;
}

const STATUS_BAR = 2;
const SEPARATOR = 3;
const TEXT_TOOLBAR = 6;

describe('the pointer gone on from the sub menu', () => {
  const shown = open(VIEW, ZOOM, { sub: ZOOM });
  const [inSub] = highlightMenuBarEntry(shown, 1, 0);
  const left = leaveMenuBarEntry(inSub, 1);
  const [back] = highlightMenuBarEntry(left, 0, ZOOM);
  const lingering = (index: number) => highlightMenuBarEntry(back, 0, index);
  const withSub = { sub: ZOOM, subHighlight: 0 };
  const zoomOpen = open(VIEW, ZOOM, withSub);

  // Measured: from Zoom (back from the sub menu, Normal Size highlighted)
  // onto Status Bar, View Bitmap or the grey Text Toolbar: that entry is
  // highlighted at once, the sub menu still shows with Normal Size
  // highlighted until the delay has passed.
  test.each([STATUS_BAR, VIEW_BITMAP, TEXT_TOOLBAR])(
    'onto the entry %s',
    (index) => {
      const [moved, restarts] = lingering(index);
      expect(restarts).toBe(true);
      // Further moves on the entry leave the bar as it is.
      expect(highlightMenuBarEntry(moved, 0, index)[0]).toBe(moved);
      expect(shape(moved)).toEqual(shape(open(VIEW, index, withSub)));
      expect(shape(passSubMenuDelay(moved, MENUS))).toEqual(
        shape(open(VIEW, index)),
      );
    },
  );

  // Measured: while the sub menu still shows, the keys act in View's menu
  // from Status Bar; Esc 1 closes the menu, Esc 2 ends the bar.
  test.each<[string, MenuBarState, string | undefined]>([
    ['ArrowDown', open(VIEW, ZOOM), undefined],
    ['ArrowUp', open(VIEW, 1), undefined],
    ['Enter', MENU_BAR_OFF, 'Status Bar'],
    ['ArrowRight', open(IMAGE, 0), undefined],
    ['ArrowLeft', open(EDIT, 0), undefined],
    ['Escape', active(VIEW), undefined],
  ])('%s from Status Bar', (key, expected, chosen) => {
    const [moved] = lingering(STATUS_BAR);
    const result = keys(moved, key);
    expect(shape(result.state)).toEqual(shape(expected));
    expect(result.chosen).toBe(chosen);
  });

  // Not measured: out of the menu from Status Bar while the sub menu of
  // Zoom waits for its delay: that sub menu closes after the delay.
  test('out of the menu from the entry the pointer moved to', () => {
    const [moved] = lingering(STATUS_BAR);
    const out = leaveMenuBarEntry(moved, 0);
    expect(shape(out)).toEqual(shape(open(VIEW, -1, withSub)));
    expect(shape(passSubMenuDelay(out, MENUS))).toEqual(shape(open(VIEW)));
  });

  // Measured: the status bar tells of the entry the pointer moved to, not
  // of Normal Size, while the sub menu still shows.
  test.each([
    [STATUS_BAR, 'Status Bar.'],
    [TEXT_TOOLBAR, 'Text Toolbar.'],
  ])('the help text on the entry %s', (index, text) => {
    const [moved] = lingering(index);
    expect(getMenuBarHelpText(moved, MENUS)).toBe(text);
    expect(getMenuBarHelpText(back, MENUS)).toBe('Normal Size.');
  });

  // Further moves on the entry change nothing in the sub menu that still
  // shows.
  test('moves on the entry the pointer moved to', () => {
    const [moved] = lingering(STATUS_BAR);
    const [again, restarts] = highlightMenuBarEntry(moved, 0, STATUS_BAR);
    expect(restarts).toBe(false);
    expect(again).toEqual(moved);
  });

  // Back onto Zoom while the sub menu still shows, the sub menu closes and
  // opens afresh after the delay: what the pointer did before counts no
  // more. Down then gives the keys to it, Esc closes it, and a move on Zoom
  // keeps the highlight of Down.
  test('the sub menu opened afresh', () => {
    const out = leaveMenuBarEntry(left, 0);
    const [moved] = highlightMenuBarEntry(out, 0, STATUS_BAR);
    const [onZoom] = highlightMenuBarEntry(moved, 0, ZOOM);
    const reopened = passSubMenuDelay(onZoom, MENUS);
    const down = keys(reopened, 'ArrowDown').state;
    expect(shape(down)).toEqual(shape(zoomOpen));
    expect(shape(keys(down, 'Escape').state)).toEqual(shape(open(VIEW, ZOOM)));
    const [moveOnZoom] = highlightMenuBarEntry(down, 0, ZOOM);
    expect(shape(moveOnZoom)).toEqual(shape(zoomOpen));
  });

  // Not measured: Down after the pointer left the sub menu with nothing
  // highlighted in it, then straight back onto Zoom: the highlight of Down
  // stays.
  test('a key between the sub menu and Zoom', () => {
    const [onSeparator] = highlightMenuBarEntry(inSub, 1, -1);
    const down = keys(leaveMenuBarEntry(onSeparator, 1), 'ArrowDown').state;
    expect(down.subHighlight).toBe(0);
    const [again] = highlightMenuBarEntry(down, 0, ZOOM);
    expect(again.subHighlight).toBe(0);
  });

  // Measured: Down from View Bitmap highlights the grey Text Toolbar, Enter
  // chooses View Bitmap.
  test('the keys from View Bitmap', () => {
    const [moved] = lingering(VIEW_BITMAP);
    expect(shape(keys(moved, 'ArrowDown').state)).toEqual(
      shape(open(VIEW, TEXT_TOOLBAR)),
    );
    expect(keys(moved, 'Enter').chosen).toBe('View Bitmap');
  });

  // Measured: up from Zoom onto the separator, nothing is highlighted and
  // the sub menu closes at once.
  // Then the keys count from the separator's place: Down highlights Zoom
  // without its sub menu, Up Status Bar, Right opens Image's menu, Enter
  // closes all and chooses nothing, Esc closes the menu.
  test('onto the separator', () => {
    const moved = reachMenuBarSeparator(back, SEPARATOR);
    expect(shape(moved)).toEqual(shape(open(VIEW, SEPARATOR)));
    expect(reachMenuBarSeparator(moved, SEPARATOR)).toBe(moved);
    expect(getMenuBarHelpText(moved, MENUS)).toBe('');
    const down = keys(moved, 'ArrowDown').state;
    expect(shape(down)).toEqual(shape(open(VIEW, ZOOM)));
    expect(passSubMenuDelay(down, MENUS)).toEqual(
      passSubMenuDelay(open(VIEW, ZOOM), MENUS),
    );
    expect(shape(keys(moved, 'ArrowUp').state)).toEqual(
      shape(open(VIEW, STATUS_BAR)),
    );
    expect(shape(keys(moved, 'ArrowRight').state)).toEqual(
      shape(open(IMAGE, 0)),
    );
    const enter = keys(moved, 'Enter');
    expect(enter.state).toEqual(MENU_BAR_OFF);
    expect(enter.chosen).toBeUndefined();
    expect(shape(keys(moved, 'Escape').state)).toEqual(shape(active(VIEW)));
  });

  // Measured: the separator, then out of the menu: Down highlights the
  // first entry, Up the last.
  test('out of the menu from the separator', () => {
    const out = leaveMenuBarEntry(reachMenuBarSeparator(back, SEPARATOR), 0);
    expect(shape(keys(out, 'ArrowDown').state)).toEqual(shape(open(VIEW, 0)));
    expect(shape(keys(out, 'ArrowUp').state)).toEqual(
      shape(open(VIEW, TEXT_TOOLBAR)),
    );
  });

  // Measured: Zoom left before its sub menu showed, on any side, loses
  // the highlight, and the sub menu never opens.
  test('Zoom left before its sub menu showed', () => {
    const out = leaveMenuBarEntry(open(VIEW, ZOOM), 0);
    expect(shape(out)).toEqual(shape(open(VIEW)));
    expect(shape(passSubMenuDelay(out, MENUS))).toEqual(shape(open(VIEW)));
  });

  // Measured: Zoom left through its open sub menu's window, its frame
  // only, keeps Zoom highlighted and the sub menu shown. Not measured: back
  // onto Zoom from that frame and then out of the menu to the left (Zoom
  // loses the highlight here, as without the sub menu's frame).
  test('out through the frame of the sub menu', () => {
    const inside = enterSubMenuWindow(shown);
    const out = leaveMenuBarEntry(inside, 0);
    expect(shape(out)).toEqual(shape(shown));
    expect(shape(closedLater(leaveMenuBarEntry(shown, 0)))).toEqual(
      shape(open(VIEW)),
    );
    const [again] = highlightMenuBarEntry(inside, 0, ZOOM);
    expect(shape(closedLater(leaveMenuBarEntry(again, 0)))).toEqual(
      shape(open(VIEW)),
    );
    const waiting = open(VIEW, ZOOM);
    expect(enterSubMenuWindow(waiting)).toBe(waiting);
  });

  // Into the sub menu's window and straight back onto Zoom: no entry of
  // the sub menu comes back highlighted. An entry already left keeps its
  // place.
  test('into the window of the sub menu and back onto Zoom', () => {
    const [again] = highlightMenuBarEntry(enterSubMenuWindow(shown), 0, ZOOM);
    expect(again.subHighlight).toBe(-1);
    expect(again.subLeft).toBeUndefined();
    const fromEntry = { ...shown, subLeft: 1 };
    expect(enterSubMenuWindow(fromEntry)).toBe(fromEntry);
    // With Large Size highlighted by the keys, it stays highlighted.
    const byKeys = { ...shown, subHighlight: 1, subActive: true };
    const [onZoom] = highlightMenuBarEntry(enterSubMenuWindow(byKeys), 0, ZOOM);
    expect(onZoom.subHighlight).toBe(1);
  });

  // Measured: from the sub menu up its top frame onto the menu's right
  // frame above it, Zoom loses the highlight at once, and the sub menu
  // goes a moment later.
  test('out of the sub menu onto the frame of the menu', () => {
    const onFrame = leaveMenuBarEntry(
      enterSubMenuWindow(leaveSubMenuEntryForFrame(inSub)),
      0,
      true,
    );
    expect(onFrame.highlight).toBe(-1);
    expect(onFrame.sub).toBe(ZOOM);
    expect(getMenuBarHelpText(onFrame, MENUS)).toBe('');
    expect(shape(passSubMenuDelay(onFrame, MENUS))).toEqual(shape(open(VIEW)));
  });

  // Measured: from Normal Size across the sub menu's frame back onto Zoom,
  // nothing is highlighted in the sub menu, which stays open, and the
  // status bar shows Zoom's text (empty in the application's menus); the
  // first Esc highlights Normal Size, the second closes the sub menu.
  // Straight from Normal Size onto Zoom, Normal Size stays highlighted.
  test('back onto Zoom across the frame of the sub menu', () => {
    const [again] = highlightMenuBarEntry(
      leaveSubMenuEntryForFrame(inSub),
      0,
      ZOOM,
    );
    expect(shape(again)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    expect(getMenuBarHelpText(again, MENUS)).toBe('Zoom.');
    expect(escapeChain(again).slice(0, 2)).toEqual([
      shape(zoomOpen),
      shape(open(VIEW, ZOOM)),
    ]);
    expect(shape(back)).toEqual(shape(zoomOpen));
  });

  // Measured: from Normal Size out onto the picture across the frame and
  // back onto Zoom, nothing is highlighted, and the first Esc closes the
  // sub menu.
  test('out of the sub menu across its frame', () => {
    const out = leaveMenuBarEntry(leaveSubMenuEntryForFrame(inSub), 0);
    expect(shape(out)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    const [again] = highlightMenuBarEntry(out, 0, ZOOM);
    expect(shape(again)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    expect(shape(keys(again, 'Escape').state)).toEqual(shape(open(VIEW, ZOOM)));
  });

  // Measured: out of View's menu to the left, or onto its left frame
  // column, from Zoom: nothing highlighted, the sub menu closed a moment
  // later.
  test('out of the menu from Zoom', () => {
    for (const state of [back, shown]) {
      const out = leaveMenuBarEntry(state, 0);
      expect(shape(out)).toEqual(shape({ ...state, highlight: -1 }));
      expect(shape(closedLater(out))).toEqual(shape(open(VIEW)));
    }
  });

  // Measured, the pointer out of the sub menu onto the picture: Enter and
  // V change nothing, Down highlights Normal Size; then each Esc: Normal
  // Size highlighted, the sub menu closed, the menu, the bar.
  test.each(['Enter', 'v', 'ArrowDown'])('%s outside of the menus', (key) => {
    const out = leaveMenuBarEntry(left, 0);
    const result = keys(out, key);
    expect(result.chosen).toBeUndefined();
    expect(escapeChain(result.state)).toEqual([
      shape(zoomOpen),
      shape(open(VIEW, ZOOM)),
      shape(active(VIEW)),
      shape(MENU_BAR_OFF),
    ]);
  });

  // Measured: Left there highlights Normal Size, the sub menu staying; each
  // Esc then closes one level.
  test('Left outside of the menus', () => {
    const out = leaveMenuBarEntry(left, 0);
    const result = keys(out, 'ArrowLeft').state;
    expect(shape(result)).toEqual(shape(zoomOpen));
    expect(escapeChain(result)).toEqual([
      shape(open(VIEW, ZOOM)),
      shape(active(VIEW)),
      shape(MENU_BAR_OFF),
    ]);
  });
});

describe('the pointer on a sub menu opened by keys', () => {
  const opened = keys(open(VIEW), 'z').state;
  const zoomOpen = open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 });

  test('the keys open the sub menu', () => {
    expect(shape(opened)).toEqual(shape(zoomOpen));
  });

  // Measured: the pointer from the tool box onto Zoom takes the highlight
  // from Normal Size. Down highlights it again, and the first Esc keeps it;
  // Enter changes nothing, and the first Esc highlights it.
  test.each(['ArrowDown', 'Enter'])('%s with the pointer on Zoom', (key) => {
    const [onZoom] = highlightMenuBarEntry(opened, 0, ZOOM);
    expect(shape(onZoom)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    const result = keys(onZoom, key);
    expect(result.chosen).toBeUndefined();
    expect(escapeChain(result.state)).toEqual([
      shape(zoomOpen),
      shape(open(VIEW, ZOOM)),
      shape(active(VIEW)),
      shape(MENU_BAR_OFF),
    ]);
  });

  // Measured: the pointer onto Status Bar; Down highlights Zoom without its
  // sub menu, Enter chooses Status Bar.
  test('the pointer on Status Bar', () => {
    const [onStatusBar] = highlightMenuBarEntry(opened, 0, STATUS_BAR);
    expect(passSubMenuDelay(onStatusBar, MENUS).sub).toBe(-1);
    expect(shape(keys(onStatusBar, 'ArrowDown').state)).toEqual(
      shape(open(VIEW, ZOOM)),
    );
    expect(keys(onStatusBar, 'Enter').chosen).toBe('Status Bar');
  });

  // Measured: the pointer over Zoom into the sub menu and out onto the
  // picture. Down highlights Normal Size, Enter changes nothing; the first
  // Esc closes the sub menu either way.
  test.each(['ArrowDown', 'Enter'])('%s after the sub menu', (key) => {
    const [onZoom] = highlightMenuBarEntry(opened, 0, ZOOM);
    const [inSub] = highlightMenuBarEntry(onZoom, 1, 0);
    const out = leaveMenuBarEntry(leaveMenuBarEntry(inSub, 1), 0);
    const result = keys(out, key);
    expect(result.chosen).toBeUndefined();
    expect(escapeChain(result.state)).toEqual([
      shape(open(VIEW, ZOOM)),
      shape(active(VIEW)),
      shape(MENU_BAR_OFF),
    ]);
  });
});

describe('the pointer in a menu and the sub menu', () => {
  // Measured: the highlight moves at once; the open sub menu stays until
  // the delay has passed, then it closes.
  test('the sub menu opens and closes after the delay', () => {
    const [onZoom, startsZoom] = highlightMenuBarEntry(open(VIEW, 2), 0, ZOOM);
    expect(startsZoom).toBe(true);
    expect(onZoom.sub).toBe(-1);
    const shown = passSubMenuDelay(onZoom, MENUS);
    expect(shape(shown)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    const [onBitmap] = highlightMenuBarEntry(shown, 0, VIEW_BITMAP);
    expect(onBitmap.sub).toBe(ZOOM);
    expect(passSubMenuDelay(onBitmap, MENUS).sub).toBe(-1);
  });

  // Measured once: back on Zoom before the sub menu closed, it closes at
  // once and opens again after the delay.
  test('back on the entry of the sub menu', () => {
    const shown = open(VIEW, VIEW_BITMAP, { sub: ZOOM });
    const [back, restarts] = highlightMenuBarEntry(shown, 0, ZOOM);
    expect(restarts).toBe(true);
    expect(back.sub).toBe(-1);
    expect(passSubMenuDelay(back, MENUS).sub).toBe(ZOOM);
  });

  // Measured: Zoom stays highlighted while the pointer is in the sub menu
  // or has gone out of the menus through it; a place outside takes the
  // highlight away otherwise.
  test('leaving an entry', () => {
    expect(leaveMenuBarEntry(open(VIEW, 2), 0).highlight).toBe(-1);
    const shown = open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 1 });
    const out = leaveMenuBarEntry(leaveMenuBarEntry(shown, 1), 0);
    expect(shape(out)).toEqual(shape(open(VIEW, ZOOM, { sub: ZOOM })));
    expect(leaveMenuBarEntry(shown, 1).subHighlight).toBe(-1);
    const [inSub] = highlightMenuBarEntry(shown, 1, 2);
    expect(inSub).toEqual({
      ...shown,
      subHighlight: 2,
      subActive: true,
      subPointerAway: false,
    });
  });

  // Not measured: from Zoom across View Bitmap into the sub menu before it
  // closed; Zoom stays highlighted while the pointer is in its sub menu.
  test('crossing another entry into the sub menu', () => {
    const crossing = open(VIEW, VIEW_BITMAP, { sub: ZOOM });
    const [inSub, restarts] = highlightMenuBarEntry(crossing, 1, 0);
    expect(restarts).toBe(false);
    expect(shape(inSub)).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 })),
    );
    expect(passSubMenuDelay(inSub, MENUS).sub).toBe(ZOOM);
  });

  // Measured: a click on Zoom opens its sub menu at once.
  test('a click on an entry', () => {
    expect(shape(clickMenuBarEntry(open(VIEW, ZOOM), MENUS, ZOOM))).toEqual(
      shape(open(VIEW, ZOOM, { sub: ZOOM })),
    );
    expect(clickMenuBarEntry(open(VIEW, 2), MENUS, 2)).toEqual(open(VIEW, 2));
  });
});

describe('the keys', () => {
  // Measured: Alt alone and F10 act at their release, File marked;
  // Shift+F10 the same; Alt+V opens View, Tool Box highlighted.
  test.each<[string, string[], MenuBarState]>([
    ['Alt pressed', ['Alt'], MENU_BAR_OFF],
    ['Alt released', ['Alt', '^Alt'], active(FILE)],
    ['F10 released', ['F10', '^F10'], active(FILE)],
    ['Alt+V', ['Alt', 'Alt+v', '^v', '^Alt'], open(VIEW, 0)],
    ['Alt+Q, which no item has', ['Alt', 'Alt+q', '^q', '^Alt'], MENU_BAR_OFF],
    // Not measured: the release of another key than the one pressed.
    ['Alt pressed, F10 released', ['Alt', '^F10'], MENU_BAR_OFF],
  ])('%s', (_, names, expected) => {
    expect(shape(keys(MENU_BAR_OFF, ...names).state)).toEqual(shape(expected));
  });

  // Measured, with the bar active and no menu open.
  test.each<[string, number, string[], MenuBarState]>([
    ['Right moves the mark', FILE, ['ArrowRight'], active(EDIT)],
    ['Left moves the mark', EDIT, ['ArrowLeft'], active(FILE)],
    // The application's own: Paint's window menu lies between them in
    // Windows 95.
    ['Left from File: Help', FILE, ['ArrowLeft'], active(HELP)],
    ['Down opens the menu', VIEW, ['ArrowDown'], open(VIEW, 0)],
    ['Up opens it with its first entry', FILE, ['ArrowUp'], open(FILE, 0)],
    ['Enter opens it', VIEW, ['Enter'], open(VIEW, 0)],
    ['a mnemonic opens its menu', FILE, ['v'], open(VIEW, 0)],
    ['another letter ends it', FILE, ['q'], MENU_BAR_OFF],
    ['Esc ends it', VIEW, ['Escape'], MENU_BAR_OFF],
    ['Alt ends it at the press', VIEW, ['Alt'], MENU_BAR_OFF],
    ['Alt ends it, its release too', VIEW, ['Alt', '^Alt'], MENU_BAR_OFF],
  ])('%s', (_, item, names, expected) => {
    expect(shape(keys(active(item), ...names).state)).toEqual(shape(expected));
  });

  // Measured: Ctrl+Z in the open Edit menu did nothing.
  test('a shortcut does nothing in an open menu', () => {
    const start = open(EDIT, 0);
    const step = getMenuBarKeyStep(
      start,
      MENUS,
      keyOf('z', false, true),
      'down',
      isEnabled,
    );
    expect(step).toEqual({ state: start });
  });

  // Measured, with the bar active and no menu open: after Alt, Ctrl+Z did
  // not undo and Ctrl+V opened no View; after F10, Ctrl+T ended it as well;
  // after Alt and after F10, Ctrl+Shift+Z ended it and did nothing else.
  // Ctrl+1, Ctrl+comma and Ctrl+PgDn did nothing and kept it active. Ctrl
  // alone, pressed and released, kept the bar active.
  test.each<[string, string, MenuBarState]>([
    ['Ctrl+Z ends it', 'z', MENU_BAR_OFF],
    ['Ctrl+V ends it, V being a mnemonic', 'v', MENU_BAR_OFF],
    ['Ctrl+T ends it', 't', MENU_BAR_OFF],
    ['Ctrl+Shift+Z ends it', 'Z', MENU_BAR_OFF],
    ['Ctrl+1 keeps it', '1', active(FILE)],
    ['Ctrl+comma keeps it', ',', active(FILE)],
    ['Ctrl+PgDn keeps it', 'PageDown', active(FILE)],
    ['Ctrl alone keeps it', 'Control', active(FILE)],
  ])('%s', (_, name, expected) => {
    const start = active(FILE);
    const press = keyOf(name, false, true);
    const step = getMenuBarKeyStep(start, MENUS, press, 'down', isEnabled);
    expect(step).toEqual({ state: expected });
    const release = getMenuBarKeyStep(start, MENUS, press, 'up', isEnabled);
    expect(release.state).toEqual(start);
  });

  // Measured, in an open menu (View, Edit).
  test.each<[string, MenuBarState, string[], MenuBarState]>([
    [
      'Up from the first entry: the last, grey',
      open(VIEW, 0),
      ['ArrowUp'],
      open(VIEW, 6),
    ],
    [
      'Up stops on Zoom',
      open(VIEW, VIEW_BITMAP),
      ['ArrowUp'],
      open(VIEW, ZOOM),
    ],
    [
      'Down passes the separator to a grey entry',
      open(EDIT, 1),
      ['ArrowDown'],
      open(EDIT, 3),
    ],
    [
      'Right opens the sub menu',
      open(VIEW, ZOOM),
      ['ArrowRight'],
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 }),
    ],
    [
      'Z opens the sub menu',
      open(VIEW, 0),
      ['z'],
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 }),
    ],
    [
      'Down in the sub menu',
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0, subActive: true }),
      ['ArrowDown'],
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 1 }),
    ],
    [
      'Left closes the sub menu',
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 1, subActive: true }),
      ['ArrowLeft'],
      open(VIEW, ZOOM),
    ],
    [
      'Right in the sub menu: the next menu',
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0, subActive: true }),
      ['ArrowRight'],
      open(IMAGE, 0),
    ],
    [
      'Right on Status Bar: the next menu',
      open(VIEW, 2),
      ['ArrowRight'],
      open(IMAGE, 0),
    ],
    [
      'Right with the pointer resting on Zoom',
      open(VIEW, ZOOM, { sub: ZOOM }),
      ['ArrowRight'],
      open(IMAGE, 0),
    ],
    ['Left: the menu before', open(VIEW, 0), ['ArrowLeft'], open(EDIT, 0)],
    [
      'Down with nothing highlighted: the first',
      open(VIEW),
      ['ArrowDown'],
      open(VIEW, 0),
    ],
    [
      'Up with nothing highlighted: the last',
      open(VIEW),
      ['ArrowUp'],
      open(VIEW, 6),
    ],
    ['Home does nothing', open(EDIT, 4), ['Home'], open(EDIT, 4)],
    ['End does nothing', open(EDIT, 4), ['End'], open(EDIT, 4)],
    ['Tab does nothing', open(VIEW, 0), ['Tab'], open(VIEW, 0)],
    ['a letter that is no mnemonic', open(VIEW, 0), ['q'], open(VIEW, 0)],
    ['Enter on a grey entry', open(EDIT, 4), ['Enter'], MENU_BAR_OFF],
    ['Enter with nothing highlighted', open(VIEW), ['Enter'], MENU_BAR_OFF],
    ['Alt closes everything', open(VIEW, 0), ['Alt', '^Alt'], MENU_BAR_OFF],
    ['F10 closes everything', open(VIEW, 0), ['F10', '^F10'], MENU_BAR_OFF],
    ['Alt+I opens Image', open(VIEW, 0), ['Alt', 'Alt+i'], open(IMAGE, 0)],
    ['I without Alt in View', open(VIEW, 0), ['i'], open(VIEW, 0)],
    ['Esc: the bar stays active', open(VIEW, 0), ['Escape'], active(VIEW)],
    [
      'Enter on Zoom opens its sub menu',
      open(VIEW, ZOOM),
      ['Enter'],
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 }),
    ],
    [
      'Esc closes the sub menu first',
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0, subActive: true }),
      ['Escape'],
      open(VIEW, ZOOM),
    ],
    [
      'Esc with the pointer on Zoom',
      open(VIEW, ZOOM, { sub: ZOOM }),
      ['Escape'],
      open(VIEW, ZOOM),
    ],
    [
      'Esc after the pointer left the sub menu',
      open(VIEW, ZOOM, {
        sub: ZOOM,
        subActive: true,
        subEscapeHighlights: true,
      }),
      ['Escape'],
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 }),
    ],
  ])('%s', (_, start, names, expected) => {
    expect(shape(keys(start, ...names).state)).toEqual(shape(expected));
  });

  // Measured: Enter and a mnemonic choose; a mnemonic acts at once.
  test.each<[MenuBarState, string[], string]>([
    [open(VIEW, 2), ['Enter'], 'Status Bar'],
    [open(VIEW, 0), ['s'], 'Status Bar'],
    [
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 1, subActive: true }),
      ['Enter'],
      'Large Size',
    ],
  ])('choosing %#', (start, names, chosen) => {
    const result = keys(start, ...names);
    expect(result.chosen).toBe(chosen);
    expect(result.state).toEqual(MENU_BAR_OFF);
  });

  test('the letter of an item counts by its place', () => {
    expect(getMenuBarItem(MENUS, { key: 'ı', code: 'KeyI' })).toBe(IMAGE);
    expect(getMenuBarItem(MENUS, { key: '1', code: 'Digit1' })).toBe(-1);
  });
});

// Measured: with a menu open, or with the bar only active, a tool under
// the pointer outside of the menus gives the status bar no text.
describe('takesHelpText', () => {
  test.each<[string, MenuBarState, boolean, boolean]>([
    ['a tool with a menu open', open(VIEW, -1), false, false],
    ['the bar with a menu open', open(VIEW, -1), true, true],
    ['a tool with the bar not active', MENU_BAR_OFF, false, true],
    ['a tool with the bar only active', active(VIEW), false, false],
    ['the bar with the bar only active', active(VIEW), true, true],
  ])('%s', (_, state, fromMenuBar, expected) => {
    expect(takesHelpText(state, fromMenuBar)).toBe(expected);
  });
});

describe('getMenuBarHelpText', () => {
  // Measured: the highlighted entry's text, a grey one's as well; empty
  // otherwise while the bar is active; the usual text once it is closed.
  test.each<[string, MenuBarState, string | undefined]>([
    ['not active', MENU_BAR_OFF, undefined],
    ['active without a menu', active(VIEW), ''],
    ['a menu with nothing highlighted', open(VIEW), ''],
    ['an entry', open(VIEW, 2), 'Status Bar.'],
    ['a grey entry', open(EDIT, 3), 'Cut.'],
    ['an entry with a sub menu', open(VIEW, ZOOM, { sub: ZOOM }), ''],
    [
      'an entry of the sub menu',
      open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 0 }),
      'Normal Size.',
    ],
  ])('%s', (_, state, text) => {
    // Zoom's own text is empty, as in the application's menus.
    const menus = MENUS.map((menu, item) =>
      item === VIEW
        ? {
            ...menu,
            entries: menu.entries?.map((entry, index) =>
              index === ZOOM ? { ...entry, helpText: '' } : entry,
            ),
          }
        : menu,
    );
    expect(getMenuBarHelpText(state, menus)).toBe(text);
    expect(isMenuBarActive(state)).toBe(text !== undefined);
  });
});

describe('the delay of the sub menus', () => {
  // Measured: open between 0.38 and 0.44 s after the pointer arrives.
  test('is 400 ms', () => {
    expect(SUB_MENU_DELAY).toBe(400);
  });
});

/**
 * Cases that were not measured in Windows 95: what the rules do there is
 * the application's choice.
 */
describe('not measured', () => {
  const step = (start: MenuBarState, name: string, more?: object) =>
    getMenuBarKeyStep(
      start,
      MENUS,
      { ...keyOf(name), ...more },
      'down',
      isEnabled,
    ).state;

  // Ctrl+Alt is AltGr on many keyboards; the Command key belongs to the
  // browser, and stands in for Ctrl in the shortcuts.
  test.each([[{ ctrlKey: true }], [{ metaKey: true }]])(
    'Alt+E with %j opens nothing',
    (more) => {
      expect(step(MENU_BAR_OFF, 'e', { altKey: true, ...more })).toEqual(
        MENU_BAR_OFF,
      );
      expect(step(active(FILE), 'e', { altKey: true, ...more })).toEqual(
        active(FILE),
      );
      expect(step(active(FILE), 'e', { altKey: false, ...more })).toEqual(
        MENU_BAR_OFF,
      );
    },
  );

  test('Ctrl with a key that is no character keeps the bar', () => {
    expect(step(active(FILE), 'F1', { ctrlKey: true })).toEqual(active(FILE));
  });

  test('a held Alt or F10 is one press', () => {
    const held = keys(open(VIEW, 0), 'Alt').state;
    const repeated = getMenuBarKeyStep(
      held,
      MENUS,
      { ...keyOf('Alt', true), repeat: true },
      'down',
      isEnabled,
    ).state;
    expect(shape(keys(repeated, '^Alt').state)).toEqual(shape(MENU_BAR_OFF));
    const f10 = getMenuBarKeyStep(
      active(VIEW),
      MENUS,
      { ...keyOf('F10'), repeat: true },
      'down',
      isEnabled,
    ).state;
    expect(f10).toEqual(active(VIEW));
  });

  test('a held arrow key repeats', () => {
    const repeated = getMenuBarKeyStep(
      open(VIEW, 0),
      MENUS,
      { ...keyOf('ArrowDown'), repeat: true },
      'down',
      isEnabled,
    ).state;
    expect(repeated).toEqual(keys(open(VIEW, 0), 'ArrowDown').state);
    expect(repeated).not.toEqual(open(VIEW, 0));
  });

  test('F10 while the bar is only active ends it', () => {
    expect(shape(keys(active(VIEW), 'F10', '^F10').state)).toEqual(
      shape(MENU_BAR_OFF),
    );
  });

  // Alt+S: S is the mnemonic of Status Bar, but of no item of the bar.
  test("Alt with an entry's mnemonic in the open menu does nothing", () => {
    expect(shape(keys(open(VIEW, 0), 'Alt+s').state)).toEqual(
      shape(open(VIEW, 0)),
    );
  });

  test('no sub menu shows while no menu is open', () => {
    const marked = { ...active(VIEW), highlight: ZOOM };
    expect(passSubMenuDelay(marked, MENUS)).toBe(marked);
  });

  // The application's own: Alt pressed, the browser's window loses the
  // focus, Alt released elsewhere.
  test('a lost focus forgets the pressed Alt', () => {
    const armed = keys(MENU_BAR_OFF, 'Alt').state;
    expect(armed.armed).toBe('Alt');
    expect(shape(keys(blurMenuBar(armed), '^Alt').state)).toEqual(
      shape(MENU_BAR_OFF),
    );
  });
});

// Measured: another window made active closes a menu opened by the mouse,
// one opened by the keys and the bar made active by Alt.
test.each<[string, MenuBarState]>([
  ['a menu', open(VIEW, 1)],
  ['a sub menu', open(VIEW, ZOOM, { sub: ZOOM, subHighlight: 1 })],
  ['the active bar', active(FILE)],
  ['nothing', MENU_BAR_OFF],
])('another window made active: %s', (_, state) => {
  expect(blurMenuBar(state)).toEqual(MENU_BAR_OFF);
});

/**
 * The application's own: a finger has no hover, and the browser tells that
 * it entered an item just before its press. Windows 95 has no touch.
 */
describe('a finger on the bar', () => {
  /**
   * A tap: the finger enters the item, presses and lifts; the page hears the
   * lift before the item does.
   */
  const tap = (state: MenuBarState, item: number, type = 'touch') =>
    releaseMenuBarItem(
      endMenuBarPointer(
        pressMenuBarItem(
          enterMenuBarItem(state, MENUS, item, type),
          MENUS,
          item,
        ),
      ),
    );

  test('a tap on another item opens its menu', () => {
    const file = tap(MENU_BAR_OFF, FILE);
    expect(shape(file)).toEqual(shape(open(FILE)));
    const edit = tap(file, EDIT);
    expect(shape(edit)).toEqual(shape(open(EDIT)));
    expect(shape(tap(edit, VIEW))).toEqual(shape(open(VIEW)));
  });

  test("a tap on the open menu's item closes it", () => {
    expect(tap(tap(MENU_BAR_OFF, FILE), FILE)).toEqual(MENU_BAR_OFF);
    expect(tap(tap(tap(MENU_BAR_OFF, FILE), EDIT), EDIT)).toEqual(MENU_BAR_OFF);
  });

  test('a tap on an item while the keys made the bar active', () => {
    expect(shape(tap(active(FILE), EDIT))).toEqual(shape(open(EDIT)));
  });

  test('a finger slid along the bar and lifted', () => {
    // Pressed on File, which the press opened, slid to Edit: Edit stays.
    const pressed = pressMenuBarItem(MENU_BAR_OFF, MENUS, FILE);
    const slid = enterMenuBarItem(pressed, MENUS, EDIT, 'touch');
    expect(shape(releaseMenuBarItem(slid))).toEqual(shape(open(EDIT)));
    // A tap on Edit, whose menu the slide left open, closes it.
    expect(tap(releaseMenuBarItem(slid), EDIT)).toEqual(MENU_BAR_OFF);
    // Pressed on the open File, slid to Edit: everything closes, as with
    // the mouse.
    const again = pressMenuBarItem(open(FILE), MENUS, FILE);
    const slidOn = enterMenuBarItem(again, MENUS, EDIT, 'touch');
    expect(releaseMenuBarItem(slidOn)).toEqual(MENU_BAR_OFF);
  });

  test("what a finger's enter left does not outlive its touch", () => {
    // Pressed on File, slid to Edit, lifted in the menu on a grey entry,
    // which leaves the menu open: the next tap on Edit closes it, and so
    // does a click of the mouse there.
    const pressed = pressMenuBarItem(MENU_BAR_OFF, MENUS, FILE);
    const slid = enterMenuBarItem(pressed, MENUS, EDIT, 'touch');
    expect(slid.touchOpened).toBe(EDIT);
    const lifted = endMenuBarPointer(slid);
    expect(lifted.touchOpened).toBeUndefined();
    expect(shape(lifted)).toEqual(shape(open(EDIT)));
    expect(tap(lifted, EDIT)).toEqual(MENU_BAR_OFF);
    expect(tap(lifted, EDIT, 'mouse')).toEqual(MENU_BAR_OFF);
    // Nothing to forget: the state itself comes back.
    expect(endMenuBarPointer(lifted)).toBe(lifted);
  });

  test('only a finger leaves something for its press', () => {
    // The press takes what the enter left, whatever it does with it.
    const entered = enterMenuBarItem(open(FILE), MENUS, EDIT, 'touch');
    expect(pressMenuBarItem(entered, MENUS, EDIT).touchOpened).toBeUndefined();
    // The mouse entering the next item takes a finger's leftover away.
    expect(
      enterMenuBarItem(entered, MENUS, VIEW, 'mouse').touchOpened,
    ).toBeUndefined();
    // A pointer of no named kind counts as the mouse.
    const unnamed = enterMenuBarItem(open(FILE), MENUS, EDIT);
    expect(unnamed.touchOpened).toBeUndefined();
    expect(releaseMenuBarItem(pressMenuBarItem(unnamed, MENUS, EDIT))).toEqual(
      MENU_BAR_OFF,
    );
  });

  // Measured with the mouse: entering Edit opens it, a click on it then
  // closes everything at the release. The pen is treated as the mouse; not
  // measured: a pen that cannot hover enters an item only with its press,
  // like a finger, and then closes the menu as the mouse's click does.
  test.each(['mouse', 'pen'])('the %s is unchanged', (type) => {
    expect(tap(tap(MENU_BAR_OFF, FILE, type), EDIT, type)).toEqual(
      MENU_BAR_OFF,
    );
  });
});

describe('F1 on the menu bar', () => {
  // Measured: F1 with the File menu open closed the menu and opened Help
  // Topics. Not measured: F1 on the active bar without a menu.
  test('closes the bar and chooses Help Topics', () => {
    expect(keys(open(FILE, 0), 'F1')).toEqual({
      state: MENU_BAR_OFF,
      chosen: 'Help Topics',
    });
    expect(keys({ ...MENU_BAR_OFF, item: EDIT }, 'F1')).toEqual({
      state: MENU_BAR_OFF,
      chosen: 'Help Topics',
    });
  });

  test('leaves F1 to the application while the bar is not active', () => {
    expect(keys(MENU_BAR_OFF, 'F1').chosen).toBeUndefined();
  });
});
