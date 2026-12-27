import type { ReactiveElement } from 'lit';
import { BLACK, WHITE, boundingBox, countColor } from '../support/pixels';

/**
 * Takes the focus from the field of the box for a text.
 */
function blurTextField(): void {
  cy.paintApp()
    .find('paint-text-area')
    .find('textarea')
    .then(($field) => $field[0].blur());
}

/**
 * Takes the focus from the field of a box for a text once the box has
 * ended: a browser does that with a field that no longer shows, but not
 * always before the next event made up here.
 */
function blurHiddenTextField(): void {
  cy.paintApp().find('paint-text-area').should('have.css', 'display', 'none');
  blurTextField();
}

/**
 * Expects File > New to ask whether to save the picture, or not to.
 */
function expectChanged(isChanged: boolean): void {
  cy.paintApp().should(($app) =>
    expect(
      (
        $app[0] as unknown as {
          drawingContext: { document: { dirty: boolean } };
        }
      ).drawingContext.document.dirty,
    ).to.equal(isChanged),
  );
}

/**
 * Waits until the application has shown what has changed.
 */
function waitForApp(): void {
  cy.paintApp().should(($app) =>
    expect(($app[0] as unknown as ReactiveElement).isUpdatePending).to.equal(
      false,
    ),
  );
}

describe('Text', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('puts typed text into the picture once the box is left', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp().find('paint-text-area').find('textarea').type('Paint');
    // The text is not yet part of the picture.
    cy.picture()
      .pixels(20, 20, 121, 41)
      .should((area) => expect(countColor(area, BLACK)).to.equal(0));
    cy.clickPixel([300, 200]);
    cy.picture()
      .pixels(0, 0, 200, 100)
      .should((area) => {
        expect(countColor(area, BLACK)).to.be.greaterThan(20);
        const box = boundingBox(area);
        // Everything lies inside the box that was drawn.
        expect(box?.left).to.be.gte(20);
        expect(box?.top).to.be.gte(20);
        expect(box?.right).to.be.lte(140);
        expect(box?.bottom).to.be.lte(60);
      });
  });

  it('lets no shortcut act while a button is held next to a box', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp().find('paint-text-area').find('textarea').type('abc');
    cy.pointer('down', [300, 200]);
    // The keys do not stay with the field in every browser.
    blurTextField();
    cy.pressKeys('Ctrl+N');
    cy.pressKeys('Ctrl+I');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    cy.picture()
      .pixels(0, 0, 10, 10)
      .should((area) => expect(countColor(area, WHITE)).to.equal(100));
    cy.pointer('up', [300, 200]);
    blurHiddenTextField();
    cy.pressKeys('Ctrl+I');
    cy.picture()
      .pixels(0, 0, 10, 10)
      .should((area) => expect(countColor(area, BLACK)).to.equal(100));
    cy.pressKeys('Ctrl+N');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('contain.text', 'Save changes to untitled?');
  });

  it('marks the picture changed by a click next to an empty box only', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    waitForApp();
    // A press next to the box that is dragged away marks nothing.
    cy.drag([
      [300, 200],
      [350, 250],
      [400, 300],
    ]);
    waitForApp();
    expectChanged(false);
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    waitForApp();
    cy.clickPixel([300, 200]);
    expectChanged(true);
  });

  it('shows the Fonts window while a box for a text is open', () => {
    cy.selectTool('Text');
    cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-window[caption="Fonts"]')
      .should('be.visible');
    cy.selectTool('Pencil');
    cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
  });
});
