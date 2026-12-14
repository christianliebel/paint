import { FIRST_BAR_PLACES } from '../helpers/floating-bars';
import { getStoredThumbnailShown } from '../helpers/show-thumbnail';
import type { DrawingContext } from '../models/drawing-context';
import { PENCIL } from '../tools/all';
import { DEFAULT_COLORS, DEFAULT_PALETTE } from './colors';
import { DEFAULT_MAGNIFIER_SIZE } from './magnifier-sizes';

export const DRAWING_CONTEXT: DrawingContext = {
  lineWidth: 1,
  colors: { ...DEFAULT_COLORS },
  blackAndWhite: false,
  palette: [...DEFAULT_PALETTE],
  selectedPaletteIndex: 0,
  previewColor: null,
  drawOpaque: true,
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
  selection: null,
  view: {
    statusBar: true,
    colorBox: true,
    toolBox: true,
    textToolbar: false,
    thumbnail: getStoredThumbnailShown(),
    toolBoxPlace: FIRST_BAR_PLACES.toolBox,
    colorBoxPlace: FIRST_BAR_PLACES.colorBox,
  },
  document: {
    title: 'untitled',
    dirty: false,
  },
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
