import type { PaintAppElement, Pixel } from '../support/commands';
import {
  BLACK,
  WHITE,
  boundingBox,
  countColor,
  cssToHex,
  pixelAt,
} from '../support/pixels';
import { setSize } from '../support/paint';

/**
 * Chooses an option button of a dialog by its class, which names its value.
 */
function chooseOption(dialog: string, option: string): void {
  cy.dialog(dialog).find(`label.option-button.${option}`).click();
}

/**
 * Expects the picture to have the given size.
 */
function expectSize(width: number, height: number): void {
  cy.picture().should(($canvas) => {
    expect($canvas[0].width, 'width').to.equal(width);
    expect($canvas[0].height, 'height').to.equal(height);
  });
}

function expectMagnification(size: number): void {
  cy.paintApp().its('0.drawingContext.magnifierSize').should('equal', size);
}

function dotAt(pixel: Pixel): void {
  cy.selectTool('Pencil');
  cy.clickPixel(pixel);
}

/**
 * Sends a pointer event to an element at a place of the page, by default
 * one of the mouse with its left button (`button` 0; 2 is the right one).
 */
function sendPointer(
  target: Element,
  type: string,
  clientX: number,
  clientY: number,
  { pointerId = 1, pointerType = 'mouse', button = 0 } = {},
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId,
      pointerType,
      isPrimary: true,
      button: type === 'pointermove' ? -1 : button,
      buttons: type === 'pointerup' ? 0 : button + 1,
      clientX,
      clientY,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}

function middleOf(element: Element): [number, number] {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
}

/**
 * Returns the title bar of a window, its buttons left out.
 */
function titleOf(window: HTMLElement): HTMLElement {
  return window.shadowRoot?.querySelector('div.title-bar') as HTMLElement;
}

/**
 * Yields what the help of the dialog in front does, see WindowHelp.
 */
function helpState(): Cypress.Chainable<string> {
  return cy.paintApp().find('paint-window-help').invoke('prop', 'state');
}

/**
 * Sends a press or a release of a key alone to what has the focus, with
 * the given modifiers held, so that a key can be pressed before the one
 * before it is released.
 */
