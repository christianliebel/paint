const HELP_TOPICS = 'Help Topics: Paint Help';

const chosenTab = () =>
  cy
    .dialog(HELP_TOPICS)
    .find('[role="tab"][aria-selected="true"]')
    .invoke('text')
    .invoke('trim');

describe('Help Topics', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('opens from Help > Help Topics and closes with Cancel', () => {
    cy.menu('Help', 'Help Topics');
    chosenTab().should('equal', 'Contents');
    cy.dialog(HELP_TOPICS).clickButton('Cancel');
    cy.paintApp().find('paint-dialog-help-topics').should('not.exist');
  });

  it('opens with F1, changes the tab with Ctrl+Tab and closes with Esc', () => {
    cy.pressKeys('F1');
    chosenTab().should('equal', 'Contents');
    cy.pressKeys('Ctrl+Tab');
    chosenTab().should('equal', 'Index');
    cy.pressKeys('Ctrl+Tab');
    chosenTab().should('equal', 'Find');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-help-topics').should('not.exist');
  });

  it('lets Paint be used and comes back from the menu', () => {
    cy.menu('Help', 'Help Topics');
    cy.dialog(HELP_TOPICS);
    cy.selectTool('Pencil');
    cy.paintApp()
      .find('paint-dialog-help-topics')
      .should('have.attr', 'hidden');
    cy.menu('Help', 'Help Topics');
    cy.paintApp()
      .find('paint-dialog-help-topics')
      .should('not.have.attr', 'hidden');
    chosenTab().should('equal', 'Contents');
  });
});
