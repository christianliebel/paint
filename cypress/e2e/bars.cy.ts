/**
 * The box of a bar's outline while it is dragged, in pixels of the page.
 */
interface OutlineBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

type DockedPlaces = Record<'toolBoxPlace' | 'colorBoxPlace', unknown>;

/**
 * Opens the application with the bars docked at the given sides.
 */
function openWithBars(toolBox: string, colorBox: string): void {
  const places: DockedPlaces = {
    toolBoxPlace: { docked: true, side: toolBox, offset: 0 },
    colorBoxPlace: { docked: true, side: colorBox, offset: 0 },
  };
  cy.openPaint({
    onBeforeLoad: (win) =>
      win.localStorage.setItem(
        'paint.bars',
        JSON.stringify({ toolBox: true, colorBox: true, ...places }),
      ),
  });
}

/**
 * Yields the docked bar's row or column: the tool box's or the colour box's.
 */
const barAt = (side: string): Cypress.Chainable<JQuery<HTMLElement>> =>
  cy.paintApp().find(`paint-tool-bar.${side}`);

/**
 * Yields the outline of the bar that is dragged.
 */
const outline = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  cy.paintApp().find('paint-bar-outline');

/**
 * Presses the bar at the given point and yields the outline's box, then
 * releases the button there, which leaves the bar where it was.
 */
function readOutline(side: string, x: number, y: number): void {
  barAt(side).pointerAt('down', x, y);
  outline().then(($outline) => {
    const { box } = $outline[0] as unknown as { box: OutlineBox };
    cy.wrap(box).as('outline');
  });
  barAt(side).pointerAt('up', x, y);
  outline().should('not.exist');
}

/**
 * Presses the bar at the given points counted from its outline's upper left
 * corner, and expects the press to take the bar or not.
 */
function expectTaken(side: string, points: [number, number, boolean][]): void {
  cy.get<OutlineBox>('@outline').then((box) => {
    points.forEach(([dx, dy, takes]) => {
      const x = box.x + dx;
      const y = box.y + dy;
      barAt(side).pointerAt('down', x, y);
      outline().should(takes ? 'exist' : 'not.exist');
      barAt(side).pointerAt('up', x, y);
      outline().should('not.exist');
    });
  });
}

describe('Docked bars', () => {
  it('takes the tool box at the right from the second column', () => {
    openWithBars('right', 'bottom');
    barAt('right').then(($bar) => {
      const { left, top } = $bar[0].getBoundingClientRect();
      readOutline('right', left + 1, top + 31);
    });
    // Measured in Windows 95 Paint: the columns +2 to +57 and the rows +1
    // to +271 of the outline.
    expectTaken('right', [
      [1, 157, false],
      [2, 157, true],
      [57, 157, true],
      [3, 0, false],
      [3, 1, true],
      [3, 271, true],
      [3, 272, false],
    ]);
  });

  it('takes the colour box at the top from the first row', () => {
    openWithBars('left', 'top');
    barAt('top').then(($bar) => {
      const { top } = $bar[0].getBoundingClientRect();
      readOutline('top', 100, top + 2);
    });
    // Measured in Windows 95 Paint: the rows +1 to +46 of the outline.
    expectTaken('top', [
      [101, 0, false],
      [101, 1, true],
      [101, 46, true],
      [101, 47, false],
    ]);
  });

  it('keeps the tool box thin when moved up two rows past its place', () => {
    openWithBars('left', 'bottom');
    barAt('left').then(($bar) => {
      const { left, top } = $bar[0].getBoundingClientRect();
      readOutline('left', left + 1, top + 268);
    });
    cy.get<OutlineBox>('@outline').then((box) => {
      const x = box.x + 2;
      const y = box.y + 270;
      const lastRow = box.y + box.height - 1;
      barAt('left').pointerAt('down', x, y);
      // Measured in Windows 95 Paint: thin with the outline's last row two
      // rows above the first outline's top, thick from three rows above.
      barAt('left').pointerAt('move', x, y - (lastRow - (box.y - 2)));
      outline().should('have.attr', 'thin');
      barAt('left').pointerAt('move', x, y - (lastRow - (box.y - 3)));
      outline().should('not.have.attr', 'thin');
      cy.pressKeys('Escape');
      barAt('left').pointerAt('up', x, y);
      outline().should('not.exist');
    });
  });
});
