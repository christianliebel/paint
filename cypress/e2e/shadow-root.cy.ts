import {
  hasTrustedInput,
  trustedButton,
  trustedClick,
  trustedDrag,
  trustedKey,
  trustedLetter,
  trustedType,
} from '../support/trusted-input';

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
  /**
   * How many requests for the browser's menu the page itself heard.
   */
  pageMenus?: number;
}

const hostWindow = (): Cypress.Chainable<HostWindow> =>
  cy.window().then((win) => win as unknown as HostWindow);

const hostRoot = (): Cypress.Chainable<ShadowRoot> =>
  hostWindow().then((win) => win.hostRoot);

const app = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  hostRoot().then((root) =>
    Cypress.$(root.querySelector<HTMLElement>('paint-app') as HTMLElement),
  );

const menuBar = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  app().find('paint-menu-bar');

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
    .then(($caption) => trustedClick($caption));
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
    .then(($item) => trustedClick($item));
}

/**
 * Clicks the text of the page beside the application in the same root.
 */
function clickBeside(button?: 'left' | 'right'): void {
  hostRoot().then((root) =>
    trustedClick(
      Cypress.$(root.getElementById('beside') as HTMLElement),
      button,
    ),
  );
}

/**
 * Yields the button of the tool box for the tool of the given name.
 */
const toolButton = (name: string): Cypress.Chainable<JQuery<HTMLElement>> =>
  app()
    .find('paint-tool')
    .filter(
      (_, button) =>
        (button as { tool?: { tooltip: string } }).tool?.tooltip === name,
    );

/**
 * Chooses the tool of the given name and clicks the picture with it.
 */
function clickPictureWith(name: string): void {
  toolButton(name).then(($button) => trustedClick($button));
  app()
    .find('paint-canvas')
    .find('canvas.main')
    .then(($picture) => trustedClick($picture));
}

/**
 * A picture small enough for its middle to lie inside the host's box.
 */
const SMALL_PICTURE = (win: Window): void =>
  win.localStorage.setItem(
    'paint.canvasSize',
    JSON.stringify({ width: 120, height: 80 }),
  );

const sizeField = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  app().find('paint-combo-box.font-sizes');

/**
 * Opens a box of the Text tool and types the given size into the size
 * field of the Fonts window, in place of the size there.
 */
function typeSize(size: string): void {
  clickPictureWith('Text');
  // By keys: in a closed shadow root the runner blurs a field that has the
  // focus at the next press on the field itself.
  emptySize();
  trustedType(size);
  sizeField().find('.field').should('have.value', size);
}

/**
 * Gives the page the browser's own focus() and blur() back. The runner
 * replaces them, and its focus() of the element that has the focus in a
 * closed shadow root blurs it first, as the page names only the root's
 * host: the field closes its list then and takes its text.
 */
function useBrowserFocus(): void {
  hostWindow().then((win) => {
    const page = win as unknown as Window & typeof globalThis;
    const frame = page.document.createElement('iframe');
    page.document.body.append(frame);
    const own = frame.contentWindow as Window & typeof globalThis;
    page.HTMLElement.prototype.focus = own.HTMLElement.prototype.focus;
    page.HTMLElement.prototype.blur = own.HTMLElement.prototype.blur;
    frame.remove();
  });
}

const fontsWindow = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  app().find('paint-dialog-text-toolbar').find('paint-window');

/**
 * Empties the size field of the Fonts window by keys, see typeSize().
 */
function emptySize(): void {
  sizeField()
    .find('.field')
    .then(($field) => trustedClick($field));
  trustedKey('End', 'End', 35);
  trustedKey('Backspace', 'Backspace', 8);
  trustedKey('Backspace', 'Backspace', 8);
  sizeField().find('.field').should('have.value', '');
}

/**
 * Lets the applications of the page leave their changes, a typed text or a
 * selection unasked, as they do when they close, so that the browser does
 * not ask before the next test leaves the page: after the browser's own
 * input, it may ask, and would hold the run. Also after a failed test, so
 * it looks for the applications without waiting for them.
 */
