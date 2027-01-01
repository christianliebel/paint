import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../../data/drawing-context';
import { setToolWindowActive } from '../../helpers/active-window';
import { listenToPagePointer } from '../../helpers/app-presses';
import { isDialogOpen } from '../../helpers/dialog';
import {
  getAppRoom,
  getWindowRoom,
  IDENTITY_FRAME,
  onAreaResize,
} from '../../helpers/app-room';
import { swallowAftermath } from '../../helpers/bar-drag';
import { getBarDragStep } from '../../helpers/bar-drag-step';
import { getScrollPosition } from '../../helpers/get-scroll-position';
import { HeldPress } from '../../helpers/held-press';
import { inlineStyle } from '../../helpers/inline-style';
import { getOwnApp } from '../../helpers/own-app';
import { stopAtPageEdge } from '../../helpers/page-edge';
import {
  type FrameHandle,
  getHandleCursor,
} from '../../helpers/selection-frame';
import { setThumbnailShown } from '../../helpers/show-thumbnail';
import { storeThumbnail } from '../../helpers/stored-thumbnail';
import {
  fitThumbnailWindow,
  getOwnThumbnailPlace,
  getThumbnailPart,
  getThumbnailViewSize,
  getThumbnailWindow,
  hitThumbnailFrame,
  opensThumbnailMenu,
  resizeThumbnailWindow,
  THUMBNAIL_FIRST_SIZE,
  type ThumbnailPlaces,
} from '../../helpers/thumbnail';
import {
  getDockedThumbnailClip,
  getDockedThumbnailSize,
  getKeptDockedThumbnailSize,
  getThumbnailUndockOutline,
  hitDockedThumbnailFrame,
  isInThumbnailDockZone,
  NOT_SETTLED,
  settleView,
  type ViewSettling,
  resizeDockedThumbnail,
  type ThumbnailDock,
  type ThumbnailUndockOutline,
} from '../../helpers/thumbnail-dock';
import { showsPreviewInThumbnail } from '../../helpers/thumbnail-preview';
import { updateContext } from '../../helpers/update-context';
import { PICTURE_MARGIN } from '../../helpers/visible-picture';
import {
  getWindowFrame,
  toWindowFrame,
  type WindowFrame,
} from '../../helpers/window-frame';
import { THUMBNAIL_MENU_ENTRIES } from '../../menus/thumbnail';
import type { Point } from '../../models/point';
import type { Box } from '../../models/selection';
import type { Size } from '../../models/size';
import type { Window, WindowSizer } from '../window/window';
import '../bar-outline';
import '../context-menu';

/**
 * The thumbnail window: the picture in its own size while the main view
 * shows it enlarged, see getThumbnailPart().
 *
 * Measured in Windows 95 Paint: a tool window titled "Thumbnail" with a
 * sizing frame, a small title bar and a close button. It follows what the
 * main view shows at once: the scroll position, a stroke while the button is
 * still held, the outline of a shape being dragged, a selected box being
 * moved, Undo and Repeat. A click into it only makes it the active window;
 * the keys still act on the picture then. The right button opens its menu.
 *
 * A drag of its title docks it into the main view, see onTitleDragStart():
 * it then has no title bar and lies over the picture.
 */
/**
 * A drag that takes the docked window off, see pressDocked(): the pointer
 * that began it and where it pressed, in pixels of the browser's view, the
 * docked window and the main view at the press and the scale of the
 * window's frame, the outline, and whether the right button has ended it.
 */
interface UndockDrag {
  pointerId: number;
  press: Point;
  start: Box;
  view: Point;
  scale: number;
  outline: ThumbnailUndockOutline;
  moved: boolean;
  cancelled: boolean;
}

/**
 * The events of the pointer that a drag taking the docked window off hears
 * first, see onUndockEvent().
 */
const UNDOCK_EVENTS = [
  'pointermove',
  'pointerup',
  'pointercancel',
  'lostpointercapture',
];

/**
 * The colour of the docked view where the picture does not reach.
 *
 * Measured in Windows 95 Paint at True Color: the strip of 3 pixels before
 * the picture is teal 008080 in the docked view (silver while it floats).
 * Not built: in Windows 95 Paint the docked view does not paint a picture
 * smaller than it at all; shown again over a picture of 20 by 20 pixels at
 * 400 %, it showed the main view under it (the picture with its sizing
 * handles, the rest grey 808080, no teal), and a picture made small while
 * it showed was not drawn anew; here it draws the picture on teal. Not
 * built either: scrolled to the right and back, Windows 95 Paint left
 * the strip's columns white with the picture's old pixels in them, not
 * drawn anew (one reading); here the strip is teal again.
 */
