/**
 * Returns the path of a fixture of the unit tests, a picture measured in
 * Windows 95 Paint. The tests read it where it lies, from the project.
 */
export function fixturePath(file: string): string {
  return `src/tools/__fixtures__/${file}`;
}

const FILL_STYLE_ITEMS = {
  outline: '.item.stroke:not(.fill)',
  filled: '.item.stroke.fill',
  solid: '.item.fill:not(.stroke)',
};

/**
 * Chooses a fill style in the options below the tool box.
 */
export function selectFillStyle(style: keyof typeof FILL_STYLE_ITEMS): void {
  cy.paintApp()
    .find('paint-tool-fill-style')
    .find(FILL_STYLE_ITEMS[style])
    .click();
}

/**
 * Gives the picture the given size through Image > Attributes, closed by
 * the given way: its OK button or Enter.
 */
export function setSize(
  width: number,
  height: number,
  by: 'OK' | 'Enter',
): void {
  cy.menu('Image', 'Attributes...');
  cy.dialog('Attributes').find('input[name="width"]').clear().type(`${width}`);
  cy.dialog('Attributes')
    .find('input[name="height"]')
    .clear()
    .type(`${height}`);
  if (by === 'OK') {
    cy.dialog('Attributes').clickButton('OK');
  } else {
    cy.pressKeys('Enter');
  }
  cy.paintApp().find('paint-dialog-attributes').should('not.exist');
}
