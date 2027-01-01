import type { PaintAppElement, Pixel } from '../support/commands';
import {
  BLACK,
  type Legend,
  RED,
  WHITE,
  boundingBox,
  countColor,
  cssToHex,
  decodeBox,
  decodeCounted,
  decodeRuns,
  fixtureLine,
  pixelAt,
  symbolRows,
  type SymbolPicture,
  withMargin,
} from '../support/pixels';
import { fixturePath, selectFillStyle, setSize } from '../support/paint';

/**
 * Where the strokes begin: far enough from the picture's edges for every
 * measured stroke that is used here.
 */
const START: Pixel = [40, 40];
const INK: Legend = { '#': BLACK, '.': WHITE };

/**
 * Expects the part of the picture that the given picture covers to show it.
 */
function expectPicture(picture: SymbolPicture, legend: Legend): void {
  cy.picture().symbols(picture, legend).should('equal', symbolRows(picture));
}

/**
 * A stroke measured in Windows 95 Paint, in the fixtures whose rows list runs
 * of pixels relative to the press: the steps are the jumps of the pointer.
 */
function expectStroke(
  tool: string,
  file: string,
  size: string,
  steps: Pixel[],
  legend: Legend = INK,
): void {
  cy.readFile(fixturePath(file)).then((text: string) => {
    const key = steps.map(([dx, dy]) => `${dx}x${dy}`).join('>');
    const [, , origin, rows] = fixtureLine(text, size, key);
    const [left, top] = origin.split(',').map(Number);
    const [x, y] = START;
    cy.selectTool(tool);
    cy.drag([START, ...steps.map(([dx, dy]): Pixel => [x + dx, y + dy])]);
    expectPicture(
      withMargin({ left: x + left, top: y + top, rows: decodeRuns(rows) }, 2),
      legend,
    );
  });
}

/**
 * A shape measured in Windows 95 Paint, dragged from the start by its size.
 */
function expectShape(
  tool: string,
  file: string,
  style: 'outline' | 'filled' | 'solid',
  size: [number, number],
): void {
  cy.readFile(fixturePath(file)).then((text: string) => {
    const [, , , rows] = fixtureLine(text, style, '1', size.join('x'));
    const [x, y] = START;
    cy.selectTool(tool);
    selectFillStyle(style);
    cy.drag([START, [x + size[0], y + size[1]]]);
    expectPicture(withMargin({ left: x, top: y, rows: decodeBox(rows) }, 2), {
      '#': BLACK,
      o: RED,
      '.': WHITE,
    });
  });
}

/**
 * Draws an open polygon of two sides, 100 black pixels, in a white picture
 * of 300 x 200 pixels, after the given steps in that picture.
 */
function drawOpenPolygon(before?: () => void): void {
  setSize(300, 200, 'OK');
  before?.();
  cy.selectTool('Polygon');
  cy.drag([
    [40, 40],
    [100, 40],
  ]);
  cy.clickPixel([100, 80]);
}

/**
 * Expects the picture to have the given size.
 */
function expectSize(width: number, height: number): void {
  cy.picture().should(($picture) => {
    expect($picture[0].width, 'width').to.equal(width);
    expect($picture[0].height, 'height').to.equal(height);
  });
}

/**
 * Expects the given number of black pixels in the picture or on the
 * preview canvas above it, within the given size.
 */
function expectBlack(
  canvas: 'picture' | 'preview',
  width: number,
  height: number,
  count: number,
): void {
  const subject =
    canvas === 'picture'
      ? cy.picture()
      : cy.paintApp().find('paint-canvas').find('canvas.preview');
  subject
    .pixels(0, 0, width, height)
    .should((area) => expect(countColor(area, BLACK)).to.equal(count));
}

/**
 * Presses the corner handle of the picture, drags it by 10 pixels to the
 * right and down, runs the given steps while it is held there and then
 * releases it.
 */
function holdCornerHandle(
  whileHeld: (handle: Cypress.Chainable<JQuery>, x: number, y: number) => void,
): void {
  cy.paintApp()
    .find('paint-handle[data-handle="corner"]')
    .then(($handle) => {
      const { left, top } = $handle[0].getBoundingClientRect();
      const [x, y] = [left + 2, top + 2];
      cy.wrap($handle).pointerAt('down', x, y);
      cy.wrap($handle).pointerAt('move', x + 10, y + 10);
      whileHeld(cy.wrap($handle), x + 10, y + 10);
      cy.wrap($handle).pointerAt('up', x + 10, y + 10);
    });
}

