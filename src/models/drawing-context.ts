import type { BarPlace } from '../helpers/floating-bars';
import type { History } from '../helpers/history';
import type { ThumbnailDock } from '../helpers/thumbnail-dock';
import type { Brush } from './brush';
import type { FillStyle } from './fill-style';
import type { Point } from './point';
import type { Box, Selection } from './selection';
import type { Size } from './size';
import type { TextContext } from './text-context';
import type { ToolDefinition } from './tool-definition';

/**
 * Counts the saves of one picture: how many have been started, how many of
 * them have not ended yet, and the number of the latest one that has ended,
 * counted from 1. A save tells by them whether another save of the picture
 * overlapped it or ended before it, see savePicture().
 */
export interface DocumentSaves {
  started: number;
  inFlight: number;
  finished: number;
}

/**
 * The drawing context is the central state of the application.
 */
export interface DrawingContext {
  /**
   * Contains the line width used by the Line, Curve, Rectangle, Polygon,
   * Ellipse, and Rounded Rectangle tools.
   */
  lineWidth: number;

  /**
   * Contains the size of the Pencil tool. It is one pixel unless the plus key
   * has changed it: the tool box offers no sizes for the Pencil.
   */
  pencilSize: number;

  /**
   * Contains the size of the Eraser/Color Eraser tool.
   */
  eraserSize: number;

  /**
   * Contains the selected magnifier size. This is used to scale the canvas.
   */
  magnifierSize: number;

  /**
   * Contains the previously selected magnifier size. This is used by the
   * Magnifier tool to preview the area the user will zoom into.
   */
  previousMagnifierSize: number;

  /*
   * Defines if the grid should be shown. Only applied when the zoom level is
   * greater than or equal to 400%.
   */
  showGrid: boolean;

  /**
   * Contains the size of the Airbrush tool.
   */
  airbrushSize: number;

  /**
   * Contains the currently selected primary and secondary colors. Measured
   * in Windows 95 Paint: there is no third one; Ctrl with a click on a
   * colour chooses it as a plain click does.
   */
  colors: { primary: string; secondary: string };

  /**
   * Whether the picture is black and white (Image > Attributes). Everything
   * that is filled then takes the pattern of its color, and thin lines are
   * black or white {@see fillWithPatterns}.
   */
  blackAndWhite: boolean;

  /**
   * Contains the colors of the color palette in hex (e.g., #abcdef).
   */
  palette: string[];

  /**
   * The 16 custom colors of Options > Edit Colors, row by row.
   *
   * Measured in Windows 95 Paint: they are white at first, survive OK,
   * Cancel and File > New, and are white again after a restart of Paint;
   * Save Colors does not write them. Not measured: whether Paint keeps
   * them anywhere else; here they last as long as the page.
   */
  customColors: string[];

  /**
   * Contains the index of the last clicked color in the palette.
   */
  selectedPaletteIndex: number;

  /**
   * Contains the hovered color when the Pick Color is used.
   */
  previewColor: string | null;

  /**
   * Determines if selections or text boxes should select opaque or transparent
   * areas.
   */
  drawOpaque: boolean;

  /**
   * Contains the currently selected brush used by the Brush tool.
   */
  brush: Brush;

  /**
   * Contains the currently selected fill style.
   */
  fillStyle: FillStyle;

  /**
   * Contains the currently selected tool.
   */
  tool: ToolDefinition;

  /**
   * Contains the previously selected editing tool. Paint switches back to this
   * tool after using the Pick Color tool, or when the Text tool is not
   * available (i.e., the user has zoomed in).
   */
  previousEditingTool: ToolDefinition;

  /**
   * Whether the Shift key was held when the pointer was last pressed, moved
   * or released on the canvas. With the key held, the Line, Curve and Polygon
   * tools keep their lines straight, and the Rectangle, Ellipse and Rounded
   * Rectangle tools draw shapes that are as wide as high.
   */
  shiftKey: boolean;

  /**
   * Whether the Ctrl key, or the Command key of a Mac, was held when the
   * pointer was last pressed, moved or released on the canvas. With the key
   * held, the Select tool drags a copy of the selected box.
   */
  ctrlKey: boolean;

  /**
   * The last press of the left button that began inside a selected or floating
   * box: whether the Shift key was held, see SelectTool. It lasts as long as
   * the application: a change of the tool, Undo, Image > Clear Image and
   * File > New leave it as it is, and it is clear when the application starts
   * (one reading). File > Open leaves it as it is as well (one reading
   * with it set, one with it clear).
   * It is an object of its own, so that the press can change it while a copy
   * of the drawing context is on its way to the application.
   */
  boxPress: { shift: boolean };