const DOCKED_FACE = 'rgb(0 128 128)';

@customElement('paint-dialog-thumbnail')
export class ThumbnailDialog extends LitElement {
  @property({ type: Object }) drawingContext = DRAWING_CONTEXT;

  /**
   * Whether the window is the active one. Measured in Windows 95 Paint: it
   * is not when the menu shows it; a press of either button into it, a drag
   * of its title and a drag of its frame make it active.
   */
  @state() private active = false;
  @state() private size = { ...THUMBNAIL_FIRST_SIZE };
  @state() private cursor = '';
  /**
   * Where the menu of the window is open, in pixels of the page.
   */
  @state() private menuPosition?: Point;

  @query('paint-window') private readonly window?: Window;
  @query('canvas') private readonly view?: HTMLCanvasElement;
  @query('.edge') private readonly edge?: HTMLElement;

  /**
   * The frame being dragged: the handle, where the press was, the window's
   * box then, and the main view while the window is docked.
   */
  private resize?: {
    handle: FrameHandle;
    start: Point;
    box: Box;
    view?: Box;
  };
  /**
   * Whether the pointer passes through the docked window to the picture
   * below, see passThrough().
   */
  @state() private passing = false;
  /**
   * The drag that takes the docked window off, while it lasts, see
   * pressDocked().
   */
  @state() private undock?: UndockDrag;
  /**
   * Where the window was put and where it shows instead on a page that is
   * too small for that place, see fitThumbnailWindow().
   */
  private places?: ThumbnailPlaces;
  private stopHearingArea?: () => void;
  /**
   * Keeps the window where it can be reached when the page or the
   * application changes its size, see fitThumbnailWindow(): from the place
   * it was put at, so that it goes back there when the page grows again.
   */
  private readonly fitToPage = (): void => {
    const { window } = this;
    if (!window) {
      return;
    }
    if (this.placeDocked()) {
      return;
    }
    const own = getOwnThumbnailPlace(window.position, this.places);
    const { x, y } = fitThumbnailWindow(
      { ...own, ...this.size },
      getWindowRoom(this),
    );
    this.places = { own, shown: { x, y } };
    this.place({ x, y, ...this.size });
  };
  private frame = 0;
  /**
   * The main view's box in the browser's view when the window was last
   * placed, see followView().
   */
  private viewRect = '';
  /**
   * The view while a docked window is being made, see settleDocked().
   */
  private making: ViewSettling = NOT_SETTLED;
  /**
   * The colour of the view where the picture does not reach: silver, the
   * colour of the window's face.
   */
  private face = '';
  private readonly colorScheme = globalThis.matchMedia?.(
    '(prefers-color-scheme: dark)',
  );
  /**
   * Ends a stroke's pass through the docked window, see passThrough().
   */
  private readonly endPassing = (): void => {
    this.passing = false;
    this.pressedHere = false;
  };
  /**
   * Whether the buttons held were pressed on the window, not on the picture.
   */
  private pressedHere = false;
  /** Stops hearing the presses of the page, see pressElsewhere. */
  private stopHearingPresses?: () => void;
  /** The right button pressed on the row below the title, see onPointerUp(). */
  private readonly rowPress = new HeldPress();
  private readonly readFace = (): void => {
    this.face = getComputedStyle(this).getPropertyValue('--button-face');
  };

