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
 * Returns where the pop-up of a term lies, given the term's box in the
 * window's frame (the box of its text), the pop-up's size without its
 * shadow and the room it is kept in.
 *
 * Measured in Windows 95 Paint: the pop-up with its shadow is centred on
 * the term, not on the click ("copy" from x 602 to 627 gave 478 to 745);
 * its top edge is the row of the term's underline, 2 rows below the
 * baseline; it may lie outside the topic window, over Paint.
 * Not measured: a pop-up at an edge of the screen; it is kept inside the
 * room here, see keepHelpWindowInRoom().
 */
export function getPopupBox(term: Box, size: Size, room: Box): Box {
  const outer = {
    width: size.width + HELP_SHADOW,
    height: size.height + HELP_SHADOW,
  };
  const centre = term.x + term.width / 2;
  const place = keepHelpWindowInRoom(
    {
      x: Math.round(centre - outer.width / 2),
      y: term.y + term.height,
      ...outer,
    },
    room,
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
 * Not measured: a view of an odd height (half of it rounded down here),
 * and a text that fits into its view, which has no scroll bar and does
 * not scroll here.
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
    max: textHeight > view ? textHeight - below - Math.floor(view / 2) : 0,
  };
}
