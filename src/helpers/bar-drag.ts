import type { BarOutline as BarOutlineElement } from '../elements/bar-outline';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import {
  type Bar,
  type BarDragStart,
  type BarOutline,
  getBarOutline,
  getBarPlaceKey,
  getDockedOutline,
  getReleasedBarPlace,
  isInBarDragArea,
} from './floating-bars';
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
 * The height of the colour box's row: the picture's area is that much higher
 * while the colour box is not docked.
 */
const COLOR_ROW_HEIGHT = 49;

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
  return {
    corner: {
      x: area.left,
      y: colorRow?.top ?? area.bottom - COLOR_ROW_HEIGHT,
    },
    room: area.width,
  };
}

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
  const place = host.drawingContext.view[getBarPlaceKey(bar)];
  const outline = getDockedOutline(
    bar,
    corner,
    place.docked ? place.offset : 0,
  );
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
 * Measured in Windows 95 Paint: the outline shows at the press; Esc while
 * the button is held ends the drag and leaves the bar where it was.
 */
export function startBarDrag(
  host: BarHost,
  bar: Bar,
  event: PointerEvent,
): void {
  event.preventDefault();
  event.stopPropagation();
  const dock = getDock(host, bar);
  const start: BarDragStart = {
    bar,
    dock: dock.corner,
    place: host.drawingContext.view[getBarPlaceKey(bar)],
    pointer: { x: event.clientX, y: event.clientY },
  };
  const element = document.createElement(
    'paint-bar-outline',
  ) as BarOutlineElement;
  host.shadowRoot?.append(element);

  let pointer = start.pointer;
  let floatOnly = event.ctrlKey;
  let outline: BarOutline;
  const show = (): void => {
    outline = getBarOutline(start, pointer, floatOnly);
    element.box = outline.box;
    element.thin = outline.docks;
  };
  const listeners = {
    pointermove: (move: PointerEvent): void => {
      if (move.pointerId === event.pointerId) {
        pointer = { x: move.clientX, y: move.clientY };
        floatOnly = move.ctrlKey;
        show();
      }
    },
    pointerup: (up: PointerEvent): void => {
      if (up.pointerId === event.pointerId) {
        end();
        host.drawingContext.view[getBarPlaceKey(bar)] = getReleasedBarPlace(
          bar,
          dock.corner,
          dock.room,
          outline,
        );
        updateContext(host);
      }
    },
    pointercancel: (): void => end(),
    keydown: (key: KeyboardEvent): void => onKey(key),
    keyup: (key: KeyboardEvent): void => onKey(key),
  };
  const onKey = (key: KeyboardEvent): void => {
    if (key.key === 'Escape') {
      key.preventDefault();
      end();
    } else if (key.key === 'Control') {
      floatOnly = key.type === 'keydown';
      show();
    }
  };
  const end = (): void => {
    element.remove();
    for (const [type, listener] of Object.entries(listeners)) {
      document.removeEventListener(type, listener as EventListener, true);
    }
  };
  for (const [type, listener] of Object.entries(listeners)) {
    document.addEventListener(type, listener as EventListener, true);
  }
  show();
}
