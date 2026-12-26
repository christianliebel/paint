import type { Point } from '../models/point';

/**
 * The width of a vertical scroll bar and the height of a horizontal one, and
 * the length of its arrow buttons, in pixels of the screen. Measured in
 * Windows 95 Paint: both bars are 16 pixels thick and their arrow buttons
 * are squares of 16 by 16 pixels.
 */
export const SCROLL_BAR_SIZE = 16;

/**
 * The shortest thumb, in pixels of the screen. Measured in Windows 95 Paint:
 * a thumb that would be 4 pixels long (54 of 6001 rows in a track of 402
 * pixels) is 8 pixels long. Not measured yet: a track that is shorter than
 * that, which shows no thumb here.
 */
export const MIN_THUMB_LENGTH = 8;

/**
 * Into how many steps of an arrow button the visible part of the picture is
 * divided. Measured in Windows 95 Paint: a click on an arrow scrolls by a
 * quarter of what shows, rounded down (108 of 434 rows and 178 of 715
 * columns; 27 of 108 rows and 44 of 178 columns of a picture at 400 %).
 */
export const ARROW_STEPS_PER_PAGE = 4;

/**
 * How far the pointer may leave a bar while its thumb is dragged, in
 * thicknesses of the bar: across the bar and along it, beyond its ends.
 * Further away, the thumb and the picture go back to where the drag began,
 * and they follow the pointer again when it comes back. Measured in Windows
 * 95 Paint: the thumb still follows a pointer 32 pixels left of the bar and
 * 25 pixels below it, and it is back 36 pixels left of it and 33 below it.
 */
export const THUMB_DRAG_REACH = { across: 2, along: 2 };

/**
 * Where a bar's picture is, how much of it shows and how large it is, all
 * along the direction of the bar and in the unit the bar counts in. For the
 * picture, that is a pixel of the picture {@see getScrollMetrics}.
 */
export interface ScrollMetrics {
  /**
   * How far the picture is scrolled.
   */
  position: number;
  /**
   * The length of the part that shows.
   */
  visible: number;
  /**
   * The length of the whole picture with its margin.
   */
  content: number;
}

/**
 * The thumb of a bar, in pixels of the screen counted from the start of the
 * track.
 */
export interface Thumb {
  offset: number;
  length: number;
}

/**
 * Multiplies two numbers and divides the product by a third, rounding to the
 * nearest whole number. Measured in Windows 95 Paint: the thumb is placed
 * like this (a track with 177 pixels of room shows the positions 124, 232
 * and 324 of 340 at 65, 121 and 169), and a thumb that is dragged gives the
 * position like this (20, 50 and 120 of 177 pixels give 38, 96 and 231).
 */
function mulDiv(value: number, multiplier: number, divisor: number): number {
  return Math.round((value * multiplier) / divisor);
}

/**
 * Returns what a bar shows of an area that scrolls, from how far the area
 * is scrolled, how much of it shows and how large its content is, all in
 * pixels of the screen, and from the factor the picture is enlarged by.
 *
 * Measured in Windows 95 Paint: the bars count in pixels of the picture.
 * What shows is rounded down to whole pixels of the picture, the picture
 * with its margin is rounded up (at 400 %, 715 pixels of the screen show 178
 * pixels of a picture of 1024, which counts as 1026 with its margin of 6
 * pixels of the screen). The thumb and the steps follow from these numbers,
 * so the picture is scrolled by whole pixels of it.
 *
 * Here the area may be scrolled by any amount, with the wheel for example.
 * An area that is scrolled to its end counts as being at the last position,
 * so that the thumb touches the end of its track then.
 */
export function getScrollMetrics(
  scrolled: number,
  visible: number,
  content: number,
  magnifierSize: number,
): ScrollMetrics {
  const metrics = {
    position: scrolled / magnifierSize,
    visible: Math.floor(visible / magnifierSize),
    content: Math.ceil(content / magnifierSize),
  };
  const isAtEnd = content > visible && scrolled >= content - visible - 0.5;
  return isAtEnd ? { ...metrics, position: getMaxPosition(metrics) } : metrics;
}

/**
 * Returns how far the picture can be scrolled at most.
 */
export function getMaxPosition({ visible, content }: ScrollMetrics): number {
  return Math.max(0, content - visible);
}

/**
 * Returns the position between the start and the end of the picture that
 * lies nearest to the given one, as a whole number of pixels.
 */
