import type { BarOutline as BarOutlineElement } from '../elements/bar-outline';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import {
  type Bar,
  type BarDocks,
  type BarDragStart,
  type BarOutline,
  type BarPlace,
  type Dock,
  type DockSide,
  fitDockedOffset,
  getBarOutline,
  getBarPlaceKey,
  getDockedOutline,
  getReleasedBarPlace,
  isInBarDragArea,
  keepBarReachable,
} from './floating-bars';
import { blockNextContextMenu } from './block-context-menu';
import {
  getBarDragStep,
  isLateDragEvent,
  LATE_EVENT_TIME,
} from './bar-drag-step';
import { getAppRoom, getWindowRoom, IDENTITY_FRAME } from './app-room';
import { stopAtPageEdge } from './page-edge';
import { storeBars } from './stored-bars';
import { updateContext } from './update-context';
import {
  fromWindowFrame,
  getWindowFrame,
  toWindowFrame,
  type WindowFrame,
} from './window-frame';

/**
 * The application's element, which lays out the bars.
 */
export type BarHost = HTMLElement & { drawingContext: DrawingContext };

/**
 * Where the colour box's dock at the bottom begins above the top of its row,
 * and how much higher the picture's area is while the colour box is not
 * docked there.
 *
 * Measured in Windows 95 Paint: the colour box's row begins with a line of
 * silver and white on the rows 494 and 495, its first cells at row 503, and
 * the status bar below it at row 545. The application draws the line's two
 * rows at the bottom of the tool box's column, above the colour box's row,
 * whose first cells lie 7 rows below its top and which is 49 rows high. At
 * the top the row holds its line itself, see the layout.
 */
const COLOR_DOCK = { above: 2, height: 49 };

/**
 * The controls of the bars: a press on them does not take a bar off its
 * place.
 */
const CONTROLS =
  'paint-tool, paint-inset-container, paint-color-picker, paint-color-switcher';

/**
 * How wide the tool box's column is: 57 pixels and one more silver column
 * (the application's layout). At the right it begins that far left of the
 * end of the row with the picture's area.
 */
const TOOL_COLUMN_WIDTH = 58;

/**
 * Returns where the docks of the bars begin, see getDockedOutline(). The
 * tool box's column begins at the upper left corner of the row with the
 * picture's area, or as far left of its upper right corner as the column is
 * wide. The colour box's row begins at the lower left corner of that row at
 * the bottom, and above the row at the top, or would there.
 */
function getDocks(host: BarHost): BarDocks {
  const row = [...(host.shadowRoot?.children ?? [])].find(
    (child) => child.tagName === 'DIV',
  );
  const area = row?.getBoundingClientRect() ?? new DOMRect();
  const colorRow = (side: DockSide): DOMRect | undefined =>
    host.shadowRoot
      ?.querySelector(`paint-tool-bar.color-box.${side}`)
      ?.getBoundingClientRect();
  const bottom = colorRow('bottom')?.top ?? area.bottom - COLOR_DOCK.height;
  const column = (x: number): Dock => ({
    corner: { x, y: area.top },
    room: area.height,
  });
  const along = (y: number): Dock => ({
    corner: { x: area.left, y },
    room: area.width,
  });
  return {
    left: column(area.left),
    right: column(area.right - TOOL_COLUMN_WIDTH),
    bottom: along(bottom - COLOR_DOCK.above),
    top: along(colorRow('top')?.top ?? area.top),
  };
}

/**
 * Returns how many pixels the dock of the side where a bar is has along its
 * edge, or none for a floating bar.
 */
function getRoom(host: BarHost, place: BarPlace): number {
  return place.docked ? getDocks(host)[place.side].room : 0;
}

/**
 * Returns where a bar shows: at its place, but where it can be reached also
 * after the page became smaller, see fitDockedOffset() and
 * keepBarReachable(). The place itself is kept, and the bar shows there
 * again when the page grows. A drag begins at the place where the bar
 * shows, so a drag on a smaller page, also one released without a move,
 * keeps that place instead (not measured: the screen of Windows 95 does not
 * shrink). A floating bar is kept in the application's whole box, see
 * getWindowRoom(), so that scrolling the page does not move it.
 */
export function getShownBarPlace(host: BarHost, bar: Bar): BarPlace {
  const place = host.drawingContext.view[getBarPlaceKey(bar)];
  return place.docked
    ? {
        ...place,
        offset: fitDockedOffset(place.side, place.offset, getRoom(host, place)),
      }
    : keepBarReachable(bar, place, 0, getWindowRoom(host));
}

/**
 * Returns how far along its edge a docked bar shows, see getShownBarPlace().
 */
export function getShownBarOffset(host: BarHost, bar: Bar): number {
  const place = getShownBarPlace(host, bar);
  return place.docked ? place.offset : 0;
}

/**
 * Returns the frame that a floating bar's window is placed in, see
 * getWindowFrame(): the pixels in which its place is kept and stored.
 */
function getBarFrame(host: BarHost): WindowFrame {
  return getWindowFrame(host) ?? IDENTITY_FRAME;
}

