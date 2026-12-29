import { BLACK, countColor, pixelAt, readArea, WHITE } from '../support/pixels';

/**
 * A box of the page, as [left, top, width, height].
 */
type Rect = [number, number, number, number];

const toRect = (element: Element): Rect => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left, top, width, height];
};

/**
 * An element that tells when it has drawn its last change.
 */
interface LitLike {
  updateComplete: Promise<boolean>;
}

const thumbnail = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  cy.paintApp().find('paint-dialog-thumbnail').find('paint-window');

/**
 * Shows the picture at 400 % with the thumbnail, which floats at its first
 * place, 12 pixels right of and below the main view's first pixel: at a
 * first visit the thumbnail is on and shows with the first zoom.
 */
function showThumbnail(): void {
  cy.menu('View', 'Zoom', 'Large Size');
  thumbnail().should('be.visible');
}

/**
 * Yields the main view's box once the layout has settled: the thumbnail
 * lies 12 pixels right of and below its first pixel at first.
 */
function viewRect(): Cypress.Chainable<Rect> {
  return cy
    .paintApp()
    .find('paint-canvas')
    .find('div.scroll-container')
    .then(($view) => toRect($view[0]));
}

/**
 * Presses the thumbnail's title 40 pixels right of and 9 below its upper
 * left corner, moves the pointer by each of the given distances from the
 * press and releases it at the last.
 */
function dragTitle(
  moves: [number, number][],
  init: PointerEventInit = {},
): void {
  thumbnail().then(($window) => {
    const [left, top] = toRect($window[0]);
    const press = { x: left + 40, y: top + 9 };
    cy.wrap($window).pointerAt('down', press.x, press.y, init);
    moves.forEach(([dx, dy]) =>
      cy.wrap($window).pointerAt('move', press.x + dx, press.y + dy, init),
    );
    const [dx, dy] = moves[moves.length - 1];
    cy.wrap($window).pointerAt('up', press.x + dx, press.y + dy, init);
  });
}

/**
 * Expects the thumbnail at the given place from the main view's first
 * pixel, in the given size, docked or floating.
 */
function expectThumbnail([x, y, width, height]: Rect, docked: boolean): void {
  viewRect().then(([left, top]) => {
    thumbnail().should(($window) => {
      expect(toRect($window[0]), 'box').to.eql([
        left + x,
        top + y,
        width,
        height,
      ]);
      expect($window[0].hasAttribute('untitled'), 'docked').to.eq(docked);
    });
  });
}

/**
 * Docks the thumbnail from its first place by a title drag of 2 pixels.
 */
function dock(): void {
  dragTitle([[2, 0]]);
  expectThumbnail([12, 12, 120, 104], true);
}