export function clampPosition(
  position: number,
  metrics: ScrollMetrics,
): number {
  const maxPosition = getMaxPosition(metrics);
  if (!Number.isFinite(position)) {
    return position > 0 ? maxPosition : 0;
  }
  return Math.min(maxPosition, Math.max(0, Math.round(position)));
}

/**
 * Returns the length of either arrow button of a bar of the given length.
 * A bar that is too short for two whole buttons gives each one half of it
 * and has no track. Not measured yet: Windows usually shortens the buttons
 * like this.
 */
export function getArrowLength(barLength: number): number {
  return Math.max(0, Math.min(SCROLL_BAR_SIZE, Math.floor(barLength / 2)));
}

/**
 * Returns the thumb of a track of the given length, or undefined if the
 * track shows none: the whole picture shows, or the track is too short.
 *
 * Measured in Windows 95 Paint: the thumb is to the track as the visible part
 * is to the picture with its margin (a track of 402 pixels that shows 434 of
 * 774 rows has a thumb of 225 pixels, one of 683 pixels that shows 715 of
 * 1030 columns has one of 474 pixels; at 400 %, 108 of 770 rows give 56
 * pixels and 178 of 1026 columns 118). The thumb lies at the start of the
 * track before the picture is scrolled, at its end when the picture is
 * scrolled to its end, and in proportion in between.
 */
export function getThumb(
  trackLength: number,
  metrics: ScrollMetrics,
): Thumb | undefined {
  const maxPosition = getMaxPosition(metrics);
  if (maxPosition === 0 || trackLength < MIN_THUMB_LENGTH) {
    return undefined;
  }

  const length = Math.max(
    MIN_THUMB_LENGTH,
    mulDiv(trackLength, metrics.visible, metrics.content),
  );
  const position = clampPosition(metrics.position, metrics);
  // The thumb reaches the end of the track exactly when the picture is
  // scrolled to its end.
  const offset = mulDiv(trackLength - length, position, maxPosition);
  return { offset, length };
}

/**
 * Returns the position of the picture for a thumb that is dragged to the
 * given offset in the track. The offset is kept within the track, and the
 * start and the end of the track give the first and the last position.
 */
export function getPositionFromThumbOffset(
  offset: number,
  trackLength: number,
  thumbLength: number,
  metrics: ScrollMetrics,
): number {
  const room = trackLength - thumbLength;
  if (room <= 0) {
    return 0;
  }

  const clampedOffset = Math.min(room, Math.max(0, offset));
  return mulDiv(clampedOffset, getMaxPosition(metrics), room);
}

/**
 * Returns how far a press of an arrow button scrolls: a part of the visible
 * length {@see ARROW_STEPS_PER_PAGE}, at least one pixel.
 */
export function getArrowStep({ visible }: ScrollMetrics): number {
  return Math.max(1, Math.floor(visible / ARROW_STEPS_PER_PAGE));
}

/**
 * Returns how far a press in the track scrolls. Measured in Windows 95
 * Paint: as far as four presses of an arrow button, which is a little less
 * than what shows if that cannot be divided by four (432 of 434 rows, 712 of
 * 715 columns; at 400 %, 176 of 178 columns of the picture).
 */
export function getPageStep(metrics: ScrollMetrics): number {
  return ARROW_STEPS_PER_PAGE * getArrowStep(metrics);
}

/**
 * The units a wheel event counts its distance in, see WheelEvent.deltaMode.
 */
export const WHEEL_LINES = 1;
export const WHEEL_PAGES = 2;

/**
 * How far a wheel that counts in lines scrolls per line, in pixels of the
 * screen. A choice, not a reading: about what a browser scrolls by itself
 * for a line, so that the wheel scrolls the picture as far over a bar as
 * over the picture.
 */
export const WHEEL_LINE_HEIGHT = 16;

/**
 * Returns how far the wheel scrolls the picture, in pixels of the screen,
 * from the distance of a wheel event in its unit and the length of the part
 * of the picture that shows, in pixels of the screen. A line is
 * {@see WHEEL_LINE_HEIGHT} long, a page as long as what shows less one line,
 * about as a browser counts them by itself.
 */
export function getWheelDistance(
  delta: number,
  deltaMode: number,
  visible: number,
): number {
  if (deltaMode === WHEEL_LINES) {
    return delta * WHEEL_LINE_HEIGHT;
  }

  if (deltaMode === WHEEL_PAGES) {
    return delta * Math.max(WHEEL_LINE_HEIGHT, visible - WHEEL_LINE_HEIGHT);
  }

  return delta;
}

