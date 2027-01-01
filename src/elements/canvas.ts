import hotkeys from 'hotkeys-js';
import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { AREA_RESIZE_EVENT } from '../helpers/app-room';
import { blockNextContextMenu } from '../helpers/block-context-menu';
import { cancelDrag } from '../helpers/cancel-drag';
import { getToolSize } from '../helpers/change-tool-size';
import { clearCanvas } from '../helpers/clear-canvas';
import { commitText } from '../helpers/commit-text';
import { clearContext } from '../helpers/clear-context';
import { getDragOutline } from '../helpers/drag-outline';
import { isActiveApp } from '../helpers/active-app';
import { isDialogOpen } from '../helpers/dialog';
import {
  dispatchAreaEndEvent,
  dispatchAreaSizeEvent,
} from '../helpers/dispatch-area-event';
import { evaluateTextToolbarVisibility } from '../helpers/evaluate-text-toolbar-visibility';
import { finishDrawing } from '../helpers/finish-drawing';
import { hasFontsWindowFocus } from '../helpers/fonts-window-focus';
import { getFocusRoot } from '../helpers/own-app';
import { inlineStyle } from '../helpers/inline-style';
import { scrollPictureTo, setMagnifierSize } from '../helpers/magnifier';
import {
  hasHeldButtons,
  getPressDuringIgnoredButtonTarget,
  hasReleasedDragButton,
  isIgnoredButtonChange,
  isIgnoredPress,
} from '../helpers/mouse-buttons';
import { PointerPlace } from '../helpers/open-polygon-command';
import { fillWithPatterns } from '../helpers/pattern-fill';
import {
  getHeldHandlePosition,
  getMiddleHandleOffset,
  getResizedPictureSize,
  hasLeftPressedPixel,
  PICTURE_HANDLE_CURSORS,
  PictureHandle,
  toPictureHandle,
} from '../helpers/picture-handle';
import {
  getPictureMarginPointer,
  getPicturePointer,
  showsHandlePointers,
} from '../helpers/picture-pointer';
import { resizeWithShape } from '../helpers/resize-with-shape';
import {
  getScrollMetrics,
  getVisibleBars,
  getWheelDistance,
  ScrollMetrics,
  settleWheel,
  VisibleBars,
} from '../helpers/scroll-bar';
import { showSelection } from '../helpers/selection';
import {
  forgetLeftOutline,
  getOutlineStrokes,
  getShownOutlines,
} from '../helpers/selection-outline';
import {
  getPatternPhase,
  getPictureOutlinePhase,
  getPictureOutlineStrokes,
} from '../helpers/picture-outline';
import type { SelectionMenuRequest } from '../helpers/selection-menu';
import {
  getSelectionFrame,
  hitSelectionFrame,
} from '../helpers/selection-frame';
import {
  getNewPictureSize,
  storeCanvasSize,
} from '../helpers/stored-canvas-size';
import { getOpenTextBox, holdPointer } from '../helpers/text-box';
import { hitTextBoxFrame } from '../helpers/text-box-frame';
import {
  getAnchoredScroll,
  getLastTouchFrame,
  getTouchFrame,
  moveTouch,
  NO_TOUCHES,
  pressTouch,
  releaseTouch,
  type TouchFrame,
  type TouchPan,
} from '../helpers/touch-pan';
import { updateContext } from '../helpers/update-context';
import { PICTURE_MARGIN, getVisiblePicture } from '../helpers/visible-picture';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import { CURVE, POLYGON } from '../tools/all';
import type { PointerPosition } from '../models/pointer-position';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { DragCancelCause, Tool, ToolColor } from '../models/tool';
import type { ToolCursor } from '../models/tool-cursor';
import { getToolCursorFill } from '../helpers/tool-cursor-fill';
import type { ScrollBar } from './scroll-bar';
import type { TextArea } from './text-area';
import { MIN_GRID_MAGNIFICATION } from '../data/magnifier-sizes';
import { userTextStyles } from './user-text-styles';
import { getTextEndRelease, type TextEnd } from '../helpers/text-end';

/**
 * The tools whose unfinished shape stays through a drag of a handle of the
 * picture, see Canvas.showPictureSize().
 */
const KEPT_SHAPE_TOOLS = new Set([POLYGON, CURVE]);

@customElement('paint-canvas')
export class Canvas extends LitElement {
  @property() drawingContext = DRAWING_CONTEXT;
  @property({ attribute: false }) inCanvas = false;
  private readonly pointerPlace = new PointerPlace();
  /**
   * Whether the menu bar of the same app is active: an item marked or a menu
   * open.
   */
  @property({ attribute: false }) menuBarActive = false;
  @property({ attribute: false }) tool?: Tool;

  // The picture starts with the size the user gave the last one, or as
  // large as the screen. That is its size before the first step.
  private readonly startSize = getNewPictureSize();
  @property({ attribute: false }) canvasWidth = this.startSize.width;
  @property({ attribute: false }) canvasHeight = this.startSize.height;

  /**
   * Whether a mouse button is held in the picture: a tool or a handle of the
   * picture is being dragged, a drag was cancelled and the button has not
   * been released yet. A press next to an open box for a text is such a
   * drag, see textEnd.
   */
  get isPointerHeld(): boolean {
    return this.pointerDown || this.cancelled || !!this.pictureDrag;
  }

  /**
   * Whether the frame of an open box for a text is being dragged.
   */
  get holdsTextBox(): boolean {
    return this.textBoxHeld;
  }

  /**
   * Whether a button is held next to an open box for a text, see textEnd.
   */
  get endsTextBox(): boolean {
    return !!this.textEnd;
  }

  /**
   * Whether an open box for a text holds typed text, which is not part of
   * the picture yet.
   */
  get holdsTypedText(): boolean {
    return this.drawingContext.text.active && !!this.textArea?.textarea?.value;
  }

  /**
   * Whether an open box for a text holds no text, but has held one since it
   * was made: a text that was typed and deleted again.
   */
  get holdsDeletedText(): boolean {
    return (
      this.drawingContext.text.active &&
      !!this.textArea?.heldText &&
      !this.textArea.textarea?.value
    );
  }

  /**
   * Whether Enter has ended the drag of the frame of an open box for a text
   * while the button is still held, see releaseTextBox(), or the Esc key
   * has taken the drag back, see onEscape(): until every button is
   * released.
   */
  get endedTextBoxDrag(): boolean {
    return this.textBoxEnded;
  }

  /**
   * How far the picture is scrolled, in whole pixels of the picture.
   */
  get scrollPosition(): Point {
    const { magnifierSize } = this.drawingContext;
    const view = this.shadowRoot?.querySelector('.scroll-container');
    return {
      x: Math.floor((view?.scrollLeft ?? 0) / magnifierSize),
      y: Math.floor((view?.scrollTop ?? 0) / magnifierSize),
    };
  }

  /**
   * How far the picture is scrolled, in pixels of the screen.
   */
  get scrollOffset(): Point {
    const view = this.shadowRoot?.querySelector('.scroll-container');
    return { x: view?.scrollLeft ?? 0, y: view?.scrollTop ?? 0 };
  }

  /**
   * The size of the area that shows the picture, in pixels of the screen:
   * without the scroll bars, with the strip around the picture.
   */
  get viewSize(): Size {
    const view = this.scrollContainer;
    return { width: view?.clientWidth ?? 0, height: view?.clientHeight ?? 0 };
  }

  private pointerDown = false;
  /**
   * The pointer of the last press that the tool has taken.
   */
  private pressPointer?: number;

  /**
   * Whether the frame of an open box for a text is being dragged: from the
   * press on it until the release, Enter, Esc, the release of the left
   * button while the right one is held, the cancel of its pointer, or the
   * choice of another tool.
   */
  private textBoxHeld = false;

  /**
   * The pointer that pressed the frame of an open box for a text, until it
   * is released or cancelled or the next press takes its place, also after
   * the drag itself has ended.
   */
  private textBoxPointer?: number;

  /**
   * Whether Enter has ended the drag of the frame of an open box for a text
   * while the button is still held, or the Esc key has taken it back.
   */
  private textBoxEnded = false;
  /**
   * The press next to an open box for a text, until it is released or
   * cancelled. It is a press of the Text tool, which begins the next box,
   * see releaseTextEnd(); the open box ends only with its release, when its
   * text is drawn and the release records a step or marks the picture as
   * changed, as TextArea.commitTextBox() and getTextEndRelease() say.
   *
   * Measured in Windows 95 Paint: until the release, the frame of the open
   * box and its text show, and the caret does not, see
   * TextArea.updateCaret(); the keys do not reach the text, see
   * TextArea.isPressHeld(). The outline of a drag inverts what lies under
   * it, see showTextEndBand(). The shortcuts of the menus do nothing, then
   * or later: read with the left button for Ctrl+N, Ctrl+Z, F4, Ctrl+I and
   * Del, also Ctrl+A with a text in the box, and with the right button for
   * Ctrl+N, also Ctrl+Z without a text in the box. The middle button
   * pressed meanwhile changes nothing to see. The other button or Esc
   * before the release throws the text away, see cancel(): nothing is
   * drawn, no step, the picture does not count as changed, and the release
   * makes no new box.
   *
   * The application's own rules: a press or a release of another pointer
   * does nothing meanwhile, and a second finger that turns the press into a
   * pan ends the box with its text drawn, see endText(). Not
   * measured: Ctrl+A with a box without a text, Ctrl+Z with a text and the
   * right button held, and F4, Ctrl+I and Del with the right button held,
   * which do nothing here as well; the caret of a box whose text was typed
   * and deleted again.
   */
  @state() private textEnd?: TextEnd;
  /**
   * Whether what the tool was doing has been cancelled and a button is still
   * held since then.
   */
  private cancelled = false;
  /**
   * Whether the cancelled press kept the position of the press in the
   * status bar, see cancel(); it keeps it while the button is held.
   */
  private keptPressPosition = false;
  private previewColor: 'primary' | 'secondary' = 'primary';
  private lastPointerEventTime = 0;
  private lastPointerPosition?: PointerPosition;
  private toolSize = '';
  /**
   * Which bars showed at the last update, see noteShownBars().
   */
  private shownBars?: string;
  /**
   * While a handle of the picture is held: the handle, the pointer that
   * holds it, where it was pressed in the window and from the corner of the
   * picture, and, once the drag has begun, the size the picture gets when
   * the handle is released. The picture may be scrolled while the handle is
   * held, and that is no move of the pointer, see getHeldHandlePosition().
   */
  private pictureDrag?: {
    handle: PictureHandle;
    pointerId: number;
    press: Point;
    pressedInPicture: Point;
    size?: Size;
  };
  private magnifierSize?: number;
  /**
   * What the wheel over a scroll bar has not scrolled yet: parts of a pixel
   * of the screen, see onScrollBarWheel().
   */
  private wheelRemainder: Point = { x: 0, y: 0 };
  /**
   * The fingers on the picture's area, which pan the view when there are
   * two of them, see pressTouch().
   */
  private touches: TouchPan = NO_TOUCHES;
  /**
   * The frame in which the fingers that pan move the view, once one of
   * them has moved, see followTouchPan().
   */
  private touchFrame?: number;
  /**
   * Where the picture is to be scrolled once it shows in its new size, in
   * pixels of the picture.
   */
  private pendingScroll?: Point;
  /**
   * Whether the picture is about to show in another size: how far it can
   * be scrolled is only known once that size is laid out.
   */
  private awaitsLayout = false;
  @query('paint-text-area') private readonly textArea?: TextArea;
  @query('canvas.band') private readonly band?: HTMLCanvasElement;
  /**
   * The box that the tool shows under the pointer, if it shows one.
   */
  @state() private toolCursor?: ToolCursor;
  /**
   * The frame of the Magnifier, if it shows one: the part of the picture
   * that a press enlarges.
   */
  @state() private magnifierFrame?: Box;
  /**
   * Which scroll bars show: those that are needed to reach every part of
   * the picture and its margin.
   */
  @state() private scrollBars: VisibleBars = {
    horizontal: false,
    vertical: false,
  };
  @query('div.frame') private readonly frame?: HTMLDivElement;
  @query('div.scroll-container')
  private readonly scrollContainer?: HTMLDivElement;
  @query('div.document') private readonly documentArea?: HTMLDivElement;
  @query('paint-scroll-bar[orientation="horizontal"]')
  private readonly horizontalScrollBar?: ScrollBar;
  @query('paint-scroll-bar[orientation="vertical"]')
  private readonly verticalScrollBar?: ScrollBar;

