/**
 * Whether the browser takes input of its own from the tests, see
 * trustedClick(): the browsers of the Chromium family, Electron among them,
 * through the DevTools protocol.
 */
export function hasTrustedInput(): boolean {
  return Cypress.isBrowser({ family: 'chromium' });
}

type MouseButton = 'left' | 'right';

/**
 * The buttons that a press of the given button holds.
 */
const HELD: Record<MouseButton, number> = { left: 1, right: 2 };

interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * Returns the middle of the given element in the runner's window, where
 * the browser's own input goes, or the middle of its upper edge, two
 * pixels below it.
 */
function middleOf($element: JQuery<HTMLElement>, nearTop = false): ScreenPoint {
  const frame =
    window.top?.document.querySelector<HTMLIFrameElement>('iframe.aut-iframe');
  const element = $element[0];
  const rect = element.getBoundingClientRect();
  const frameRect = frame?.getBoundingClientRect();
  // The application's frame is scaled to fit the runner's window.
  const scale = frame && frameRect ? frameRect.width / frame.offsetWidth : 1;
  return {
    x: (frameRect?.left ?? 0) + (rect.left + rect.width / 2) * scale,
    y:
      (frameRect?.top ?? 0) +
      (rect.top + (nearTop ? 2 : rect.height / 2)) * scale,
  };
}

/**
 * Sends a command of the DevTools protocol.
 */
function send(command: string, params: object): void {
  cy.then(() =>
    Cypress.automation('remote:debugger:protocol', { command, params }),
  );
}

/**
 * Sends the browser's own event of the mouse at the given point.
 */
function sendMouse(
  type: 'mouseMoved' | 'mousePressed' | 'mouseReleased',
  { x, y }: ScreenPoint,
  button: MouseButton | 'none',
  buttons: number,
): void {
  send('Input.dispatchMouseEvent', {
    type,
    x,
    y,
    button,
    buttons,
    clickCount: type === 'mouseMoved' ? 0 : 1,
  });
}

/**
 * Moves the mouse to the middle of the given element and clicks the given
 * button there with input of the browser itself: its events are trusted,
 * each comes in a task of its own, and the browser decides what lies under
 * the pointer, also through closed shadow roots, and sends the request for
 * its menu with the right button. The press comes long after anything
 * before it, see the pointer command.
 */
export function trustedClick(
  $element: JQuery<HTMLElement>,
  button: MouseButton = 'left',
): void {
  const point = middleOf($element);
  sendMouse('mouseMoved', point, 'none', 0);
  cy.tick(1000, { log: false });
  sendMouse('mousePressed', point, button, HELD[button]);
  cy.tick(20, { log: false });
  sendMouse('mouseReleased', point, button, 0);
}

/**
 * Presses the left button in the middle of the first element, moves the
 * mouse with the button held to the middle of the second one and releases
 * it there, with input of the browser itself, see trustedClick().
 */
export function trustedDrag(
  $from: JQuery<HTMLElement>,
  $to: JQuery<HTMLElement>,
): void {
  const from = middleOf($from);
  const to = middleOf($to);
  sendMouse('mouseMoved', from, 'none', 0);
  cy.tick(1000, { log: false });
  sendMouse('mousePressed', from, 'left', 1);
  cy.tick(20, { log: false });
  sendMouse('mouseMoved', to, 'left', 1);
  cy.tick(20, { log: false });
  sendMouse('mouseReleased', to, 'left', 0);
}

/**
 * Presses the left button in the middle of the given element, or releases
 * it there, with input of the browser itself, see trustedClick(); near its
 * upper edge where asked, see middleOf().
 */
export function trustedButton(
  $element: JQuery<HTMLElement>,
  type: 'press' | 'release',
  nearTop = false,
): void {
  const point = middleOf($element, nearTop);
  if (type === 'press') {
    sendMouse('mouseMoved', point, 'none', 0);
    cy.tick(1000, { log: false });
    sendMouse('mousePressed', point, 'left', 1);
  } else {
    sendMouse('mouseReleased', point, 'left', 0);
  }
}

/**
 * The modifiers of the DevTools protocol.
 */
const MODIFIERS = { alt: 1, ctrl: 2, shift: 8 } as const;

/**
 * Presses and releases a key with input of the browser itself: it goes to
 * the element that has the focus, also in a closed shadow root. Written as
 * the key, its code and the code of older listeners.
 */
export function trustedKey(
  key: string,
  code: string,
  keyCode: number,
  modifiers: readonly (keyof typeof MODIFIERS)[] = [],
): void {
  const held = modifiers.reduce((sum, name) => sum + MODIFIERS[name], 0);
  const params = { key, code, windowsVirtualKeyCode: keyCode };
  send('Input.dispatchKeyEvent', {
    ...params,
    type: 'keyDown',
    modifiers: held,
  });
  send('Input.dispatchKeyEvent', { ...params, type: 'keyUp', modifiers: held });
}

/**
 * Presses and releases the key of a letter with input of the browser
 * itself: the letter goes where the key goes, see trustedKey(), unlike
 * typed text, see trustedType().
 */
export function trustedLetter(letter: string): void {
  const code = `Key${letter.toUpperCase()}`;
  const keyCode = letter.toUpperCase().codePointAt(0) ?? 0;
  const params = { key: letter, code, windowsVirtualKeyCode: keyCode };
  send('Input.dispatchKeyEvent', { ...params, type: 'keyDown', text: letter });
  send('Input.dispatchKeyEvent', { ...params, type: 'keyUp' });
}

/**
 * Types the given text with input of the browser itself into the field
 * that has the focus.
 */
export function trustedType(text: string): void {
  send('Input.insertText', { text });
}