describe('Thumbnail docking', () => {
  beforeEach(() => {
    cy.openPaint();
    showThumbnail();
  });

  it('docks in place at the first move of its title, not at one pixel', () => {
    expectThumbnail([12, 12, 120, 120], false);
    dragTitle([[1, 0]]);
    expectThumbnail([12, 12, 120, 120], false);
    dragTitle([
      [1, 0],
      [-3, 0],
      [80, 90],
    ]);
    expectThumbnail([12, 12, 120, 104], true);
  });

  it('does not dock when the first move leaves the zone', () => {
    // 46 pixels right of the view's first pixel after the first move.
    dragTitle([
      [34, 0],
      [60, 0],
    ]);
    expectThumbnail([72, 12, 120, 120], false);
    // From 69 pixels, back to the first place: nothing later docks it.
    dragTitle([
      [-3, 0],
      [-60, 0],
    ]);
    expectThumbnail([12, 12, 120, 120], false);
  });

  it('docks from the zone that follows the view', () => {
    cy.menu('View', 'Tool Box');
    // The view begins further left: the window's first place lies outside.
    viewRect().then(([left]) =>
      thumbnail().then(($window) => {
        const [x] = toRect($window[0]);
        expect(x - left, 'from the view').to.be.greaterThan(45);
      }),
    );
    dragTitle([[2, 0]]);
    thumbnail().should('not.have.attr', 'untitled');
  });

  it('never docks by a finger', () => {
    dragTitle([[2, 0]], { pointerType: 'touch' });
    expectThumbnail([14, 12, 120, 120], false);
  });

  it('shows the picture with a teal strip while docked', () => {
    dock();
    cy.paintApp()
      .find('paint-dialog-thumbnail')
      .find('canvas')
      .should(($canvas) => {
        const area = readArea($canvas[0], 0, 0, 4, 4);
        expect(pixelAt(area, 2, 2), 'strip').to.equal('#008080');
        expect(pixelAt(area, 3, 3), 'picture').to.equal(WHITE);
      });
  });

  it('stays docked when hidden and shown again', () => {
    dock();
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    expectThumbnail([12, 12, 120, 104], true);
  });

  it('comes back docked at the view’s corner after a restart', () => {
    dock();
    cy.openPaint();
    cy.menu('View', 'Zoom', 'Large Size');
    expectThumbnail([0, 0, 120, 104], true);
  });

  /**
   * Expects the docked thumbnail at the view's corner in the largest size a
   * docking gives, from the view's room without its scroll bars.
   */
  function expectDockedAtCap(): void {
    // Both scroll bars show at 400 % before the view's room is read.
    cy.paintApp()
      .find('paint-canvas')
      .find('paint-scroll-bar')
      .should('have.length', 2);
    cy.paintApp()
      .find('paint-canvas')
      .find('div.scroll-container')
      .then(($view) => {
        const { clientWidth, clientHeight } = $view[0];
        expectThumbnail(
          [
            0,
            0,
            Math.floor((clientWidth - 1) / 2),
            Math.floor(clientHeight / 2),
          ],
          true,
        );
      });
  }

  [
    { name: 'zooming in', shown: true },
    { name: 'Show Thumbnail', shown: false },
  ].forEach(({ name, shown }) => {
    it(`comes back docked no larger than the view allows, by ${name}`, () => {
      // A view wide enough that half of it is more than the thumbnail's
      // size before the scroll bars show.
      cy.viewport(1322, 900);
      cy.window().then((win) => {
        win.localStorage.setItem(
          'paint.thumbnailWindow',
          JSON.stringify({ docked: { width: 1000, height: 784 } }),
        );
        win.localStorage.setItem('paint.showThumbnail', String(shown));
      });
      cy.openPaint();
      cy.pressKeys('Ctrl+PageDown');
      if (!shown) {
        cy.menu('View', 'Zoom', 'Show Thumbnail');
      }
      expectDockedAtCap();
    });
  });

  it('comes back docked at 72 by 72 after docking the smallest window', () => {
    cy.window().then((win) =>
      win.localStorage.setItem(
        'paint.thumbnailWindow',
        JSON.stringify({ window: { x: 200, y: 100, width: 64, height: 64 } }),
      ),
    );
    cy.openPaint();
    cy.menu('View', 'Zoom', 'Large Size');
    viewRect().then(([viewLeft, viewTop]) =>
      thumbnail().then(($window) => {
        const [left, top] = toRect($window[0]);
        dragTitle([[viewLeft + 12 - left, viewTop + 12 - top]]);
        expectThumbnail([left - viewLeft, top - viewTop, 72, 72], true);
      }),
    );
    cy.window().should((win) =>
      expect(
        JSON.parse(win.localStorage.getItem('paint.thumbnailWindow') ?? '')
          .docked,
      ).to.eql({ width: 64, height: 48 }),
    );
    cy.openPaint();
    cy.menu('View', 'Zoom', 'Large Size');
    expectThumbnail([0, 0, 72, 72], true);
  });

  it('comes back floating where it was after a restart', () => {
    dragTitle([
      [100, 100],
      [150, 120],
    ]);
    expectThumbnail([162, 132, 120, 120], false);
    cy.openPaint();
    cy.menu('View', 'Zoom', 'Large Size');
    expectThumbnail([162, 132, 120, 120], false);
  });

  /**
   * Presses the docked window 60 pixels right of and 54 below its corner,
   * moves the pointer by the given distance and yields the outline's box
   * while the button is still held.
   */
  function holdInside(dx: number, dy: number): Cypress.Chainable<Rect> {
    return thumbnail().then(($window) => {
      const [left, top] = toRect($window[0]);
      cy.wrap($window).pointerAt('down', left + 60, top + 54);
      cy.wrap($window).pointerAt('move', left + 60 + dx, top + 54 + dy);
      return cy
        .paintApp()
        .find('paint-dialog-thumbnail')
        .find('paint-bar-outline[dotted]')
        .then(($outline) => {
          const [x, y, width, height] = toRect($outline[0]);
          return [x - left, y - top, width, height] as Rect;
        });
    });
  }

  /**
   * Moves the held pointer to the given distance from the press of
   * holdInside() and yields the outline's box then.
   */
  function holdBy(dx: number, dy: number): Cypress.Chainable<Rect> {
    return thumbnail().then(($window) => {
      const [left, top] = toRect($window[0]);
      cy.wrap($window).pointerAt('move', left + 60 + dx, top + 54 + dy);
      return cy
        .paintApp()
        .find('paint-dialog-thumbnail')
        .find('paint-bar-outline[dotted]')
        .should(($outline) =>
          expect(toRect($outline[0])[0] - left, 'moved').to.equal(dx),
        )
        .then(($outline) => {
          const [x, y, width, height] = toRect($outline[0]);
          return [x - left, y - top, width, height] as Rect;
        });
    });
  }

  function release(): void {
    thumbnail().pointerAt('up', 0, 0);
  }

  it('stays docked when a drag inside ends in the zone', () => {
    dock();
    holdInside(33, 0).should('eql', [33, 0, 120, 104]);
    release();
    expectThumbnail([12, 12, 120, 104], true);
    cy.paintApp().find('paint-bar-outline').should('not.exist');
  });

  it('floats where a drag inside ends outside the zone', () => {
    dock();
    holdInside(34, 0).should('eql', [34, 0, 120, 120]);
    release();
    expectThumbnail([46, 12, 120, 120], false);
  });

  it('stays docked when the right button ends a drag inside', () => {
    dock();
    holdInside(50, 0);
    thumbnail().pointerAt('move', 0, 0, { button: 2, buttons: 3 });
    cy.paintApp().find('paint-bar-outline').should('not.exist');
    thumbnail().pointerAt('move', 0, 0, { button: 0, buttons: 2 });
    thumbnail().pointerAt('up', 0, 0, { button: 2 });
    expectThumbnail([12, 12, 120, 104], true);
  });

  it('is sized by its frame while docked, and a click leaves it', () => {
    dock();
    thumbnail().then(($window) => {
      const [left, top, width] = toRect($window[0]);
      // Inward, where the window still hears the pointer without a capture.
      cy.wrap($window).pointerAt('down', left + width - 2, top + 50);
      cy.wrap($window).pointerAt('move', left + width - 22, top + 50);
      cy.wrap($window).pointerAt('up', left + width - 22, top + 50);
      cy.wrap($window).pointerAt('down', left + 60, top + 50);
      cy.wrap($window).pointerAt('up', left + 60, top + 50);
    });
    expectThumbnail([12, 12, 100, 104], true);
    // Hidden and shown again, or after 100 % and back, it keeps that size.
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    expectThumbnail([12, 12, 100, 104], true);
    cy.menu('View', 'Zoom', 'Normal Size');
    cy.menu('View', 'Zoom', 'Large Size');
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    expectThumbnail([12, 12, 100, 104], true);
  });

  it('stays docked when a drag inside goes out and back into the zone', () => {
    dock();
    holdInside(50, 0).should('eql', [50, 0, 120, 120]);
    holdBy(30, 0).should('eql', [30, 0, 120, 104]);
    release();
    expectThumbnail([12, 12, 120, 104], true);
  });

  it('does nothing at the left side and the dead part of its frame', () => {
    dock();
    thumbnail().then(($window) => {
      const [left, top, width] = toRect($window[0]);
      // The left side, the top side, the sunken edge at the left and at the
      // top, and the right side's first 22 rows.
      [
        [left + 1, top + 50],
        [left + 50, top + 1],
        [left + 4, top + 50],
        [left + 50, top + 5],
        [left + width - 2, top + 10],
      ].forEach(([x, y]) => {
        cy.wrap($window).pointerAt('down', x, y);
        cy.wrap($window).pointerAt('move', x - 10, y + 5);
        cy.paintApp().find('paint-bar-outline').should('not.exist');
        cy.wrap($window).pointerAt('up', x - 10, y + 5);
      });
    });
    expectThumbnail([12, 12, 120, 104], true);
    cy.picture()
      .pixels(0, 0, 1, 1)
      .should((area) => expect(pixelAt(area, 0, 0)).to.equal(WHITE));
  });

  it('undocks only by a move when docked outside the zone', () => {
    // Floating 48 rows below the view's first row, then docked there by a
    // title drag whose first move leads 3 rows up into the zone.
    dragTitle([
      [0, 34],
      [0, 36],
    ]);
    expectThumbnail([12, 48, 120, 120], false);
    dragTitle([[0, -3]]);
    expectThumbnail([12, 48, 120, 104], true);
    thumbnail().then(($window) => {
      const [left, top] = toRect($window[0]);
      cy.wrap($window).pointerAt('down', left + 60, top + 54);
      cy.wrap($window).pointerAt('move', left + 60, top + 54);
      // Once the element has drawn what the press and the move gave.
      cy.paintApp()
        .find('paint-dialog-thumbnail')
        .then(($dialog) => ($dialog[0] as unknown as LitLike).updateComplete);
      cy.paintApp().find('paint-bar-outline').should('not.exist');
      cy.wrap($window).pointerAt('up', left + 60, top + 54);
    });
    expectThumbnail([12, 48, 120, 104], true);
    holdInside(1, 0).should('eql', [1, 0, 120, 120]);
    release();
    expectThumbnail([13, 48, 120, 120], false);
  });

  it('keeps its docked size when the view gets smaller', () => {
    cy.window().then((win) =>
      win.localStorage.setItem(
        'paint.thumbnailWindow',
        JSON.stringify({ window: { x: 200, y: 100, width: 120, height: 400 } }),
      ),
    );
    cy.openPaint();
    cy.menu('View', 'Zoom', 'Large Size');
    thumbnail().should('be.visible');
    cy.menu('View', 'Color Box');
    viewRect().then(([viewLeft, viewTop, , viewHeight]) =>
      thumbnail().then(($window) => {
        const [left, top] = toRect($window[0]);
        dragTitle([[viewLeft + 12 - left, viewTop + 12 - top]]);
        const height = Math.floor(viewHeight / 2);
        expectThumbnail([left - viewLeft, top - viewTop, 120, height], true);
        cy.menu('View', 'Color Box');
        viewRect().should(([, , , smaller]) =>
          expect(Math.floor(smaller / 2), 'cap').to.be.lessThan(height),
        );
        expectThumbnail([left - viewLeft, top - viewTop, 120, height], true);
        // Kept is the size it docked from, less the title bar.
        cy.window().should((win) =>
          expect(
            JSON.parse(win.localStorage.getItem('paint.thumbnailWindow') ?? '')
              .docked,
          ).to.eql({ width: 120, height: 384 }),
        );
      }),
    );
  });

  it('counts the dotted outline’s checker from the frame', () => {
    dock();
    holdInside(1, 0);
    cy.paintApp()
      .find('paint-dialog-thumbnail')
      .find('paint-bar-outline[dotted]')
      .should(($outline) => {
        const { box } = $outline[0] as unknown as {
          box: { x: number; y: number; width: number; height: number };
        };
        const position = (side: string): string =>
          getComputedStyle(
            $outline[0].shadowRoot?.querySelector(side) as Element,
          ).backgroundPosition;
        const { x, y, width, height } = box;
        expect(position('.top'), 'top').to.equal(`${-x}px ${-y}px`);
        expect(position('.left'), 'left').to.equal(`${-x}px ${-y - 1}px`);
        expect(position('.right'), 'right').to.equal(
          `${-(x + width - 1)}px ${-y - 1}px`,
        );
        expect(position('.bottom'), 'bottom').to.equal(
          `${-x}px ${-(y + height - 1)}px`,
        );
      });
    release();
  });

  /**
   * Opens Image > Attributes by its keys and yields the dialog's box, then
   * closes it.
   */
  function attributesRect(): Cypress.Chainable<Rect> {
    cy.pressKeys('Ctrl+E');
    return cy.dialog('Attributes').then(($dialog) => {
      const rect = toRect($dialog[0]);
      cy.dialog('Attributes').clickButton('Cancel');
      cy.paintApp()
        .find('paint-window[aria-label="Attributes"]')
        .should('not.exist');
      return cy.wrap(rect);
    });
  }

  it('leaves the dialogs to Paint’s window while docked', () => {
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
    attributesRect().then((fromPaint) => {
      cy.menu('View', 'Zoom', 'Show Thumbnail');
      // The press on its title made it active; docked, Paint is again.
      dock();
      thumbnail().should('have.attr', 'inactive');
      attributesRect().should('eql', fromPaint);
      thumbnail().then(($window) => {
        const [left, top] = toRect($window[0]);
        cy.wrap($window).pointerAt('down', left + 60, top + 54);
        cy.wrap($window).pointerAt('up', left + 60, top + 54);
      });
      thumbnail().should('have.attr', 'inactive');
      attributesRect().should('eql', fromPaint);
      // Taken off, a click makes it the active window again.
      holdInside(50, 0);
      release();
      thumbnail().find('canvas').click();
      thumbnail().should('not.have.attr', 'inactive');
      attributesRect().should('not.eql', fromPaint);
    });
  });

  it('opens its menu by the right button while docked', () => {
    dock();
    cy.paintApp()
      .find('paint-dialog-thumbnail')
      .find('canvas')
      .then(($view) => {
        const [left, top, width, height] = toRect($view[0]);
        cy.wrap($view).rightclick();
        cy.paintApp()
          .find('paint-dialog-thumbnail')
          .find('paint-context-menu')
          .should(($menu) => {
            const { position } = $menu[0] as unknown as {
              position?: { x: number; y: number };
            };
            expect(position).to.eql({
              x: left + width / 2,
              y: top + height / 2,
            });
          });
      });
    expectThumbnail([12, 12, 120, 104], true);
  });

  it('lets a stroke from the picture go on under the docked window', () => {
    dock();
    thumbnail().then(($window) => {
      const [left, top, width] = toRect($window[0]);
      const y = top + 50;
      cy.picture().pointerAt('down', left + width + 40, y);
      [width, width / 2, 10].forEach((x) =>
        cy.picture().pointerAt('move', left + x, y),
      );
      // The pointer goes through the window to the picture, which keeps
      // the tool's pointer.
      thumbnail().should('have.css', 'pointer-events', 'none');
      cy.picture().pointerAt('up', left + 10, y);
      thumbnail().should('not.have.css', 'pointer-events', 'none');
      // The picture's pixels under the window are black.
      cy.picture().then(($canvas) => {
        const canvasBox = $canvas[0].getBoundingClientRect();
        const pixelX = Math.floor((left + width / 2 - canvasBox.left) / 4);
        const pixelY = Math.floor((y - canvasBox.top) / 4);
        cy.picture()
          .pixels(pixelX, pixelY, 1, 1)
          .should((area) =>
            expect(pixelAt(area, pixelX, pixelY)).to.equal(BLACK),
          );
      });
    });
    expectThumbnail([12, 12, 120, 104], true);
  });
});

