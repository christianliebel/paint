import { elementAt, isWithin } from '../support/dom';

/**
 * A page of its own that puts the application into the shadow root of one
 * of its elements, beside a text of its own there, served by the dev
 * server. The root is open, or closed with "?closed".
 */
const HOST_PAGE = 'cypress/fixtures/shadow-root.html';

/**
 * The page names the shadow root: the tests cannot look into a closed one.
 */
interface HostWindow {
  hostRoot: ShadowRoot;
}

const hostRoot = (): Cypress.Chainable<ShadowRoot> =>
  cy.window().then((win) => (win as unknown as HostWindow).hostRoot);

const app = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  hostRoot().then((root) =>
    Cypress.$(root.querySelector<HTMLElement>('paint-app') as HTMLElement),
  );

const menuBar = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  app().find('paint-menu-bar');

/**
 * The buttons that a press of the left or the right button holds.
 */
const HELD = { 0: 1, 2: 2 };

/**
 * Presses and releases a button of the mouse on the middle of the given
 * element: on whatever lies there, as a real pointer would, with the click
 * or the request for a menu that follows the release. The tests cannot
 * find that below a point through a closed shadow root, whose elements the
 * page does not see: it is looked for from the page's root. The press
 * comes long after anything before it, the release after the picture's
 * least time between two events, see the pointer command.
 */
function clickOn($element: JQuery<HTMLElement>, button: 0 | 2 = 0): void {
  const send = (type: string): void => {
    hostRoot().then((root) => {
      const element = $element[0];
      const rect = element.getBoundingClientRect();
      const clientX = rect.left + rect.width / 2;
      const clientY = rect.top + rect.height / 2;
      const target = elementAt(root, clientX, clientY);
      assert.isTrue(isWithin(target, element), 'the element under the pointer');
      const view = element.ownerDocument.defaultView as Window &
        typeof globalThis;
      const init = {
        bubbles: true,
        cancelable: true,
        composed: true,
        clientX,
        clientY,
        button,
        buttons: type === 'pointerdown' ? HELD[button] : 0,
      };
      target?.dispatchEvent(
        type.startsWith('pointer')
          ? new view.PointerEvent(type, {
              ...init,
              pointerId: 1,
              pointerType: 'mouse',
              isPrimary: true,
            })
          : new view.MouseEvent(type, init),
      );
    });
  };
  cy.tick(1000, { log: false });
  send('pointerdown');
  cy.tick(20, { log: false });
  send('pointerup');
  send(button === 2 ? 'contextmenu' : 'click');
}

/**
 * Clicks the caption of the entry of the given menu.
 */
function clickEntry(
  menu: Cypress.Chainable<JQuery<HTMLElement>>,
  caption: string,
): void {
  menu
    .find('[role^="menuitem"]')
    .filter((_, entry) => entry.textContent?.includes(caption) ?? false)
    .first()
    .children()
    .eq(1)
    .then(($caption) => clickOn($caption));
}

/**
 * Returns the captions of the given windows.
 */
const captions = ($windows: JQuery<HTMLElement>): string[] =>
  [...$windows].map((window) => (window as { caption?: string }).caption ?? '');

/**
 * Clicks the title of a menu of the menu bar.
 */
function clickTitle(caption: string): void {
  menuBar()
    .find('li[role="menuitem"]')
    .filter((_, item) => item.textContent?.includes(caption) ?? false)
    .first()
    .then(($item) => clickOn($item));
}

(['open', 'closed'] as const).forEach((mode) => {
  const path = `${HOST_PAGE}${mode === 'closed' ? '?closed' : ''}`;

  describe(`An application in the ${mode} shadow root of another element`, () => {
    beforeEach(() => {
      cy.openPaint({ path });
      app().its('0.drawingContext.canvas.nodeName').should('equal', 'CANVAS');
    });

    it('opens a menu by a click on its title and chooses an entry', () => {
      clickTitle('View');
      menuBar().find('paint-menu').should('be.visible');
      app().find('paint-status-bar').should('exist');
      clickEntry(menuBar().find('paint-menu'), 'Status Bar');
      app().find('paint-status-bar').should('not.exist');
      menuBar().find('paint-menu').should('not.exist');
    });

    it('closes the menu at a press beside the application', () => {
      clickTitle('File');
      menuBar().find('paint-menu').should('be.visible');
      hostRoot().then((root) =>
        clickOn(Cypress.$(root.getElementById('beside') as HTMLElement)),
      );
      menuBar().find('paint-menu').should('not.exist');
    });

    it('chooses an entry of the menu of a title bar by a click', () => {
      cy.openPaint({
        path,
        onBeforeLoad: (win) =>
          win.localStorage.setItem(
            'paint.bars',
            JSON.stringify({
              toolBox: true,
              colorBox: true,
              toolBoxPlace: { docked: false, x: 300, y: 100 },
              colorBoxPlace: { docked: true, side: 'bottom', offset: 0 },
            }),
          ),
      });
      app()
        .find('paint-window')
        .should(($windows) => expect(captions($windows)).to.include('Tools'))
        .filter((_, window) => captions(Cypress.$(window))[0] === 'Tools')
        .find('div.title-bar')
        .then(($title) => clickOn($title, 2));
      app()
        .find('paint-window-title-menu')
        .find('paint-menu')
        .should('be.visible');
      clickEntry(
        app().find('paint-window-title-menu').find('paint-menu'),
        'Close',
      );
      app()
        .find('paint-window')
        .should(($windows) =>
          expect(captions($windows)).not.to.include('Tools'),
        );
      app()
        .find('paint-window-title-menu')
        .find('paint-menu')
        .should('not.exist');
    });
  });
});
