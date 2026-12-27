import type { PaintAppElement } from '../support/commands';

describe('Menus', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  const menuBar = (): Cypress.Chainable<JQuery> =>
    cy.paintApp().find('paint-menu-bar');

  it('opens a menu and chooses an entry by the keyboard', () => {
    cy.pressKeys('Alt');
    menuBar().find('li.active').should('contain.text', 'File');
    // From File to the left is Help, the last title.
    cy.pressKeys('ArrowLeft');
    cy.pressKeys('ArrowDown');
    menuBar().find('li[aria-expanded="true"]').should('contain.text', 'Help');
    cy.pressKeys('ArrowDown');
    cy.pressKeys('Enter');
    cy.dialog('About Paint');
  });

  it('opens a menu and chooses an entry by their underlined letters', () => {
    cy.pressKeys('Alt');
    cy.pressKeys('h');
    menuBar().find('li[aria-expanded="true"]').should('contain.text', 'Help');
    cy.pressKeys('a');
    cy.dialog('About Paint');
  });

  it('shows the tool tip of a tool when the pointer rests on it', () => {
    cy.paintApp()
      .find('paint-tool-box')
      .find('paint-tool[aria-label="Fill With Color"]')
      .hover();
    cy.paintApp()
      .find('paint-tool-box')
      .find('.tool-tip')
      .should('be.visible')
      .and('contain.text', 'Fill With Color');
    cy.paintApp()
      .find('paint-status-bar')
      .find('paint-inset-container')
      .first()
      .should('contain.text', 'Fills an area with the current drawing color.');
  });

  describe('tool tips', () => {
    // How long the pointer rests on a tool button before its tip shows.
    const delay = 1100;

    beforeEach(() => {
      // The tips wait by timers: these tests move them on by the clock.
      cy.clock().then((clock) => clock.restore());
      cy.clock(Date.now(), ['Date', 'setTimeout', 'clearTimeout']);
    });

    const toolBox = (): Cypress.Chainable<JQuery> =>
      cy.paintApp().find('paint-tool-box');
    const tip = (): Cypress.Chainable<JQuery> => toolBox().find('.tool-tip');
    const button = (name: string): Cypress.Chainable<JQuery> =>
      toolBox().find(`paint-tool[aria-label="${name}"]`);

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

    /** Moves the pointer, with no button held, to the given point. */
    const moveTo = (x: number, y: number): void => {
      toolBox().pointerAt('move', x, y, { buttons: 0 });
    };

    const shows = (text: string): void => {
      tip().should('be.visible').and('contain.text', text);
    };

    const restOn = (name: string): void => {
      button(name).hover();
      cy.tick(delay);
      shows(name);
    };

    // Measured in Windows 95 Paint: pressed on the picture, held onto a tool
    // button and released there without a move: the tip after the delay.
    it('shows the tip after a release that ends a drag from the picture', () => {
      cy.pointer('down', [20, 20]);
      atButton('Fill With Color', (x, y) => {
        // The picture holds the pointer, so the move and the release go to
        // it.
        cy.picture().then(($canvas) => {
          const init = {
            bubbles: true,
            composed: true,
            clientX: x,
            clientY: y,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
          };
          const canvas = $canvas[0];
          const view = canvas.ownerDocument.defaultView as Window &
            typeof globalThis;
          canvas.dispatchEvent(
            new view.PointerEvent('pointermove', {
              ...init,
              button: -1,
              buttons: 1,
            }),
          );
          canvas.dispatchEvent(
            new view.PointerEvent('pointerup', {
              ...init,
              button: 0,
              buttons: 0,
            }),
          );
        });
      });
      cy.tick(delay - 1);
      tip().should('not.be.visible');
      cy.tick(1);
      shows('Fill With Color');
    });

    // Measured in Windows 95 Paint: a key before the tip shows neither stops
    // nor restarts the delay; a key while it shows removes it, and a move
    // within the button brings it again after the full delay.
    it('lets a key remove only a shown tip', () => {
      button('Fill With Color').hover();
      cy.tick(600);
      cy.pressKeys('Ctrl');
      cy.tick(delay - 600);
      shows('Fill With Color');
      cy.pressKeys('Shift');
      tip().should('not.be.visible');
      atButton('Fill With Color', (x, y) => moveTo(x + 2, y));
      cy.tick(delay - 1);
      tip().should('not.be.visible');
      cy.tick(1);
      shows('Fill With Color');
    });

    // Measured in Windows 95 Paint: after a click on the button whose tip
    // showed, a move within it brings no tip, a move onto the neighbour its
    // tip at once.
    it("shows the neighbour's tip at once after a click", () => {
      restOn('Pencil');
      atButton('Pencil', (x, y) => {
        toolBox().pointerAt('down', x, y);
        toolBox().pointerAt('up', x, y);
        tip().should('not.be.visible');
        moveTo(x + 2, y);
      });
      cy.tick(3000);
      tip().should('not.be.visible');
      atButton('Brush', moveTo);
      shows('Brush');
    });

    // Measured in Windows 95 Paint: a press of the right button on a tool
    // with its tip shown keeps the tip, opens no menu and chooses nothing.
    it('keeps the tip at a press of the right button', () => {
      cy.selectTool('Brush');
      restOn('Pencil');
      atButton('Pencil', (x, y) => {
        const right = { button: 2, buttons: 2 };
        toolBox().pointerAt('down', x, y, right);
        button('Pencil').then(($button) => {
          const menu = new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            composed: true,
            button: 2,
          });
          $button[0].dispatchEvent(menu);
          cy.wrap(menu).its('defaultPrevented').should('be.true');
        });
        toolBox().pointerAt('up', x, y, { button: 2, buttons: 0 });
      });
      shows('Pencil');
      cy.paintApp().should(($app) => {
        expect(
          ($app[0] as PaintAppElement).drawingContext.tool.tooltip,
        ).to.equal('Brush');
      });
    });
  });

  (
    [
      ['Tool Box', 'paint-tool-box'],
      ['Color Box', 'paint-color-box'],
      ['Status Bar', 'paint-status-bar'],
    ] as const
  ).forEach(([caption, element]) => {
    it(`hides and shows the ${caption} by the View menu`, () => {
      cy.paintApp().find(element).should('be.visible');
      cy.menu('View', caption);
      cy.paintApp().find(element).should('not.exist');
      cy.menu('View', caption);
      cy.paintApp().find(element).should('be.visible');
    });
  });

  it('shows and hides the thumbnail by the View menu while zoomed in', () => {
    cy.menu('View', 'Zoom', 'Large Size');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp()
      .find('paint-dialog-thumbnail')
      .find('paint-window')
      .should('be.visible');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
  });
});
