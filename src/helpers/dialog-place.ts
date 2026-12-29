import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import { getScale } from './menu-on-page';
import { getOwnApp } from './own-app';

/**
 * A window that a dialog places, as far as its place needs it.
 */
interface PlacedWindow {
  position: Point;
  moveWindow(): void;
  getBoundingClientRect?(): DOMRect;
}

/**
 * How a dialog finds its first place, which decides how far it is kept
 * from the lower edge, see keepDialogOnPage(): centred on Paint's window
 * around its application or on another window, as Image > Attributes,
 * Help > About Paint and the message boxes are in Windows 95 Paint, or at a
 * fixed offset from the window's corner, as Flip and Rotate, Stretch and
 * Skew, Custom Zoom and Edit Colors are.
 */
export type DialogKind = 'centred' | 'offset';

/**
 * How many rows a dialog of the kind 'offset' keeps from the lower edge.
 *
 * Measured in Windows 95 Paint: every dialog is kept on the screen. At the
 * right its last column is the screen's last one, 799 of 800, for both
 * kinds. At the bottom the centred dialogs and the message boxes end at
 * row 571, the last row above the task bar, and the others 4 rows higher,
 * at row 567. At the left a dialog begins at column 0 at the earliest, its
 * top unchanged. The page has no task bar: here the centred dialogs end at
 * the last row of the room, the others 4 rows above it (the application's
 * own mapping).
 *
 * At the top a centred dialog or message box begins at row 0 at the
 * earliest, read with the thumbnail active above the screen's top, see
 * getActiveThumbnail().
 *
 * Not measured: the top for the others, which neither Paint's window nor
 * the thumbnail could be moved high enough to reach: here they begin at
 * the room's first row at the earliest as well; and a dialog larger than
 * the room: here it begins at the room's first column or row, or, where it
 * would then reach past the browser's view, as far before it as lets it
 * end there, but not before the view's first column or row; the rest
 * reaches past the right or the lower edge.
 */
export const OFFSET_DIALOG_GAP = 4;

/**
 * Returns where a dialog of the given size goes when its place would let
 * it reach past the room, see OFFSET_DIALOG_GAP. `visible` is the
 * browser's view, which holds the room: a dialog larger than the room may
 * use it.
 */
export function keepDialogOnPage(
  place: Point,
  size: Size,
  room: Box,
  kind: DialogKind,
  visible: Box = room,
): Point {
  const gap = kind === 'offset' ? OFFSET_DIALOG_GAP : 0;
  return {
    x: keepInRange(
      place.x,
      size.width,
      [room.x, room.x + room.width],
      [visible.x, visible.x + visible.width],
    ),
    y: keepInRange(
      place.y,
      size.height,
      [room.y, room.y + room.height - gap],
      [visible.y, visible.y + visible.height - gap],
    ),
  };
}

/**
 * Returns where a dialog's edge goes along one axis, see keepDialogOnPage():
 * `room` and `visible` are first and end columns (or rows).
 */
function keepInRange(
  start: number,
  length: number,
  room: [number, number],
  visible: [number, number],
): number {
  if (length <= room[1] - room[0]) {
    return Math.max(room[0], Math.min(start, room[1] - length));
  }
  return Math.max(visible[0], Math.min(room[0], visible[1] - length));
}

/**
 * Returns the upper left corner of a window of the given size centred on
 * the given box: half of each, rounded down, from the box's middle.
 *
 * Measured in Windows 95 Paint: a dialog or message box of w x h centred
 * on a window of W x H at (x, y) lies at x + floor(W / 2) - floor(w / 2),
 * y + floor(H / 2) - floor(h / 2), also where W - w is odd, before it is
 * kept on the screen. See the readings in the tests.
 */
export function centreIn(box: Box, size: Size): Point {
  return {
    x: box.x + Math.floor(box.width / 2) - Math.floor(size.width / 2),
    y: box.y + Math.floor(box.height / 2) - Math.floor(size.height / 2),
  };
}

/**
 * How far Paint's window reaches past the application's box on each side,
 * in pixels.
 *
 * Measured in Windows 95 Paint: the window has a frame of 4 pixels on each
 * side and its title bar in the 18 rows above the menu bar. The
 * application has neither: its box is the inside of the window below the
 * title bar, 267 by 374 pixels at (x + 4, y + 22) in Paint's smallest
 * window of 275 by 400 pixels at (x, y).
 */
