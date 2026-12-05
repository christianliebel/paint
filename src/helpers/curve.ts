import type { Point } from '../models/point';
import { getLinePoints } from './line-points';
import { getWideLine, type PixelBlock } from './wide-line';

/**
 * A cubic Bézier curve: its start, its two control points and its end.
 */
type Cubic = [Point, Point, Point, Point];

/**
 * How far a control point of a piece of the curve may be off the middle
 * between its two neighbors, in pixels, for the piece to be drawn as a
 * straight line. Measured in Windows 95: pieces up to 170/512 are drawn
 * straight, pieces from 171/512 are halved.
 */
const FLATNESS = 1 / 3;

/**
 * Returns the pixels of a curve as the Curve tool of Windows 95 Paint draws
 * it.
 *
 * The curve leads from the start of the line to its end. Without a bend it is
 * the line itself. With one bend, both control points of the curve lie on that
 * bend; a second bend moves the second control point.
 *
 * Windows 95 halves the curve until every piece is nearly straight and draws
 * each piece as a line between its rounded ends. A piece that is one pixel
 * wide is the line of the Line tool without its last pixel, so the curve does
 * not reach the pixel of its end. Wider pieces are drawn with a square pen,
 * like the sides of a polygon, and do cover both of their ends. The result is
 * checked against curves measured in Windows 95 with the line widths 1 to 5,
 * the ones the tool box offers. For wider lines, Windows 95 uses a round pen,
 * which is not reproduced here yet.
 */
export function getCurve(
  start: Point,
  end: Point,
  bends: Point[],
  lineWidth: number,
): PixelBlock[] {
  const [first = start, second = first] = bends;
  const corners =
    bends.length > 0 ? getCorners([start, first, second, end]) : [start, end];

  const blocks: PixelBlock[] = [];
  for (let index = 1; index < corners.length; index++) {
    blocks.push(...getPiece(corners[index - 1], corners[index], lineWidth));
  }
  return blocks;
}

/**
 * Returns the straight piece between two corners of the curve.
 */
function getPiece(from: Point, to: Point, lineWidth: number): PixelBlock[] {
  if (lineWidth > 1) {
    return getWideLine(from, to, lineWidth, 'square');
  }

  return getLinePoints(from, to)
    .filter(({ x, y }) => x !== to.x || y !== to.y)
    .map((point) => ({ ...point, width: 1, height: 1 }));
}

/**
 * Returns the corners of the straight pieces the curve is drawn with, from
 * its start to its end.
 */
function getCorners(curve: Cubic): Point[] {
  if (isFlat(curve)) {
    return [round(curve[0]), round(curve[3])];
  }

  const [firstHalf, secondHalf] = halve(curve);
  return [...getCorners(firstHalf).slice(0, -1), ...getCorners(secondHalf)];
}

/**
 * Returns whether the curve is straight enough to be drawn as a line. The
 * measure is how far each control point is off the middle between its two
 * neighbors, horizontally and vertically. It shrinks to a quarter with every
 * halving, so the halving comes to an end.
 */
function isFlat([start, first, second, end]: Cubic): boolean {
  return (
    Math.max(
      Math.abs(start.x - 2 * first.x + second.x),
      Math.abs(start.y - 2 * first.y + second.y),
      Math.abs(first.x - 2 * second.x + end.x),
      Math.abs(first.y - 2 * second.y + end.y),
    ) <=
    2 * FLATNESS
  );
}

/**
 * Splits the curve in the middle into two curves of the same kind.
 */
function halve([start, first, second, end]: Cubic): [Cubic, Cubic] {
  const startSide = getMiddle(start, first);
  const between = getMiddle(first, second);
  const endSide = getMiddle(second, end);
  const firstControl = getMiddle(startSide, between);
  const secondControl = getMiddle(between, endSide);
  const middle = getMiddle(firstControl, secondControl);
  return [
    [start, startSide, firstControl, middle],
    [middle, secondControl, endSide, end],
  ];
}

function getMiddle(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Rounds to the nearest pixel; an exact half is rounded up.
 */
function round({ x, y }: Point): Point {
  return { x: Math.floor(x + 0.5), y: Math.floor(y + 0.5) };
}
