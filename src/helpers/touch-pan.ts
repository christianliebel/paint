import type { Point } from '../models/point';

/**
 * A touch on the picture's area: its pointer and where it was last, in
 * pixels of the screen.
 */
interface Touch {
  id: number;
  point: Point;
}

/**
 * The touches on the picture's area, see pressTouch():
 * - `touches`: those that are down, in the order they came down;
 * - `pan`: while two of them pan the view, their pointers, and where their
 *   midpoint was for the part of the pan that the view has been scrolled
 *   by;
 * - `spent`: whether a second touch has come down since the first: until
 *   every touch is up, none of them begins anything.
 */
export interface TouchPan {
  readonly touches: readonly Touch[];
  readonly pan?: {
    readonly ids: readonly [number, number];
    readonly anchor: Point;
  };
  readonly spent: boolean;
}

/**
 * What the press, the move or the release of a touch does, see
 * pressTouch():
 * - `handled`: the event belongs to the gesture, and the tool does not
 *   hear of it;
 * - `cancel`: what the first touch has begun is to be cancelled;
 * - `done`: the last touch of a gesture is up: the next touch begins
 *   anew.
 */
export interface TouchPanStep {
  state: TouchPan;
  handled: boolean;
  cancel?: true;
  done?: true;
}

/**
 * What the fingers that pan do from one frame to the next, see
 * getTouchFrame(): how far to scroll the view, in whole pixels of the
 * screen.
 */
export interface TouchFrame {
  state: TouchPan;
  scrollBy?: Point;
}

/**
 * No touch is down.
 */
export const NO_TOUCHES: TouchPan = { touches: [], spent: false };

/**
 * Takes the press of a touch on the picture's area.
 *
 * The application's own rule for touch input, which Windows 95 Paint does
 * not have: one finger uses the tool as a mouse does. A second finger that
 * comes down while the first is still down takes back what the first has
 * begun, as the other mouse button does, and the two fingers then pan the
 * view, see getTouchFrame(). A third finger changes nothing. A touch that
 * is the only one on the screen (the primary one) begins anew: what is
 * known of others is gone, as their releases have not arrived, even if
 * the browser gives the new touch the pointer of one of them. A press of a
 * pointer that is already down is the same press, heard a second time.
 */
export function pressTouch(
  state: TouchPan,
  id: number,
  point: Point,
  isPrimary: boolean,
): TouchPanStep {
  const before = isPrimary ? NO_TOUCHES : state;
  if (before.touches.some((touch) => touch.id === id)) {
    return { state: before, handled: before.spent };
  }

  const touches = [...before.touches, { id, point }];
  if (before.spent || touches.length !== 2) {
    return { state: { ...before, touches }, handled: before.spent };
  }

  const [first] = touches;
  return {
    state: {
      touches,
      pan: { ids: [first.id, id], anchor: getMidpoint(first.point, point) },
      spent: true,
    },
    handled: true,
    cancel: true,
  };
}

/**
 * Takes the move of a touch: it is only noted where the touch is. The
 * browser tells of each finger's move by an event of its own, so the view
 * follows the fingers once both have been heard of, see getTouchFrame().
 */
export function moveTouch(
  state: TouchPan,
  id: number,
  point: Point,
): TouchPanStep {
  if (!state.touches.some((touch) => touch.id === id)) {
    return { state, handled: false };
  }

  const touches = state.touches.map((touch) =>
    touch.id === id ? { id, point } : touch,
  );
  return { state: { ...state, touches }, handled: state.spent };
}

/**
 * Returns how far the view follows the two fingers that pan, from where
 * they are now. The view follows their midpoint pixel for pixel of the
 * screen, as the picture would follow a finger on it: the fingers move
 * right, the picture moves right, and so the view scrolls left. Parts of a
 * pixel are kept for the next frame. How far the fingers are apart counts
 * for nothing.
 *
 * The fingers owe the view nothing where it cannot scroll as far as they
 * ask, at its edge: the next frame begins where the fingers are, so a move
 * back scrolls at once. The browser tells of each finger's move by an
 * event of its own. Where both events come before the same frame, as they
 * mostly do, the midpoint moves by the whole step. Where a frame falls
 * between them, it moves by two half steps, which add up to the same,
 * except at the edge, where a half step toward it can be lost while the
 * half step back is not, half of a finger's step each time.
 */
export function getTouchFrame(state: TouchPan): TouchFrame {
  const { pan } = state;
  const midpoint = getPanMidpoint(state);
  if (!pan || !midpoint) {
    return { state };
  }

  const scrollBy = {
    x: Math.trunc(pan.anchor.x - midpoint.x),
    y: Math.trunc(pan.anchor.y - midpoint.y),
  };
  const anchor = {
    x: pan.anchor.x - scrollBy.x,
    y: pan.anchor.y - scrollBy.y,
  };
  return { state: { ...state, pan: { ...pan, anchor } }, scrollBy };
}

/**
 * Takes the release or the cancel of a touch. The pan ends when one of its
 * two fingers is up; the finger that is left begins nothing, and neither
 * does one that comes down until every finger is up.
 */
export function releaseTouch(state: TouchPan, id: number): TouchPanStep {
  if (!state.touches.some((touch) => touch.id === id)) {
    return { state, handled: false };
  }

  const touches = state.touches.filter((touch) => touch.id !== id);
  const handled = state.spent;
  if (touches.length === 0) {
    return handled
      ? { state: NO_TOUCHES, handled, done: true }
      : { state: NO_TOUCHES, handled };
  }

  const pan = state.pan?.ids.includes(id) ? undefined : state.pan;
  return { state: { ...state, touches, pan }, handled };
}

/**
 * Returns where the two fingers that pan are, if two do.
 */
function getPanPoints({ pan, touches }: TouchPan): [Point, Point] | undefined {
  const [a, b] = (pan?.ids ?? []).map(
    (id) => touches.find((touch) => touch.id === id)?.point,
  );
  return a && b ? [a, b] : undefined;
}

function getPanMidpoint(state: TouchPan): Point | undefined {
  const points = getPanPoints(state);
  return points && getMidpoint(...points);
}

function getMidpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
