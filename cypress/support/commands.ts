import {
  type Legend,
  cssToHex,
  type PixelArea,
  type SymbolPicture,
  readArea,
  symbolRows,
  toSymbols,
} from './pixels';
import { elementAt } from './dom';

/**
 * Where the dev server serves the application, as the workflow starts it.
 */
export const APP_URL = 'http://localhost:5173/';

/**
 * A pixel of the picture, as [x, y].
 */
export type Pixel = [number, number];

export type Button = 'left' | 'right';

export type PointerStep = 'down' | 'move' | 'up';

export interface OpenOptions {
  /**
   * The page to open, relative to the application's page.
   */
  path?: string;
  /**
   * Prepares the page's window before the application's code runs.
   */
  onBeforeLoad?: (win: Cypress.AUTWindow) => void;
}

export interface PointerOptions {
  button?: Button;
  pointerType?: 'mouse' | 'pen';
  shiftKey?: boolean;
  ctrlKey?: boolean;
  /**
   * How many milliseconds of the fake clock pass before the press: by
   * default so many that two presses never form a double click.
   */
  delay?: number;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /**
       * Opens the application's page, or another page of the dev server,
       * with a fake clock for Date and waits until the picture of every
       * application on it is ready.
       */
      openPaint(options?: OpenOptions): Chainable<void>;
      /**
       * Yields the application element, or all of them on a page with more
       * than one: commands within() the box of one act on that one.
       */
      paintApp(): Chainable<JQuery<HTMLElement>>;
      /**
       * Yields the canvas that holds the picture.
       */
      picture(): Chainable<JQuery<HTMLCanvasElement>>;
      /**
       * Chooses a tool by clicking its button in the tool box.
       */
      selectTool(name: string): Chainable<void>;
      /**
       * Chooses a colour of the colour box with the left button (the
       * primary colour) or the right button (the secondary colour).
       */
      chooseColor(color: string, button?: Button): Chainable<void>;
      /**
       * Sends one pointer event to a pixel of the picture: the press, a
       * move with the button held or the release.
       */
      pointer(
        type: PointerStep,
        pixel: Pixel,
        options?: PointerOptions,
      ): Chainable<void>;
      /**
       * Presses a button at the first pixel of the picture, moves the
       * pointer to every further one and releases the button at the last.
       */
      drag(pixels: Pixel[], options?: PointerOptions): Chainable<void>;
      /**
       * Presses a button at a pixel of the picture and releases it there.
       */
      clickPixel(pixel: Pixel, options?: PointerOptions): Chainable<void>;
      /**
       * Presses the left button near the upper left corner of the subject,
       * which must be what the pointer hits there, moves the pointer by the
       * given distance in pixels of the window and releases it.
       */
      dragBy(dx: number, dy: number): Chainable<void>;
      /**
       * Sends one pointer event to whatever lies at the given point of the
       * window, as a real pointer would: a press, which must hit the
       * subject, or a move or a release anywhere. The left button of a
       * mouse by default; `init` changes any of the event's values. Yields
       * the subject.
       */
      pointerAt(
        type: PointerStep,
        x: number,
        y: number,
        init?: PointerEventInit,
      ): Chainable<JQuery>;
      /**
       * Moves a mouse without a held button onto the subject's centre.
       */
      hover(): Chainable<void>;
      /**
       * Opens the entries of the menu bar one after the other by their
       * captions and chooses the last one.
       */
      menu(...captions: string[]): Chainable<void>;
      /**
       * Chooses the entry with the given caption of the subject, an open
       * menu.
       */
      chooseEntry(caption: string): Chainable<void>;
      /**
       * Presses keys and releases them, as "Ctrl+Z", "F4", "Escape", "a",
       * "Shift+Plus" or "NumpadAdd": the modifiers go down first and come up
       * last. A key it does not know is an error.
       */
      pressKeys(keys: string): Chainable<void>;
      /**
       * Yields the pixels of a part of the subject, the picture's canvas,
       * read anew while an assertion after it is retried.
       */
      pixels(
        left: number,
        top: number,
        width: number,
        height: number,
      ): Chainable<PixelArea>;
      /**
       * Yields a part of the subject, the picture's canvas, as rows of
       * symbols by the legend, joined by line breaks, see symbolRows(): the
       * part that the given picture covers.
       */
      symbols(picture: SymbolPicture, legend: Legend): Chainable<string>;
      /**
       * Yields the dialog window with the given caption.
       */
      dialog(caption: string): Chainable<JQuery>;
      /**
       * Clicks the push button of the given subject that shows the text.
       */
      clickButton(text: string): Chainable<void>;
    }
  }
}