  static get styles(): CSSResultGroup {
    return css`
      :host {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        overflow: hidden;
      }

      /* The canvases draw the user's text, see userTextStyles. */
      canvas {
        ${userTextStyles}
      }

      /*
       * The scroll bars lie inside the inner edge of the frame, the vertical
       * one to the right of the picture and the horizontal one below it. A
       * bar that is not needed takes no room. Measured in Windows 95 Paint:
       * where both bars meet, a square of the button face fills the corner;
       * at True Color the frame's inner edge is black above and left and the
       * light edge colour below and right.
       */
      div.frame {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-bottom-color: var(--button-face-light);
        border-right-color: var(--button-face-light);

        overflow: hidden;

        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-rows: minmax(0, 1fr) auto;
      }

      /*
       * The area still scrolls by itself, with the wheel, the keyboard or
       * when an element is scrolled into view, but it shows the scroll bars
       * of the application instead of those of the browser.
       */
      div.scroll-container {
        overflow: auto;
        touch-action: none;
        scrollbar-width: none;
        /* What lies in the area can be as large as the area shows. */
        container-type: size;
      }

      div.scroll-container::-webkit-scrollbar {
        display: none;
      }

      paint-scroll-bar[orientation='horizontal'] {
        grid-row: 2;
        grid-column: 1;
      }

      paint-scroll-bar[orientation='vertical'] {
        grid-row: 1;
        grid-column: 2;
      }

      div.scroll-bar-corner {
        grid-row: 2;
        grid-column: 2;
        background-color: var(--button-face);
      }

      div.document {
        vertical-align: top;
        display: inline-grid;
        grid-template-columns: 3px auto 3px;
        grid-template-rows: 3px auto 3px;
      }

      /*
       * Measured in Windows 95 Paint: while a box is selected, by the Select
       * or the Free-Form Select tool, pasted or moved, the eight handles of
       * the picture are not drawn, and a press where they would be takes no
       * handle: the status bar shows no size, the picture keeps its size and
       * the box stays selected as it was. An open box for a text leaves
       * them as they are. They keep their place here, so that the picture
       * does not move.
       */
      paint-handle {
        place-self: center;
        visibility: var(--picture-handles);
      }

      /* The handles in the middle of a side are given their place. */
      paint-handle.row-middle {
        align-self: start;
      }

      paint-handle.column-middle {
        justify-self: start;
      }

      /*
       * The handles that give the picture another size show what they do,
       * unless the pointer is the one of the frame of a selected box that
       * lies above them, or the one of a drag.
       */
      div.document:not(.fixed-cursor) paint-handle[data-handle] {
        cursor: var(--handle-cursor);
      }

      canvas,
      paint-text-area,
      paint-grid {
        grid-row: 2;
        grid-column: 2;
      }

      canvas {
        image-rendering: pixelated;
        transform-origin: top left;
      }

      canvas.preview,
      canvas.band {
        pointer-events: none;
      }

      /*
       * The outline of the next box while a button is held next to an open
       * box for a text, see textEnd: its dots invert whatever shows under
       * them, also the text and the frame of the open box. The layer is
       * only there while that button is held.
       */
      canvas.band {
        mix-blend-mode: difference;
      }

      /*
       * The box under the pointer must not take part in the layout: a box
       * that is larger than the picture would make the picture's cell of the
       * grid larger. So an element without a size marks the upper left corner
       * of the picture, and the box lies in an area of the picture's size
       * that is positioned from there and cuts off what is outside of it.
       * The frame of a selected box is positioned the same way. It reaches
       * beyond the picture if the box lies at its edge.
       */
      div.tool-cursor-anchor,
      div.selection-frame,
      div.picture-outline {
        grid-row: 2;
        grid-column: 2;
        place-self: start;
        position: relative;
        width: 0;
        height: 0;
        pointer-events: none;
      }

      div.selection-frame div {
        position: absolute;
      }

      /*
       * A box that is dragged out of the picture takes its frame along.
       * Measured in Windows 95 Paint: the frame shows wherever the box lies,
       * also next to the picture and for a box that has left the picture
       * altogether. The pixels of the box only show in the picture.
       *
       * The frame is cut off where the area ends that can be scrolled to:
       * the strip around the picture, or what the window shows if that is
       * more. So the frame never makes that area larger. The outline of the
       * picture as it will be, which shows while a handle of the picture is
       * dragged, lies in such an area as well.
       */
      div.selection-frame div.area,
      div.picture-outline div.area {
        position: absolute;
        top: -3px;
        left: -3px;
        overflow: hidden;
      }

      /*
       * The line of the frame: of a box filled with squares of four by four
       * pixels, dark and light in turns, only the outermost pixels show.
       */
      div.selection-frame div.line {
        background-image: conic-gradient(
          rgb(0 0 128) 25%,
          white 0 50%,
          rgb(0 0 128) 0 75%,
          white 0
        );
        background-size: 8px 8px;
      }

      /*
       * The outline of a box that is being stretched, and that of the
       * picture while one of its handles is dragged, inverts every second
       * pixel of what lies under it: white takes a color away from white,
       * and nothing is painted in between.
       */
      div.outline-stroke {
        position: absolute;
        background-image: conic-gradient(
          white 25%,
          transparent 0 50%,
          white 0 75%,
          transparent 0
        );
        background-size: 2px 2px;
        mix-blend-mode: difference;
      }

      div.selection-frame div.line {
        clip-path: polygon(
          evenodd,
          0 0,
          100% 0,
          100% 100%,
          0 100%,
          0 0,
          1px 1px,
          1px calc(100% - 1px),
          calc(100% - 1px) calc(100% - 1px),
          calc(100% - 1px) 1px,
          1px 1px
        );
      }

      div.selection-frame div.handle {
        width: 3px;
        height: 3px;
        background-color: rgb(0 0 128);
      }

      div.tool-cursor-area {
        position: absolute;
        top: 0;
        left: 0;
        overflow: hidden;
      }

      div.tool-cursor {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 1px solid black;
      }

      /*
       * Measured in Windows 95 Paint: the frame of the Magnifier is a line
       * of one pixel that inverts what lies under it.
       */
      div.magnifier-frame {
        position: absolute;
        box-sizing: border-box;
        border: 1px solid white;
        mix-blend-mode: difference;
      }

      /*
       * Printed, the picture lies at the upper left of the area, in its own
       * size and never larger than the area, whatever the zoom and wherever
       * the area is scrolled to. A box that is still selected or a text that
       * is still open, which lie on the second canvas, print with it at
       * their places. Nothing else of the area prints.
       */
      @media print {
        :host,
        * {
          border: 0 !important;
        }

        :host {
          position: relative;
        }

        :not(div.frame, div.scroll-container, div.document, canvas),
        canvas.band {
          display: none !important;
        }

        /* The canvases are placed on the area, not on its scrolled part. */
        div.scroll-container {
          container-type: normal;
        }

        canvas.main,
        canvas.preview {
          position: absolute;
          top: 0;
          left: 0;
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 100%;
          transform: none !important;
        }
      }
    `;
  }

  /**
   * Whether the pointer counts as over the picture for Undo and Repeat, see
   * PointerPlace.
   */
  get isPointerOverPicture(): boolean {
    return this.pointerPlace.isOverPicture;
  }

  willUpdate(changedProperties: PropertyValues): void {
    if (changedProperties.has('menuBarActive')) {
      this.pointerPlace.setMenuBarActive(this.menuBarActive);
      if (!this.menuBarActive && changedProperties.get('menuBarActive')) {
        this.tool?.onWindowChange?.(this.drawingContext);
        this.showKeptMark();
      }
    }
    const tool = this.drawingContext.tool.instance;
    const toolSize = getToolSize(this.drawingContext);
    const hasNewSize = tool === this.tool && toolSize !== this.toolSize;
    this.toolSize = toolSize;
    if (
      hasNewSize &&
      this.lastPointerPosition &&
      !this.cancelled &&
      !this.pictureDrag
    ) {
      // Measured in Windows 95 Paint: a size that is changed with the plus
      // or the minus key shows at once, where the pointer rests and in a
      // shape that is being dragged, not only when the pointer moves again.
      // An open polygon or an unfinished curve stays as it is between two
      // presses, also in Windows 95, and gets the new width at the next one.
      // The tools look at the Shift key as it was when the size changed.
      // While a handle of the picture is held, the pointer is not the
      // tool's, and nothing of the tool shows under it.
      this.onPointerMove({
        ...this.lastPointerPosition,
        shiftKey: this.drawingContext.shiftKey,
      });
    }

    this.noteShownBars();
    const { magnifierSize, selection } = this.drawingContext;
    const hasNewMagnifierSize =
      this.magnifierSize !== undefined && magnifierSize !== this.magnifierSize;
    if (hasNewMagnifierSize) {
      this.keepScrollPosition(this.magnifierSize ?? 1);
      this.awaitsLayout = true;
      this.magnifierFrame = undefined;
    }
    this.magnifierSize = magnifierSize;
    if (hasNewMagnifierSize && selection) {
      // Measured in Windows 95 Paint: a selected box is let go when the
      // picture is shown in another size, by the View menu, Custom Zoom or
      // the Magnifier, as by a press outside of it: the box that the other
      // button has left hidden is put down, as its second step. An area of
      // the Free-Form Select tool scaled by the plus key is put down as one
      // step, see scaleSelection(). Choosing the Magnifier lets go of the
      // box already, as another tool does.
      this.finishTool();
    }

    if (tool === this.tool) {
      return;
    }

    if (this.textEnd) {
      // The press next to an open box for a text keeps the text, see
      // endText().
      this.endText();
    } else if (this.pointerDown) {
      // Another tool was chosen while a button is held. What the tool was
      // doing is cancelled as Esc cancels it. Measured in Windows 95 Paint:
      // no way to choose a tool with a button held was found, a middle
      // click on a tool button with the left held chose nothing (2 of 2),
      // so whether it would take the drag back as for Esc or as for the
      // other mouse button cannot be read. Without the cancel the Airbrush
      // would go on spraying, and the next tool would get the release of a
      // drag it has never seen begin. A release is not made up for the
      // tool: Pick Color and the Magnifier choose a tool with it, and that
      // would replace the one that was just chosen.
      this.cancel();
    }

    this.toolCursor = undefined;
    this.magnifierFrame = undefined;

    // A tool that is still drawing, like the Polygon tool, finishes its work
    // when another tool is chosen.
    this.finishTool();
    // What the tool showed under the pointer, like the Brush, goes with it:
    // the next tool may never draw a preview that would replace it.
    clearContext(this.drawingContext.previewContext);
    this.tool = tool;
  }

  /**
   * Tells the tool when the tool box or the colour box has been shown or
   * hidden, docked or floating, see Tool.onWindowChange(). The status bar
   * is shown or hidden only through the menus, which tell it anyway.
   */
  private noteShownBars(): void {
    const { toolBox, colorBox } = this.drawingContext.view;
    const shownBars = `${toolBox} ${colorBox}`;
    if (this.shownBars !== undefined && shownBars !== this.shownBars) {
      this.tool?.onWindowChange?.(this.drawingContext);
    }
    this.shownBars = shownBars;
  }

  /**
   * Keeps the pixel of the picture in the upper left corner of the window
   * when the picture shows in another size, unless another one was asked
   * for, see scrollPictureTo(). Measured in Windows 95 Paint: Normal Size, Large Size,
   * Custom Zoom, the entries of the options box of the Magnifier and a press
   * of the Magnifier on the enlarged picture leave the picture scrolled to
   * the same pixel (178, 108 at 100 %, 200 %, 400 %, 600 % and 800 %), or as
   * far as it can be scrolled in the new size.
   */
  private keepScrollPosition(previousMagnifierSize: number): void {
    const container = this.scrollContainer;
    if (!this.pendingScroll && container) {
      this.pendingScroll = {
        x: Math.floor(container.scrollLeft / previousMagnifierSize),
        y: Math.floor(container.scrollTop / previousMagnifierSize),
      };
    }
  }

  /**
   * Scrolls the picture where it is to be once it shows in its new size,
   * see keepScrollPosition(). The browser keeps the position within the
   * picture. Which scroll bars the new size needs, and so how far the
   * picture can be scrolled, is only known once the picture is laid out: the
   * position is set again when they change.
   */
  private scrollToPendingPosition(isFinal: boolean): void {
    const container = this.scrollContainer;
    if (this.pendingScroll && container) {
      const { magnifierSize } = this.drawingContext;
      container.scrollLeft = this.pendingScroll.x * magnifierSize;
      container.scrollTop = this.pendingScroll.y * magnifierSize;
      this.syncScrollBars();
    }
    if (isFinal) {
      this.pendingScroll = undefined;
    }
  }

  /**
   * Forgets the tool that was chosen. A command that chooses a tool itself
   * calls this once the tool has finished what it was drawing. Otherwise the
   * tool would be told to finish once more as soon as the canvas notices the
   * new tool, and a tool that selects would let go of what the command has
   * selected by then.
   */
  forgetTool(): void {
    this.tool = undefined;
  }

  /**
   * Lets the tool finish what it is drawing or has selected, and records a
   * step if that has changed the picture.
   */
  private finishTool(): void {
    if (this.tool?.onFinish?.(this.drawingContext)) {
      this.drawingContext.history?.commit(this.tool.getStepBox?.());
    }
  }

  /**
   * The size of the picture on the screen. The picture may have another
   * size than canvasWidth and canvasHeight, which it has at first: opening a
   * file, pasting and the Attributes command set the size of the canvas
   * itself.
   */
  private getScreenSize(): { width: string; height: string } {
    const { canvas, magnifierSize } = this.drawingContext;
    return {
      width: `${(canvas?.width ?? this.canvasWidth) * magnifierSize}px`,
      height: `${(canvas?.height ?? this.canvasHeight) * magnifierSize}px`,
    };
  }