const PAINT_WINDOW_EDGES = { left: 4, top: 22, right: 4, bottom: 4 };

/**
 * Returns the box that Paint's window would have around the application's
 * box, see PAINT_WINDOW_EDGES: what the dialogs that are centred on Paint's
 * window are centred on.
 */
export function getPaintWindowBox(app: Box): Box {
  const { left, top, right, bottom } = PAINT_WINDOW_EDGES;
  return {
    x: app.x - left,
    y: app.y - top,
    width: app.width + left + right,
    height: app.height + top + bottom,
  };
}

/**
 * Returns the room that the dialogs of an application are kept in: the part
 * of the application's box that the browser's view shows, or the whole box
 * where the view shows none of it. The application's box stands for the
 * screen of Windows 95: an application that a page embeds keeps its
 * dialogs on itself, and a page scrolled to a part of it shows them there.
 */
export function getDialogRoom(app: Box, view: Size): Box {
  const x = Math.max(app.x, 0);
  const y = Math.max(app.y, 0);
  const width = Math.min(app.x + app.width, view.width) - x;
  const height = Math.min(app.y + app.height, view.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : { ...app };
}

/**
 * The pixels that a dialog places its window in: those of the box that it
 * covers, which a page may shrink or enlarge with a transform.
 */
interface DialogFrame {
  /** Turns a point of the browser's view into one of the dialog. */
  toOwn(x: number, y: number): Point;
  /** Turns a box of the browser's view into one of the dialog. */
  toOwnBox(box: Box): Box;
  scale: number;
  /** The application's box, in pixels of the dialog. */
  app: Box;
  /** The room, see getDialogRoom(), in pixels of the dialog. */
  room: Box;
  /** The browser's view, in pixels of the dialog. */
  visible: Box;
  /**
   * The page's body, in pixels of the dialog, where the application fills
   * it, see fillsBox().
   */
  body?: Box;
  /** The dialog, which covers its box, in its own pixels. */
  dialog: HTMLElement;
  size: Size;
}

function toBox({ left, top, width, height }: DOMRect): Box {
  return { x: left, y: top, width, height };
}

/**
 * Returns the box of an element together with its margins, in pixels of
 * the browser's view, for the given scale of the element's own pixels.
 */
function getMarginBox(element: Element, scale: number): Box {
  const style = getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  const top = Number.parseFloat(style.marginTop) * scale;
  const right = Number.parseFloat(style.marginRight) * scale;
  const bottom = Number.parseFloat(style.marginBottom) * scale;
  const left = Number.parseFloat(style.marginLeft) * scale;
  return {
    x: rect.left - left,
    y: rect.top - top,
    width: rect.width + left + right,
    height: rect.height + top + bottom,
  };
}

/**
 * Returns the box of an element without its padding and border, in pixels
 * of the browser's view, for the given scale of the element's own pixels.
 */
function getContentBox(element: Element, scale: number): Box {
  const style = getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  const side = (name: string) =>
    (Number.parseFloat(style.getPropertyValue(`padding-${name}`)) +
      Number.parseFloat(style.getPropertyValue(`border-${name}-width`))) *
    scale;
  return {
    x: rect.left + side('left'),
    y: rect.top + side('top'),
    width: rect.width - side('left') - side('right'),
    height: rect.height - side('top') - side('bottom'),
  };
}

function getDialogFrame(dialog: HTMLElement): DialogFrame | undefined {
  const app = getOwnApp(dialog);
  if (!app) {
    return undefined;
  }
  const host = dialog.getBoundingClientRect();
  const scale = getScale(
    host.width,
    Number.parseFloat(getComputedStyle(dialog).width),
  );
  const toOwn = (x: number, y: number): Point => ({
    x: (x - host.left) / scale,
    y: (y - host.top) / scale,
  });
  const toOwnBox = (box: Box): Box => ({
    ...toOwn(box.x, box.y),
    width: box.width / scale,
    height: box.height / scale,
  });
  const appBox = toBox(app.getBoundingClientRect());
  // The body counts only where the application fills it, as on the
  // application's own page, see showsFocusOnPage().
  const page = dialog.ownerDocument.body;
  const body =
    page && fillsBox(getMarginBox(app, scale), getContentBox(page, scale))
      ? page.getBoundingClientRect()
      : undefined;
  const documentElement = document.documentElement;
  const view = {
    width: documentElement.clientWidth,
    height: documentElement.clientHeight,
  };
  return {
    dialog,
    size: { width: host.width / scale, height: host.height / scale },
    toOwn,
    toOwnBox,
    scale,
    app: toOwnBox(appBox),
    room: toOwnBox(getDialogRoom(appBox, view)),
    visible: toOwnBox({ x: 0, y: 0, ...view }),
    body: body && toOwnBox(toBox(body)),
  };
}

/**
 * Moves the window of a dialog to the given place, in pixels of the dialog,
 * kept in the room, see keepDialogOnPage(). A window that is shown in a
 * smaller form first is kept on the page as wide as it may grow, given as
 * width.
 */
function moveOnPage(
  window: PlacedWindow,
  frame: DialogFrame | undefined,
  place: Point,
  kind: DialogKind,
  width?: number,
): void {
  const rect = window.getBoundingClientRect?.();
  const kept =
    frame && rect
      ? keepDialogOnPage(
          place,
          {
            width: width ?? rect.width / frame.scale,
            height: rect.height / frame.scale,
          },
          frame.room,
          kind,
          frame.visible,
        )
      : place;
  window.position = { x: Math.round(kept.x), y: Math.round(kept.y) };
  window.moveWindow();
  if (frame && rect) {
    fitScroll(frame, rect);
    keepWhileShown(frame.dialog, window, kind, width);
  }
}

/**
 * Keeps the window of a dialog on the page while the dialog shows: where
 * the browser's view or the application's box changes its size, the window
 * is kept in the room again from where it lies, see keepDialogOnPage(),
 * whether it scrolls inside the dialog is found again, and the part that
 * has the focus is brought into view, see showFocus(). A window that
 * still lies in the room stays where it is, also one that was dragged
 * there; one that was kept off an edge does not go back when the page
 * grows again.
 *
 * Not measured, as the screen of Windows 95 does not change its size while
 * Paint runs: the application's own.
 */
class KeepOnPage implements ReactiveController {
  private observer?: ResizeObserver;

  constructor(
    private readonly dialog: HTMLElement & ReactiveControllerHost,
    private readonly window: PlacedWindow,
    private readonly kind: DialogKind,
    private readonly width?: number,
  ) {}

  hostConnected(): void {
    const app = getOwnApp(this.dialog);
    if (this.observer || !app) {
      return;
    }
    this.observer = new ResizeObserver(this.keep);
    this.observer.observe(app);
    globalThis.addEventListener('resize', this.keep);
  }

  hostDisconnected(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    globalThis.removeEventListener('resize', this.keep);
  }

  private readonly keep = (): void => {
    const frame = getDialogFrame(this.dialog);
    if (frame) {
      moveOnPage(
        this.window,
        frame,
        this.window.position,
        this.kind,
        this.width,
      );
      showFocus(this.dialog);
    }
  };
}

/**
 * The dialogs that are kept on the page while they show, see KeepOnPage.
 */
const keptDialogs = new WeakSet<HTMLElement>();

function keepWhileShown(
  dialog: HTMLElement,
  window: PlacedWindow,
  kind: DialogKind,
  width?: number,
): void {
  if (keptDialogs.has(dialog) || !('addController' in dialog)) {
    return;
  }
  keptDialogs.add(dialog);
  const host = dialog as HTMLElement & ReactiveControllerHost;
  const keeper = new KeepOnPage(host, window, kind, width);
  // A host that is connected starts the keeper at once.
  host.addController(keeper);
}

/**
 * Lets the window of a dialog be scrolled inside of it where it needs to,
 * see scrollsInDialog(), for the size the window has now: after a dialog
 * has grown, as Edit Colors does when it is expanded.
 */
export function updateDialogScroll(
  dialog: HTMLElement,
  window: PlacedWindow | undefined,
): void {
  const frame = getDialogFrame(dialog);
  const rect = window?.getBoundingClientRect?.();
  if (frame && rect) {
    fitScroll(frame, rect);
  }
}

function fitScroll(frame: DialogFrame, rect: DOMRect): void {
  const size = {
    width: rect.width / frame.scale,
    height: rect.height / frame.scale,
  };
  scrollInDialog(
    frame.dialog,
    scrollsInDialog(size, frame.visible, frame.size, frame.body),
  );
}

/**
 * The dialogs that bring a part that takes the focus into view, see
 * scrollInDialog().
 */
const focusWatched = new WeakSet<HTMLElement>();

/**
 * Lets the window of a dialog be scrolled inside of it or not, and has a
 * part that takes the focus brought into view where that is wanted, see
 * showInDialog().
 */
function scrollInDialog(dialog: HTMLElement, scrolls: boolean): void {
  dialog.style.overflow = scrolls ? 'auto' : '';
  if (!focusWatched.has(dialog)) {
    focusWatched.add(dialog);
    // Seen inside the dialog: from outside, a focus that moves between
    // its parts does not change.
    (dialog.shadowRoot ?? dialog).addEventListener('focusin', (event) => {
      const part = event.composedPath()[0];
      if (part instanceof Element) {
        showInDialog(dialog, part);
      }
    });
  }
}

/**
 * Scrolls a part of a dialog into view, also one that shows in part, which
 * a focus alone would leave where it is: where the window is scrolled
 * inside the dialog, see scrollsInDialog(), and on the application's own
 * page where it is smaller than the application's least size, see
 * showsFocusOnPage(), there on the page. Decided when it is asked, as a
 * page may have scrolled since the window was placed.
 */
function showInDialog(dialog: HTMLElement, part: Element): void {
  const frame = getDialogFrame(dialog);
  if (
    dialog.style.overflow === 'auto' ||
    (frame && showsFocusOnPage(frame.visible, frame.size, frame.body))
  ) {
    part.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

/**
 * Scrolls the part of a dialog that has the focus into view where that is
 * wanted, see showInDialog(): after the window was kept on a page that
 * became smaller, the part may lie out of view until the focus moves.
 */
function showFocus(dialog: HTMLElement): void {
  let part = dialog.shadowRoot?.activeElement ?? null;
  while (part?.shadowRoot?.activeElement) {
    part = part.shadowRoot.activeElement;
  }
  if (part) {
    showInDialog(dialog, part);
  }
}

/**
 * Returns whether a dialog's window of the given size is scrolled inside
 * the box that the dialog covers, of the given size: where the window is
 * larger than the box, and the box is the browser's view (as on the
 * application's own page from its least size up, where the box is the
 * page) or the page's body that holds the view, see showsFocusOnPage().
 * All is given in pixels of the box. What reaches past it can be reached
 * there without scrolling the page, also by a focus, which scrolls the box
 * instead; on a page smaller than the application's least size, the page
 * scrolls to the rest of the box. Elsewhere, as on a page that embeds the
 * application in a box of its own, the window reaches past the box, and
 * the page decides whether it scrolls to it, so that the box shows no
 * scroll bar of its own (the application's own, not measured: a dialog
 * larger than the screen).
 */
export function scrollsInDialog(
  size: Size,
  view: Box,
  box: Size,
  body?: Box,
): boolean {
  const larger = size.width > box.width || size.height > box.height;
  return larger && (isWholeBox(view, box) || showsFocusOnPage(view, box, body));
}

/**
 * Returns whether a part of a dialog that takes the focus is brought into
 * view on the page also where the window fits the box that the dialog
 * covers: where that box has the box of the page's body, given only where
 * the application fills the body, see fillsBox(), and is larger than the
 * browser's view, which it holds, as on the application's own page where
 * it is smaller than the application's least size. All is given in pixels
 * of the box. Where the box is the view, nothing reaches past it;
 * elsewhere a page that embeds the application decides itself. A page
 * that lets the application fill its body is a full-page embedding and
 * counts as the application's own page.
 */
export function showsFocusOnPage(view: Box, box: Size, body?: Box): boolean {
  return (
    !!body &&
    isWholeBox(body, box) &&
    holdsView(view, box) &&
    !isWholeBox(view, box)
  );
}

/**
 * Returns whether the box of an element together with its margins fills
 * the box of another without its padding and border, to half a pixel, as
 * the application fills the body of its own page.
 */
export function fillsBox(marginBox: Box, contentBox: Box): boolean {
  return isWholeBox(
    {
      ...marginBox,
      x: marginBox.x - contentBox.x,
      y: marginBox.y - contentBox.y,
    },
    contentBox,
  );
}

/**
 * Returns whether the given box, in pixels of a box of the given size, is
 * that box, to half a pixel: the browser's view or the page's body.
 */
export function isWholeBox(inner: Box, box: Size): boolean {
  return (
    Math.abs(inner.x) <= 0.5 &&
    Math.abs(inner.y) <= 0.5 &&
    Math.abs(inner.width - box.width) <= 0.5 &&
    Math.abs(inner.height - box.height) <= 0.5
  );
}

/**
 * Returns whether a box of the given size holds the whole of the browser's
 * view, given in pixels of the box, to half a pixel.
 */
export function holdsView(view: Box, box: Size): boolean {
  return (
    view.x >= -0.5 &&
    view.y >= -0.5 &&
    view.x + view.width <= box.width + 0.5 &&
    view.y + view.height <= box.height + 0.5
  );
}

/**
 * How far the client area of the thumbnail window begins from the upper
 * left corner of its frame, in pixels: the corner that the dialogs at a
 * fixed offset count from while the thumbnail is active, see
 * placeBelowMenuBar().
 *
 * Measured in Windows 95 Paint: inside the window's frame of 4 pixels, its
 * title bar and its sunken edge of 2 pixels: with the frame at (75, 56),
 * the dialogs opened as from (81, 78). The application's thumbnail window
 * has its client area at the same place.
 */
export const THUMBNAIL_CLIENT_CORNER: Readonly<Point> = { x: 6, y: 22 };

/**
 * Returns the window of the dialog's application's thumbnail while it is
 * the active window, that is while its title shows active, or undefined.
 *
 * Measured in Windows 95 Paint: the dialogs and the message boxes are
 * placed from the ACTIVE window of Paint when the command runs, its own or
 * the thumbnail, see placeBelowMenuBar() and centreOnActiveWindow(). A
 * command by keys leaves the thumbnail active; a click on Paint's menu bar
 * makes Paint's window active, so that Attributes, Flip/Rotate,
 * Stretch/Skew, View > Zoom > Custom, Edit Colors, File > New and File >
 * Exit chosen by the mouse are placed from Paint's window, as a press
 * outside of the thumbnail makes it inactive here; so are the next
 * dialogs after Options > Draw Opaque, View > Tool Box, Help > About
 * Paint or View > Zoom > Normal Size chosen by the mouse. The thumbnail
 * stops counting when it goes away, as after File > New answered No,
 * which shows the new picture at 100 %.
 *
 * Measured as well (2 of 2 each): with the Fonts window active,
 * Attributes, the question to save and Flip and Rotate, and with a
 * floating tool box, Attributes and the question to save, were placed from
 * Paint's window, as here. Not measured: a floating
 * colour box, taken as the tool box here; the file dialogs.
 */
function getActiveThumbnail(dialog: HTMLElement): Element | undefined {
  const thumbnail = (dialog.getRootNode() as ParentNode).querySelector?.(
    'paint-dialog-thumbnail',
  );
  const window = thumbnail?.shadowRoot?.querySelector('paint-window');
  return window && !window.hasAttribute('inactive') ? window : undefined;
}

/**
 * Where Image > Flip/Rotate opens: the upper left corner of its frame, in
 * pixels from the lower left corner of the menu bar, see
 * placeBelowMenuBar().
 *
 * Measured in Windows 95 Paint: at (52, 68) from the corner of Paint's
 * window, whatever its size and place: read with the window at seven
 * places, kept off the screen's right or lower edge at three of them.
 */
export const FLIP_AND_ROTATE_PLACE: Readonly<Point> = { x: 48, y: 26 };

/**
 * Where View > Zoom > Custom opens, as FLIP_AND_ROTATE_PLACE.
 *
 * Measured in Windows 95 Paint: at (28, 68) from the corner of Paint's
 * window, whatever its size and place: read with the window at seven
 * places, kept off the screen's right or lower edge at three of them.
 */
export const CUSTOM_ZOOM_PLACE: Readonly<Point> = { x: 24, y: 26 };

/**
 * Places the window of a dialog at a fixed offset from the lower left
 * corner of its application's menu bar, or, while the thumbnail is the
 * active window, from the corner of its client area, see
 * THUMBNAIL_CLIENT_CORNER: `place` is where the upper left corner of the
 * window's frame goes, in pixels from that corner. The
 * dialog lies over its application with its upper left corner at the
 * application's. The window is kept on the page, see keepDialogOnPage(),
 * as if it were `width` pixels wide where that is given.
 *
 * Measured in Windows 95 Paint: Flip and Rotate, Stretch and Skew, Custom
 * Zoom and Edit Colors open at a fixed offset from the corner of Paint's
 * window, whatever its size and place. The menu bar's lower left corner
 * lies at (4, 42) of the window, below its frame, its title bar and the
 * menu bar's 20 rows, as the application's lies at (0, 20) of its box, see
 * PAINT_WINDOW_EDGES: an offset (x, y) from the window's corner is the
 * offset (x - 4, y - 42) from the menu bar's corner. The corner is that of
 * the client area of Paint's window: while the thumbnail is active, the
 * dialogs open at the same offsets from the corner of its client area
 * (Flip and Rotate, Stretch and Skew, Custom Zoom and Edit Colors with the
 * thumbnail at (75, 56); Flip and Rotate and Stretch and Skew with it at
 * (-85, -6), there kept at column 0), and are kept on the screen as
 * elsewhere.
 *
 * Measured as well (2 of 2 each): Custom Zoom and Edit Colors with the
 * thumbnail at (-85, -6) at the same offsets, kept at column 0; with the
 * thumbnail off the screen's right edge Custom Zoom ended at the screen's
 * last column, and Edit Colors was placed as if expanded (453 wide) and
 * ended at row 567; Flip and Rotate with the thumbnail at (-97, -8), at
 * the same offset, kept at column 0.
 */
export function placeBelowMenuBar(
  dialog: HTMLElement,
  window: PlacedWindow | undefined,
  place: Point,
  width?: number,
): void {
  const frame = getDialogFrame(dialog);
  const corner = window && getClientCorner(dialog, frame);
  if (!window || !corner) {
    return;
  }
  moveOnPage(
    window,
    frame,
    { x: corner.x + place.x, y: corner.y + place.y },
    'offset',
    width,
  );
}

/**
 * Returns the corner that the dialogs at a fixed offset count from, in
 * pixels of the dialog, see placeBelowMenuBar(): that of the active
 * thumbnail's client area, else the lower left corner of the menu bar, or
 * undefined without either.
 */
function getClientCorner(
  dialog: HTMLElement,
  frame: DialogFrame | undefined,
): Point | undefined {
  const toOwn = (x: number, y: number): Point =>
    frame?.toOwn(x, y) ?? {
      x: x - dialog.getBoundingClientRect().left,
      y: y - dialog.getBoundingClientRect().top,
    };
  const thumbnail = getActiveThumbnail(dialog);
  if (thumbnail) {
    const { left, top } = thumbnail.getBoundingClientRect();
    const corner = toOwn(left, top);
    return {
      x: corner.x + THUMBNAIL_CLIENT_CORNER.x,
      y: corner.y + THUMBNAIL_CLIENT_CORNER.y,
    };
  }
  const menuBar = (dialog.getRootNode() as ParentNode).querySelector?.(
    'paint-menu-bar',
  );
  if (!menuBar) {
    return undefined;
  }
  const bar = menuBar.getBoundingClientRect();
  return toOwn(bar.left, bar.bottom);
}

/**
 * Centres the window of a dialog on the given element, or on Paint's
 * window around its application, see getPaintWindowBox() and centreIn(),
 * kept on the page, see keepDialogOnPage().
 *
 * Measured in Windows 95 Paint: Image > Attributes, Help > About Paint and
 * the message boxes are centred on Paint's window, whatever its size and
 * place, also those of a dialog that closes before they show (Attributes'
 * message about the size, Get Colors' about a file it cannot read) and
 * the Fonts window's message about the size (21 readings: 20 of those
 * messages and of File > Open's and Paste From's about a file they cannot
 * read, 1 of the question whether to save the changes). A message of a
 * dialog that stays open is centred on that dialog, also after it was
 * dragged: the message about five characters on the Attributes dialog (7
 * readings), and the messages about the numbers of Stretch and Skew (11
 * readings of three of them: a number out of range in Stretch, a letter in
 * Stretch, a number out of range in Skew). A message is then kept on the
 * screen as a dialog is, see keepDialogOnPage(): one centred on Stretch
 * and Skew dragged to the screen's right, left or lower edge began at
 * column 0 at the earliest and ended at the screen's last column or at
 * the row above the task bar (10 readings), and one centred on Paint's
 * window moved to those edges as well (5 readings); the screen's top
 * could not be reached.
 *
 * Measured as well: "Please enter a positive integer." for a letter in
 * Skew is centred on the dialog by the same rule, with the halves rounded
 * up (2 of 2). Not measured: the message about too little memory, centred
 * on Paint's window.
 *
 * Paint's window has the same middle column as the application's box and
 * its middle row 9 rows higher: the window begins 22 rows above the box
 * and is 26 rows higher, half of which is 13.
 */
export function centreOnApp(
  dialog: HTMLElement,
  window: PlacedWindow | undefined,
  over?: Element,
): void {
  centreOn(dialog, window, over);
}

/**
 * Centres the window of a dialog as centreOnApp() does, but on the
 * thumbnail window in place of Paint's while the thumbnail is the active
 * window, see getActiveThumbnail(): for Image > Attributes and the message
 * boxes. A message box of a dialog that stays open is still centred on
 * that dialog.
 *
 * Measured in Windows 95 Paint: with the thumbnail active, the question
 * whether to save the changes (after File > New and File > Exit by keys)
 * and Image > Attributes (by Ctrl+E) are centred on the thumbnail's
 * frame, then kept on the screen: with the thumbnail at (75, 56), off
 * the screen's left, top, right and lower edge and at (-85, -6), the
 * question at column 0 and row 0 at the earliest and ending at the
 * screen's last column and at the row above the task bar; Attributes at
 * (0, 27) and (0, 0) with the thumbnail at (75, 56) and (-85, -6). After
 * the question is closed by Esc or by a click on Cancel, or Attributes by
 * Cancel, OK, Enter or Esc, also after it was dragged, the next question
 * and Attributes are still centred on the thumbnail, at the same place
 * again. Chosen by the mouse from Paint's menu bar, which makes Paint's
 * window active, they are centred on Paint's window.
 *
 * Help > About Paint is centred on Paint's window also while the
 * thumbnail is active, by keys and by the mouse, see centreOnApp().
 *
 * Measured as well (2 of 2 each): the question about black and white of
 * Attributes is centred on the thumbnail's frame too, also with Attributes
 * dragged elsewhere first, and with the thumbnail at (-97, -8), the
 * question to save and Attributes open at (0, 0). Not measured: the other
 * message boxes with the thumbnail active, which follow the same rule
 * here.
 */
export function centreOnActiveWindow(
  dialog: HTMLElement,
  window: PlacedWindow | undefined,
  over?: Element,
): void {
  centreOn(dialog, window, over ?? getActiveThumbnail(dialog));
}

function centreOn(
  dialog: HTMLElement,
  window: PlacedWindow | undefined,
  over: Element | undefined,
): void {
  const frame = getDialogFrame(dialog);
  const rect = window?.getBoundingClientRect?.();
  if (!window || !frame || !rect) {
    return;
  }
  const box = over
    ? frame.toOwnBox(toBox(over.getBoundingClientRect()))
    : getPaintWindowBox(frame.app);
  const width = rect.width / frame.scale;
  const height = rect.height / frame.scale;
  moveOnPage(window, frame, centreIn(box, { width, height }), 'centred');
}

/**
 * Moves the window of a dialog to a fixed place of the room its
 * application keeps its dialogs in, see getDialogRoom(), kept in it as the
 * centred dialogs are: for a window that Windows 95 shows at a place of
 * the screen, mapped to the application as the help's windows are.
 */
export function placeInRoom(
  dialog: HTMLElement,
  window: PlacedWindow | undefined,
  place: Point,
): void {
  const frame = getDialogFrame(dialog);
  if (!window || !frame) {
    return;
  }
  moveOnPage(
    window,
    frame,
    { x: frame.room.x + place.x, y: frame.room.y + place.y },
    'centred',
  );
}

/**
 * Places the window of a dialog once it has rendered itself, which gives
 * the window its size: before the dialog gives a part of it the focus, see
 * focusWhenShown(), so that the focus finds it on the page.
 */
export function placeWhenShown(
  dialog: { updateComplete: Promise<unknown>; shadowRoot: ShadowRoot | null },
  place: (window: PlacedWindow | undefined) => void,
): void {
  void dialog.updateComplete.then(() =>
    requestAnimationFrame(() =>
      place(
        (dialog.shadowRoot?.querySelector(
          'paint-window',
        ) as PlacedWindow | null) ?? undefined,
      ),
    ),
  );
}
