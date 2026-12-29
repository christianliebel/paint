import { getStoredThumbnail } from '../helpers/stored-thumbnail';
import { getStoredThumbnailShown } from '../helpers/show-thumbnail';
import { getStoredBars } from '../helpers/stored-bars';
import type { DrawingContext } from '../models/drawing-context';
import { PENCIL } from '../tools/all';
import {
  DEFAULT_COLORS,
  DEFAULT_CUSTOM_COLORS,
  DEFAULT_PALETTE,
} from './colors';
import { createDocument } from './document';
import { DEFAULT_MAGNIFIER_SIZE } from './magnifier-sizes';

/**
 * Returns the drawing context an application starts with. Every application
 * on a page gets one of its own: the parts of a drawing context (its colors,
 * view, document, text and so on) are changed in place, and two applications
 * that shared them would show each other's picture, text and settings.
 */
export function createDrawingContext(): DrawingContext {
  return {
    lineWidth: 1,
    colors: { ...DEFAULT_COLORS },
    blackAndWhite: false,
    palette: [...DEFAULT_PALETTE],
    customColors: [...DEFAULT_CUSTOM_COLORS],
    selectedPaletteIndex: 0,
    previewColor: null,
    // Measured in Windows 95 Paint: Draw Opaque is off after every start,
    // also in a fresh installation; it is not kept from the last time Paint
    // ran (the restarts of many runs). File > New leaves it as it is.
    drawOpaque: false,
    pencilSize: 1,
    eraserSize: 8,
    magnifierSize: 1,
    previousMagnifierSize: DEFAULT_MAGNIFIER_SIZE,
    showGrid: false,
    brush: {
      type: 'circle',
      size: 4,
    },
    airbrushSize: 9,
    fillStyle: {
      stroke: true,
      fill: false,
    },
    tool: PENCIL,
    previousEditingTool: PENCIL,
    shiftKey: false,
    ctrlKey: false,
    boxPress: { shift: false },
    lastLift: {},
    selection: null,
    view: {
      statusBar: true,
      textToolbar: false,
      thumbnail: getStoredThumbnailShown(),
      ...getStoredThumbnail(),
      ...getStoredBars(),
    },
    document: createDocument(),
    text: {
      active: false,
      font: 'Arial',
      size: 12,
      showToolbar: true,
      bold: false,
      italic: false,
      underline: false,
    },
    element: null,
    previewCanvas: null,
    previewContext: null,
    canvas: null,
    context: null,
    history: null,
  };
}

/**
 * The drawing context of an element until its application gives it its own.
 */
export const DRAWING_CONTEXT: DrawingContext = createDrawingContext();
