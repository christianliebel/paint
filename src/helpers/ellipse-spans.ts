/**
 * A horizontal run of pixels within one row. Both ends are inclusive.
 */
export interface Span {
  left: number;
  right: number;
}

/**
 * The width of the outline that Windows 95 Paint uses internally to draw an
 * ellipse without an outline.
 */
const SOLID_LINE_WIDTH = 2;

/**
 * Returns the outline of an ellipse as Windows 95 Paint draws it into a box of
 * the given size: for each row from top to bottom, the runs of pixels to
 * paint. Coordinates are relative to the top-left corner of the box.
 *
 * The result reproduces the original pixel by pixel; it is checked against
 * shapes measured in Windows 95. Nothing is drawn into a box that is less than
 * two pixels wide or high.
 *
 * The corner size limits the width and the height of the ellipse itself. In a
 * larger box, the ellipse is stretched in the middle, which is how Windows 95
 * Paint draws a rounded rectangle.
 */
export function getEllipseOutline(
  width: number,
  height: number,
  lineWidth: number,
  cornerSize = Infinity,
): Span[][] {
  if (lineWidth > 1) {
    return getWideEllipse(width, height, lineWidth, cornerSize).map(
      ({ outline }) => outline,
    );
  }

  // A thin outline consists of all pixels of the ellipse that have a neighbor
  // above, below, left or right that is not part of it.
  const rows = getThinEllipseRows(width, height, cornerSize);
  return rows.map((row, y) => {
    const interior = getThinInterior(rows, y);
    return interior
      ? [
          { left: row.left, right: interior.left - 1 },
          { left: interior.right + 1, right: row.right },
        ]
      : [row];
  });
}

/**
 * Returns the area enclosed by the outline of an ellipse, which Windows 95
 * Paint fills if the shape is drawn with both an outline and a filling.
 */
export function getEllipseInterior(
  width: number,
  height: number,
  lineWidth: number,
  cornerSize = Infinity,
): Span[][] {
  if (lineWidth > 1) {
    return getWideEllipse(width, height, lineWidth, cornerSize).map(
      ({ interior }) => interior,
    );
  }

  const rows = getThinEllipseRows(width, height, cornerSize);
  return rows.map((_, y) => {
    const interior = getThinInterior(rows, y);
    return interior ? [interior] : [];
  });
}

/**
 * Returns the ellipse that Windows 95 Paint draws without an outline. It
 * consists of an outline that is two pixels wide and its interior.
 */
export function getSolidEllipse(
  width: number,
  height: number,
  cornerSize = Infinity,
): Span[][] {
  return getWideEllipse(width, height, SOLID_LINE_WIDTH, cornerSize).map(
    ({ outline, interior }) => {
      const spans = [...outline, ...interior];
      return spans.length
        ? [
            {
              left: Math.min(...spans.map(({ left }) => left)),
              right: Math.max(...spans.map(({ right }) => right)),
            },
          ]
        : [];
    },
  );
}

/**
 * Returns the outline and the interior of an ellipse whose outline is wider
 * than one pixel, row by row.
 *
 * A wide outline grows inwards. It lies between two ellipses, the inner one
 * (the hole) being smaller by the line width on each side, as is its corner
 * size. Windows 95 paints each row from the left end of the outer ellipse to
 * the left end of the hole and between the right ends of the two. The latter
 * also applies to the few rows in which the hole reaches further right than
 * the outer ellipse.
 */
function getWideEllipse(
  width: number,
  height: number,
  lineWidth: number,
  cornerSize: number,
): { outline: Span[]; interior: Span[] }[] {
  const hole = getHoleRows(
    width - 2 * lineWidth,
    height - 2 * lineWidth,
    cornerSize - 2 * lineWidth,
  );
  return getEdgeRows(width, height, cornerSize).map((outer, y) => {
    const inner = hole[y - lineWidth];
    if (!outer) {
      return { outline: [], interior: [] };
    }
    if (!inner) {
      return { outline: [outer], interior: [] };
    }

    const innerLeft = inner.left + lineWidth;
    const innerRight = inner.right + lineWidth;
    const outline = [
      { left: outer.left, right: innerLeft - 1 },
      {
        left: Math.min(outer.right, innerRight) + 1,
        right: Math.max(outer.right, innerRight),
      },
    ].filter(isNotEmpty);
    const interior = [
      { left: innerLeft, right: Math.min(outer.right, innerRight) },
    ].filter(isNotEmpty);
    return { outline, interior };
  });
}

function isNotEmpty({ left, right }: Span): boolean {
  return left <= right;
}

/**
 * Returns the hole of a wide outline. An outline that is at least as wide as
 * half the corner size leaves no ellipse for the corners of its hole. The hole
 * is a plain rectangle then.
 */
