import { setSize } from '../support/paint';
import { BLACK, pixelAt } from '../support/pixels';

describe('Picture and windows', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('gives the picture another size by its corner handle and keeps its pixels', () => {
    // Small enough for its handles to lie in the window.
    setSize(100, 80, 'OK');
    cy.selectTool('Pencil');
    cy.clickPixel([5, 5]);
    // Shown at its true size: a pixel of the window is a pixel of the
    // picture.
    cy.paintApp().find('paint-handle[data-handle="corner"]').dragBy(-40, -30);
    // The press lies in the middle of the handle, a pixel past the corner:
    // the new size reaches to the pixel where the handle is let go.
    cy.picture().should(($resized) => {
      expect($resized[0].width, 'width').to.equal(61);
      expect($resized[0].height, 'height').to.equal(51);
    });
    cy.picture()
      .pixels(5, 5, 1, 1)
      .should((area) => expect(pixelAt(area, 5, 5)).to.equal(BLACK));
  });

  it('moves a dialog to where its title bar is released', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes').then(($dialog) => {
      const before = $dialog[0].getBoundingClientRect();
      cy.dialog('Attributes').find('div.title-bar').dragBy(30, 20);
      cy.dialog('Attributes').should(($moved) => {
        const after = $moved[0].getBoundingClientRect();
        expect(after.left - before.left, 'to the right').to.equal(30);
        expect(after.top - before.top, 'down').to.equal(20);
      });
    });
  });
});
