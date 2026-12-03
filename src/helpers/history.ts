import type { DrawingContext } from '../models/drawing-context';
import { createLayer } from './create-layer';
import { updateContext } from './update-context';

const MAX_STACK_SIZE = 3;

interface CanvasHistoryEntry {
  height: number;
  width: number;
  imageData?: ImageData;
  layers?: LayerHistoryEntry[];
  activeLayerId?: string | null;
}

interface LayerHistoryEntry {
  id: string;
  name: string;
  visible: boolean;
  opacity: number;
  imageData: ImageData;
}

// TODO: Support all actions (skew, selection moves, …)
export class History {
  private readonly stack: CanvasHistoryEntry[] = [];
  private stackPointer = -1;

  constructor(private readonly drawingContext: DrawingContext) {}

  clear(): void {
    this.stack.length = 0;
    this.stackPointer = -1;
  }

  resetToCurrent(drawingContext = this.getCurrentDrawingContext()): void {
    this.clear();

    const entry = this.captureCurrent(drawingContext);
    if (!entry) {
      return;
    }

    this.stack.push(entry);
    this.stackPointer = 0;
    drawingContext.document.dirty = false;
    updateContext(drawingContext.element, drawingContext);
  }

  commit(): void {
    const drawingContext = this.getCurrentDrawingContext();
    drawingContext.document.dirty = true;
    this.stack.splice(this.stackPointer + 1);

    if (this.stack.length === MAX_STACK_SIZE + 1) {
      this.stack.shift();
    }

    const entry = this.captureCurrent(drawingContext);
    if (entry) {
      const newLength = this.stack.push(entry);
      this.stackPointer = newLength - 1;
    }

    // TODO: An external component should do this.
    updateContext(drawingContext.element, drawingContext);
  }

  undo(): void {
    if (!this.canUndo()) {
      throw new Error('No actions to undo.');
    }

    this.stackPointer--;
    this.restoreEntry();
  }

  redo(): void {
    if (!this.canRedo()) {
      throw new Error('No actions to redo.');
    }

    this.stackPointer++;
    this.restoreEntry();
  }

  private restoreEntry(): void {
    const entry = this.stack[this.stackPointer];
    const drawingContext = this.getCurrentDrawingContext();
    const { canvas, previewCanvas } = drawingContext;
    if (canvas && previewCanvas) {
      canvas.height = previewCanvas.height = entry.height;
      canvas.width = previewCanvas.width = entry.width;
    }

    if (entry.layers && canvas && previewCanvas) {
      const existingLayers = new Map(
        (drawingContext.layers ?? []).map((layer) => [layer.id, layer]),
      );
      const restoredLayers = entry.layers.map((snapshot) => {
        const layer =
          existingLayers.get(snapshot.id) ??
          createLayer(snapshot.name, entry.width, entry.height, snapshot.id);
        layer.canvas.width = entry.width;
        layer.canvas.height = entry.height;
        layer.context.putImageData(snapshot.imageData, 0, 0);
        layer.name = snapshot.name;
        layer.visible = snapshot.visible;
        layer.opacity = snapshot.opacity;
        return layer;
      });
      drawingContext.layers = restoredLayers;
      drawingContext.activeLayerId =
        entry.activeLayerId ?? restoredLayers[0]?.id ?? null;
      drawingContext.context =
        restoredLayers.find(
          (layer) => layer.id === drawingContext.activeLayerId,
        )?.context ?? null;
    } else if (entry.imageData && canvas) {
      drawingContext.layers = null;
      drawingContext.activeLayerId = null;
      drawingContext.context =
        drawingContext.compositeContext ?? drawingContext.context;
      drawingContext.context?.putImageData(entry.imageData, 0, 0);
    }

    // TODO: An external component should do this.
    updateContext(drawingContext.element, drawingContext);
  }

  private captureCurrent(
    drawingContext: DrawingContext,
  ): CanvasHistoryEntry | undefined {
    const { canvas, context, layers, activeLayerId } = drawingContext;
    const width = canvas?.width ?? 0;
    const height = canvas?.height ?? 0;
    if (!width || !height) {
      return;
    }

    if (layers) {
      return {
        width,
        height,
        layers: layers.map((layer) => ({
          id: layer.id,
          name: layer.name,
          visible: layer.visible,
          opacity: layer.opacity,
          imageData: layer.context.getImageData(0, 0, width, height),
        })),
        activeLayerId,
      };
    }

    const imageData = context?.getImageData(0, 0, width, height);
    return imageData ? { width, height, imageData } : undefined;
  }

  private getCurrentDrawingContext(): DrawingContext {
    return (
      this.drawingContext.element?.drawingContext ?? this.drawingContext
    );
  }

  canUndo(): boolean {
    return this.stackPointer > 0;
  }

  canRedo(): boolean {
    return this.stackPointer >= 0 && this.stackPointer < this.stack.length - 1;
  }
}