  render(): TemplateResult {
    const { magnifierSize } = this.drawingContext;
    const canvasStyle = inlineStyle({ transform: `scale(${magnifierSize})` });
    const { width, height } = this.getScreenSize();
    const gridStyle = inlineStyle({
      width,
      height,
      '--grid-size': `${magnifierSize}px`,
    });
    // The picture is enlarged by a transformation, which takes no room. Its
    // cell is given the size the picture shows in, so that the handles
    // around it lie where the picture ends.
    const documentStyle = inlineStyle({
      'grid-template-columns': `3px ${width} 3px`,
      'grid-template-rows': `3px ${height} 3px`,
      '--picture-handles': this.drawingContext.selection ? 'hidden' : 'visible',
    });
    return html`
      <div class="frame">
        <div
          class="scroll-container"
          id="picture-area"
          @scroll="${this.onScroll}"
          @pointerdown="${this.onMarginPointerDown}"
          @pointermove="${this.onPressDuringIgnoredButton}"
          @contextmenu="${this.onMarginContextMenu}"
          @lostpointercapture="${this.onLostPointerCapture}"
        >
          <div class="document" style="${documentStyle}">
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="column-middle"
              style="${inlineStyle(this.getMiddleHandleStyle('column'))}"
            ></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="row-middle"
              style="${inlineStyle(this.getMiddleHandleStyle('row'))}"
            ></paint-handle>
            <!-- contains the actual drawing -->
            <canvas
              class="main"
              width="${this.canvasWidth}"
              height="${this.canvasHeight}"
              style="${canvasStyle}"
              @pointerdown="${this.onPointerDown}"
              @contextmenu="${(event: Event) => event.preventDefault()}"
              @pointerenter="${this.onPointerEnter}"
              @pointerleave="${this.onPointerLeave}"
            ></canvas>
            <!-- for operations with previews (line, rectangle, brush, …) -->
            <canvas
              class="preview"
              style="${canvasStyle}"
              width="${this.canvasWidth}"
              height="${this.canvasHeight}"
            ></canvas>
            ${this.drawingContext.showGrid &&
            this.drawingContext.magnifierSize >= MIN_GRID_MAGNIFICATION
              ? html`<paint-grid style="${gridStyle}"></paint-grid>`
              : ''}
            ${this.renderSelectionFrame()}
            ${this.textEnd
              ? html`<canvas
                  class="band"
                  style="${canvasStyle}"
                  width="${this.canvasWidth}"
                  height="${this.canvasHeight}"
                ></canvas>`
              : ''}
            ${this.renderToolCursor()} ${this.renderMagnifierFrame()}
            ${this.renderPictureOutline()}
            <paint-text-area
              .drawingContext="${this.drawingContext}"
            ></paint-text-area>
            ${this.renderPictureHandle('right')}
            <paint-handle disabled></paint-handle>
            ${this.renderPictureHandle('bottom')}
            ${this.renderPictureHandle('corner')}
          </div>
        </div>
        ${this.renderScrollBars()}
      </div>
    `;
  }

