import type { Pixel } from '../support/commands';
import {
  BLACK,
  type Legend,
  RED,
  WHITE,
  countColor,
  pixelAt,
  symbolRows,
  withMargin,
} from '../support/pixels';
import { selectFillStyle, setSize } from '../support/paint';

const CYAN = '#00ffff';
const LEGEND: Legend = { r: RED, '#': BLACK, c: CYAN, '.': WHITE };

/**
 * A red block of 6 by 4 pixels at the given pixel, drawn with the Rectangle
 * tool; afterwards the secondary colour is white again.
 */
function paintBlock([x, y]: Pixel): void {
  cy.chooseColor('#FF0000', 'right');
  cy.selectTool('Rectangle');
  selectFillStyle('solid');
  cy.drag([
    [x, y],
    [x + 6, y + 4],
  ]);
  cy.chooseColor('#FFFFFF', 'right');
}

/**
 * Expects the picture's rows from the given pixel on: "r" for red.
 */
function expectRows(left: number, top: number, rows: string[]): void {
  const picture = withMargin({ left, top, rows }, 1);
  cy.picture().symbols(picture, LEGEND).should('equal', symbolRows(picture));
}

/**
 * Expects the rows of what shows above the picture from the given pixel
 * on: " " where nothing does.
 */
function expectShownRows(left: number, top: number, rows: string[]): void {
  const legend: Legend = { ...LEGEND, ' ': '#0000000' };
  cy.paintApp()
    .find('paint-canvas')
    .find<HTMLCanvasElement>('canvas.preview')
    .symbols({ left, top, rows }, legend)
    .should('equal', symbolRows({ left, top, rows }));
}

const BLOCK = ['rrrrrr', 'rrrrrr', 'rrrrrr', 'rrrrrr'];
const NOTHING = ['......', '......', '......', '......'];

/**
 * Selects the box of 12 by 10 pixels at (18, 18) around the block at
 * (20, 20): the box holds both ends of the drag.
 */
function selectAroundBlock(): void {
  cy.selectTool('Select');
  cy.drag([
    [18, 18],
    [29, 27],
  ]);
  cy.paintApp().its('0.drawingContext.selection').should('include', {
    x: 18,
    y: 18,
    width: 12,
    height: 10,
  });
}

/**
 * Replaces the browser's clipboard by one in memory: the application's
 * own path through Copy, Cut and Paste runs as it is, without asking the
 * system, which a browser without a window may deny.
 */
function useMemoryClipboard(): void {
  cy.window().then((win) => {
    let items: ClipboardItem[] = [];
    Object.defineProperty(win.navigator, 'clipboard', {
      configurable: true,
      value: {
        write: async (written: ClipboardItem[]) => {
          items = written;
        },
        read: async () => items,
      },
    });
  });
}

/**
 * Presses the other mouse button while the left one is held, at the given
 * pixel of the picture.
 */
function pressOtherButton([x, y]: Pixel): void {
  cy.picture().then(($canvas) => {
    const rect = $canvas[0].getBoundingClientRect();
    cy.wrap($canvas).pointerAt(
      'move',
      rect.left + x + 0.5,
      rect.top + y + 0.5,
      {
        button: 2,
        buttons: 3,
      },
    );
  });
}

/**
 * Drags the right handle of the box around the block 5 pixels to the
 * right, scales the box by the plus key of the keypad meanwhile and takes
 * the drag back with Esc: the outline of the drag stays on the screen.
 */
function leaveOutline(): void {
  selectAroundBlock();
  cy.pointer('down', [31, 23]);
  cy.pointer('move', [36, 23]);
  cy.pressKeys('NumpadAdd');
  cy.pressKeys('Escape');
  cy.pointer('up', [36, 23]);
  expectLeftOutline({ x: 18, y: 18, width: 18, height: 10 });
}

/**
 * Expects the outline that Esc has left, or none.
 */
function expectLeftOutline(outline?: object): void {
  cy.paintApp().should(($app) => {
    const { selection } = (
      $app[0] as unknown as {
        drawingContext: { selection?: { leftOutline?: object } };
      }
    ).drawingContext;
    expect(selection?.leftOutline).to.deep.equal(outline);
  });
}

