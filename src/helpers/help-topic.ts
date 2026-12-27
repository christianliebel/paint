import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { HELP_SHADOW } from './dialog-help';
import { keepHelpWindowInRoom } from './help-windows';

/**
 * What the topic window asks its owner for: to close, to go back, to show
 * Help Topics or the related topics, to copy or print the topic (or copy
 * the given text, a pop-up's), to be
 * minimized or maximized, the size its frame was dragged to, and the
 * height of its text, which its height follows.
 */
export type TopicRequest =
  | { kind: 'close' }
  | { kind: 'back' }
  | { kind: 'topics' }
  | { kind: 'related' }
  | { kind: 'copy'; text?: string }
  | { kind: 'print' }
  | { kind: 'minimize' }
  | { kind: 'maximize' }
  | { kind: 'size'; width: number; height: number }
  | { kind: 'text-height'; height: number };

/**
 * What a key does in the topic window.
 */
export type TopicKey =
  | 'close'
  | 'back'
  | 'topics'
  | 'options'
  | 'next'
  | 'previous'
  | 'activate'
  | 'line-down'
  | 'line-up'
  | 'page-down'
  | 'page-up'
  | 'start'
  | 'end'
  | 'copy';

/**
 * Returns what a key does in the topic window, given the key and the
 * letter it stands for, or nothing.
 *
 * Measured in Windows 95 Paint: Esc closes the window (a pop-up first); B
 * goes back, T opens Help Topics, O opens the Options menu, without Alt;
 * Tab goes to the next hotspot (Shift+Tab to the one before); Enter acts on
 * the focused hotspot; Down and Up scroll a line, PgDn and PgUp a page,
 * Home to the start and End to the end, see getTopicScroll(); Backspace
 * and C do nothing; Ctrl+C and Ctrl+Ins copy the topic, see
 * getCopiedText(), or, while a pop-up shows, the pop-up's own text, see
 * getCopiedPopupText(), and the pop-up stays.
 */
export function getTopicKey(
  key: string,
  letter: string | undefined,
  ctrl = false,
): TopicKey | undefined {
  if (ctrl && (letter === 'c' || key === 'Insert')) {
    return 'copy';
  }
  const keys: Partial<Record<string, TopicKey>> = {
    Escape: 'close',
    Tab: 'next',
    Enter: 'activate',
    ArrowDown: 'line-down',
    ArrowUp: 'line-up',
    PageDown: 'page-down',
    PageUp: 'page-up',
    Home: 'start',
    End: 'end',
  };
  const letters: Partial<Record<string, TopicKey>> = {
    b: 'back',
    t: 'topics',
    o: 'options',
  };
  return keys[key] ?? (letter === undefined ? undefined : letters[letter]);
}

/**
 * How far an arrow key moves a help window whose title is held, or the
 * side of the topic window whose frame is held, in pixels.
 */
export const HELD_KEY_STEP = 9;

/**
 * What a key does while the title or the sizing frame of a help window is
 * held: put the window back, or give it its size back; end the move or
 * the sizing where it is; move the window, or the side held, by a step;
 * or nothing at all.
 */
export type HeldKey = 'back' | 'end' | 'drop' | 'move';