function sendKey(
  type: 'keydown' | 'keyup',
  key: string,
  code: string,
  modifiers: { shiftKey?: boolean; ctrlKey?: boolean } = {},
): void {
  cy.document().then((doc) => {
    let target: Element | null = doc.activeElement;
    while (target?.shadowRoot?.activeElement) {
      target = target.shadowRoot.activeElement;
    }
    const view = doc.defaultView as Window & typeof globalThis;
    (target ?? doc.body).dispatchEvent(
      new view.KeyboardEvent(type, {
        key,
        code,
        ...modifiers,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  });
}

/**
 * Yields the push button of the message box that has the focus.
 */
function focusedButtonOfMessageBox(): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy
    .paintApp()
    .find('paint-dialog-message-box')
    .find('paint-button:focus');
}

/**
 * Draws a dot and asks File > New, which asks whether to save.
 */
function askToSave(): void {
  dotAt([10, 10]);
  cy.pressKeys('Ctrl+N');
  focusedButtonOfMessageBox().should('contain.text', 'Yes');
}

/**
 * Yields whether the menu "What's This?" of the dialog in front is open.
 */
function whatsThisOpen(): Cypress.Chainable<boolean> {
  return cy.paintApp().find('paint-window-help').invoke('prop', 'isMenuOpen');
}

/**
 * Yields the question-mark button of a dialog.
 */
function helpButtonOf(caption: string): Cypress.Chainable<JQuery> {
  return cy.dialog(caption).find('paint-window-title-bar-button[help]');
}

/**
 * Clicks the question-mark button of a dialog, which gives the pointer the
 * question mark.
 */
function clickHelpButton(caption: string): void {
  helpButtonOf(caption).then(($button) => {
    const [x, y] = middleOf($button[0]);
    sendPointer($button[0], 'pointerdown', x, y);
    sendPointer($button[0], 'pointerup', x, y);
  });
  helpState().should('equal', 'question');
}

/**
 * Sends a pointer event to the layer that catches the mouse while the
 * pointer has the question mark.
 */
function sendToCatcher(
  type: string,
  [x, y]: [number, number],
  button = 0,
): void {
  cy.paintApp()
    .find('paint-window-help')
    .find('div.catcher')
    .then(($catcher) => sendPointer($catcher[0], type, x, y, { button }));
}

/**
 * Waits until the browser has drawn the given number of frames.
 */
function afterFrames(count: number): void {
  for (let frame = 0; frame < count; frame++) {
    cy.window().then(
      (win) =>
        new Cypress.Promise<void>((resolve) =>
          win.requestAnimationFrame(() => resolve()),
        ),
    );
  }
}

/**
 * Yields an element of the Attributes dialog.
 */
function inAttributes(selector: string): Cypress.Chainable<JQuery> {
  return cy.paintApp().find('paint-dialog-attributes').find(selector);
}

/**
 * Presses the question-mark button of Image > Attributes again with the
 * question mark, sends the keys and releases it, on it or moved off.
 */
function keysWhileHelpHeld(keys: string[], off = false): void {
  clickHelpButton('Attributes');
  helpButtonOf('Attributes').then(($button) => {
    const [x, y] = middleOf($button[0]);
    sendToCatcher('pointerdown', [x, y]);
    keys.forEach((name) => cy.pressKeys(name));
    helpState().should('equal', 'held-again');
    sendToCatcher('pointerup', off ? [x - 40, y] : [x, y]);
  });
}

/**
 * Opens Image > Attributes on a picture of 192 by 96 pixels, smaller than
 * the view (a larger one brings scroll bars, whose layout makes the browser
 * report a loop of its ResizeObserver on some machines), and lets Inches
 * click late: Shift+F1 while the left button holds it, then Esc.
 */
function lateClickOfInches(): void {
  setSize(192, 96, 'OK');
  cy.menu('Image', 'Attributes...');
  inAttributes('input[value="inches"]').then(($inches) => {
    const inches = $inches[0] as HTMLInputElement;
    const [x, y] = middleOf(inches);
    inches.focus();
    sendPointer(inches, 'pointerdown', x, y);
    cy.pressKeys('Shift+F1');
    cy.then(() => sendPointer(inches, 'pointerup', x, y));
  });
  cy.pressKeys('Escape');
}

describe('Dialogs', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('gives the picture a new size by Image > Attributes', () => {
    setSize(60, 40, 'OK');
    expectSize(60, 40);
    setSize(30, 20, 'Enter');
    expectSize(30, 20);
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes').find('input[name="width"]').clear().type('99');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    expectSize(30, 20);
  });

  it('leaves the editing keys of an edit control to it', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes')
      .find('input[name="width"]')
      .focus()
      .then(($field) => {
        const field = $field[0];
        const view = field.ownerDocument.defaultView as Window &
          typeof globalThis;
        const keys = [
          { key: 'Delete', code: 'Delete', keyCode: 46, ctrlKey: false },
          { key: 'z', code: 'KeyZ', keyCode: 90, ctrlKey: true },
          { key: 'x', code: 'KeyX', keyCode: 88, ctrlKey: true },
          { key: 'v', code: 'KeyV', keyCode: 86, ctrlKey: true },
        ];
        // The keys that something kept from the field.
        const taken = keys.filter(({ keyCode, ...init }) => {
          const send = (type: 'keydown' | 'keyup'): KeyboardEvent => {
            const event = new view.KeyboardEvent(type, {
              ...init,
              bubbles: true,
              cancelable: true,
              composed: true,
            });
            Object.defineProperty(event, 'keyCode', { get: () => keyCode });
            Object.defineProperty(event, 'which', { get: () => keyCode });
            field.dispatchEvent(event);
            return event;
          };
          const down = send('keydown');
          send('keyup');
          return down.defaultPrevented;
        });
        expect(taken.map(({ key }) => key)).to.deep.equal([]);
      });
    cy.paintApp().find('paint-dialog-attributes').should('exist');
  });

  it('flips the picture by Image > Flip/Rotate', () => {
    setSize(40, 30, 'OK');
    dotAt([2, 3]);
    cy.menu('Image', 'Flip/Rotate...');
    chooseOption('Flip and Rotate', 'flip-vertical');
    cy.dialog('Flip and Rotate').clickButton('OK');
    cy.picture()
      .pixels(0, 0, 40, 30)
      .should((area) => {
        expect(pixelAt(area, 2, 3)).to.equal(WHITE);
        expect(pixelAt(area, 2, 26)).to.equal(BLACK);
      });
    // Cancel leaves the picture as it is.
    cy.menu('Image', 'Flip/Rotate...');
    cy.dialog('Flip and Rotate').clickButton('Cancel');
    cy.picture()
      .pixels(2, 26, 1, 1)
      .should((area) => expect(pixelAt(area, 2, 26)).to.equal(BLACK));
  });

  it('stretches the picture by Image > Stretch/Skew', () => {
    setSize(40, 30, 'OK');
    cy.selectTool('Pencil');
    cy.drag([
      [30, 10],
      [33, 10],
    ]);
    cy.menu('Image', 'Stretch/Skew...');
    cy.dialog('Stretch and Skew')
      .find('input[name="stretchHorizontal"]')
      .clear()
      .type('50');
    cy.dialog('Stretch and Skew').clickButton('OK');
    expectSize(20, 30);
    // The pixels are stretched with the picture: the line of four pixels
    // from 30 to 33 is two pixels from 15 to 16.
    cy.picture()
      .pixels(0, 0, 20, 30)
      .should((area) =>
        expect(boundingBox(area)).to.deep.equal({
          left: 15,
          top: 10,
          right: 16,
          bottom: 10,
        }),
      );
  });

  it('zooms by View > Zoom and still draws on the pixel under the pointer', () => {
    cy.menu('View', 'Zoom', 'Large Size');
    expectMagnification(4);
    // The thumbnail, on at a first visit, would lie over the pixel.
    cy.menu('View', 'Zoom', 'Show Thumbnail');
    cy.picture().should(($canvas) => {
      expect($canvas[0].getBoundingClientRect().width).to.equal(
        $canvas[0].width * 4,
      );
    });
    dotAt([3, 5]);
    cy.picture()
      .pixels(0, 0, 8, 8)
      .should((area) => {
        expect(pixelAt(area, 3, 5)).to.equal(BLACK);
        expect(countColor(area, BLACK)).to.equal(1);
      });
    cy.menu('View', 'Zoom', 'Normal Size');
    expectMagnification(1);
  });

  it('zooms by View > Zoom > Custom', () => {
    cy.menu('View', 'Zoom', 'Custom...');
    chooseOption('Custom Zoom', 'zoom-2');
    cy.dialog('Custom Zoom').clickButton('OK');
    expectMagnification(2);
    cy.menu('View', 'Zoom', 'Custom...');
    chooseOption('Custom Zoom', 'zoom-8');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-custom-zoom').should('not.exist');
    expectMagnification(2);
  });

  it('puts a colour into the colour box by Options > Edit Colors', () => {
    cy.menu('Options', 'Edit Colors...');
    cy.dialog('Edit Colors')
      .find('[role="option"][aria-label="Red 255, Green 128, Blue 128"]')
      .first()
      .click();
    cy.dialog('Edit Colors').clickButton('OK');
    cy.paintApp().should(($app) => {
      const { drawingContext } = $app[0] as PaintAppElement;
      // The well that was chosen last, the first one, gets the colour.
      expect(cssToHex(drawingContext.palette[0])).to.equal('#ff8080');
      expect(cssToHex(drawingContext.colors.primary)).to.equal('#ff8080');
    });
  });

  // Measured in Windows 95 Paint on a screen of True Color: the primary
  // color 937878 typed into Edit Colors in colors, then Black and white: a
  // Pencil stroke all black, a Fill the pattern of the level 31, 31 white
  // pixels in every 8 by 8 (2 of 2 each).
  it('keeps a typed primary color through Black and white', () => {
    setSize(40, 30, 'OK');
    cy.menu('Options', 'Edit Colors...');
    cy.dialog('Edit Colors').clickButton('Define Custom Colors >>');
    for (const [field, value] of [
      ['r', '147'],
      ['g', '120'],
      ['b', '120'],
    ]) {
      cy.dialog('Edit Colors')
        .find(`input[name="${field}"]`)
        .clear()
        .type(value);
    }
    cy.dialog('Edit Colors').clickButton('OK');
    cy.paintApp().should(($app) => {
      const { drawingContext } = $app[0] as PaintAppElement;
      expect(cssToHex(drawingContext.colors.primary)).to.equal('#937878');
    });
    cy.menu('Image', 'Attributes...');
    chooseOption('Attributes', 'black-and-white');
    cy.dialog('Attributes').clickButton('OK');
    cy.paintApp().find('paint-dialog-message-box').clickButton('Yes');
    cy.paintApp().its('0.drawingContext.blackAndWhite').should('be.true');
    cy.selectTool('Pencil');
    cy.drag([
      [2, 2],
      [30, 2],
    ]);
    cy.picture()
      .pixels(2, 2, 29, 1)
      .should((area) => expect(countColor(area, BLACK)).to.equal(29));
    cy.selectTool('Fill With Color');
    cy.clickPixel([20, 15]);
    cy.picture()
      .pixels(8, 8, 8, 8)
      .should((area) => expect(countColor(area, WHITE)).to.equal(31));
  });

  // A finger's release goes to where it pressed, the question-mark button,
  // also after Esc has made the help catch the mouse. A press of another
  // pointer meanwhile ends the held press, see the next test.
  it('ends the question mark of a finger lifted after Esc', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes')
      .find('paint-window-title-bar-button[help]')
      .then(($button) => {
        const button = $button[0];
        const [x, y] = middleOf(button);
        const finger = { pointerId: 7, pointerType: 'touch' };
        sendPointer(button, 'pointerdown', x, y, finger);
        cy.pressKeys('Escape');
        helpState().should('equal', 'held-ending');
        cy.then(() => sendPointer(button, 'pointerup', x, y, finger));
      });
    helpState().should('equal', 'idle');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // The application's own, for touch: a press of another finger ends a
  // press held on the question-mark button or on the close button as a
  // release outside of the dialog, so the lift of the first one, while
  // the other still holds, does nothing.
  it('lets a tap of another finger end a held press', () => {
    cy.menu('Image', 'Attributes...');
    const first = { pointerId: 7, pointerType: 'touch' };
    const second = { pointerId: 8, pointerType: 'touch' };
    for (const button of ['help', 'close']) {
      cy.dialog('Attributes').then(($window) => {
        const window = $window[0];
        const held = window.shadowRoot?.querySelector(
          `paint-window-title-bar-button[${button}]`,
        ) as HTMLElement;
        const [x, y] = middleOf(held);
        const face = window.getBoundingClientRect();
        const [faceX, faceY] = [face.left + 8, face.bottom - 6];
        sendPointer(held, 'pointerdown', x, y, first);
        sendPointer(window, 'pointerdown', faceX, faceY, second);
        sendPointer(held, 'pointerup', x, y, first);
        sendPointer(window, 'pointerup', faceX, faceY, second);
      });
      helpState().should('equal', 'idle');
      cy.paintApp().find('paint-dialog-attributes').should('exist');
    }
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // The click that the browser sends after a tap with the question mark
  // would go to what lies under the help once it has gone: it is kept
  // from the page. Only the browser's click is kept, which a test cannot
  // send, so the watch for it is looked for.
  it('watches for the click after a tap with the question mark', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes')
      .find('paint-window-title-bar-button[help]')
      .then(($button) => {
        const [x, y] = middleOf($button[0]);
        sendPointer($button[0], 'pointerdown', x, y);
        sendPointer($button[0], 'pointerup', x, y);
      });
    helpState().should('equal', 'question');
    cy.window().then((page) => cy.spy(page, 'addEventListener').as('listen'));
    cy.dialog('Attributes')
      .find('paint-button')
      .first()
      .then(($ok) => {
        const [x, y] = middleOf($ok[0]);
        const finger = { pointerId: 9, pointerType: 'touch' };
        cy.paintApp()
          .find('paint-window-help')
          .find('div.catcher')
          .then(($catcher) => {
            sendPointer($catcher[0], 'pointerdown', x, y, finger);
            cy.get('@listen').invoke('resetHistory');
            cy.then(() => sendPointer($catcher[0], 'pointerup', x, y, finger));
          });
      });
    cy.get('@listen').should('have.been.calledWith', 'click');
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: Esc while the title is held and moved
  // puts the dialog back, and it stays open; the release does nothing.
  it('puts a dialog back at Esc while its title is dragged', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes').then(($window) => {
      const window = $window[0];
      const title = titleOf(window);
      const [x, y] = middleOf(title);
      const place = window.style.transform;
      sendPointer(title, 'pointerdown', x, y);
      sendPointer(title, 'pointermove', x + 30, y + 20);
      expect(window.style.transform, 'moved').not.to.equal(place);
      cy.pressKeys('Escape');
      cy.then(() => {
        expect(window.style.transform, 'back').to.equal(place);
        sendPointer(title, 'pointermove', x + 60, y + 40);
        expect(window.style.transform, 'after a move').to.equal(place);
        sendPointer(title, 'pointerup', x + 60, y + 40);
        expect(window.style.transform, 'after the release').to.equal(place);
      });
    });
    cy.paintApp().find('paint-dialog-attributes').should('exist');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: while the title is held, a letter, Enter,
  // Tab and Alt with a mnemonic do nothing. F1 is left to the browser.
  it('drops the keys of a dialog while its title is held', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes').then(($window) => {
      const title = titleOf($window[0]);
      const [x, y] = middleOf(title);
      sendPointer(title, 'pointerdown', x, y);
    });
    cy.paintApp()
      .find('paint-dialog-attributes')
      .then(($dialog) => {
        const root = $dialog[0].shadowRoot as ShadowRoot;
        const field = root.activeElement as HTMLElement;
        const dropped = (key: string, altKey = false): boolean => {
          const event = new KeyboardEvent('keydown', {
            key,
            altKey,
            bubbles: true,
            composed: true,
            cancelable: true,
          });
          field.dispatchEvent(event);
          return event.defaultPrevented;
        };
        expect(dropped('x'), 'x').to.equal(true);
        expect(dropped('Enter'), 'Enter').to.equal(true);
        expect(dropped('Tab'), 'Tab').to.equal(true);
        expect(dropped('i', true), 'Alt+I').to.equal(true);
        expect(dropped('F1'), 'F1').to.equal(false);
        expect(root.activeElement, 'focus').to.equal(field);
        expect(
          root.querySelector<HTMLInputElement>('input[value="inches"]')
            ?.checked,
          'Inches',
        ).to.equal(false);
      });
    cy.dialog('Attributes').then(($window) => {
      const title = titleOf($window[0]);
      const [x, y] = middleOf(title);
      sendPointer(title, 'pointerup', x, y);
    });
    cy.paintApp().find('paint-dialog-attributes').should('exist');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: after Alt pressed and released alone,
  // Right on Pels and F2 did nothing, and the dialog still waited.
  for (const [tabs, key] of [
    [2, 'ArrowRight'],
    [0, 'F2'],
  ] as const) {
    it(`passes ${key} over while the dialog waits after Alt`, () => {
      cy.menu('Image', 'Attributes...');
      cy.dialog('Attributes');
      for (let tab = 0; tab < tabs; tab++) {
        cy.pressKeys('Tab');
      }
      cy.pressKeys('Alt');
      sendKey('keydown', key, key);
      sendKey('keyup', key, key);
      cy.paintApp()
        .find('paint-dialog-attributes')
        .find('input[value="pels"]')
        .should('be.checked');
      cy.pressKeys('Escape');
      cy.paintApp().find('paint-dialog-attributes').should('exist');
      cy.pressKeys('Escape');
      cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    });
  }

  // Measured in Windows 95 Paint: in the question to save, after Alt
  // pressed and released alone, the first Esc did nothing, and the second
  // cancelled.
  it('lets a message box wait after Alt', () => {
    askToSave();
    cy.pressKeys('Alt');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-message-box').should('exist');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    cy.picture()
      .pixels(10, 10, 1, 1)
      .should((area) => expect(countColor(area, BLACK)).to.equal(1));
  });

  // Measured in Windows 95 Paint: in the question to save, after Alt
  // pressed and released alone, Right was passed over (the second Esc
  // cancelled), Tab and N ended the waiting without moving the focus or
  // pressing anything (the first Esc cancelled).
  for (const [key, code, escapes] of [
    ['ArrowRight', 'ArrowRight', 2],
    ['Tab', 'Tab', 1],
    ['n', 'KeyN', 1],
  ] as const) {
    it(`ends the waiting of a message box after Alt at Esc ${escapes} after ${key}`, () => {
      askToSave();
      cy.pressKeys('Alt');
      sendKey('keydown', key, code);
      sendKey('keyup', key, code);
      focusedButtonOfMessageBox().should('contain.text', 'Yes');
      for (let escape = 1; escape < escapes; escape++) {
        cy.pressKeys('Escape');
        cy.paintApp().find('paint-dialog-message-box').should('exist');
      }
      cy.pressKeys('Escape');
      cy.paintApp().find('paint-dialog-message-box').should('not.exist');
      cy.picture()
        .pixels(10, 10, 1, 1)
        .should((area) => expect(countColor(area, BLACK)).to.equal(1));
    });
  }

  // Measured in Windows 95 Paint: with the space bar held on No of the
  // question to save, Shift and Ctrl let go of No at once; Shift+Up and
  // Ctrl+Left then only moved the focus to Yes, and the release of the
  // space bar pressed nothing.
  for (const modifier of ['Shift', 'Control'] as const) {
    it(`presses no held push button of a message box by ${modifier} and an arrow`, () => {
      const held =
        modifier === 'Shift' ? { shiftKey: true } : { ctrlKey: true };
      const [key, code] =
        modifier === 'Shift'
          ? ['ArrowUp', 'ArrowUp']
          : ['ArrowLeft', 'ArrowLeft'];
      askToSave();
      cy.pressKeys('Tab');
      sendKey('keydown', ' ', 'Space');
      focusedButtonOfMessageBox().should('have.attr', 'pushed');
      sendKey('keydown', modifier, `${modifier}Left`, held);
      focusedButtonOfMessageBox().should('not.have.attr', 'pushed');
      sendKey('keydown', key, code, held);
      sendKey('keyup', key, code, held);
      sendKey('keyup', modifier, `${modifier}Left`);
      sendKey('keyup', ' ', 'Space');
      focusedButtonOfMessageBox()
        .should('contain.text', 'Yes')
        .and('not.have.attr', 'pushed');
      cy.pressKeys('Escape');
      cy.paintApp().find('paint-dialog-message-box').should('not.exist');
      cy.picture()
        .pixels(10, 10, 1, 1)
        .should((area) => expect(countColor(area, BLACK)).to.equal(1));
    });
  }

  // Measured in Windows 95 Paint: with Shift held down before the space
  // bar on No of the question to save, Right pressed No.
  it('presses a held push button of a message box by an arrow with Shift held before', () => {
    askToSave();
    cy.pressKeys('Tab');
    sendKey('keydown', 'Shift', 'ShiftLeft', { shiftKey: true });
    sendKey('keydown', ' ', 'Space', { shiftKey: true });
    focusedButtonOfMessageBox().should('have.attr', 'pushed');
    sendKey('keydown', 'ArrowRight', 'ArrowRight', { shiftKey: true });
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    sendKey('keyup', 'ArrowRight', 'ArrowRight', { shiftKey: true });
    sendKey('keyup', ' ', 'Space', { shiftKey: true });
    sendKey('keyup', 'Shift', 'ShiftLeft');
    cy.picture()
      .pixels(10, 10, 1, 1)
      .should((area) => expect(countColor(area, BLACK)).to.equal(0));
  });

  // Measured in Windows 95 Paint: with the space bar held on OK of Image >
  // Attributes, Shift showed OK at rest at once, and the release of the
  // space bar pressed nothing.
  it('lets go of a held push button of a dialog at Shift', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes').find('paint-button').first().focus();
    const ok = () =>
      cy.paintApp().find('paint-dialog-attributes').find('paint-button:focus');
    ok().should('contain.text', 'OK');
    sendKey('keydown', ' ', 'Space');
    ok().should('have.attr', 'pushed');
    sendKey('keydown', 'Shift', 'ShiftLeft', { shiftKey: true });
    ok().should('not.have.attr', 'pushed');
    sendKey('keyup', 'Shift', 'ShiftLeft');
    sendKey('keyup', ' ', 'Space');
    cy.paintApp().find('paint-dialog-attributes').should('exist');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: with the question mark, the question-mark
  // button pressed again comes up when the pointer moves off it, and its
  // release there ends the question mark.
  it('ends the question mark when its button is released off it', () => {
    cy.menu('Image', 'Attributes...');
    clickHelpButton('Attributes');
    helpButtonOf('Attributes').then(($button) => {
      const [x, y] = middleOf($button[0]);
      sendToCatcher('pointerdown', [x, y]);
      helpState().should('equal', 'held-again');
      sendToCatcher('pointermove', [x - 40, y]);
      helpButtonOf('Attributes').should('not.have.attr', 'pressed');
      sendToCatcher('pointerup', [x - 40, y]);
    });
    helpState().should('equal', 'idle');
    cy.paintApp().find('paint-dialog-attributes').should('exist');
  });

  // Measured in Windows 95 Paint: a letter typed while the question-mark
  // button is pressed again with the question mark does nothing at once;
  // at the release on the button the question mark stays and the letter
  // is typed into the focused field.
  it('types a letter kept while the question-mark button is pressed again', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => {
      const field = $field[0] as HTMLInputElement;
      field.focus();
      field.select();
    });
    clickHelpButton('Attributes');
    helpButtonOf('Attributes').then(($button) => {
      const point = middleOf($button[0]);
      sendToCatcher('pointerdown', point);
      cy.pressKeys('x');
      cy.pressKeys('Tab');
      inAttributes('input[name="width"]').should('not.have.value', 'x');
      sendToCatcher('pointerup', point);
    });
    helpState().should('equal', 'question');
    inAttributes('input[name="width"]').should('have.value', 'x');
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: D without Alt, with the focus on the
  // basic colors, did not expand Options > Edit Colors; Alt+D did.
  it('takes no letters alone as underlined ones on the cells of Edit Colors', () => {
    cy.menu('Options', 'Edit Colors...');
    cy.dialog('Edit Colors');
    cy.paintApp()
      .find('paint-dialog-edit-colors')
      .should(($dialog) => {
        const focused = $dialog[0].shadowRoot?.activeElement;
        expect(focused?.getAttribute('role')).to.equal('listbox');
      });
    cy.pressKeys('d');
    cy.paintApp()
      .find('paint-dialog-edit-colors')
      .its('0.expanded')
      .should('equal', false);
    cy.pressKeys('Alt+d');
    cy.paintApp()
      .find('paint-dialog-edit-colors')
      .its('0.expanded')
      .should('equal', true);
  });

  // Measured in Windows 95 Paint: with the focus on OK of the small Edit
  // Colors, O alone gave the focus to the basic colors, C to the custom
  // colors, and D expanded the dialog.
  it('takes letters alone as underlined ones on the push buttons of Edit Colors', () => {
    const focused = () =>
      cy
        .paintApp()
        .find('paint-dialog-edit-colors')
        .then(($dialog) => $dialog[0].shadowRoot?.activeElement);
    // From the basic colors or the custom colors.
    const toOk = (tabs: number) => {
      for (let tab = 0; tab < tabs; tab++) {
        cy.pressKeys('Tab');
      }
      focused().should('contain.text', 'OK');
    };
    cy.menu('Options', 'Edit Colors...');
    cy.dialog('Edit Colors');
    toOk(3);
    cy.pressKeys('o');
    focused().should('have.attr', 'data-group', 'basic');
    toOk(3);
    cy.pressKeys('c');
    focused().should('have.attr', 'data-group', 'custom');
    toOk(2);
    cy.pressKeys('d');
    cy.paintApp()
      .find('paint-dialog-edit-colors')
      .its('0.expanded')
      .should('equal', true);
  });

  /**
   * Opens Edit Colors expanded and presses the left button of the mouse,
   * or another pointer, on its matrix or its luminosity bar, 60 and 40
   * pixels into it; yields the area's colors and the point pressed.
   */
  function pressOnColors(
    area: 'matrix' | 'bar',
    pointerType = 'mouse',
  ): Cypress.Chainable<[HTMLElement, number, number]> {
    cy.menu('Options', 'Edit Colors...');
    cy.dialog('Edit Colors').clickButton('Define Custom Colors >>');
    return cy
      .dialog('Edit Colors')
      .find(`.${area}-frame .colors`)
      .then(($colors): [HTMLElement, number, number] => {
        const colors = $colors[0];
        const { left, top, width } = colors.getBoundingClientRect();
        const [x, y] = [left + Math.min(60, width - 2), top + 40];
        if (pointerType !== 'mouse') {
          // The browser knows no finger or pen that a script sends, and
          // refuses to capture it.
          colors.setPointerCapture = () => undefined;
        }
        sendPointer(colors, 'pointerdown', x, y, {
          pointerType,
          pointerId: pointerType === 'mouse' ? 1 : 2,
        });
        return [colors, x, y];
      });
  }

  /**
   * Sends a move of the mouse, or of another pointer, to an element;
   * `button` is the one that changed (-1 for none), `buttons` those held.
   */
  function sendMove(
    target: Element,
    clientX: number,
    clientY: number,
    button = -1,
    buttons = 1,
    pointerType = 'mouse',
  ): void {
    target.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerId: pointerType === 'mouse' ? 1 : 2,
        pointerType,
        isPrimary: true,
        button,
        buttons,
        clientX,
        clientY,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  }

  /**
   * Yields the numbers of Hue, Sat and Lum of Edit Colors, as "h/s/l", as
   * the dialog holds them: they change at once with the pointer's event,
   * before the fields show them.
   */
  function hlsFields(): Cypress.Chainable<string> {
    return cy
      .paintApp()
      .find('paint-dialog-edit-colors')
      .invoke('prop', 'fields')
      .then(({ hls: { h, s, l } }) => `${h}/${s}/${l}`);
  }

  function expectHls(expected: string): void {
    cy.paintApp()
      .find('paint-dialog-edit-colors')
      .should(($dialog) => {
        const { h, s, l } = $dialog.prop('fields').hls;
        expect(`${h}/${s}/${l}`).to.equal(expected);
      });
  }

  function colorsDrag(): Cypress.Chainable<string | undefined> {
    return cy
      .paintApp()
      .find('paint-dialog-edit-colors')
      .invoke('prop', 'drag');
  }

  // Measured in Windows 95 Paint, on the matrix and on the luminosity bar:
  // the right button pressed and released while the left one is held there
  // opens "What's This?" at the pointer; while it is open, moves leave the
  // fields as they are and the release of the left button does not end the
  // drag. Esc closes the menu, the fields take the pointer's place and
  // follow it with the button up, and the next left click ends the drag.
  const fieldsAfterEsc = {
    matrix: ['110/150/0', '89/124/0'],
    bar: ['160/0/150', '160/0/124'],
  };
  for (const area of ['matrix', 'bar'] as const) {
    it(`opens What's This? at the right release during a drag on the ${area}`, () => {
      pressOnColors(area).then(([colors, x, y]) => {
        sendMove(colors, x + 10, y + 10);
        sendMove(colors, x + 10, y + 10, 2, 3);
        whatsThisOpen().should('be.false');
        cy.then(() => sendMove(colors, x + 10, y + 10, 2, 1));
        whatsThisOpen().should('be.true');
        cy.paintApp()
          .find('paint-window-help')
          .find('paint-context-menu')
          .its('0.position')
          .should('deep.equal', { x: x + 10, y: y + 10 });
        hlsFields().then((before) => {
          cy.then(() => sendMove(colors, x + 20, y + 30));
          expectHls(before);
          cy.then(() => sendPointer(colors, 'pointerup', x + 20, y + 30));
          expectHls(before);
        });
        colorsDrag().should('equal', area);
        whatsThisOpen().should('be.true');
        // A pen moved meanwhile is not the mouse.
        cy.then(() => sendMove(colors, x + 5, y + 50, -1, 0, 'pen'));
        cy.pressKeys('Escape');
        whatsThisOpen().should('be.false');
        expectHls(fieldsAfterEsc[area][0]);
        colorsDrag().should('equal', area);
        cy.then(() => sendMove(colors, x + 5, y + 50, -1, 0));
        expectHls(fieldsAfterEsc[area][1]);
        // The middle button does not end it.
        cy.then(() => {
          sendPointer(colors, 'pointerdown', x + 5, y + 50, { button: 1 });
          sendPointer(colors, 'pointerup', x + 5, y + 50, { button: 1 });
        });
        colorsDrag().should('equal', area);
        cy.then(() => {
          sendPointer(colors, 'pointerdown', x + 5, y + 50);
          sendPointer(colors, 'pointerup', x + 5, y + 50);
        });
        colorsDrag().should('be.undefined');
        cy.then(() => sendMove(colors, x + 30, y + 5, -1, 0));
        expectHls(fieldsAfterEsc[area][1]);
        cy.dialog('Edit Colors').should('exist');
      });
    });
  }

  /**
   * Presses the left button on an area of Edit Colors, opens the menu
   * "What's This?" with the right button and lets go of the left button
   * over it.
   */
  function openWhatsThisInDrag(area: 'matrix' | 'bar'): void {
    pressOnColors(area).then(([colors, x, y]) => {
      sendMove(colors, x, y, 2, 3);
      sendMove(colors, x, y, 2, 1);
      whatsThisOpen().should('be.true');
      cy.then(() => sendPointer(colors, 'pointerup', x, y));
    });
    cy.paintApp()
      .find('paint-window-help')
      .find('paint-context-menu')
      .find('paint-menu')
      .should('exist');
  }

  // Not measured: F10 closing the menu; it ends the drag, as the menu
  // closed otherwise than by Esc does.
  it("ends the drag on the bar when F10 closes What's This?", () => {
    openWhatsThisInDrag('bar');
    cy.pressKeys('F10');
    whatsThisOpen().should('be.false');
    colorsDrag().should('be.undefined');
  });

  // Only the pointer that pressed moves the fields: a mouse moved with no
  // button while a finger or a pen drags on the matrix does not.
  for (const pointerType of ['touch', 'pen']) {
    it(`follows only the ${pointerType} that drags on the matrix`, () => {
      pressOnColors('matrix', pointerType).then(([colors, x, y]) => {
        expectHls('82/188/0');
        cy.then(() => sendMove(colors, x + 20, y + 30, -1, 0));
        expectHls('82/188/0');
        cy.then(() => sendMove(colors, x + 20, y + 30, -1, 1, pointerType));
        expectHls('110/150/0');
      });
    });
  }

  // Not measured: the right button released during the drag while Shift+F1
  // shows a help window; no menu opens then and the drag goes on.
  it('goes on with the drag when the menu cannot open', () => {
    pressOnColors('matrix').then(([colors, x, y]) => {
      cy.pressKeys('Shift+F1');
      helpState().should('equal', 'shown');
      cy.then(() => {
        sendMove(colors, x, y, 2, 3);
        sendMove(colors, x, y, 2, 1);
      });
      whatsThisOpen().should('be.false');
      colorsDrag().should('equal', 'matrix');
      cy.then(() => sendMove(colors, x + 20, y + 30));
      expectHls('110/150/0');
    });
  });

  // The application's own: the menu's entry, chosen by its letter, ends the
  // drag and shows the help window of the area, as the menu of a right
  // click alone does.
  it("ends the drag on the matrix at the entry of What's This?", () => {
    openWhatsThisInDrag('matrix');
    cy.pressKeys('w');
    whatsThisOpen().should('be.false');
    helpState().should('equal', 'shown');
    colorsDrag().should('be.undefined');
    cy.paintApp()
      .find('paint-help-window')
      .its('0.text')
      .should('contain', 'hue');
  });

  // Measured in Windows 95 Paint: with the question mark, the right button
  // pressed on the dialog's face and released on its title bar ends the
  // question mark and opens the title bar's menu.
  it("opens the title bar's menu after a right press on the face", () => {
    cy.menu('Image', 'Attributes...');
    clickHelpButton('Attributes');
    cy.dialog('Attributes').then(($window) => {
      const window = $window[0];
      const { left, bottom } = window.getBoundingClientRect();
      sendToCatcher('pointerdown', [left + 8, bottom - 6], 2);
      helpState().should('equal', 'question');
      sendToCatcher('pointerup', middleOf(titleOf(window)), 2);
    });
    helpState().should('equal', 'idle');
    cy.paintApp()
      .find('paint-window-title-menu')
      .find('paint-context-menu')
      .its('0.position')
      .should('exist');
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: Shift+F10 closes the menu "What's This?"
  // opened by the right button, and the first Esc then closes the dialog.
  it("closes the right button's What's This? with Shift+F10", () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes')
      .find('paint-button')
      .first()
      .then(($ok) => {
        const [x, y] = middleOf($ok[0]);
        sendPointer($ok[0], 'pointerdown', x, y, { button: 2 });
        sendPointer($ok[0], 'pointerup', x, y, { button: 2 });
      });
    whatsThisOpen().should('be.true');
    cy.pressKeys('Shift+F10');
    whatsThisOpen().should('be.false');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: with the question mark, Shift+F10 on the
  // basic colours of Edit Colors opens "What's This?"; Esc closes it and
  // ends the question mark.
  it("opens What's This? on the colours with the question mark", () => {
    cy.menu('Options', 'Edit Colors...');
    cy.paintApp()
      .find('paint-dialog-edit-colors')
      .find('[role="listbox"].basic')
      .then(($cells) => $cells[0].focus());
    clickHelpButton('Edit Colors');
    cy.pressKeys('Shift+F10');
    whatsThisOpen().should('be.true');
    helpState().should('equal', 'question');
    cy.paintApp()
      .find('paint-window-help')
      .find('paint-context-menu')
      .find('paint-menu')
      .should('exist');
    cy.pressKeys('Escape');
    whatsThisOpen().should('be.false');
    helpState().should('equal', 'idle');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-edit-colors').should('not.exist');
  });

  // Measured in Windows 95 Paint: Shift+F1 while the left button holds
  // Inches shows its help window; the Esc that takes the window away turns
  // the fields to Inches while the dot stays on Pels.
  it('converts the fields at the Esc after help on a held option button', () => {
    // A picture smaller than the view: a larger one brings scroll bars,
    // whose layout makes the browser report a loop of its ResizeObserver
    // on some machines.
    setSize(192, 96, 'OK');
    cy.menu('Image', 'Attributes...');
    inAttributes('input[value="inches"]').then(($inches) => {
      const inches = $inches[0] as HTMLInputElement;
      const [x, y] = middleOf(inches);
      inches.focus();
      sendPointer(inches, 'pointerdown', x, y);
      cy.pressKeys('Shift+F1');
      helpState().should('equal', 'shown');
      cy.then(() => sendPointer(inches, 'pointerup', x, y));
    });
    inAttributes('input[name="width"]').should('have.value', '192');
    cy.pressKeys('Escape');
    helpState().should('equal', 'idle');
    inAttributes('input[name="width"]').should('have.value', '2');
    inAttributes('input[name="height"]').should('have.value', '1');
    inAttributes('input[value="pels"]').should('be.checked');
    inAttributes('input[value="inches"]').should('not.be.checked');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: after the late click of Inches, the unit
  // is Inches with the dot on Pels, and a click on Pels shows pixels again.
  it('shows pixels again at a click on Pels after a late click of Inches', () => {
    lateClickOfInches();
    inAttributes('input[name="width"]').should('have.value', '2');
    inAttributes('label.pels').click();
    inAttributes('input[name="width"]').should('have.value', '192');
    inAttributes('input[name="height"]').should('have.value', '96');
    inAttributes('input[value="pels"]').should('be.checked');
  });

  // Measured in Windows 95 Paint: the space bar kept while the question-mark
  // button is pressed again presses the focused push button at the release.
  it('presses OK for a space bar kept until the release', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes')
      .find('paint-button')
      .first()
      .then(($ok) => $ok[0].focus());
    keysWhileHelpHeld(['space']);
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: Backspace kept until the release empties
  // the selected field and the question mark stays; keys kept until a
  // release off the button are typed and the question mark ends.
  it('applies the keys kept until the release to the field', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => {
      const field = $field[0] as HTMLInputElement;
      field.focus();
      field.select();
    });
    keysWhileHelpHeld(['Backspace']);
    helpState().should('equal', 'question');
    inAttributes('input[name="width"]').should('have.value', '');
    keysWhileHelpHeld(['1', '2'], true);
    helpState().should('equal', 'idle');
    inAttributes('input[name="width"]').should('have.value', '12');
  });

  // Measured in Windows 95 Paint: with the question mark, the right button
  // pressed on a field and released on the title bar opens its menu.
  it("opens the title bar's menu after a right press on a field", () => {
    cy.menu('Image', 'Attributes...');
    clickHelpButton('Attributes');
    inAttributes('input[name="width"]').then(($field) =>
      sendToCatcher('pointerdown', middleOf($field[0]), 2),
    );
    helpState().should('equal', 'question');
    cy.dialog('Attributes').then(($window) =>
      sendToCatcher('pointerup', middleOf(titleOf($window[0])), 2),
    );
    helpState().should('equal', 'idle');
    cy.paintApp()
      .find('paint-window-title-menu')
      .find('paint-context-menu')
      .its('0.position')
      .should('exist');
  });

  // Measured in Windows 95 Paint: after the late click of Inches, the space
  // bar on Pels, which has the dot, shows pixels again.
  it('shows pixels again at the space bar on Pels after a late click', () => {
    lateClickOfInches();
    inAttributes('input[name="width"]').should('have.value', '2');
    inAttributes('input[value="pels"]').then(($pels) => $pels[0].focus());
    cy.pressKeys('space');
    inAttributes('input[name="width"]').should('have.value', '192');
  });

  // Measured in Windows 95 Paint: the space bar kept on a focused option
  // button chooses it at the release and ends the question mark; Home kept
  // in a field moves the caret and the question mark stays.
  it('acts on the option button and the field at the release', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[value="inches"]').then(($inches) => $inches[0].focus());
    keysWhileHelpHeld(['space']);
    helpState().should('equal', 'idle');
    inAttributes('input[value="inches"]').should('be.checked');
    inAttributes('input[name="width"]').then(($field) => {
      const field = $field[0] as HTMLInputElement;
      field.focus();
      field.setSelectionRange(2, 2);
    });
    keysWhileHelpHeld(['home']);
    helpState().should('equal', 'question');
    inAttributes('input[name="width"]').should(($field) =>
      expect(($field[0] as HTMLInputElement).selectionStart).to.equal(0),
    );
  });

  // Measured in Windows 95 Paint: keys kept until a release off the
  // question-mark button act as without the question mark: Tab moves the
  // focus to Height, Esc closes the dialog.
  it('lets kept keys act as without the question mark off the button', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => $field[0].focus());
    keysWhileHelpHeld(['Tab'], true);
    helpState().should('equal', 'idle');
    inAttributes('input[name="height"]').should('have.focus');
    keysWhileHelpHeld(['Escape'], true);
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
  });

  // Measured in Windows 95 Paint: released off the question-mark button,
  // a kept key that closed the dialog sent the keys after it to the main
  // window, where its shortcuts acted: Esc then Ctrl+W opened Stretch and
  // Skew, Esc then Ctrl+I inverted the picture, and Esc then i closed the
  // dialog and nothing else.
  it('sends the kept keys after the one that closed the dialog on', () => {
    setSize(192, 96, 'OK');
    cy.menu('Image', 'Attributes...');
    keysWhileHelpHeld(['Escape', 'ctrl+w'], true);
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    cy.dialog('Stretch and Skew').should('exist');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-stretch-skew').should('not.exist');
    cy.menu('Image', 'Attributes...');
    keysWhileHelpHeld(['Escape', 'ctrl+i'], true);
    cy.picture()
      .pixels(0, 0, 1, 1)
      .should((area) => expect(pixelAt(area, 0, 0)).to.equal(BLACK));
    cy.menu('Image', 'Attributes...');
    keysWhileHelpHeld(['Escape', 'i'], true);
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    cy.paintApp()
      .find('paint-dialog-stretch-skew, paint-dialog-message-box')
      .should('not.exist');
    cy.picture()
      .pixels(0, 0, 1, 1)
      .should((area) => expect(pixelAt(area, 0, 0)).to.equal(BLACK));
  });

  // Measured in Windows 95 Paint: released off the question-mark button,
  // Esc, Ctrl+E, x then Tab typed "x" into the Width of a new Attributes
  // dialog and moved the focus to its Height.
  it('sends the kept keys on into a dialog that one of them opened', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => $field[0].focus());
    keysWhileHelpHeld(['Escape', 'ctrl+e', 'x', 'Tab'], true);
    cy.paintApp().find('paint-dialog-attributes').should('have.length', 1);
    inAttributes('input[name="width"]').should('have.value', 'x');
    inAttributes('input[name="height"]').should('have.focus');
  });

  // Measured in Windows 95 Paint: released on the question-mark button,
  // only the dialog took the kept keys: nothing acted on the main window.
  it('sends no kept key on after the dialog closed released on the button', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => $field[0].focus());
    keysWhileHelpHeld(['Escape', 'Escape', 'ctrl+e', 'ctrl+w']);
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    // A press or a release goes each frame.
    afterFrames(12);
    cy.paintApp()
      .find('paint-dialog-attributes, paint-dialog-stretch-skew')
      .should('not.exist');
  });

  // Measured in Windows 95 Paint: pressed directly, the keys after the
  // message about five characters went to it, also to the one that came
  // again after Esc or Enter; released off the question-mark button, the
  // kept keys did as they did.
  [
    ['Escape', 'x'],
    ['Enter', 'Enter', 'Tab', '9'],
  ].forEach((keys) => {
    it(`sends the kept keys after a message box on to it again: ${keys.join(', ')}`, () => {
      cy.menu('Image', 'Attributes...');
      inAttributes('input[name="width"]').then(($field) => {
        const field = $field[0] as HTMLInputElement;
        field.focus();
        field.select();
      });
      keysWhileHelpHeld(['1', '2', '3', '4', '5', '6', 'Enter', ...keys], true);
      cy.paintApp().find('paint-dialog-message-box').should('have.length', 1);
      // A press or a release goes each frame, a message box takes more.
      afterFrames((keys.length + 1) * 2 + 6);
      inAttributes('input[name="width"]').should('have.value', '123456');
    });
  });

  // Measured in Windows 95 Paint: a 9 pressed before the release of the
  // Enter that brought the message about five characters reached neither
  // the message box nor Width. Here it goes to the message box, where it
  // does nothing.
  it('sends a kept key pressed over Enter on to the message box', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => {
      const field = $field[0] as HTMLInputElement;
      field.focus();
      field.select();
    });
    clickHelpButton('Attributes');
    helpButtonOf('Attributes').then(($button) => {
      const [x, y] = middleOf($button[0]);
      sendToCatcher('pointerdown', [x, y]);
      ['1', '2', '3', '4', '5', '6'].forEach((name) => cy.pressKeys(name));
      sendKey('keydown', 'Enter', 'Enter');
      sendKey('keydown', '9', 'Digit9');
      sendKey('keyup', 'Enter', 'Enter');
      sendKey('keyup', '9', 'Digit9');
      helpState().should('equal', 'held-again');
      sendToCatcher('pointerup', [x - 40, y]);
    });
    cy.paintApp().find('paint-dialog-message-box').should('have.length', 1);
    // A press or a release goes each frame, a message box takes more.
    afterFrames(24);
    inAttributes('input[name="width"]').should('have.value', '123456');
  });

  // The browser lets the page open a file only right after the user's own
  // input: a kept Ctrl+O sent later asks for no file and throws nothing.
  it("lets a kept Ctrl+O do nothing without the user's input", () => {
    cy.menu('Image', 'Attributes...');
    cy.window().then((win) =>
      cy.stub(win.HTMLInputElement.prototype, 'click').as('click'),
    );
    cy.window().its('navigator.userActivation.isActive').should('equal', false);
    keysWhileHelpHeld(['Escape', 'ctrl+o'], true);
    cy.paintApp().find('paint-dialog-attributes').should('not.exist');
    // A press or a release goes each frame.
    afterFrames(8);
    cy.get('@click').should('not.have.been.called');
  });

  // Nothing is sent for an application taken off the page while its kept
  // keys are being sent: the page sees none of the keys after that.
  it('sends no kept key once the application is taken off the page', () => {
    const pressed: string[] = [];
    cy.menu('Image', 'Attributes...');
    clickHelpButton('Attributes');
    helpButtonOf('Attributes').then(($button) => {
      const [x, y] = middleOf($button[0]);
      sendToCatcher('pointerdown', [x, y]);
      ['x', 'y'].forEach((name) => cy.pressKeys(name));
      cy.paintApp()
        .find('paint-window-help')
        .find('div.catcher')
        .then(($catcher) => {
          const doc = $catcher[0].ownerDocument;
          doc.addEventListener('keydown', (event) => pressed.push(event.key));
          sendPointer($catcher[0], 'pointerup', x - 40, y);
          doc.querySelector('paint-app')?.remove();
        });
    });
    // A press or a release would go each frame.
    afterFrames(4);
    cy.then(() => expect(pressed).to.deep.equal(['x']));
  });

  // The page around the application does not see the release of a key
  // kept while the question-mark button is pressed again.
  it('hides the release of a kept key from the page', () => {
    const releases: string[] = [];
    cy.document().then((doc) =>
      doc.addEventListener('keyup', (event) => releases.push(event.key)),
    );
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => {
      const field = $field[0] as HTMLInputElement;
      field.focus();
      field.select();
    });
    clickHelpButton('Attributes');
    helpButtonOf('Attributes').then(($button) => {
      const [x, y] = middleOf($button[0]);
      sendToCatcher('pointerdown', [x, y]);
      cy.pressKeys('x');
      helpState().should('equal', 'held-again');
      cy.then(() => expect(releases).to.be.empty);
      sendToCatcher('pointerup', [x, y]);
    });
    inAttributes('input[name="width"]').should('have.value', 'x');
  });

  // Measured in Windows 95 Paint: released off the question-mark button,
  // six digits, Enter then Ctrl+E brought the message about five
  // characters, as pressed directly; Ctrl+E did nothing there.
  it('sends the kept keys after a message box on to it', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => {
      const field = $field[0] as HTMLInputElement;
      field.focus();
      field.select();
    });
    keysWhileHelpHeld(['1', '2', '3', '4', '5', '6', 'Enter', 'ctrl+e'], true);
    cy.paintApp().find('paint-dialog-message-box').should('have.length', 1);
    cy.paintApp().find('paint-dialog-attributes').should('have.length', 1);
    inAttributes('input[name="width"]').should('have.value', '123456');
  });

  // A kept key that a listener of the dialog prevented is not put into the
  // field: the application does only what the browser would do.
  it('does not type a kept key that was prevented', () => {
    cy.menu('Image', 'Attributes...');
    inAttributes('input[name="width"]').then(($field) => {
      const field = $field[0] as HTMLInputElement;
      field.focus();
      field.select();
      field.addEventListener('keydown', (event) => event.preventDefault());
    });
    keysWhileHelpHeld(['x']);
    helpState().should('equal', 'question');
    inAttributes('input[name="width"]').should('not.have.value', 'x');
  });

  // Only the option button with the dot shows its unit at the space bar
  // after a late click: a key that the page sends, which chooses nothing,
  // on Cm leaves the fields in the late unit.
  it('shows the unit of the dot only at the space bar on the dot', () => {
    lateClickOfInches();
    inAttributes('input[value="cm"]').then(($cm) => $cm[0].focus());
    cy.pressKeys('space');
    inAttributes('input[name="width"]').should('have.value', '2');
    inAttributes('input[value="pels"]').should('be.checked');
  });

  // Measured in Windows 95 Paint (2 of 2 each): from OK, Right gave
  // Cancel, Default and OK, Left Default; the default line went with the
  // focus, and Enter pressed Default, which set the fields and left the
  // dialog open.
  it('moves the focus among the push buttons of Attributes by the arrows', () => {
    const focused = () =>
      cy
        .paintApp()
        .find('paint-dialog-attributes')
        .should(($dialog) => {
          const button = $dialog[0].shadowRoot?.activeElement;
          expect(button?.localName).to.equal('paint-button');
          expect(button).to.have.attr('default');
        })
        .then(($dialog) =>
          cy.wrap($dialog[0].shadowRoot?.activeElement as Element),
        );
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes');
    inAttributes('paint-button').first().focus();
    cy.pressKeys('ArrowRight');
    focused().should('contain.text', 'Cancel');
    cy.pressKeys('ArrowRight');
    focused().should('contain.text', 'Default');
    cy.pressKeys('ArrowRight');
    focused().should('contain.text', 'OK');
    cy.pressKeys('ArrowLeft');
    focused().should('contain.text', 'Default');
    inAttributes('input[value="pels"]').should('be.checked');
    inAttributes('input[name="width"]').clear().type('99');
    inAttributes('paint-button').first().focus();
    cy.pressKeys('ArrowLeft');
    focused().should('contain.text', 'Default');
    cy.pressKeys('Enter');
    inAttributes('input[name="width"]').should('not.have.value', '99');
    focused().should('contain.text', 'Default');
  });

  // Measured in Windows 95 Paint: a message box is as wide as its longest
  // line plus its margins, the text from 63 pixels right of the frame's
  // left edge, up to 500 pixels at a screen of 800.
  describe('width of a message box', () => {
    /**
     * Shows a message box with the given text, yields the widths of its
     * window and of its text's line boxes, and closes it.
     */
    const measure = (
      prompt: string,
    ): Cypress.Chainable<{ box: number; left: number; lines: number[] }> =>
      cy.paintApp().then(($app) => {
        const root = $app[0].shadowRoot as ShadowRoot;
        const box = $app[0].ownerDocument.createElement(
          'paint-dialog-message-box',
        );
        Object.assign(box, { prompt, icon: 'warning', title: 'Paint' });
        root.appendChild(box);
        return cy
          .wrap(box)
          .find('#prompt')
          .should('have.text', prompt)
          .then(($prompt) => {
            const window = box.shadowRoot?.querySelector('paint-window');
            const frame = (window as Element).getBoundingClientRect();
            const range = $prompt[0].ownerDocument.createRange();
            range.selectNodeContents($prompt[0]);
            const lines = [...range.getClientRects()].map((line) => line.width);
            const text = $prompt[0].getBoundingClientRect();
            box.remove();
            return { box: frame.width, left: text.left - frame.left, lines };
          });
      });

    it('keeps a line that the box fits within 500 pixels', () => {
      // One line of about 400 pixels in the page's font, wider than a box
      // of 400 pixels allows.
      const prompt =
        'The word you have typed is not in the Index. Type another word or select one from the list.';
      measure(prompt).then(({ box, left, lines }) => {
        expect(lines).to.have.length(1);
        expect(left).to.equal(63);
        expect(box).to.be.greaterThan(400);
        expect(box).to.be.closeTo(lines[0] + 77, 1);
      });
    });

    it('breaks a longer text within 500 pixels', () => {
      const prompt =
        'The word you have typed is not in the Index. Type another word or select one from the list. Then try again, or close some programs.';
      measure(prompt).then(({ box, lines }) => {
        expect(lines.length).to.be.greaterThan(1);
        expect(box).to.be.at.most(500);
        expect(Math.max(...lines)).to.be.at.most(500 - 77);
      });
    });
  });

  it('closes About Paint with Esc', () => {
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-about').should('not.exist');
  });

  // Measured in Windows 95 Paint at True Color: the inside of a part's
  // help window is ffffee.
  it('fills the help window of a part with its light yellow', () => {
    cy.menu('Image', 'Attributes...');
    cy.dialog('Attributes');
    cy.pressKeys('Shift+F1');
    cy.paintApp()
      .find('paint-help-window')
      .find('div.window')
      .should('have.css', 'background-color', 'rgb(255, 255, 238)');
  });
});
