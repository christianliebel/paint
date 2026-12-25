describe('About', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('opens from Help > About Paint', () => {
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint').should('be.visible');
  });

  it('closes with its OK button', () => {
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint').clickButton('OK');
    cy.paintApp().find('paint-dialog-about').should('not.exist');
  });
});