/**
 * The application's own drawing state, read for checks that the page does
 * not show, such as the chosen tool or the magnification.
 */
export interface PaintAppElement extends HTMLElement {
  drawingContext: {
    tool: { tooltip: string };
    colors: { primary: string; secondary: string };
    magnifierSize: number;
    canvas: HTMLCanvasElement | null;
    palette: string[];
  };
}

Cypress.Commands.add('openPaint', (options?: OpenOptions) => {
  // The picture follows a pointer at most every 8 milliseconds, by Date. A
  // fake Date makes that independent of how fast the commands run: the
  // pointer commands move the clock on between the events. Timers keep
  // running for real.
  cy.clock(Date.now(), ['Date']);
  cy.visit(APP_URL + (options?.path ?? ''), {
    onBeforeLoad: options?.onBeforeLoad,
  });
  cy.get('paint-app').should(($apps) => {
    $apps.each((_, app) => {
      expect((app as PaintAppElement).drawingContext.canvas?.nodeName).to.equal(
        'CANVAS',
      );
    });
  });
});

Cypress.Commands.add('paintApp', () => cy.get('paint-app'));

Cypress.Commands.add('picture', () =>
  cy.paintApp().find('paint-canvas').find<HTMLCanvasElement>('canvas.main'),
);

Cypress.Commands.add('selectTool', (name: string) => {
  cy.paintApp()
    .find('paint-tool-box')
    .find(`paint-tool[aria-label="${name}"]`)
    .click();
  cy.paintApp().should(($app) => {
    expect(($app[0] as PaintAppElement).drawingContext.tool.tooltip).to.equal(
      name,
    );
  });
});

Cypress.Commands.add(
  'chooseColor',
  (color: string, button: Button = 'left') => {
    cy.paintApp()
      .find('paint-color-box')
      .find('paint-color-picker')
      .filter(
        (_, picker) =>
          cssToHex((picker as unknown as { color: string }).color) ===
          cssToHex(color),
      )
      .first()
      .then(($picker) =>
        button === 'left'
          ? cy.wrap($picker).click()
          : cy.wrap($picker).rightclick(),
      );
    const key = button === 'left' ? 'primary' : 'secondary';
    cy.paintApp().should(($app) => {
      expect(
        cssToHex(($app[0] as PaintAppElement).drawingContext.colors[key]),
      ).to.equal(cssToHex(color));
    });
  },
);

/**
 * Returns whether the given element is the other one or lies inside it,
 * also inside its shadow root.
 */
function isWithin(element: Node | null, container: Node): boolean {
  let node = element;
  while (node && node !== container) {
    node = node.parentNode ?? (node as ShadowRoot).host ?? null;
  }
  return node === container;
}

/**
 * Sends a pointer event of a mouse or a pen to whatever lies under the given
 * point of the window, as a real pointer would, and expects that to be the
 * given element or to lie inside it: an element over it would take the event
 * from it. The event bubbles and leaves the shadow roots.
 */
