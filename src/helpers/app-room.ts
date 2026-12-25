import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { getDialogRoom } from './dialog-place';
import { getOwnApp } from './own-app';
import {
  getWindowFrame,
  toWindowFrameBox,
  type WindowFrame,
} from './window-frame';

/**
 * Returns the size of the browser's window, which a drag takes the page
 * to be.
 */
export function getViewSize(): Size {
  return { width: globalThis.innerWidth, height: globalThis.innerHeight };
}

/**
 * Returns the box of the given application, in pixels of the view, where
 * the application is the box that its windows are placed on, see the
 * application's styles: on a page that embeds it. Returns nothing without
 * an application, for one that a page keeps from having a box of
 * its own (as with `display: contents`), and for one whose page places the
 * windows on a box of its own instead (`position: static`), as the
 * application's own page does on its body: for those, the browser's view
 * stands for the screen of Windows 95.
 */
function getOwnBox(app: HTMLElement | null): Box | undefined {
  if (
    !app ||
    app.getClientRects().length === 0 ||
    getComputedStyle(app).position === 'static'
  ) {
    return undefined;
  }
  const { left, top, width, height } = app.getBoundingClientRect();
  return { x: left, y: top, width, height };
}

/**
 * Returns whether the application of the given node is the box that its
 * windows are placed on, see getOwnBox(): on a page that embeds it, but not
 * on its own page.
 */
export function placesOwnWindows(node: Node | null | undefined): boolean {
  return !!getOwnBox(getOwnApp(node));
}

/**
 * Returns the part of the browser's view that stands for the screen of
 * Windows 95 for the application of the given node, in pixels of the view:
 * the part of the application's box that the view shows, as for the
 * dialogs, see getDialogRoom(), less what a box of the page around it cuts
 * off, as one that scrolls does, see clipBox(). On a page that embeds the
 * application, the drags of each application keep to its own box, as they
 * keep to the screen in Windows 95. Where the application is not the box
 * that its windows are placed on, see getOwnBox(), as on its own page,
 * that is the whole view.
 */
export function getAppRoom(
  node: Node | null | undefined,
  view: Size = getViewSize(),
): Box {
  const app = getOwnApp(node);
  const box = getOwnBox(app);
  if (!app || !box) {
    return { x: 0, y: 0, ...view };
  }
  return getDialogRoom(clipBox(box, getClips(app)) ?? box, view);
}

/**
 * The frame of a node whose application has none, see getWindowFrame():
 * the pixels of the browser's view.
 */
export const IDENTITY_FRAME: Readonly<WindowFrame> = {
  origin: { x: 0, y: 0 },
  scale: 1,
};

/**
 * Returns the room in which the separate windows of the given node's
 * application (the floating bars, the thumbnail) are kept where they can be
 * reached when they show, in pixels of the frame that they are placed in,
 * see getWindowFrame(): the application's whole box, which does not move
 * against them when the page or a box around the application scrolls, so
 * that a window shows where it is put whatever part of the page shows.
 * Where the application is not the box that its windows are placed on, see
 * getOwnBox(), as on its own page, that is the browser's view. Not handled:
 * a place stored where the page cannot scroll to, in an application larger
 * than a view that does not scroll or in the part of its box before the
 * page's first pixel, shows there and is out of reach until the box or the
 * view changes; showing the window again from the menu does not bring it
 * back.
 */
export function getWindowRoom(
  node: Node | null | undefined,
  view: Size = getViewSize(),
): Box {
  const app = getOwnApp(node);
  const frame = (app && getWindowFrame(app)) ?? IDENTITY_FRAME;
  return toWindowFrameBox(getOwnBox(app) ?? { x: 0, y: 0, ...view }, frame);
}

/**
 * Returns the part of a box that all the given boxes hold, or nothing where
 * they have no pixel of it in common.
 */
export function clipBox(box: Box, clips: Box[]): Box | undefined {
  let left = box.x;
  let top = box.y;
  let right = box.x + box.width;
  let bottom = box.y + box.height;
  for (const clip of clips) {
    left = Math.max(left, clip.x);
    top = Math.max(top, clip.y);
    right = Math.min(right, clip.x + clip.width);
    bottom = Math.min(bottom, clip.y + clip.height);
  }
  return right > left && bottom > top
    ? { x: left, y: top, width: right - left, height: bottom - top }
    : undefined;
}

/**
 * Returns the boxes, in pixels of the view, of the elements around the
 * given one that cut off what reaches past them, as a box of a page that
 * scrolls does: inside their borders, without their scroll bars. The root
 * element is left out: the view itself cuts the page. Not handled: what
 * cuts off without an overflow, as "contain: paint" or a "clip-path" does,
 * which cuts off the windows as it did before the application placed them
 * on itself; and a page that changes the application's "position" while it
 * runs, after which the bars' places are read anew at their next update
 * and the help layer of a dialog follows at its next update.
 */
function getClips(element: Element): Box[] {
  const clips: Box[] = [];
  let current = getLayoutParent(element);
  const root = element.ownerDocument.documentElement;
  while (current && current !== root) {
    const { overflowX, overflowY } = getComputedStyle(current);
    if (overflowX !== 'visible' || overflowY !== 'visible') {
      const rect = current.getBoundingClientRect();
      clips.push({
        x: rect.left + current.clientLeft,
        y: rect.top + current.clientTop,
        width: current.clientWidth,
        height: current.clientHeight,
      });
    }
    current = getLayoutParent(current);
  }
  return clips;
}

/**
 * Returns the element that lays out the given one: the slot it is shown in,
 * its parent, or the host of the shadow root it lies in.
 */
function getLayoutParent(element: Element): Element | null {
  return (
    element.assignedSlot ??
    element.parentElement ??
    ((element.getRootNode() as Partial<ShadowRoot>).host || null)
  );
}

/**
 * The event that the picture's area sends when it changes its size, which
 * it does with the application's: it bubbles to the application's shadow
 * root, where the separate windows hear it, see onAreaResize().
 */
export const AREA_RESIZE_EVENT = 'paint-area-resize';

/**
 * Calls the given function whenever the picture's area of the application
 * that the given element lies in, in its shadow root as the separate
 * windows do, changes its size, see AREA_RESIZE_EVENT, until the returned
 * function is called.
 */
export function onAreaResize(
  element: Element,
  listener: () => void,
): () => void {
  const root = element.getRootNode();
  root.addEventListener(AREA_RESIZE_EVENT, listener);
  return () => root.removeEventListener(AREA_RESIZE_EVENT, listener);
}