describe('Drawing', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('draws a Pencil stroke like Windows 95 Paint', () => {
    expectStroke('Pencil', 'win95-pencil.txt', '1', [[-20, -14]]);
  });

  it('draws a Line like Windows 95 Paint', () => {
    expectStroke('Line', 'win95-line.txt', '1', [[10, -3]]);
  });

  it('draws a Line of the line width chosen below the tool box', () => {
    cy.selectTool('Line');
    cy.paintApp()
      .find('paint-tool-line-width')
      .find('li')
      .filter((_, item) => item.querySelector('div')?.style.height === '3px')
      .click();
    cy.paintApp().its('0.drawingContext.lineWidth').should('equal', 3);
    expectStroke('Line', 'win95-line-wide.txt', '3', [[6, -2]]);
  });

  it('draws a round Brush stroke like Windows 95 Paint', () => {
    expectStroke('Brush', 'win95-brush-circle.txt', '4', [[-10, -6]]);
  });

  it('erases with the secondary colour like Windows 95 Paint', () => {
    cy.chooseColor('#FF0000', 'right');
    expectStroke('Eraser/Color Eraser', 'win95-eraser.txt', '8', [[-10, -6]], {
      '#': RED,
      '.': WHITE,
    });
  });

  (['outline', 'filled', 'solid'] as const).forEach((style) => {
    it(`draws a Rectangle with the fill style "${style}"`, () => {
      cy.chooseColor('#FF0000', 'right');
      expectShape(
        'Rectangle',
        'win95-rectangle-' + style + '.txt',
        style,
        [12, 9],
      );
    });
  });

  it('draws an Ellipse and a Rounded Rectangle like Windows 95 Paint', () => {
    expectShape('Ellipse', 'win95-ellipse-outline.txt', 'outline', [12, 9]);
    // A white picture again for the second shape.
    cy.menu('Image', 'Clear Image');
    expectShape(
      'Rounded Rectangle',
      'win95-rounded-rectangle-outline.txt',
      'outline',
      [20, 12],
    );
  });

  it('draws a Polygon like Windows 95 Paint', () => {
    cy.readFile(fixturePath('win95-polygon.txt')).then((text: string) => {
      const [, , corners, origin, rows] = fixtureLine(
        text,
        'outline',
        '1',
        '0,0;30,10;0,20;10,10',
      );
      const [x, y] = START;
      const points = corners.split(';').map((corner): Pixel => {
        const [dx, dy] = corner.split(',').map(Number);
        return [x + dx, y + dy];
      });
      const [left, top] = origin.split(',').map(Number);
      cy.selectTool('Polygon');
      cy.drag([points[0], points[1]]);
      points.slice(2).forEach((point) => cy.clickPixel(point));
      // The second click on the last corner within the double-click time
      // closes the polygon.
      cy.clickPixel(points[points.length - 1], { delay: 100 });
      expectPicture(
        withMargin(
          { left: x + left, top: y + top, rows: decodeCounted(rows) },
          2,
        ),
        INK,
      );
    });
  });

  it('keeps a Polygon open while the picture gets another size', () => {
    drawOpenPolygon();
    cy.paintApp().find('paint-handle[data-handle="corner"]').dragBy(10, 10);
    expectSize(311, 211);
    // Measured in Windows 95 Paint: the next click adds a third side, and
    // choosing another tool closes the polygon.
    cy.clickPixel([150, 150]);
    cy.selectTool('Pencil');
    expectBlack('picture', 311, 211, 279);
  });

  it('leaves an open Polygon as it is after a release of a handle at the old size', () => {
    drawOpenPolygon();
    cy.paintApp().find('paint-handle[data-handle="corner"]').dragBy(0, 0);
    // Measured in Windows 95 Paint: no step, and the polygon stays open
    // with its sides on the preview canvas; the next click adds a side.
    expectSize(300, 200);
    expectBlack('picture', 300, 200, 0);
    cy.clickPixel([150, 150]);
    cy.selectTool('Pencil');
    expectBlack('picture', 300, 200, 279);
  });

  it('gives back the picture with the open Polygon by Undo after a new size', () => {
    drawOpenPolygon();
    cy.paintApp().find('paint-handle[data-handle="corner"]').dragBy(10, 10);
    // Measured in Windows 95 Paint: with the pointer on the handle, off the
    // picture, the first Undo closes the polygon as a step and takes that
    // back, which changes nothing that shows; Repeat brings the polygon
    // back closed. The next Undo gives back the old size with the sides.
    cy.pressKeys('Ctrl+Z');
    expectBlack('picture', 311, 211, 100);
    cy.pressKeys('F4');
    expectBlack('picture', 311, 211, 160);
    cy.pressKeys('Ctrl+Z');
    cy.pressKeys('Ctrl+Z');
    expectSize(300, 200);
    expectBlack('picture', 300, 200, 100);
    // The polygon is closed: a click adds no side.
    cy.clickPixel([150, 150]);
    expectBlack('picture', 300, 200, 100);
  });

  (['Esc', 'the other button'] as const).forEach((cancel) => {
    it(`keeps a Polygon open after ${cancel} during the drag of a handle of the picture`, () => {
      drawOpenPolygon();
      holdCornerHandle((handle, x, y) => {
        if (cancel === 'Esc') {
          cy.pressKeys('Escape');
        } else {
          handle.pointerAt('move', x, y, { button: 2, buttons: 3 });
        }
        // Measured in Windows 95 Paint: the other button takes the sides
        // off the screen at once, Esc leaves them.
        expectBlack('preview', 300, 200, cancel === 'Esc' ? 100 : 0);
      });
      expectSize(300, 200);
      // Measured in Windows 95 Paint: the polygon stays open; the next
      // click draws its sides with the new one, and choosing another tool
      // closes it.
      cy.clickPixel([150, 150]);
      expectBlack('preview', 300, 200, 170);
      cy.selectTool('Pencil');
      expectBlack('picture', 300, 200, 279);
    });
  });

  it('gives back the sides that a new Polygon took off the screen at the other button during the drag of a handle', () => {
    drawOpenPolygon(() => {
      cy.selectTool('Pencil');
      cy.clickPixel([30, 30]);
    });
    // Undo with the pointer over the picture takes the dot back and leaves
    // the sides on the screen; a step afterwards holds them, and the press
    // of a new polygon takes them off it.
    cy.picture().hover();
    cy.pressKeys('Ctrl+Z');
    cy.selectTool('Pencil');
    cy.clickPixel([20, 20]);
    cy.selectTool('Polygon');
    cy.drag([
      [150, 100],
      [250, 100],
    ]);
    expectBlack('picture', 300, 200, 1);
    holdCornerHandle((handle, x, y) =>
      handle.pointerAt('move', x, y, { button: 2, buttons: 3 }),
    );
    // Measured in Windows 95 Paint: they come back, and they are part of
    // the picture then: the Undo of the dot leaves them.
    expectBlack('picture', 300, 200, 101);
    cy.selectTool('Pencil');
    cy.pressKeys('Ctrl+Z');
    cy.pressKeys('Ctrl+Z');
    expectBlack('picture', 300, 200, 100);
  });

  it('takes the shape of the Brush off the screen while a handle of the picture is dragged', () => {
    setSize(300, 200, 'OK');
    cy.selectTool('Brush');
    cy.pointer('move', [150, 100]);
    cy.paintApp()
      .find('paint-canvas')
      .find('canvas.preview')
      .pixels(0, 0, 300, 200)
      .should((area) => expect(countColor(area, BLACK)).to.be.greaterThan(0));
    holdCornerHandle(() => expectBlack('preview', 300, 200, 0));
  });

  it('keeps an open box for a text through a drag of a handle of the picture', () => {
    setSize(300, 200, 'OK');
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .type('abc', { scrollBehavior: false });
    holdCornerHandle(() => {
      cy.paintApp()
        .find('paint-text-area')
        .should('not.have.css', 'display', 'none');
      expectBlack('picture', 300, 200, 0);
    });
    expectSize(312, 212);
    // Measured in Windows 95 Paint: the box stays open with its text, but
    // the keys are no longer its own and no caret shows; Ctrl+Z still
    // takes its last letter, and a click into the box gives the keys back.
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .should('have.value', 'abc')
      .should(($field) =>
        expect(
          ($field[0].getRootNode() as ShadowRoot).activeElement,
        ).not.to.equal($field[0]),
      );
    cy.paintApp()
      .find('paint-text-area')
      .find('.caret')
      .should('have.attr', 'hidden');
    cy.pressKeys('Ctrl+Z');
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .should('have.value', 'ab')
      .click(30, 10, { scrollBehavior: false })
      .should(($field) =>
        expect(($field[0].getRootNode() as ShadowRoot).activeElement).to.equal(
          $field[0],
        ),
      );
    // A click beside the box draws the text, and the change of size is a
    // step of its own before the text's.
    cy.clickPixel([250, 180]);
    cy.picture()
      .pixels(20, 20, 120, 40)
      .should((area) => expect(countColor(area, BLACK)).to.be.greaterThan(10));
    // A browser takes the focus from the field that no longer shows, but
    // not always before the next event made up here.
    cy.paintApp()
      .find('paint-text-area')
      .should('have.css', 'display', 'none')
      .find('textarea')
      .then(($field) => $field[0].blur());
    cy.pressKeys('Ctrl+Z');
    expectSize(312, 212);
    expectBlack('picture', 312, 212, 0);
    cy.pressKeys('Ctrl+Z');
    expectSize(300, 200);
  });

  // Measured in Windows 95 Paint (2 of 2): a box outside of the smaller
  // picture draws nothing, but its text is a step of its own.
  it('records a step for a text box outside of the smaller picture', () => {
    setSize(300, 200, 'OK');
    cy.selectTool('Text');
    cy.drag([
      [200, 140],
      [280, 180],
    ]);
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .type('Hi', { scrollBehavior: false });
    cy.paintApp().find('paint-handle[data-handle="corner"]').dragBy(-150, -100);
    expectSize(151, 101);
    cy.clickPixel([50, 70]);
    expectBlack('picture', 151, 101, 0);
    cy.paintApp()
      .find('paint-text-area')
      .should('have.css', 'display', 'none')
      .find('textarea')
      .then(($field) => $field[0].blur());
    cy.pressKeys('Ctrl+Z');
    expectSize(151, 101);
    cy.pressKeys('Ctrl+Z');
    expectSize(300, 200);
  });

  it('keeps a Curve unfinished while the picture gets another size', () => {
    setSize(300, 200, 'OK');
    cy.selectTool('Curve');
    cy.drag([
      [40, 40],
      [100, 40],
    ]);
    cy.paintApp().find('paint-handle[data-handle="corner"]').dragBy(10, 10);
    // Measured in Windows 95 Paint: the next two drags bend the curve, and
    // the line stays in the picture under it.
    cy.drag([
      [70, 40],
      [70, 70],
    ]);
    cy.drag([
      [90, 40],
      [90, 20],
    ]);
    expectBlack('picture', 311, 211, 118);
  });

  it('draws a Curve like Windows 95 Paint', () => {
    cy.readFile(fixturePath('win95-curve.txt')).then((text: string) => {
      const [, points, origin, rows] = fixtureLine(
        text,
        '1',
        '0,0;60,0;30,40;30,-40',
      );
      const [x, y] = START;
      const [start, end, ...bends] = points.split(';').map((point): Pixel => {
        const [dx, dy] = point.split(',').map(Number);
        return [x + dx, y + dy];
      });
      const [left, top] = origin.split(',').map(Number);
      cy.selectTool('Curve');
      cy.drag([start, end]);
      bends.forEach((bend) => cy.clickPixel(bend));
      expectPicture(
        withMargin(
          { left: x + left, top: y + top, rows: decodeCounted(rows) },
          2,
        ),
        INK,
      );
    });
  });

  it('fills the inside of a shape and nothing outside it', () => {
    expectShape('Rectangle', 'win95-rectangle-outline.txt', 'outline', [12, 9]);
    cy.chooseColor('#FF0000');
    cy.selectTool('Fill With Color');
    cy.clickPixel([START[0] + 5, START[1] + 4]);
    const inside = `#${'r'.repeat(10)}#`;
    expectPicture(
      withMargin(
        {
          left: START[0],
          top: START[1],
          rows: ['#'.repeat(12), ...Array(7).fill(inside), '#'.repeat(12)],
        },
        2,
      ),
      { '#': BLACK, r: RED, '.': WHITE },
    );
  });

  it('draws with the secondary colour by the right button and with a pen', () => {
    cy.chooseColor('#FF0000', 'right');
    cy.selectTool('Pencil');
    cy.drag(
      [
        [10, 10],
        [14, 10],
      ],
      { button: 'right' },
    );
    cy.drag(
      [
        [10, 12],
        [14, 12],
      ],
      { pointerType: 'pen' },
    );
    expectPicture(
      withMargin({ left: 10, top: 10, rows: ['rrrrr', '.....', '#####'] }, 1),
      { '#': BLACK, r: RED, '.': WHITE },
    );
  });

  it('picks a colour from the picture and goes back to the tool before', () => {
    cy.chooseColor('#FF0000');
    cy.selectTool('Pencil');
    cy.clickPixel([20, 20]);
    cy.chooseColor('#000000');
    cy.selectTool('Pick Color');
    cy.clickPixel([20, 20]);
    cy.paintApp().should(($app) => {
      const { drawingContext } = $app[0] as PaintAppElement;
      expect(cssToHex(drawingContext.colors.primary)).to.equal(RED);
      expect(drawingContext.tool.tooltip).to.equal('Pencil');
    });
    cy.selectTool('Pick Color');
    cy.clickPixel([20, 20], { button: 'right' });
    cy.paintApp()
      .its('0.drawingContext.colors.secondary')
      .should((color: string) => expect(cssToHex(color)).to.equal(RED));
  });

  /**
   * Takes the focus from the window, or hides the page.
   */
  function loseFocus(how: 'blur' | 'visibilitychange'): void {
    cy.window().then((win) => {
      if (how === 'visibilitychange') {
        Object.defineProperty(win.document, 'hidden', {
          configurable: true,
          get: () => true,
        });
        win.document.dispatchEvent(new win.Event('visibilitychange'));
      } else {
        win.dispatchEvent(new win.Event('blur'));
      }
    });
  }

  // Measured in Windows 95 Paint: another window that becomes active takes
  // back the drag that is held, as Esc does; moves and the release with the
  // button still held draw nothing. Pick Color held loses the last step and
  // picks nothing, as at Esc.
  for (const how of ['blur', 'visibilitychange'] as const) {
    it(`takes back a held Line when the window loses the focus (${how})`, () => {
      setSize(300, 200, 'OK');
      cy.selectTool('Line');
      cy.pointer('down', [20, 20]);
      cy.pointer('move', [80, 20]);
      expectBlack('preview', 300, 200, 61);
      loseFocus(how);
      expectBlack('preview', 300, 200, 0);
      cy.pointer('move', [100, 40]);
      cy.pointer('up', [100, 40]);
      expectBlack('preview', 300, 200, 0);
      expectBlack('picture', 300, 200, 0);
    });

    it(`loses the last step when the window loses the focus during Pick Color (${how})`, () => {
      setSize(300, 200, 'OK');
      cy.selectTool('Line');
      cy.drag([
        [20, 20],
        [80, 20],
      ]);
      cy.drag([
        [20, 40],
        [80, 40],
      ]);
      expectBlack('picture', 300, 200, 122);
      cy.chooseColor('#FF0000');
      cy.selectTool('Pick Color');
      cy.pointer('down', [50, 40]);
      loseFocus(how);
      cy.pointer('up', [50, 40]);
      expectBlack('picture', 300, 200, 61);
      cy.paintApp().should(($app) => {
        const { drawingContext } = $app[0] as PaintAppElement;
        expect(cssToHex(drawingContext.colors.primary)).to.equal(RED);
        expect(drawingContext.tool.tooltip).to.equal('Line');
      });
    });
  }

  it('sprays ten dots around the pointer with the Airbrush', () => {
    // The dots fall where Math.random says: a fixed sequence of ten values
    // puts every burst on the same ten pixels, however many bursts the
    // timer adds while the button is held.
    cy.window().then((win) => {
      let call = 0;
      cy.stub(win.Math, 'random').callsFake(() => (call++ % 10) / 10 + 0.05);
    });
    cy.selectTool('Airbrush');
    cy.clickPixel(START);
    cy.picture()
      .pixels(START[0] - 10, START[1] - 10, 21, 21)
      .should((area) => {
        expect(countColor(area, BLACK)).to.equal(10);
        const box = boundingBox(area);
        expect(box).to.be.an('object');
        // The default size sprays within 4 pixels of the pointer.
        expect(box?.left).to.be.gte(START[0] - 4);
        expect(box?.right).to.be.lte(START[0] + 4);
        expect(box?.top).to.be.gte(START[1] - 4);
        expect(box?.bottom).to.be.lte(START[1] + 4);
      });
  });

  it('undoes three steps, no fourth, and repeats one', () => {
    const dots: Pixel[] = [
      [10, 10],
      [20, 10],
      [30, 10],
      [40, 10],
    ];
    cy.selectTool('Pencil');
    dots.forEach((dot) => cy.clickPixel(dot));
    const expectDots = (count: number): void => {
      cy.picture()
        .pixels(0, 10, 50, 1)
        .should((area) => {
          dots.forEach(([x, y], index) =>
            expect(pixelAt(area, x, y), `dot ${index + 1}`).to.equal(
              index < count ? BLACK : WHITE,
            ),
          );
        });
    };
    expectDots(4);
    cy.pressKeys('Ctrl+Z');
    cy.pressKeys('Ctrl+Z');
    cy.pressKeys('Ctrl+Z');
    expectDots(1);
    cy.pressKeys('Ctrl+Z');
    expectDots(1);
    cy.pressKeys('F4');
    expectDots(2);
    // The same by the Edit menu.
    cy.menu('Edit', 'Undo');
    expectDots(1);
    cy.menu('Edit', 'Repeat');
    expectDots(2);
  });

  // Measured in Windows 95 Paint (every scene twice): marks A, B and C, two
  // open sides, Undo with the pointer over the picture (C goes, the sides
  // stay), mostly a Pencil dot recorded over the sides, then a step or a
  // press of the Polygon tool.
  describe('sides of a polygon that Undo left on the screen', () => {
    const marks: Pixel[] = [
      [10, 200],
      [20, 200],
      [30, 200],
    ];
    const dot: Pixel = [125, 110];

    /**
     * Expects that many black pixels where the open sides lie, the dot to
     * show or not, and that many of the marks.
     */
    function expectSides(sides: number, hasDot: boolean, count: number): void {
      cy.picture()
        .pixels(0, 0, 160, 210)
        .should((area) => {
          // The first side from (100, 50) to (150, 50), the second one down
          // to (150, 90) without its end pixel.
          const sidePixels = [...Array(51).keys()]
            .map((i): Pixel => [100 + i, 50])
            .concat([...Array(39).keys()].map((i): Pixel => [150, 51 + i]));
          const black = sidePixels.filter(
            ([x, y]) => pixelAt(area, x, y) === BLACK,
          ).length;
          expect(black, 'side pixels').to.equal(sides);
          expect(pixelAt(area, ...dot), 'dot').to.equal(hasDot ? BLACK : WHITE);
          marks.forEach(([x, y], index) =>
            expect(pixelAt(area, x, y), `mark ${index + 1}`).to.equal(
              index < count ? BLACK : WHITE,
            ),
          );
        });
    }

    /**
     * Expects the open sides to show or not, the dot to show or not, and
     * that many of the marks.
     */
    function expectHeld(sides: boolean, hasDot: boolean, count: number): void {
      expectSides(sides ? 90 : 0, hasDot, count);
    }

    /**
     * Presses the Polygon tool and moves the pointer: the sides that are not
     * part of the picture go.
     */
    function pressPolygon(): void {
      cy.selectTool('Polygon');
      cy.pointer('down', [60, 130]);
      cy.pointer('move', [90, 130]);
    }

    beforeEach(() => {
      cy.selectTool('Pencil');
      marks.forEach((mark) => cy.clickPixel(mark));
      cy.selectTool('Polygon');
      cy.drag([
        [100, 50],
        [150, 50],
      ]);
      cy.clickPixel([150, 90]);
      // Undo leaves the sides with the pointer over the picture.
      cy.picture().hover();
      cy.pressKeys('Ctrl+Z');
    });

    // Measured in Windows 95 Paint (2 of 2; part of the picture, 1 of 1).
    it('gives them back into the picture when Esc cancels the press of the Polygon tool, before a step holds them', () => {
      pressPolygon();
      expectHeld(false, false, 2);
      cy.pressKeys('Escape');
      cy.pointer('up', [90, 130]);
      expectHeld(true, false, 2);
      cy.pressKeys('Ctrl+Z');
      expectHeld(true, false, 1);
      cy.pressKeys('F4');
      expectHeld(true, false, 2);
      pressPolygon();
      expectHeld(true, false, 2);
    });

    describe('once a step has been recorded over them', () => {
      beforeEach(() => {
        cy.selectTool('Pencil');
        cy.clickPixel(dot);
        expectHeld(true, true, 2);
      });

      it('gives the sides back into the picture at Esc during the press', () => {
        pressPolygon();
        expectHeld(false, true, 2);
        cy.pressKeys('Escape');
        cy.pointer('up', [90, 130]);
        expectHeld(true, true, 2);
        pressPolygon();
        expectHeld(true, true, 2);
      });

      it('gives the sides back at Esc after the release, and Undo keeps them', () => {
        pressPolygon();
        expectHeld(false, true, 2);
        cy.pointer('up', [90, 130]);
        expectHeld(false, true, 2);
        cy.pressKeys('Escape');
        expectHeld(true, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, false, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, false, 1);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, false, 0);
        cy.pressKeys('F4');
        cy.pressKeys('F4');
        cy.pressKeys('F4');
        expectHeld(true, true, 2);
      });

      it('never gives the sides back once the polygon is closed', () => {
        pressPolygon();
        expectHeld(false, true, 2);
        cy.pointer('up', [90, 130]);
        cy.clickPixel([90, 180]);
        cy.clickPixel([60, 180]);
        // The second click within the double-click time closes the polygon.
        cy.clickPixel([60, 180], { delay: 100 });
        expectHeld(false, true, 2);
        cy.picture()
          .pixels(60, 130, 31, 51)
          .should((area) => {
            expect(pixelAt(area, 60, 130), 'closed polygon').to.equal(BLACK);
            expect(pixelAt(area, 90, 180), 'closed polygon').to.equal(BLACK);
          });
        cy.pressKeys('Ctrl+Z');
        expectHeld(false, true, 2);
        cy.picture()
          .pixels(60, 130, 1, 1)
          .should((area) => {
            expect(pixelAt(area, 60, 130), 'closed polygon').to.equal(WHITE);
          });
        cy.pressKeys('Ctrl+Z');
        expectHeld(false, false, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(false, false, 1);
      });

      it('makes the box of a Brush stroke across them part of the picture', () => {
        cy.selectTool('Brush');
        cy.drag([
          [120, 45],
          [120, 55],
        ]);
        pressPolygon();
        // x 112 to 128 of the first side.
        expectSides(17, true, 2);
        cy.pressKeys('Escape');
        expectHeld(true, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, true, 2);
      });

      it('wipes them for good at the press of the Rectangle tool', () => {
        cy.selectTool('Rectangle');
        cy.drag([
          [20, 120],
          [40, 140],
        ]);
        expectHeld(false, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(false, true, 2);
      });

      it('gives back the part in the box of an Ellipse across them at its Undo', () => {
        cy.selectTool('Ellipse');
        cy.drag([
          [110, 40],
          [130, 60],
        ]);
        cy.pressKeys('Ctrl+Z');
        // x 110 to 129 of the first side.
        expectSides(20, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectSides(20, false, 2);
        cy.pressKeys('F4');
        expectSides(20, true, 2);
      });

      it('makes only the part in the box of a text part of the picture', () => {
        cy.selectTool('Text');
        cy.drag([
          [140, 60],
          [160, 80],
        ]);
        // The box is in view. Scrolled to the top of the view, it would lie
        // under the Fonts window, which stays where it is.
        cy.paintApp()
          .find('paint-text-area')
          .find('textarea')
          .type('a', { scrollBehavior: false });
        cy.clickPixel([60, 150]);
        cy.selectTool('Pencil');
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, true, 2);
        pressPolygon();
        // y 60 to 79 of the second side.
        expectSides(20, true, 2);
      });

      it('takes them off the screen in the box of a Free-Form area, and makes the others part of the picture', () => {
        cy.selectTool('Free-Form Select');
        cy.drag([
          [115, 45],
          [135, 45],
          [135, 55],
          [115, 55],
        ]);
        // The box of the area and one column more.
        expectSides(66, true, 2);
        cy.drag([
          [125, 50],
          [125, 150],
        ]);
        cy.selectTool('Pencil');
        expectSides(66, true, 2);
        pressPolygon();
        expectSides(66, true, 2);
        cy.pressKeys('Escape');
        cy.pressKeys('Ctrl+Z');
        expectSides(66, true, 2);
      });

      it('makes the others part of the picture when a Free-Form area is let go of without a move', () => {
        cy.selectTool('Free-Form Select');
        cy.drag([
          [115, 45],
          [135, 45],
          [135, 55],
          [115, 55],
        ]);
        cy.clickPixel([60, 150]);
        cy.selectTool('Pencil');
        // The first Undo takes back the dot: the click is no step.
        cy.pressKeys('Ctrl+Z');
        expectSides(66, false, 2);
        pressPolygon();
        expectSides(66, false, 2);
      });

      it('gives back the part in the box of a Line across them at its Undo, one pixel wider', () => {
        cy.selectTool('Line');
        cy.drag([
          [110, 40],
          [130, 60],
        ]);
        // Only the line's own pixel on the first side.
        expectSides(1, true, 2);
        cy.pressKeys('Ctrl+Z');
        // x 109 to 131 of the first side.
        expectSides(23, true, 2);
      });

      it('makes all of them part of the picture when Esc cancels a Rectangle', () => {
        cy.selectTool('Rectangle');
        cy.pointer('down', [110, 40]);
        cy.pointer('move', [130, 60]);
        expectHeld(false, true, 2);
        cy.pressKeys('Escape');
        cy.pointer('up', [130, 60]);
        expectHeld(true, true, 2);
        pressPolygon();
        expectHeld(true, true, 2);
      });

      it('keeps them on the screen for a box without a text ended next to it, which is no step', () => {
        cy.selectTool('Text');
        cy.drag([
          [140, 60],
          [160, 80],
        ]);
        cy.paintApp()
          .find('paint-text-area')
          .find('textarea')
          .should('be.visible');
        cy.clickPixel([60, 150]);
        cy.selectTool('Pencil');
        expectHeld(true, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, false, 2);
      });

      it('keeps them through Undo and Repeat after a Rectangle cancelled by Esc', () => {
        cy.pressKeys('Ctrl+Z');
        cy.selectTool('Rectangle');
        cy.pointer('down', [110, 40]);
        cy.pointer('move', [130, 60]);
        cy.pressKeys('Escape');
        cy.pointer('up', [130, 60]);
        expectHeld(true, false, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, false, 1);
        cy.pressKeys('F4');
        expectHeld(true, false, 2);
        cy.pressKeys('F4');
        expectHeld(true, true, 2);
      });

      it('takes them off the screen for good under the square of the Eraser moved without a button', () => {
        cy.selectTool('Eraser/Color Eraser');
        cy.pointer('move', [120, 150]);
        cy.pointer('move', [120, 50]);
        cy.pointer('move', [120, 150]);
        // x 116 to 123 of the first side.
        expectSides(82, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectSides(82, false, 2);
      });

      it('takes them off the screen in the box of a text typed and deleted again', () => {
        cy.selectTool('Text');
        cy.drag([
          [140, 60],
          [160, 80],
        ]);
        // Not scrolled, see the text above.
        cy.paintApp()
          .find('paint-text-area')
          .find('textarea')
          .type('ab{backspace}{backspace}', { scrollBehavior: false });
        cy.clickPixel([60, 150]);
        cy.selectTool('Pencil');
        // y 60 to 79 of the second side.
        expectSides(70, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, true, 2);
        pressPolygon();
        expectSides(20, true, 2);
      });

      it('takes them off the screen for good in a box flipped by Image > Flip/Rotate', () => {
        cy.selectTool('Select');
        cy.drag([
          [110, 40],
          [130, 60],
        ]);
        cy.menu('Image', 'Flip/Rotate...');
        cy.dialog('Flip and Rotate').clickButton('OK');
        cy.selectTool('Pencil');
        // The box and one column beyond it.
        expectSides(68, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectSides(68, true, 2);
        pressPolygon();
        expectHeld(false, true, 2);
      });

      it('makes none of them part of the picture at Undo of a box moved away from them', () => {
        cy.selectTool('Select');
        cy.drag([
          [10, 150],
          [40, 180],
        ]);
        cy.drag([
          [20, 160],
          [70, 160],
        ]);
        cy.pressKeys('Ctrl+Z');
        expectHeld(true, true, 2);
        pressPolygon();
        expectHeld(false, true, 2);
      });

      it('takes them out for good under a box cleared by Del, and keeps the others on the screen only', () => {
        cy.selectTool('Select');
        cy.drag([
          [110, 40],
          [130, 60],
        ]);
        cy.pressKeys('Delete');
        // The box and one column beyond it: x 110 to 131 of the first side.
        expectSides(68, true, 2);
        cy.pressKeys('Ctrl+Z');
        expectSides(68, true, 2);
        pressPolygon();
        expectHeld(false, true, 2);
      });
    });
  });

  // Measured in Windows 95 Paint (2 of 2 each).
  describe('a press on an open polygon cancelled by', () => {
    const marks: Pixel[] = [
      [10, 200],
      [20, 200],
      [30, 200],
    ];

    /**
     * Expects nothing where the open sides lay, nothing from the cancelled
     * press to the given pixel, and that many of the marks.
     */
    function expectMarks(count: number, end: Pixel): void {
      cy.picture()
        .pixels(0, 0, 160, 210)
        .should((area) => {
          expect(pixelAt(area, 125, 50), 'first side').to.equal(WHITE);
          expect(pixelAt(area, 150, 70), 'second side').to.equal(WHITE);
          expect(pixelAt(area, (60 + end[0]) / 2, 130), 'side').to.equal(WHITE);
          marks.forEach(([x, y], index) =>
            expect(pixelAt(area, x, y), `mark ${index + 1}`).to.equal(
              index < count ? BLACK : WHITE,
            ),
          );
        });
    }

    /**
     * Presses or releases the right button while the left one is held at
     * the press, which the browser tells by a move.
     */
    function pressOtherButton(isDown: boolean): void {
      cy.picture().then(($canvas) => {
        const canvas = $canvas[0];
        const rect = canvas.getBoundingClientRect();
        const scale = rect.width / canvas.width;
        const view = canvas.ownerDocument.defaultView as Window &
          typeof globalThis;
        canvas.dispatchEvent(
          new view.PointerEvent('pointermove', {
            bubbles: true,
            cancelable: true,
            composed: true,
            clientX: rect.left + 60.5 * scale,
            clientY: rect.top + 130.5 * scale,
            button: 2,
            buttons: isDown ? 3 : 1,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
          }),
        );
      });
    }

    beforeEach(() => {
      cy.selectTool('Pencil');
      marks.forEach((mark) => cy.clickPixel(mark));
      cy.selectTool('Polygon');
      cy.drag([
        [100, 50],
        [150, 50],
      ]);
      cy.clickPixel([150, 90]);
      cy.pointer('down', [60, 130]);
    });

    it('Esc sets no corner and makes no step at a click at the same place right afterwards', () => {
      cy.pressKeys('Escape');
      cy.pointer('up', [60, 130]);
      expectMarks(3, [60, 130]);
      cy.clickPixel([60, 130], { delay: 100 });
      cy.clickPixel([100, 130]);
      expectMarks(3, [100, 130]);
      // The click at (100, 130) is the only step: a click without a move.
      cy.pressKeys('Ctrl+Z');
      expectMarks(3, [100, 130]);
      cy.pressKeys('Ctrl+Z');
      expectMarks(2, [100, 130]);
    });

    it('the other button sets no corner at a click at the same place right afterwards, which is a step', () => {
      pressOtherButton(true);
      pressOtherButton(false);
      cy.pointer('up', [60, 130]);
      expectMarks(3, [60, 130]);
      cy.clickPixel([60, 130], { delay: 100 });
      cy.clickPixel([100, 130]);
      expectMarks(3, [100, 130]);
      cy.pressKeys('Ctrl+Z');
      cy.pressKeys('Ctrl+Z');
      expectMarks(3, [100, 130]);
      cy.pressKeys('Ctrl+Z');
      expectMarks(2, [100, 130]);
    });
  });

  describe('a click after Esc with no button held on an open polygon', () => {
    const corner: Pixel = [150, 50];

    /**
     * Expects that many steps that Undo can take.
     */
    function expectSteps(count: number): void {
      cy.paintApp()
        .its('0.drawingContext.history.stackPointer')
        .should('equal', count);
    }

    beforeEach(() => {
      cy.selectTool('Polygon');
      cy.drag([[100, 50], corner]);
      cy.pressKeys('Escape');
      expectSteps(0);
    });

    // Measured in Windows 95 Paint (2 of 2).
    it('is no step at the pixel where the pointer stayed', () => {
      cy.clickPixel(corner);
      expectSteps(0);
    });

    // Measured in Windows 95 Paint (3 of 3): Alt and Esc make the click a
    // step.
    it('is a step once the menu bar has been active', () => {
      cy.pressKeys('Alt');
      cy.paintApp()
        .find('paint-menu-bar')
        .find('li.active')
        .should('contain.text', 'File');
      cy.pressKeys('Escape');
      cy.paintApp()
        .find('paint-menu-bar')
        .find('li.active')
        .should('not.exist');
      cy.clickPixel(corner);
      expectSteps(1);
    });

    /**
     * Presses the keys and waits until the area of the picture has changed
     * its size, and for the frame after it.
     */
    function pressAndAwaitResize(keys: string): void {
      cy.paintApp()
        .find('paint-canvas')
        .then(($canvas) => {
          const view = $canvas[0].ownerDocument.defaultView as Window;
          const resized = new Promise<void>((resolve) =>
            $canvas[0].addEventListener(
              'paint-area-resize',
              () => view.requestAnimationFrame(() => resolve()),
              { once: true },
            ),
          );
          cy.pressKeys(keys);
          cy.wrap(resized);
        });
    }

    // Measured in Windows 95 Paint (3 of 3 each).
    (
      [
        ['a change of the zoom and back', 'Ctrl+PageDown', 'Ctrl+PageUp'],
        ['the tool box hidden and shown again', 'Ctrl+T', 'Ctrl+T'],
        ['the colour box hidden and shown again', 'Ctrl+A', 'Ctrl+A'],
      ] as const
    ).forEach(([label, first, second]) =>
      it(`is a step after ${label}`, () => {
        pressAndAwaitResize(first);
        pressAndAwaitResize(second);
        cy.clickPixel(corner);
        expectSteps(1);
      }),
    );

    // Measured in Windows 95 Paint (3 of 3 each): a floating bar hidden
    // and shown again, which leaves the area of the picture as it is.
    describe('with the bars floating', () => {
      const floatingBars = (): Cypress.Chainable<JQuery<HTMLElement>> =>
        cy.paintApp().find('paint-dialog-floating-bar');

      beforeEach(() => {
        cy.openPaint({
          onBeforeLoad: (win) =>
            win.localStorage.setItem(
              'paint.bars',
              JSON.stringify({
                toolBox: true,
                colorBox: true,
                toolBoxPlace: { docked: false, x: 700, y: 200 },
                colorBoxPlace: { docked: false, x: 300, y: 450 },
              }),
            ),
        });
        floatingBars().should('have.length', 2);
        cy.selectTool('Polygon');
        cy.drag([[100, 50], corner]);
        cy.pressKeys('Escape');
        expectSteps(0);
      });

      it('is no step where the pointer stayed', () => {
        cy.clickPixel(corner);
        expectSteps(0);
      });

      ['Ctrl+A', 'Ctrl+T'].forEach((keys) =>
        it(`is a step after ${keys} twice`, () => {
          cy.pressKeys(keys);
          floatingBars().should('have.length', 1);
          cy.pressKeys(keys);
          floatingBars().should('have.length', 2);
          cy.clickPixel(corner);
          expectSteps(1);
        }),
      );
    });

    // Measured in Windows 95 Paint at 400 % (3 of 3 each).
    describe('at 400 %', () => {
      beforeEach(() => {
        pressAndAwaitResize('Ctrl+PageDown');
        cy.paintApp().its('0.drawingContext.magnifierSize').should('equal', 4);
        // The thumbnail, on at a first visit, would lie over the pixels.
        cy.menu('View', 'Zoom', 'Show Thumbnail');
        cy.drag([
          [10, 10],
          [35, 10],
        ]);
        cy.clickPixel([35, 40]);
        cy.pointer('move', [37, 62]);
        cy.clickPixel([37, 62]);
        cy.pressKeys('Escape');
        expectSteps(0);
      });

      it('is no step where the pointer stayed', () => {
        cy.clickPixel([37, 62]);
        expectSteps(0);
      });

      // Not measured: by the rule of the application, a move that tells of
      // the place where the pointer stayed is none, see
      // PolygonTool.onPointerHover().
      it('is no step after a move to the place where the pointer stayed', () => {
        cy.pointer('move', [37, 62]);
        cy.clickPixel([37, 62]);
        expectSteps(0);
      });

      it('is a step after a move by one pixel of the screen within the same pixel of the picture', () => {
        cy.pointer('move', [37.25, 62]);
        cy.clickPixel([37.25, 62]);
        expectSteps(1);
      });
    });
  });

  // Measured in Windows 95 Paint: Esc while the Magnifier is chosen and its
  // frame shows, no button held, chooses the tool before at once and leaves
  // the picture at its normal size.
  it('goes back to the tool before the Magnifier with Esc', () => {
    cy.selectTool('Brush');
    cy.selectTool('Magnifier');
    cy.picture().hover();
    cy.pointer('move', [20, 20]);
    cy.paintApp().find('paint-canvas').find('div.magnifier-frame');
    cy.pressKeys('Escape');
    cy.paintApp().should(($app) => {
      const { drawingContext } = $app[0] as PaintAppElement;
      expect(drawingContext.tool.tooltip).to.equal('Brush');
      expect(drawingContext.magnifierSize).to.equal(1);
    });
    cy.paintApp()
      .find('paint-canvas')
      .find('div.magnifier-frame')
      .should('not.exist');
    // Measured in Windows 95 Paint: the status bar keeps the hint of the
    // button clicked last.
    cy.paintApp()
      .find('paint-status-bar')
      .find('paint-inset-container')
      .first()
      .should('have.text', 'Changes the magnification.');
  });

  describe('a cancelled press of the Magnifier', () => {
    const position = (expected: string): void => {
      cy.paintApp().should(($app) =>
        expect(
          ($app[0] as unknown as { coordinateText: string }).coordinateText,
        ).to.equal(expected),
      );
    };
    const enlarged = (): void => {
      cy.picture().should(($canvas) => {
        const { width } = $canvas[0].getBoundingClientRect();
        expect(width).to.equal($canvas[0].width * 4);
      });
    };
    /** Sends a pointer event to the picture, which holds the pointer. */
    const toPicture = (
      type: 'pointerdown' | 'pointermove' | 'pointerup',
      x: number,
      y: number,
      init: PointerEventInit,
    ): void => {
      cy.tick(20, { log: false });
      cy.picture().then(($canvas) => {
        const canvas = $canvas[0];
        const view = canvas.ownerDocument.defaultView as Window &
          typeof globalThis;
        canvas.dispatchEvent(
          new view.PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            composed: true,
            clientX: x,
            clientY: y,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            ...init,
          }),
        );
      });
    };
    const helpText = (): Cypress.Chainable<JQuery> =>
      cy
        .paintApp()
        .find('paint-status-bar')
        .find('paint-inset-container')
        .first();
    const tip = (): Cypress.Chainable<JQuery> =>
      cy.paintApp().find('paint-tool-box').find('.tool-tip');

    beforeEach(() => {
      cy.selectTool('Brush');
      cy.selectTool('Magnifier');
      cy.picture().hover();
      cy.pointer('move', [40, 30]);
      cy.pointer('down', [40, 30]);
      enlarged();
      position('40,30');
    });

    // Measured in Windows 95 Paint: Esc or the other button while the
    // Magnifier's button is held keeps the position of the press in the
    // status bar through a move and the release, and the first move after
    // the release shows the pixel under the pointer in the new size (2 of
    // 2 each).
    for (const cancel of ['Esc', 'the other button']) {
      it(`keeps the position of the press after ${cancel}`, () => {
        if (cancel === 'Esc') {
          cy.pressKeys('Escape');
        } else {
          // A press of another button while one is held comes as a move.
          cy.picture().then(($canvas) => {
            const rect = $canvas[0].getBoundingClientRect();
            cy.wrap($canvas).pointerAt('move', rect.left + 1, rect.top + 1, {
              button: 2,
              buttons: 3,
            });
          });
        }
        position('40,30');
        cy.pointer('move', [45, 33]);
        position('40,30');
        cy.pointer('up', [45, 33]);
        position('40,30');
        enlarged();
        cy.pointer('move', [46, 34]);
        position('46,34');
      });
    }

    // Not measured: a pen, which Windows 95 does not know and which leaves
    // the picture in the browser as the picture changes its size under it.
    // It keeps the position of the press here as the mouse does.
    it('keeps the position of the press as a pen leaves the picture', () => {
      cy.pressKeys('Escape');
      cy.picture().then(($canvas) => {
        const view = $canvas[0].ownerDocument.defaultView as Window &
          typeof globalThis;
        $canvas[0].dispatchEvent(
          new view.PointerEvent('pointerleave', {
            pointerType: 'pen',
            buttons: 1,
          }),
        );
      });
      position('40,30');
    });

    describe('over the tool box', () => {
      // How long the pointer rests on a tool button before its tip shows,
      // see TOOL_TIP_DELAY.
      const delay = 640;
      const idle = 'For Help, click Help Topics on the Help Menu.';
      const button = (name: string): Cypress.Chainable<JQuery<HTMLElement>> =>
        cy
          .paintApp()
          .find('paint-tool-box')
          .find(`paint-tool[aria-label="${name}"]`);
      /** Runs the callback with the centre of the named tool button. */
      const atButton = (
        name: string,
        callback: (x: number, y: number) => void,
      ): void => {
        button(name).then(($button) => {
          const rect = $button[0].getBoundingClientRect();
          callback(rect.left + rect.width / 2, rect.top + rect.height / 2);
        });
      };
      /** The browser's enter of a button, which the picture's hold keeps. */
      const enter = (name: string, buttons: number): void => {
        button(name).then(($button) => {
          const view = $button[0].ownerDocument.defaultView as Window &
            typeof globalThis;
          $button[0].dispatchEvent(
            new view.PointerEvent('pointerenter', {
              pointerType: 'mouse',
              buttons,
            }),
          );
        });
      };
      const hidden = (): void => {
        cy.paintApp()
          .find('paint-tool-box')
          .then(
            ($box) =>
              ($box[0] as HTMLElement & { updateComplete: Promise<boolean> })
                .updateComplete,
          );
        tip().should('not.be.visible');
      };
      const shows = (name: string, text: string): void => {
        tip().should('be.visible').and('contain.text', name);
        helpText().should('contain.text', text);
      };

      beforeEach(() => {
        // The tips wait by timers: these tests move them on by the clock.
        cy.clock().then((clock) => clock.restore());
        cy.clock(Date.now(), ['Date', 'setTimeout', 'clearTimeout']);
        // The pointer went from the tool box to the picture before the
        // press, as the browser tells the tool box.
        cy.paintApp()
          .find('paint-tool-box')
          .then(($box) => {
            const view = $box[0].ownerDocument.defaultView as Window &
              typeof globalThis;
            $box[0].dispatchEvent(
              new view.PointerEvent('pointerleave', { pointerType: 'mouse' }),
            );
          });
        atButton('Rectangle', (x, y) =>
          toPicture('pointermove', x, y, { button: -1, buttons: 1 }),
        );
        position('40,30');
      });

      // Measured in Windows 95 Paint (2 of 2): dragged onto the Rectangle's
      // button and cancelled by Esc there, the press keeps its position,
      // the button shows its text and tip while still held, and after the
      // release the idle text comes back without a tip. A button's text
      // comes together with its tip.
      it('shows the tool button under the pointer after Esc', () => {
        cy.pressKeys('Escape');
        cy.tick(delay - 1);
        hidden();
        cy.tick(1);
        shows('Rectangle', 'Draws a rectangle');
        position('40,30');
        atButton('Rectangle', (x, y) => {
          // Another button let go of while the left one is held.
          toPicture('pointerup', x, y, { button: 2, buttons: 1 });
          shows('Rectangle', 'Draws a rectangle');
          toPicture('pointerup', x, y, { button: 0, buttons: 0 });
        });
        hidden();
        helpText().should('have.text', idle);
        cy.tick(delay * 2);
        hidden();
        helpText().should('have.text', idle);
        position('40,30');
        // Not measured: a move on the button after the release, which
        // brings its tip and text together after the delay here.
        atButton('Rectangle', (x, y) =>
          cy
            .paintApp()
            .find('paint-tool-box')
            .pointerAt('move', x + 1, y, { buttons: 0 }),
        );
        cy.tick(delay - 1);
        hidden();
        helpText().should('have.text', idle);
        cy.tick(1);
        shows('Rectangle', 'Draws a rectangle');
      });

      // Not measured: a move onto the next button with the button still
      // held, which acts here as without a held button.
      it('moves on to the next button as without a held button', () => {
        cy.pressKeys('Escape');
        cy.tick(delay);
        shows('Rectangle', 'Draws a rectangle');
        enter('Ellipse', 1);
        atButton('Ellipse', (x, y) =>
          cy
            .paintApp()
            .find('paint-tool-box')
            .pointerAt('move', x, y, { buttons: 1 }),
        );
        shows('Ellipse', 'Draws an ellipse');
      });

      it('brings the text of the next button only with its tip', () => {
        cy.pressKeys('Escape');
        enter('Ellipse', 1);
        atButton('Ellipse', (x, y) =>
          cy
            .paintApp()
            .find('paint-tool-box')
            .pointerAt('move', x, y, { buttons: 1 }),
        );
        cy.tick(delay - 1);
        hidden();
        helpText().should('have.text', 'Changes the magnification.');
        cy.tick(1);
        shows('Ellipse', 'Draws an ellipse');
      });

      // Not measured: a drag of another tool onto a button after the
      // release, whose text shows at once here and no tip, as without the
      // cancel before.
      it('shows a later drag over the tool box as before', () => {
        cy.pressKeys('Escape');
        atButton('Rectangle', (x, y) =>
          toPicture('pointerup', x, y, { button: 0, buttons: 0 }),
        );
        cy.picture().then(($canvas) => {
          const rect = $canvas[0].getBoundingClientRect();
          toPicture('pointerdown', rect.left + 20, rect.top + 20, {
            button: 0,
            buttons: 1,
          });
        });
        enter('Ellipse', 1);
        atButton('Ellipse', (x, y) =>
          cy
            .paintApp()
            .find('paint-tool-box')
            .pointerAt('move', x, y, { buttons: 1 }),
        );
        helpText().should('contain.text', 'Draws an ellipse');
        cy.tick(delay * 2);
        hidden();
      });

      // Not measured: the other button with the pointer on a tool button,
      // which shows nothing there here.
      it('shows nothing on the tool box after the other button', () => {
        atButton('Rectangle', (x, y) =>
          toPicture('pointermove', x, y, { button: 2, buttons: 3 }),
        );
        cy.tick(delay * 2);
        hidden();
        helpText().should('have.text', 'Changes the magnification.');
        position('40,30');
      });
    });
  });

  // The application's own: touch has no original, and a finger brings no
  // tool tips.
  describe('a press of the Magnifier by a finger', () => {
    /** Sends an event of a finger to the picture, which holds it. */
    const finger = (
      type: 'pointerdown' | 'pointermove',
      pointerId: number,
      x: number,
      y: number,
    ): void => {
      cy.tick(20, { log: false });
      cy.picture().then(($canvas) => {
        const canvas = $canvas[0];
        const view = canvas.ownerDocument.defaultView as Window &
          typeof globalThis;
        canvas.dispatchEvent(
          new view.PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            composed: true,
            clientX: x,
            clientY: y,
            pointerId,
            pointerType: 'touch',
            isPrimary: pointerId === 11,
            button: type === 'pointerdown' ? 0 : -1,
            buttons: 1,
          }),
        );
      });
    };
    /** The place of the first finger's press in the page. */
    let press = { x: 0, y: 0 };

    beforeEach(() => {
      cy.selectTool('Brush');
      cy.selectTool('Magnifier');
      cy.picture().then(($canvas) => {
        const view = $canvas[0].ownerDocument.defaultView as Window &
          typeof globalThis;
        // The browser tells the picture that the finger came onto it.
        $canvas[0].dispatchEvent(
          new view.PointerEvent('pointerenter', { pointerType: 'touch' }),
        );
        const rect = $canvas[0].getBoundingClientRect();
        press = { x: rect.left + 40.5, y: rect.top + 30.5 };
        finger('pointerdown', 11, press.x, press.y);
      });
      cy.picture().should(($zoomed) => {
        const { width } = $zoomed[0].getBoundingClientRect();
        expect(width).to.equal($zoomed[0].width * 4);
      });
    });

    // A second finger that takes the press away, and Esc, show the
    // position of the first finger in the new size, where the mouse keeps
    // the press's.
    for (const cancel of ['a second finger', 'Esc']) {
      it(`shows the position of the finger when ${cancel} cancels the press`, () => {
        if (cancel === 'Esc') {
          cy.pressKeys('Escape');
        } else {
          cy.then(() => finger('pointerdown', 12, press.x + 100, press.y + 80));
        }
        cy.picture().then(($zoomed) => {
          const after = $zoomed[0].getBoundingClientRect();
          const x = Math.floor((press.x - after.left) / 4);
          const y = Math.floor((press.y - after.top) / 4);
          cy.paintApp().its('0.coordinateText').should('equal', `${x},${y}`);
        });
      });
    }

    it('brings no tool tip after Esc with the finger on a tool button', () => {
      cy.clock().then((clock) => clock.restore());
      cy.clock(Date.now(), ['Date', 'setTimeout', 'clearTimeout']);
      cy.paintApp()
        .find('paint-tool-box')
        .find('paint-tool[aria-label="Rectangle"]')
        .then(($button) => {
          const rect = $button[0].getBoundingClientRect();
          finger(
            'pointermove',
            11,
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          );
        });
      cy.pressKeys('Escape');
      cy.tick(2000);
      cy.paintApp()
        .find('paint-tool-box')
        .then(
          ($box) =>
            ($box[0] as HTMLElement & { updateComplete: Promise<boolean> })
              .updateComplete,
        );
      cy.paintApp()
        .find('paint-tool-box')
        .find('.tool-tip')
        .should('not.be.visible');
    });
  });

  // Not measured: Esc with the pointer off the picture, where no frame
  // shows, see MagnifierTool.onEscape().
  it('keeps the Magnifier chosen with Esc while no frame shows', () => {
    cy.selectTool('Brush');
    cy.selectTool('Magnifier');
    cy.picture().hover();
    cy.pointer('move', [20, 20]);
    cy.paintApp().find('paint-canvas').find('div.magnifier-frame');
    cy.picture().then(($canvas) => {
      const view = $canvas[0].ownerDocument.defaultView as Window &
        typeof globalThis;
      $canvas[0].dispatchEvent(
        new view.PointerEvent('pointerleave', { pointerType: 'mouse' }),
      );
    });
    cy.paintApp()
      .find('paint-canvas')
      .find('div.magnifier-frame')
      .should('not.exist');
    cy.pressKeys('Escape');
    cy.paintApp().should(($app) => {
      const { drawingContext } = $app[0] as PaintAppElement;
      expect(drawingContext.tool.tooltip).to.equal('Magnifier');
    });
  });
});