function dispatchPointerAt(
  expected: Element,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  clientX: number,
  clientY: number,
  options: PointerOptions,
): void {
  const doc = expected.ownerDocument;
  const view = doc.defaultView as Window & typeof globalThis;
  const target = elementAt(doc, clientX, clientY);
  expect(
    isWithin(target, expected),
    `${type} at ${clientX},${clientY} hits ${target?.localName}.${target?.className}`,
  ).to.equal(true);
  const button = options.button === 'right' ? 2 : 0;
  const held = options.button === 'right' ? 2 : 1;
  target?.dispatchEvent(
    new view.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      composed: true,
      clientX,
      clientY,
      // A move holds the button but changes none.
      button: type === 'pointermove' ? -1 : button,
      buttons: type === 'pointerup' ? 0 : held,
      pointerId: 1,
      pointerType: options.pointerType ?? 'mouse',
      isPrimary: true,
      shiftKey: !!options.shiftKey,
      ctrlKey: !!options.ctrlKey,
    }),
  );
}

/**
 * Sends a pointer event at the centre of a pixel of the picture, which must
 * be what the pointer hits there.
 */
function dispatchPointer(
  canvas: HTMLCanvasElement,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  [x, y]: Pixel,
  options: PointerOptions,
): void {
  const rect = canvas.getBoundingClientRect();
  const scale = rect.width / canvas.width;
  dispatchPointerAt(
    canvas,
    type,
    rect.left + (x + 0.5) * scale,
    rect.top + (y + 0.5) * scale,
    options,
  );
}

Cypress.Commands.add(
  'pointer',
  (type: PointerStep, pixel: Pixel, options?: PointerOptions) => {
    // A press comes long after anything before it unless told otherwise,
    // so that two presses never form a double click by chance; every other
    // event comes after the picture's least time between two moves.
    cy.tick(type === 'down' ? (options?.delay ?? 1000) : 20, { log: false });
    cy.picture().then(($canvas) =>
      dispatchPointer($canvas[0], `pointer${type}`, pixel, options ?? {}),
    );
  },
);

Cypress.Commands.add('drag', (pixels: Pixel[], options?: PointerOptions) => {
  cy.pointer('down', pixels[0], options);
  pixels.slice(1).forEach((pixel) => cy.pointer('move', pixel, options));
  cy.pointer('up', pixels[pixels.length - 1], options);
});

Cypress.Commands.add('clickPixel', (pixel: Pixel, options?: PointerOptions) => {
  cy.drag([pixel], options);
});

Cypress.Commands.add(
  'dragBy',
  { prevSubject: 'element' },
  (subject: JQuery, dx: number, dy: number) => {
    const element = subject[0];
    const rect = element.getBoundingClientRect();
    const x = rect.left + Math.min(4, rect.width / 2);
    const y = rect.top + Math.min(4, rect.height / 2);
    const root = element.ownerDocument.documentElement;
    cy.tick(1000, { log: false });
    cy.wrap(null, { log: false }).then(() =>
      dispatchPointerAt(element, 'pointerdown', x, y, {}),
    );
    // Two steps, each after the least time between two moves.
    [0.5, 1].forEach((part) => {
      cy.tick(20, { log: false });
      cy.wrap(null, { log: false }).then(() =>
        dispatchPointerAt(
          root,
          'pointermove',
          x + dx * part,
          y + dy * part,
          {},
        ),
      );
    });
    cy.tick(20, { log: false });
    cy.wrap(null, { log: false }).then(() =>
      dispatchPointerAt(root, 'pointerup', x + dx, y + dy, {}),
    );
  },
);

Cypress.Commands.add(
  'pointerAt',
  { prevSubject: 'element' },
  (
    subject: JQuery,
    type: PointerStep,
    x: number,
    y: number,
    init?: PointerEventInit,
  ) => {
    const element = subject[0];
    const doc = element.ownerDocument;
    const view = doc.defaultView as Window & typeof globalThis;
    // As cy.pointer(): a press long after the last event, never a double
    // click by chance.
    cy.tick(type === 'down' ? 1000 : 20, { log: false });
    cy.wrap(null, { log: false }).then(() => {
      const target = elementAt(doc, x, y);
      if (type === 'down') {
        assert.isTrue(
          isWithin(target, element),
          `press at ${x},${y} hits ${target?.localName}.${target?.className}`,
        );
      }
      target?.dispatchEvent(
        new view.PointerEvent(`pointer${type}`, {
          bubbles: true,
          cancelable: true,
          composed: true,
          clientX: x,
          clientY: y,
          button: type === 'move' ? -1 : 0,
          buttons: type === 'up' ? 0 : 1,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true,
          ...init,
        }),
      );
    });
    return cy.wrap(subject, { log: false });
  },
);

