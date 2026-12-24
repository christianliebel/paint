import type { ToolDefinition } from '../models/tool-definition';
import { Airbrush } from './airbrush';
import { PickTool } from './pick';
import { PolygonTool } from './polygon';
import { PencilTool } from './pencil';
import { FillTool } from './fill';
import { BrushTool } from './brush';
import { CurveTool } from './curve';
import { RectangleTool } from './rectangle';
import { RoundedRectangleTool } from './rounded-rectangle';
import { LineTool } from './line';
import { SelectTool } from './select';
import { FreeFormSelectTool } from './free-form-select';
import { EraserTool } from './eraser';
import { EllipseTool } from './ellipse';
import { TextTool } from './text';
import { MagnifierTool } from './magnifier';
import { POINTERS } from '../helpers/pointers';

export const FREE_FORM_SELECT: ToolDefinition = {
  tooltip: 'Free-Form Select',
  helpText: 'Selects a free-form part of the picture to move, copy, or edit.',
  imagePosition: '0 0',
  instance: new FreeFormSelectTool(),
  cursor: POINTERS.cross,
};

export const SELECT: ToolDefinition = {
  tooltip: 'Select',
  helpText: 'Selects a rectangular part of the picture to move, copy, or edit.',
  imagePosition: '-16px 0',
  instance: new SelectTool(),
  cursor: POINTERS.cross,
};

export const ERASER: ToolDefinition = {
  tooltip: 'Eraser/Color Eraser',
  helpText: 'Erases a portion of the picture, using the selected eraser shape.',
  imagePosition: '-32px 0',
  instance: new EraserTool(),
  cursor: 'none',
  size: 'eraser',
};

export const FILL: ToolDefinition = {
  tooltip: 'Fill With Color',
  helpText: 'Fills an area with the current drawing color.',
  imagePosition: '-48px 0',
  instance: new FillTool(),
  cursor: POINTERS.fill,
};

export const PICK_COLOR: ToolDefinition = {
  tooltip: 'Pick Color',
  helpText: 'Picks up a color from the picture for drawing.',
  imagePosition: '-64px 0',
  instance: new PickTool(),
  cursor: POINTERS.pipette,
};

export const MAGNIFIER: ToolDefinition = {
  tooltip: 'Magnifier',
  helpText: 'Changes the magnification.',
  imagePosition: '-80px 0',
  instance: new MagnifierTool(),
  cursor: POINTERS.magnifier,
};

export const PENCIL: ToolDefinition = {
  tooltip: 'Pencil',
  helpText: 'Draws a free-form line one pixel wide.',
  imagePosition: '-96px 0',
  instance: new PencilTool(),
  cursor: POINTERS.pencil,
  size: 'pencil',
};

export const BRUSH: ToolDefinition = {
  tooltip: 'Brush',
  helpText: 'Draws using a brush with the selected shape and size.',
  imagePosition: '-112px 0',
  instance: new BrushTool(),
  cursor: POINTERS.dottedCross,
  size: 'brush',
};

export const AIRBRUSH: ToolDefinition = {
  tooltip: 'Airbrush',
  helpText: 'Draws using an airbrush of the selected size.',
  imagePosition: '-128px 0',
  instance: new Airbrush(),
  size: 'airbrush',
  cursor: POINTERS.airbrush,
};

export const TEXT: ToolDefinition = {
  tooltip: 'Text',
  helpText: 'Inserts text into the picture.',
  imagePosition: '-144px 0',
  instance: new TextTool(),
  cursor: POINTERS.cross,
};

export const LINE: ToolDefinition = {
  tooltip: 'Line',
  helpText: 'Draws a straight line with the selected line width.',
  imagePosition: '-160px 0',
  instance: new LineTool(),
  cursor: POINTERS.cross,
  size: 'line-width',
};

export const CURVE: ToolDefinition = {
  tooltip: 'Curve',
  helpText: 'Draws a curved line with the selected line width.',
  imagePosition: '-176px 0',
  instance: new CurveTool(),
  cursor: POINTERS.cross,
  size: 'line-width',
};

export const RECTANGLE: ToolDefinition = {
  tooltip: 'Rectangle',
  helpText: 'Draws a rectangle with the selected fill style.',
  imagePosition: '-192px 0',
  instance: new RectangleTool(),
  cursor: POINTERS.cross,
  size: 'line-width',
};

export const POLYGON: ToolDefinition = {
  tooltip: 'Polygon',
  helpText: 'Draws a polygon with the selected fill style.',
  imagePosition: '-208px 0',
  instance: new PolygonTool(),
  cursor: POINTERS.cross,
  size: 'line-width',
};

export const ELLIPSE: ToolDefinition = {
  tooltip: 'Ellipse',
  helpText: 'Draws an ellipse with the selected fill style.',
  imagePosition: '-224px 0',
  instance: new EllipseTool(),
  cursor: POINTERS.cross,
  size: 'line-width',
};

export const ROUNDED_RECTANGLE: ToolDefinition = {
  tooltip: 'Rounded Rectangle',
  helpText: 'Draws a rounded rectangle with the selected fill style.',
  imagePosition: '-240px 0',
  instance: new RoundedRectangleTool(),
  cursor: POINTERS.cross,
  size: 'line-width',
};

export const tools: ToolDefinition[] = [
  FREE_FORM_SELECT,
  SELECT,
  ERASER,
  FILL,
  PICK_COLOR,
  MAGNIFIER,
  PENCIL,
  BRUSH,
  AIRBRUSH,
  TEXT,
  LINE,
  CURVE,
  RECTANGLE,
  POLYGON,
  ELLIPSE,
  ROUNDED_RECTANGLE,
];

/**
 * Returns whether Pick Color and the Magnifier go back to the given tool once
 * they have been used.
 *
 * Measured in Windows 95 Paint: they go back to the tool that was chosen
 * before them, but never to a selection tool, to the Text tool or to one of
 * themselves. Such a tool is skipped, back to the tool before it.
 */
export function isEditingTool(tool: ToolDefinition): boolean {
  return ![FREE_FORM_SELECT, SELECT, TEXT, PICK_COLOR, MAGNIFIER].includes(
    tool,
  );
}
