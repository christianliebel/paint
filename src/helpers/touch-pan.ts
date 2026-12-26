import { MAGNIFIER_SIZES } from '../data/magnifier-sizes';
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
 * - `pan`: while two of them pan the view, their pointers, where their
 *   midpoint was for the part of the pan that the view has been scrolled
 *   by, how they zoom, see Pinch, and which of them have moved since the
 *   last frame;
 * - `spent`: whether a second touch has come down since the first: until
 *   every touch is up, none of them begins anything.
 */
export interface TouchPan {
  readonly touches: readonly Touch[];
  readonly pan?: {
    readonly ids: readonly [number, number];
    readonly anchor: Point;
    readonly pinch: Pinch;
    readonly moved: readonly number[];
  };
  readonly spent: boolean;
}

/**
 * How two fingers zoom, see getPinchZoom(): the zoom and their distance
 * when the second one came down, the zoom and their distance at the last
 * change of the zoom since then, and the zoom that the last frame has
 * asked for, see getTouchFrame().
 */
export interface Pinch {
  readonly startZoom: number;
  readonly startDistance: number;
  readonly zoom: number;
  readonly changeDistance: number;
  readonly asked: number;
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
 * screen, and the zoom to show the picture in, if it changes, with the
 * midpoint of the fingers, whose pixel of the picture is to stay there;
 * `again`: both fingers had moved, and the frame has asked for a new zoom,
 * which the next frame shows if it asks for it too: the next frame is to
 * come even if the fingers hold still.
 */
export interface TouchFrame {
  state: TouchPan;
  scrollBy?: Point;
  zoom?: { zoom: number; midpoint: Point };
  again?: true;
}

/**
 * How much the distance between the fingers must have grown or shrunk
 * since the last change of the zoom before the zoom changes again: a
 * small change of the distance while the fingers pan never zooms.
 */
const ZOOM_IN_RATIO = 1.4;
const ZOOM_OUT_RATIO = 0.7;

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
 * begun, as the other mouse button does, and the two fingers then pan and
 * zoom the view, see getTouchFrame(); the given zoom, the one the picture
 * shows in then, is where the zoom of the fingers begins. A third finger
 * changes nothing. A touch that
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
  zoom: number,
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
  const distance = getDistance(first.point, point);
  const pinch = {
    startZoom: zoom,
    startDistance: distance,
    zoom,
    changeDistance: distance,
    asked: zoom,
  };
  const anchor = getMidpoint(first.point, point);
  return {
    state: {
      touches,
      pan: { ids: [first.id, id], anchor, pinch, moved: [] },
      spent: true,
    },
    handled: true,
    cancel: true,
  };
}

/**
 * Takes the move of a touch: it is only noted where the touch is and, for
 * a finger that pans, that it has moved since the last frame. The browser
 * tells of each finger's move by an event of its own, so the view follows
 * the fingers once both have been heard of, see getTouchFrame().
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
  const pan = state.pan?.ids.includes(id)
    ? {
        ...state.pan,
        moved: [...state.pan.moved.filter((other) => other !== id), id],
      }
    : state.pan;
  return { state: { ...state, touches, pan }, handled: state.spent };
}

/**
 * Returns how far the view follows the two fingers that pan, from where
 * they are now. The view follows their midpoint pixel for pixel of the
 * screen, as the picture would follow a finger on it: the fingers move
 * right, the picture moves right, and so the view scrolls left. Parts of a
 * pixel are kept for the next frame. How far the fingers are apart sets
 * the zoom, see getPinchZoom().
 *
 * The fingers owe the view nothing where it cannot scroll as far as they
 * ask, at its edge: the next frame begins where the fingers are, so a move
 * back scrolls at once. The browser tells of each finger's move by an
 * event of its own. Where both events come before the same frame, as they
 * mostly do, the midpoint moves by the whole step. Where a frame falls
 * between them, it moves by two half steps, which add up to the same,
 * except at the edge, where a half step toward it can be lost while the
 * half step back is not, half of a finger's step each time.
 *
 * The distance between the fingers is off by a whole step of a finger in
 * a frame that falls between the two events, and right again in the next.
 * So a new zoom shows only once two frames in a row ask for it. A frame
 * in which both fingers have moved and that asks for a new zoom has the
 * frame after it come also while the fingers hold still, so such a pinch
 * zooms a frame later. A frame in which only one finger has moved may
 * fall between the two events: the zoom it asks for shows only once the
 * frame after a further move asks for it too (any move of a touch while
 * the fingers pan brings a frame).
 *
 * Where both fingers' moves come in one event, a pan does not zoom. Where
 * they keep coming with a frame between them, the frames see one finger
 * always a step ahead of the other, which cannot be told from fingers
 * that hold a new distance while they pan: a pan of more than three
 * tenths of the fingers' distance per frame (four tenths toward a larger
 * zoom) can then change the zoom by one level, which stays. When a finger
 * is lifted or cancelled, see getLastTouchFrame().
 */