/**
 * Returns what a key does to the help window whose title or sizing frame
 * is held by the pointer, see HeldKey.
 *
 * Measured in Windows 95 Paint, on Help Topics and the topic window, with
 * the title dragged 80 pixels to the right: Esc put the window back at
 * once, and it stayed open (3 of 3 each); Enter ended the move at the new
 * place (2 of 2 and 3 of 3), and on Help Topics it pressed no push button
 * (the book stayed closed). Either way the pointer moved the window no
 * more; on the topic window, the release over one of its push buttons
 * pressed that button, see HelpTopicWindow.releaseLetGoTitle(). Not
 * measured: the release over a push button of Help Topics, which does
 * nothing here. With the topic window's title or frame held, Tab, the
 * letter of a push button, Alt with a letter and F1 did nothing, also not
 * at the release, and the move or the sizing went on (2 of 2); with Help
 * Topics' title held, Tab and a letter did nothing (2 of 2). With the
 * topic window's title held, each arrow moved the window 9 pixels its way
 * at once, and the drag went on from there (top 59, 68 after Down, 98
 * after the pointer moved 30 more; 2 of 2 each); with Help Topics' title
 * held, each arrow did the same (2 of 2 each). The arrows did not stop at
 * the screen's edge: 5 pixels from the right edge, Right moved the window
 * on beyond it; from a top of 5, Up moved it to -4, -13 and -22, further
 * than the pointer can take it; Esc put it back (2 of 2 each). With a term
 * of the topic window focused and its title held, Enter ended the move at
 * the new place and showed no pop-up (2 of 2). With the topic window's
 * title held, Home, Backspace and x did nothing as well, and the window
 * followed each move after them (2 of 2). Not measured: the keys not
 * named, which do nothing here. For the arrows on the frame, see
 * getFrameKeyStep().
 */
export function getTitleDragKey(key: string): HeldKey {
  const keys: Partial<Record<string, HeldKey>> = {
    Escape: 'back',
    Enter: 'end',
    ArrowLeft: 'move',
    ArrowRight: 'move',
    ArrowUp: 'move',
    ArrowDown: 'move',
  };
  return keys[key] ?? 'drop';
}

/**
 * Returns which way and how far an arrow key moves, see getTitleDragKey():
 * nowhere for any other key.
 */
export function getHeldKeyStep(key: string): Point {
  const steps: Partial<Record<string, Point>> = {
    ArrowLeft: { x: -HELD_KEY_STEP, y: 0 },
    ArrowRight: { x: HELD_KEY_STEP, y: 0 },
    ArrowUp: { x: 0, y: -HELD_KEY_STEP },
    ArrowDown: { x: 0, y: HELD_KEY_STEP },
  };
  return steps[key] ?? { x: 0, y: 0 };
}

/**
 * Returns whether a key belongs to the browser rather than to the help:
 * with Ctrl or the Command key, F5 and F12, a modifier alone, and a key
 * that an input method composes. While a help window's title or frame is
 * held such a key does nothing in the help either, but the browser still
 * does with it what it does.
 */
export function isBrowserKey(
  event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'isComposing'>,
): boolean {
  return (
    event.ctrlKey ||
    event.metaKey ||
    event.isComposing ||
    [
      'F5',
      'F12',
      'Process',
      'Shift',
      'Control',
      'Alt',
      'AltGraph',
      'Meta',
    ].includes(event.key)
  );
}

/**
 * Takes a key away from the help while the title or the frame of one of
 * its windows is held, and returns what the key does then, see
 * getTitleDragKey(): nothing for a key of the browser's, see
 * isBrowserKey(), which keeps what the browser does with it.
 */
export function takeHeldKey(event: KeyboardEvent): HeldKey {
  event.stopPropagation();
  if (isBrowserKey(event)) {
    return 'drop';
  }
  event.preventDefault();
  return getTitleDragKey(event.key);
}

/**
 * Ends or goes on with the move of a help window by its title with a key
 * while the title is held, see getTitleDragKey(): an arrow moves the
 * window, and the drag goes on from there. Returns whether the title was
 * held: then the key does nothing else.
 */
export function endTitleDragByKey(
  event: KeyboardEvent,
  window:
    | {
        mousePosition: unknown;
        position: Point;
        moveWindow(): void;
        endTitleDrag(back: boolean): boolean;
      }
    | null
    | undefined,
): boolean {
  if (!window?.mousePosition) {
    return false;
  }
  const does = takeHeldKey(event);
  if (does === 'move') {
    const step = getHeldKeyStep(event.key);
    window.position = {
      x: window.position.x + step.x,
      y: window.position.y + step.y,
    };
    window.moveWindow();
  } else if (does !== 'drop') {
    window.endTitleDrag(does === 'back');
  }
  return true;
}

/**
 * The events heard after a press that keeps a pop-up, see
 * getFollowStep().
 */