  /**
   * Makes the window inactive at a press outside of it, as a press on
   * Paint's window or its menu bar does. Every press anywhere on the page
   * while a dialog of the application is open leaves it as it is.
   *
   * Measured in Windows 95 Paint: a click on the menu bar or the title
   * makes Paint's window active. Image > Attributes opened by keys while
   * the thumbnail is active leaves the thumbnail as the window that the
   * next dialog and message box are placed from, see
   * centreOnActiveWindow(), whether it is closed by a click on Cancel or
   * OK, by Enter, or by Esc after a click into an edit control, on its
   * title, a drag of its title or a click on its "?" button; so does the
   * question to save closed by a click on Cancel. Presses on Paint's
   * title and picture while Attributes is open change nothing. Opened by
   * the mouse from Paint's window, it leaves Paint's window active.
   *
   * Not built: after such a dialog closes, neither title shows active in
   * Windows 95 Paint; here the thumbnail's does, and it does while the
   * dialog shows as well. In that state a click on the thumbnail's title
   * alone does not make it active there, only one after a click on
   * Paint's title.
   *
   * Measured as well: a press on the face of a message box over Attributes
   * opened while the thumbnail was active changes no title (2 of 2). Not
   * measured: a press outside of the application while its dialog is
   * open, as on another application on the same page, which leaves this
   * thumbnail's title active as well.
   *
   * Heard before the rest of the page, also where the application lies in
   * a closed shadow root, see listenToPagePointer(): a press beside the
   * application there is heard only once it has gone through the page.
   */
  private readonly pressElsewhere = (event: PointerEvent): void => {
    if (isDialogOpen(this)) {
      return;
    }
    const { window } = this;
    // The menu of the window's title bar keeps it active, see
    // isTitleMenuOpenFor().
    const path = event.composedPath();
    const onTitleMenu = path.some(
      (target) =>
        target instanceof Element &&
        target.localName === 'paint-window-title-menu',
    );
    if (window && !path.includes(window) && !onTitleMenu) {
      this.active = false;
    }
  };

  /**
   * Sizes the window from the menu of its title bar, as its frame does, see
   * getSizeStep(), and keeps its size once that has ended.
   */
  private readonly sizer: WindowSizer = {
    getBox: () => ({
      ...(this.window?.position ?? { x: 0, y: 0 }),
      ...this.size,
    }),
    setBox: (box, done) => {
      this.place(box);
      if (done) {
        this.keepPlace();
      }
    },
  };

