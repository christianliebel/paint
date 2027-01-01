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
 * Presses and releases a button of the mouse on the middle of the given
 * element: on whatever lies there, as a real pointer would. The tests
 * cannot find that below a point through a closed shadow root, whose
 * elements the page does not see: it is looked for from the page's root.
 */
function clickOn($element: JQuery<HTMLElement>, button: 0 | 2 = 0): void {
  hostRoot().then((root) => {
    const element = $element[0];
    const rect = element.getBoundingClientRect();
    const clientX = rect.left + rect.width / 2;
    const clientY = rect.top + rect.height / 2;
    const target = elementAt(root, clientX, clientY);
    assert.isTrue(isWithin(target, element), 'the element under the pointer');
    const view = element.ownerDocument.defaultView as Window &
      typeof globalThis;
    const send = (type: string, buttons: number): void => {
      target?.dispatchEvent(
        new view.PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          composed: true,
          clientX,
          clientY,
          button,
          buttons,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true,
        }),
      );
    };
    send('pointerdown', button === 2 ? 2 : 1);
    send('pointerup', 0);
  });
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

(['open', 'closed'] as const).forEach((mode) => {
  describe(`An application in the ${mode} shadow root of another element`, () => {
    beforeEach(() => {
      cy.openPaint({
        path: `${HOST_PAGE}${mode === 'closed' ? '?closed' : ''}`,
      });
      app().its('0.drawingContext.canvas.nodeName').should('equal', 'CANVAS');
    });

    it('opens a menu by a click on its title and chooses an entry', () => {
      menuBar()
        .find('li[role="menuitem"]')
        .filter((_, item) => item.textContent?.includes('View') ?? false)
        .first()
        .then(($item) => clickOn($item));
      menuBar().find('paint-menu').should('be.visible');
      app().find('paint-status-bar').should('exist');
      clickEntry(menuBar().find('paint-menu'), 'Status Bar');
      app().find('paint-status-bar').should('not.exist');
      menuBar().find('paint-menu').should('not.exist');
    });

    it('closes the menu at a press beside the application', () => {
      menuBar()
        .find('li[role="menuitem"]')
        .first()
        .then(($item) => clickOn($item));
      menuBar().find('paint-menu').should('be.visible');
      hostRoot().then((root) =>
        clickOn(Cypress.$(root.getElementById('beside') as HTMLElement)),
      );
      menuBar().find('paint-menu').should('not.exist');
    });

    it('chooses an entry of the menu of a selection by a click', () => {
      cy.pressKeys('Ctrl+A');
      app().its('0.drawingContext.selection').should('exist');
      // The selection lies over the whole picture.
      app()
        .find('paint-canvas')
        .then(($canvas) => clickOn($canvas, 2));
      app().find('paint-context-menu').find('paint-menu').should('be.visible');
      clickEntry(app().find('paint-context-menu').find('paint-menu'), 'Flip');
      app().find('paint-dialog-flip-and-rotate').should('exist');
      app().find('paint-context-menu').find('paint-menu').should('not.exist');
    });
  });
});