export function getTouchFrame(state: TouchPan): TouchFrame {
  const { pan } = state;
  const points = getPanPoints(state);
  if (!pan || !points) {
    return { state };
  }

  const midpoint = getMidpoint(...points);
  const scrollBy = {
    x: Math.trunc(pan.anchor.x - midpoint.x),
    y: Math.trunc(pan.anchor.y - midpoint.y),
  };
  const anchor = {
    x: pan.anchor.x - scrollBy.x,
    y: pan.anchor.y - scrollBy.y,
  };
  const scrolled = { ...pan, anchor, moved: [] };
  const distance = getDistance(...points);
  const zoom = getPinchZoom(pan.pinch, distance);
  if (zoom === pan.pinch.zoom || zoom !== pan.pinch.asked) {
    const pinch = { ...pan.pinch, asked: zoom };
    const next = { ...state, pan: { ...scrolled, pinch } };
    const isAsked = zoom !== pan.pinch.zoom && pan.moved.length === 2;
    return isAsked
      ? { state: next, scrollBy, again: true }
      : { state: next, scrollBy };
  }

  const pinch = { ...pan.pinch, zoom, changeDistance: distance };
  return {
    state: { ...state, pan: { ...scrolled, pinch } },
    scrollBy,
    zoom: { zoom, midpoint },
  };
}

/**
 * Returns the last frame of the fingers that pan, when one of them is
 * lifted or cancelled, see getTouchFrame(): the pan ends after it. Only
 * moves since the last frame count. A zoom that only one frame has asked
 * for is not shown: neither one that the last frame before the lift asked
 * for, if the frame after it has not come yet, nor one that the moves
 * since then ask for. So a pinch whose distance is reached less than a
 * frame before the lift does not zoom. A cancel scrolls the view and never
 * zooms it.
 */
export function getLastTouchFrame(
  state: TouchPan,
  isCancel: boolean,
): TouchFrame {
  if (!state.pan?.moved.length) {
    return { state };
  }

  const frame = getTouchFrame(state);
  return frame.zoom && !isCancel
    ? { state: frame.state, scrollBy: frame.scrollBy, zoom: frame.zoom }
    : { state: frame.state, scrollBy: frame.scrollBy };
}

/**
 * Returns the zoom that two fingers the given distance apart ask for. The
 * application's own rule: the zoom the picture showed in when the second
 * finger came down, times how much the distance has grown or shrunk since,
 * gives the zoom, and the nearest of the zoom levels the application has
 * (Normal Size, Large Size and those of Custom Zoom: 100, 200, 400, 600
 * and 800 %), on a scale where each doubling is as long, is shown. It
 * changes only once the distance has grown to 1.4 times or shrunk to 0.7
 * times the distance of the last change, so that it does not go to and
 * fro where two zooms meet, and so that a small change of the distance
 * while the fingers pan does not zoom.
 */
export function getPinchZoom(
  { startZoom, startDistance, zoom, changeDistance }: Pinch,
  distance: number,
): number {
  const sinceChange = distance / changeDistance;
  if (sinceChange < ZOOM_IN_RATIO && sinceChange > ZOOM_OUT_RATIO) {
    return zoom;
  }

  const asked = (startZoom * distance) / startDistance;
  return getNearestZoom(asked);
}

/**
 * Returns the zoom level of the application that is nearest to the given
 * zoom when each doubling counts as much.
 */
function getNearestZoom(asked: number): number {
  const far = (zoom: number): number => Math.abs(Math.log(zoom / asked));
  return MAGNIFIER_SIZES.reduce((best, zoom) =>
    far(zoom) < far(best) ? zoom : best,
  );
}

/**
 * Returns how far the view is to be scrolled, in whole pixels of the
 * screen, so that the pixel of the picture at the given place stays there
 * when the picture shows in another zoom. The place is counted from the
 * upper left corner of the picture on the screen.
 */
export function getAnchoredScroll(
  scroll: Point,
  place: Point,
  from: number,
  to: number,
): Point {
  const factor = to / from - 1;
  return {
    x: Math.round(scroll.x + place.x * factor),
    y: Math.round(scroll.y + place.y * factor),
  };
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

/**
 * Returns how far apart two fingers are, at least a pixel: two on the same
 * spot ask for no zoom.
 */
function getDistance(a: Point, b: Point): number {
  return Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1);
}

function getMidpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