/**
 * Returns the place of a floating bar's window, kept in pixels of its frame,
 * in pixels of the browser's view, where its drag's outline shows, and the
 * place of a docked bar as it is.
 */
function toViewPlace(place: BarPlace, frame: WindowFrame): BarPlace {
  return place.docked
    ? place
    : { docked: false, ...fromWindowFrame(place, frame) };
}

/**
 * Returns the place where a drag puts a bar, given in pixels of the
 * browser's view, in whole pixels of the frame that its window is placed in,
 * see toViewPlace().
 */
function toFramePlace(place: BarPlace, frame: WindowFrame): BarPlace {
  if (place.docked) {
    return place;
  }
  const { x, y }: Point = toWindowFrame(place, frame);
  return { docked: false, x: Math.round(x), y: Math.round(y) };
}

/**
 * Whether a bar is being dragged: one drag at a time.
 */
let dragging = false;

/**
 * Takes a docked bar off its place with a press of the left button on it,
 * see isInBarDragArea(), and lets the outline follow the pointer, see
 * startBarDrag().
 *
 * The application's own rule, not one of Windows 95 Paint: a touch never
 * takes a docked bar off its place, at any side, so that a bar is not taken
 * off by accident on a touch screen. The mouse and a pen do. A floating bar
 * moves, closes and docks again by touch as well.
 */
export function pressDockedBar(
  host: BarHost,
  bar: Bar,
  event: PointerEvent,
): void {
  const place = getShownBarPlace(host, bar);
  if (event.button !== 0 || event.pointerType === 'touch' || !place.docked) {
    return;
  }

  const { corner } = getDocks(host)[place.side];
  const outline = getDockedOutline(place.side, corner, place.offset);
  const point = { x: event.clientX - outline.x, y: event.clientY - outline.y };
  if (!isOnBarControl(event) && isInBarDragArea(bar, point)) {
    startBarDrag(host, bar, event);
  }
}

/**
 * Returns whether a press is on a control of a bar (a tool, the options
 * box, a colour, the two current colours), which does not move the bar.
 */
export function isOnBarControl(event: Event): boolean {
  return event
    .composedPath()
    .some((target) => target instanceof Element && target.matches(CONTROLS));
}

/**
 * Drags a bar, docked or floating, from the press of the given event: the
 * outline follows the pointer until the release puts the bar there, see
 * getBarOutline() and getReleasedBarPlace(). The Ctrl key keeps it from
 * docking.
 *
 * Measured in Windows 95 Paint: the outline shows at the press. Esc while
 * the button is held ends the drag, leaves the bar where it was and does
 * nothing else: a selected box, an unfinished polygon and an open box for a
 * text stay as they are. Other keys do nothing while the drag goes on
 * (Delete with a selected box, Ctrl+Z, the letter x, Ctrl+T).
 *
 * The application's own rules, not measured: one bar is dragged at a time,
 * and the pointer is taken to stop at the edge of the application's part of
 * the view, see stopAtPageEdge() and getAppRoom(); the bar is put where it
 * can be reached in the application's whole box, see keepBarReachable() and
 * getWindowRoom().
 */