function forgetChanges(): void {
  hostWindow().then((win) => {
    win.hostRoot?.querySelectorAll('paint-app').forEach((element) => {
      const { drawingContext } = element as HTMLElement & {
        drawingContext?: { document: { closing?: boolean } };
      };
      if (drawingContext) {
        drawingContext.document.closing = true;
      }
    });
  });
}

/**
 * Waits until the dialog of the given name has given one of its parts the
 * focus, which it does once it shows: a key before that would go to what
 * had the focus before the dialog.
 */
function expectFocusIn(selector: string, part: string): void {
  app()
    .find(selector)
    .should(($dialog) => {
      const focused = $dialog[0].shadowRoot?.activeElement;
      expect(focused?.matches(part) ? part : focused?.localName).to.equal(part);
    });
}

/**
 * Gives the picture of the application the focus.
 */
function focusPicture(): void {
  app()
    .find('paint-canvas')
    .find('div.scroll-container')
    .then(($picture) => $picture[0].focus());
  expectFocusOnPicture();
}

/**
 * Selects the whole picture by keys, with the focus on the picture.
 */
function selectAll(): void {
  toolButton('Select').then(($button) => trustedClick($button));
  focusPicture();
  trustedKey('a', 'KeyA', 65, ['ctrl']);
}

/**
 * Waits until the picture of the application has the focus.
 */
function expectFocusOnPicture(): void {
  app().should(($app) =>
    expect($app[0].shadowRoot?.activeElement?.localName).to.equal(
      'paint-canvas',
    ),
  );
}

const attributes = (): Cypress.Chainable<JQuery<HTMLElement>> =>
  app().find('paint-dialog-attributes');

/**
 * Opens Image > Attributes by its shortcut, with the keys in the
 * application.
 */
function openAttributes(): void {
  app()
    .find('paint-tool-box')
    .then(($box) => trustedClick($box));
  trustedKey('e', 'KeyE', 69, ['ctrl']);
  // The dialog takes its place and gives Width the focus once it shows.
  attributes().find('input[name="width"]').should('be.focused');
}

/**
 * Help content made up for the tests: one book of one topic.
 */
const CONTENT = {
  books: [{ title: 'Book 1', entries: [{ topic: 't0' }] }],
  topics: [
    {
      id: 't0',
      title: 'Topic 0',
      keywords: [{ entry: 'zero' }],
      body: [{ kind: 'paragraph', text: 'Zero.' }],
    },
  ],
};

/**
 * Yields what the application holds of the text tool and the colours.
 */
const drawing = (): Cypress.Chainable<{
  text: { font: string; size: number };
  colors: { secondary: string };
}> => app().its('0.drawingContext');