/**
 * What a wheel event over a scroll bar asked of one direction of the
 * picture and what it got: the distance asked for, the part of a pixel left
 * over from the events before included; the distance of the event alone;
 * how far the picture moved; where it was before, and how far it can be
 * scrolled at most. All in pixels of the screen.
 */
export interface WheelAxis {
  asked: number;
  delta: number;
  moved: number;
  position: number;
  maxPosition: number;
}

/**
 * What follows from a wheel event over a scroll bar: whether it is kept
 * from the page around the application, and what is left over for the next
 * event in each direction.
 */
export interface WheelOutcome {
  prevents: boolean;
  remainder: Point;
}

/**
 * Returns whether the picture can still be scrolled in the given direction,
 * with some tolerance for an end that lies at a part of a pixel, as it does
 * when the screen's pixels are not as large as those of the page.
 */
function canStillScroll(
  direction: number,
  { position, maxPosition }: WheelAxis,
): boolean {
  if (direction > 0) {
    return Math.ceil(position) < maxPosition;
  }

  return direction < 0 && Math.floor(position) > 0;
}

/**
 * Returns what follows from a wheel event over a scroll bar once the
 * picture was asked to scroll, judged by what happened, so that the bar
 * behaves like the picture, where the browser scrolls by itself.
 *
 * If the picture moved, the event is kept from the page, and in each
 * direction what was asked and did not happen is left over for the next
 * event, unless that is a pixel or more: then the end was reached. If the
 * picture did not move, a distance of less than a pixel that the picture
 * still has room for is kept for the next event as well; anything else is
 * left to the page, which may scroll then, and nothing is left over.
 */
export function settleWheel(x: WheelAxis, y: WheelAxis): WheelOutcome {
  const axes = [x, y];
  if (axes.some(({ moved }) => moved !== 0)) {
    const left = ({ asked, moved }: WheelAxis): number =>
      Math.abs(asked - moved) < 1 ? asked - moved : 0;
    return { prevents: true, remainder: { x: left(x), y: left(y) } };
  }

  const keeps =
    axes.every(({ asked }) => Math.abs(asked) < 1) &&
    axes.some((axis) => canStillScroll(axis.asked || axis.delta, axis));
  return keeps
    ? { prevents: true, remainder: { x: x.asked, y: y.asked } }
    : { prevents: false, remainder: { x: 0, y: 0 } };
}

/**
 * Returns the position that a key asks for on a bar that has the focus, or
 * undefined if the key does nothing there: the arrow keys along the bar
 * scroll like its arrow buttons, Page Up and Page Down like a press in its
 * track, Home and End go to the ends.
 *
 * The scroll bars of Windows 95 Paint cannot be used with the keyboard.
 * This is here for those who cannot use a pointer.
 */
export function getKeyPosition(
  key: string,
  isVertical: boolean,
  metrics: ScrollMetrics,
): number | undefined {
  const [back, forth] = isVertical
    ? ['ArrowUp', 'ArrowDown']
    : ['ArrowLeft', 'ArrowRight'];
  const steps: Record<string, number> = {
    [back]: -getArrowStep(metrics),
    [forth]: getArrowStep(metrics),
    PageUp: -getPageStep(metrics),
    PageDown: getPageStep(metrics),
    Home: -Infinity,
    End: Infinity,
  };
  return key in steps
    ? clampPosition(metrics.position + steps[key], metrics)
    : undefined;
}

/**
 * Returns in which direction a press in the track at the given offset
 * scrolls: -1 before the thumb, 1 after it, 0 on it.
 */
export function getTrackDirection(offset: number, thumb: Thumb): -1 | 0 | 1 {
  if (offset < thumb.offset) {
    return -1;
  }

  return offset >= thumb.offset + thumb.length ? 1 : 0;
}

/**
 * Which scroll bars an area shows.
 */
export interface VisibleBars {
  horizontal: boolean;
  vertical: boolean;
}

/**
 * Returns which bars an area of the given size needs to show a picture of
 * the given size, all in pixels of the screen. A bar takes room from the
 * area, so that the other bar may be needed because of it.
 */
export function getVisibleBars(
  width: number,
  height: number,
  contentWidth: number,
  contentHeight: number,
): VisibleBars {
  let horizontal = contentWidth > width;
  let vertical = contentHeight > height - (horizontal ? SCROLL_BAR_SIZE : 0);
  horizontal = contentWidth > width - (vertical ? SCROLL_BAR_SIZE : 0);
  vertical = contentHeight > height - (horizontal ? SCROLL_BAR_SIZE : 0);
  return { horizontal, vertical };
}
