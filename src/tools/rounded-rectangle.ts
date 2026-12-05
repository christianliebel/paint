import { EllipseTool } from './ellipse';

/**
 * Draws rounded rectangles. In Windows 95 Paint, a rounded rectangle is an
 * ellipse of at most 18 by 18 pixels that is stretched to the dragged box, so
 * its four quarters become the corners.
 */
export class RoundedRectangleTool extends EllipseTool {
  protected override readonly cornerSize = 18;
}
