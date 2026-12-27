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

  it('keeps the active bar at a right click on the picture', () => {
    cy.selectTool('Pencil');
    cy.chooseColor('#FF0000', 'right');
    cy.pressKeys('Alt');
    cy.pointer('down', [20, 20], { button: 'right' });
    cy.pointer('up', [20, 20], { button: 'right' });
    menuBar().find('li.active').should('contain.text', 'File');
    // Nothing is drawn in the secondary colour.
    cy.picture()
      .pixels(20, 20, 1, 1)
      .its('rows')
      .should('deep.equal', [['#ffffff']]);
    cy.pressKeys('Escape');
    menuBar().find('li.active').should('not.exist');
  });

  /**
   * Finds the entry of View's menu with the given caption.
   */
  const viewEntry = (caption: string): Cypress.Chainable<JQuery> =>
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('[role^="menuitem"]')
      .filter((_, entry) => entry.children[1]?.textContent?.trim() === caption);

  const normalSize = (): Cypress.Chainable<JQuery> =>
    menuBar().find('paint-menu.submenu').find('[role^="menuitem"]').first();

  /**
   * Opens View and lets the pointer rest on Zoom until its sub menu shows,
   * with the clock of the page stopped if asked.
   */
  function restOnZoom(clock = false): void {
    if (clock) {
      cy.clock();
    }
    cy.menu('View');
    viewEntry('Zoom').children().eq(1).hover();
    if (clock) {
      // The delay of the sub menus.
      cy.tick(400);
    }
    menuBar().find('paint-menu.submenu').should('be.visible');
  }

  const subMenuHighlight = (): Cypress.Chainable<JQuery> =>
    menuBar().find('paint-menu.submenu').find('.menu-entry.highlighted');

  it('gives Down to a sub menu that the pointer opened', () => {
    restOnZoom();
    cy.pressKeys('ArrowDown');
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('Escape');
    menuBar().find('paint-menu.submenu').should('not.exist');
    menuBar().find('li[aria-expanded="true"]').should('contain.text', 'View');
  });

  /**
   * Tells an element of a menu that the pointer has left it, for the given
   * element if there is one.
   */
  function leave(
    $element: JQuery,
    onto?: Element,
    at?: { clientX: number; clientY: number },
  ): void {
    const view = $element[0].ownerDocument.defaultView as Window &
      typeof globalThis;
    $element[0].dispatchEvent(
      new view.PointerEvent('pointerleave', {
        pointerType: 'mouse',
        relatedTarget: onto,
        ...at,
      }),
    );
  }

  /**
   * Moves the pointer into the sub menu onto Normal Size and straight back
   * onto Zoom.
   */
  function throughNormalSize(): void {
    normalSize().children().eq(1).hover();
    subMenuHighlight().should('contain.text', 'Normal Size');
    // The pointer leaves the entry on its way back onto Zoom.
    normalSize().then(($entry) => leave($entry));
    viewEntry('Zoom').children().eq(1).hover();
  }

  it('keeps the keys in the sub menu when the pointer comes back', () => {
    restOnZoom();
    throughNormalSize();
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('ArrowDown');
    subMenuHighlight().should('contain.text', 'Large Size');
    cy.pressKeys('Escape');
    subMenuHighlight().should('contain.text', 'Normal Size');
  });

  /**
   * Moves the pointer into the sub menu onto Normal Size and out onto the
   * picture: it leaves the entry and Zoom at once.
   */
  function outOfNormalSize(): void {
    normalSize().children().eq(1).hover();
    subMenuHighlight().should('contain.text', 'Normal Size');
    normalSize().then(($entry) => leave($entry));
    viewEntry('Zoom').then(($entry) => leave($entry));
  }

  it('forgets the sub menu entry when the pointer comes back from outside', () => {
    restOnZoom();
    outOfNormalSize();
    viewEntry('Zoom').children().eq(1).hover();
    subMenuHighlight().should('not.exist');
    cy.pressKeys('ArrowDown');
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('Escape');
    menuBar().find('paint-menu.submenu').should('not.exist');
  });

  it('keeps a sub menu shown for a moment while the keys act in the menu', () => {
    restOnZoom(true);
    throughNormalSize();
    viewEntry('Zoom').then(($entry) => leave($entry));
    viewEntry('Status Bar').children().eq(1).hover();
    viewEntry('Status Bar').should('have.class', 'highlighted');
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('ArrowDown');
    viewEntry('Zoom').should('have.class', 'highlighted');
    menuBar().find('paint-menu.submenu').should('not.exist');
    cy.tick(1000);
    menuBar().find('paint-menu.submenu').should('not.exist');
  });

  it('closes a sub menu after the delay when the pointer moves on', () => {
    restOnZoom(true);
    viewEntry('Zoom').then(($entry) => leave($entry));
    viewEntry('View Bitmap').children().eq(1).hover();
    cy.tick(399);
    menuBar().find('paint-menu.submenu').should('be.visible');
    cy.tick(1);
    menuBar().find('paint-menu.submenu').should('not.exist');
  });

  it('closes a sub menu at once when the pointer moves onto a separator', () => {
    restOnZoom(true);
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('paint-ruler')
      .first()
      .then(($ruler) =>
        viewEntry('Zoom').then(($entry) => leave($entry, $ruler[0])),
      );
    menuBar().find('paint-menu.submenu').should('not.exist');
    viewEntry('Zoom').should('not.have.class', 'highlighted');
  });

  it('keeps a sub menu when the pointer leaves the menu by its border', () => {
    restOnZoom(true);
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('div.frame')
      .first()
      .then(($frame) =>
        viewEntry('Zoom').then(($entry) => {
          // One pixel left of the entry, on the frame's room and border.
          const frame = $frame[0].getBoundingClientRect();
          const entry = $entry[0].children[1].getBoundingClientRect();
          leave($entry, $frame[0], {
            clientX: frame.left + 1,
            clientY: entry.top + entry.height / 2,
          });
        }),
      );
    menuBar().find('paint-menu.submenu').should('be.visible');
    viewEntry('Zoom').should('have.class', 'highlighted');
  });

  it('keeps a sub menu at Enter after the pointer left it, Left highlighting', () => {
    restOnZoom();
    outOfNormalSize();
    cy.pressKeys('Enter');
    menuBar().find('li[aria-expanded="true"]').should('contain.text', 'View');
    menuBar().find('paint-menu.submenu').should('be.visible');
    cy.pressKeys('ArrowLeft');
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('Escape');
    menuBar().find('paint-menu.submenu').should('not.exist');
    menuBar().find('li[aria-expanded="true"]').should('contain.text', 'View');
  });

  it('takes the highlight from a sub menu opened by keys for the pointer', () => {
    cy.pressKeys('Alt');
    cy.pressKeys('v');
    cy.pressKeys('z');
    subMenuHighlight().should('contain.text', 'Normal Size');
    // The pointer that rests where the keys found it counts once it moves.
    viewEntry('Zoom').children().eq(0).hover();
    viewEntry('Zoom').children().eq(1).hover();
    subMenuHighlight().should('not.exist');
    cy.pressKeys('Enter');
    menuBar().find('paint-menu.submenu').should('be.visible');
    cy.pressKeys('Escape');
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('Escape');
    menuBar().find('paint-menu.submenu').should('not.exist');
  });

  it('closes a sub menu that the pointer opened with Left', () => {
    restOnZoom();
    cy.pressKeys('ArrowLeft');
    menuBar().find('paint-menu.submenu').should('not.exist');
    menuBar()
      .find('paint-menu')
      .find('.menu-entry.highlighted')
      .should('contain.text', 'Zoom');
  });

  it('chooses an entry of a sub menu that the pointer opened by its letter', () => {
    restOnZoom();
    cy.pressKeys('Enter');
    menuBar().find('paint-menu.submenu').should('be.visible');
    cy.pressKeys('l');
    cy.paintApp().its('0.drawingContext.magnifierSize').should('equal', 4);
  });

  it('leaves a right press on the page to the page', () => {
    cy.document().then((doc) => {
      const field = doc.createElement('textarea');
      field.id = 'page-field';
      doc.body.append(field);
    });
    cy.get('#page-field').then(($field) => {
      $field[0].addEventListener('pointerdown', cy.spy().as('pagePress'));
    });
    cy.pressKeys('Alt');
    menuBar().find('li.active').should('exist');
    cy.get('#page-field').then(($field) => {
      const view = $field[0].ownerDocument.defaultView as Window &
        typeof globalThis;
      $field[0].dispatchEvent(
        new view.PointerEvent('pointerdown', {
          bubbles: true,
          composed: true,
          button: 2,
          buttons: 2,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true,
        }),
      );
    });
    cy.get('@pagePress').should('have.been.calledOnce');
    menuBar().find('li.active').should('not.exist');
  });

  it('shows the arrow over the handles while the bar is active', () => {
    const handle = (): Cypress.Chainable<JQuery> =>
      cy
        .paintApp()
        .find('paint-canvas')
        .find('paint-handle[data-handle="corner"]');
    handle().should('have.css', 'cursor').and('contain', 'nwse-resize');
    cy.pressKeys('Alt');
    handle().should('have.css', 'cursor', 'default');
    cy.pressKeys('Escape');
    handle().should('have.css', 'cursor').and('contain', 'nwse-resize');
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

    /**
     * Expects no tip once the tool box has drawn what its timers did: a
     * check right after the clock moved could see the box before that.
     */
    const hidden = (): void => {
      toolBox().then(
        ($box) =>
          ($box[0] as HTMLElement & { updateComplete: Promise<boolean> })
            .updateComplete,
      );
      tip().should('not.be.visible');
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
      hidden();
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
      hidden();
      atButton('Fill With Color', (x, y) => moveTo(x + 2, y));
      cy.tick(delay - 1);
      hidden();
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
        hidden();
        moveTo(x + 2, y);
      });
      cy.tick(3000);
      hidden();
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

    /**
     * Sends a pointer event to the named tool button at once, without
     * moving the clock, at its centre or the given pixels right of it.
     */
    const sendTo = (
      name: string,
      type: string,
      init: PointerEventInit,
      dx = 0,
    ) => {
      button(name).then(($button) => {
        const element = $button[0];
        const rect = element.getBoundingClientRect();
        const view = element.ownerDocument.defaultView as Window &
          typeof globalThis;
        element.dispatchEvent(
          new view.PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            composed: true,
            clientX: rect.left + rect.width / 2 + dx,
            clientY: rect.top + rect.height / 2,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            ...init,
          }),
        );
      });
    };

    /** Moves the pointer off the tool box onto the picture. */
    const leaveToPicture = (): void => {
      toolBox().then(($box) => {
        const view = $box[0].ownerDocument.defaultView as Window &
          typeof globalThis;
        $box[0].dispatchEvent(
          new view.PointerEvent('pointerleave', {
            pointerId: 1,
            pointerType: 'mouse',
          }),
        );
      });
    };

    // Measured in Windows 95 Paint: the wait begun on a button runs on while
    // the pointer is on the picture; back on the button at exactly the pixel
    // left before it ends, the tip shows when it ends.
    it('lets the wait run on back at the same pixel', () => {
      button('Fill With Color').hover();
      cy.tick(550);
      leaveToPicture();
      cy.tick(100);
      sendTo('Fill With Color', 'pointermove', { button: -1, buttons: 0 });
      cy.tick(delay - 651);
      hidden();
      cy.tick(1);
      shows('Fill With Color');
    });

    // Measured in Windows 95 Paint: back 5 pixels away, a full wait from the
    // return.
    it('begins a full wait back 5 pixels away', () => {
      button('Fill With Color').hover();
      cy.tick(550);
      leaveToPicture();
      cy.tick(100);
      sendTo('Fill With Color', 'pointermove', { button: -1, buttons: 0 }, 5);
      cy.tick(delay - 1);
      hidden();
      cy.tick(1);
      shows('Fill With Color');
    });

    // Measured in Windows 95 Paint: pressed on the Pencil with its tip shown,
    // held onto the Brush and released there: no tip, also after a move.
    it('shows no tip after a press held onto another button', () => {
      restOn('Pencil');
      sendTo('Pencil', 'pointerdown', { button: 0, buttons: 1 });
      sendTo('Brush', 'pointermove', { button: -1, buttons: 1 });
      sendTo('Brush', 'pointerup', { button: 0, buttons: 0 });
      sendTo('Brush', 'pointermove', { button: -1, buttons: 0 });
      cy.tick(3000);
      hidden();
    });

    // Measured in Windows 95 Paint: a click on the button before its tip
    // shows: no tip; then onto the next button: its tip at once.
    it("shows the neighbour's tip at once after a click before the tip", () => {
      button('Pencil').hover();
      cy.tick(550);
      sendTo('Pencil', 'pointerdown', { button: 0, buttons: 1 });
      sendTo('Pencil', 'pointerup', { button: 0, buttons: 0 });
      cy.tick(3000);
      hidden();
      sendTo('Brush', 'pointermove', { button: -1, buttons: 0 });
      shows('Brush');
    });

    // Measured in Windows 95 Paint: onto the options box below the buttons,
    // the tip goes; back on a button after 2 seconds, its tip at once.
    it('shows the tip at once back from the options box', () => {
      restOn('Pencil');
      toolBox()
        .find('paint-inset-container')
        .then(($options) => {
          const rect = $options[0].getBoundingClientRect();
          moveTo(rect.left + rect.width / 2, rect.top + rect.height / 2);
        });
      hidden();
      cy.tick(2000);
      sendTo('Pencil', 'pointermove', { button: -1, buttons: 0 });
      shows('Pencil');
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
