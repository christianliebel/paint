import type { ReactiveElement } from 'lit';
import { BLACK, WHITE, boundingBox, countColor } from '../support/pixels';

/**
 * Takes the focus from the field of the box for a text.
 */
function blurTextField(): void {
  cy.paintApp()
    .find('paint-text-area')
    .find('textarea')
    .then(($field) => $field[0].blur());
}

/**
 * Takes the focus from the field of a box for a text once the box has
 * ended: a browser does that with a field that no longer shows, but not
 * always before the next event made up here.
 */
function blurHiddenTextField(): void {
  cy.paintApp().find('paint-text-area').should('have.css', 'display', 'none');
  blurTextField();
}

/**
 * Expects File > New to ask whether to save the picture, or not to.
 */
function expectChanged(isChanged: boolean): void {
  cy.paintApp().should(($app) =>
    expect(
      (
        $app[0] as unknown as {
          drawingContext: { document: { dirty: boolean } };
        }
      ).drawingContext.document.dirty,
    ).to.equal(isChanged),
  );
}

/**
 * Waits until the application has shown what has changed.
 */
function waitForApp(): void {
  cy.paintApp().should(($app) =>
    expect(($app[0] as unknown as ReactiveElement).isUpdatePending).to.equal(
      false,
    ),
  );
}

/**
 * Opens a box for a text from 20,20 to 140,60 and types "abc" into it.
 */
function typeIntoBox(): void {
  cy.selectTool('Text');
  cy.drag([
    [20, 20],
    [140, 60],
  ]);
  cy.paintApp().find('paint-text-area').find('textarea').type('abc');
}

/**
 * Expects the black pixels of the text in the box from 20,20, in the
 * preview where the open box shows it, or in the picture.
 */
function expectText(where: 'preview' | 'picture', isShown: boolean): void {
  const canvas =
    where === 'picture'
      ? cy.picture()
      : cy.paintApp().find('paint-canvas').find('canvas.preview');
  // The rows below the text are left out: an outline across the box lies
  // there in some tests.
  canvas
    .pixels(20, 20, 120, 25)
    .should((area) =>
      isShown
        ? expect(countColor(area, BLACK)).to.be.greaterThan(10)
        : expect(countColor(area, BLACK)).to.equal(0),
    );
}

/**
 * Expects the box for a text to be open in the given place and size, or
 * no box at all.
 */
function expectBox(box?: [number, number, number, number]): void {
  cy.paintApp().should(($app) => {
    const { text } = (
      $app[0] as unknown as {
        drawingContext: {
          text: {
            active: boolean;
            x: number;
            y: number;
            width: number;
            height: number;
          };
        };
      }
    ).drawingContext;
    const { active, x, y, width, height } = text;
    expect(active ? [x, y, width, height] : undefined).to.deep.equal(box);
  });
}

/**
 * Sends a pointer event made up here to the given pixel of the picture.
 */
function sendPointer(
  type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
  [x, y]: [number, number],
  init: PointerEventInit,
): void {
  cy.tick(20, { log: false });
  cy.picture().then(($canvas) => {
    const canvas = $canvas[0];
    const rect = canvas.getBoundingClientRect();
    const view = canvas.ownerDocument.defaultView as Window & typeof globalThis;
    canvas.dispatchEvent(
      new view.PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        clientX: rect.left + x + 0.5,
        clientY: rect.top + y + 0.5,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
        ...init,
      }),
    );
  });
}

/**
 * Presses the right button while the left one is held over the given
 * pixel of the picture, which the browser tells by a move.
 */
function pressOtherButton(pixel: [number, number]): void {
  sendPointer('pointermove', pixel, { button: 2, buttons: 3 });
}

/**
 * Yields the application with the history of its picture.
 */
function getApp($app: JQuery<HTMLElement>): {
  drawingContext: { history: { canUndo(): boolean; canRedo(): boolean } };
} {
  return $app[0] as unknown as ReturnType<typeof getApp>;
}

/**
 * Expects the given number of steps that Undo can take back, at most two.
 */
function expectSteps(steps: number): void {
  cy.paintApp().should(($app) => {
    const { history } = getApp($app).drawingContext;
    expect(history.canUndo()).to.equal(steps > 0);
  });
  if (steps === 1) {
    cy.paintApp().then(($app) => {
      const history = getApp($app).drawingContext.history as unknown as {
        stackPointer: number;
      };
      expect(history.stackPointer).to.equal(1);
    });
  }
}

/**
 * Expects the size field of the status bar to show the given size, or
 * nothing.
 */
function expectSize(size: string): void {
  cy.paintApp().should(($app) =>
    expect(($app[0] as unknown as { areaText: string }).areaText).to.equal(
      size,
    ),
  );
}

/**
 * Expects the caret of the box for a text to show, or not to.
 */
function expectCaret(isShown: boolean): void {
  cy.paintApp()
    .find('paint-text-area')
    .find('.caret')
    .should(($caret) => expect($caret[0].hidden).to.equal(!isShown));
}

/**
 * Expects the field of the box for a text to have the focus: the keys
 * pressed next are sent from there, as a real key is.
 */
function expectFocusInTextField(): void {
  cy.paintApp()
    .find('paint-text-area')
    .find('textarea')
    .should(($field) =>
      expect(($field[0].getRootNode() as ShadowRoot).activeElement).to.equal(
        $field[0],
      ),
    );
}

