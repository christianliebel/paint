import type { BarOutline as BarOutlineElement } from '../elements/bar-outline';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Size } from '../models/size';
import {
  type Bar,
  type BarDragStart,
  type BarOutline,
  type BarPlace,
  getBarOutline,
  getBarPlaceKey,
  getDockedOutline,
  getReleasedBarPlace,
  isInBarDragArea,
  keepBarReachable,
} from './floating-bars';
import { blockNextContextMenu } from './block-context-menu';
import { stopAtPageEdge } from './page-edge';
import { updateContext } from './update-context';

/**
 * The application's element, which lays out the bars.
 */
export type BarHost = HTMLElement & { drawingContext: DrawingContext };

/**
 * Where a bar's dock begins and how much room it has along its edge, in
 * pixels of the page.
 */
interface Dock {
  corner: Point;
  room: number;
}

/**
 * Where the colour box's dock begins above the top of its row, and how much
 * higher the picture's area is while the colour box is not docked.
 *
 * Measured in Windows 95 Paint: the colour box's row begins with a line of
 * silver and white on the rows 494 and 495, its first cells at row 503, and
 * the status bar below it at row 545. The application draws the line's two
 * rows at the bottom of the tool box's column, above the colour box's row,
 * whose first cells lie 7 rows below its top and which is 49 rows high.
 */
const COLOR_DOCK = { above: 2, height: 49 };

/**
 * The controls of the bars: a press on them does not take a bar off its
 * place.
 */
const CONTROLS =
  'paint-tool, paint-inset-container, paint-color-picker, paint-color-switcher';

/**
 * Returns where the docks of the bars begin. The tool box's column begins at
 * the upper left corner of the row with the picture's area, the colour box's
 * row at the lower left corner of it, or would there.
 */
function getDock(host: BarHost, bar: Bar): Dock {
  const row = [...(host.shadowRoot?.children ?? [])].find(
    (child) => child.tagName === 'DIV',
  );
  const area = row?.getBoundingClientRect() ?? new DOMRect();
  if (bar === 'toolBox') {
    return { corner: { x: area.left, y: area.top }, room: area.height };
  }

  const colorRow = host.shadowRoot
    ?.querySelector('paint-tool-bar.color-box')
    ?.getBoundingClientRect();
  const top = colorRow?.top ?? area.bottom - COLOR_DOCK.height;
  return {
    corner: { x: area.left, y: top - COLOR_DOCK.above },
    room: area.width,
  };
}

/**
 * Returns where a bar shows: at its place, but where it can be reached also
 * after the page became smaller, see keepBarReachable().
 */
export function getShownBarPlace(host: BarHost, bar: Bar): BarPlace {
  const place = host.drawingContext.view[getBarPlaceKey(bar)];
  return keepBarReachable(bar, place, getDock(host, bar).room, getPage());
}

/**
 * Returns how far along its edge a docked bar shows, see getShownBarPlace().
 */
export function getShownBarOffset(host: BarHost, bar: Bar): number {
  const place = getShownBarPlace(host, bar);
  return place.docked ? place.offset : 0;
}

/**
 * Returns the size of the page.
 */
function getPage(): Size {
  return { width: innerWidth, height: innerHeight };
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
 * takes a docked bar off its place, so that a bar is not taken off by
 * accident on a touch screen. The mouse and a pen do. A floating bar moves,
 * closes and docks again by touch as well.
 */
export function pressDockedBar(
  host: BarHost,
  bar: Bar,
  event: PointerEvent,
): void {
  if (event.button !== 0 || event.pointerType === 'touch') {
    return;
  }

  const onControl = event
    .composedPath()
    .some((target) => target instanceof Element && target.matches(CONTROLS));
  const { corner } = getDock(host, bar);
  const outline = getDockedOutline(bar, corner, getShownBarOffset(host, bar));
  const point = { x: event.clientX - outline.x, y: event.clientY - outline.y };
  if (!onControl && isInBarDragArea(bar, point)) {
    startBarDrag(host, bar, event);
  }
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
 * and the pointer is taken to stop at the page's edge, see stopAtPageEdge();
 * the bar is put where it can be reached, see keepBarReachable().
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
  const dock = getDock(host, bar);
  const start: BarDragStart = {
    bar,
    dock: dock.corner,
    place: getShownBarPlace(host, bar),
    pointer: stopAtPageEdge({ x: event.clientX, y: event.clientY }, getPage()),
  };
  const element = document.createElement(
    'paint-bar-outline',
  ) as BarOutlineElement;
  host.shadowRoot?.append(element);
  // The picture hears nothing of the drag, see stopAll().
  element.setPointerCapture?.(event.pointerId);

  let pointer = start.pointer;
  // Measured in Windows 95 Paint: Ctrl held already at the press changes
  // nothing; it counts when it is pressed during the drag.
  let floatOnly = false;
  let outline: BarOutline;
  const show = (): void => {
    outline = getBarOutline(start, pointer, floatOnly);
    element.box = outline.box;
    element.thin = outline.docks;
  };
  const ownPointer = (other: PointerEvent): boolean =>
    other.pointerId === event.pointerId;
  const listeners: Record<string, (other: Event) => void> = {
    pointermove: (move) => {
      if (ownPointer(move as PointerEvent)) {
        const { clientX: x, clientY: y } = move as PointerEvent;
        pointer = stopAtPageEdge({ x, y }, getPage());
        show();
      }
    },
    pointerup: (up) => {
      if (ownPointer(up as PointerEvent)) {
        end();
        const place = getReleasedBarPlace(bar, dock.corner, dock.room, outline);
        host.drawingContext.view[getBarPlaceKey(bar)] = keepBarReachable(
          bar,
          place,
          dock.room,
          getPage(),
        );
        updateContext(host);
      }
    },
    pointercancel: (cancel) => {
      if (ownPointer(cancel as PointerEvent)) {
        end();
      }
    },
    keydown: (key) => onKey(key as KeyboardEvent),
    keyup: (key) => onKey(key as KeyboardEvent),
  };
  const onKey = (key: KeyboardEvent): void => {
    if (key.key === 'Escape') {
      end();
    } else if (key.key === 'Control') {
      floatOnly = key.type === 'keydown';
      show();
    }
  };
  /**
   * Keeps every event of the drag's pointer and every key from the rest of
   * the application while the drag goes on: the picture shows no shape
   * under the pointer and no coordinates, and Esc only ends the drag.
   */
  const stopAll = (other: Event): void => {
    const isPointer = other instanceof PointerEvent;
    if (!isPointer || ownPointer(other)) {
      other.stopImmediatePropagation();
      other.preventDefault();
      listeners[other.type]?.(other);
    }
  };
  const types = [
    ...Object.keys(listeners),
    'pointerover',
    'pointerout',
    'pointerenter',
    'pointerleave',
    'keypress',
  ];
  const end = (): void => {
    dragging = false;
    element.remove();
    for (const type of types) {
      globalThis.removeEventListener(type, stopAll, true);
    }
  };
  for (const type of types) {
    globalThis.addEventListener(type, stopAll, true);
  }
  show();
}
