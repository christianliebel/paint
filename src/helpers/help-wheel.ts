import { settleWheel, WHEEL_LINES, WHEEL_PAGES } from './scroll-bar';

/**
 * The wheel in the help's lists and in the topic window's text: an
 * addition of the application's own, as Windows 95 has no wheel. The
 * amount follows a helper program that brings the wheel to Windows 95,
 * which scrolls the list under the pointer by three rows a notch: here a
 * notch scrolls three arrow steps, three rows in a list, three lines of
 * 15 pixels in a topic.
 */
export const WHEEL_STEPS = 3;

/**
 * How far one notch of the wheel goes in a wheel event that counts in
 * pixels, and in one that counts in lines. A choice: what browsers send
 * for a notch of a mouse wheel, 100 pixels or three lines; a touchpad
 * sends parts of it, which add up.
 */
const NOTCH_PIXELS = 100;
const NOTCH_LINES = 3;

/**
 * Returns how many notches of the wheel a wheel event's distance up and
 * down stands for, parts of a notch included; a page counts as many
 * notches as make `page` steps.
 */
export function getWheelNotches(
  deltaY: number,
  deltaMode: number,
  page: number,
): number {
  if (deltaMode === WHEEL_LINES) {
    return deltaY / NOTCH_LINES;
  }
  if (deltaMode === WHEEL_PAGES) {
    return (deltaY * page) / WHEEL_STEPS;
  }
  return deltaY / NOTCH_PIXELS;
}

/**
 * What the wheel does to a list or a text: where it scrolls to, whether
 * the page around the application is kept from scrolling, and what is
 * left over for the next event.
 */
export interface HelpWheelStep {
  position: number;
  prevents: boolean;
  remainder: number;
}

/**
 * Returns where a list or a text scrolls with the wheel, from where it is,
 * the furthest it goes, the steps the event asks for (`asked`, with what
 * was left over before) and those of the event alone (`delta`). Whole
 * steps scroll, stopping at the ends; as with the picture's scroll bars,
 * see settleWheel(), the page keeps the wheel when nothing can scroll any
 * more that way.
 */
export function getHelpWheelStep(
  position: number,
  max: number,
  asked: number,
  delta: number,
): HelpWheelStep {
  const target = Math.min(
    Math.max(position + Math.trunc(asked), 0),
    Math.max(max, 0),
  );
  const none = { asked: 0, delta: 0, moved: 0, position: 0, maxPosition: 0 };
  const { prevents, remainder } = settleWheel(none, {
    asked,
    delta,
    moved: target - position,
    position,
    maxPosition: max,
  });
  return { position: target, prevents, remainder: remainder.y };
}

/**
 * Scrolls by the wheel what shows `visible` of `count` steps from `top`,
 * handing the new first step to `onScroll`, and keeps the event from the
 * page if it scrolled, see getHelpWheelStep(). Returns what is left over
 * for the next event, which starts from `left` (dropped when the wheel
 * turns the other way). A wheel event with no distance up or down (the
 * wheel sideways) and one with Ctrl (the browser's zoom) are left alone,
 * and so is what was left over.
 */
export function scrollByWheel(
  event: WheelEvent,
  { top, visible, count, left, step = 1 }: WheelView,
  onScroll: (top: number) => void,
): number {
  if (event.ctrlKey || event.deltaY === 0) {
    return left;
  }
  const delta =
    getWheelNotches(event.deltaY, event.deltaMode, visible / step - 1) *
    WHEEL_STEPS;
  const carried = Math.sign(left) === Math.sign(delta) ? left : 0;
  const next = getHelpWheelStep(
    top / step,
    (count - visible) / step,
    carried + delta,
    delta,
  );
  if (next.position * step !== top) {
    onScroll(next.position * step);
  }
  if (next.prevents) {
    event.preventDefault();
  }
  return next.remainder;
}

/**
 * What the wheel scrolls, see scrollByWheel(): the first step that shows,
 * how many show, how many there are and what was left over before, in
 * steps of `step` (rows: 1; pixels of a text: its line).
 */
export interface WheelView {
  top: number;
  visible: number;
  count: number;
  left: number;
  step?: number;
}
