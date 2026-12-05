import type { DrawingContext } from './drawing-context';
import type { Point } from './point';

/**
 * Contains the colors to be used by this tool.
 */
export interface ToolColor {
  /**
   * Contains the stroke color's key and value.
   */
  stroke: { key: 'primary' | 'secondary'; value: string };
  /**
   * Contains the fill color's key and value.
   */
  fill: { key: 'primary' | 'secondary'; value: string };
}

export interface Tool {
  onPointerHover?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
  ): void;
  /**
   * The last argument is where the pointer is on the screen, in pixels of the
   * screen. Unlike x and y, the pixel of the picture, it tells presses apart
   * that hit the same pixel of a magnified picture.
   */
  onPointerDown?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
    screenPosition?: Point,
  ): void;
  onPointerMove?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
  ): void;
  /**
   * Returns false if the release has left the picture as it was, so that it
   * is not recorded as a step that can be undone.
   */
  onPointerUp?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
  ): boolean | void;
  /**
   * Returns whether the tool is in the middle of a shape that it can still
   * finish or discard.
   */
  isDrawing?(): boolean;
  /**
   * Finishes what the tool is still drawing. Called when another tool is
   * chosen or before the picture is replaced. Returns whether the tool has
   * changed the picture.
   */
  onFinish?(drawingContext: DrawingContext): boolean;
  /**
   * Discards what the tool is still drawing. Returns whether there was
   * anything to discard.
   */
  onCancel?(drawingContext: DrawingContext): boolean;
}
