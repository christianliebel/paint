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

  describe('with the thumbnail as the active window', () => {
    const thumbnailWindow = (): Cypress.Chainable<JQuery> =>
      cy.paintApp().find('paint-dialog-thumbnail').find('paint-window');

    /**
     * Expects the dialog's window to lie at the given place from the
     * thumbnail window's frame, kept within the application, `gap` rows
     * above its lower edge for the dialogs at a fixed offset.
     */
    const expectPlace = (
      caption: string,
      place: (thumbnail: DOMRect, dialog: DOMRect) => [number, number],
      gap = 0,
    ): void => {
      cy.paintApp().then(($app) => {
        const frame = $app[0].shadowRoot
          ?.querySelector('paint-dialog-thumbnail')
          ?.shadowRoot?.querySelector('paint-window');
        cy.dialog(caption).should(($dialog) => {
          const app = $app[0].getBoundingClientRect();
          const thumbnail = (frame as Element).getBoundingClientRect();
          const dialog = $dialog[0].getBoundingClientRect();
          const [x, y] = place(thumbnail, dialog);
          const keep = (value: number, first: number, end: number) =>
            Math.max(first, Math.min(value, end));
          expect(dialog.left, 'left').to.equal(
            keep(x, app.left, app.right - dialog.width),
          );
          expect(dialog.top, 'top').to.equal(
            keep(y, app.top, app.bottom - gap - dialog.height),
          );
        });
      });
    };

    const centredOnThumbnail = (
      thumbnail: DOMRect,
      dialog: DOMRect,
    ): [number, number] => [
      thumbnail.left +
        Math.floor(thumbnail.width / 2) -
        Math.floor(dialog.width / 2),
      thumbnail.top +
        Math.floor(thumbnail.height / 2) -
        Math.floor(dialog.height / 2),
    ];

    /** Marks the picture as changed or not, so that File > New asks. */
    const setDirty = (dirty: boolean): void => {
      cy.paintApp().then(($app) => {
        (
          $app[0] as unknown as {
            drawingContext: { document: { dirty: boolean } };
          }
        ).drawingContext.document.dirty = dirty;
      });
    };

    beforeEach(() => {
      cy.menu('View', 'Zoom', 'Large Size');
      cy.menu('View', 'Zoom', 'Show Thumbnail');
      thumbnailWindow().find('canvas').click();
      thumbnailWindow().should('not.have.attr', 'inactive');
    });

    it('centres Image > Attributes on the thumbnail', () => {
      cy.pressKeys('Ctrl+E');
      expectPlace('Attributes', centredOnThumbnail);
    });

    it('still centres on the thumbnail after a click on Cancel', () => {
      cy.pressKeys('Ctrl+E');
      cy.dialog('Attributes').clickButton('Cancel');
      cy.paintApp()
        .find('paint-window[aria-label="Attributes"]')
        .should('not.exist');
      cy.pressKeys('Ctrl+E');
      expectPlace('Attributes', centredOnThumbnail);
      cy.dialog('Attributes').clickButton('Cancel');
      setDirty(true);
      cy.pressKeys('Ctrl+N');
      expectPlace('Paint', centredOnThumbnail);
      cy.dialog('Paint').clickButton('Cancel');
      setDirty(false);
    });

    it("opens Stretch and Skew from the thumbnail's client area", () => {
      cy.pressKeys('Ctrl+W');
      // 6 and 22 pixels into the frame, then the dialog's own offset.
      expectPlace(
        'Stretch and Skew',
        (thumbnail) => [thumbnail.left + 6 + 27, thumbnail.top + 22 + 78],
        4,
      );
    });
  });
});
