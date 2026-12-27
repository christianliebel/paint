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
import { isDialogOpen } from '../../helpers/dialog';
import {
  getWindowRoom,
  IDENTITY_FRAME,
  onAreaResize,
} from '../../helpers/app-room';
import { getScrollPosition } from '../../helpers/get-scroll-position';
import { inlineStyle } from '../../helpers/inline-style';
import { getOwnApp } from '../../helpers/own-app';
import {
  type FrameHandle,
  getHandleCursor,
} from '../../helpers/selection-frame';
import { setThumbnailShown } from '../../helpers/show-thumbnail';
import {
  fitThumbnailWindow,
  getOwnThumbnailPlace,
  getThumbnailPart,
  getThumbnailViewSize,
  getThumbnailWindow,
  hitThumbnailFrame,
  resizeThumbnailWindow,
  THUMBNAIL_FIRST_SIZE,
  type ThumbnailPlaces,
} from '../../helpers/thumbnail';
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
import type { Window, WindowSizer } from '../window/window';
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
 * Windows 95 Paint can also dock the window into the upper left corner of
 * the picture's area, without its title bar. What makes it dock is not
 * understood (title-bar drags docked it, others of the same kind did not),
 * so the window here always floats.
 */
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

  private resize?: { handle: FrameHandle; start: Point; box: Box };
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
   * The colour of the view where the picture does not reach: silver, the
   * colour of the window's face.
   */
  private face = '';
  private readonly colorScheme = globalThis.matchMedia?.(
    '(prefers-color-scheme: dark)',
  );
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
   * Not measured: a press on a message box over a dialog, and a press
   * outside of the application while its dialog is open, as on another
   * application on the same page, which leaves this thumbnail's title
   * active as well.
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
    document.addEventListener('pointerdown', this.pressElsewhere, {
      capture: true,
    });
    this.readFace();
    this.colorScheme?.addEventListener('change', this.readFace);
    globalThis.addEventListener('resize', this.fitToPage);
    this.stopHearingArea = onAreaResize(this, this.fitToPage);
    this.frame = requestAnimationFrame(() => this.draw());
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('pointerdown', this.pressElsewhere, {
      capture: true,
    });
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
   * Returns where the picture's first pixel lies in the window's frame when
   * the picture is not scrolled: after the strip at the start of its area.
   */
  private getPicturePlace(): Point {
    const area = this.drawingContext.element?.shadowRoot
      ?.querySelector('.scroll-container')
      ?.getBoundingClientRect();
    const corner = toWindowFrame(
      { x: area?.left ?? 0, y: area?.top ?? 0 },
      this.getFrame(),
    );
    return { x: corner.x + PICTURE_MARGIN, y: corner.y + PICTURE_MARGIN };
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
   * Remembers where the window was put and how large it is, for the next
   * time it shows, see getOwnThumbnailPlace(). Its title moves it by itself.
   */
  private keepPlace(): void {
    const position = this.window?.position;
    if (position && this.size.width > 0) {
      this.drawingContext.view.thumbnailWindow = {
        ...getOwnThumbnailPlace(position, this.places),
        ...this.size,
      };
    }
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
    context.fillStyle = this.face;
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
    this.active = true;
    if (event.button !== 0) {
      event.stopPropagation();
      return;
    }

    const handle = hitThumbnailFrame(this.getPointInWindow(event), this.size);
    if (!handle || !this.window) {
      return;
    }

    event.preventDefault();
    this.window.setPointerCapture?.(event.pointerId);
    this.resize = {
      handle,
      start: { x: event.clientX, y: event.clientY },
      box: { ...this.window.position, ...this.size },
    };
  }

  /**
   * Resizes the window while its frame is held, see resizeThumbnailWindow(),
   * and shows the sizing pointer over the frame. Measured in Windows 95
   * Paint: the double arrow in the direction the frame moves.
   */
  private onPointerMove(event: PointerEvent): void {
    const { resize } = this;
    if (resize) {
      this.place(
        resizeThumbnailWindow(resize.box, resize.handle, {
          x: event.clientX - resize.start.x,
          y: event.clientY - resize.start.y,
        }),
      );
      return;
    }

    const handle = hitThumbnailFrame(this.getPointInWindow(event), this.size);
    this.cursor = handle ? getHandleCursor(handle) : '';
  }

  private endResize(): void {
    if (this.resize) {
      this.resize = undefined;
      this.keepPlace();
    }
  }

  /**
   * Opens the menu of the view when the right button clicks into it.
   *
   * Measured in Windows 95 Paint: at the pointer, with its upper left corner
   * there. On the title the right button opens another menu (see
   * onPointerDown()), on the frame none. Not measured: the sunken
   * edge around the view, which counts as part of it here.
   */
  private onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    const { edge } = this;
    if (edge && event.composedPath().includes(edge)) {
      this.menuPosition = { x: event.clientX, y: event.clientY };
    }
  }

  render(): TemplateResult {
    const { width, height } = this.size;
    const view = getThumbnailViewSize(this.size);
    const position = this.window?.position;
    return html`
      <paint-window
        caption="Thumbnail"
        tool
        sizable
        close
        ?inactive="${!this.active}"
        .sizer="${this.sizer}"
        style="${inlineStyle({
          transform: position && `translate(${position.x}px, ${position.y}px)`,
          width: `${width}px`,
          height: `${height}px`,
          cursor: this.cursor,
        })}"
        @pointerdown="${{
          handleEvent: (event: PointerEvent) => this.onPointerDown(event),
          capture: true,
        }}"
        @pointermove="${this.onPointerMove}"
        @pointerup="${this.endResize}"
        @lostpointercapture="${this.endResize}"
        @contextmenu="${this.onContextMenu}"
        @close="${this.hide}"
      >
        <div
          class="content"
          style="${inlineStyle({
            width: `${view.width + 4}px`,
            height: `${view.height + 5}px`,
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
    `;
  }
}