export const PRESS_FOLLOWS = [
  'click',
  'contextmenu',
  'pointerdown',
  'keydown',
] as const;

/**
 * Returns what becomes of an event that follows a press that keeps a
 * pop-up, see HelpTopicWindow.holdPopup(): a click that a pointer made (a
 * key's click, which counts no presses, passes) and the menu that the
 * browser opens for the right button are taken; the next press or key
 * after the release ends the watch. An event that a page makes up by
 * script passes.
 */
export function getFollowStep(
  event: Pick<MouseEvent, 'type' | 'isTrusted' | 'detail'>,
  released: boolean,
): 'drop' | 'end' | 'pass' {
  if (event.type === 'pointerdown' || event.type === 'keydown') {
    return released ? 'end' : 'pass';
  }
  return event.isTrusted && (event.type === 'contextmenu' || event.detail > 0)
    ? 'drop'
    : 'pass';
}

/**
 * Returns whether the pointer that holds a title or a frame has been let
 * go without its release being heard: by the next move of the same
 * pointer, or of the mouse, with no button held. The application's own,
 * as the drag of a bar: a finger that holds a title ends its hold when the
 * mouse moves. The window losing the focus and the page being hidden end
 * the hold as well, see watchLostHold().
 */
export function isHoldLost(
  held: number | undefined,
  {
    pointerId,
    pointerType,
    buttons,
  }: Pick<PointerEvent, 'pointerId' | 'pointerType' | 'buttons'>,
): boolean {
  return (
    held !== undefined &&
    buttons === 0 &&
    (pointerId === held || pointerType === 'mouse')
  );
}

/**
 * Ends a hold whose release was not heard, see isHoldLost(): the pointer
 * held is given by held(). Returns a function that ends the watch.
 */
export function watchLostHold(
  held: () => number | undefined,
  end: () => void,
): () => void {
  const onPointer = (event: PointerEvent): void => {
    if (isHoldLost(held(), event)) {
      end();
    }
  };
  const onHidden = (): void => {
    if (document.visibilityState === 'hidden' && held() !== undefined) {
      end();
    }
  };
  const onBlur = (): void => {
    if (held() !== undefined) {
      end();
    }
  };
  document.addEventListener('pointermove', onPointer, true);
  document.addEventListener('visibilitychange', onHidden);
  globalThis.addEventListener('blur', onBlur);
  return () => {
    document.removeEventListener('pointermove', onPointer, true);
    document.removeEventListener('visibilitychange', onHidden);
    globalThis.removeEventListener('blur', onBlur);
  };
}

/**
 * How much narrower than the topic window the lines of its pop-ups may be,
 * and how narrow they may be at least, in pixels, see getPopupLineWidth().
 */
const POPUP_LINE_INSET = 36;
const POPUP_LEAST_LINE = 211;

/**
 * Returns how wide a line of a term's pop-up may grow in a topic window of
 * the given width: its text is broken where a line would grow wider, from
 * its first word on, see breakHelpTextAt().
 *
 * Measured in Windows 95 Paint, from the line ends of six pop-ups read at
 * each size (a line as wide as the widest one, and the widest line plus
 * the next line's first word): no line could have taken the next line's
 * first word, but the pop-ups are not as narrow as their lines allow, so
 * the text is broken greedily at one width, 36 pixels less than the topic
 * window's: in [244, 245] for a window of 281 pixels, [322, 328] for 360
 * and [264, 269] for one narrowed to 300 by its frame; the width the
 * window has when the pop-up opens counts. A window of 225 pixels (on a
 * smaller screen) broke them at 211, not 189, and every pop-up was 244
 * wide: so lines of 211 are allowed at least. In a topic window narrowed
 * or widened by its frame the same holds (2 of 2 each): the lines follow
 * a window made wider (341 and 400 pixels), and below a width of 247 they
 * stop at 211, the bound lying on the lines as well as on the frame (at
 * least 244 wide). A third pop-up was framed as the rule says at widths
 * of 281, 260, 247, 230 and 341 (264, 244, 244, 244 and 330 wide; 2 of 2
 * each). Two more pop-ups follow the rule as well in a window sized to
 * 360 pixels, and so does the third one at 360 (2 of 2 each). The help
 * windows of the dialogs break their texts by another rule, see
 * breakHelpText().
 */