export function startBarDrag(
  host: BarHost,
  bar: Bar,
  event: PointerEvent,
): void {
  event.preventDefault();
  event.stopPropagation();
  if (dragging) {
    return;
  }

  dragging = true;
  // On a Mac, a press with Ctrl asks for the browser's menu as well.
  blockNextContextMenu();
  const docks = getDocks(host);
  // The outline and the pointer are followed in pixels of the browser's
  // view, and stop at the edge of the application's part of it.
  const frame = getBarFrame(host);
  const room = getAppRoom(host);
  const start: BarDragStart = {
    bar,
    docks,
    place: toViewPlace(getShownBarPlace(host, bar), frame),
    pointer: stopAtPageEdge({ x: event.clientX, y: event.clientY }, room),
  };
  const element = document.createElement(
    'paint-bar-outline',
  ) as BarOutlineElement;
  host.shadowRoot?.append(element);
  host.setPointerCapture?.(event.pointerId);

  let pointer = start.pointer;
  // Measured in Windows 95 Paint: Ctrl held already at the press changes
  // nothing; it counts when it is pressed during the drag.
  let floatOnly = false;
  let showing = true;
  let outline: BarOutline;
  const show = (): void => {
    if (showing) {
      outline = getBarOutline(start, pointer, floatOnly);
      // Found in pixels of the view, shown in the frame of the windows.
      element.box = {
        ...outline.box,
        ...toWindowFrame(outline.box, frame),
      };
      element.thin = outline.docks;
    }
  };
  const ownPointer = (other: Event): boolean =>
    other instanceof PointerEvent && other.pointerId === event.pointerId;
  const releaseCapture = (): void => {
    if (host.hasPointerCapture?.(event.pointerId)) {
      host.releasePointerCapture(event.pointerId);
    }
  };
  /**
   * Ends the drag and leaves the bar where it was; the button that began it
   * may still be held, see onPointer().
   */
  const cancel = (): void => {
    showing = false;
    element.remove();
    // The picture hears the pointer again as it moves over it.
    releaseCapture();
  };
  /**
   * Ends everything of the drag: nothing of it is left afterwards.
   */
  const finish = (): void => {
    cancel();
    dragging = false;
    for (const type of STOPPED) {
      globalThis.removeEventListener(type, onPointer, true);
    }
    globalThis.removeEventListener('keydown', onKey, true);
    globalThis.removeEventListener('keyup', onKey, true);
    globalThis.removeEventListener('blur', finish);
    document.removeEventListener('visibilitychange', finish);
    swallowAftermath();
  };
  /**
   * Puts the bar where the outline is; the drag ends with it.
   */
  const place = (): void => {
    if (showing) {
      const released = toFramePlace(getReleasedBarPlace(docks, outline), frame);
      host.drawingContext.view[getBarPlaceKey(bar)] = keepBarReachable(
        bar,
        released,
        released.docked ? docks[released.side].room : 0,
        getWindowRoom(host),
      );
      storeBars(host.drawingContext.view);
      updateContext(host);
    }
    cancel();
  };
  /**
   * Hears every event of every pointer before the rest of the application
   * while the drag lasts, and does with it what getBarDragStep() says.
   */
  const onPointer = (other: Event): void => {
    const pointerEvent = other instanceof PointerEvent ? other : undefined;
    const step = getBarDragStep({
      type: other.type,
      button: pointerEvent?.button ?? (other as MouseEvent).button ?? -1,
      buttons: pointerEvent?.buttons ?? 0,
      own: ownPointer(other),
      cancelled: !showing,
    });
    if (step !== 'pass') {
      other.stopImmediatePropagation();
      other.preventDefault();
    }
    if (step === 'place') {
      place();
      finish();
    } else if (step === 'place-held') {
      // The other buttons still held change nothing until they are up.
      place();
    } else if (step === 'finish') {
      finish();
    } else if (step === 'cancel') {
      cancel();
    } else if (step === 'follow' && pointerEvent) {
      pointer = stopAtPageEdge(
        { x: pointerEvent.clientX, y: pointerEvent.clientY },
        room,
      );
      show();
    }
  };
  /**
   * Esc ends the drag, Ctrl keeps the bar from docking while it is held,
   * and no other key that is pressed reaches the application while the drag
   * lasts. A key's release passes, so that nothing keeps a key as held that
   * was let go during the drag.
   */
  const onKey = (key: KeyboardEvent): void => {
    if (key.type === 'keydown') {
      key.stopImmediatePropagation();
      key.preventDefault();
    }
    // Measured in Windows 95 Paint: Esc pressed during the drag ends it, Esc
    // held from before and released during the drag does nothing.
    if (key.key === 'Escape' && key.type === 'keydown') {
      cancel();
    } else if (key.key === 'Control') {
      floatOnly = key.type === 'keydown';
      show();
    }
  };
  for (const type of STOPPED) {
    globalThis.addEventListener(type, onPointer, true);
  }
  globalThis.addEventListener('keydown', onKey, true);
  globalThis.addEventListener('keyup', onKey, true);
  // The window losing the focus and the page being hidden end the drag,
  // see getBarDragStep().
  globalThis.addEventListener('blur', finish);
  document.addEventListener('visibilitychange', finish);
  show();
}

/**
 * Keeps the late events of the drag's own buttons from the application, see
 * isLateDragEvent(): the click of the left button, and the menu that a
 * browser on Windows sends after the release of a right button that ended
 * the drag. Nothing of it is left after LATE_EVENT_TIME or the next press.
 */
function swallowAftermath(): void {
  const types = ['click', 'auxclick', 'contextmenu'];
  const start = performance.now();
  const swallow = (late: Event): void => {
    const { detail = 0, pointerId = -1 } = late as PointerEvent;
    if (
      isLateDragEvent({
        type: late.type,
        fromPointer: detail > 0 || pointerId > 0,
        elapsed: performance.now() - start,
      })
    ) {
      late.stopImmediatePropagation();
      late.preventDefault();
    }
  };
  const stop = (): void => {
    clearTimeout(timeout);
    for (const type of types) {
      globalThis.removeEventListener(type, swallow, true);
    }
    globalThis.removeEventListener('pointerdown', stop, true);
    globalThis.removeEventListener('keydown', stop, true);
  };
  const timeout = setTimeout(stop, LATE_EVENT_TIME);
  for (const type of types) {
    globalThis.addEventListener(type, swallow, true);
  }
  globalThis.addEventListener('pointerdown', stop, true);
  globalThis.addEventListener('keydown', stop, true);
}

/**
 * The events of the pointers that a bar drag hears first, see
 * getBarDragStep().
 */
const STOPPED = [
  'pointerdown',
  'pointermove',
  'pointerup',
  'pointercancel',
  'pointerover',
  'pointerout',
  'pointerenter',
  'pointerleave',
  'gotpointercapture',
  'lostpointercapture',
  'mousedown',
  'mousemove',
  'mouseup',
  'click',
  'auxclick',
  'dblclick',
  'contextmenu',
];
