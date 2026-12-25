import type { Pixel } from '../support/commands';
import { BLACK, WHITE, pixelAt } from '../support/pixels';

/**
 * A page of its own that holds two applications in boxes of a fixed size,
 * with a field of the page above and below them, served by the dev server.
 */
const HOST_PAGE = 'cypress/fixtures/standalone.html';

const FIRST = '#first';
const SECOND = '#second';

/**
 * Runs the commands on the application in the given box of the page.
 */
function inApp(box: string, commands: () => void): void {
  cy.get(box).within(commands);
}

function expectPixel(box: string, [x, y]: Pixel, color: string): void {
  inApp(box, () =>
    cy
      .picture()
      .pixels(x, y, 1, 1)
      .should((area) => expect(pixelAt(area, x, y)).to.equal(color)),
  );
}

/**
 * Draws a dot with the Pencil in the application in the given box; the press
 * makes it the one that takes the keys.
 */
function dotIn(box: string, pixel: Pixel): void {
  inApp(box, () => {
    cy.selectTool('Pencil');
    cy.clickPixel(pixel);
  });
}

describe('Standalone', () => {
  beforeEach(() => {
    cy.openPaint({ path: HOST_PAGE });
    cy.get('paint-app').should('have.length', 2);
  });

  it('gives the keys to the application that was pressed last', () => {
    dotIn(FIRST, [10, 10]);
    dotIn(SECOND, [10, 10]);
    cy.pressKeys('Ctrl+Z');
    expectPixel(SECOND, [10, 10], WHITE);
    expectPixel(FIRST, [10, 10], BLACK);
    // A press on its status bar makes the first one active again.
    inApp(FIRST, () => cy.paintApp().find('paint-status-bar').click());
    cy.pressKeys('Ctrl+Z');
    expectPixel(FIRST, [10, 10], WHITE);
  });

  it('leaves the keys to a field of the page that has the focus', () => {
    dotIn(FIRST, [10, 10]);
    cy.get('#before').type('a+b').should('have.value', 'a+b');
    cy.pressKeys('Ctrl+Z');
    expectPixel(FIRST, [10, 10], BLACK);
    inApp(FIRST, () =>
      cy.paintApp().its('0.drawingContext.pencilSize').should('equal', 1),
    );
  });

  it('leaves the keys to a button of the page focused without a press', () => {
    dotIn(FIRST, [10, 10]);
    cy.get('#page-button').focus();
    cy.pressKeys('Ctrl+Z');
    expectPixel(FIRST, [10, 10], BLACK);
  });

  it('leaves the keys to the page after a press on a button of it', () => {
    dotIn(FIRST, [10, 10]);
    cy.get('#page-button').click();
    cy.pressKeys('Ctrl+Z');
    expectPixel(FIRST, [10, 10], BLACK);
  });

  it('shows a dialog in its own application only', () => {
    dotIn(FIRST, [10, 10]);
    inApp(SECOND, () => cy.menu('Image', 'Attributes...'));
    cy.get(SECOND).then(($box) => {
      const box = $box[0].getBoundingClientRect();
      inApp(SECOND, () =>
        cy.dialog('Attributes').should(($window) => {
          const rect = $window[0].getBoundingClientRect();
          expect(rect.left).to.be.gte(box.left);
          expect(rect.right).to.be.lte(box.right);
          expect(rect.top).to.be.gte(box.top);
          expect(rect.bottom).to.be.lte(box.bottom);
        }),
      );
    });
    inApp(FIRST, () =>
      cy.paintApp().find('paint-dialog-attributes').should('not.exist'),
    );
    // The keys belong to the application with the dialog, which keeps them
    // from its picture: the first one does not undo either.
    cy.pressKeys('Ctrl+Z');
    expectPixel(FIRST, [10, 10], BLACK);
    inApp(SECOND, () => {
      cy.dialog('Attributes').clickButton('Cancel');
      cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    });
  });
});