Cypress.Commands.add('hover', { prevSubject: 'element' }, (subject: JQuery) => {
  const element = subject[0];
  const view = element.ownerDocument.defaultView as Window & typeof globalThis;
  const rect = element.getBoundingClientRect();
  const init = {
    composed: true,
    clientX: rect.left + rect.width / 2,
    clientY: rect.top + rect.height / 2,
    pointerId: 1,
    pointerType: 'mouse',
    isPrimary: true,
    buttons: 0,
  };
  // A mouse that arrives over an element: over, enter, then the move.
  element.dispatchEvent(
    new view.PointerEvent('pointerover', { ...init, bubbles: true }),
  );
  element.dispatchEvent(new view.PointerEvent('pointerenter', init));
  element.dispatchEvent(
    new view.PointerEvent('pointermove', { ...init, bubbles: true }),
  );
});

/**
 * Finds the entry of an open menu by its caption: the entry's text without
 * its shortcut and without the entries of a sub menu it holds.
 */
function captionOf(entry: Element): string {
  return (entry.children[1]?.textContent ?? '').trim();
}

/**
 * Returns the title of an item of the menu bar, without the menu it holds.
 */
function titleOf(item: Element): string {
  return [...item.childNodes]
    .filter(
      (node) =>
        node.nodeType === Node.TEXT_NODE ||
        (node.nodeType === Node.ELEMENT_NODE && node.nodeName !== 'PAINT-MENU'),
    )
    .map((node) => node.textContent)
    .join('')
    .trim();
}

Cypress.Commands.add('menu', (...captions: string[]) => {
  const [title, ...entries] = captions;
  cy.paintApp()
    .find('paint-menu-bar')
    .find('li[role="menuitem"]')
    .filter((_, item) => titleOf(item) === title)
    .first()
    .click();
  entries.forEach((caption, level) => {
    cy.paintApp()
      .find('paint-menu-bar')
      .find('paint-menu')
      .filter((_, menu) => (level === 0) !== menu.classList.contains('submenu'))
      .last()
      .chooseEntry(caption);
  });
});

Cypress.Commands.add(
  'chooseEntry',
  { prevSubject: 'element' },
  (menu: JQuery, caption: string) => {
    cy.wrap(menu)
      .find('[role^="menuitem"]')
      .filter((_, entry) => captionOf(entry) === caption)
      .first()
      // The entry itself takes no room: its caption is clicked.
      .children()
      .eq(1)
      .click();
  },
);

/**
 * The keys that pressKeys() knows besides single characters, with their codes
 * and the key codes that older listeners read.
 */
const KEYS: Record<string, { key: string; code: string; keyCode: number }> = {
  ctrl: { key: 'Control', code: 'ControlLeft', keyCode: 17 },
  shift: { key: 'Shift', code: 'ShiftLeft', keyCode: 16 },
  alt: { key: 'Alt', code: 'AltLeft', keyCode: 18 },
  escape: { key: 'Escape', code: 'Escape', keyCode: 27 },
  enter: { key: 'Enter', code: 'Enter', keyCode: 13 },
  delete: { key: 'Delete', code: 'Delete', keyCode: 46 },
  backspace: { key: 'Backspace', code: 'Backspace', keyCode: 8 },
  home: { key: 'Home', code: 'Home', keyCode: 36 },
  tab: { key: 'Tab', code: 'Tab', keyCode: 9 },
  space: { key: ' ', code: 'Space', keyCode: 32 },
  arrowleft: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  arrowup: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
  arrowright: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  arrowdown: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  pageup: { key: 'PageUp', code: 'PageUp', keyCode: 33 },
  pagedown: { key: 'PageDown', code: 'PageDown', keyCode: 34 },
  f1: { key: 'F1', code: 'F1', keyCode: 112 },
  f4: { key: 'F4', code: 'F4', keyCode: 115 },
  f10: { key: 'F10', code: 'F10', keyCode: 121 },
  // The plus and the minus of the main block (a US layout, where the plus
  // is Shift and the key of "=": write it as "Shift+Plus") and of the
  // numeric keypad.
  plus: { key: '+', code: 'Equal', keyCode: 187 },
  minus: { key: '-', code: 'Minus', keyCode: 189 },
  numpadadd: { key: '+', code: 'NumpadAdd', keyCode: 107 },
  numpadsubtract: { key: '-', code: 'NumpadSubtract', keyCode: 109 },
};