export function getPopupLineWidth(windowWidth: number): number {
  return Math.max(POPUP_LEAST_LINE, windowWidth - POPUP_LINE_INSET);
}

/**
 * How many pixels a pop-up keeps from the room's right and lower edges,
 * and how far above the term's underline it ends when it goes above the
 * term, see getPopupBox().
 */
const POPUP_EDGE = 2;
const POPUP_ABOVE = 12;

/**
 * Returns where the pop-up of a term lies, given the term's box in the
 * window's frame (the box of its text), the pop-up's size without its
 * shadow and the room it is kept in.
 *
 * Measured in Windows 95 Paint: the pop-up with its shadow is centred on
 * the term, not on the click ("copy" from x 602 to 627 gave 478 to 745);
 * its top edge is the row of the term's underline, 2 rows below the
 * baseline; it may lie outside the topic window, over Paint. At the
 * screen's right edge it is pushed left until its shadow ends 2 pixels
 * before the edge (frame to x 791, shadow to 797 of 800). At the bottom,
 * if it would reach past the screen's last row with its shadow, it goes
 * above the term, its shadow ending 3 rows above the term's ink, whose
 * top is 10 rows above the underline; else it is pushed up until its shadow ends 2 rows
 * before the bottom, even over the term (one reading per step). The
 * application's room stands for the screen.
 * At the left edge it is pushed right until its frame starts at x 2, its
 * width unchanged (2 of 2); for a term near the top it opens below the
 * term as always. Not measured: a term partly above the screen's top,
 * where the pop-up is kept inside the room here, see
 * keepHelpWindowInRoom().
 */
export function getPopupBox(term: Box, size: Size, room: Box): Box {
  const outer = {
    width: size.width + HELP_SHADOW,
    height: size.height + HELP_SHADOW,
  };
  const centre = term.x + term.width / 2;
  const underline = term.y + term.height;
  const bottom = room.y + room.height;
  const y =
    underline + outer.height > bottom
      ? underline - POPUP_ABOVE - outer.height
      : underline;
  const place = keepHelpWindowInRoom(
    {
      x: Math.round(centre - outer.width / 2),
      y,
      ...outer,
    },
    {
      ...room,
      x: room.x + POPUP_EDGE,
      width: room.width - 2 * POPUP_EDGE,
      height: room.height - POPUP_EDGE,
    },
  );
  return { ...place, ...size };
}

/**
 * How far the topic window's text scrolls: `line` for an arrow button and
 * Up or Down, `page` for a press in the track and PgDn or PgUp, and `max`,
 * the furthest it goes (End goes there). The text's height is that of its
 * whole body, with the space `below` its last line, or below Related
 * Topics, which the end of the range leaves out.
 *
 * Measured in Windows 95 Paint: a line is 15 pixels, a page the height of
 * the text's view less a line (241 of 256 pixels); the text scrolls until
 * its end, the text's height from the view's top down to Related Topics,
 * stands half a view down (528 pixels of text scrolled 300 in a view of
 * 456, 400 in one of 256), and End, PgDn and the track all stop there.
 * A view of an odd height scrolls the text half a pixel less: its half is
 * rounded up (528 pixels of text scrolled 401 in views of 253 and 254,
 * 400 in views of 255 and 256, 399 in views of 257 and 258; 2 of 2 each).
 * A text that fits into its view has no scroll bar, and the keys do not
 * scroll it.
 */
export function getTopicScroll(
  textHeight: number,
  view: number,
  below = 0,
): { line: number; page: number; max: number } {
  const line = 15;
  return {
    line,
    page: Math.max(line, view - line),
    max: textHeight > view ? textHeight - below - Math.ceil(view / 2) : 0,
  };
}
