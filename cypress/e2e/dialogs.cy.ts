import type { PaintAppElement, Pixel } from '../support/commands';
import {
  BLACK,
  WHITE,
  boundingBox,
  countColor,
  cssToHex,
  pixelAt,
} from '../support/pixels';
import { setSize } from '../support/paint';

/**
 * Chooses an option button of a dialog by its class, which names its value.
 */
function chooseOption(dialog: string, option: string): void {
  cy.dialog(dialog).find(`label.option-button.${option}`).click();
}

/**
 * Expects the picture to have the given size.
 */
function expectSize(width: number, height: number): void {
  cy.picture().should(($canvas) => {
    expect($canvas[0].width, 'width').to.equal(width);
    expect($canvas[0].height, 'height').to.equal(height);
  });
}

function expectMagnification(size: number): void {
  cy.paintApp().its('0.drawingContext.magnifierSize').should('equal', size);
}

function dotAt(pixel: Pixel): void {
  cy.selectTool('Pencil');
  cy.clickPixel(pixel);
}

describe('Dialogs', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('gives the picture a new size by Image > Attributes', () => {
    setSize(60, 40, 'OK');
    expectSize(60, 40);
    setSize(30, 20, 'Enter');
    expectSize(30, 20);
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes').find('input[name="width"]').clear().type('99');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    expectSize(30, 20);
  });

  it('flips the picture by Image > Flip/Rotate', () => {
    setSize(40, 30, 'OK');
    dotAt([2, 3]);
    cy.menu('Image', 'Flip/Rotate...');
    chooseOption('Flip and Rotate', 'flip-vertical');
    cy.dialog('Flip and Rotate').clickButton('OK');
    cy.picture()
      .pixels(0, 0, 40, 30)
      .should((area) => {
        expect(pixelAt(area, 2, 3)).to.equal(WHITE);
        expect(pixelAt(area, 2, 26)).to.equal(BLACK);
      });
    // Cancel leaves the picture as it is.
    cy.menu('Image', 'Flip/Rotate...');
    cy.dialog('Flip and Rotate').clickButton('Cancel');
    cy.picture()
      .pixels(2, 26, 1, 1)
      .should((area) => expect(pixelAt(area, 2, 26)).to.equal(BLACK));
  });

  it('stretches the picture by Image > Stretch/Skew', () => {
    setSize(40, 30, 'OK');
    cy.selectTool('Pencil');
    cy.drag([
      [30, 10],
      [33, 10],
    ]);
    cy.menu('Image', 'Stretch/Skew...');
    cy.dialog('Stretch and Skew')
      .find('input[name="stretchHorizontal"]')
      .clear()
      .type('50');
    cy.dialog('Stretch and Skew').clickButton('OK');
    expectSize(20, 30);
    // The pixels are stretched with the picture: the line of four pixels
    // from 30 to 33 is two pixels from 15 to 16.
    cy.picture()
      .pixels(0, 0, 20, 30)
      .should((area) =>
        expect(boundingBox(area)).to.deep.equal({
          left: 15,
          top: 10,
          right: 16,
          bottom: 10,
        }),
      );
  });

  it('zooms by View > Zoom and still draws on the pixel under the pointer', () => {
    cy.menu('View', 'Zoom', 'Large Size');
    expectMagnification(4);
    cy.picture().should(($canvas) => {
      expect($canvas[0].getBoundingClientRect().width).to.equal(
        $canvas[0].width * 4,
      );
    });
    dotAt([3, 5]);
    cy.picture()
      .pixels(0, 0, 8, 8)
      .should((area) => {
        expect(pixelAt(area, 3, 5)).to.equal(BLACK);
        expect(countColor(area, BLACK)).to.equal(1);
      });
    cy.menu('View', 'Zoom', 'Normal Size');
    expectMagnification(1);
  });

  it('zooms by View > Zoom > Custom', () => {
    cy.menu('View', 'Zoom', 'Custom...');
    chooseOption('Custom Zoom', 'zoom-2');
    cy.dialog('Custom Zoom').clickButton('OK');
    expectMagnification(2);
    cy.menu('View', 'Zoom', 'Custom...');
    chooseOption('Custom Zoom', 'zoom-8');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-custom-zoom').should('not.exist');
    expectMagnification(2);
  });

  it('puts a colour into the colour box by Options > Edit Colors', () => {
    cy.menu('Options', 'Edit Colors...');
    cy.dialog('Edit Colors')
      .find('[role="option"][aria-label="Red 255, Green 128, Blue 128"]')
      .first()
      .click();
    cy.dialog('Edit Colors').clickButton('OK');
    cy.paintApp().should(($app) => {
      const { drawingContext } = $app[0] as PaintAppElement;
      // The well that was chosen last, the first one, gets the colour.
      expect(cssToHex(drawingContext.palette[0])).to.equal('#ff8080');
      expect(cssToHex(drawingContext.colors.primary)).to.equal('#ff8080');
    });
  });

  // A finger's release goes to where it pressed, the question-mark button,
  // also after Esc has made the help catch the mouse.
  it('ends the question mark of a finger lifted after Esc', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes')
      .find('paint-window-title-bar-button[help]')
      .then(($button) => {
        const button = $button[0];
        const { left, top, width, height } = button.getBoundingClientRect();
        const send = (type: string, buttons: number): void => {
          button.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 7,
              pointerType: 'touch',
              isPrimary: true,
              button: 0,
              buttons,
              clientX: left + width / 2,
              clientY: top + height / 2,
              bubbles: true,
              composed: true,
              cancelable: true,
            }),
          );
        };
        send('pointerdown', 1);
        cy.pressKeys('Escape');
        cy.then(() => send('pointerup', 0));
      });
    cy.paintApp()
      .find('paint-window-help')
      .should(($layer) => expect($layer[0]).to.have.property('state', 'idle'));
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  it('closes About Paint with Esc', () => {
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-about').should('not.exist');
  });
});