function describeKey(name: string): {
  key: string;
  code: string;
  keyCode: number;
} {
  const known = KEYS[name.toLowerCase()];
  if (known) {
    return known;
  }
  if (/^[a-z]$/i.test(name)) {
    const upper = name.toUpperCase();
    return {
      key: name.toLowerCase(),
      code: `Key${upper}`,
      keyCode: upper.codePointAt(0) ?? 0,
    };
  }
  if (/^\d$/.test(name)) {
    return {
      key: name,
      code: `Digit${name}`,
      keyCode: name.codePointAt(0) ?? 0,
    };
  }
  throw new Error(`pressKeys() does not know the key "${name}".`);
}

/**
 * Returns the element a real key goes to: the element with the focus,
 * through the shadow roots, or the body.
 */
function keyTarget(doc: Document): Element {
  let element: Element | null = doc.activeElement;
  while (element?.shadowRoot?.activeElement) {
    element = element.shadowRoot.activeElement;
  }
  return element ?? doc.body;
}

Cypress.Commands.add('pressKeys', (keys: string) => {
  const names = keys.split('+');
  const modifiers = names.slice(0, -1).map((name) => name.toLowerCase());
  const main = names[names.length - 1];
  const sequence = [...modifiers, main];
  cy.document({ log: false }).then((doc) => {
    const view = doc.defaultView as Window & typeof globalThis;
    const held = new Set<string>();
    const send = (type: 'keydown' | 'keyup', name: string): void => {
      const { key, code, keyCode } = describeKey(name);
      const event = new view.KeyboardEvent(type, {
        key,
        code,
        bubbles: true,
        cancelable: true,
        composed: true,
        ctrlKey: held.has('ctrl'),
        shiftKey: held.has('shift'),
        altKey: held.has('alt'),
      });
      Object.defineProperty(event, 'keyCode', { get: () => keyCode });
      Object.defineProperty(event, 'which', { get: () => keyCode });
      keyTarget(doc).dispatchEvent(event);
    };
    sequence.forEach((name) => {
      held.add(name.toLowerCase());
      send('keydown', name);
    });
    [...sequence].reverse().forEach((name) => {
      held.delete(name.toLowerCase());
      send('keyup', name);
    });
  });
  Cypress.log({ name: 'pressKeys', message: keys });
});

Cypress.Commands.addQuery(
  'pixels',
  (left: number, top: number, width: number, height: number) =>
    ($canvas: JQuery<HTMLCanvasElement>) =>
      readArea($canvas[0], left, top, width, height),
);

Cypress.Commands.addQuery(
  'symbols',
  (picture: SymbolPicture, legend: Legend) =>
    ($canvas: JQuery<HTMLCanvasElement>) => {
      const rows = symbolRows(picture).split('\n');
      const area = readArea(
        $canvas[0],
        picture.left,
        picture.top,
        rows[0].length,
        rows.length,
      );
      return toSymbols(area, legend).join('\n');
    },
);

Cypress.Commands.add('dialog', (caption: string) =>
  cy
    .paintApp()
    .find(`paint-window[aria-label="${caption}"]`)
    .should('be.visible'),
);

Cypress.Commands.add(
  'clickButton',
  { prevSubject: 'element' },
  (subject: JQuery, text: string) => {
    cy.wrap(subject)
      .find('paint-button')
      .filter((_, button) => (button.textContent ?? '').trim() === text)
      .first()
      .click();
  },
);