(['open', 'closed'] as const).forEach((mode) => {
  const path = `${HOST_PAGE}${mode === 'closed' ? '?closed' : ''}`;

  describe(`An application in the ${mode} shadow root of another element`, () => {
    before(function () {
      // A closed shadow root hides the parts from the events that the tests
      // make up: only the browser's own input finds them. The scenes of the
      // open root use that input too, so that both run the same steps.
      if (!hasTrustedInput()) {
        this.skip();
      }
    });

    beforeEach(() => {
      cy.openPaint({ path });
      app().its('0.drawingContext.canvas.nodeName').should('equal', 'CANVAS');
    });

    afterEach(() => forgetChanges());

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
      clickBeside();
      menuBar().find('paint-menu').should('not.exist');
    });

    // This scene passes without the rule it shows, as the browser asks for
    // its menu only after the test's press has gone through: the rule itself
    // is held by the tests of getOutsidePress().
    it('leaves the browser menu of the page alone after a menu closed', () => {
      clickTitle('File');
      menuBar().find('paint-menu').should('be.visible');
      clickBeside('right');
      cy.pressKeys('Escape');
      cy.pressKeys('Escape');
      menuBar().find('paint-menu').should('not.exist');
      hostWindow().then((win) => {
        win.pageMenus = 0;
        (win as unknown as Window).document.addEventListener(
          'contextmenu',
          (event) => {
            win.pageMenus = (win.pageMenus ?? 0) + 1;
            event.preventDefault();
          },
        );
      });
      cy.get('#before').then(($field) => trustedClick($field, 'right'));
      hostWindow().its('pageMenus').should('equal', 1);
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
        .then(($title) => trustedClick($title, 'right'));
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

    it('chooses a font from the list of the Fonts window by a click', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      clickPictureWith('Text');
      const fontList = () => app().find('paint-combo-box.font-list');
      fontList()
        .find('.arrow')
        .then(($arrow) => trustedClick($arrow));
      fontList().should('have.attr', 'open');
      // The list grows while the fonts of the machine load: the entry is
      // told by what the field shows after the click.
      fontList()
        .find('.entry')
        .eq(1)
        .then(($entry) => trustedClick($entry));
      fontList().should('not.have.attr', 'open');
      fontList().then(($list) => {
        const { value } = $list[0] as HTMLElement & { value: string };
        expect(value).not.to.equal('Arial');
        drawing().its('text.font').should('equal', value);
      });
    });

    it('keeps a size typed into the Fonts window at a click on its title', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      typeSize('14');
      app()
        .find('paint-dialog-text-toolbar')
        .find('div.title-bar')
        .then(($face) => trustedClick($face));
      drawing().its('text.size').should('equal', 12);
      sizeField().find('.field').should('have.value', '14');
    });

    it('keeps the list of sizes at the right button on a colour', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      typeSize('14');
      // By keys, see typeSize().
      trustedKey('ArrowDown', 'ArrowDown', 40, ['alt']);
      sizeField().should('have.attr', 'open');
      app()
        .find('paint-color-picker')
        .eq(5)
        .then(($color) => trustedClick($color, 'right'));
      sizeField().should('have.attr', 'open');
      drawing().its('text.size').should('equal', 12);
      drawing().its('colors.secondary').should('equal', '#FFFFFF');
    });

    it('keeps the thumbnail active at a click on the menu of its title', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      clickPictureWith('Magnifier');
      const thumbnail = () =>
        app().find('paint-dialog-thumbnail').find('paint-window');
      app()
        .find('paint-dialog-thumbnail')
        .find('canvas')
        .then(($picture) => trustedClick($picture));
      thumbnail().should('not.have.attr', 'inactive');
      thumbnail()
        .find('div.title-bar')
        .then(($title) => trustedClick($title, 'right'));
      clickEntry(
        app().find('paint-window-title-menu').find('paint-menu'),
        'Move',
      );
      app()
        .find('paint-window-title-menu')
        .find('paint-menu')
        .should('not.exist');
      thumbnail().should('not.have.attr', 'inactive');
    });

    it('brings no tool tip after a drag from one tool button to another', () => {
      // The tips wait by timers: the test moves them on by the clock.
      cy.clock().then((clock) => clock.restore());
      cy.clock(Date.now(), ['Date', 'setTimeout', 'clearTimeout']);
      toolButton('Pencil').then(($from) =>
        toolButton('Brush').then(($to) => trustedDrag($from, $to)),
      );
      // Twice the delay of a tip.
      cy.tick(1280);
      app().find('paint-tool-box').find('.tool-tip').should('not.be.visible');
    });

    it('keeps OK held through Shift+F1 from closing the dialog', () => {
      cy.openPaint({ path });
      openAttributes();
      const ok = () =>
        attributes()
          .find('paint-button')
          .filter((_, button) => button.textContent?.trim() === 'OK');
      ok().then(($ok) => trustedButton($ok, 'press'));
      trustedKey('F1', 'F1', 112, ['shift']);
      app().find('paint-help-window').should('not.have.prop', 'text', '');
      ok().then(($ok) => trustedButton($ok, 'release'));
      app().find('paint-dialog-attributes').should('exist');
    });

    it('opens a menu by Alt and its letter from a field of the Fonts window', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      typeSize('14');
      trustedKey('f', 'KeyF', 70, ['alt']);
      menuBar().find('paint-menu').should('be.visible');
    });

    it('keeps the focus in the font field after choosing a font', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      useBrowserFocus();
      clickPictureWith('Text');
      const fontList = () => app().find('paint-combo-box.font-list');
      fontList()
        .find('.arrow')
        .then(($arrow) => trustedClick($arrow));
      fontList()
        .find('.entry')
        .eq(1)
        .then(($entry) => trustedClick($entry));
      fontList().should('not.have.attr', 'open');
      fontsWindow().should('not.have.attr', 'inactive');
      // A key goes on to the field, not into the text box: Up chooses the
      // font before.
      drawing()
        .its('text.font')
        .then((chosen) => {
          trustedKey('ArrowUp', 'ArrowUp', 38);
          drawing().its('text.font').should('not.equal', chosen);
        });
    });

    it('chooses a size from the list of the Fonts window by keys', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      useBrowserFocus();
      clickPictureWith('Text');
      sizeField()
        .find('.field')
        .then(($field) => trustedClick($field));
      trustedKey('ArrowDown', 'ArrowDown', 40, ['alt']);
      sizeField().should('have.attr', 'open');
      trustedKey('ArrowDown', 'ArrowDown', 40);
      trustedKey('Enter', 'Enter', 13);
      sizeField().should('not.have.attr', 'open');
      drawing().its('text.size').should('equal', 14);
      fontsWindow().should('not.have.attr', 'inactive');
      // The keys stay in the size field: a letter goes there, not into the
      // text box.
      trustedLetter('9');
      sizeField().find('.field').should('have.value', '9');
      app().find('paint-text-area').find('textarea').should('have.value', '');
    });

    it('gives no keys to the text box after its menu from the Fonts window', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      useBrowserFocus();
      typeSize('14');
      const textBox = () => app().find('paint-text-area').find('textarea');
      textBox().then(($box) => trustedClick($box, 'right'));
      app().find('paint-text-area').find('paint-menu').should('be.visible');
      trustedKey('Escape', 'Escape', 27);
      app().find('paint-text-area').find('paint-menu').should('not.exist');
      trustedLetter('x');
      textBox().should('have.value', '');
      sizeField().find('.field').should('have.value', '14');
    });

    it('keeps a size typed into the Fonts window at a press on its arrow', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      useBrowserFocus();
      typeSize('14');
      sizeField()
        .find('.arrow')
        .then(($arrow) => trustedClick($arrow));
      sizeField().should('have.attr', 'open');
      drawing().its('text.size').should('equal', 12);
    });

    it('leaves Alt and a letter to the emptied size field', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      clickPictureWith('Text');
      emptySize();
      trustedKey('f', 'KeyF', 70, ['alt']);
      trustedType('9');
      sizeField().find('.field').should('have.value', '9');
      menuBar().find('paint-menu').should('not.exist');
    });

    it('leaves Alt and a letter to a field beside the application', () => {
      hostRoot().then((root) =>
        trustedClick(
          Cypress.$(root.getElementById('field-beside') as HTMLElement),
        ),
      );
      trustedKey('f', 'KeyF', 70, ['alt']);
      trustedType('x');
      hostRoot().its('activeElement.value').should('equal', 'x');
      menuBar().find('paint-menu').should('not.exist');
    });

    it('types a letter into a field of a dialog', () => {
      useBrowserFocus();
      openAttributes();
      // I and B stand for Inches and Black and white, and are typed alone.
      trustedLetter('i');
      trustedLetter('b');
      attributes().find('input[name="width"]').should('have.value', 'ib');
      attributes().find('input[value="pels"]').should('be.checked');
      attributes().find('input[value="colors"]').should('be.checked');
    });

    it('stops the arrow keys at the last unit of Image > Attributes', () => {
      useBrowserFocus();
      openAttributes();
      trustedKey('i', 'KeyI', 73, ['alt']);
      attributes().find('input[value="inches"]').should('be.checked');
      // Inches is the first unit: the keys do not go round to Pels.
      trustedKey('ArrowLeft', 'ArrowLeft', 37);
      trustedKey('ArrowUp', 'ArrowUp', 38);
      attributes().find('input[value="inches"]').should('be.checked');
    });

    it('moves the focus frame among the basic colors by keys', () => {
      useBrowserFocus();
      app()
        .find('paint-tool-box')
        .then(($box) => trustedClick($box));
      trustedKey('o', 'KeyO', 79, ['alt']);
      trustedLetter('e');
      expectFocusIn('paint-dialog-edit-colors', '.cells.basic');
      const chosen = () =>
        app()
          .find('paint-dialog-edit-colors')
          .find('.cells.basic .cell.chosen');
      // Black, the chosen colour, is the first of the last row.
      chosen().should('have.attr', 'data-index', '40');
      trustedKey('ArrowRight', 'ArrowRight', 39);
      trustedKey(' ', 'Space', 32);
      chosen().should('have.attr', 'data-index', '41');
    });

    // Measured in Windows 95 Paint: D alone on the basic colors did nothing.
    it('leaves a letter alone on the basic colors', () => {
      useBrowserFocus();
      app()
        .find('paint-tool-box')
        .then(($box) => trustedClick($box));
      trustedKey('o', 'KeyO', 79, ['alt']);
      trustedLetter('e');
      expectFocusIn('paint-dialog-edit-colors', '.cells.basic');
      trustedLetter('d');
      // The keys after it still reach the colors, see the scene before.
      trustedKey('ArrowRight', 'ArrowRight', 39);
      trustedKey(' ', 'Space', 32);
      app()
        .find('paint-dialog-edit-colors')
        .find('.cells.basic .cell.chosen')
        .should('have.attr', 'data-index', '41');
      app()
        .find('paint-dialog-edit-colors')
        .find('input[name="h"]')
        .should('not.exist');
    });

    it('leaves Alt in Help Topics to the help', () => {
      useBrowserFocus();
      app()
        .find('paint-tool-box')
        .then(($box) => trustedClick($box));
      trustedKey('F1', 'F1', 112);
      app().find('paint-dialog-help-topics').should('exist');
      trustedKey('Alt', 'AltLeft', 18, ['alt']);
      menuBar().should('have.prop', 'active', false);
      // Esc goes to Help Topics, not to a menu bar made active.
      trustedKey('Escape', 'Escape', 27);
      app().find('paint-dialog-help-topics').should('not.exist');
    });

    it('presses the push button of a topic released over after Esc', () => {
      useBrowserFocus();
      app()
        .find('paint-help')
        .then(($help) => {
          ($help[0] as HTMLElement & { content: unknown }).content = CONTENT;
        });
      app()
        .find('paint-tool-box')
        .then(($box) => trustedClick($box));
      trustedKey('F1', 'F1', 112);
      // The book opens, and its topic is shown.
      trustedKey('Enter', 'Enter', 13);
      trustedKey('ArrowDown', 'ArrowDown', 40);
      trustedKey('Enter', 'Enter', 13);
      const topic = () =>
        app().find('paint-dialog-help-topic:not(.print-only)');
      app().find('paint-dialog-help-topics').should('not.exist');
      topic()
        .find('paint-window')
        .find('div.title-bar')
        .then(($title) => trustedButton($title, 'press'));
      trustedKey('Escape', 'Escape', 27);
      // Released over Help Topics, which opens it.
      topic()
        .find('.bar button')
        .first()
        .then(($button) => trustedButton($button, 'release'));
      app().find('paint-dialog-help-topics').should('exist');
    });

    it('gives the keys back to the text box after a menu', () => {
      cy.openPaint({ path, onBeforeLoad: SMALL_PICTURE });
      useBrowserFocus();
      clickPictureWith('Text');
      trustedLetter('a');
      trustedKey('f', 'KeyF', 70, ['alt']);
      menuBar().find('paint-menu').should('be.visible');
      trustedKey('Escape', 'Escape', 27);
      trustedKey('Escape', 'Escape', 27);
      trustedLetter('b');
      app().find('paint-text-area').find('textarea').should('have.value', 'ab');
    });

    it('gives the focus back to a field after the menu of the title by keys', () => {
      useBrowserFocus();
      openAttributes();
      trustedKey(' ', 'Space', 32, ['alt']);
      app()
        .find('paint-window-title-menu')
        .find('paint-menu')
        .should('be.visible');
      trustedKey('Escape', 'Escape', 27);
      app()
        .find('paint-window-title-menu')
        .find('paint-menu')
        .should('not.exist');
      expectFocusIn('paint-dialog-attributes', 'input[name="width"]');
    });

    it('gives the focus back to a field after the menu of the title', () => {
      useBrowserFocus();
      openAttributes();
      attributes()
        .find('paint-window')
        .find('div.title-bar')
        .then(($title) => trustedClick($title, 'right'));
      app()
        .find('paint-window-title-menu')
        .find('paint-menu')
        .should('be.visible');
      trustedKey('Escape', 'Escape', 27);
      attributes().should(($dialog) =>
        expect(
          $dialog[0].shadowRoot?.activeElement?.getAttribute('name'),
        ).to.equal('width'),
      );
    });

    // A picture larger than its view, whose view can have the focus.
    it('gives the focus back to the picture after a message', () => {
      useBrowserFocus();
      focusPicture();
      // A change, so that File > New asks first.
      trustedKey('i', 'KeyI', 73, ['ctrl']);
      trustedKey('n', 'KeyN', 78, ['ctrl']);
      expectFocusIn('paint-dialog-message-box', 'paint-button');
      trustedKey('Escape', 'Escape', 27);
      app().find('paint-dialog-message-box').should('not.exist');
      expectFocusOnPicture();
    });

    it('gives the focus back to the picture after the menu of a selection', () => {
      useBrowserFocus();
      selectAll();
      app()
        .find('paint-canvas')
        .then(($view) => trustedClick($view, 'right'));
      app().find('paint-context-menu').find('paint-menu').should('be.visible');
      trustedKey('Escape', 'Escape', 27);
      app().find('paint-context-menu').find('paint-menu').should('not.exist');
      expectFocusOnPicture();
    });

    it('gives the focus back to the picture after Edit Colors', () => {
      useBrowserFocus();
      app()
        .find('paint-tool-box')
        .then(($box) => trustedClick($box));
      focusPicture();
      trustedKey('o', 'KeyO', 79, ['alt']);
      trustedLetter('e');
      expectFocusIn('paint-dialog-edit-colors', '.cells.basic');
      trustedKey('Enter', 'Enter', 13);
      app().find('paint-dialog-edit-colors').should('not.exist');
      expectFocusOnPicture();
    });

    it('leaves Del in a field of a dialog to the field', () => {
      useBrowserFocus();
      openAttributes();
      attributes()
        .find('input[name="width"]')
        .invoke('val')
        .then((width) => {
          trustedKey('Home', 'Home', 36);
          trustedKey('Delete', 'Delete', 46);
          attributes()
            .find('input[name="width"]')
            .should('have.value', String(width).slice(1));
        });
    });

    it('keeps OK held in a second application through Shift+F1', () => {
      cy.openPaint({ path: `${path}${mode === 'closed' ? '&' : '?'}two` });
      useBrowserFocus();
      const apps = () =>
        hostRoot().then((root) =>
          Cypress.$([...root.querySelectorAll<HTMLElement>('paint-app')]),
        );
      apps().should('have.length', 2);
      [0, 1].forEach((index) => {
        apps()
          .eq(index)
          .find('paint-tool-box')
          .then(($box) => trustedClick($box));
        trustedKey('e', 'KeyE', 69, ['ctrl']);
        apps().eq(index).find('paint-dialog-attributes').should('exist');
      });
      const ok = () =>
        apps()
          .eq(1)
          .find('paint-dialog-attributes')
          .find('paint-button')
          .filter((_, button) => button.textContent?.trim() === 'OK');
      // The dialog of the second application becomes active first. Its
      // help window covers the middle of OK: the press and the release lie
      // near its upper edge.
      apps()
        .eq(1)
        .find('paint-dialog-attributes')
        .find('paint-window')
        .find('div.title-bar')
        .then(($title) => trustedClick($title));
      ok().then(($ok) => trustedButton($ok, 'press', true));
      // A person's key comes long after the press: the timers that the
      // press started run first, which the browser's input overtakes.
      hostWindow().then(
        (win) =>
          new Promise((resolve) =>
            (win as unknown as Window).setTimeout(resolve, 0),
          ),
      );
      trustedKey('F1', 'F1', 112, ['shift']);
      apps()
        .eq(1)
        .find('paint-help-window')
        .should('not.have.prop', 'text', '');
      ok().then(($ok) => trustedButton($ok, 'release', true));
      apps().eq(1).find('paint-dialog-attributes').should('exist');
      apps().eq(0).find('paint-dialog-attributes').should('exist');
    });
  });
});
