import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { HELP_SHADOW } from './dialog-help';
import { keepHelpWindowInRoom } from './help-windows';

/**
 * What the topic window asks its owner for: to close, to go back, to show
 * Help Topics or the related topics, to copy or print the topic (or copy
 * the given text, a pop-up's), to be
 * minimized or maximized, and the height of its text, which its height
 * follows.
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
