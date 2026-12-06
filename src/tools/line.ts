import { clearContext } from '../helpers/clear-context';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import { fillLine } from '../helpers/fill-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

export class LineTool implements Tool {
  private startPosition: Point = { x: 0, y: 0 };

  onPointerDown(
    x: number,
    y: number,
    { previewContext, context, element }: DrawingContext,
    color: ToolColor,
  ): void {
    if (previewContext && context) {
      this.startPosition = { x, y };
      previewContext.fillStyle = context.fillStyle = color.stroke.value;
      dispatchAreaEvent(this.startPosition, { x, y }, element, true);
    }
  }

  onPointerMove(
    x: number,
    y: number,
    { previewContext, canvas, element, lineWidth }: DrawingContext,
  ): void {
    if (canvas && previewContext) {
      this.drawLine(x, y, previewContext, previewContext, lineWidth);
      dispatchAreaEvent(this.startPosition, { x, y }, element, true);
    }
  }

  onPointerUp(
    x: number,
    y: number,
    { previewContext, context, canvas, element, lineWidth }: DrawingContext,
  ): void {
    if (previewContext && context && canvas) {
      this.drawLine(x, y, context, previewContext, lineWidth);
    }
    dispatchAreaEndEvent(element);
  }

  drawLine(
    x: number,
    y: number,
    targetContext: CanvasRenderingContext2D,
    previewContext: CanvasRenderingContext2D,
    lineWidth: number,
  ): void {
    clearContext(previewContext);
    fillLine(this.startPosition, { x, y }, lineWidth, targetContext);
  }
}