describe('Selection', () => {
  beforeEach(() => {
    cy.openPaint();
    paintBlock([20, 20]);
  });

  it('moves a selected box and leaves the secondary colour behind', () => {
    cy.chooseColor('#00FFFF', 'right');
    selectAroundBlock();
    cy.drag([
      [22, 22],
      [37, 22],
      [52, 22],
    ]);
    // Choosing another tool puts the box down.
    cy.selectTool('Pencil');
    // The whole box that was lifted is cyan.
    expectRows(18, 18, Array(10).fill('c'.repeat(12)));
    expectRows(50, 20, BLOCK);
  });

  // Measured in Windows 95 Paint: the dashes of the frame lie still on the
  // screen when the view is scrolled.
  it('keeps the dashes of the frame on the screen when the view scrolls', () => {
    // The picture is larger than the view from the start: scroll bars that
    // come with a new size make the browser report a loop of its
    // ResizeObserver on some machines.
    cy.openPaint({
      onBeforeLoad: (win) =>
        win.localStorage.setItem(
          'paint.canvasSize',
          JSON.stringify({ width: 2000, height: 1500 }),
        ),
    });
    paintBlock([20, 20]);
    selectAroundBlock();
    const frameLine = () =>
      cy.paintApp().find('paint-canvas').find('.selection-frame .line');
    const view = () =>
      cy.paintApp().find('paint-canvas').find('div.scroll-container');
    frameLine().should('have.css', 'background-position', '0px -7px');
    view().then(($view) => {
      $view[0].scrollTo(3, 1);
    });
    frameLine().should('have.css', 'background-position', '-5px -6px');
  });

  it('copies a selected box when it is dragged with Ctrl', () => {
    selectAroundBlock();
    cy.drag(
      [
        [22, 22],
        [52, 22],
      ],
      { ctrlKey: true },
    );
    cy.selectTool('Pencil');
    expectRows(20, 20, BLOCK);
    expectRows(50, 20, BLOCK);
  });

  // Measured in Windows 95 Paint: where the copy of a flipped box lies, the
  // step before its put-down shows the pixels from before the flip.
  it('undoes a copy of a flipped box to the pixels from before the flip', () => {
    // A black dot at the left of the block tells the flip apart.
    cy.selectTool('Pencil');
    cy.clickPixel([21, 21]);
    selectAroundBlock();
    cy.menu('Image', 'Flip/Rotate...');
    cy.dialog('Flip and Rotate').clickButton('OK');
    expectRows(18, 20, [
      '....rrrrrr..',
      '....rrrr#r..',
      '....rrrrrr..',
      '....rrrrrr..',
    ]);
    cy.drag(
      [
        [22, 22],
        [27, 22],
      ],
      { ctrlKey: true },
    );
    cy.clickPixel([60, 40]);
    cy.pressKeys('Ctrl+Z');
    // Left of where the copy lies, the flipped box; from there on, the box
    // before the flip: neither part holds the dot.
    expectRows(18, 20, Array(4).fill('....rrrr....'));
  });

  // Measured in Windows 95 Paint: Del after the trail of an emptied paste
  // records the rectangle of the last box lifted, also on a new picture,
  // as it was before the trail: Undo keeps the trail elsewhere.
  it('undoes Del after the trail of a paste to the box lifted before', () => {
    useMemoryClipboard();
    selectAroundBlock();
    cy.drag([
      [22, 22],
      [26, 22],
    ]);
    cy.clickPixel([100, 80]);
    cy.menu('File', 'New');
    cy.paintApp().find('paint-dialog-message-box').clickButton('No');
    paintBlock([60, 40]);
    cy.selectTool('Select');
    cy.drag([
      [58, 38],
      [69, 47],
    ]);
    cy.pressKeys('Ctrl+C');
    cy.pressKeys('Ctrl+V');
    cy.paintApp()
      .its('0.drawingContext.selection')
      .should('include', { x: 0, y: 0, width: 12, height: 10 });
    cy.clickPixel([5, 5], { shiftKey: true });
    cy.paintApp()
      .its('0.drawingContext.selection')
      .should('include', { emptied: 'paste' });
    cy.drag(
      [
        [5, 5],
        [9, 9],
        [17, 17],
        [25, 25],
      ],
      { shiftKey: true },
    );
    cy.paintApp()
      .its('0.drawingContext.selection.staleHole')
      .should('include', { x: 18, y: 18 });
    cy.menu('Edit', 'Clear Selection');
    cy.clickPixel([100, 80]);
    cy.pressKeys('Ctrl+Z');
    // A copy of the trail outside of the box lifted stays; inside, the
    // picture is as before the trail.
    expectRows(6, 6, BLOCK);
    expectRows(19, 19, Array(9).fill('.'.repeat(11)));
  });

  // Measured in Windows 95 Paint: after Flip horizontal and Flip vertical
  // of a box only selected, the transparent option draws the box's own
  // copy of its pixels when it was selected, with a secondary color that
  // the box does not hold all of it.
  it('shows the pixels from the selection over the flipped picture with the transparent option', () => {
    // A black dot at the left of the block tells the flips apart.
    cy.selectTool('Pencil');
    cy.clickPixel([21, 21]);
    cy.chooseColor('#FFFF00', 'right');
    // The option is off at the start: it is chosen only after the flip.
    cy.selectTool('Select');
    cy.paintApp().find('paint-tool-draw-opaque').find('li.opaque').click();
    selectAroundBlock();
    cy.menu('Image', 'Flip/Rotate...');
    cy.dialog('Flip and Rotate').clickButton('OK');
    const flipped = [
      '....rrrrrr..',
      '....rrrr#r..',
      '....rrrrrr..',
      '....rrrrrr..',
    ];
    expectRows(18, 20, flipped);
    cy.paintApp().find('paint-tool-draw-opaque').find('li.transparent').click();
    // The box shows its pixels from the selection above the picture, which
    // keeps the flipped ones.
    expectShownRows(18, 20, [
      '..rrrrrr....',
      '..r#rrrr....',
      '..rrrrrr....',
      '..rrrrrr....',
    ]);
    expectRows(18, 20, flipped);
    cy.menu('Image', 'Flip/Rotate...');
    cy.dialog('Flip and Rotate')
      .find('label.option-button.flip-vertical')
      .click();
    cy.dialog('Flip and Rotate').clickButton('OK');
    expectShownRows(18, 20, Array(4).fill(' '.repeat(12)));
    expectRows(18, 22, [
      '....rrrrrr..',
      '....rrrrrr..',
      '....rrrr#r..',
      '....rrrrrr..',
    ]);
  });

  it('takes a box back to where it was with Esc while it is dragged', () => {
    selectAroundBlock();
    cy.pointer('down', [22, 22]);
    cy.pointer('move', [52, 22]);
    cy.pressKeys('Escape');
    cy.pointer('up', [52, 22]);
    cy.selectTool('Pencil');
    expectRows(20, 20, BLOCK);
    expectRows(50, 20, NOTHING);
  });

  it('clears a selected box with Del', () => {
    selectAroundBlock();
    cy.pressKeys('Delete');
    expectRows(20, 20, NOTHING);
  });

  it('selects the whole picture with Select All', () => {
    setSize(60, 40, 'OK');
    cy.selectTool('Pencil');
    cy.clickPixel([59, 39]);
    cy.menu('Edit', 'Select All');
    cy.pressKeys('Delete');
    expectRows(20, 20, NOTHING);
    // The far corner belongs to the selection as well.
    cy.picture()
      .pixels(59, 39, 1, 1)
      .should((area) => expect(pixelAt(area, 59, 39)).to.equal(WHITE));
  });

  it('copies with Edit > Copy and pastes with Ctrl+V at the top left', () => {
    useMemoryClipboard();
    selectAroundBlock();
    cy.menu('Edit', 'Copy');
    cy.pressKeys('Ctrl+V');
    cy.paintApp().its('0.drawingContext.selection').should('include', {
      x: 0,
      y: 0,
      width: 12,
      height: 10,
    });
    cy.selectTool('Pencil');
    // The box held the block 2 pixels from its corner.
    expectRows(2, 2, BLOCK);
    expectRows(20, 20, BLOCK);
  });

  it('cuts with Ctrl+X and pastes with Edit > Paste', () => {
    useMemoryClipboard();
    selectAroundBlock();
    cy.pressKeys('Ctrl+X');
    expectRows(20, 20, NOTHING);
    cy.menu('Edit', 'Paste');
    cy.paintApp().its('0.drawingContext.selection').should('include', {
      x: 0,
      y: 0,
    });
    cy.selectTool('Pencil');
    expectRows(2, 2, BLOCK);
  });

  it('opens the menu of a selection with the right button', () => {
    selectAroundBlock();
    cy.pointer('down', [22, 22], { button: 'right' });
    cy.pointer('up', [22, 22], { button: 'right' });
    cy.paintApp()
      .find('paint-context-menu')
      .find('paint-menu')
      .should('be.visible')
      .chooseEntry('Invert Colors');
    cy.paintApp()
      .find('paint-context-menu')
      .find('paint-menu')
      .should('not.exist');
    cy.selectTool('Pencil');
    // Within the box, red turns cyan and white turns black.
    const black = '#'.repeat(12);
    const block = '##cccccc####';
    expectRows(18, 18, [
      black,
      black,
      block,
      block,
      block,
      block,
      black,
      black,
      black,
      black,
    ]);
  });

  /**
   * Sends a move at a pixel of the picture with the given buttons held: a
   * button of -1 changes none, any other tells of its press or release
   * while another button is held, as a browser does. It goes to whatever
   * lies there, the menu of the selection as well.
   */
  function buttonChange(pixel: Pixel, button: number, buttons: number): void {
    cy.picture().then(($canvas) => {
      const rect = $canvas[0].getBoundingClientRect();
      cy.paintApp().pointerAt(
        'move',
        rect.left + pixel[0] + 0.5,
        rect.top + pixel[1] + 0.5,
        { button, buttons },
      );
    });
  }

  const selectionMenu = (): Cypress.Chainable<JQuery> =>
    cy
      .paintApp()
      .find('paint-context-menu[label="Selection"]')
      .find('paint-menu');

  /**
   * Sends a press or a release of the right button on an entry of the
   * selection's menu.
   */
  function rightButtonOnEntry(type: 'down' | 'up', caption: string): void {
    selectionMenu()
      .find('[role^="menuitem"]')
      .filter((_, entry) => entry.children[1]?.textContent?.trim() === caption)
      .children()
      .eq(1)
      .then(($caption) => {
        const element = $caption[0];
        const view = element.ownerDocument.defaultView as Window &
          typeof globalThis;
        const { left, top } = element.getBoundingClientRect();
        element.dispatchEvent(
          new view.PointerEvent(`pointer${type}`, {
            bubbles: true,
            composed: true,
            clientX: left + 4,
            clientY: top + 4,
            button: 2,
            buttons: type === 'down' ? 2 : 0,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
          }),
        );
      });
  }

  /**
   * Opens the selection's menu by a right press inside the box and clicks
   * the left button at the menu's corner while the right one is held.
   */
  function leftClickInMenu(): void {
    selectAroundBlock();
    cy.pointer('down', [22, 22], { button: 'right' });
    selectionMenu().should('be.visible');
    buttonChange([22, 22], 0, 3);
    buttonChange([22, 22], 0, 2);
  }

  it('chooses nothing at the right release after a left click', () => {
    leftClickInMenu();
    rightButtonOnEntry('up', 'Invert Colors');
    selectionMenu().should('be.visible');
    cy.pressKeys('Escape');
    selectionMenu().should('not.exist');
    cy.selectTool('Pencil');
    expectRows(20, 20, BLOCK);
  });

  it('chooses again at the next right click after a left click', () => {
    leftClickInMenu();
    // The right button released off the menu.
    cy.picture().then(($canvas) => {
      const rect = $canvas[0].getBoundingClientRect();
      cy.paintApp().pointerAt('up', rect.left + 5.5, rect.top + 60.5, {
        button: 2,
        buttons: 0,
      });
    });
    selectionMenu().should('be.visible');
    rightButtonOnEntry('down', 'Invert Colors');
    rightButtonOnEntry('up', 'Invert Colors');
    selectionMenu().should('not.exist');
    cy.selectTool('Pencil');
    // Within the box, red turns cyan and white turns black.
    const black = '#'.repeat(12);
    const block = '##cccccc####';
    expectRows(18, 18, [
      ...[black, black],
      ...[block, block, block, block],
      ...[black, black, black, black],
    ]);
  });

  it('keeps the menu of a selection at Esc while the right button is held', () => {
    selectAroundBlock();
    cy.pointer('down', [22, 22], { button: 'right' });
    selectionMenu().should('be.visible');
    // The menu tells at once when it closes; its look follows later.
    cy.paintApp().then(($app) => {
      $app[0].addEventListener('close-context-menu', cy.spy().as('closed'));
    });
    // The menu lies under the pointer now.
    buttonChange([24, 22], -1, 2);
    ['Escape', 'Shift+Escape', 'ArrowDown', 'Enter', 'i'].forEach((keys) =>
      cy.pressKeys(keys),
    );
    cy.get('@closed').should('not.have.been.called');
    selectionMenu().find('.menu-entry.highlighted').should('not.exist');
    cy.picture().then(($canvas) => {
      const rect = $canvas[0].getBoundingClientRect();
      cy.paintApp().pointerAt('up', rect.left + 24.5, rect.top + 22.5, {
        button: 2,
        buttons: 0,
      });
    });
    cy.get('@closed').should('not.have.been.called');
    selectionMenu().should('be.visible');
    cy.pressKeys('Escape');
    cy.get('@closed').should('have.been.calledOnce');
    selectionMenu().should('not.exist');
    cy.paintApp().its('0.drawingContext.selection').should('include', {
      x: 18,
      y: 18,
    });
  });

  it('clears only the pixels inside a free-form selection', () => {
    cy.selectTool('Pencil');
    cy.clickPixel([35, 35]);
    cy.selectTool('Free-Form Select');
    // A triangle around the block, whose box also holds the dot.
    cy.drag([
      [17, 17],
      [30, 17],
      [40, 17],
      [30, 27],
      [17, 40],
      [17, 30],
      [17, 18],
    ]);
    cy.paintApp()
      .its('0.drawingContext.selection.mask')
      .should('not.equal', undefined);
    cy.pressKeys('Delete');
    expectRows(20, 20, NOTHING);
    expectRows(35, 35, ['#']);
  });
  // Measured in Windows 95 Paint: the outline that Esc has left stays while
  // a handle is held and goes at its release; it stays with the menu of the
  // box, and the minus key takes it away.
  it('keeps the outline that Esc has left until a handle is released', () => {
    leaveOutline();
    cy.pointer('down', [37, 23]);
    expectLeftOutline({ x: 18, y: 18, width: 18, height: 10 });
    cy.pointer('up', [37, 23]);
    expectLeftOutline();
  });

  it('keeps the outline that Esc has left with the menu of the box', () => {
    leaveOutline();
    cy.pointer('down', [22, 22], { button: 'right' });
    cy.pointer('up', [22, 22], { button: 'right' });
    cy.paintApp()
      .find('paint-context-menu')
      .find('paint-menu')
      .should('be.visible');
    expectLeftOutline({ x: 18, y: 18, width: 18, height: 10 });
    cy.pressKeys('Escape');
    cy.paintApp()
      .find('paint-context-menu')
      .find('paint-menu')
      .should('not.exist');
    expectLeftOutline({ x: 18, y: 18, width: 18, height: 10 });
    cy.pressKeys('NumpadSubtract');
    expectLeftOutline();
  });

  // Measured in Windows 95 Paint: Del or Cut of a paste that the other
  // button has hidden records no step, so Undo takes back the step before
  // the paste; Paste after Cut gives the box as the key has scaled it.
  (['Clear Selection', 'Cut'] as const).forEach((command) => {
    it(`records no step for ${command} of a paste hidden by the other button`, () => {
      useMemoryClipboard();
      cy.selectTool('Pencil');
      cy.clickPixel([60, 60]);
      selectAroundBlock();
      cy.pressKeys('Ctrl+C');
      cy.pressKeys('Ctrl+V');
      cy.paintApp()
        .its('0.drawingContext.selection')
        .should('include', { x: 0, y: 0, width: 12, height: 10 });
      cy.pointer('down', [13, 5]);
      cy.pointer('move', [18, 5]);
      cy.pressKeys('NumpadAdd');
      pressOtherButton([18, 5]);
      cy.pointer('up', [18, 5]);
      cy.paintApp()
        .its('0.drawingContext.selection')
        .should('include', { hidden: true });
      cy.menu('Edit', command);
      cy.clickPixel([100, 80]);
      cy.pressKeys('Ctrl+Z');
      expectRows(60, 60, ['.']);
      expectRows(20, 20, BLOCK);
      if (command === 'Cut') {
        cy.menu('Edit', 'Paste');
        cy.paintApp()
          .its('0.drawingContext.selection')
          .should('include', { x: 0, y: 0, width: 24, height: 20 });
      }
    });
  });

  // Measured in Windows 95 Paint: the outline that Esc has left stays while
  // a handle is moved and goes at the release; the other button on a handle
  // opens no menu and leaves it until Esc puts the box down.
  it('keeps the outline that Esc has left while a handle is moved', () => {
    leaveOutline();
    cy.pointer('down', [36, 23]);
    cy.pointer('move', [37, 23]);
    expectLeftOutline({ x: 18, y: 18, width: 18, height: 10 });
    cy.pointer('move', [46, 23]);
    expectLeftOutline({ x: 18, y: 18, width: 18, height: 10 });
    cy.pointer('up', [46, 23]);
    expectLeftOutline();
  });

  it('keeps the outline that Esc has left at the other button on a handle', () => {
    leaveOutline();
    cy.pointer('down', [37, 23], { button: 'right' });
    cy.pointer('up', [37, 23], { button: 'right' });
    cy.paintApp()
      .find('paint-context-menu')
      .find('paint-menu')
      .should('not.exist');
    expectLeftOutline({ x: 18, y: 18, width: 18, height: 10 });
    cy.pressKeys('Escape');
    cy.paintApp().should(($app) => {
      const app = $app[0] as unknown as {
        drawingContext: { selection: unknown };
      };
      expect(app.drawingContext.selection).to.be.oneOf([null, undefined]);
    });
  });

  // Touch has no original: the cancel of the pointer that holds the box
  // shows it again; that of another pointer changes nothing.
  it('shows the box again when the pointer that holds it is cancelled', () => {
    selectAroundBlock();
    cy.pointer('down', [22, 22]);
    cy.pressKeys('NumpadAdd');
    const expectHidden = (hidden: boolean): void => {
      cy.paintApp().should(($app) => {
        const { selection } = (
          $app[0] as unknown as {
            drawingContext: { selection?: { hiddenWhileHeld?: boolean } };
          }
        ).drawingContext;
        expect(selection?.hiddenWhileHeld).to.be.oneOf(
          hidden ? [true] : [undefined, false],
        );
      });
    };
    expectHidden(true);
    const cancel = (init: PointerEventInit): void => {
      cy.document().then((page) => {
        const view = page.defaultView as Window & typeof globalThis;
        page.body.dispatchEvent(
          new view.PointerEvent('pointercancel', { bubbles: true, ...init }),
        );
      });
    };
    cancel({ pointerId: 77, pointerType: 'pen' });
    expectHidden(true);
    cancel({ pointerId: 1, pointerType: 'mouse' });
    expectHidden(false);
    cy.pointer('up', [22, 22]);
  });

  // Measured in Windows 95 Paint at True Color: a box stretched by a handle
  // with the transparent option draws only its dark pixels (red, not
  // yellow); with the opaque option it draws every pixel.
  [
    { option: 'transparent', yellow: false },
    { option: 'opaque', yellow: true },
  ].forEach(({ option, yellow }) => {
    it(`stretches a box with the ${option} option, yellow drawn: ${yellow}`, () => {
      cy.chooseColor('#FFFF00', 'right');
      cy.selectTool('Rectangle');
      cy.drag([
        [26, 20],
        [32, 24],
      ]);
      cy.chooseColor('#FFFFFF', 'right');
      cy.selectTool('Select');
      cy.paintApp().find('paint-tool-draw-opaque').find(`li.${option}`).click();
      cy.drag([
        [18, 18],
        [35, 27],
      ]);
      // The bottom handle of the box of 18 by 10 pixels, 10 pixels down: the
      // box becomes 21 pixels high, as a handle stretches it.
      cy.drag([
        [27, 29],
        [27, 34],
        [27, 39],
      ]);
      cy.paintApp()
        .its('0.drawingContext.selection')
        .should('include', { width: 18, height: 21 });
      cy.selectTool('Pencil');
      cy.picture()
        .pixels(18, 18, 18, 21)
        .should((area) => {
          expect(countColor(area, RED)).to.be.greaterThan(0);
          const yellowPixels = countColor(area, '#ffff00');
          if (yellow) {
            expect(yellowPixels).to.be.greaterThan(0);
          } else {
            expect(yellowPixels).to.equal(0);
          }
        });
    });
  });
});