describe('Text', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('puts typed text into the picture once the box is left', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp().find('paint-text-area').find('textarea').type('Paint');
    // The text is not yet part of the picture.
    cy.picture()
      .pixels(20, 20, 121, 41)
      .should((area) => expect(countColor(area, BLACK)).to.equal(0));
    cy.clickPixel([300, 200]);
    cy.picture()
      .pixels(0, 0, 200, 100)
      .should((area) => {
        expect(countColor(area, BLACK)).to.be.greaterThan(20);
        const box = boundingBox(area);
        // Everything lies inside the box that was drawn.
        expect(box?.left).to.be.gte(20);
        expect(box?.top).to.be.gte(20);
        expect(box?.right).to.be.lte(140);
        expect(box?.bottom).to.be.lte(60);
      });
  });

  it('lets no shortcut act while a button is held next to a box', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp().find('paint-text-area').find('textarea').type('abc');
    cy.pointer('down', [300, 200]);
    // The keys do not stay with the field in every browser.
    blurTextField();
    cy.pressKeys('Ctrl+N');
    cy.pressKeys('Ctrl+I');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    cy.picture()
      .pixels(0, 0, 10, 10)
      .should((area) => expect(countColor(area, WHITE)).to.equal(100));
    cy.pointer('up', [300, 200]);
    blurHiddenTextField();
    cy.pressKeys('Ctrl+I');
    cy.picture()
      .pixels(0, 0, 10, 10)
      .should((area) => expect(countColor(area, BLACK)).to.equal(100));
    cy.pressKeys('Ctrl+N');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('contain.text', 'Save changes to untitled?');
  });

  it('lets a shortcut act from the field of a box', () => {
    typeIntoBox();
    expectFocusInTextField();
    cy.pressKeys('Ctrl+T');
    cy.paintApp().find('paint-tool-box').should('not.exist');
    expectBox([20, 20, 120, 40]);
    cy.pressKeys('Ctrl+T');
    cy.paintApp().find('paint-tool-box').should('be.visible');
  });

  /**
   * Sends a key of an input method's composition to the field of the box:
   * with `isComposing` and the key code 229, or, as Safari sends the key
   * that ends a composition, with the code alone.
   */
  function sendComposingKey(key: string, isComposing: boolean): void {
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .then(($field) => {
        const view = $field[0].ownerDocument.defaultView as Window &
          typeof globalThis;
        const event = new view.KeyboardEvent('keydown', {
          key,
          code: key,
          isComposing,
          bubbles: true,
          cancelable: true,
          composed: true,
        });
        Object.defineProperty(event, 'keyCode', { get: () => 229 });
        $field[0].dispatchEvent(event);
      });
  }

  // The application's own rule: Esc of an input method's composition only
  // ends the composition, as the browser does.
  it('keeps the box for Esc during a composition', () => {
    typeIntoBox();
    sendComposingKey('Escape', true);
    expectBox([20, 20, 120, 40]);
    expectText('preview', true);
  });

  // The application's own rule: the key that ends a composition is the
  // input method's, also when only its key code tells so.
  it('makes no new line for Enter that ends a composition', () => {
    typeIntoBox();
    sendComposingKey('Enter', false);
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .should('have.value', 'abc');
  });

  // Measured in Windows 95 Paint (8 of 8 each): a key that moves the
  // caret starts its blink anew, End where the caret stands already
  // leaves the blink alone; Home is taken for End here.
  it('starts the blink of the caret anew only when the caret moves', () => {
    typeIntoBox();
    expectCaret(true);
    const blink = () =>
      cy
        .paintApp()
        .find('paint-text-area')
        .find('.caret')
        .then(($caret) => $caret[0].getAnimations()[0]);
    // Home moves the caret to the start of the line, and Home again keeps
    // it there.
    cy.pressKeys('Home');
    blink().then((animation) => (animation.currentTime = 400));
    cy.pressKeys('Home');
    blink().should((animation) =>
      expect(Number(animation.currentTime)).to.be.gte(400),
    );
    cy.pressKeys('ArrowRight');
    blink().should((animation) =>
      expect(Number(animation.currentTime)).to.be.lessThan(400),
    );
  });

  // Measured in Windows 95 Paint (9 of 9): Ctrl+H acts as Backspace.
  it('deletes the character before the caret with Ctrl+H', () => {
    typeIntoBox();
    expectFocusInTextField();
    cy.pressKeys('Ctrl+H');
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .should('have.value', 'ab');
  });

  // Measured in Windows 95 Paint: Tab and Ctrl+Tab insert a tab (3 of 3
  // each), which goes on to the next stop of its line; the stops lie
  // eight times the average width of the letters a..z and A..Z apart.
  it('draws the text after a tab at the next tab stop', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [300, 90],
    ]);
    const field = () => cy.paintApp().find('paint-text-area').find('textarea');
    field().type('H');
    cy.pressKeys('Enter');
    cy.pressKeys('Tab');
    field().then(($field) => {
      const style = getComputedStyle($field[0]);
      const context = $field[0].ownerDocument
        .createElement('canvas')
        .getContext('2d');
      if (!context) {
        throw new Error('No context to measure with.');
      }
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      let sum = 0;
      for (const letter of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ') {
        sum += context.measureText(letter).width;
      }
      cy.wrap(8 * Math.round(sum / 52)).as('step');
    });
    cy.get<number>('@step').then((step) => {
      // The caret stands one pixel into the box and at the stop.
      cy.paintApp()
        .find('paint-text-area')
        .find('.caret')
        .should(($caret) =>
          expect($caret[0].style.transform).to.equal(
            `translate(${21 + step}px, 39px)`,
          ),
        );
      // The field lays out its tabs with the same stops.
      field().should(($field) =>
        expect($field[0].style.tabSize).to.equal(`${step}px`),
      );
      field().type('H');
      cy.pressKeys('Enter');
      field().type('H');
      cy.pressKeys('Ctrl+Tab');
      field().type('H');
      field().should('have.value', 'H\n\tH\nH\tH');
      // Selected, the letters after the tab show white at the stop as well.
      cy.pressKeys('Ctrl+L');
      cy.paintApp()
        .find('paint-canvas')
        .find('canvas.preview')
        .pixels(21, 39, 2 * step, 19)
        .should((area) => {
          const white = (from: number, to: number) =>
            countColor(
              { ...area, rows: area.rows.map((row) => row.slice(from, to)) },
              WHITE,
            );
          expect(white(0, step - 1)).to.equal(0);
          // How many pixels of the letter show white depends on the font.
          expect(white(step, 2 * step)).to.be.greaterThan(0);
        });
      cy.clickPixel([350, 200]);
      cy.picture()
        .pixels(20, 20, 300, 60)
        .should((area) => {
          // The lines are 19 pixels apart.
          const line = (index: number, left = 0) =>
            boundingBox({
              left: area.left + left,
              top: area.top + 19 * index,
              rows: area.rows
                .slice(19 * index, 19 * (index + 1))
                .map((row) => row.slice(left)),
            })?.left;
          const first = line(0) ?? 0;
          expect(first).to.be.greaterThan(20);
          expect(line(1)).to.equal(first + step);
          expect(line(2, step / 2)).to.equal(first + step);
        });
    });
  });

  // Measured in Windows 95 Paint (2 of 2): with Courier New 10, the letter
  // after one tab begins 64 pixels after the start of its line, and the
  // browser's letters give the same stops.
  it('puts the letter after a tab 64 pixels further with Courier New 10', () => {
    cy.paintApp().then(($app) => {
      const app = $app[0] as unknown as HTMLElement & {
        drawingContext: { text: { font: string; size: number } };
      };
      app.drawingContext.text.font = 'Courier New';
      app.drawingContext.text.size = 10;
      app.dispatchEvent(
        new CustomEvent('drawing-context-changed', {
          detail: { ...app.drawingContext },
          bubbles: true,
          composed: true,
        }),
      );
    });
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [300, 90],
    ]);
    const field = () => cy.paintApp().find('paint-text-area').find('textarea');
    field().type('H');
    cy.pressKeys('Enter');
    cy.pressKeys('Tab');
    field().type('H');
    field().should('have.value', 'H\n\tH');
    cy.clickPixel([350, 200]);
    // The lines are 16 pixels apart.
    cy.picture()
      .pixels(20, 20, 300, 32)
      .should((area) => {
        const line = (index: number) =>
          boundingBox({
            ...area,
            top: area.top + 16 * index,
            rows: area.rows.slice(16 * index, 16 * (index + 1)),
          })?.left;
        const first = line(0) ?? 0;
        expect(first).to.be.greaterThan(20);
        expect(line(1)).to.equal(first + 64);
      });
  });

  it('takes back a drag of the frame of a box by Esc from its field', () => {
    typeIntoBox();
    // The frame line above the box lies two rows above it. The frame lies
    // over the picture: the events are sent to the picture straight away.
    cy.tick(1000);
    sendPointer('pointerdown', [60, 18], { button: 0, buttons: 1 });
    sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
    expectBox([50, 50, 120, 40]);
    expectFocusInTextField();
    cy.pressKeys('Escape');
    expectBox([20, 20, 120, 40]);
    sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
    expectBox([20, 20, 120, 40]);
    expectText('preview', true);
  });

  // Measured in Windows 95 Paint (2 of 2): a second Esc removes the box
  // and its text while the button is still held.
  it('throws the text away with a second Esc after Esc took a drag of the frame back', () => {
    typeIntoBox();
    cy.tick(1000);
    sendPointer('pointerdown', [60, 18], { button: 0, buttons: 1 });
    sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
    cy.pressKeys('Escape');
    expectBox([20, 20, 120, 40]);
    cy.pressKeys('Escape');
    expectBox();
    sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
    expectBox();
    expectText('picture', false);
  });

  // Measured in Windows 95 Paint (2 of 2 each): Enter with Ctrl, Shift or
  // Alt ends a drag of the frame as Enter does.
  for (const keys of ['Ctrl+Enter', 'Shift+Enter', 'Alt+Enter']) {
    it(`ends a drag of the frame of a box by ${keys}`, () => {
      typeIntoBox();
      cy.tick(1000);
      sendPointer('pointerdown', [60, 18], { button: 0, buttons: 1 });
      sendPointer('pointermove', [70, 28], { button: -1, buttons: 1 });
      cy.pressKeys(keys);
      sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
      expectBox([30, 30, 120, 40]);
      sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
      expectBox([30, 30, 120, 40]);
    });
  }

  /**
   * Opens a box with "abc", takes the keys from it, and drags its frame by
   * 10 pixels, the button still held.
   */
  function dragFrameOfBoxWithoutKeys(): void {
    typeIntoBox();
    cy.paintApp()
      .find('paint-text-area')
      .then(($area) =>
        ($area[0] as unknown as { releaseKeys(): void }).releaseKeys(),
      );
    cy.tick(1000);
    sendPointer('pointerdown', [60, 18], { button: 0, buttons: 1 });
    sendPointer('pointermove', [70, 28], { button: -1, buttons: 1 });
  }

  // Measured in Windows 95 Paint after Edit Colors (2 of 2 each): Enter
  // with Ctrl, Shift or Alt ends a drag of the frame of a box without keys.
  for (const keys of ['Ctrl+Enter', 'Shift+Enter', 'Alt+Enter']) {
    it(`ends a drag of the frame of a box without the keys by ${keys}`, () => {
      dragFrameOfBoxWithoutKeys();
      cy.pressKeys(keys);
      sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
      expectBox([30, 30, 120, 40]);
      sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
      expectBox([30, 30, 120, 40]);
    });
  }

  // Measured in Windows 95 Paint after Edit Colors (3 of 3 each): Esc
  // takes back a drag of the frame or of a handle of a box without the keys,
  // and a second Esc, with the button held or after the release, removes
  // the box and its text.
  const dragsWithoutKeys = [
    { part: 'frame', at: [60, 18], dragged: [70, 28], box: [30, 30, 120, 40] },
    {
      part: 'handle',
      at: [141, 61],
      dragged: [151, 71],
      box: [20, 20, 130, 50],
    },
  ] as const;
  for (const { part, at, dragged, box } of dragsWithoutKeys) {
    for (const release of ['before', 'after']) {
      it(`throws the text of a box without the keys away by a second Esc ${release} the release of its ${part}`, () => {
        typeIntoBox();
        cy.paintApp()
          .find('paint-text-area')
          .then(($area) =>
            ($area[0] as unknown as { releaseKeys(): void }).releaseKeys(),
          );
        cy.tick(1000);
        sendPointer('pointerdown', [...at], { button: 0, buttons: 1 });
        sendPointer('pointermove', [...dragged], { button: -1, buttons: 1 });
        expectBox([...box]);
        cy.pressKeys('Escape');
        expectBox([20, 20, 120, 40]);
        if (release === 'after') {
          sendPointer('pointerup', [...dragged], { button: 0, buttons: 0 });
          expectBox([20, 20, 120, 40]);
        }
        cy.pressKeys('Escape');
        expectBox();
        cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
        sendPointer('pointerup', [...dragged], { button: 0, buttons: 0 });
        expectText('picture', false);
      });
    }
  }

  // Measured in Windows 95 Paint after View Bitmap (1 of 1): Enter ends a
  // drag of the frame also while the box has lost the keys.
  it('ends a drag of the frame of a box without the keys by Enter', () => {
    dragFrameOfBoxWithoutKeys();
    // The application keeps that Enter from the page.
    cy.document().then((doc) => {
      const view = doc.defaultView as Window & typeof globalThis;
      const send = (type: string): KeyboardEvent => {
        const event = new view.KeyboardEvent(type, {
          key: 'Enter',
          code: 'Enter',
          bubbles: true,
          cancelable: true,
          composed: true,
        });
        Object.defineProperty(event, 'keyCode', { get: () => 13 });
        doc.body.dispatchEvent(event);
        return event;
      };
      expect(send('keydown')).to.have.property('defaultPrevented', true);
      send('keyup');
    });
    sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
    expectBox([30, 30, 120, 40]);
    sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
    expectBox([30, 30, 120, 40]);
  });

  // The application's own rule for an application that is not active: it
  // leaves every key to the page.
  it('ends no drag of the frame by Enter while another part of the page is active', () => {
    dragFrameOfBoxWithoutKeys();
    cy.document().then((doc) => {
      const view = doc.defaultView as Window & typeof globalThis;
      const button = doc.createElement('button');
      doc.body.append(button);
      button.dispatchEvent(
        new view.PointerEvent('pointerdown', {
          bubbles: true,
          composed: true,
          pointerId: 2,
          pointerType: 'mouse',
        }),
      );
    });
    cy.pressKeys('Enter');
    sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
    expectBox([50, 50, 120, 40]);
  });

  // The application's own rule for touch input: a pan of two fingers that
  // takes back a drag of the frame is no Esc, so Esc keeps the text then.
  it('keeps the text for Esc after two fingers took back a drag of the frame', () => {
    typeIntoBox();
    cy.tick(1000);
    const touch = (pointerId: number): PointerEventInit => ({
      pointerId,
      pointerType: 'touch',
      isPrimary: pointerId === 11,
      button: 0,
      buttons: 1,
    });
    sendPointer('pointerdown', [60, 18], touch(11));
    sendPointer('pointermove', [90, 48], { ...touch(11), button: -1 });
    sendPointer('pointerdown', [300, 200], touch(12));
    sendPointer('pointermove', [330, 230], { ...touch(12), button: -1 });
    expectBox([20, 20, 120, 40]);
    cy.pressKeys('Escape');
    expectBox([20, 20, 120, 40]);
    expectText('preview', true);
  });

  // After the release, the first Esc of the next drag of the frame takes
  // that drag back again and keeps the text.
  it('takes back a later drag of the frame by the first Esc again', () => {
    typeIntoBox();
    cy.tick(1000);
    sendPointer('pointerdown', [60, 18], { button: 0, buttons: 1 });
    sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
    cy.pressKeys('Escape');
    sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
    cy.tick(1000);
    sendPointer('pointerdown', [60, 18], { button: 0, buttons: 1 });
    sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
    expectBox([50, 50, 120, 40]);
    cy.pressKeys('Escape');
    expectBox([20, 20, 120, 40]);
    sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
    expectText('preview', true);
  });

  it('marks the picture changed by a click next to an empty box only', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    waitForApp();
    // A press next to the box that is dragged away marks nothing.
    cy.drag([
      [300, 200],
      [350, 250],
      [400, 300],
    ]);
    waitForApp();
    expectChanged(false);
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    waitForApp();
    cy.clickPixel([300, 200]);
    expectChanged(true);
  });

  it('ends a box with the release of a press next to it', () => {
    typeIntoBox();
    cy.pointer('down', [300, 200]);
    waitForApp();
    // While the button is held, the box and its text still show.
    expectBox([20, 20, 120, 40]);
    cy.paintApp()
      .find('paint-text-area')
      .should('have.css', 'display', 'block');
    expectText('preview', true);
    expectText('picture', false);
    cy.pointer('up', [300, 200]);
    expectBox(undefined);
    expectText('picture', true);
    expectChanged(true);
    // The text is a step.
    blurHiddenTextField();
    cy.pressKeys('Ctrl+Z');
    expectText('picture', false);
  });

  it('takes a release up to 10 pixels away for a click next to a box', () => {
    typeIntoBox();
    // The pointer comes over the picture, which shows its position.
    cy.picture().hover();
    cy.pointer('down', [300, 200]);
    cy.pointer('move', [310, 210]);
    expectSize('11x11');
    cy.pointer('up', [310, 210]);
    expectBox(undefined);
    expectText('picture', true);
    expectChanged(true);
    expectSteps(1);
    expectSize('');
    // The status bar shows where the button was released.
    cy.paintApp().should(($app) =>
      expect(
        ($app[0] as unknown as { coordinateText: string }).coordinateText,
      ).to.equal('310,210'),
    );
  });

  it('opens a new box with a release 11 pixels away from a press next to a box', () => {
    typeIntoBox();
    cy.pointer('down', [300, 200]);
    cy.pointer('move', [311, 200]);
    cy.pointer('up', [311, 200]);
    expectText('picture', true);
    expectSteps(1);
    cy.paintApp()
      .find('paint-text-area')
      .should('have.css', 'display', 'block');
    expectSize('12x1');
  });

  it('marks the picture changed by a release near the press next to an empty box', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    waitForApp();
    cy.pointer('down', [300, 200]);
    cy.pointer('move', [310, 200]);
    cy.pointer('up', [310, 200]);
    expectBox(undefined);
    expectChanged(true);
    expectSteps(0);
  });

  (['Esc', 'the other button'] as const).forEach((cancel) => {
    it(`throws the text away when ${cancel} cancels a press next to the box`, () => {
      typeIntoBox();
      cy.pointer('down', [300, 200]);
      waitForApp();
      expectBox([20, 20, 120, 40]);
      if (cancel === 'Esc') {
        cy.pressKeys('Escape');
      } else {
        pressOtherButton([300, 200]);
      }
      expectBox(undefined);
      cy.pointer('up', [300, 200]);
      // The release makes no new box.
      expectBox(undefined);
      expectText('picture', false);
      expectText('preview', false);
      expectChanged(false);
    });
  });

  it('opens a new box after a drag next to a box', () => {
    typeIntoBox();
    cy.pointer('down', [10, 100]);
    expectSize('1x1');
    cy.pointer('move', [100, 80]);
    cy.pointer('move', [200, 50]);
    // The old text shows at once after every move, not only once something
    // else has drawn it again.
    cy.paintApp()
      .find('paint-canvas')
      .find('canvas.preview')
      .pixels(20, 20, 120, 25)
      .then((area) => expect(countColor(area, BLACK)).to.be.greaterThan(10));
    // The outline of the new box crosses the old box, whose text still
    // shows until the release; the outline inverts what lies under it.
    cy.paintApp()
      .find('paint-canvas')
      .find('canvas.band')
      .should('have.css', 'mix-blend-mode', 'difference')
      .pixels(10, 50, 190, 1)
      .should((area) => expect(countColor(area, WHITE)).to.equal(95));
    expectText('preview', true);
    expectText('picture', false);
    expectBox([20, 20, 120, 40]);
    expectSize('191x51');
    // What is typed meanwhile reaches neither box.
    cy.paintApp().find('paint-text-area').find('textarea').type('x');
    cy.pointer('up', [200, 50]);
    expectText('picture', true);
    expectBox([10, 50, 190, 50]);
    cy.paintApp()
      .find('paint-text-area')
      .should('have.css', 'display', 'block')
      .find('textarea')
      .should('have.value', '');
    cy.paintApp()
      .find('paint-canvas')
      .find('canvas.band')
      .pixels(10, 50, 191, 51)
      .should((area) => expect(countColor(area, WHITE)).to.equal(0));
    // The status bar keeps the size of the drag.
    expectSize('191x51');
    expectSteps(1);
  });

  it('records a step for a text typed and deleted at the release', () => {
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .type('abc{backspace}{backspace}{backspace}');
    cy.pointer('down', [300, 200]);
    waitForApp();
    expectSteps(0);
    expectChanged(false);
    cy.pointer('up', [300, 200]);
    expectBox(undefined);
    expectSteps(1);
    expectChanged(true);
    // After a click the status bar shows no size.
    expectSize('');
  });

  it('hides the caret and keeps the keys from the text while held', () => {
    typeIntoBox();
    waitForApp();
    expectCaret(true);
    cy.pointer('down', [300, 200]);
    waitForApp();
    expectCaret(false);
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .type('x{backspace}{enter}')
      .should('have.value', 'abc');
    cy.pointer('up', [300, 200]);
    expectText('picture', true);
  });

  it('draws the text when the browser takes the pointer away', () => {
    typeIntoBox();
    cy.pointer('down', [200, 100]);
    cy.pointer('move', [300, 200]);
    // The pointer of another press changes nothing.
    sendPointer('pointercancel', [300, 200], { pointerId: 2, buttons: 0 });
    waitForApp();
    expectBox([20, 20, 120, 40]);
    sendPointer('pointercancel', [300, 200], { buttons: 0 });
    expectBox(undefined);
    expectText('picture', true);
    expectSteps(1);
    expectText('preview', false);
    cy.pointer('up', [300, 200]);
    expectBox(undefined);
  });

  it('draws the text when two fingers pan from next to a box', () => {
    typeIntoBox();
    const touch = (pointerId: number): PointerEventInit => ({
      pointerId,
      pointerType: 'touch',
      isPrimary: pointerId === 11,
      button: 0,
      buttons: 1,
    });
    sendPointer('pointerdown', [300, 200], touch(11));
    sendPointer('pointerdown', [350, 250], touch(12));
    sendPointer('pointermove', [320, 220], touch(11));
    sendPointer('pointermove', [370, 270], touch(12));
    sendPointer('pointerup', [370, 270], { ...touch(12), buttons: 0 });
    sendPointer('pointerup', [320, 220], { ...touch(11), buttons: 0 });
    expectBox(undefined);
    expectText('picture', true);
    expectSteps(1);
    expectChanged(true);
  });

  it('draws the text when another pointer chooses a tool meanwhile', () => {
    typeIntoBox();
    cy.pointer('down', [300, 200]);
    cy.pointer('move', [350, 250]);
    // A finger taps the Pencil while the button is held.
    cy.paintApp()
      .find('paint-tool-box')
      .find('paint-tool[aria-label="Pencil"]')
      .then(($tool) => $tool[0].click());
    cy.paintApp().should(($app) =>
      expect(
        (
          $app[0] as unknown as {
            drawingContext: { tool: { tooltip: string } };
          }
        ).drawingContext.tool.tooltip,
      ).to.equal('Pencil'),
    );
    expectBox(undefined);
    expectText('picture', true);
    expectSteps(1);
    expectChanged(true);
    cy.paintApp().find('paint-canvas').find('canvas.band').should('not.exist');
    // The release belongs to no tool.
    cy.pointer('move', [360, 260]);
    cy.pointer('up', [360, 260]);
    cy.picture()
      .pixels(290, 190, 80, 80)
      .should((area) => expect(countColor(area, BLACK)).to.equal(0));
    expectSteps(1);
  });

  it('leaves the press next to a box to its own pointer', () => {
    typeIntoBox();
    cy.pointer('down', [300, 200]);
    // A finger pressed and lifted elsewhere meanwhile does nothing.
    const finger: PointerEventInit = {
      pointerId: 21,
      pointerType: 'touch',
      button: 0,
      buttons: 1,
    };
    sendPointer('pointerdown', [100, 150], finger);
    sendPointer('pointerup', [100, 150], { ...finger, buttons: 0 });
    waitForApp();
    expectBox([20, 20, 120, 40]);
    expectText('picture', false);
    cy.pointer('up', [300, 200]);
    expectBox(undefined);
    expectText('picture', true);
  });

  /**
   * Opens a box for a text and types the given keys into it.
   */
  function typeInNewBox(typed?: string): void {
    cy.window().then((win) => cy.stub(win, 'close').as('close'));
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    if (typed) {
      cy.paintApp().find('paint-text-area').find('textarea').type(typed);
    }
    waitForApp();
  }

  /**
   * Chooses File > Exit. The Fonts window lies over the menu bar while a
   * box for a text is open: the keys open the menu.
   */
  function exitPaint(): void {
    cy.pressKeys('Alt+F');
    cy.pressKeys('X');
  }

  // A box whose text was typed and deleted again is a step when File > Exit
  // ends it, so the application asks then as well. Either box makes one
  // step: the text, or the step without a pixel changed.
  for (const [box, typed, black] of [
    ['a text', 'abc', true],
    ['a text typed and deleted', 'abc{backspace}{backspace}{backspace}', false],
  ] as const) {
    it(`asks for File > Exit with a box holding ${box}`, () => {
      typeInNewBox(typed);
      exitPaint();
      cy.paintApp()
        .find('paint-dialog-message-box')
        .find('#prompt')
        .should('contain.text', 'Save changes to untitled?');
      cy.paintApp().find('paint-dialog-message-box').clickButton('Cancel');
      cy.paintApp().find('paint-dialog-message-box').should('not.exist');
      cy.get('@close').should('not.have.been.called');
      expectChanged(true);
      expectSteps(1);
      expectText('picture', black);
    });
  }

  // Esc ends the box without a step, so File > Exit has nothing to ask.
  for (const [box, typed] of [
    ['an empty box', undefined],
    [
      'a box after Esc ended its deleted text',
      'abc{backspace}{backspace}{backspace}{esc}',
    ],
  ] as const) {
    it(`closes for File > Exit with ${box} without asking`, () => {
      typeInNewBox(typed);
      exitPaint();
      cy.get('@close').should('have.been.calledOnce');
      cy.paintApp().find('paint-dialog-message-box').should('not.exist');
      expectChanged(false);
      expectSteps(0);
    });
  }

  it('shows the Fonts window while a box for a text is open', () => {
    cy.selectTool('Text');
    cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-window[caption="Fonts"]')
      .should('be.visible');
    cy.selectTool('Pencil');
    cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
  });

  // Measured in Windows 95 Paint: with a box open, a double click on a
  // well and OK, Cancel or Esc, the box stayed open, but a letter typed did
  // not reach it; only a click into the box gave the keys back.
  for (const close of ['OK', 'Cancel', 'Esc'] as const) {
    it(`takes the keys from the box after Edit Colors closed by ${close}`, () => {
      const textField = () =>
        cy.paintApp().find('paint-text-area').find('textarea');
      typeIntoBox();
      cy.paintApp()
        .find('paint-color-box')
        .find('paint-color-picker')
        .first()
        .dblclick();
      if (close === 'Esc') {
        cy.dialog('Edit Colors');
        cy.pressKeys('Escape');
      } else {
        cy.dialog('Edit Colors').clickButton(close);
      }
      cy.paintApp().find('paint-dialog-edit-colors').should('not.exist');
      textField().should('not.have.focus');
      cy.paintApp().its('0.drawingContext.text.active').should('equal', true);
      textField().click();
      textField().should('have.focus').type('d').should('have.value', 'abcd');
    });
  }

  // Only the menu of a selection lets a left click while the right button
  // is held keep the right release from choosing.
  it("chooses at the right release in the box's menu after a left click", () => {
    typeIntoBox();
    const field = (): Cypress.Chainable<JQuery<HTMLTextAreaElement>> =>
      cy.paintApp().find('paint-text-area').find('textarea');
    field().then(($field) => {
      const textarea = $field[0];
      const view = textarea.ownerDocument.defaultView as Window &
        typeof globalThis;
      const { left, top } = textarea.getBoundingClientRect();
      textarea.dispatchEvent(
        new view.PointerEvent('pointerdown', {
          bubbles: true,
          composed: true,
          clientX: left + 10,
          clientY: top + 5,
          button: 2,
          buttons: 2,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true,
        }),
      );
    });
    // The left button pressed and released at the menu's corner.
    cy.paintApp()
      .find('paint-context-menu[label="Text"]')
      .find('paint-menu')
      .then(($menu) => {
        const menu = $menu[0];
        const view = menu.ownerDocument.defaultView as Window &
          typeof globalThis;
        const { left, top } = menu.getBoundingClientRect();
        [3, 2].forEach((buttons) =>
          menu.dispatchEvent(
            new view.PointerEvent('pointermove', {
              bubbles: true,
              composed: true,
              clientX: left,
              clientY: top,
              button: 0,
              buttons,
              pointerId: 1,
              pointerType: 'mouse',
              isPrimary: true,
            }),
          ),
        );
      });
    cy.paintApp()
      .find('paint-context-menu[label="Text"]')
      .find('paint-menu')
      .find('[role^="menuitem"]')
      .filter(
        (_, entry) => entry.children[1]?.textContent?.trim() === 'Select All',
      )
      .children()
      .eq(1)
      .then(($caption) => {
        const { left, top } = $caption[0].getBoundingClientRect();
        cy.paintApp().pointerAt('up', left + 4, top + 4, {
          button: 2,
          buttons: 0,
        });
      });
    field().should(($field) => {
      const textarea = $field[0];
      expect([textarea.selectionStart, textarea.selectionEnd]).to.deep.equal([
        0, 3,
      ]);
    });
  });

  /**
   * Sends a pointer event made up here near the upper left corner of the
   * given element.
   */
  function sendPointerTo(
    $element: JQuery<HTMLElement>,
    type: 'pointerdown' | 'pointermove',
    init: PointerEventInit,
  ): void {
    const element = $element[0];
    const rect = element.getBoundingClientRect();
    const view = element.ownerDocument.defaultView as Window &
      typeof globalThis;
    element.dispatchEvent(
      new view.PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        clientX: rect.left + 10,
        clientY: rect.top + 5,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
        ...init,
      }),
    );
  }

  /**
   * Gives the size field of the Fonts window the focus.
   */
  function focusSizeField(): void {
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes')
      .find('input')
      .then(($field) => $field[0].focus());
  }

  /**
   * Expects the size field of the Fonts window to have the focus, or not.
   */
  function expectFocusInSizeField(hasFocus: boolean): void {
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes')
      .find('input')
      .should(($field) => {
        const { activeElement } = $field[0].getRootNode() as ShadowRoot;
        if (hasFocus) {
          expect(activeElement).to.equal($field[0]);
        } else {
          expect(activeElement).not.to.equal($field[0]);
        }
      });
  }

  /**
   * Puts the given text into the size field of the Fonts window, as typed,
   * and gives the field the focus.
   */
  function typeIntoSizeField(text: string): void {
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes')
      .find('input')
      .then(($field) => {
        $field[0].focus();
        ($field[0] as HTMLInputElement).value = text;
      });
    cy.tick(1000);
  }

  /**
   * Opens a box with "abc" and empties the size field of the Fonts window,
   * which keeps the focus.
   */
  function emptySizeField(): void {
    typeIntoBox();
    typeIntoSizeField('');
  }

  /**
   * Expects the message about the font size to show, or not.
   */
  function expectSizeMessage(isShown: boolean): void {
    if (isShown) {
      cy.paintApp()
        .find('paint-dialog-message-box')
        .find('#prompt')
        .should('contain.text', 'The font size must be a numeric value.');
    } else {
      cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    }
  }

  /**
   * Yields the Fonts window's own window.
   */
  function fontsWindow(): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy
      .paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-window[caption="Fonts"]');
  }

  // Measured in Windows 95 Paint (3 of 3 each): with the size field
  // emptied, a press on the window's title or on B brings no message, and
  // the field keeps the keys.
  for (const part of ['title', 'B button']) {
    it(`keeps an emptied size field at a press on the Fonts window's ${part}`, () => {
      emptySizeField();
      if (part === 'title') {
        fontsWindow().find('.title-bar').click();
      } else {
        cy.paintApp()
          .find('paint-dialog-text-toolbar')
          .find('.style.bold')
          .click();
        cy.paintApp().should(
          ($app) =>
            expect(
              (
                $app[0] as unknown as {
                  drawingContext: { text: { bold: boolean } };
                }
              ).drawingContext.text.bold,
            ).to.be.true,
        );
      }
      expectSizeMessage(false);
      expectFocusInSizeField(true);
    });
  }

  // Measured in Windows 95 Paint (3 of 3): the close button brings the
  // message at its release, and the window closes; the box stays.
  it('refuses an emptied size field at the close of the Fonts window', () => {
    emptySizeField();
    fontsWindow().find('paint-window-title-bar-button[close]').click();
    expectSizeMessage(true);
    cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    expectBox([20, 20, 120, 40]);
  });

  /**
   * Expects the menu bar to show the menu with the given title open, or no
   * menu.
   */
  function expectMenuOpen(title?: string): void {
    cy.paintApp()
      .find('paint-menu-bar')
      .should(($bar) => {
        const bar = $bar[0] as unknown as {
          entries: { caption: string }[];
          state: { item: number; open: boolean };
        };
        const { item, open } = bar.state;
        expect(open ? bar.entries[item].caption : undefined).to.equal(title);
      });
  }

  // Measured in Windows 95 Paint: Alt brings the message at its release
  // (2 of 2); Enter, a click on OK or Esc answers it, and V then opens
  // View (3 of 3 each).
  for (const answer of ['Enter', 'Escape', 'the mouse']) {
    it(`refuses an emptied size field at Alt and answers by ${answer}`, () => {
      emptySizeField();
      cy.pressKeys('Alt');
      expectSizeMessage(true);
      if (answer === 'the mouse') {
        cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
      } else {
        cy.pressKeys(answer);
      }
      expectSizeMessage(false);
      expectMenuOpen();
      cy.pressKeys('v');
      expectMenuOpen('View');
      expectBox([20, 20, 120, 40]);
    });
  }

  /**
   * Expects the menu bar to highlight the given title, -1 for none, and to
   * have shown it.
   */
  function expectMenuBarItem(item: number): void {
    cy.paintApp()
      .find('paint-menu-bar')
      .should(($bar) => {
        const bar = $bar[0] as unknown as { state: { item: number } };
        expect(bar.state.item).to.equal(item);
        expect(bar).to.have.property('isUpdatePending', false);
      });
  }

  // Measured in Windows 95 Paint (3 of 3 each): F10 brings the message as
  // Alt does, and the bar is active after it.
  it('refuses an emptied size field at F10', () => {
    emptySizeField();
    cy.pressKeys('F10');
    expectSizeMessage(true);
    cy.pressKeys('Enter');
    expectSizeMessage(false);
    expectMenuBarItem(0);
  });

  // With no dialog open, a press outside of the bar ends the bar that Alt
  // made active.
  it('ends the active menu bar with a press on the picture', () => {
    typeIntoBox();
    cy.pressKeys('Alt');
    expectMenuBarItem(0);
    sendPointer('pointerdown', [300, 200], { button: 0, buttons: 1 });
    sendPointer('pointerup', [300, 200], { button: 0, buttons: 0 });
    expectMenuBarItem(-1);
  });

  // Measured in Windows 95 Paint (3 of 3 each): with the size field
  // emptied, Alt with a letter brings no message and opens no menu, and the
  // field keeps the keys.
  for (const keys of ['Alt+o', 'Alt+v']) {
    it(`leaves ${keys} to an emptied size field`, () => {
      emptySizeField();
      cy.pressKeys(keys);
      expectMenuBarItem(-1);
      waitForApp();
      expectSizeMessage(false);
      expectFocusInSizeField(true);
    });
  }

  // Measured in Windows 95 Paint (3 of 3 each): with the size field
  // emptied, Ctrl+A and Ctrl+T hide their bar at once, bring no message,
  // and the field keeps the keys.
  for (const [keys, bar] of [
    ['Ctrl+a', 'paint-color-box'],
    ['Ctrl+t', 'paint-tool-box'],
  ]) {
    it(`lets ${keys} act from an emptied size field`, () => {
      emptySizeField();
      cy.pressKeys(keys);
      cy.paintApp().find(bar).should('not.exist');
      expectSizeMessage(false);
      expectFocusInSizeField(true);
    });
  }

  // The size field is asked only when the bar becomes active, not when it
  // ends.
  it('brings no message when the menu bar ends', () => {
    typeIntoBox();
    focusSizeField();
    cy.pressKeys('Alt');
    expectMenuBarItem(0);
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes')
      .find('input')
      .then(($field) => (($field[0] as HTMLInputElement).value = ''));
    cy.pressKeys('Escape');
    expectMenuBarItem(-1);
    waitForApp();
    expectSizeMessage(false);
  });

  // Measured in Windows 95 Paint (3 of 3): a press on the font name field
  // brings the message at once.
  it('refuses an emptied size field at a press on the font name field', () => {
    emptySizeField();
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-list')
      .find('.field')
      .then(($field) =>
        sendPointerTo($field, 'pointerdown', { button: 0, buttons: 1 }),
      );
    expectSizeMessage(true);
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    expectSizeMessage(false);
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-list')
      .should('not.have.prop', 'open', true);
  });

  // The close asks the size field only while it has the keys: a text left
  // in it without them is not asked for.
  it('closes the Fonts window without asking a size field without the keys', () => {
    typeIntoBox();
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes')
      .find('input')
      .then(($field) => (($field[0] as HTMLInputElement).value = ''));
    fontsWindow().find('paint-window-title-bar-button[close]').click();
    cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
    expectSizeMessage(false);
  });

  // Measured in Windows 95 Paint (3 of 3 each): after the message, the
  // right button in the box opens the box's menu, and the colour clicked
  // is chosen.
  it("opens the box's menu after the message for an emptied size field", () => {
    emptySizeField();
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .then(($field) =>
        sendPointerTo($field, 'pointerdown', { button: 2, buttons: 2 }),
      );
    expectSizeMessage(true);
    cy.paintApp()
      .find('paint-text-area')
      .find('paint-context-menu')
      .find('paint-menu')
      .should('not.exist');
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    cy.paintApp()
      .find('paint-text-area')
      .find('paint-context-menu')
      .find('paint-menu')
      .should('be.visible');
  });

  it('chooses the colour after the message for an emptied size field', () => {
    emptySizeField();
    const primary = (): Cypress.Chainable<string> =>
      cy.paintApp().then(
        ($app) =>
          (
            $app[0] as unknown as {
              drawingContext: { colors: { primary: string } };
            }
          ).drawingContext.colors.primary,
      );
    cy.paintApp()
      .find('paint-color-picker')
      .eq(2)
      .then(($picker) =>
        sendPointerTo($picker, 'pointerdown', { button: 0, buttons: 1 }),
      );
    expectSizeMessage(true);
    primary().then((before) => {
      cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
      primary().should('not.equal', before);
    });
  });

  // Measured in Windows 95 Paint (3 of 3): the right button beside the box
  // opens no menu after the message, and the box stays. Not measured: the
  // left button in the box, which does nothing after it here either.
  const pressesWithoutMenu = [
    { press: 'the right button beside the box', button: 2, inBox: false },
    { press: 'the left button in the box', button: 0, inBox: true },
  ];
  for (const { press, button, inBox } of pressesWithoutMenu) {
    it(`opens no menu after the message for ${press}`, () => {
      emptySizeField();
      const init = { button, buttons: button === 2 ? 2 : 1 };
      if (inBox) {
        cy.paintApp()
          .find('paint-text-area')
          .find('textarea')
          .then(($field) => sendPointerTo($field, 'pointerdown', init));
      } else {
        sendPointer('pointerdown', [300, 200], init);
      }
      expectSizeMessage(true);
      cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
      expectSizeMessage(false);
      cy.paintApp()
        .find('paint-text-area')
        .find('paint-context-menu')
        .find('paint-menu')
        .should('not.exist');
      expectBox([20, 20, 120, 40]);
      // Nothing takes the press up after the message.
      cy.paintApp()
        .find('paint-canvas')
        .should('have.prop', 'endsTextBox', false);
    });
  }

  // Not measured: the right button on a colour, which chooses nothing after
  // the message here.
  it('chooses no colour after the message for the right button', () => {
    emptySizeField();
    cy.paintApp()
      .find('paint-color-picker')
      .eq(2)
      .then(($picker) =>
        sendPointerTo($picker, 'pointerdown', { button: 2, buttons: 2 }),
      );
    expectSizeMessage(true);
    cy.paintApp().then(($app) => {
      const { colors } = (
        $app[0] as unknown as {
          drawingContext: { colors: { primary: string; secondary: string } };
        }
      ).drawingContext;
      const before = { ...colors };
      cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
      expectSizeMessage(false);
      cy.wrap(colors).should('deep.include', before);
    });
  });

  /**
   * Sends Esc made up here to the given element.
   */
  function sendEscape(target: Element): void {
    const view = target.ownerDocument.defaultView as Window & typeof globalThis;
    for (const type of ['keydown', 'keyup']) {
      const event = new view.KeyboardEvent(type, {
        key: 'Escape',
        code: 'Escape',
        bubbles: true,
        cancelable: true,
        composed: true,
      });
      Object.defineProperty(event, 'keyCode', { get: () => 27 });
      target.dispatchEvent(event);
    }
  }

  // The application's own rule: Esc that closes a message, or Esc from a
  // window of the application, does not reach the box.
  it('keeps the box for Esc that closes the size message', () => {
    emptySizeField();
    sendPointer('pointerdown', [300, 200], { button: 0, buttons: 1 });
    sendPointer('pointerup', [300, 200], { button: 0, buttons: 0 });
    expectSizeMessage(true);
    cy.document().then((doc) => sendEscape(doc.body));
    expectSizeMessage(false);
    expectBox([20, 20, 120, 40]);
  });

  it('keeps the box for Esc from the Fonts window outside of its fields', () => {
    typeIntoBox();
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .then(($window) => sendEscape($window[0]));
    expectBox([20, 20, 120, 40]);
  });

  // Measured in Windows 95 Paint (2 of 2): a paste does not make the box
  // grow; one that does not fit brings a message and changes nothing.
  it('refuses a paste that does not fit into the box', () => {
    typeIntoBox();
    // The Fonts window lies over the menu bar: the box pastes as the Edit
    // menu's Paste lets it.
    const paste = () =>
      cy
        .paintApp()
        .find('paint-text-area')
        .then(($area) => {
          void ($area[0] as unknown as { paste(): Promise<void> }).paste();
        });
    cy.window().then((win) => {
      let text = 'aa\r\nbb\r\ncc';
      Object.defineProperty(win.navigator, 'clipboard', {
        configurable: true,
        value: { readText: async () => text },
      });
      paste();
      cy.paintApp()
        .find('paint-dialog-message-box')
        .find('#prompt')
        .should(
          'have.text',
          'Not enough room to paste text.\nEnlarge the text area and try again.',
        );
      cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
      cy.paintApp().find('paint-dialog-message-box').should('not.exist');
      expectBox([20, 20, 120, 40]);
      cy.paintApp()
        .find('paint-text-area')
        .find('textarea')
        .should('have.value', 'abc');
      // Two lines fill the box.
      cy.then(() => (text = 'd\r\ne'));
      paste();
      cy.paintApp()
        .find('paint-text-area')
        .find('textarea')
        .should('have.value', 'abcd\ne');
      expectBox([20, 20, 120, 40]);
    });
  });

  // Measured in Windows 95 Paint (2 of 2): a click beside the box after
  // the size field was emptied brings the message, and the box stays open.
  it('refuses an emptied size field at a click beside the box', () => {
    emptySizeField();
    sendPointer('pointerdown', [300, 200], { button: 0, buttons: 1 });
    sendPointer('pointerup', [300, 200], { button: 0, buttons: 0 });
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('contain.text', 'The font size must be a numeric value.');
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    expectBox([20, 20, 120, 40]);
    // The whole text shows selected after the message.
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .should('have.value', 'abc')
      .and(($field) => {
        const field = $field[0] as HTMLTextAreaElement;
        expect([field.selectionStart, field.selectionEnd]).to.deep.equal([
          0, 3,
        ]);
      });
  });

  // Measured in Windows 95 Paint (2 of 2): the size field keeps the keys.
  it('keeps the keys in the size field after a press on the grey of the Fonts window', () => {
    typeIntoBox();
    focusSizeField();
    expectFocusInSizeField(true);
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-window[caption="Fonts"]')
      .find('.content')
      .then(($content) =>
        sendPointerTo($content, 'pointerdown', { button: 0, buttons: 1 }),
      );
    expectFocusInSizeField(true);
  });

  // Measured in Windows 95 Paint (2 of 2): after the menu the keys reach
  // neither the size field nor the box.
  it("takes the keys from the size field to nothing with the box's menu", () => {
    typeIntoBox();
    focusSizeField();
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .then(($field) =>
        sendPointerTo($field, 'pointerdown', { button: 2, buttons: 2 }),
      );
    cy.paintApp()
      .find('paint-text-area')
      .find('paint-context-menu')
      .find('paint-menu')
      .should('be.visible');
    expectFocusInSizeField(false);
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .should(($field) =>
        expect(
          ($field[0].getRootNode() as ShadowRoot).activeElement,
        ).not.to.equal($field[0]),
      );
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-window[caption="Fonts"]')
      .should('have.attr', 'inactive');
    // After the menu, the keys reach neither the size field nor the box.
    cy.pressKeys('Escape');
    cy.paintApp()
      .find('paint-text-area')
      .find('paint-context-menu')
      .find('paint-menu')
      .should('not.exist');
    expectFocusInSizeField(false);
    cy.paintApp()
      .find('paint-text-area')
      .should(($area) => {
        const area = $area[0] as unknown as {
          keys: { isLost: boolean };
          shadowRoot: ShadowRoot;
        };
        expect(area.keys).to.have.property('isLost', true);
        expect(area.shadowRoot.activeElement).not.to.equal(
          area.shadowRoot.querySelector('textarea'),
        );
      });
    expectCaret(false);
  });

  // Measured in Windows 95 Paint (3 of 3 each, from both fields): a press
  // on the frame takes the keys from the Fonts window to nothing; Enter,
  // Ctrl+Enter and Shift+Enter end the drag, and Esc takes it back.
  for (const field of ['font-sizes', 'font-list']) {
    for (const keys of ['Enter', 'Ctrl+Enter', 'Shift+Enter', 'Escape']) {
      it(`takes the keys from the ${field} field with a press on the frame, then ${keys}`, () => {
        typeIntoBox();
        cy.paintApp()
          .find('paint-dialog-text-toolbar')
          .find(`paint-combo-box.${field}`)
          .find('.field')
          .then(($field) => $field[0].focus());
        cy.tick(1000);
        sendPointer('pointerdown', [60, 18], { button: 0, buttons: 1 });
        sendPointer('pointermove', [70, 28], { button: -1, buttons: 1 });
        cy.paintApp()
          .find('paint-dialog-text-toolbar')
          .should(
            ($window) =>
              expect($window[0].shadowRoot?.activeElement).to.be.null,
          )
          .find('paint-window[caption="Fonts"]')
          .should('have.attr', 'inactive');
        cy.pressKeys(keys);
        sendPointer('pointermove', [90, 48], { button: -1, buttons: 1 });
        const box = keys === 'Escape' ? 20 : 30;
        expectBox([box, box, 120, 40]);
        sendPointer('pointerup', [90, 48], { button: 0, buttons: 0 });
        expectBox([box, box, 120, 40]);
        cy.paintApp()
          .find('paint-text-area')
          .should(($area) =>
            expect(
              ($area[0] as unknown as { keys: { isLost: boolean } }).keys,
            ).to.have.property('isLost', true),
          );
      });
    }
  }

  // Measured in Windows 95 Paint (2 of 2): the menu opens as without the
  // middle button. The browser tells of the right press by a move.
  it("opens the box's menu with the right button while the middle one is held", () => {
    typeIntoBox();
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .then(($field) => {
        sendPointerTo($field, 'pointerdown', { button: 1, buttons: 4 });
        sendPointerTo($field, 'pointermove', { button: 2, buttons: 6 });
      });
    cy.paintApp()
      .find('paint-text-area')
      .find('paint-context-menu')
      .find('paint-menu')
      .should('be.visible');
  });

  // The right button pressed while the left one selects in the text opens
  // no menu: that press is not one after the middle button.
  it('opens no menu with the right button while the left one is held in the box', () => {
    typeIntoBox();
    cy.paintApp()
      .find('paint-text-area')
      .find('textarea')
      .then(($field) => {
        sendPointerTo($field, 'pointerdown', { button: 0, buttons: 1 });
        sendPointerTo($field, 'pointermove', { button: 2, buttons: 3 });
      });
    // The box asks for its menu at once, before it shows.
    cy.paintApp()
      .find('paint-text-area')
      .should(($area) =>
        expect($area[0]).to.have.property('menuPosition', undefined),
      );
  });

  /**
   * Expects the font name field of the Fonts window to have the keys, the
   * window being active.
   */
  function expectKeysInFontField(): void {
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-list')
      .should(($list) => {
        const field = $list[0].shadowRoot?.querySelector('.field');
        expect(field).not.to.be.oneOf([null, undefined]);
        const root = field?.getRootNode() as ShadowRoot;
        expect(root.activeElement).to.equal(field);
      });
    fontsWindow().should('not.have.attr', 'inactive');
  }

  // Measured in Windows 95 Paint (3 of 3): after the message brought by
  // Alt, Z ends the bar, and the Fonts window becomes active with its font
  // name field highlighted.
  it('gives the font name field the keys when a letter ends the bar after the size message', () => {
    emptySizeField();
    cy.pressKeys('Alt');
    expectSizeMessage(true);
    cy.pressKeys('Enter');
    expectSizeMessage(false);
    expectMenuBarItem(0);
    cy.pressKeys('z');
    expectMenuBarItem(-1);
    expectKeysInFontField();
    expectBox([20, 20, 120, 40]);
  });

  // Measured in Windows 95 Paint (3 of 3): a second Alt changes nothing,
  // Enter closes the message with the bar active, the first Esc ends the
  // bar and gives the Fonts window the keys, and the second removes the
  // box.
  it('leaves a second Alt to the size message and Enter closes it', () => {
    emptySizeField();
    cy.pressKeys('Alt');
    expectSizeMessage(true);
    cy.pressKeys('Alt');
    cy.pressKeys('Enter');
    expectSizeMessage(false);
    expectMenuBarItem(0);
    cy.pressKeys('Escape');
    expectMenuBarItem(-1);
    expectKeysInFontField();
    cy.pressKeys('Escape');
    expectBox();
  });

  // Measured in Windows 95 Paint (3 of 3): F10 lets Enter open the
  // message's menu, and after three Esc the bar is still active.
  it('keeps the bar active behind the menu that F10 opens in the size message', () => {
    emptySizeField();
    cy.pressKeys('Alt');
    expectSizeMessage(true);
    cy.pressKeys('F10');
    cy.pressKeys('Enter');
    cy.paintApp()
      .find('paint-window-title-menu')
      .find('paint-context-menu')
      .its('0.position')
      .should('exist');
    expectMenuBarItem(0);
    cy.pressKeys('Escape');
    cy.pressKeys('Escape');
    expectSizeMessage(true);
    cy.pressKeys('Escape');
    expectSizeMessage(false);
    expectMenuBarItem(0);
    cy.pressKeys('z');
    expectMenuBarItem(-1);
    expectKeysInFontField();
  });

  // Measured in Windows 95 Paint (3 of 3 each): Esc with the size field
  // emptied, or with "Z" typed there after Alt+O, brings the message, and
  // the box is gone behind it.
  for (const typed of ['', 'Z']) {
    it(`brings the size message for Esc with "${typed}" in the size field and removes the box`, () => {
      emptySizeField();
      if (typed) {
        cy.pressKeys('Alt+o');
        typeIntoSizeField(typed);
      }
      cy.pressKeys('Escape');
      expectSizeMessage(true);
      expectBox();
      cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
      expectSizeMessage(false);
      expectBox();
      expectMenuBarItem(-1);
    });
  }

  /**
   * Expects the size of the text to be the given one.
   */
  function expectFontSize(size: number): void {
    cy.paintApp().should(($app) =>
      expect(
        ($app[0] as unknown as { drawingContext: { text: { size: number } } })
          .drawingContext.text.size,
      ).to.equal(size),
    );
  }

  // Measured in Windows 95 Paint (3 of 3): Esc with "14" typed removes the
  // box without a message, and 14 is taken.
  it('takes a size typed into the size field with Esc', () => {
    typeIntoBox();
    typeIntoSizeField('14');
    cy.pressKeys('Escape');
    expectBox();
    expectSizeMessage(false);
    expectFontSize(14);
  });

  /**
   * Yields the size field of the Fonts window.
   */
  function sizeField(): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy
      .paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes');
  }

  // Measured in Windows 95 Paint (3 of 3): Esc with "-12" typed brings no
  // message, and the next box shows "-12" in the size field, its letters
  // equal to those of size 9.
  it('shows a size below 1 taken by Esc as typed in the next box', () => {
    typeIntoBox();
    typeIntoSizeField('-12');
    cy.pressKeys('Escape');
    expectBox();
    expectSizeMessage(false);
    expectFontSize(9);
    typeIntoBox();
    sizeField().find('input').should('have.value', '-12');
  });

  // Measured in Windows 95 Paint (2 of 2): the letters of "-16" match those
  // of 13 but for the "x" in the box. "-15" was not read and is drawn at 1
  // here.
  (
    [
      ['-16', 13],
      ['-15', 1],
    ] as const
  ).forEach(([typed, size]) => {
    it(`draws "${typed}" taken by Esc at ${size}`, () => {
      typeIntoBox();
      typeIntoSizeField(typed);
      cy.pressKeys('Escape');
      expectFontSize(size);
      typeIntoBox();
      sizeField().find('input').should('have.value', typed);
    });
  });

  // The size chosen from the list is shown as its number in the next box,
  // also after a size below 1.
  it('shows a size chosen from the list in the next box after a size below 1', () => {
    typeIntoBox();
    typeIntoSizeField('-12');
    cy.pressKeys('Escape');
    typeIntoBox();
    sizeField()
      .find('.arrow')
      .then(($arrow) =>
        sendPointerTo($arrow, 'pointerdown', { button: 0, buttons: 1 }),
      );
    sizeField().find('.entry').contains('10').click();
    expectFontSize(10);
    cy.paintApp().should(
      ($app) =>
        expect(
          (
            $app[0] as unknown as {
              drawingContext: { text: { sizeShown?: string } };
            }
          ).drawingContext.text.sizeShown,
        ).to.be.undefined,
    );
    focusSizeField();
    cy.pressKeys('Escape');
    expectBox();
    typeIntoBox();
    sizeField().find('input').should('have.value', '10');
  });

  // The field keeps showing the text typed in the box where it was taken,
  // and the next box shows the number read.
  it('keeps showing a size below 1 as typed in its own box', () => {
    typeIntoBox();
    typeIntoSizeField('-12abc');
    cy.pressKeys('Tab');
    expectFontSize(9);
    cy.tick(1000);
    waitForApp();
    sizeField().find('input').should('have.value', '-12abc');
    cy.pressKeys('Escape');
    expectBox();
    typeIntoBox();
    sizeField().find('input').should('have.value', '-12');
  });

  /**
   * Drops the list of sizes down by its arrow, with "14" typed into the
   * size field.
   */
  function dropSizesAfterTyping(): void {
    typeIntoBox();
    typeIntoSizeField('14');
    sizeField()
      .find('.arrow')
      .then(($arrow) =>
        sendPointerTo($arrow, 'pointerdown', { button: 0, buttons: 1 }),
      );
    sizeField().should('have.prop', 'open', true);
    sizeField().find('input').should('have.value', '14');
    expectFontSize(12);
  }

  /**
   * Expects the given colours to be the primary and the secondary one.
   */
  function expectColours(primary: string, secondary: string): void {
    cy.paintApp().should(($app) => {
      const { colors } = (
        $app[0] as unknown as {
          drawingContext: { colors: { primary: string; secondary: string } };
        }
      ).drawingContext;
      expect([colors.primary, colors.secondary]).to.deep.equal([
        primary,
        secondary,
      ]);
    });
  }

  // Measured in Windows 95 Paint (3 of 3): with the list dropped down, Down
  // twice shows 18 in the field, and Enter closes the list and takes it,
  // the box kept.
  it('takes the size shown with Enter in the dropped list of sizes', () => {
    dropSizesAfterTyping();
    focusSizeField();
    cy.pressKeys('ArrowDown');
    cy.pressKeys('ArrowDown');
    sizeField().find('input').should('have.value', '18');
    expectFontSize(12);
    cy.pressKeys('Enter');
    sizeField().should('have.prop', 'open', false);
    expectFontSize(18);
    expectBox([20, 20, 120, 40]);
    expectFocusInSizeField(true);
  });

  // Measured in Windows 95 Paint (3 of 3): Alt+Down drops the list of
  // sizes, and Alt+Up closes it.
  it('drops the list of sizes with Alt+Down and closes it with Alt+Up', () => {
    typeIntoBox();
    focusSizeField();
    cy.pressKeys('Alt+ArrowDown');
    sizeField().should('have.prop', 'open', true);
    cy.pressKeys('Alt+ArrowUp');
    sizeField().should('have.prop', 'open', false);
    expectMenuBarItem(-1);
  });

  /**
   * Sends a key made up here to the size field, and yields whether it was
   * prevented and whether the application heard it beyond the field.
   */
  function sendKeyToSizeField(
    init: KeyboardEventInit,
  ): Cypress.Chainable<{ isPrevented: boolean; isHeard: boolean }> {
    return cy.paintApp().then(($app) =>
      sizeField()
        .find('input')
        .then(($field) => {
          const field = $field[0];
          const view = field.ownerDocument.defaultView as Window &
            typeof globalThis;
          let isHeard = false;
          const listener = (): void => {
            isHeard = true;
          };
          $app[0].addEventListener('keydown', listener);
          const event = new view.KeyboardEvent('keydown', {
            bubbles: true,
            cancelable: true,
            composed: true,
            ...init,
          });
          field.dispatchEvent(event);
          $app[0].removeEventListener('keydown', listener);
          return { isPrevented: event.defaultPrevented, isHeard };
        }),
    );
  }

  // Seen once in Windows 95 Paint: Alt+Up with the list closed drops it,
  // and Alt+Down with it dropped closes it, the size selected as before and
  // the box kept.
  it('drops the list of sizes for Alt+Up and closes it for Alt+Down, seen once', () => {
    typeIntoBox();
    focusSizeField();
    sendKeyToSizeField({ key: 'ArrowUp', code: 'ArrowUp', altKey: true }).then(
      (result) =>
        expect(result).to.deep.equal({ isPrevented: true, isHeard: false }),
    );
    sizeField().should('have.prop', 'open', true);
    sendKeyToSizeField({
      key: 'ArrowDown',
      code: 'ArrowDown',
      altKey: true,
    }).then((result) =>
      expect(result).to.deep.equal({ isPrevented: true, isHeard: false }),
    );
    sizeField().should('have.prop', 'open', false);
    sizeField().find('input').should('have.value', '12');
    cy.paintApp().find('paint-dialog-text-toolbar').should('exist');
  });

  // Not measured: Ctrl+Alt+Down, and Alt+Down in the font name field, which
  // drop no list here.
  it('drops no list for Ctrl+Alt+Down or for Alt+Down in the font name field', () => {
    typeIntoBox();
    focusSizeField();
    cy.pressKeys('Ctrl+Alt+ArrowDown');
    sizeField().should('have.prop', 'open', false);
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-list')
      .then(($list) => $list[0].focus());
    cy.pressKeys('Alt+ArrowDown');
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-list')
      .should('have.prop', 'open', false);
  });

  // Not measured: with the list of sizes dropped down, a right press away
  // from a colour, and the middle button on a colour, close the list and
  // take the size typed here.
  for (const press of ['right on the status bar', 'middle on a colour']) {
    it(`closes the dropped list of sizes and takes the size for the ${press} button`, () => {
      dropSizesAfterTyping();
      if (press === 'middle on a colour') {
        cy.paintApp()
          .find('paint-color-picker')
          .eq(2)
          .then(($picker) =>
            sendPointerTo($picker, 'pointerdown', { button: 1, buttons: 4 }),
          );
      } else {
        pressStatusBar(2);
      }
      sizeField().should('have.prop', 'open', false);
      expectFontSize(14);
    });
  }

  // Measured in Windows 95 Paint (3 of 3): with "14" typed and the list of
  // sizes dropped down, a right click on a colour leaves the list dropped,
  // takes no size and chooses no colour.
  it('leaves the dropped list of sizes alone at a right click on a colour', () => {
    dropSizesAfterTyping();
    // A right click of Cypress, whose press moves the focus as a real one
    // does and which asks for the browser's menu.
    cy.paintApp().find('paint-color-picker').eq(2).rightclick();
    sizeField().should('have.prop', 'open', true);
    expectFontSize(12);
    expectColours('#000000', '#FFFFFF');
    expectFocusInSizeField(true);
  });

  // Measured in Windows 95 Paint (3 of 3): with "14" typed and the list of
  // sizes dropped down, Esc closes the list, removes the box, and 14 is
  // taken.
  it('takes a size typed into the size field with Esc while the list of sizes is dropped', () => {
    dropSizesAfterTyping();
    focusSizeField();
    cy.pressKeys('Escape');
    expectBox();
    cy.paintApp().find('paint-dialog-text-toolbar').should('not.exist');
    expectSizeMessage(false);
    expectFontSize(14);
  });

  // Measured in Windows 95 Paint (3 of 3): with "14" typed and the list of
  // sizes dropped down, a click on a colour closes the list and takes 14,
  // the size field keeps the keys with its text selected, and the colour
  // is not chosen.
  it('keeps the keys in the size field when a click on a colour closes its list', () => {
    dropSizesAfterTyping();
    // A click of Cypress, whose press moves the focus as a real one does.
    cy.paintApp().find('paint-color-picker').eq(2).click();
    expectFontSize(14);
    expectColours('#000000', '#FFFFFF');
    sizeField().should('have.prop', 'open', false);
    expectFocusInSizeField(true);
    sizeField()
      .find('input')
      .should(($field) => {
        const field = $field[0] as HTMLInputElement;
        expect([field.selectionStart, field.selectionEnd]).to.deep.equal([
          0, 2,
        ]);
      });
    fontsWindow().should('not.have.attr', 'inactive');
    expectKeysLostByBox(false);
  });

  // Measured in Windows 95 Paint (3 of 3 each): with "14" typed, a click
  // on a colour or the window's close button takes 14, and a letter then
  // reaches neither the box nor the window.
  for (const press of ['a colour', 'the close button']) {
    it(`gives the keys to nothing after ${press} took a typed size`, () => {
      typeIntoBox();
      typeIntoSizeField('14');
      if (press === 'a colour') {
        cy.paintApp()
          .find('paint-color-picker')
          .eq(2)
          .then(($picker) =>
            sendPointerTo($picker, 'pointerdown', { button: 0, buttons: 1 }),
          );
      } else {
        fontsWindow().find('paint-window-title-bar-button[close]').click();
      }
      expectFontSize(14);
      if (press === 'a colour') {
        expectFocusInSizeField(false);
      }
      expectKeysLostByBox(true);
    });
  }

  /**
   * Expects the box for a text to have lost the keys until it is clicked,
   * see TextArea.releaseKeys(), or not to have lost them.
   */
  function expectKeysLostByBox(isLost: boolean): void {
    cy.paintApp()
      .find('paint-text-area')
      .should(($area) => {
        const area = $area[0] as unknown as {
          keys: { isLost: boolean };
          shadowRoot: ShadowRoot;
        };
        expect(area.keys).to.have.property('isLost', isLost);
        if (isLost) {
          expect(area.shadowRoot.activeElement).not.to.equal(
            area.shadowRoot.querySelector('textarea'),
          );
        }
      });
  }

  /**
   * Sends a press of the given button to the status bar.
   */
  function pressStatusBar(button: number): void {
    cy.paintApp()
      .find('paint-status-bar')
      .then(($bar) =>
        sendPointerTo($bar, 'pointerdown', {
          button,
          buttons: button === 2 ? 2 : 1,
        }),
      );
  }

  // Not measured: the other presses that take a typed size, here the right
  // button on a colour and the left one on the status bar, which leave the
  // keys where they go.
  it('leaves the keys with the box after the right button on a colour took a typed size', () => {
    typeIntoBox();
    typeIntoSizeField('14');
    cy.paintApp()
      .find('paint-color-picker')
      .eq(2)
      .then(($picker) =>
        sendPointerTo($picker, 'pointerdown', { button: 2, buttons: 2 }),
      );
    expectFontSize(14);
    expectKeysLostByBox(false);
  });

  it('leaves the keys with the box after a press on the status bar took a typed size', () => {
    typeIntoBox();
    typeIntoSizeField('14');
    pressStatusBar(0);
    expectFontSize(14);
    expectKeysLostByBox(false);
  });

  /**
   * Expects the font name field of the Fonts window not to have the keys.
   */
  function expectNoKeysInFontField(): void {
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-list')
      .should(($list) =>
        expect(
          $list[0].shadowRoot?.activeElement?.classList.contains('field'),
        ).to.be.oneOf([false, undefined]),
      );
  }

  // Not measured: the bar from the size field ended by a press, which leaves
  // the keys where they are, also after an earlier bar ended by Esc.
  it('leaves the keys where they are when a press ends the bar from the size field', () => {
    emptySizeField();
    cy.pressKeys('Alt');
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    expectMenuBarItem(0);
    cy.pressKeys('Escape');
    expectKeysInFontField();
    typeIntoSizeField('14');
    cy.pressKeys('Alt');
    expectMenuBarItem(0);
    expectFontSize(14);
    pressStatusBar(0);
    expectMenuBarItem(-1);
    waitForApp();
    expectNoKeysInFontField();
    expectFocusInSizeField(true);
  });

  // Not measured: a letter that chooses an entry ends the bar with its
  // command, and the keys stay where they are.
  it('leaves the keys where they are when a letter chooses an entry of the bar from the size field', () => {
    emptySizeField();
    cy.pressKeys('Alt');
    expectSizeMessage(true);
    cy.pressKeys('Enter');
    expectSizeMessage(false);
    expectMenuBarItem(0);
    cy.pressKeys('v');
    expectMenuOpen('View');
    cy.pressKeys('t');
    cy.paintApp().find('paint-tool-box').should('not.exist');
    expectMenuBarItem(-1);
    waitForApp();
    expectNoKeysInFontField();
  });

  // Measured in Windows 95 Paint (3 of 3): a second Alt ends the waiting
  // that F10 started, Enter closes the size message with the bar active,
  // the first Esc gives the Fonts window the keys, and the second removes
  // the box.
  it('ends the waiting of the size message that F10 started with Alt', () => {
    emptySizeField();
    cy.pressKeys('Alt');
    expectSizeMessage(true);
    cy.pressKeys('F10');
    cy.pressKeys('Alt');
    cy.pressKeys('Enter');
    expectSizeMessage(false);
    expectMenuBarItem(0);
    cy.pressKeys('Escape');
    expectMenuBarItem(-1);
    expectKeysInFontField();
    cy.pressKeys('Escape');
    expectBox();
  });

  // Measured in Windows 95 Paint (3 of 3): Alt+Space opens the menu of the
  // size message, Esc closes it, Enter opens it again, and of the next
  // three Esc the third closes the message with the bar active.
  it('opens the menu of the size message by Alt+Space and then by Enter', () => {
    const expectTitleMenu = (isOpen: boolean): void => {
      cy.paintApp()
        .find('paint-window-title-menu')
        .find('paint-context-menu')
        .should(($menu) =>
          expect(
            ($menu[0] as unknown as { position?: unknown }).position,
          ).to.satisfy((position: unknown) => !!position === isOpen),
        );
    };
    emptySizeField();
    cy.pressKeys('Alt');
    expectSizeMessage(true);
    cy.pressKeys('Alt+Space');
    expectTitleMenu(true);
    cy.pressKeys('Escape');
    expectTitleMenu(false);
    cy.pressKeys('Enter');
    expectTitleMenu(true);
    cy.pressKeys('Escape');
    expectTitleMenu(false);
    cy.pressKeys('Escape');
    expectSizeMessage(true);
    cy.pressKeys('Escape');
    expectSizeMessage(false);
    expectMenuBarItem(0);
  });

  // Measured in Windows 95 Paint (3 of 3): Esc with the list of sizes
  // dropped down and the field emptied brings the message, and the box is
  // gone behind it.
  it('brings the size message for Esc with the list of sizes dropped and the field emptied', () => {
    emptySizeField();
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes')
      .find('.arrow')
      .then(($arrow) =>
        sendPointerTo($arrow, 'pointerdown', { button: 0, buttons: 1 }),
      );
    cy.paintApp()
      .find('paint-dialog-text-toolbar')
      .find('paint-combo-box.font-sizes')
      .should('have.prop', 'open', true);
    focusSizeField();
    cy.pressKeys('Escape');
    expectBox();
    expectSizeMessage(true);
  });
});
