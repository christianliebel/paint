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