  /**
   * Draws the scroll bars that are needed, and the square where they meet.
   * A bar can be reached with the keyboard, so it has a name that says what
   * it scrolls.
   */
  private renderScrollBars(): TemplateResult {
    const { horizontal, vertical } = this.scrollBars;
    return html`
      ${horizontal
        ? html`<paint-scroll-bar
            orientation="horizontal"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture horizontally"
            aria-controls="picture-area"
            @scroll-position="${this.onHorizontalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`
        : ''}
      ${vertical
        ? html`<paint-scroll-bar
            orientation="vertical"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture vertically"
            aria-controls="picture-area"
            @scroll-position="${this.onVerticalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`
        : ''}
      ${horizontal && vertical
        ? html`<div class="scroll-bar-corner"></div>`
        : ''}
    `;
  }

  // The bars count in pixels of the picture, see syncScrollBars().
  private onHorizontalScrollPosition(event: CustomEvent<number>): void {
    if (this.scrollContainer) {
      this.scrollContainer.scrollLeft =
        event.detail * this.drawingContext.magnifierSize;
    }
    this.syncScrollBars();
  }

  private onVerticalScrollPosition(event: CustomEvent<number>): void {
    if (this.scrollContainer) {
      this.scrollContainer.scrollTop =
        event.detail * this.drawingContext.magnifierSize;
    }
    this.syncScrollBars();
  }

  /**
   * Scrolls the picture with the wheel over a scroll bar, as the browser
   * does by itself over the picture, where it also leaves the wheel to the
   * page around the application once the picture can scroll no further that
   * way, and zooms the page with the Ctrl key held. Parts of a pixel add up
   * there, and here as well, see settleWheel(): whether the page gets the
   * wheel follows from whether the picture moved, also where the screen's
   * pixels are not as large as those of the page.
   *
   * Windows 95 Paint reads no wheel. Seen with a program that turns the
   * wheel into the messages of the scroll bars' arrows: the wheel scrolls
   * the picture over either bar, also up and down over the horizontal one.
   * Not seen: a tilt of the wheel over a bar, which scrolls sideways here as
   * it does over the picture, the wheel over a bar while a button is held,
   * which scrolls here as well, and the wheel over the corner between the
   * bars, which is left to the page here.
   */
  private onScrollBarWheel(event: WheelEvent): void {
    const container = this.scrollContainer;
    if (!container || event.ctrlKey) {
      return;
    }

    const { deltaX, deltaY, deltaMode } = event;
    const { clientHeight, clientWidth, scrollHeight, scrollWidth } = container;
    const before = { x: container.scrollLeft, y: container.scrollTop };
    const delta = {
      x: getWheelDistance(deltaX, deltaMode, clientWidth),
      y: getWheelDistance(deltaY, deltaMode, clientHeight),
    };
    const asked = {
      x: this.wheelRemainder.x + delta.x,
      y: this.wheelRemainder.y + delta.y,
    };
    container.scrollBy({ left: asked.x, top: asked.y });
    const { prevents, remainder } = settleWheel(
      {
        asked: asked.x,
        delta: delta.x,
        moved: container.scrollLeft - before.x,
        position: before.x,
        maxPosition: scrollWidth - clientWidth,
      },
      {
        asked: asked.y,
        delta: delta.y,
        moved: container.scrollTop - before.y,
        position: before.y,
        maxPosition: scrollHeight - clientHeight,
      },
    );
    this.wheelRemainder = remainder;
    if (prevents) {
      event.preventDefault();
    }
  }

  /**
   * Shows the bars that the picture needs in the room the frame has. Called
   * whenever the frame or the picture with its margin changes its size.
   */
  private layoutScrollBars(): void {
    if (!this.frame || !this.documentArea) {
      return;
    }

    const { horizontal, vertical } = getVisibleBars(
      this.frame.clientWidth,
      this.frame.clientHeight,
      this.documentArea.offsetWidth,
      this.documentArea.offsetHeight,
    );
    this.awaitsLayout = false;
    if (
      horizontal !== this.scrollBars.horizontal ||
      vertical !== this.scrollBars.vertical
    ) {
      this.scrollBars = { horizontal, vertical };
    } else {
      this.scrollToPendingPosition(true);
    }
    this.syncScrollBars();
  }

  /**
   * Follows a scroll of the picture: the bars show where it is scrolled to,
   * and the outline that Esc has left after the drag of a handle goes, see
   * forgetLeftOutline().
   */
  private onScroll(): void {
    // The pattern of the outline of the picture is anchored at the view,
    // see getPictureOutlinePhase(), and so is the one of the frame of a
    // selected box, see getSelectionFrame().
    const { selection, text } = this.drawingContext;
    const showsFrame = !!(selection ?? getOpenTextBox(text));
    if (
      forgetLeftOutline(this.drawingContext) ||
      this.pictureDrag?.size ||
      showsFrame
    ) {
      this.requestUpdate();
    }
    this.syncScrollBars();
  }

  /**
   * Gives the bars the position and the sizes of the area that scrolls,
   * however it was scrolled. They count in pixels of the picture, see
   * getScrollMetrics().
   */
  private syncScrollBars(): void {
    const container = this.scrollContainer;
    if (!container) {
      return;
    }

    const { magnifierSize } = this.drawingContext;
    updateScrollBar(
      this.horizontalScrollBar,
      getScrollMetrics(
        container.scrollLeft,
        container.clientWidth,
        container.scrollWidth,
        magnifierSize,
      ),
    );
    updateScrollBar(
      this.verticalScrollBar,
      getScrollMetrics(
        container.scrollTop,
        container.clientHeight,
        container.scrollHeight,
        magnifierSize,
      ),
    );
  }

  /**
   * Draws the frame around the selected box: a line and eight handles, see
   * getSelectionFrame(). Measured in Windows 95 Paint: an open box for a
   * text has the same frame.
   */
  private renderSelectionFrame(): TemplateResult {
    const { canvas, selection, magnifierSize, text } = this.drawingContext;
    const box = selection ?? getOpenTextBox(text);
    // Measured in Windows 95 Paint: a box that is being dragged shows
    // without its frame, and so does one hidden while held, see
    // Selection.hiddenWhileHeld.
    if (!canvas || !box || selection?.moving || selection?.hiddenWhileHeld) {
      return html``;
    }

    const { scrollLeft = 0, scrollTop = 0 } = this.scrollContainer ?? {};
    const { left, top, right, bottom, patternOffset, handles } =
      getSelectionFrame(box, magnifierSize, {
        x: Math.round(scrollLeft),
        y: Math.round(scrollTop),
      });
    // The area begins three pixels before the picture.
    const margin = PICTURE_MARGIN;
    const areaStyle = inlineStyle(this.getFrameAreaSize());
    const lineStyle = inlineStyle({
      left: `${left + margin}px`,
      top: `${top + margin}px`,
      width: `${right - left + 1}px`,
      height: `${bottom - top + 1}px`,
      // The squares lie still, wherever the frame is.
      'background-position': `${-patternOffset.x}px ${-patternOffset.y}px`,
    });
    return html`
      <div class="selection-frame">
        <div class="area" style="${areaStyle}">
          <div class="line" style="${lineStyle}"></div>
          ${handles.map(
            ({ x, y }) =>
              html`<div
                class="handle"
                style="${inlineStyle({
                  left: `${x - 1 + margin}px`,
                  top: `${y - 1 + margin}px`,
                })}"
              ></div>`,
          )}
          ${this.renderSelectionOutline(margin)}
        </div>
      </div>
    `;
  }

  /**
   * Draws the outline of the box as it will be while a handle of the frame
   * is dragged, stroke by stroke, see getOutlineStrokes(). Every stroke
   * inverts what lies under it, so where two strokes lie on the same
   * pixels, also those of two outlines, see getShownOutlines(), the picture
   * shows as it is.
   */
  private renderSelectionOutline(margin: number): TemplateResult {
    const { magnifierSize, selection } = this.drawingContext;
    return renderInvertingStrokes(
      getShownOutlines(selection).flatMap((box) =>
        getOutlineStrokes(box, magnifierSize),
      ),
      margin,
    );
  }

  /**
   * Draws the outline of the picture as it will be while one of its handles
   * is dragged, stroke by stroke, see getPictureOutlineStrokes(). Measured
   * in Windows 95 Paint: it lies on the outermost pixels of the size the
   * picture gets and inverts every second pixel of what lies under it, the
   * pattern anchored at the view, see getPictureOutlinePhase(). With the
   * grid shown at 400 %, it is the same, and the pixels of the grid under
   * it are inverted as well. Not compared: with the grid shown, the area
   * of the picture is one column and one row larger there, and the
   * handles lie one pixel further to the right and down.
   */
  private renderPictureOutline(): TemplateResult {
    const size = this.pictureDrag?.size;
    if (!size) {
      return html``;
    }

    const { magnifierSize } = this.drawingContext;
    const { scrollLeft = 0, scrollTop = 0 } = this.scrollContainer ?? {};
    return html`<div class="picture-outline">
      <div class="area" style="${inlineStyle(this.getFrameAreaSize())}">
        ${renderInvertingStrokes(
          getPictureOutlineStrokes(size, magnifierSize),
          PICTURE_MARGIN,
          ({ x, y }) => ({
            x: getPictureOutlinePhase(x, scrollLeft),
            y: getPictureOutlinePhase(y, scrollTop),
          }),
        )}
      </div>
    </div>`;
  }

  /**
   * Returns the size of the area that the frame of a selected box shows in:
   * the picture with the strip around it, or what the window shows of the
   * area of the picture if that is more.
   */
  private getFrameAreaSize(): Record<string, string> {
    const { canvas, magnifierSize } = this.drawingContext;
    const width = (canvas?.width ?? this.canvasWidth) * magnifierSize;
    const height = (canvas?.height ?? this.canvasHeight) * magnifierSize;
    return {
      width: `max(${width + 2 * PICTURE_MARGIN}px, 100cqw)`,
      height: `max(${height + 2 * PICTURE_MARGIN}px, 100cqh)`,
    };
  }

  /**
   * Draws a handle that gives the picture another size when it is dragged.
   */
  private renderPictureHandle(handle: PictureHandle): TemplateResult {
    // The handle at the corner lies where its cell is. The other two lie
    // in the middle of a side.
    const middles = { right: 'row', bottom: 'column' } as const;
    const middle = handle === 'corner' ? undefined : middles[handle];
    const style = inlineStyle({
      '--handle-cursor': PICTURE_HANDLE_CURSORS[handle],
      ...(middle ? this.getMiddleHandleStyle(middle) : {}),
    });
    return html`<paint-handle
      data-handle="${handle}"
      class="${middle ? `${middle}-middle` : ''}"
      style="${style}"
    ></paint-handle>`;
  }

  /**
   * Returns the style that puts a handle into the middle of a side of the
   * picture: of its left or right side ("row") or of its top or bottom
   * ("column"), see getMiddleHandleOffset().
   */
  private getMiddleHandleStyle(
    direction: 'row' | 'column',
  ): Record<string, string> {
    const { canvas, magnifierSize } = this.drawingContext;
    const width = (canvas?.width ?? this.canvasWidth) * magnifierSize;
    const height = (canvas?.height ?? this.canvasHeight) * magnifierSize;
    return direction === 'row'
      ? { 'margin-top': `${getMiddleHandleOffset(height)}px` }
      : { 'margin-left': `${getMiddleHandleOffset(width)}px` };
  }

  /**
   * Draws the box that the tool shows under the pointer. Measured in Windows
   * 95 Paint: its outline is one pixel of the screen wide, however much the
   * picture is enlarged, and it lies above the grid.
   */
  private renderToolCursor(): TemplateResult {
    if (!this.toolCursor) {
      return html``;
    }

    const { x, y, size } = this.toolCursor;
    const { magnifierSize, blackAndWhite } = this.drawingContext;
    const screenSize = size * magnifierSize;
    // A box of one or two pixels has no room for anything inside its outline.
    const isSolid = screenSize <= 2;
    const style = inlineStyle({
      transform: `translate(${x * magnifierSize}px, ${y * magnifierSize}px)`,
      width: `${screenSize}px`,
      height: `${screenSize}px`,
      'border-width': isSolid ? '0' : '1px',
      ...(isSolid
        ? { 'background-color': 'black' }
        : getToolCursorFill(this.toolCursor, magnifierSize, blackAndWhite)),
    });
    const areaStyle = inlineStyle(this.getScreenSize());
    return html`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${areaStyle}">
          <div class="tool-cursor" style="${style}"></div>
        </div>
      </div>
    `;
  }

  /**
   * Draws the frame of the Magnifier, see getMagnifierFrame(). It always
   * lies inside of the picture.
   */
  private renderMagnifierFrame(): TemplateResult {
    if (!this.magnifierFrame) {
      return html``;
    }

    const { x, y, width, height } = this.magnifierFrame;
    const { magnifierSize } = this.drawingContext;
    const style = inlineStyle({
      left: `${x * magnifierSize}px`,
      top: `${y * magnifierSize}px`,
      width: `${width * magnifierSize}px`,
      height: `${height * magnifierSize}px`,
    });
    const areaStyle = inlineStyle(this.getScreenSize());
    return html`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${areaStyle}">
          <div class="magnifier-frame" style="${style}"></div>
        </div>
      </div>
    `;
  }

  updated(changedProperties: PropertyValues): void {
    // A floating box shows above the picture. It looks different when the
    // option for transparent boxes or the secondary color changes. Nothing
    // about it has changed if the canvas is only drawn anew.
    if (changedProperties.has('drawingContext')) {
      showSelection(this.drawingContext);
    }
    this.updateCursor();
    // A bar that has just been added learns where the picture is.
    if (changedProperties.has('scrollBars')) {
      this.syncScrollBars();
    }
    // A picture that keeps its size is scrolled for good at once.
    this.scrollToPendingPosition(
      changedProperties.has('scrollBars') || !this.awaitsLayout,
    );
    if (this.awaitsLayout) {
      // The picture shows in its new size now. Which scroll bars that size
      // needs is worked out here and not left to the observer of the sizes
      // alone: the observer says nothing if the picture takes as much room
      // as before, as a picture can that is opened while another one is
      // enlarged.
      void this.updateComplete.then(() => this.layoutScrollBars());
    }
  }

  /**
   * The listeners on the document, which a canvas on the page has and one
   * taken off it has not, see togglePageListeners().
   */
  private readonly pointerMoveListener = (event: PointerEvent): void =>
    this.throttledPointerMove(event);
  private readonly pointerUpListener = (event: PointerEvent): void =>
    this.onPointerUp(event);
  private readonly pointerCancelListener = (event: PointerEvent): void => {
    this.dropTextEnd(event);
    if (!this.releaseTouchPan(event)) {
      this.onTextBoxPointerCancel(event);
      if (this.pointerDown && event.pointerId === this.pressPointer) {
        this.tool?.onPointerCancel?.(this.drawingContext);
      }
    }
  };

  /**
   * Cancels a drag that is held when the browser's window loses the focus
   * or the page is hidden, as Esc does, also with Shift held.
   *
   * Measured in Windows 95 Paint: another window that becomes active, the
   * Start menu or a window chosen by Alt+Tab, cancels what Esc or the other
   * button cancels, the same way: a stroke, a line, a shape, a Select
   * frame, a handle of a selection or of the picture, a box for a text
   * being drawn, an unfinished curve, a box moved with Ctrl or with Shift.
   * Moves with the button still held draw nothing, nor does the release.
   * An open polygon, an open box for a text and a floating box stay as
   * they are. Pick Color and the Magnifier held: the tool before is chosen
   * again, nothing is picked, and the last step is lost, as at Esc (2 of 2
   * each). Not measured: the frame of an open box held, which is taken
   * back here as by Esc. A finger on the picture is left alone: touch input
   * has its own rules.
   */
  private readonly deactivationListener = ({ type }: Event): void => {
    const isHeld = this.pointerDown || !!this.pictureDrag;
    const isTouch = this.touches.touches.length > 0;
    if ((type === 'blur' || document.hidden) && isHeld && !isTouch) {
      this.cancel();
    }
  };

  /**
   * Adds the listeners on the document, or removes them. They are added
   * once the canvas is drawn for the first time, and each time it is put
   * back on the page after that.
   */
  private togglePageListeners(on: boolean): void {
    const toggle = on
      ? document.addEventListener.bind(document)
      : document.removeEventListener.bind(document);
    toggle('pointermove', this.pointerMoveListener);
    toggle('pointerup', this.pointerUpListener);
    toggle('pointercancel', this.pointerCancelListener);
    toggle('visibilitychange', this.deactivationListener);
    if (on) {
      globalThis.addEventListener('blur', this.deactivationListener);
    } else {
      globalThis.removeEventListener('blur', this.deactivationListener);
    }
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.togglePageListeners(true);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.togglePageListeners(false);
    // The releases of the fingers are not heard while the application is
    // away: the fingers are forgotten, and the next one uses the tool.
    this.stopTouchFrame();
    this.touches = NO_TOUCHES;
  }

  firstUpdated(): void {
    if (!this.shadowRoot) {
      throw new Error('Shadow root not present.');
    }

    this.addEventListener('tool-cursor', (event) => {
      // An event without a box has null as its detail.
      this.toolCursor =
        (event as CustomEvent<ToolCursor | null>).detail ?? undefined;
    });

    this.addEventListener('magnifier-frame', (event) => {
      // An event without a frame has null as its detail. The frame only
      // shows while the pointer is over the part of the picture that shows,
      // not over the scroll bars, for example.
      const frame = (event as CustomEvent<Box | null>).detail;
      this.magnifierFrame = (this.inCanvas && frame) || undefined;
    });

    this.addEventListener('scroll-picture', (event) => {
      this.pendingScroll = (event as CustomEvent<Point>).detail;
      // The picture is scrolled once it has been drawn, in the size it has
      // then.
      this.requestUpdate();
    });

    // The selected box follows the pointer without the whole application
    // hearing of every move.
    this.addEventListener('selection-move', () => {
      if (this.drawingContext.selection?.outline) {
        // A handle is dragged: the outline of the box as it will be is
        // drawn anew. The box itself stays as it is.
        this.requestUpdate();
      } else {
        showSelection(this.drawingContext);
      }
    });

    this.addEventListener('selection-menu', (event) =>
      this.openSelectionMenu(
        (event as CustomEvent<SelectionMenuRequest>).detail,
      ),
    );

    const canvas = this.shadowRoot.querySelector(
      'canvas.main',
    ) as HTMLCanvasElement;
    const previewCanvas = this.shadowRoot.querySelector(
      'canvas.preview',
    ) as HTMLCanvasElement;
    const context = canvas.getContext('2d', {
      desynchronized: true,
      // Apparently not supported by ChromeOS
      // willReadFrequently: true,
    });
    const previewContext = previewCanvas.getContext('2d', {
      desynchronized: true,
    });

    if (!context || !previewContext) {
      throw new Error('Canvas context not present.');
    }

    context.imageSmoothingEnabled = false;
    // In black and white, what is filled takes the pattern of its color.
    for (const target of [context, previewContext]) {
      fillWithPatterns(target, () => this.drawingContext.blackAndWhite);
    }
    this.drawingContext.canvas = canvas;
    this.drawingContext.context = context;
    this.drawingContext.previewCanvas = previewCanvas;
    this.drawingContext.previewContext = previewContext;
    this.drawingContext.element = this;
    clearCanvas(this.drawingContext);
    this.drawingContext.document.dirty = false;
    updateContext(this);
    this.togglePageListeners(true);

    // Not hotkeys('esc'): that would not fire while Shift is held to keep a
    // line straight, or with any other modifier key.
    // Only the active application acts on it, see Activity.
    hotkeys('*', (event) => {
      if (event.key === 'Escape' && isActiveApp(this)) {
        this.onEscape(event);
      } else if (event.key === 'Enter' && isActiveApp(this)) {
        this.onEnter(event);
      }
    });

    // The bars follow the size of the frame, which changes with the window,
    // and the size of the picture, which changes with the zoom and when the
    // picture is resized. The separate windows of the application hear it as
    // well, see AREA_RESIZE_EVENT: the frame changes its size with the
    // application's. So does the tool, see Tool.onWindowChange().
    const resizeObserver = new ResizeObserver(() => {
      this.tool?.onWindowChange?.(this.drawingContext);
      this.layoutScrollBars();
      this.dispatchEvent(new Event(AREA_RESIZE_EVENT, { bubbles: true }));
    });
    if (this.frame && this.documentArea) {
      resizeObserver.observe(this.frame);
      resizeObserver.observe(this.documentArea);
    }

    this.dispatchEvent(
      new CustomEvent('canvas-ready', { bubbles: true, composed: true }),
    );
  }

  throttledPointerMove(event: PointerEvent): void {
    // A move that was taken for a press is no move: a press brings none.
    if (event === this.pressFromMove) {
      this.pressFromMove = undefined;
      return;
    }

    if (this.followTouchPan(event)) {
      return;
    }

    // While a handle of the picture is held, only the pointer that holds it
    // counts: not a second finger, for example.
    if (this.pictureDrag && event.pointerId !== this.pictureDrag.pointerId) {
      return;
    }

    // Measured in Windows 95 Paint: the release of the left button ends the
    // drag of the frame of an open box for a text, also while the right one
    // is still held. The browser tells of that release only by a move.
    if (this.textBoxHeld && (event.buttons & 1) === 0) {
      this.setLastPointerPosition(event);
      this.endTextBoxDrag(hasHeldButtons(event));
      return;
    }

    // A button that is pressed while another one is held arrives as a move of
    // the pointer, not as a press. It must not get lost in the throttling.
    if (
      (this.pointerDown || this.pictureDrag) &&
      this.isOtherButtonPressed(event)
    ) {
      // The other button takes the drag back, unless the tool keeps it, and
      // brings up no menu, also where nothing else keeps the browser's menu
      // away, next to the picture for example.
      blockNextContextMenu();
      if (!this.tool?.keepsDragOnOtherButton?.()) {
        this.cancel('other-button');
        return;
      }
    }

    if (this.endReleasedDrag(event)) {
      return;
    }

    if (this.pictureDrag) {
      this.movePictureHandle(event);
      return;
    }

    if (this.cancelled) {
      if (hasHeldButtons(event)) {
        // Nothing follows the pointer until every button is released.
        this.setLastPointerPosition(event);
        return;
      }
      // The release itself has not arrived, as it happened somewhere else.
      this.endCancel();
    }

    this.followMove(event);
  }

  /**
   * Hands a move of the pointer to the tool, at most about every 8
   * milliseconds, unless it tells only of a button that is ignored, see
   * isIgnoredButtonChange().
   */
  private followMove(event: PointerEvent): void {
    if (isIgnoredButtonChange(event)) {
      return;
    }

    const currentTime = Date.now();
    if (currentTime - this.lastPointerEventTime < 8) {
      // Throttle mouse polling rate to ~125hz 1000/125 = 8
      return;
    }
    this.lastPointerEventTime = currentTime;
    this.onPointerMove(event);
  }

  /**
   * Ends a drag whose own button is up while another one is still held, see
   * hasReleasedDragButton(), as its release would. Returns whether it did.
   *
   * Measured in Windows 95 Paint: the release of the drag's own button ends
   * it, also while the middle button is still held.
   */
  private endReleasedDrag(event: PointerEvent): boolean {
    if (this.pictureDrag) {
      const isReleased = hasReleasedDragButton(event, false);
      if (isReleased) {
        this.releasePictureHandle(event);
      }
      return isReleased;
    }

    const isReleased =
      this.pointerDown &&
      hasReleasedDragButton(event, this.previewColor === 'secondary');
    if (isReleased) {
      this.onPointerUp(event);
    }
    return isReleased;
  }

  getToolEventArgs(
    x: number,
    y: number,
  ): [number, number, DrawingContext, ToolColor] {
    const strokeKey = this.pointerDown ? this.previewColor : 'primary';
    const fillKey = strokeKey === 'primary' ? 'secondary' : 'primary';
    const color: ToolColor = {
      stroke: {
        key: strokeKey,
        value: this.drawingContext.colors[strokeKey],
      },
      fill: {
        key: fillKey,
        value: this.drawingContext.colors[fillKey],
      },
    };
    return [x, y, this.drawingContext, color];
  }

  onPointerDown(event: PointerEvent): void {
    if (this.pressTouchPan(event)) {
      return;
    }

    // While a handle of the picture is held, a press of another pointer, a
    // second finger for example, begins nothing: the releases that follow
    // belong to the handle. So it is while a pointer is held next to an
    // open box for a text, see textEnd. The middle button begins nothing
    // either, see isIgnoredPress(), nor does it start the browser's
    // scrolling.
    const isOtherPointer =
      !!this.textEnd && this.textEnd.pointerId !== event.pointerId;
    if (this.pictureDrag || isOtherPointer || isIgnoredPress(event)) {
      event.preventDefault();
      return;
    }

    // Measured in Windows 95 Paint: the right button on the picture brings
    // up no menu. A browser that asks for its menu only with the release
    // would show it for the box for a text that the press has just made.
    if (event.button === 2) {
      blockNextContextMenu();
    }

    // Measured in Windows 95 Paint: a press next to an open box for a text
    // ends the text with its release, see textEnd, and begins the next box
    // as a press of the Text tool does. A press on the frame of the box
    // moves it or changes its size, and the text goes on. The right button
    // does nothing there, nor afterwards.
    const holdsTextBox = this.isOnTextBoxFrame(event);
    if (holdsTextBox && event.button !== 0) {
      event.preventDefault();
      return;
    }

    // Measured in Windows 95 Paint (3 of 3 each, from the size field and
    // from the font field): a press on the frame takes the keys from the
    // Fonts window and gives them to nothing. Paint's title becomes active,
    // the window's inactive, and the field shows its value unselected;
    // Enter, Ctrl+Enter and Shift+Enter then end the drag, see onEnter(),
    // Esc takes it back, and a letter typed after the release reaches
    // neither the field nor the box. Read once from the size field: a
    // press on a handle does the same, Enter ends the resize and Esc takes
    // it back.
    if (holdsTextBox && hasFontsWindowFocus(getFocusRoot(this))) {
      this.textArea?.releaseKeys();
    }
    this.textBoxHeld = holdsTextBox;
    this.textBoxPointer = holdsTextBox ? event.pointerId : undefined;
    const endsText = this.drawingContext.text.active && !holdsTextBox;
    const { pointerId } = event;
    const at = this.getCoordinates(event);
    this.textEnd = endsText ? { pointerId, at } : undefined;
    this.textArea?.requestUpdate();

    this.pointerDown = true;
    this.pressPointer = event.pointerId;
    this.endCancel();
    this.setLastPointerPosition(event);
    this.previewColor = event.button !== 2 ? 'primary' : 'secondary';
    // What the tool does can be cancelled, and that must not take the text
    // with it.
    if (!holdsTextBox && !endsText) {
      this.endText();
    }

    if (this.tool?.onPointerDown) {
      const { x, y } = this.getCoordinates(event);
      this.tool.onPointerDown(
        ...this.getToolEventArgs(x, y),
        this.getScreenPosition(event),
      );
    }

    event.preventDefault();
  }

  /**
   * Ends a text that is being typed: it becomes part of the picture, and a
   * step of its own. The argument tells whether the release of a press in
   * the picture next to the box ends it, and returns what
   * TextArea.commitTextBox() returns.
   *
   * Anything else that ends the box while a button is held next to it,
   * see textEnd, takes that press away: the text is drawn and is a step,
   * nothing else is recorded, and the release opens no new box. The
   * application's own rule for a pointer that the browser takes away, a
   * pan of two fingers, another tool chosen with another pointer, and a
   * command that ends the text.
   */
  endText(byPress = false): boolean | undefined {
    if (!byPress && this.textEnd) {
      this.forgetTextEnd();
      this.pointerDown = false;
      // The tool forgets the drag it began, so that it holds no press.
      this.tool?.onDragCancel?.(this.drawingContext, 'escape');
      this.updateCursor();
    }
    this.drawingContext.text.active = false;
    evaluateTextToolbarVisibility(this.drawingContext);
    const isStep = this.textArea?.commitTextBox(byPress);
    updateContext(this);
    return isStep;
  }

  /**
   * Ends the open box for a text with the release of the press next to it,
   * see textEnd and getTextEndRelease(): the text is drawn, and the release
   * records what it does. Returns whether the release has done all it does:
   * otherwise it opens a new box, as the release of the Text tool does.
   */
  private releaseTextEnd(event: PointerEvent): boolean {
    const end = this.textEnd;
    if (!end) {
      return false;
    }

    // The release of another pointer does nothing.
    if (event.pointerId !== end.pointerId) {
      return true;
    }

    this.setLastPointerPosition(event);
    this.forgetTextEnd();
    const isStep = this.endText(true);
    const { x, y } = this.getCoordinates(event);
    const release = getTextEndRelease(end, isStep, { x, y });
    const { history } = this.drawingContext;
    if (release.record === 'step') {
      commitText(this.drawingContext);
    } else if (release.record === 'change') {
      history?.markChanged();
    }
    if (release.opensBox) {
      return false;
    }

    // The tool forgets the press, as after Esc, also after a drag of up to
    // 10 pixels. Ending the box has taken the size from the status bar:
    // measured in Windows 95 Paint, it shows none after the click, and the
    // position of the release.
    this.pointerDown = false;
    this.tool?.onDragCancel?.(this.drawingContext, 'escape');
    this.dispatchCoordinates(x, y, this.getScreenPosition(event));
    this.updateCursor();
    return true;
  }

  /**
   * Ends the open box for a text when the browser takes away the pointer of
   * the press next to it, see textEnd and endText(). Not measured: a
   * pointer is never taken away in Windows 95.
   */
  private dropTextEnd({ pointerId }: PointerEvent): void {
    if (this.textEnd?.pointerId === pointerId) {
      this.endText();
    }
  }

  /**
   * Shows the outline of the next box while a button is held next to an
   * open box for a text, see textEnd: from the press to the pointer, as far
   * as the window shows the picture, as the Text tool shows it, see
   * getDragOutline(). The tool's own outline in the preview inverts only
   * the picture; here the preview shows the text of the open box instead.
   *
   * Measured in Windows 95 Paint: the dots of the outline invert what lies
   * under them, the picture, the text of the open box and its frame, whose
   * navy turns ffff7f. The outline shows for drags of 5 pixels and more,
   * also for those that end as a click, see isTextEndClick(), and for a
   * drag of 25 pixels with the right button, the one drag of that button
   * read. Measured in Windows 95 Paint for drags of 1 to 4 pixels, whose
   * outline lies under the pointer (2 of 2): the outline is drawn there as
   * well; from 2 pixels on some of its pixels show beside the pointer, at 1
   * pixel nothing shows beside it. Known difference: the dashes lie still
   * on the picture here, see getDragOutline(); in Windows 95 Paint they lie
   * still on the screen, which only shows when the picture scrolls while
   * the button is held.
   */
  private showTextEndBand(end: TextEnd, pointer: Point): void {
    const { canvas } = this.drawingContext;
    this.textArea?.drawPreview();
    if (!this.band) {
      // The layer of the outline shows once the press is rendered.
      void this.updateComplete.then(() => {
        if (this.band && this.textEnd === end) {
          this.showTextEndBand(end, pointer);
        }
      });
      return;
    }

    const context = this.band.getContext('2d');
    if (!canvas || !context) {
      return;
    }

    clearContext(context);
    const visible = getVisiblePicture(this.drawingContext);
    const corner = holdPointer(pointer, canvas, visible);
    context.fillStyle = 'white';
    for (const { x, y } of getDragOutline(end.at, corner)) {
      context.fillRect(x, y, 1, 1);
    }
  }

  /**
   * Forgets the press next to an open box for a text, see textEnd, and
   * takes its outline away.
   */
  private forgetTextEnd(): void {
    this.textEnd = undefined;
    clearContext(this.band?.getContext('2d') ?? null);
  }

  /**
   * Draws what the tool shows under the pointer where the pointer is, for a
   * tool that has left it in place while the menu bar was active, see
   * Tool.keepsMarkInMenuMode(). With the pointer off the picture, it shows
   * nothing.
   *
   * Measured in Windows 95 Paint: the pointer moved onto the grey beside
   * the picture while the bar is active, the Esc that ends the bar takes
   * the shape away (Brush 2 of 2, Eraser 1 of 1). For the Brush (2 of 2
   * each): the bar ended by Image > Attributes, after Esc in the dialog
   * the shape is where the pointer rests, at once; here it shows there
   * already while the dialog is open, where Windows 95 shows only the
   * arrow. A click on the picture that ends the bar draws there and shows
   * the shape under the pointer at once. Not measured: these two ends with
   * the Eraser, and a menu entry chosen with the pointer over the picture,
   * after which the shape shows at once here as well.
   */
  private showKeptMark(): void {
    if (this.pointerDown || !this.tool?.keepsMarkInMenuMode?.()) {
      return;
    }

    const position = this.lastPointerPosition;
    if (!position || !this.isOverShownPicture(position)) {
      clearContext(this.drawingContext.previewContext);
      this.toolCursor = undefined;
      return;
    }
    this.onPointerMove({
      ...position,
      shiftKey: this.drawingContext.shiftKey,
    });
  }

  /**
   * Returns whether the position lies over the part of the picture that the
   * view shows, wherever the pointer events go: also under a menu or a
   * dialog that covers the picture.
   */
  private isOverShownPicture(position: PointerPosition): boolean {
    const view = this.scrollContainer;
    const { canvas } = this.drawingContext;
    if (!view || !canvas) {
      return false;
    }

    const { left, top } = view.getBoundingClientRect();
    const { x, y } = this.getCoordinates(position);
    const inView =
      position.clientX >= left &&
      position.clientX < left + view.clientWidth &&
      position.clientY >= top &&
      position.clientY < top + view.clientHeight;
    return inView && x >= 0 && x < canvas.width && y >= 0 && y < canvas.height;
  }

  onPointerMove(position: PointerPosition): void {
    this.setLastPointerPosition(position);
    const { x, y } = this.getCoordinates(position);
    if (this.inCanvas && !this.keepsPressPosition()) {
      this.dispatchCoordinates(x, y, this.getScreenPosition(position));
    }

    // Some tools leave what they show under the pointer while the menu bar
    // is active, see Tool.keepsMarkInMenuMode().
    const keepsMark = this.menuBarActive && this.tool?.keepsMarkInMenuMode?.();
    if (this.tool?.onPointerHover && !keepsMark) {
      this.tool.onPointerHover(
        ...this.getToolEventArgs(x, y),
        this.getScreenPosition(position),
      );
    }

    if (this.pointerDown && this.tool?.onPointerMove) {
      this.tool.onPointerMove(
        ...this.getToolEventArgs(x, y),
        this.getScreenPosition(position),
      );
    }

    if (this.textEnd) {
      this.showTextEndBand(this.textEnd, { x, y });
    }

    this.updateCursor();
  }

  onPointerUp(event: PointerEvent): void {
    if (this.releaseTouchPan(event)) {
      return;
    }

    if (this.pictureDrag) {
      // The release of another pointer is not the release of the handle.
      if (event.pointerId === this.pictureDrag.pointerId) {
        this.releasePictureHandle(event);
      }
      return;
    }

    if (event.pointerId === this.textBoxPointer) {
      this.textBoxPointer = undefined;
    }

    if (!this.pointerDown) {
      if (this.cancelled) {
        this.setLastPointerPosition(event);
        this.endCancel();
      }
      return;
    }

    if (this.releaseTextEnd(event)) {
      return;
    }

    this.setLastPointerPosition(event);

    const { x, y } = this.getCoordinates(event);
    const keepsPress = this.keepsPressPosition();
    const hasChanged = this.tool?.onPointerUp?.(
      ...this.getToolEventArgs(x, y),
      this.getScreenPosition(event),
    );

    // During a drag, some tools show where it started. Afterwards, the status
    // bar shows the position of the pointer again, see keepsPressPosition().
    if (!keepsPress || this.inCanvas) {
      this.dispatchCoordinates(x, y, this.getScreenPosition(event));
    }
    this.textBoxHeld = false;
    this.updateCursor();

    // The tool says whether the release ends a step. Measured in Windows 95
    // Paint: every completed press of a drawing tool that began in the
    // picture is a step, whatever it changes, as is a finished shape of
    // several clicks; Paint compares no pixels. A release in the middle of
    // a shape, like a corner of a polygon, is none, nor is one of a tool
    // that draws nothing, like Pick Color. Tools that do not tell get a
    // step if the picture is not as it was.
    if (hasChanged) {
      this.drawingContext.history?.commit(this.tool?.getStepBox?.());
    } else if (hasChanged !== false) {
      this.drawingContext.history?.commitIfChanged();
    }

    // This position is important for correct preview behavior
    // -> after the right-click pointer (secondary tool color) is up,
    //    tools should preview the primary color again
    this.pointerDown = false;

    if (this.tool?.onPointerHover) {
      this.tool.onPointerHover(
        ...this.getToolEventArgs(x, y),
        this.getScreenPosition(event),
      );
    }
  }

  /**
   * Cancels what the tool is doing.
   *
   * Measured in Windows 95 Paint: while a mouse button is held, the other
   * button and the Esc key take back everything that has happened since the
   * button went down: a stroke, a filling, a shape that is being dragged, and
   * with it a polygon or a curve that was begun before. The picture is as it
   * was, no step is recorded for Undo, and whatever the pointer does until
   * every button is released is ignored: the pointer is an arrow, the tool
   * shows nothing under it, and the status bar keeps the position at which
   * the tool was cancelled. With the release, the pointer is the tool's
   * again; the rest follows as soon as the pointer moves.
   *
   * Without a button held, Esc discards an open polygon or an unfinished
   * curve, lets go of a selected box and discards a text that is being
   * typed.
   *
   * The argument says what cancels: some tools take a drag back in another
   * way for the other button than for Esc, see cancelDrag(). The second one
   * says whether a second finger takes the drag away as one of them, see
   * Tool.onDragCancel().
   */
  cancel(cause: DragCancelCause = 'escape', isTakenAway = false): void {
    // The press next to an open box for a text throws its text away, see
    // textEnd, and makes no new box.
    if (this.textEnd) {
      this.forgetTextEnd();
      this.textArea?.discardTextBox();
    }

    if (this.pictureDrag) {
      this.cancelPictureDrag(cause);
      return;
    }

    const { selection, text } = this.drawingContext;
    const wasPointerDown = this.pointerDown;
    // Measured in Windows 95 Paint: after the drag of a handle of a selected
    // box is cancelled, the status bar keeps the empty position it showed.
    // A tool that shows the position of the press while held keeps it when
    // the press is cancelled, see Tool.keepsPressPosition(): at Esc, at the
    // other button and when the window loses the focus. A finger shows the
    // pointer's position as before, also when a second one takes the drag
    // away (touch has no original).
    this.keptPressPosition =
      this.keepsPressPosition() && this.touches.touches.length === 0;
    const keepsPosition =
      (wasPointerDown && !this.showsPosition()) || this.keptPressPosition;
    this.pointerDown = false;

    if (!wasPointerDown && text.active) {
      // The box discards its text itself while the keys go to it. This is
      // for a box that does not have them. Measured in Windows 95 Paint: a
      // box is left without the keys when a dialog over it was cancelled,
      // and Esc discards its text then as well (after Edit Colors closed
      // with Esc, 2 of 2).
      this.textArea?.discardTextBox();
    } else if (!wasPointerDown && selection) {
      // The box becomes part of the picture where it lies. That is a step.
      this.finishTool();
    } else if (!wasPointerDown) {
      this.tool?.onCancel?.(this.drawingContext);
      this.tool?.onEscape?.(this.drawingContext, !!this.magnifierFrame);
    } else {
      cancelDrag(this.tool, this.drawingContext, cause, isTakenAway);
    }

    if (wasPointerDown) {
      this.cancelled = true;
      this.toolCursor = undefined;
      this.updateCursor();
    }

    // The status bar no longer shows the size and the start of a drag.
    // Measured in Windows 95 Paint: the drag of the frame of an open box for
    // a text keeps the size the box was made with, and the position follows
    // the pointer again from the Esc on, where it is not over the box.
    if (this.textBoxHeld) {
      this.textBoxHeld = false;
      this.updateCursor();
    } else {
      this.dispatchEvent(
        new CustomEvent('area', { bubbles: true, composed: true }),
      );
    }
    if (this.lastPointerPosition && !keepsPosition) {
      const { x, y } = this.getCoordinates(this.lastPointerPosition);
      this.dispatchCoordinates(
        x,
        y,
        this.getScreenPosition(this.lastPointerPosition),
      );
    }
  }

  /**
   * Tells where the pointer is when Esc has cancelled a press of a mouse
   * or a pen that kept its position, with its button still held: the tool
   * box shows the button under the pointer again, see
   * ToolBox.onHeldPressCancel(). Not measured: the other button and the
   * window losing the focus with the pointer on a tool button, which shows
   * nothing there here. A finger brings no tool tips.
   */
  private dispatchHeldPressCancel(): void {
    const position = this.lastPointerPosition;
    if (!position) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent<Point>('held-press-cancel', {
        detail: { x: position.clientX, y: position.clientY },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * Returns whether the tool lets the status bar show the position of the
   * pointer where it was last, see Tool.hidesPosition().
   */
  private showsPosition(): boolean {
    const position = this.lastPointerPosition;
    if (!position) {
      return false;
    }

    const { x, y } = this.getCoordinates(position);
    return !this.tool?.hidesPosition?.(
      x,
      y,
      this.drawingContext,
      this.getScreenPosition(position),
    );
  }

  /**
   * Begins the drag of a handle that gives the picture another size. Nothing
   * changes until the pointer has left the pixel of the screen it was
   * pressed in.
   */
  private pressPictureHandle(handle: PictureHandle, event: PointerEvent): void {
    this.endCancel();
    // Measured in Windows 95 Paint: an open box for a text loses the keys,
    // see releasePictureHandle().
    if (this.drawingContext.text.active) {
      this.textArea?.releaseKeys();
    }
    this.pictureDrag = {
      handle,
      pointerId: event.pointerId,
      press: { x: event.clientX, y: event.clientY },
      pressedInPicture: this.getScreenPosition(event),
    };
    this.previewColor = 'primary';
    this.setLastPointerPosition(event);
    // The pointer stays the double arrow of the handle wherever it goes,
    // also outside of the picture.
    try {
      (event.target as Element).setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is no longer active cannot be captured.
    }
    this.updateCursor();
    event.preventDefault();
  }

  private movePictureHandle(event: PointerEvent): void {
    this.setLastPointerPosition(event);
    const drag = this.pictureDrag;
    const pointer = { x: event.clientX, y: event.clientY };
    if (drag && (drag.size || hasLeftPressedPixel(drag.press, pointer))) {
      this.showPictureSize(
        getHeldHandlePosition(drag.pressedInPicture, drag.press, pointer),
      );
    }
  }

  /**
   * Gives the picture the size that the handle shows, as one step for Undo.
   * A release without a move, or at the size the picture has, changes
   * nothing: measured in Windows 95 Paint, it leaves no step and an open
   * polygon open, see resizeWithShape().
   *
   * Measured in Windows 95 Paint with an open box for a text (a box of
   * 80 x 40 in a picture of 300 x 200, a handle dragged): the box stays
   * open at its place with its text through the drag and the change of
   * size (11 of 11), also after Esc during the drag, which takes back only
   * the change of size (2 of 2). The keys are no longer the box's: a
   * letter typed after the drag does not reach it and no caret blinks (4
   * of 4 over the three handles, 6 of 6 in all), and Left, Home,
   * Backspace, Enter and Tab change nothing (once); a click into the box
   * gives them back (4 of 4), see TextArea.releaseKeys(). Paint's
   * shortcuts still act: Esc removes the box and its text (5 of 5), Ctrl+Z
   * takes back its last letter while the size stays (2 of 2), and a click
   * beside the box draws the text (3 of 3). The change of size is a step
   * of its own before the text's: the first Undo after the text was drawn
   * takes the text, the second the change of size (2 of 2). A box that the
   * smaller picture cuts stays whole over the edge, and its text is drawn
   * where the picture holds it; a box that lies outside of the smaller
   * picture draws nothing, but its text is a step of its own all the same
   * (2 of 2 each). Known difference: there the box shows its text over
   * the grey beside the picture, here only its frame. Not measured: a
   * press on a handle without a move, which takes the keys here as well;
   * where Tab goes while the Fonts window shows; a longer text across the
   * edge that cuts the box.
   */
  private releasePictureHandle(event: PointerEvent): void {
    // The moves on the way may not have arrived.
    this.movePictureHandle(event);
    const size = this.pictureDrag?.size;
    this.pictureDrag = undefined;
    dispatchAreaEndEvent(this);
    const { canvas } = this.drawingContext;
    const hasNewSize =
      size && (size.width !== canvas?.width || size.height !== canvas.height);
    if (hasNewSize) {
      resizeWithShape(this.drawingContext, size, this.hasUnfinishedShape());
      // The next visit starts with a picture of this size.
      storeCanvasSize(size);
    }
    this.requestUpdate();
    this.updateCursor();
  }

  /**
   * Returns whether the tool is drawing a shape that a drag of a handle of
   * the picture leaves unfinished, see showPictureSize(): an open polygon or
   * a curve, which lie on the preview canvas.
   */
  private hasUnfinishedShape(): boolean {
    const { previewCanvas, previewContext, tool } = this.drawingContext;
    if (!KEPT_SHAPE_TOOLS.has(tool) || !previewCanvas || !previewContext) {
      return false;
    }

    const { data } = previewContext.getImageData(
      0,
      0,
      previewCanvas.width,
      previewCanvas.height,
    );
    return data.some((value, index) => index % 4 === 3 && value > 0);
  }

  /**
   * Takes back the drag of a handle of the picture. Measured in Windows 95
   * Paint: with Esc, the outline goes, the picture stays as it was, and the
   * pointer is the arrow until the button is released. A shape that the tool
   * has finished when the drag began stays finished.
   *
   * The other mouse button takes back the drag here as well. In Windows 95
   * it also takes back the last step of the picture, for good: Undo does
   * not bring it back. That loss is not copied.
   */
  private cancelPictureDrag(cause: DragCancelCause): void {
    // Measured in Windows 95 Paint: the other button takes the sides of an
    // open polygon off the screen at once, but the polygon stays open, and
    // the next click draws them again with the new side. Esc leaves them.
    // Sides left over the picture by an Undo that the polygon's first press
    // took off the screen come back, and they are part of the picture then,
    // also for Undo (3 of 3, and 2 of 2 with the other button pressed before
    // any move). Not measured: an unfinished curve, which stays here; a
    // second finger of a touch, which takes this path here, see
    // pressTouchPan().
    if (cause === 'other-button' && this.drawingContext.tool === POLYGON) {
      const isOpen = this.hasUnfinishedShape();
      clearContext(this.drawingContext.previewContext);
      if (isOpen) {
        this.drawingContext.history?.keepLeftPixels();
      }
    }
    this.cancelled = true;
    this.discardPictureDrag();
  }

  /**
   * Ends the drag of a handle of the picture without giving the picture
   * another size: the outline and the size in the status bar go.
   */
  private discardPictureDrag(): void {
    this.pictureDrag = undefined;
    dispatchAreaEndEvent(this);
    this.requestUpdate();
    this.updateCursor();
  }

  /**
   * Ends the drag of a handle of the picture whose pointer is gone without
   * a release: the browser may take a pointer away, for a gesture of its own
   * for example. After a release, the drag has ended already.
   */
  private onLostPointerCapture(event: PointerEvent): void {
    if (event.pointerId === this.pictureDrag?.pointerId) {
      this.discardPictureDrag();
    }
  }

  /**
   * Shows the size the picture gets if the handle is released at the given
   * position: its outline, and its size in the status bar, which shows no
   * position meanwhile. Measured in Windows 95 Paint, where the picture
   * itself and its handles stay as they are until the release.
   *
   * When the drag begins, the tool finishes what it is drawing, as it does
   * for the commands of the Image menu, except for an open polygon and a
   * curve that is still being drawn. Measured in Windows 95 Paint: those
   * stay unfinished through the press, the drag and a change of size (the
   * polygon and the curve with each of the three handles), and the polygon
   * also after Esc and after the other button
   * during the drag; the next click adds a side to the polygon, the next
   * drag bends the curve, and choosing another tool ends them. See
   * resizeWithShape() for what the steps hold and what Undo, Repeat and Esc
   * do afterwards, and cancelPictureDrag() for the other button. An open
   * box for a text stays open with its text but loses the keys, see
   * releasePictureHandle(). No box is selected when the drag begins: the
   * handles do not show then, see the style of paint-handle. Measured as
   * well: the Shift and the Ctrl key change nothing, held throughout, only
   * at the press or only at the release.
   */
  private showPictureSize(position: Point): void {
    const drag = this.pictureDrag;
    const { canvas, magnifierSize } = this.drawingContext;
    if (!drag || !canvas) {
      return;
    }

    // Measured in Windows 95 Paint: an open box for a text stays open, see
    // releasePictureHandle().
    if (!drag.size && !this.drawingContext.text.active) {
      this.endText();
      if (!KEPT_SHAPE_TOOLS.has(this.drawingContext.tool)) {
        finishDrawing(this.drawingContext);
        // The tool has finished, and the pointer is not the tool's while
        // the handle is held: what the tool shows under the pointer, like
        // the shape of the brush, goes.
        clearContext(this.drawingContext.previewContext);
      }
    }
    drag.size = getResizedPictureSize(
      drag.handle,
      { width: canvas.width, height: canvas.height },
      position,
      magnifierSize,
    );
    this.dispatchEvent(
      new CustomEvent('coordinate', { bubbles: true, composed: true }),
    );
    dispatchAreaSizeEvent(drag.size.width, drag.size.height, this);
    this.requestUpdate();
  }

  /**
   * Takes the press of a finger on the picture's area, see pressTouch(),
   * and returns whether it belongs to a pan of the view. A second finger
   * takes back what the first one is doing, as the other mouse button
   * does, or as Esc does where the other button would leave it as it is. A
   * finger that comes down while a mouse or a pen holds the picture is
   * left as it is.
   *
   * As after the other mouse button, the shortcuts of the menus do nothing
   * while the fingers are down only if the first finger had begun
   * something. Two fingers in the field of an open box for a text also
   * select in it, as the field hears of them itself.
   */
  private pressTouchPan(event: PointerEvent): boolean {
    const isHeld = this.pointerDown || !!this.pictureDrag;
    const isOtherPointerHeld = isHeld && this.touches.touches.length === 0;
    if (event.pointerType !== 'touch' || isOtherPointerHeld) {
      return false;
    }

    const { clientX: x, clientY: y, isPrimary, pointerId } = event;
    const { magnifierSize } = this.drawingContext;
    const point = { x, y };
    const step = pressTouch(
      this.touches,
      pointerId,
      point,
      isPrimary,
      magnifierSize,
    );
    this.touches = step.state;
    // A pan does not throw away the text of a box next to which the first
    // finger was pressed: the application's own rule for touch input.
    if (step.cancel && this.textEnd) {
      this.endText();
    } else if (step.cancel && isHeld) {
      const keepsDrag = this.tool?.keepsDragOnOtherButton?.();
      this.cancel(keepsDrag ? 'escape' : 'other-button', true);
    }
    if (step.handled) {
      event.preventDefault();
    }
    return step.handled;
  }

  /**
   * Takes the move of a finger, see moveTouch(), and returns whether it
   * belongs to the pan, which the tool does not hear of. The browser tells
   * of the moves of the two fingers one by one, so the view follows them
   * once per frame of the screen, from where both are then, see
   * moveTouchView(). The moves of a tool are not delayed.
   */
  private followTouchPan(event: PointerEvent): boolean {
    if (event.pointerType !== 'touch') {
      return false;
    }

    const { clientX: x, clientY: y, pointerId } = event;
    const step = moveTouch(this.touches, pointerId, { x, y });
    this.touches = step.state;
    if (step.state.pan && this.touchFrame === undefined) {
      this.touchFrame = requestAnimationFrame(() => this.moveTouchView());
    }
    return step.handled;
  }

  /**
   * Moves the view as the fingers that pan ask for in this frame, see
   * getTouchFrame(). A frame in which both fingers have moved and that
   * asks for a new zoom is followed by one more, also while the fingers
   * hold still, which shows the zoom if it asks for it too.
   */
  private moveTouchView(): void {
    this.touchFrame = undefined;
    const frame = getTouchFrame(this.touches);
    this.showTouchFrame(frame);
    if (frame.again) {
      this.touchFrame = requestAnimationFrame(() => this.moveTouchView());
    }
  }

  /**
   * Scrolls the view as far as the given frame asks for, as its scroll bars
   * do, and zooms it as the zoom levels of the View menu do.
   */
  private showTouchFrame({ state, scrollBy, zoom }: TouchFrame): void {
    this.touches = state;
    if (scrollBy) {
      this.scrollViewBy(scrollBy);
    }
    if (zoom) {
      this.zoomAt(zoom.zoom, zoom.midpoint);
    }
  }

  /**
   * Scrolls the view by the given pixels of the screen, also while it is
   * about to be scrolled once the picture shows in a new zoom.
   */
  private scrollViewBy({ x, y }: Point): void {
    const { magnifierSize } = this.drawingContext;
    if (this.pendingScroll) {
      this.pendingScroll = {
        x: this.pendingScroll.x + x / magnifierSize,
        y: this.pendingScroll.y + y / magnifierSize,
      };
    } else {
      this.scrollContainer?.scrollBy({ left: x, top: y });
    }
  }

  /**
   * Shows the picture in the given zoom as the zoom levels of the View menu
   * do, with the pixel of the picture at the given place of the window
   * where it is, as far as the picture can be scrolled.
   */
  private zoomAt(zoom: number, { x, y }: Point): void {
    const { canvas, magnifierSize } = this.drawingContext;
    const container = this.scrollContainer;
    if (!canvas || !container) {
      return;
    }

    // The scroll that a zoom just before has asked for counts, see
    // scrollViewBy(), and the picture lies where that puts it.
    const pending = this.pendingScroll;
    const now = { x: container.scrollLeft, y: container.scrollTop };
    const asked = pending
      ? { x: pending.x * magnifierSize, y: pending.y * magnifierSize }
      : now;
    const { left, top } = canvas.getBoundingClientRect();
    const scroll = getAnchoredScroll(
      asked,
      { x: x - left - now.x + asked.x, y: y - top - now.y + asked.y },
      magnifierSize,
      zoom,
    );
    scrollPictureTo(this.drawingContext, {
      x: scroll.x / zoom,
      y: scroll.y / zoom,
    });
    setMagnifierSize(this.drawingContext, zoom);
    updateContext(this);
  }

  /**
   * When one of the fingers that pan is lifted or cancelled, forgets the
   * next frame and moves the view now for what the fingers have done since
   * the last frame, see getLastTouchFrame(): a zoom that only one frame
   * has asked for is not shown, so a pinch whose distance is reached less
   * than a frame before the lift does not zoom, and a cancel never zooms.
   */
  private flushTouchFrame({ pointerId, type }: PointerEvent): void {
    if (this.touches.pan?.ids.includes(pointerId)) {
      this.stopTouchFrame();
      const isCancel = type === 'pointercancel';
      this.showTouchFrame(getLastTouchFrame(this.touches, isCancel));
    }
  }

  private stopTouchFrame(): void {
    if (this.touchFrame !== undefined) {
      cancelAnimationFrame(this.touchFrame);
      this.touchFrame = undefined;
    }
  }

  /**
   * Takes the release or the cancel of a finger, see releaseTouch(), and
   * returns whether it belongs to a pan. Once every finger of a pan is up,
   * the next finger uses the tool again.
   */
  private releaseTouchPan(event: PointerEvent): boolean {
    if (event.pointerType !== 'touch') {
      return false;
    }

    // The moves before the release count.
    this.flushTouchFrame(event);
    const step = releaseTouch(this.touches, event.pointerId);
    this.touches = step.state;
    if (step.done) {
      this.endCancel();
    }
    return step.handled;
  }

  private endCancel(): void {
    this.textBoxEnded = false;
    this.keptPressPosition = false;
    if (this.cancelled) {
      this.cancelled = false;
      this.updateCursor();
    }
  }

  /**
   * Cancels what the tool is doing, unless the key belongs to a dialog: one
   * that the key was pressed in, or one that lies in front of the picture
   * while the keys are elsewhere.
   */
  private onEscape(event: KeyboardEvent): void {
    const isInDialog = event
      .composedPath()
      .some(
        (target) =>
          target instanceof HTMLElement &&
          target.tagName.toLowerCase().startsWith('paint-dialog'),
      );
    // After a drag was cancelled, nothing is left to cancel until every
    // button is released. A key that is held down reports itself again and
    // again: it must not go on to let go of the box whose handle it has
    // just set free.
    if (isInDialog || isDialogOpen(this)) {
      return;
    }
    if (this.cancelled) {
      this.discardEndedTextBox();
      return;
    }
    // Measured in Windows 95 Paint: some drags go on, see
    // Tool.keepsDragOnEscape().
    if (this.pointerDown && this.tool?.keepsDragOnEscape?.(event.shiftKey)) {
      return;
    }
    // Measured in Windows 95 Paint: a further Esc ends the text once Esc
    // has taken back a drag of its frame, see TextArea.mayDiscardOnEscape().
    // A pan of two fingers that takes the drag back keeps the text, the
    // application's own rule for touch input.
    const tookFrameBack = this.textBoxHeld;
    const keptPress = this.keepsPressPosition();
    this.cancel();
    this.textBoxEnded ||= tookFrameBack;
    if (keptPress && this.touches.touches.length === 0) {
      this.dispatchHeldPressCancel();
    }
  }

  /**
   * Throws away the text of a box that has lost the keys, for a further Esc
   * while the button that dragged its frame is still held; the box with the
   * keys does that itself, see TextArea.mayDiscardOnEscape().
   *
   * Measured in Windows 95 Paint after Edit Colors closed with Esc (3 of 3
   * each): Esc takes back a drag of the frame or of a handle at once, and a
   * second Esc, the button still held, removes the box and its text and
   * hides the Fonts window; nothing is drawn at the release. The same
   * second Esc after the release, see cancel(). Read once: Enter ends the
   * drag of such a box, and Esc after the release removes the box and its
   * text and hides the Fonts window. Not measured: that Esc with the
   * button still held, which ends the text here as it does for the box
   * with the keys.
   */
  private discardEndedTextBox(): void {
    if (this.textBoxEnded) {
      this.textArea?.discardTextBox();
    }
  }

  /**
   * Ends the drag of the frame of an open box for a text, see
   * releaseTextBox(), for Enter that the box's field does not hear because
   * the box has lost the keys; with the keys, the field ends the drag
   * itself first.
   *
   * Measured in Windows 95 Paint after View Bitmap (1 of 1, with a run
   * without Enter to compare): Enter ends the drag, and a letter typed after
   * the release does not reach the box, which still has no keys. Measured
   * as well after Edit Colors closed with Esc (2 of 2 each): Ctrl+Enter,
   * Shift+Enter and Alt+Enter end the drag, and the box still has no keys
   * afterwards. A press on the frame takes the keys from the Fonts window,
   * see onPointerDown(), so Enter ends the drag from there as well.
   */
  private onEnter(event: KeyboardEvent): void {
    if (this.textBoxHeld) {
      event.preventDefault();
      this.releaseTextBox();
    }
  }

  /**
   * Returns whether the mouse button is down that the current drag was not
   * started with.
   */
  private isOtherButtonPressed({ buttons }: PointerEvent): boolean {
    const otherButton = this.previewColor === 'primary' ? 2 : 1;
    return (buttons & otherButton) !== 0;
  }

  /**
   * Remembers where the pointer is and tells the tools whether the Shift key
   * and the Ctrl key are held. Measured in Windows 95 Paint: the tools look
   * at the Shift key when the pointer moves or is released, not when the key
   * itself goes down or up. The Command key of a Mac counts as the Ctrl key,
   * as it does for the shortcuts of the menus.
   */
  private setLastPointerPosition({
    clientX,
    clientY,
    shiftKey = false,
    ctrlKey = false,
    metaKey = false,
  }: PointerPosition): void {
    ctrlKey ||= metaKey;
    this.lastPointerPosition = { clientX, clientY, shiftKey, ctrlKey };
    this.drawingContext.shiftKey = shiftKey;
    this.drawingContext.ctrlKey = ctrlKey;
  }

  /**
   * Returns whether the status bar keeps the position of the press while
   * the button is held, see Tool.keepsPressPosition().
   */
  private keepsPressPosition(): boolean {
    return this.pointerDown && !!this.tool?.keepsPressPosition?.();
  }

  /**
   * Shows the given position in the status bar. If the pointer is outside the
   * canvas, or the tool shows no position there, see Tool.hidesPosition(), the
   * position is removed from the status bar instead.
   */
  private dispatchCoordinates(
    x: number,
    y: number,
    screenPosition: Point,
  ): void {
    // Measured in Windows 95 Paint: over an open box for a text and over its
    // frame, the position does not change, nor while the box is moved or its
    // size is changed.
    if (this.textBoxHeld || this.isOverTextBox(x, y)) {
      return;
    }

    const { canvas } = this.drawingContext;
    const isShown =
      this.inCanvas &&
      !this.tool?.hidesPosition?.(x, y, this.drawingContext, screenPosition);
    const detail =
      isShown && canvas
        ? {
            x: Math.max(0, Math.min(canvas.width, x)),
            y: Math.max(0, Math.min(canvas.height, y)),
          }
        : undefined;
    this.dispatchEvent(
      new CustomEvent('coordinate', { detail, bubbles: true, composed: true }),
    );
  }

  onPointerEnter(): void {
    this.inCanvas = true;
    this.pointerPlace.move(true);
    this.updateCursor();
  }

  /**
   * Shows the pointer of the tool, or the one the tool asks for at the pixel
   * the pointer is over, see getPicturePointer().
   */
  private updateCursor(): void {
    const { canvas, tool } = this.drawingContext;
    if (!canvas) {
      return;
    }

    let toolCursor: string | undefined;
    if (this.pictureDrag) {
      // While a handle of the picture is held, its double arrow shows
      // wherever the pointer is.
      toolCursor = PICTURE_HANDLE_CURSORS[this.pictureDrag.handle];
    } else if (
      !this.cancelled &&
      this.lastPointerPosition &&
      this.tool?.getCursor
    ) {
      const { x, y } = this.getCoordinates(this.lastPointerPosition);
      const screenPosition = this.getScreenPosition(this.lastPointerPosition);
      toolCursor = this.tool.getCursor(
        x,
        y,
        this.drawingContext,
        screenPosition,
      );
    }
    const pointerState = {
      heldHandle: this.pictureDrag && toolCursor,
      cancelled: this.cancelled,
      menuBarActive: this.menuBarActive,
      spotPointer: toolCursor,
      toolPointer: tool.cursor,
    };
    canvas.style.cursor = getPicturePointer(pointerState);
    // While the frame of an open box for a text is held, its pointer shows
    // over the box as well, where the field of the text has its own.
    if (this.textBoxHeld && toolCursor) {
      this.textArea?.style.setProperty('--held-cursor', toolCursor);
    } else {
      this.textArea?.style.removeProperty('--held-cursor');
    }
    // The frame of a box at the edge of the picture lies next to the
    // picture, and a box may leave the picture altogether. The pointer
    // shows there as well what a press does.
    if (this.scrollContainer) {
      this.scrollContainer.style.cursor = getPictureMarginPointer(pointerState);
    }
    if (canvas.parentElement) {
      // The handles of the picture show their own pointer only if nothing
      // else decides it.
      canvas.parentElement.classList.toggle(
        'fixed-cursor',
        !showsHandlePointers(pointerState),
      );
    }
  }

  /**
   * Takes a press next to the picture for the selected box if it hits the
   * frame of the box: the frame reaches three pixels beyond the box, so a
   * part of it and of its handles lies next to the picture if the box lies
   * at its edge, and all of it after Select All.
   *
   * Measured in Windows 95 Paint: a box that lies partly or wholly outside
   * of the picture is taken hold of there like anywhere else. A press on a
   * handle stretches it, a press on the box or on the line of its frame
   * moves it, also back into the picture.
   */
  private onMarginPointerDown(event: PointerEvent): void {
    if (this.pressTouchPan(event)) {
      return;
    }

    // The middle button takes hold of nothing, see isIgnoredPress(), and
    // does not start the browser's scrolling of the picture's area. The
    // field of an open box for a text keeps its own events, so that a press
    // of the left button that follows puts the caret and selects there.
    if (isIgnoredPress(event)) {
      if (!this.isInTextBoxField(event)) {
        event.preventDefault();
      }
      return;
    }

    const handle = this.getPictureHandle(event);
    if (this.isOnFrameInMargin(event)) {
      this.onPointerDown(event);
    } else if (
      handle &&
      event.button === 0 &&
      !this.pointerDown &&
      !this.pictureDrag
    ) {
      // Measured in Windows 95 Paint: a handle takes hold in its three by
      // three pixels. The right button on a handle does nothing (one
      // reading). A handle that is held already stays with the pointer that
      // holds it.
      this.pressPictureHandle(handle, event);
    }
  }

  /**
   * The move that was last taken for a press, see
   * onPressDuringIgnoredButton(). The listener on the document hears it
   * afterwards and must not take it for a move.
   */
  private pressFromMove?: PointerEvent;

  /**
   * Takes a press of the left or the right button that arrives as a move,
   * while only buttons are held that the application ignores (the middle
   * one, the fourth or the fifth), for a press, on the picture or next to
   * it, see getPressDuringIgnoredButtonTarget().
   */
  private readonly onPressDuringIgnoredButton = (event: PointerEvent): void => {
    const target = getPressDuringIgnoredButtonTarget(event, {
      isDragging: this.pointerDown || !!this.pictureDrag,
      isOnPicture: event.target === this.drawingContext.canvas,
    });
    if (!target) {
      return;
    }

    this.pressFromMove = event;
    if (target === 'picture') {
      this.onPointerDown(event);
    } else {
      this.onMarginPointerDown(event);
    }
  };

  /**
   * Keeps the browser from showing its menu for a press of the right button
   * that belongs to the selected box, as it does on the picture, or that
   * hits a handle of the picture.
   */
  private onMarginContextMenu(event: MouseEvent): void {
    if (this.isOnFrameInMargin(event) || this.getPictureHandle(event)) {
      event.preventDefault();
    }
  }

  /**
   * Returns the handle of the picture that the pointer is on, if it is on
   * one of those that can be dragged: the element of the handle takes hold.
   */
  private getPictureHandle({ target }: Event): PictureHandle | undefined {
    return target instanceof HTMLElement
      ? toPictureHandle(target.dataset.handle)
      : undefined;
  }

  /**
   * Returns whether the pointer is next to the picture and on the frame of
   * the selected box.
   */
  private isOnFrameInMargin(event: MouseEvent): boolean {
    const { canvas, magnifierSize, selection } = this.drawingContext;
    // What happens on the picture arrives at the picture itself.
    if (!canvas || event.target === canvas) {
      return false;
    }

    // The frame of an open box for a text is taken hold of the same way.
    if (!selection) {
      return this.isOnTextBoxFrame(event);
    }

    const frame = getSelectionFrame(selection, magnifierSize);
    return !!hitSelectionFrame(frame, this.getScreenPosition(event));
  }

  /**
   * Opens the menu of a selection where the tool asks for it: the corner of
   * the menu lies on the first pixel of the screen of the given pixel of the
   * picture. Measured in Windows 95 Paint, also at 400 %: the menu does not
   * open at the pointer itself, but at the pixel of the picture under it.
   *
   * A menu that opens with the press takes the rest of the drag. Measured in
   * Windows 95 Paint: the other button pressed meanwhile changes nothing,
   * and the release chooses the entry it happens on, see paint-menu.
   */
  private openSelectionMenu({ point, onPress }: SelectionMenuRequest): void {
    const { canvas, magnifierSize } = this.drawingContext;
    if (!canvas) {
      return;
    }

    if (onPress) {
      this.pointerDown = false;
    }
    const { left, top } = canvas.getBoundingClientRect();
    this.dispatchEvent(
      new CustomEvent<Point>('open-context-menu', {
        detail: {
          x: left + point.x * magnifierSize,
          y: top + point.y * magnifierSize,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  onPointerLeave(event?: PointerEvent): void {
    this.inCanvas = false;
    this.pointerPlace.move(false);
    // A square that stays while the menu bar is active goes at its end, see
    // showKeptMark().
    if (!this.menuBarActive || !this.tool?.keepsMarkInMenuMode?.()) {
      this.toolCursor = undefined;
    }
    this.magnifierFrame = undefined;
    // The pointer that goes on to an open box for a text leaves the
    // position as it is, see dispatchCoordinates().
    const onTextBox =
      event && this.isOverTextBox(...this.getTextBoxPixel(event));
    const keepsPress =
      this.keepsPressPosition() || (this.cancelled && this.keptPressPosition);
    if (!onTextBox && !keepsPress) {
      this.dispatchEvent(
        new CustomEvent('coordinate', { bubbles: true, composed: true }),
      );
    }
  }

  /**
   * Ends the drag of the frame of an open box for a text where the box is
   * now, for Enter typed while the frame is held. Nothing follows the
   * pointer until every button is released.
   *
   * Measured in Windows 95 Paint: Enter ends the drag as a release would,
   * and Esc typed afterwards, the button still held, ends the text.
   */
  releaseTextBox(): void {
    if (this.textBoxHeld) {
      this.endTextBoxDrag(true);
      this.textBoxEnded = true;
    }
  }

  /**
   * Ends the drag of the frame of an open box for a text whose pointer the
   * browser has taken away, a touch that became a gesture of the browser,
   * for example. The box stays where it is, as after a release; the last
   * place the pointer was seen at counts, not the place of the event, which
   * may tell none.
   *
   * Not measured: a pointer is never taken away in Windows 95. Of the ways
   * a drag of the frame ends there, the release, Enter and the left button
   * let go first all leave the box where it is; only Esc puts it back,
   * which is a choice of the user. What other tools do with such a pointer
   * does not change.
   *
   * No release follows the cancel, so it also clears what a release would
   * clear when Esc or Enter has ended the drag before. Only the pointer that
   * pressed the frame counts.
   */
  private onTextBoxPointerCancel({ pointerId }: PointerEvent): void {
    if (pointerId !== this.textBoxPointer) {
      return;
    }

    this.textBoxPointer = undefined;
    this.endTextBoxDrag(false);
    this.endCancel();
  }

  /**
   * Ends the drag of the frame of an open box for a text where the box is
   * now. If a button is still held, nothing follows the pointer until it is
   * released.
   *
   * Measured in Windows 95 Paint: the release of the left button ends the
   * drag also while the right one is still held.
   */
  private endTextBoxDrag(isButtonHeld: boolean): void {
    const position = this.lastPointerPosition;
    if (!this.textBoxHeld || !position) {
      return;
    }

    const { x, y } = this.getCoordinates(position);
    this.tool?.onPointerUp?.(
      ...this.getToolEventArgs(x, y),
      this.getScreenPosition(position),
    );
    this.pointerDown = false;
    this.textBoxHeld = false;
    this.cancelled = isButtonHeld;
    this.updateCursor();
  }

  /**
   * Returns whether an event happens in the field of an open box for a
   * text, which handles its own presses.
   */
  private isInTextBoxField(event: Event): boolean {
    return !!this.textArea && event.composedPath().includes(this.textArea);
  }

  /**
   * Returns whether the pointer is on the frame of an open box for a text,
   * see hitTextBoxFrame().
   */
  private isOnTextBoxFrame(event: MouseEvent): boolean {
    const { magnifierSize, text } = this.drawingContext;
    const box = getOpenTextBox(text);
    return (
      !!box &&
      !!hitTextBoxFrame(box, magnifierSize, this.getScreenPosition(event))
    );
  }

  /**
   * Returns whether the given pixel of the picture lies in an open box for
   * a text or on its frame.
   */
  private isOverTextBox(x: number, y: number): boolean {
    const { magnifierSize, text } = this.drawingContext;
    const box = getOpenTextBox(text);
    if (!box) {
      return false;
    }

    const isInside =
      x >= box.x &&
      x < box.x + box.width &&
      y >= box.y &&
      y < box.y + box.height;
    const screen = { x: x * magnifierSize, y: y * magnifierSize };
    return isInside || !!hitTextBoxFrame(box, magnifierSize, screen);
  }

  /**
   * Returns the pixel of the picture under the pointer, as arguments for
   * isOverTextBox().
   */
  private getTextBoxPixel(event: PointerEvent): [number, number] {
    const { x, y } = this.getCoordinates(event);
    return [x, y];
  }

  /**
   * Returns where the pointer is on the screen, in pixels of the screen
   * counted from the upper left corner of the picture.
   */
  private getScreenPosition({ clientX, clientY }: PointerPosition): Point {
    if (!this.drawingContext.canvas) {
      throw new Error('Canvas not initialized yet.');
    }

    const { left, top } = this.drawingContext.canvas.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  }

  getCoordinates({ clientX, clientY }: PointerPosition): Point {
    if (!this.drawingContext.canvas) {
      throw new Error('Canvas not initialized yet.');
    }

    const { left, top } = this.drawingContext.canvas.getBoundingClientRect();
    const x = Math.floor((clientX - left) / this.drawingContext.magnifierSize);
    const y = Math.floor((clientY - top) / this.drawingContext.magnifierSize);
    return { x, y };
  }
}

/**
 * Gives a scroll bar, if it shows, the position and the sizes of the
 * picture along it.
 */
function updateScrollBar(
  bar: ScrollBar | undefined,
  { position, visible, content }: ScrollMetrics,
): void {
  if (bar) {
    bar.position = position;
    bar.visible = visible;
    bar.content = content;
  }
}

/**
 * Draws the given strokes of an outline, each of which inverts every second
 * pixel of what lies under it, see getInvertingStyle(). The pattern of two
 * by two pixels begins at an even column and row of the picture, unless the
 * given function says where it begins for a stroke.
 */
function renderInvertingStrokes(
  strokes: Box[],
  margin: number,
  getPhase: (stroke: Box) => Point = ({ x, y }) => ({
    x: getPatternPhase(x),
    y: getPatternPhase(y),
  }),
): TemplateResult {
  return html`${strokes.map(
    (stroke) =>
      html`<div
        class="outline-stroke"
        style="${inlineStyle(getInvertingStyle(stroke, margin, getPhase(stroke)))}"
      ></div>`,
  )}`;
}

/**
 * Returns the place and the size of an element that inverts every second
 * pixel of the given box of the screen, which lies the given number of
 * pixels of the screen after the upper left corner of the area the element
 * is drawn in. The pattern of two by two pixels is at the given phase at the
 * box's first column and row, see getPatternPhase().
 */
function getInvertingStyle(
  { x, y, width, height }: Box,
  margin: number,
  phase: Point,
): Record<string, string> {
  return {
    left: `${x + margin}px`,
    top: `${y + margin}px`,
    width: `${width}px`,
    height: `${height}px`,
    'background-position': `${-phase.x}px ${-phase.y}px`,
  };
}