  /**
   * The rectangle of the last box lifted off the picture, see
   * liftSelection(). Measured in Windows 95 Paint: File > New leaves it as it
   * is, see keepStaleHole(). Not measured: File > Open, a change of the tool
   * and a new selection, which leave it as it is here; an Undo of the lift
   * itself, which leaves it as well; a rectangle that lies wholly or partly
   * outside of a picture made smaller since, where Del records a step that
   * changes nothing that shows or only the part inside; the application
   * taken off the page and put back, which keeps it here. It lasts as long
   * as the application, and it is an object of its own for the same reason
   * as boxPress.
   */
  lastLift: { box?: Box };

  /**
   * Contains information about the current selection, if present.
   */
  selection: Selection | null;

  /**
   * Contains view-related information
   */
  view: {
    /**
     * Determines if the status bar is visible.
     */
    statusBar: boolean;
    /**
     * Determines if the color bar is visible.
     */
    colorBox: boolean;
    /**
     * Determines if the tool box is visible.
     */
    toolBox: boolean;
    /**
     * Determines if the text toolbar is visible. This property is set to true
     * if text editing is active, and the user has the text toolbar enabled.
     * {@see TextContext}
     */
    textToolbar: boolean;
    /**
     * Determines if the thumbnail is turned on. It shows only while the
     * picture is enlarged {@see isThumbnailShown}.
     */
    thumbnail: boolean;
    /**
     * Where the thumbnail window was and how large it was when it was
     * hidden, in pixels of the page, if it has shown before.
     */
    thumbnailWindow?: Box;
    /**
     * Where the thumbnail window is docked and how large it is there, while
     * it is docked {@see ThumbnailDock}. It stays docked while it is hidden.
     */
    thumbnailDock?: ThumbnailDock;
    /**
     * Where the tool box is: docked or floating {@see BarPlace}. It stays
     * there while the tool box is hidden.
     */
    toolBoxPlace: BarPlace;
    /**
     * Where the color box is: docked or floating {@see BarPlace}. It stays
     * there while the color box is hidden.
     */
    colorBoxPlace: BarPlace;
  };

  /**
   * Contains the document context.
   */
  document: {
    /**
     * Contains the title of the currently opened document.
     */
    title: string;
    /**
     * Determines if the document has unsaved changes.
     */
    dirty: boolean;
    /**
     * How many times the picture has been marked changed: raised by every
     * write of true to dirty. A save compares it from before reading the
     * picture with after writing the file.
     */
    readonly changes?: number;
    /**
     * The saves of the picture, see DocumentSaves.
     */
    saves?: DocumentSaves;
    /**
     * Raised each time another picture takes the document's place, by File >
     * New and File > Open, see replaceDocument().
     */
    generation?: number;
    /**
     * Determines if the application is closing on the user's request. The
     * user has been asked about unsaved changes then, so the browser must not
     * ask again.
     */
    closing?: boolean;
    /**
     * Contains the document's {@see FileSystemFileHandle} to overwrite its file on
     * the local file system. Requires support for the Local File System Access
     * API on the user's target platform.
     */
    handle?: FileSystemFileHandle;
  };

  /**
   * Contains the text context.
   */
  text: TextContext;

  /**
   * Contains the history (i.e., undo and redo stack).
   */
  history: History | null;

  /**
   * Contains an element used for dispatching updates when the drawing context
   * changes and there's no direct reference to another element
   * {@see updateContext}. It is the canvas, which also tells whether a mouse
   * button is held in the picture {@see isPointerHeld}, whether the pointer
   * is over the picture {@see isPointerOverPicture} and how far the
   * picture is scrolled, in pixels of the picture and of the screen
   * {@see getScrollPosition} {@see getScrollOffset}, and how large the area
   * is that shows it (viewSize, in pixels of the screen), which ends a text
   * that is being typed, which tells whether the frame of its box is held,
   * lets go of it and tells whether Enter has done so (holdsTextBox,
   * releaseTextBox, endedTextBoxDrag), whether a button is held next to the
   * box (endsTextBox), which cancels what the tool is doing (cancel), and
   * which forgets the tool that was
   * chosen when a command chooses another one {@see chooseSelectTool}.
   */
  element:
    | (HTMLElement & {
        drawingContext: DrawingContext;
        isPointerHeld?: boolean;
        isPointerOverPicture?: boolean;
        scrollPosition?: Point;
        scrollOffset?: Point;
        viewSize?: Size;
        endText?: () => void;
        holdsTextBox?: boolean;
        endsTextBox?: boolean;
        cancel?: () => void;
        holdsTypedText?: boolean;
        holdsDeletedText?: boolean;
        releaseTextBox?: () => void;
        endedTextBoxDrag?: boolean;
        forgetTool?: () => void;
      })
    | null;

  /**
   * Contains a reference to the preview canvas.
   */
  previewCanvas: HTMLCanvasElement | null;

  /**
   * Contains a reference to the preview 2D context.
   */
  previewContext: CanvasRenderingContext2D | null;

  /**
   * Contains a reference to the main canvas.
   */
  canvas: HTMLCanvasElement | null;

  /**
   * Contains a reference to the main 2D context.
   */
  context: CanvasRenderingContext2D | null;
}