describe('Thumbnail view', () => {
  beforeEach(() => {
    cy.openPaint();
    showThumbnail();
  });

  /**
   * Yields the thumbnail's menu, open or not.
   */
  const thumbnailMenu = (): Cypress.Chainable<JQuery<HTMLElement>> =>
    cy.paintApp().find('paint-dialog-thumbnail').find('paint-context-menu');

  /**
   * Expects the thumbnail's menu to be open or closed.
   */
  const expectMenu = (open: boolean): void => {
    thumbnailMenu().should(($menu) => {
      const { position } = $menu[0] as unknown as { position?: unknown };
      expect(position !== undefined, 'menu').to.eq(open);
    });
  };

  it('opens no menu on the sunken edge around the view', () => {
    const edge = (): Cypress.Chainable<JQuery<HTMLElement>> =>
      thumbnail().find('.edge');
    // Measured in Windows 95 Paint: the left and the top side of the edge.
    [
      [0, 40],
      [1, 40],
      [40, 0],
      [40, 1],
    ].forEach(([x, y]) => {
      edge().rightclick(x, y);
      expectMenu(false);
      thumbnail().should('not.have.attr', 'inactive');
    });
    // The first pixel inside the edge belongs to the view.
    edge().rightclick(2, 40);
    expectMenu(true);
  });

  // Measured in Windows 95 Paint (3 of 3): the silver row below the title
  // belongs to the title, whose menu the right button opens there.
  it('opens the menu of the title bar on the row below the title', () => {
    thumbnail().find('.edge').parent().rightclick(40, 0);
    expectMenu(false);
    cy.paintApp()
      .find('paint-window-title-menu')
      .find('paint-context-menu')
      .its('0.position')
      .should('exist');
  });

  it('opens no menu of the title bar for a right press in the view released on the row', () => {
    thumbnail()
      .find('.edge')
      .trigger('pointerdown', { button: 2, buttons: 2, pointerId: 1 });
    thumbnail()
      .find('.edge')
      .parent()
      .trigger('pointerup', 40, 0, { button: 2, buttons: 0, pointerId: 1 });
    // The layer of the title bars' menus comes with the first of them.
    cy.paintApp().find('paint-window-title-menu').should('not.exist');
  });

  it('opens no menu of the title bar for a press on the picture after one on the row released there', () => {
    const right = { button: 2, buttons: 2 };
    const released = { button: 2, buttons: 0 };
    thumbnail()
      .find('.edge')
      .parent()
      .then(($row) => {
        const row = $row[0].getBoundingClientRect();
        const [rowX, rowY] = [row.left + 40, row.top + 0.5];
        cy.picture().then(($canvas) => {
          const picture = $canvas[0].getBoundingClientRect();
          const [x, y] = [picture.left + 3, picture.top + 3];
          cy.paintApp().pointerAt('down', rowX, rowY, right);
          cy.paintApp().pointerAt('up', x, y, released);
          cy.paintApp().pointerAt('down', x, y, right);
          cy.paintApp().pointerAt('up', rowX, rowY, released);
        });
      });
    cy.paintApp().find('paint-window-title-menu').should('not.exist');
  });

  it('shows the line of a new free-form box while it is drawn', () => {
    /**
     * Expects at least the given number of black pixels in the view.
     */
    const expectBlackInView = (least: number): void => {
      thumbnail()
        .find<HTMLCanvasElement>('canvas')
        .should(($canvas) => {
          const { width, height } = $canvas[0];
          const area = readArea($canvas[0], 0, 0, width, height);
          expect(countColor(area, BLACK)).to.be.at.least(least);
        });
    };
    cy.selectTool('Free-Form Select');
    cy.picture().then(($canvas) => {
      const { left, top } = $canvas[0].getBoundingClientRect();
      let x = left + 200;
      let y = top + 200;
      cy.picture().pointerAt('down', x, y);
      for (let step = 0; step < 25; step++) {
        x += 4;
        y += 2;
        cy.picture().pointerAt('move', x, y);
      }
      for (let step = 0; step < 25; step++) {
        y -= 2;
        cy.picture().pointerAt('move', x, y);
      }
      // The path's line is black on the white picture.
      expectBlackInView(26);
      cy.picture().pointerAt('up', x, y);
    });
  });
});

describe('Thumbnail at a first visit', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  // Measured in Windows 95 Paint, at first starts with nothing stored: the
  // first Large Size shows the thumbnail without the entry being chosen;
  // hidden, it stays hidden after a restart.
  it('shows by itself at the first zoom and stays hidden once hidden', () => {
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
    cy.pressKeys('Ctrl+PageDown');
    thumbnail().should('be.visible');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
    cy.openPaint();
    cy.pressKeys('Ctrl+PageDown');
    cy.paintApp().its('0.drawingContext.magnifierSize').should('equal', 4);
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
  });
});
