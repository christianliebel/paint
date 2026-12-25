import { BLACK, boundingBox, countColor } from '../support/pixels';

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