  static get styles(): CSSResultGroup {
    return css`
      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        /* Below the menus, which open over it. */
        z-index: calc(var(--z-index-menu) - 1);
        /*
         * A finger moves the window by its title and sizes it by its frame
         * in every direction, see onPointerDown(): nothing in it scrolls.
         */
        touch-action: none;
      }

      /*
       * Measured in Windows 95 Paint: one silver row below the title bar,
       * then a sunken edge of 2 pixels around the view: grey and black at
       * the top and the left, white and the light edge colour (at True
       * Color) at the bottom and the right, which cover the corners they
       * share with the others.
       */
      .content {
        box-sizing: border-box;
        padding-top: 1px;
      }

      /* Docked, the window has neither the title bar nor the row below it. */
      .content.docked {
        padding-top: 0;
      }

      .edge {
        box-sizing: border-box;
        height: 100%;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
      }

      /* One pixel of the picture on whole pixels of the screen, never blurred. */
      canvas {
        display: block;
        image-rendering: pixelated;
      }
    `;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.stopHearingPresses = listenToPagePointer(
      this,
      'pointerdown',
      this.pressElsewhere,
      document,
    );
    document.addEventListener('pointerup', this.endPassing);
    document.addEventListener('pointercancel', this.endPassing);
    this.rowPress.connect(document, globalThis);
    this.readFace();
    this.colorScheme?.addEventListener('change', this.readFace);
    globalThis.addEventListener('resize', this.fitToPage);
    this.stopHearingArea = onAreaResize(this, this.fitToPage);
    this.frame = requestAnimationFrame(() => this.draw());
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.undock) {
      this.endUndock();
    }
    this.stopHearingPresses?.();
    this.stopHearingPresses = undefined;
    document.removeEventListener('pointerup', this.endPassing);
    document.removeEventListener('pointercancel', this.endPassing);
    this.rowPress.disconnect();
    this.colorScheme?.removeEventListener('change', this.readFace);
    globalThis.removeEventListener('resize', this.fitToPage);
    this.stopHearingArea?.();
    cancelAnimationFrame(this.frame);
    this.keepPlace();
    setToolWindowActive('thumbnail', false);
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (changedProperties.has('active')) {
      setToolWindowActive('thumbnail', this.active);
    }
  }

  protected firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    if (this.placeDocked()) {
      return;
    }
    const kept = this.drawingContext.view.thumbnailWindow;
    const box = getThumbnailWindow(
      kept,
      this.getPicturePlace(),
      getWindowRoom(this),
    );
    this.places = kept
      ? { own: { x: kept.x, y: kept.y }, shown: { x: box.x, y: box.y } }
      : undefined;
    this.place(box);
  }

  /**
   * Returns the frame that the window is placed in, see getWindowFrame():
   * the pixels of its place.
   */
  private getFrame(): WindowFrame {
    const app = getOwnApp(this);
    return (app && getWindowFrame(app)) ?? IDENTITY_FRAME;
  }

  /**
   * Returns the main view, which shows the picture, in the window's frame:
   * its first pixel, and its size without the scroll bars.
   */
  private getView(): Box {
    const area = this.getViewElement();
    const rect = area?.getBoundingClientRect();
    const corner = toWindowFrame(
      { x: rect?.left ?? 0, y: rect?.top ?? 0 },
      this.getFrame(),
    );
    return {
      ...corner,
      width: area?.clientWidth ?? 0,
      height: area?.clientHeight ?? 0,
    };
  }

  private getViewElement(): Element | null | undefined {
    return this.drawingContext.element?.shadowRoot?.querySelector(
      '.scroll-container',
    );
  }

  /**
   * Returns where the picture's first pixel lies in the window's frame when
   * the picture is not scrolled: after the strip at the start of its area.
   */
  private getPicturePlace(): Point {
    const { x, y } = this.getView();
    return { x: x + PICTURE_MARGIN, y: y + PICTURE_MARGIN };
  }

  private getDock(): ThumbnailDock | undefined {
    return this.drawingContext.view.thumbnailDock;
  }

  /**
   * Shows the docked window at its place in the main view, and returns
   * whether the window is docked.
   *
   * Measured in Windows 95 Paint: after a start the docked window is made
   * from the size kept for it, and it keeps its size when the view changes
   * its size afterwards and when it is hidden and shown again, see
   * getDockedThumbnailSize(). Not measured: whether
   * the docked window moves with the view when a bar is shown, hidden or
   * moved after it docked; here it keeps its place in the view, as it does
   * when the view scrolls.
   */
  private placeDocked(): boolean {
    const dock = this.getDock();
    if (dock) {
      const view = this.getView();
      this.makeDocked(dock, view);
      this.place({
        x: view.x + dock.offset.x,
        y: view.y + dock.offset.y,
        ...dock.size,
      });
    }
    return !!dock;
  }

  /**
   * Makes the docked window read from the storage in its size from the size
   * kept for it, see getDockedThumbnailSize(), while the view settles: the
   * view gets its scroll bars only after the picture shows in its new size,
   * so the window is made anew at every change of the view's size until
   * that has stayed for a few frames, see settleDocked(). It does not
   * change its size afterwards.
   *
   * Measured in Windows 95 Paint: kept as 600 by 400 pixels, after a start
   * and Ctrl+PgDn the window showed at the cap, as a docking there gives.
   */
  private makeDocked(dock: ThumbnailDock, view: Size): void {
    if (!dock.made && view.width > 0 && view.height > 0) {
      dock.size = getDockedThumbnailSize(dock.kept, view);
    }
  }

  /**
   * Ends the making of a docked window once its view has settled, see
   * makeDocked() and settleView().
   */
  private settleDocked(dock: ThumbnailDock): void {
    const { width, height } = this.getView();
    this.making = settleView(this.making, { width, height });
    dock.made = this.making.settled;
  }

  /**
   * Places the docked window anew when the main view has moved or changed
   * its size, which the bars do, without the picture's area telling.
   */
  private followView(): void {
    const area = this.getViewElement();
    const rect = area?.getBoundingClientRect();
    const key = rect
      ? `${rect.left} ${rect.top} ${area?.clientWidth} ${area?.clientHeight}`
      : '';
    if (key !== this.viewRect) {
      this.viewRect = key;
      this.placeDocked();
    }
  }

  /**
   * Docks the window when the first move of a drag of its title puts it in
   * the zone of the main view, see isInThumbnailDockZone(): at the place it
   * lay at the press, in its docked size, see getDockedThumbnailSize(),
   * while the button is still held. The drag ends with it, see
   * Window.startTitleMove().
   *
   * Measured in Windows 95 Paint: the docked window has no title bar, and
   * the keys stay with Paint after a click into it.
   *
   * The application's own rule, as for the bars, see pressDockedBar(): a
   * finger never docks the window, which its title moves as before; the
   * mouse and a pen do.
   */
  private onTitleDragStart(
    event: CustomEvent<{ place: Point; pointerType: string }>,
  ): void {
    const { window } = this;
    const view = this.getView();
    if (
      !window ||
      event.detail.pointerType === 'touch' ||
      !isInThumbnailDockZone(event.detail.place, view)
    ) {
      return;
    }
    event.preventDefault();
    this.keepPlace();
    const kept = getKeptDockedThumbnailSize(this.size);
    this.drawingContext.view.thumbnailDock = {
      offset: { x: window.position.x - view.x, y: window.position.y - view.y },
      size: getDockedThumbnailSize(kept, view),
      kept,
      made: true,
    };
    this.active = false;
    this.placeDocked();
    this.keepPlace();
  }

  /**
   * Shows the window at the given place in the given size. The window keeps
   * its place itself, also when its title moves it.
   */
  private place({ x, y, width, height }: Box): void {
    if (this.window) {
      this.window.position = { x, y };
    }
    this.size = { width, height };
    this.requestUpdate();
  }

  /**
   * Shows the window at the given place in the given size, as its frame
   * sizes it, and keeps that as its docked place while it is docked.
   */
  private setBox(box: Box, view: Point | undefined): void {
    this.place(box);
    const dock = this.getDock();
    if (dock && view) {
      dock.offset = { x: box.x - view.x, y: box.y - view.y };
      dock.size = { width: box.width, height: box.height };
    }
  }

  /**
   * Remembers where the window was put and how large it is, for the next
   * time it shows, see getOwnThumbnailPlace(), and for the next visit with
   * its docked place, see storeThumbnail(). Its title moves it by itself.
   * The docked window keeps its place in the view's state as it changes.
   */
  private keepPlace(): void {
    const position = this.window?.position;
    const { view } = this.drawingContext;
    if (position && this.size.width > 0 && !view.thumbnailDock) {
      view.thumbnailWindow = {
        ...getOwnThumbnailPlace(position, this.places),
        ...this.size,
      };
    }
    storeThumbnail(view);
  }

  /**
   * Draws what the view shows, once for every frame of the screen while the
   * window is open: the picture with what is drawn over it, see
   * showsPreviewInThumbnail(). A canvas gives no notice when something is
   * drawn into it, and tools draw into the picture and into the layer over
   * it while the button is held, so the view is drawn anew for every frame;
   * that copies no more than the view's own size.
   */
  private draw(): void {
    this.frame = requestAnimationFrame(() => this.draw());
    const dock = this.getDock();
    if (dock) {
      this.followView();
      if (!dock.made) {
        this.settleDocked(dock);
      }
    }
    const { view } = this;
    const context = view?.getContext('2d');
    const { canvas, previewCanvas } = this.drawingContext;
    if (!view || !context || !canvas) {
      return;
    }

    const { source, target } = getThumbnailPart(
      getScrollPosition(this.drawingContext),
      { width: canvas.width, height: canvas.height },
      { width: view.width, height: view.height },
    );
    context.fillStyle = this.getDock() ? DOCKED_FACE : this.face;
    context.fillRect(0, 0, view.width, view.height);
    const layers = showsPreviewInThumbnail(this.drawingContext)
      ? [canvas, previewCanvas]
      : [canvas];
    for (const layer of layers) {
      if (layer) {
        context.drawImage(
          layer,
          source.x,
          source.y,
          source.width,
          source.height,
          target.x,
          target.y,
          source.width,
          source.height,
        );
      }
    }
  }

  /**
   * Hides the window. Measured in Windows 95 Paint: its close button and the
   * entry of its menu hide it, and View > Zoom > Show Thumbnail is unchecked
   * afterwards.
   */
  private hide(): void {
    setThumbnailShown(this.drawingContext, false);
    updateContext(this);
  }

  /**
   * Returns where the pointer lies in the window, counted from its upper
   * left corner.
   */
  private getPointInWindow({ clientX, clientY }: PointerEvent): Point {
    const rect = this.window?.getBoundingClientRect();
    return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) };
  }

  /**
   * Makes the window active with a press of either button anywhere in it,
   * which neither draws nor scrolls, and takes hold of the frame where the
   * left button presses it. Only the left button moves the window by its
   * title. Heard before the title hears of the press.
   *
   * Measured in Windows 95 Paint: the right button pressed on the title
   * makes the window active, and a drag of it there does not move the
   * window. Released on the title, it opens the menu of the title bar
   * (Move, Size, Close), see Window.
   */
  private onPointerDown(event: PointerEvent): void {
    const docked = !!this.getDock();
    this.pressedHere = true;
    // Measured in Windows 95 Paint: the docked window does not take the
    // keys, see onTitleDragStart().
    this.active = !docked;
    this.rowPress.press(event.button === 2 && this.isOnRow(event));
    if (event.button !== 0) {
      event.stopPropagation();
      return;
    }

    const point = this.getPointInWindow(event);
    if (!docked) {
      const handle = hitThumbnailFrame(point, this.size);
      if (handle) {
        this.takeFrame(event, handle);
      }
      return;
    }
    const { does, handle } = hitDockedThumbnailFrame(point, this.size);
    if (does === 'undock') {
      this.pressDocked(event);
    } else if (handle) {
      this.takeFrame(event, handle);
    } else {
      event.preventDefault();
    }
  }

  /**
   * Takes hold of the frame at the given handle, see onPointerMove(): of
   * the floating window, or of the docked one, which stays docked and
   * whose frame sizes it as measured, see resizeDockedThumbnail().
   */
  private takeFrame(event: PointerEvent, handle: FrameHandle): void {
    if (!this.window) {
      return;
    }
    event.preventDefault();
    this.window.setPointerCapture?.(event.pointerId);
    this.resize = {
      handle,
      start: { x: event.clientX, y: event.clientY },
      box: { ...this.window.position, ...this.size },
      view: this.getDock() ? this.getView() : undefined,
    };
  }

  /**
   * Returns the handle of the frame at the given pixel of the window, where
   * the frame sizes it, see hitThumbnailFrame() and
   * hitDockedThumbnailFrame().
   */
  private getHandle(point: Point): FrameHandle | undefined {
    if (!this.getDock()) {
      return hitThumbnailFrame(point, this.size);
    }
    return hitDockedThumbnailFrame(point, this.size).handle;
  }

  /**
   * Starts a drag that takes the docked window off with a press of the left
   * button inside its view, whatever tool is chosen, see onUndockEvent().
   *
   * Measured in Windows 95 Paint: with the Pencil, Select, Brush, Fill,
   * Text, Airbrush, Pick Color or Magnifier tool chosen, a click and a
   * double click inside the docked window's view left it docked and did
   * nothing to the picture or the zoom, also on a window docked outside the
   * zone, see getThumbnailUndockOutline(); a press moved by 1 pixel showed
   * the outline at once. Not measured: the other tools, which do the same
   * here.
   *
   * The application's own rule, as for the bars, see pressDockedBar(): a
   * finger never takes the window off; the mouse and a pen do.
   */
  private pressDocked(event: PointerEvent): void {
    event.preventDefault();
    if (event.pointerType === 'touch' || !this.window || this.undock) {
      return;
    }
    const view = this.getView();
    const start = { ...this.window.position, ...this.size };
    this.undock = {
      pointerId: event.pointerId,
      press: { x: event.clientX, y: event.clientY },
      start,
      view,
      scale: this.getFrame().scale,
      outline: getThumbnailUndockOutline(start, { x: 0, y: 0 }, view),
      moved: false,
      cancelled: false,
    };
    try {
      this.window.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is no longer active cannot be captured.
    }
    for (const type of UNDOCK_EVENTS) {
      globalThis.addEventListener(type, this.onUndockEvent, true);
    }
  }

  /**
   * Follows the drag that takes the docked window off, see
   * getThumbnailUndockOutline() and getBarDragStep(): the outline follows
   * the pointer from its first pixel, and the release floats the window
   * where the outline is, or leaves it docked where it was.
   *
   * Measured in Windows 95 Paint: the right button pressed during the drag
   * takes the outline away at once, and the window stays docked; Esc does
   * not end the drag (the window floated at the release). Only the place
   * at the release counts: dragged out of the zone and back into it, the
   * outline took the docked size again and the window stayed docked.
   *
   * The application's own: the pointer is followed up to the page's edge,
   * see stopAtPageEdge(), so the outline may lie past the application's
   * box, where it inverts what the host page shows there, as the outlines
   * of the bars do.
   */
  private readonly onUndockEvent = (event: Event): void => {
    const drag = this.undock;
    const { pointerId, clientX, clientY, button, buttons } =
      event as PointerEvent;
    if (drag?.pointerId !== pointerId || !drag) {
      return;
    }
    const step = getBarDragStep({
      type: event.type,
      button,
      buttons,
      own: true,
      cancelled: drag.cancelled,
    });
    if (step === 'follow') {
      const pointer = stopAtPageEdge(
        { x: clientX, y: clientY },
        getAppRoom(this),
      );
      const moved = {
        x: (pointer.x - drag.press.x) / drag.scale,
        y: (pointer.y - drag.press.y) / drag.scale,
      };
      this.undock = {
        ...drag,
        outline: getThumbnailUndockOutline(drag.start, moved, drag.view),
        moved: drag.moved || moved.x !== 0 || moved.y !== 0,
      };
    } else if (step === 'place' || step === 'place-held') {
      this.releaseUndock(drag, step === 'place');
    } else if (step === 'cancel') {
      this.undock = { ...drag, cancelled: true };
    } else if (step === 'finish') {
      this.endUndock();
    }
  };

  /**
   * Floats the window where the outline of the drag that takes it off is,
   * if that lies outside the zone, and ends the drag, or lets it go on as
   * after the right button while other buttons are still held.
   */
  private releaseUndock(drag: UndockDrag, end: boolean): void {
    if (!drag.cancelled && drag.outline.floats) {
      this.float(drag.outline.box);
    }
    if (end) {
      this.endUndock();
    } else {
      this.undock = { ...drag, cancelled: true };
    }
  }

  private endUndock(): void {
    for (const type of UNDOCK_EVENTS) {
      globalThis.removeEventListener(type, this.onUndockEvent, true);
    }
    const pointerId = this.undock?.pointerId;
    this.undock = undefined;
    if (
      pointerId !== undefined &&
      this.window?.hasPointerCapture?.(pointerId)
    ) {
      this.window.releasePointerCapture(pointerId);
    }
    swallowAftermath();
  }

  /**
   * Floats the docked window at the given place in the given size, where it
   * can be reached, see fitThumbnailWindow(). It stays inactive, as it was
   * while docked, until a press on it makes it active, see onPointerDown().
   *
   * Measured in Windows 95 Paint: after the drag Paint's title is active
   * and the floating thumbnail's inactive; a title drag of the floating
   * window that does not dock makes it active, one that docks it leaves
   * Paint active, see onTitleDragStart(), and so does a click inside the
   * docked window: Image > Attributes is then centred on Paint's window.
   */
  private float(box: Box): void {
    this.drawingContext.view.thumbnailDock = undefined;
    const shown = fitThumbnailWindow(box, getWindowRoom(this));
    this.places = { own: { x: box.x, y: box.y }, shown };
    this.place(shown);
    this.keepPlace();
  }

  /**
   * Lets a stroke that began on the picture go on under the docked window:
   * the window lets the pointer through while a button is held, so that the
   * pointer keeps the tool's shape, until the button is released.
   *
   * Measured in Windows 95 Paint: a Pencil stroke dragged across the docked
   * window went on under it (the docked view showed it), and the pointer
   * stayed the Pencil over it.
   */
  private passThrough(event: PointerEvent): void {
    if (event.buttons !== 0 && this.getDock() && !this.pressedHere) {
      this.passing = true;
    }
  }

  /**
   * Resizes the window while its frame is held, see resizeThumbnailWindow(),
   * and shows the sizing pointer over the frame. Measured in Windows 95
   * Paint: the double arrow in the direction the frame moves.
   */
  private onPointerMove(event: PointerEvent): void {
    const { resize } = this;
    if (resize) {
      const by = {
        x: event.clientX - resize.start.x,
        y: event.clientY - resize.start.y,
      };
      this.setBox(
        resize.view
          ? resizeDockedThumbnail(resize.box, resize.handle, by, resize.view)
          : resizeThumbnailWindow(resize.box, resize.handle, by),
        resize.view,
      );
      return;
    }

    this.passThrough(event);
    const handle = this.getHandle(this.getPointInWindow(event));
    this.cursor = handle ? getHandleCursor(handle) : '';
  }

  private endResize(): void {
    if (this.resize) {
      this.resize = undefined;
      this.keepPlace();
    }
  }

  /**
   * Ends a drag of the frame, and opens the menu of the title bar when the
   * right button was pressed and is released on the row below the title.
   *
   * Measured in Windows 95 Paint (3 of 3): a right click on the silver row
   * between the floating window's title bar and the sunken edge opened the
   * menu of the title bar (Move, Size, Close) at the pointer, as on the
   * title. Docked, the window has no such row. Not measured: a right press
   * and its release of which only one lies on the row, which open nothing
   * here, see HeldPress; the right button pressed or released there while
   * another button is held, which opens nothing here either.
   */
  private onPointerUp(event: PointerEvent): void {
    this.endResize();
    const onRow = event.button === 2 && this.isOnRow(event);
    if (this.rowPress.release(onRow)) {
      this.window?.openTitleMenuAt({ x: event.clientX, y: event.clientY });
    }
  }

  /**
   * Returns whether the event lies on the row below the title of the
   * floating window, outside the sunken edge.
   */
  private isOnRow(event: PointerEvent): boolean {
    const path = event.composedPath();
    const content = this.renderRoot.querySelector('.content');
    const { edge } = this;
    return (
      !this.getDock() &&
      !!content &&
      !!edge &&
      path.includes(content) &&
      !path.includes(edge)
    );
  }

  /**
   * Opens the menu of the view when the right button clicks into it.
   *
   * Measured in Windows 95 Paint: at the pointer, with its upper left corner
   * there. On the title the right button opens another menu (see
   * onPointerDown()), on the frame none, and on the sunken edge around the
   * view of the floating window none either, see opensThumbnailMenu(). Not
   * measured: the sunken edge of the docked window, which counts as part of
   * the view here.
   */
  private onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    const { edge } = this;
    if (this.undock || !edge || !event.composedPath().includes(edge)) {
      return;
    }
    const point = { x: event.clientX, y: event.clientY };
    const { x, y, width, height } = edge.getBoundingClientRect();
    if (this.getDock() || opensThumbnailMenu(point, { x, y, width, height })) {
      this.menuPosition = point;
    }
  }

  /**
   * Returns how the docked window is cut off by the main view, as a value
   * of "clip-path", see getDockedThumbnailClip(); nothing while it floats.
   */
  private getClip(): string | undefined {
    const position = this.window?.position;
    if (!position || !this.getDock()) {
      return undefined;
    }
    const { top, right, bottom, left } = getDockedThumbnailClip(
      { ...position, ...this.size },
      this.getView(),
    );
    return `inset(${top}px ${right}px ${bottom}px ${left}px)`;
  }

  render(): TemplateResult {
    const { width, height } = this.size;
    const docked = !!this.getDock();
    const view = getThumbnailViewSize(this.size, docked);
    const position = this.window?.position;
    return html`
      <paint-window
        caption="Thumbnail"
        tool
        sizable
        close
        ?untitled="${docked}"
        ?inactive="${!this.active}"
        .sizer="${this.sizer}"
        style="${inlineStyle({
          transform: position && `translate(${position.x}px, ${position.y}px)`,
          width: `${width}px`,
          height: `${height}px`,
          cursor: this.cursor,
          'clip-path': this.getClip(),
          'pointer-events': this.passing ? 'none' : undefined,
        })}"
        @title-drag-start="${this.onTitleDragStart}"
        @title-drag-end="${this.keepPlace}"
        @pointerdown="${{
          handleEvent: (event: PointerEvent) => this.onPointerDown(event),
          capture: true,
        }}"
        @pointermove="${this.onPointerMove}"
        @pointerup="${this.onPointerUp}"
        @lostpointercapture="${this.endResize}"
        @contextmenu="${this.onContextMenu}"
        @close="${this.hide}"
      >
        <div
          class="content ${docked ? 'docked' : ''}"
          style="${inlineStyle({
            width: `${view.width + 4}px`,
            height: `${view.height + (docked ? 4 : 5)}px`,
          })}"
        >
          <div class="edge">
            <canvas width="${view.width}" height="${view.height}"></canvas>
          </div>
        </div>
      </paint-window>
      <paint-context-menu
        label="Thumbnail"
        .entries="${THUMBNAIL_MENU_ENTRIES}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${() => (this.menuPosition = undefined)}"
      ></paint-context-menu>
      ${
        this.undock?.moved && !this.undock.cancelled
          ? html`<paint-bar-outline
              dotted
              .box="${this.undock.outline.box}"
            ></paint-bar-outline>`
          : ''
      }
    `;
  }
}
