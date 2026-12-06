import type { Tool } from './tool';

/**
 * The sizes that tools draw with: the line width, which the Line and Curve
 * tools and the shape tools share, and the sizes of the Pencil, of the Brush,
 * of the Eraser and of the Airbrush.
 */
export type ToolSize =
  'line-width' | 'pencil' | 'brush' | 'eraser' | 'airbrush';

/**
 * Contains all information about a tool in the tool box.
 */
export interface ToolDefinition {
  /**
   * Contains the tool's tooltip when hovered over in the tool box.
   */
  tooltip: string;
  /**
   * Contains the help text shown in the status bar.
   */
  helpText: string;
  /**
   * Contains the position of the tool's icon in the tools' background image.
   */
  imagePosition: string;
  /**
   * Contains the actual {@see Tool} instance for this tool.
   */
  instance?: Tool;
  /**
   * Defines the cursor to show.
   */
  cursor?: string;
  /**
   * Names the size that the plus and the minus key of the numeric keypad
   * change while this tool is selected, if it has one.
   */
  size?: ToolSize;
}
