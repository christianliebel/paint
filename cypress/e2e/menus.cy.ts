import type { PaintAppElement } from '../support/commands';
import { boundingBox } from '../support/pixels';

/**
 * An element that renders its state after a change.
 */
interface Updating {
  updateComplete: Promise<boolean>;
}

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

  // Measured in Windows 95 Paint: the mark of the Brush and the square of
  // the Eraser drawn before a menu was opened by its key stay where they
  // were while the pointer moves, also after the first Esc closes the
  // menu, and are drawn where the pointer is at once when the second Esc
  // ends the bar.
  it('leaves the shape of the Brush where it is while a menu is open', () => {
    const expectMark = ([left, top, right, bottom]: number[]): void =>
      expectBrushMark({ left, top, right, bottom });
    cy.selectTool('Brush');
    cy.picture().hover();
    cy.pointer('move', [400, 200]);
    expectMark([398, 198, 401, 201]);
    cy.pressKeys('Alt+F');
    menuBar().find('li[aria-expanded="true"]').should('contain.text', 'File');
    // The canvas knows of the open menu before the pointer moves.
    cy.paintApp()
      .find('paint-canvas')
      .should('have.prop', 'menuBarActive', true);
    cy.pointer('move', [450, 250]);
    expectMark([398, 198, 401, 201]);
    // The first Esc closes the menu and leaves the bar active.
    cy.pressKeys('Escape');
    menuBar().find('li[aria-expanded="true"]').should('not.exist');
    cy.paintApp()
      .find('paint-canvas')
      .should('have.prop', 'menuBarActive', true);
    expectMark([398, 198, 401, 201]);
    cy.pressKeys('Escape');
    cy.paintApp()
      .find('paint-canvas')
      .should('have.prop', 'menuBarActive', false);
    expectMark([448, 248, 451, 251]);
    cy.pointer('move', [450, 251]);
    expectMark([448, 249, 451, 252]);
  });

  /**
   * Moves the pointer off the picture, over the tool box, where the
   * picture gets the move only on the document.
   */
  function moveOffThePicture(): void {
    // After the least time between two moves, see cy.pointer().
    cy.tick(20);
    cy.picture().then(($canvas) => {
      leave($canvas);
      const view = $canvas[0].ownerDocument.defaultView as Window &
        typeof globalThis;
      $canvas[0].ownerDocument.dispatchEvent(
        new view.PointerEvent('pointermove', {
          bubbles: true,
          composed: true,
          clientX: 5,
          clientY: 300,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true,
        }),
      );
    });
    // The canvas has drawn what the pointer's leaving gave it.
    cy.paintApp()
      .find('paint-canvas')
      .then(($canvas) => ($canvas[0] as HTMLElement & Updating).updateComplete);
  }

  /**
   * Expects the box of the pixels that the Brush shows on the preview canvas
   * around (400,200), or none.
   */
  function expectBrushMark(
    box: { left: number; top: number; right: number; bottom: number } | null,
  ): void {
    cy.paintApp()
      .find('paint-canvas')
      .find('canvas.preview')
      .pixels(300, 150, 200, 150)
      .should((area) =>
        expect(boundingBox(area, '#0000000')).to.deep.equal(box),
      );
  }

  // Measured in Windows 95 Paint: the pointer moved off the picture while
  // the bar is active, the Esc that ends the bar takes the shape away.
  it('takes the shape of the Brush away when the bar ends with the pointer off the picture', () => {
    cy.selectTool('Brush');
    cy.picture().hover();
    cy.pointer('move', [400, 200]);
    cy.pressKeys('Alt');
    cy.paintApp()
      .find('paint-canvas')
      .should('have.prop', 'menuBarActive', true);
    moveOffThePicture();
    expectBrushMark({ left: 398, top: 198, right: 401, bottom: 201 });
    cy.pressKeys('Escape');
    cy.paintApp()
      .find('paint-canvas')
      .should('have.prop', 'menuBarActive', false);
    expectBrushMark(null);
  });

  // Measured in Windows 95 Paint: after Esc in Image > Attributes, opened
  // from the bar, the shape is where the pointer rests at once.
  it('shows the shape of the Brush where the pointer rests after a dialog from the bar', () => {
    cy.selectTool('Brush');
    cy.picture().hover();
    cy.pointer('move', [400, 200]);
    cy.pressKeys('Alt+I');
    cy.pressKeys('a');
    cy.paintApp().find('paint-dialog-attributes').should('exist');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    expectBrushMark({ left: 398, top: 198, right: 401, bottom: 201 });
  });

  it('leaves the square of the Eraser where it is while a menu is open', () => {
    const square = (): Cypress.Chainable<JQuery> =>
      cy.paintApp().find('paint-canvas').find('.tool-cursor');
    cy.selectTool('Eraser/Color Eraser');
    cy.picture().hover();
    cy.pointer('move', [400, 200]);
    square()
      .invoke('attr', 'style')
      .should('contain', 'translate(396px, 196px)');
    cy.pressKeys('Alt+F');
    menuBar().find('li[aria-expanded="true"]').should('contain.text', 'File');
    // The canvas knows of the open menu before the pointer moves.
    cy.paintApp()
      .find('paint-canvas')
      .should('have.prop', 'menuBarActive', true);
    cy.pointer('move', [450, 250]);
    // The canvas has drawn what the move gave it.
    cy.paintApp()
      .find('paint-canvas')
      .then(($canvas) => ($canvas[0] as HTMLElement & Updating).updateComplete);
    square()
      .invoke('attr', 'style')
      .should('contain', 'translate(396px, 196px)');
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    square()
      .invoke('attr', 'style')
      .should('contain', 'translate(446px, 246px)');
  });

  // Measured in Windows 95 Paint (1 of 1): the square stays while the bar
  // is active and the pointer moves off the picture, and goes at the Esc.
  it('takes the square of the Eraser away when the bar ends with the pointer off the picture', () => {
    const square = (): Cypress.Chainable<JQuery> =>
      cy.paintApp().find('paint-canvas').find('.tool-cursor');
    cy.selectTool('Eraser/Color Eraser');
    cy.picture().hover();
    cy.pointer('move', [400, 200]);
    cy.pressKeys('Alt');
    cy.paintApp()
      .find('paint-canvas')
      .should('have.prop', 'menuBarActive', true);
    moveOffThePicture();
    square()
      .invoke('attr', 'style')
      .should('contain', 'translate(396px, 196px)');
    cy.pressKeys('Escape');
    square().should('not.exist');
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
   * Stops the timers of the page as well as its Date, which alone the
   * clock of cy.openPaint() stops, so that cy.tick() moves them on.
   */
  function fakeTimers(): void {
    cy.clock().then((clock) => clock.restore());
    cy.clock(Date.now());
  }

  /**
   * Opens View and lets the pointer rest on Zoom until its sub menu shows,
   * with the clock of the page stopped if asked.
   */
  function restOnZoom(clock = false): void {
    if (clock) {
      fakeTimers();
    }
    cy.menu('View');
    viewEntry('Zoom').children().eq(1).hover();
    if (clock) {
      // The delay of the sub menus.
      cy.tick(400);
      settle();
    }
    menuBar().find('paint-menu.submenu').should('be.visible');
  }

  /**
   * Tells the sub menu that the pointer has come into its window.
   */
  function intoTheSubMenuWindow(): void {
    menuBar()
      .find('paint-menu.submenu')
      .then(($sub) => {
        const view = $sub[0].ownerDocument.defaultView as Window &
          typeof globalThis;
        $sub[0].dispatchEvent(
          new view.PointerEvent('pointerenter', { pointerType: 'mouse' }),
        );
      });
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
   * Tells an element of a menu that the pointer has left it.
   */
  function leave($element: JQuery, onto?: Element, clientX = 0): void {
    const view = $element[0].ownerDocument.defaultView as Window &
      typeof globalThis;
    $element[0].dispatchEvent(
      new view.PointerEvent('pointerleave', {
        pointerType: 'mouse',
        relatedTarget: onto,
        clientX,
      }),
    );
  }

  /**
   * Moves the pointer from an entry of View's menu out to the right of it.
   */
  function outToTheRight(caption: string): void {
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('div.frame')
      .first()
      .then(($frame) =>
        viewEntry(caption).then(($entry) =>
          leave($entry, undefined, $frame[0].getBoundingClientRect().right + 2),
        ),
      );
    settle();
  }

  /**
   * Moves the pointer from Zoom onto another entry of View's menu.
   */
  function fromZoomOnto(caption: string): void {
    viewEntry(caption).then(($onto) =>
      viewEntry('Zoom').then(($entry) => leave($entry, $onto[0].children[1])),
    );
    viewEntry(caption).children().eq(1).hover();
  }

  /**
   * Moves the pointer into the sub menu onto Normal Size and straight back
   * onto Zoom.
   */
  function throughNormalSize(): void {
    normalSize().children().eq(1).hover();
    subMenuHighlight().should('contain.text', 'Normal Size');
    // The pointer leaves the entry on its way back onto Zoom.
    viewEntry('Zoom').then(($zoom) =>
      normalSize().then(($entry) => leave($entry, $zoom[0].children[1])),
    );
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
    fromZoomOnto('Status Bar');
    viewEntry('Status Bar').should('have.class', 'highlighted');
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('ArrowDown');
    viewEntry('Zoom').should('have.class', 'highlighted');
    menuBar().find('paint-menu.submenu').should('not.exist');
    cy.tick(1000);
    settle();
    menuBar().find('paint-menu.submenu').should('not.exist');
  });

  it('closes a sub menu after the delay when the pointer moves on', () => {
    restOnZoom(true);
    fromZoomOnto('View Bitmap');
    cy.tick(399);
    settle();
    menuBar().find('paint-menu.submenu').should('be.visible');
    cy.tick(1);
    settle();
    menuBar().find('paint-menu.submenu').should('not.exist');
  });

  /**
   * Waits until the bar and its menu show their state.
   */
  function settle(): void {
    menuBar().then(
      ($bar) => ($bar[0] as HTMLElement & Updating).updateComplete,
    );
    menuBar()
      .find('paint-menu:not(.submenu)')
      .then(($menu) => ($menu[0] as HTMLElement & Updating).updateComplete);
  }

  /**
   * Moves the pointer over an element to the given point.
   */
  function pointerMove(
    target: Element,
    clientX: number,
    clientY: number,
    pointerType = 'mouse',
  ): void {
    const view = target.ownerDocument.defaultView as Window & typeof globalThis;
    target.dispatchEvent(
      new view.PointerEvent('pointermove', {
        pointerType,
        pointerId: 1,
        bubbles: true,
        composed: true,
        clientX,
        clientY,
      }),
    );
  }

  /**
   * Moves the pointer inside of the frame of View's menu, from Zoom on, to
   * the point that the given function picks from the boxes of the frame,
   * of the separator above Zoom and of Zoom.
   */
  function moveInFrame(
    pick: (frame: DOMRect, ruler: DOMRect, zoom: DOMRect) => [number, number],
  ): void {
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('div.frame')
      .first()
      .then(($frame) => {
        const frame = $frame[0];
        const ruler = frame.querySelector('paint-ruler') as Element;
        viewEntry('Zoom').then(($entry) => {
          const zoom = $entry[0].children[1].getBoundingClientRect();
          const [clientX, clientY] = pick(
            frame.getBoundingClientRect(),
            ruler.getBoundingClientRect(),
            zoom,
          );
          pointerMove(frame, clientX, clientY);
        });
      });
    settle();
  }

  const subMenuStays = (stays: boolean): void => {
    menuBar()
      .find('paint-menu.submenu')
      .should(stays ? 'be.visible' : 'not.exist');
    viewEntry('Zoom').should(
      stays ? 'have.class' : 'not.have.class',
      'highlighted',
    );
  };

  // The separator above Zoom is 2 rows high, with 3 rows of room above it
  // and 4 below it.
  (
    [
      ['the first row of the room above', (r: DOMRect) => r.top - 3],
      ['the last row of the room below', (r: DOMRect) => r.bottom + 3],
    ] as const
  ).forEach(([where, row]) => {
    it(`closes a sub menu at once on a separator, at ${where}`, () => {
      restOnZoom(true);
      // Out through the sub menu, which keeps Zoom highlighted.
      outOfNormalSize();
      settle();
      subMenuStays(true);
      moveInFrame((_, ruler) => [ruler.left + 20, row(ruler)]);
      subMenuStays(false);
      // No entry for a screen reader either.
      menuBar()
        .find('paint-menu:not(.submenu)')
        .find('div.frame')
        .first()
        .should('not.have.attr', 'aria-activedescendant');
      // The keys count from the separator's place.
      cy.pressKeys('ArrowDown');
      settle();
      highlighted('Zoom', true);
      cy.tick(1000);
      settle();
      menuBar().find('paint-menu.submenu').should('not.exist');
    });
  });

  it('leaves a move in the sub menu over the separator to the sub menu', () => {
    restOnZoom(true);
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('paint-ruler')
      .first()
      .then(($ruler) =>
        menuBar()
          .find('paint-menu.submenu')
          .find('div.frame')
          .then(($frame) => {
            // The sub menu's frame lies over the end of the separator.
            const ruler = $ruler[0].getBoundingClientRect();
            const frame = $frame[0].getBoundingClientRect();
            const x = Math.max(frame.left + 1, ruler.right - 2);
            const y = Math.max(frame.top + 1, ruler.top);
            expect(x).to.be.lessThan(ruler.right);
            expect(y).to.be.lessThan(ruler.bottom + 4);
            pointerMove($frame[0], x, y);
          }),
      );
    settle();
    subMenuStays(true);
  });

  /**
   * Checks that Zoom has lost its highlight while its sub menu still shows
   * until the delay of the sub menus has passed.
   */
  function clearsZoomBeforeItsSubMenu(): void {
    settle();
    viewEntry('Zoom').should('not.have.class', 'highlighted');
    cy.tick(399);
    settle();
    menuBar().find('paint-menu.submenu').should('be.visible');
    cy.tick(1);
    settle();
    subMenuStays(false);
  }

  /**
   * Tells Zoom that the pointer has left it for the frame of View's menu.
   */
  function ontoTheFrame(): void {
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('div.frame')
      .first()
      .then(($frame) =>
        viewEntry('Zoom').then(($entry) => leave($entry, $frame[0])),
      );
  }

  it('clears Zoom on the frame of its menu, its sub menu closing later', () => {
    restOnZoom(true);
    ontoTheFrame();
    clearsZoomBeforeItsSubMenu();
  });

  it('clears Zoom out of its menu, its sub menu closing later', () => {
    restOnZoom(true);
    viewEntry('Zoom').then(($entry) => leave($entry));
    clearsZoomBeforeItsSubMenu();
  });

  it('clears Zoom when the pointer goes from its sub menu onto the frame of the menu', () => {
    restOnZoom(true);
    intoTheSubMenuWindow();
    ontoTheFrame();
    clearsZoomBeforeItsSubMenu();
  });

  const highlighted = (caption: string, is: boolean): void => {
    viewEntry(caption).should(
      is ? 'have.class' : 'not.have.class',
      'highlighted',
    );
  };

  it('forgets the place of a separator once the pointer leaves the menu', () => {
    restOnZoom(true);
    outOfNormalSize();
    moveInFrame((_, ruler) => [ruler.left + 20, ruler.top]);
    // Out onto the frame next to the separator.
    moveInFrame((frame, ruler) => [frame.left + 1, ruler.top]);
    cy.pressKeys('ArrowDown');
    settle();
    highlighted('Tool Box', true);
  });

  /**
   * Checks that the status bar shows no text.
   */
  function emptyHelpText(): void {
    cy.paintApp().then(
      ($app) => ($app[0] as HTMLElement & Updating).updateComplete,
    );
    cy.paintApp()
      .find('paint-status-bar')
      .find('paint-inset-container')
      .first()
      .should(($text) => expect($text.text().trim()).to.have.length(0));
  }

  /**
   * Moves the pointer out of the window of View's menu.
   */
  function outOfTheWindow(): void {
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('div.frame')
      .first()
      .then(($frame) => leave($frame));
    settle();
  }

  (
    [
      ['left', (frame: DOMRect) => frame.left - 2],
      ['right', (frame: DOMRect) => frame.right + 2],
    ] as const
  ).forEach(([side, x]) => {
    it(`clears Zoom left to the ${side} before its sub menu showed`, () => {
      fakeTimers();
      cy.menu('View');
      viewEntry('Zoom').children().eq(1).hover();
      settle();
      cy.tick(399);
      settle();
      menuBar()
        .find('paint-menu:not(.submenu)')
        .find('div.frame')
        .first()
        .then(($frame) =>
          viewEntry('Zoom').then(($entry) =>
            leave($entry, undefined, x($frame[0].getBoundingClientRect())),
          ),
        );
      outOfTheWindow();
      highlighted('Zoom', false);
      cy.tick(1000);
      settle();
      menuBar().find('paint-menu.submenu').should('not.exist');
    });
  });

  it('opens the sub menu of Zoom once the delay has passed since the pointer came', () => {
    fakeTimers();
    cy.menu('View');
    viewEntry('Zoom').children().eq(1).hover();
    settle();
    cy.tick(399);
    settle();
    menuBar().find('paint-menu.submenu').should('not.exist');
    cy.tick(1);
    settle();
    menuBar().find('paint-menu.submenu').should('be.visible');
  });

  /**
   * Moves the pointer from Normal Size across the frame of the sub menu
   * back onto Zoom.
   */
  function backAcrossTheFrame(): void {
    restOnZoom(true);
    normalSize().children().eq(1).hover();
    subMenuHighlight().should('contain.text', 'Normal Size');
    menuBar()
      .find('paint-menu.submenu')
      .find('div.frame')
      .then(($frame) =>
        normalSize().then(($entry) => leave($entry, $frame[0])),
      );
    viewEntry('Zoom').children().eq(1).hover();
    settle();
  }

  // Down and Up highlight in the sub menu; the first Esc then highlights
  // Normal Size, the second closes the sub menu.
  (
    [
      ['ArrowDown', 'Normal Size'],
      ['ArrowUp', 'Show Thumbnail'],
    ] as const
  ).forEach(([key, caption]) => {
    it(`keeps Esc for Normal Size after ${key} when the pointer came back across the frame of the sub menu`, () => {
      backAcrossTheFrame();
      cy.pressKeys(key);
      subMenuHighlight().should('contain.text', caption);
      cy.pressKeys('Escape');
      subMenuHighlight().should('contain.text', 'Normal Size');
      cy.pressKeys('Escape');
      menuBar().find('paint-menu.submenu').should('not.exist');
      highlighted('Zoom', true);
    });
  });

  it('forgets the sub menu entry when the pointer comes back across the frame of the sub menu', () => {
    backAcrossTheFrame();
    highlighted('Zoom', true);
    menuBar().find('paint-menu.submenu').should('be.visible');
    subMenuHighlight().should('not.exist');
    emptyHelpText();
    cy.pressKeys('Escape');
    subMenuHighlight().should('contain.text', 'Normal Size');
    cy.pressKeys('Escape');
    menuBar().find('paint-menu.submenu').should('not.exist');
  });

  it('takes the highlight of an entry left to the right', () => {
    cy.menu('View');
    viewEntry('Status Bar').children().eq(1).hover();
    highlighted('Status Bar', true);
    outToTheRight('Status Bar');
    highlighted('Status Bar', false);
  });

  it('forgets the place of a separator when the pointer leaves the menu at once', () => {
    restOnZoom(true);
    outOfNormalSize();
    moveInFrame((_, ruler) => [ruler.left + 20, ruler.top]);
    outOfTheWindow();
    cy.pressKeys('ArrowDown');
    settle();
    highlighted('Tool Box', true);
  });

  // On a page enlarged twice, the separator's room takes 6 rows above its
  // line and 8 below it.
  (
    [
      ['the first row above', (r: DOMRect) => r.top - 6, true],
      ['the row above that', (r: DOMRect) => r.top - 7, false],
      ['the last row below', (r: DOMRect) => r.bottom + 7, true],
      ['the row below that', (r: DOMRect) => r.bottom + 8, false],
    ] as const
  ).forEach(([where, row, on]) => {
    it(`finds a separator by its room on an enlarged page, at ${where}`, () => {
      cy.paintApp().then(($app) => {
        $app[0].style.transformOrigin = '0 0';
        $app[0].style.transform = 'scale(2)';
      });
      restOnZoom(true);
      outOfNormalSize();
      settle();
      subMenuStays(true);
      moveInFrame((_, ruler) => [ruler.left + 20, row(ruler)]);
      subMenuStays(!on);
    });
  });

  it('leaves the separator for the entry the pointer comes onto', () => {
    restOnZoom(true);
    outOfNormalSize();
    moveInFrame((_, ruler) => [ruler.left + 20, ruler.top]);
    viewEntry('Zoom').children().eq(1).hover();
    settle();
    highlighted('Zoom', true);
  });

  /**
   * Returns the element that the browser gives the pointer at a point.
   */
  function elementAt(
    root: Document | ShadowRoot,
    x: number,
    y: number,
  ): Element | null {
    const element = root.elementFromPoint(x, y);
    return element?.shadowRoot && element.shadowRoot !== root
      ? (elementAt(element.shadowRoot, x, y) ?? element)
      : element;
  }

  (
    [
      ['', 1, 0, 1],
      [' on an enlarged page', 2, 0, 1],
      [' on a page placed less than half a pixel past a whole one', 1, 0.3, 1],
      [' on a page placed half a pixel past a whole one', 1, 0.5, 1],
      [' on a page placed inside of a pixel', 1, 0.7, 1],
      [' on a screen with two pixels to a pixel of the view', 1, 0.3, 2],
    ] as const
  ).forEach(([page, scale, shift, ratio]) => {
    it(`gives the column left of the sub menu to Zoom${page}`, () => {
      // The browser gives the pointer the columns only at its own ratio: at
      // another, only the place of the sub menu is checked.
      let ownRatio = true;
      cy.window().then((win) => {
        ownRatio = win.devicePixelRatio === ratio;
        Object.defineProperty(win, 'devicePixelRatio', { value: ratio });
      });
      cy.paintApp().then(($app) => {
        $app[0].style.marginLeft = `${shift}px`;
        $app[0].style.transformOrigin = '0 0';
        $app[0].style.transform = `scale(${scale})`;
      });
      restOnZoom(true);
      menuBar()
        .find('paint-menu.submenu')
        .then(($sub) =>
          viewEntry('Zoom').then(($entry) => {
            const { left } = $sub[0].getBoundingClientRect();
            const { top, bottom } =
              $entry[0].children[1].getBoundingClientRect();
            const y = (top + bottom) / 2;
            const doc = $sub[0].ownerDocument;
            const inSub = (x: number): boolean =>
              $sub[0].shadowRoot?.contains(elementAt(doc, x, y)) ||
              elementAt(doc, x, y) === $sub[0];
            const owner = (x: number): string => (inSub(x) ? 'sub' : 'menu');
            // It lies over the last 6 columns of the menu, its right frame
            // included, as measured, moved to the nearest whole pixel of
            // the screen, which the browser does not give to Zoom's entry
            // otherwise.
            const menu = ($sub[0].getRootNode() as ShadowRoot).host;
            const { right } = menu.getBoundingClientRect();
            const place = right - 6 * scale;
            expect(left).to.equal(Math.round(place * ratio) / ratio);
            if (ownRatio) {
              expect(owner(Math.ceil(left) - 1)).to.equal('menu');
              expect(owner(Math.ceil(left))).to.equal('sub');
            }
          }),
        );
    });
  });

  [250.3, 250.7].forEach((room) => {
    it(`keeps a sub menu shown left of its menu on the nearest whole pixel, ${room} pixels from the edge`, () => {
      // The menu so far right that its sub menu shows on its left.
      cy.paintApp().then(($app) => {
        const width = $app[0].ownerDocument.documentElement.clientWidth;
        $app[0].style.position = 'relative';
        $app[0].style.left = `${width - room}px`;
      });
      restOnZoom(true);
      menuBar()
        .find('paint-menu.submenu')
        .then(($sub) => {
          const { left, right } = $sub[0].getBoundingClientRect();
          const menu = ($sub[0].getRootNode() as ShadowRoot).host;
          expect(right).to.be.lessThan(menu.getBoundingClientRect().right);
          // The edge next to Zoom lies on a whole pixel, so that the
          // browser gives the pointer the columns it draws, unless the move
          // there would draw the other edge a pixel away.
          const ratio = $sub[0].ownerDocument.defaultView?.devicePixelRatio;
          const toScreen = (x: number): number => Math.round(x * (ratio ?? 1));
          const onScreen = toScreen(right) / (ratio ?? 1);
          const keepsOther =
            toScreen(left + onScreen - right) === toScreen(left);
          expect(right).to.equal(keepsOther ? onScreen : right);
        });
    });
  });

  it('leaves the window of the menu itself to the menu', () => {
    restOnZoom(true);
    // The pointer comes into the menu's window, not into the sub menu's.
    menuBar()
      .find('paint-menu:not(.submenu)')
      .then(($menu) => {
        const view = $menu[0].ownerDocument.defaultView as Window &
          typeof globalThis;
        $menu[0].dispatchEvent(
          new view.PointerEvent('pointerenter', { pointerType: 'mouse' }),
        );
      });
    viewEntry('Zoom').then(($entry) => leave($entry));
    clearsZoomBeforeItsSubMenu();
  });

  it('keeps Zoom when the pointer leaves the menu through the frame of its sub menu', () => {
    fakeTimers();
    cy.menu('View');
    viewEntry('Zoom').children().eq(1).hover();
    settle();
    // The delay ends while the pointer is on the columns that the sub menu
    // then covers; the pointer goes on out of the sub menu above.
    cy.tick(400);
    settle();
    intoTheSubMenuWindow();
    viewEntry('Zoom').then(($entry) => leave($entry));
    outOfTheWindow();
    subMenuStays(true);
    subMenuHighlight().should('not.exist');
    // The pointer never was in the sub menu: Esc closes it.
    cy.pressKeys('Escape');
    settle();
    menuBar().find('paint-menu.submenu').should('not.exist');
    highlighted('Zoom', true);
  });

  it('counts the separator as the place of the keys', () => {
    restOnZoom(true);
    outOfNormalSize();
    moveInFrame((_, ruler) => [ruler.left + 20, ruler.top]);
    cy.pressKeys('ArrowUp');
    settle();
    highlighted('Status Bar', true);
    // Not measured: a move on the separator after a key moved the
    // highlight away from it.
    moveInFrame((_, ruler) => [ruler.left + 21, ruler.top]);
    highlighted('Status Bar', false);
    cy.pressKeys('Enter');
    menuBar().find('li.active').should('not.exist');
    cy.paintApp().its('0.drawingContext.view.statusBar').should('equal', true);
  });

  it('keeps the first entry of a menu opened by keys until the pointer moves', () => {
    cy.menu('View');
    menuBar()
      .find('paint-menu:not(.submenu)')
      .find('paint-ruler')
      .first()
      .then(($ruler) => {
        const { left, top } = $ruler[0].getBoundingClientRect();
        cy.wrap([left + 20, top]).as('separator');
      });
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    cy.get<[number, number]>('@separator').then(([x, y]) => {
      // The pointer rests over the separator while the keys open the menu.
      cy.document().then((document) => pointerMove(document.body, x, y));
      cy.pressKeys('Alt');
      cy.pressKeys('v');
      settle();
      highlighted('Tool Box', true);
      // The first move by one pixel.
      moveInFrame(() => [x + 1, y]);
      highlighted('Tool Box', false);
      cy.pressKeys('ArrowDown');
      settle();
      highlighted('Zoom', true);
    });
  });

  // Not measured: the separator of the sub menu on the way back onto Zoom
  // counts as no entry, as its frame.
  it('leaves the separators of a sub menu to the sub menu', () => {
    restOnZoom(true);
    const largeSize = (): Cypress.Chainable<JQuery> =>
      menuBar().find('paint-menu.submenu').find('[role^="menuitem"]').eq(1);
    largeSize().children().eq(1).hover();
    largeSize().then(($entry) => leave($entry));
    menuBar()
      .find('paint-menu.submenu')
      .find('div.frame')
      .then(($frame) => {
        const frame = $frame[0];
        const ruler = frame.querySelector('paint-ruler') as Element;
        const { left, top } = ruler.getBoundingClientRect();
        pointerMove(frame, left + 20, top);
      });
    viewEntry('Zoom').children().eq(1).hover();
    settle();
    subMenuStays(true);
    subMenuHighlight().should('not.exist');
  });

  it('keeps Zoom when the pointer leaves the menu through its sub menu', () => {
    restOnZoom(true);
    // The sub menu lies inside of Zoom and of the window of View's menu:
    // the pointer leaves all three at once.
    outOfNormalSize();
    outOfTheWindow();
    subMenuStays(true);
  });

  it('keeps a sub menu for a finger that Zoom holds over a separator', () => {
    restOnZoom(true);
    viewEntry('Zoom')
      .children()
      .eq(1)
      .then(($caption) => {
        const caption = $caption[0];
        // The finger that pressed on Zoom stays with it.
        caption.hasPointerCapture = () => true;
        menuBar()
          .find('paint-menu:not(.submenu)')
          .find('paint-ruler')
          .first()
          .then(($ruler) => {
            const { left, top } = $ruler[0].getBoundingClientRect();
            pointerMove(caption, left + 20, top, 'touch');
          });
      });
    settle();
    subMenuStays(true);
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

  it('shows no text of a tool in the status bar while a menu is open', () => {
    const fill = (): Cypress.Chainable<JQuery> =>
      cy
        .paintApp()
        .find('paint-tool-box')
        .find('paint-tool[aria-label="Fill With Color"]');
    cy.menu('View');
    fill().hover();
    emptyHelpText();
    fill().then(($tool) => leave($tool));
    emptyHelpText();
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    cy.paintApp()
      .find('paint-status-bar')
      .find('paint-inset-container')
      .first()
      .should('contain.text', 'For Help');
  });

  it('shows no text of a tool in the status bar while the bar is active', () => {
    cy.pressKeys('Alt');
    menuBar().find('li.active').should('contain.text', 'File');
    cy.paintApp()
      .find('paint-tool-box')
      .find('paint-tool[aria-label="Fill With Color"]')
      .hover();
    emptyHelpText();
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

  // Measured in Windows 95 Paint (2 of 2): the hint of a clicked tool
  // button stays through a stroke, a key and a pass over other buttons
  // without a rest, and ends when the pointer rests on another button and
  // leaves it, or when a menu is opened and closed. A second click on the
  // Magnifier keeps the Magnifier's hint.
  it('keeps the hint of a clicked tool button until something ends it', () => {
    const button = (name: string): Cypress.Chainable<JQuery> =>
      cy
        .paintApp()
        .find('paint-tool-box')
        .find(`paint-tool[aria-label="${name}"]`);
    const helpText = (): Cypress.Chainable<JQuery> =>
      cy
        .paintApp()
        .find('paint-status-bar')
        .find('paint-inset-container')
        .first();
    const brushHint = 'Draws using a brush with the selected shape and size.';
    const idle = 'For Help, click Help Topics on the Help Menu.';
    const clickButton = (name: string, clicks = 1): void => {
      button(name).hover();
      for (let i = 0; i < clicks; i++) {
        button(name).click({ scrollBehavior: false });
      }
      button(name).then(($button) => leave($button));
    };

    clickButton('Brush');
    cy.drag([
      [10, 10],
      [31, 10],
    ]);
    cy.pressKeys('a');
    helpText().should('have.text', brushHint);
    button('Pencil').then(($button) => {
      const view = $button[0].ownerDocument.defaultView as Window &
        typeof globalThis;
      $button[0].dispatchEvent(
        new view.PointerEvent('pointerenter', { pointerType: 'mouse' }),
      );
      leave($button);
    });
    // The text the status bar is given: its rendering may not have caught
    // up with a change yet.
    cy.paintApp().should(($app) => {
      expect(($app[0] as unknown as { helpText: string }).helpText).to.equal(
        brushHint,
      );
    });
    helpText().should('have.text', brushHint);
    button('Curve').hover();
    helpText().should('contain.text', 'Draws a curved line');
    button('Curve').then(($button) => leave($button));
    helpText().should('have.text', idle);

    clickButton('Brush');
    helpText().should('have.text', brushHint);
    cy.pressKeys('Alt+v');
    helpText().should('have.text', 'Shows or hides the tool box.');
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    helpText().should('have.text', idle);

    clickButton('Brush');
    clickButton('Magnifier', 2);
    helpText().should('have.text', 'Changes the magnification.');
    cy.paintApp().should(($app) => {
      expect(($app[0] as PaintAppElement).drawingContext.tool.tooltip).to.equal(
        'Brush',
      );
    });
  });

  describe('tool tips', () => {
    // How long the pointer rests on a tool button before its tip shows, see
    // TOOL_TIP_DELAY.
    const delay = 640;
    const half = delay / 2;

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

    const helpText = (): Cypress.Chainable<JQuery> =>
      cy
        .paintApp()
        .find('paint-status-bar')
        .find('paint-inset-container')
        .first();
    const idle = 'For Help, click Help Topics on the Help Menu.';

    const restOn = (name: string): void => {
      button(name).hover();
      cy.tick(delay);
      shows(name);
    };

    // Not measured: a press of the middle button before the text has shown;
    // the text shows at once then and the idle text comes back as the
    // pointer leaves.
    it('shows the text of a tool button at a middle press before its tip', () => {
      button('Line').hover();
      cy.tick(delay - 1);
      helpText().should('have.text', idle);
      // Sent directly: cy.pointerAt() moves the clock on before a press.
      button('Line').then(($button) => {
        const view = $button[0].ownerDocument.defaultView as Window &
          typeof globalThis;
        $button[0].dispatchEvent(
          new view.PointerEvent('pointerdown', {
            bubbles: true,
            composed: true,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            button: 1,
            buttons: 4,
          }),
        );
      });
      helpText().should('contain.text', 'Draws a straight line');
      hidden();
      button('Line').then(($button) => leave($button));
      helpText().should('have.text', idle);
    });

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

    // Measured in Windows 95 Paint: with the menu bar active, a tool brings
    // no tip; Esc, which ends the bar, brings the tip and the text of the
    // tool under the pointer at once (2 of 2 each).
    it('shows no tip while the menu bar is active, and at once after it', () => {
      cy.pressKeys('Alt');
      menuBar().find('li.active').should('contain.text', 'File');
      button('Fill With Color').hover();
      cy.tick(delay * 2);
      hidden();
      helpText().should('have.text', '');
      cy.pressKeys('Escape');
      menuBar().find('li.active').should('not.exist');
      shows('Fill With Color');
      helpText().should('contain.text', 'Fills an area');
    });

    // Measured in Windows 95 Paint: with the pointer resting on Line and its
    // tip shown, Alt and Right twice took it away; Esc or Alt ended the bar
    // with the idle text and without a tip; a move of 1 pixel brought the
    // tip and Line's text together (2 of 2 each).
    for (const end of ['Escape', 'Alt']) {
      it(`shows no tip after the bar over the button that the pointer rested on, ended by ${end}`, () => {
        restOn('Line');
        helpText().should('contain.text', 'Draws a straight line');
        cy.pressKeys('Alt');
        cy.pressKeys('ArrowRight');
        cy.pressKeys('ArrowRight');
        menuBar().find('li.active').should('contain.text', 'View');
        hidden();
        cy.pressKeys(end);
        menuBar().find('li.active').should('not.exist');
        cy.tick(delay * 2);
        hidden();
        helpText().should('have.text', idle);
        atButton('Line', (x, y) => moveTo(x + 1, y));
        cy.tick(delay - 1);
        hidden();
        helpText().should('have.text', idle);
        cy.tick(1);
        shows('Line');
        helpText().should('contain.text', 'Draws a straight line');
      });
    }

    // Measured in Windows 95 Paint: a key before the tip shows neither stops
    // nor restarts the delay; a key while it shows removes it, and a move
    // within the button brings it again after the full delay.
    it('lets a key remove only a shown tip', () => {
      button('Fill With Color').hover();
      cy.tick(half);
      cy.pressKeys('Ctrl');
      cy.tick(delay - half);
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
      cy.tick(half);
      leaveToPicture();
      cy.tick(100);
      sendTo('Fill With Color', 'pointermove', { button: -1, buttons: 0 });
      cy.tick(delay - half - 101);
      hidden();
      cy.tick(1);
      shows('Fill With Color');
    });

    // Measured in Windows 95 Paint: back 5 pixels away, a full wait from the
    // return.
    it('begins a full wait back 5 pixels away', () => {
      button('Fill With Color').hover();
      cy.tick(half);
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
      cy.tick(half);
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

  // Measured in Windows 95 Paint: with the middle button held, a left
  // click on a menu title opens the menu, which stays open after the middle
  // button's release. The browser tells that left click as moves.
  it('opens a menu by a left click while the middle button is held', () => {
    menuBar()
      .find('li')
      .contains('Image')
      .then(($title) => {
        const rect = $title[0].getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        cy.wrap($title).pointerAt('down', x, y, { button: 1, buttons: 4 });
        cy.wrap($title).pointerAt('move', x, y, { button: 0, buttons: 5 });
        cy.wrap($title).pointerAt('move', x, y, { button: 0, buttons: 4 });
        cy.wrap($title).pointerAt('up', x, y, { button: 1, buttons: 0 });
      });
    menuBar().find('li.active').should('contain.text', 'Image');
    menuBar().find('paint-menu').should('be.visible');
  });

  it('hides and shows the thumbnail by the View menu while zoomed in', () => {
    // At a first visit the thumbnail is on and shows with the first zoom.
    cy.menu('View', 'Zoom', 'Large Size');
    cy.paintApp()
      .find('paint-dialog-thumbnail')
      .find('paint-window')
      .should('be.visible');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp().find('paint-dialog-thumbnail').should('not.exist');
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.paintApp()
      .find('paint-dialog-thumbnail')
      .find('paint-window')
      .should('be.visible');
  });
});