function getHoleRows(
  width: number,
  height: number,
  cornerSize: number,
): (Span | undefined)[] {
  if (cornerSize > 0) {
    return getEdgeRows(width, height, cornerSize);
  }

  return width > 0 && height > 0
    ? new Array<Span>(height).fill({ left: 0, right: width - 1 })
    : [];
}

/**
 * Returns the ellipse that forms the outer and the inner edge of a wide
 * outline: at most one run of pixels per row.
 *
 * It is the ellipse of the thin outline with a few deviations: Windows 95
 * omits single pixels at the top and bottom, and the right ends of some rows
 * in the lower half.
 */
function getEdgeRows(
  width: number,
  height: number,
  cornerSize: number,
): (Span | undefined)[] {
  if (width < 2 || height < 2) {
    return [];
  }

  // Only the ellipse counts for the deviations, not the box it is stretched to.
  const ellipseWidth = Math.min(width, cornerSize);
  const ellipseHeight = Math.min(height, cornerSize);
  const a = Math.floor((ellipseWidth - 1) / 2);
  const b = Math.floor((ellipseHeight - 1) / 2);
  const halfWidths = getHalfWidths(a, b);
  const isHeightOdd = ellipseHeight % 2 === 1;
  // The tips are the rows that are farthest from the middle row. They consist
  // of a single pixel, or of two if the middle column is doubled.
  const hasTips = a > 0 && halfWidths[b] === 0;
  const hasPointedTips = hasTips && ellipseWidth % 2 === 1;

  // In the lower half, the right ends of the rows do not mirror the left ones.
  let rightHalfWidths = halfWidths;
  if (hasPointedTips) {
    rightHalfWidths = getLaggingHalfWidths(halfWidths, isHeightOdd);
  } else if (isHeightOdd) {
    rightHalfWidths = getClippedHalfWidths(halfWidths);
  }

  const rows = mirrorRows(width, height, halfWidths, rightHalfWidths);
  if (hasPointedTips) {
    // A tip of one pixel is omitted at the top. (At the bottom, it is already
    // gone as the right end lags behind.)
    rows[0] = undefined;
  } else if (hasTips && isHeightOdd) {
    // A tip of two pixels is omitted at the bottom if the height is odd.
    rows[height - 1] = undefined;
  }
  return rows;
}

/**
 * Returns the rows of a shape from the half-widths of its rows, which are given
 * by distance from the middle row. The rows of the upper half mirror those of
 * the lower half, except that the right ends in the lower half have half-widths
 * of their own.
 *
 * The half-widths describe an ellipse with the semi-axes a and b. If the box
 * is larger than that ellipse, the ellipse is stretched in the middle: its
 * left and right half move apart, and so do its upper and lower half, with
 * the middle row repeated in between.
 */
function mirrorRows(
  width: number,
  height: number,
  halfWidths: number[],
  lowerRightHalfWidths: number[],
): (Span | undefined)[] {
  const a = halfWidths[0];
  const b = halfWidths.length - 1;
  const rows: (Span | undefined)[] = [];
  for (let y = 0; y < height; y++) {
    const isLowerHalf = y > b;
    const distance = Math.max(isLowerHalf ? y - (height - 1 - b) : b - y, 0);
    const rightHalfWidths = isLowerHalf ? lowerRightHalfWidths : halfWidths;
    const left = a - halfWidths[distance];
    const right = width - 1 - a + rightHalfWidths[distance];
    rows.push(left <= right ? { left, right } : undefined);
  }
  return rows;
}

/**
 * Returns the right half-widths of the lower half for shapes with a tip of one
 * pixel: The right end lags one pixel behind, from the tip up to the rows of
 * full width (or up to the middle of them if the height is even).
 */
function getLaggingHalfWidths(
  halfWidths: number[],
  isHeightOdd: boolean,
): number[] {
  const fullRows = halfWidths.filter(
    (halfWidth) => halfWidth === halfWidths[0],
  ).length;
  const first = isHeightOdd ? fullRows : Math.ceil(fullRows / 2);
  return halfWidths.map((halfWidth, distance) =>
    distance < first ? halfWidth : halfWidth - 1,
  );
}

/**
 * Returns the right half-widths of the lower half for shapes of odd height
 * without a tip of one pixel: In the first row below the middle whose right
 * part of the outline is longer than one pixel, only the leftmost pixel of
 * that part remains.
 */
function getClippedHalfWidths(halfWidths: number[]): number[] {
  const rightHalfWidths = [...halfWidths];
  for (let distance = 1; distance < halfWidths.length; distance++) {
    // The outline of a row begins one pixel beyond the next row's end. Below
    // the last row, there is nothing, so its outline begins in the middle.
    const innermost = (halfWidths[distance + 1] ?? -1) + 1;
    if (halfWidths[distance] > innermost) {
      rightHalfWidths[distance] = innermost;
      break;
    }
  }
  return rightHalfWidths;
}

/**
 * Returns the ellipse that is enclosed by, and includes, the thin outline: one
 * run of pixels per row.
 */
function getThinEllipseRows(
  width: number,
  height: number,
  cornerSize: number,
): Span[] {
  if (width < 2 || height < 2) {
    return [];
  }

  // An ellipse of even size is the next smaller odd one whose middle column or
  // row is doubled, so only odd sizes with whole semi-axes need to be computed.
  // An ellipse that is stretched to a larger box works the same way: its
  // middle column or row is repeated.
  const a = Math.floor((Math.min(width, cornerSize) - 1) / 2);
  const b = Math.floor((Math.min(height, cornerSize) - 1) / 2);
  const halfWidths = getHalfWidths(a, b);

  const rows: Span[] = [];
  for (let y = 0; y < height; y++) {
    const distance = Math.max(y <= b ? b - y : y - (height - 1 - b), 0);
    const left = a - halfWidths[distance];
    rows.push({ left, right: width - 1 - left });
  }
  return rows;
}

/**
 * Returns the pixels of the given row that are surrounded by other pixels of
 * the ellipse on all four sides.
 */
function getThinInterior(rows: Span[], y: number): Span | undefined {
  const above = rows[y - 1];
  const below = rows[y + 1];
  if (!above || !below) {
    return undefined;
  }

  const left = Math.max(rows[y].left + 1, above.left, below.left);
  const right = Math.min(rows[y].right - 1, above.right, below.right);
  return left <= right ? { left, right } : undefined;
}

/**
 * Returns, for each distance from the middle row, how far the ellipse with the
 * semi-axes a and b extends to the left and right of the middle column.
 */
function getHalfWidths(a: number, b: number): number[] {
  // The walk starts at the tip of the longer axis.
  const transposed = a > b;
  const points = walkQuadrant(Math.min(a, b), Math.max(a, b));

  const halfWidths = new Array<number>(b + 1).fill(0);
  for (const point of points) {
    const [x, y] = transposed ? [point[1], point[0]] : point;
    halfWidths[y] = Math.max(halfWidths[y], x);
  }

  // Rows closer to the middle are at least as wide as rows further away.
  for (let y = b - 1; y >= 0; y--) {
    halfWidths[y] = Math.max(halfWidths[y], halfWidths[y + 1]);
  }
  return halfWidths;
}

/**
 * Walks a quarter of the ellipse with the given semi-axes from the tip of the
 * longer one to the tip of the shorter one and returns the visited points. In
 * these points, x runs along the shorter axis and y along the longer one.
 *
 * This is the midpoint algorithm with the decision variables multiplied by
 * four to stay in whole numbers. The first phase advances x by one per step
 * and decides whether y drops. It ends when the curve gets steeper than 45
 * degrees. A step that only advances x and ends on or beyond that threshold
 * is taken only if the second phase would go on diagonally from there. The
 * second phase advances y by one per step and decides whether x grows.
 */
function walkQuadrant(shortAxis: number, longAxis: number): [number, number][] {
  const a2 = shortAxis * shortAxis;
  const b2 = longAxis * longAxis;
  let x = 0;
  let y = longAxis;
  const points: [number, number][] = [[x, y]];

  let decision = 4 * b2 - 4 * a2 * longAxis + a2;
  while (y > 0 && x < shortAxis && b2 * x < a2 * y) {
    if (decision < 0) {
      if (
        b2 * (x + 1) >= a2 * y &&
        getSecondPhaseDecision(a2, b2, x + 1, y) >= 0
      ) {
        break;
      }
      decision += 4 * b2 * (2 * x + 3);
    } else {
      decision += 4 * (b2 * (2 * x + 3) + a2 * (2 - 2 * y));
      y--;
    }
    x++;
    points.push([x, y]);
  }

  decision = getSecondPhaseDecision(a2, b2, x, y);
  while (y > 0) {
    if (decision < 0) {
      decision += 4 * (b2 * (2 * x + 2) + a2 * (3 - 2 * y));
      x++;
    } else {
      decision += 4 * a2 * (3 - 2 * y);
    }
    y--;
    points.push([x, y]);
  }

  // The walk ends at the tip of the shorter axis.
  points.push([shortAxis, 0]);
  return points;
}

/**
 * Returns the decision variable of the second phase at the given point: four
 * times the value of the ellipse equation halfway between the two pixels the
 * next row could continue with. If it is negative, x grows.
 */
function getSecondPhaseDecision(
  a2: number,
  b2: number,
  x: number,
  y: number,
): number {
  return 4 * b2 * (x * x + x) + b2 + 4 * a2 * (y - 1) * (y - 1) - 4 * a2 * b2;
}
