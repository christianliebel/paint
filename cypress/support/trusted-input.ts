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
  const frame =
    window.top?.document.querySelector<HTMLIFrameElement>('iframe.aut-iframe');
  const element = $element[0];
  const rect = element.getBoundingClientRect();
  const frameRect = frame?.getBoundingClientRect();
  // The application's frame is scaled to fit the runner's window.
  const scale = frame && frameRect ? frameRect.width / frame.offsetWidth : 1;
  const x = (frameRect?.left ?? 0) + (rect.left + rect.width / 2) * scale;
  const y = (frameRect?.top ?? 0) + (rect.top + rect.height / 2) * scale;
  const send = (
    type: string,
    buttons: number,
    pressed: MouseButton | 'none' = button,
  ): void => {
    cy.then(() =>
      Cypress.automation('remote:debugger:protocol', {
        command: 'Input.dispatchMouseEvent',
        params: {
          type,
          x,
          y,
          button: pressed,
          buttons,
          clickCount: type === 'mouseMoved' ? 0 : 1,
        },
      }),
    );
  };
  send('mouseMoved', 0, 'none');
  cy.tick(1000, { log: false });
  send('mousePressed', HELD[button]);
  cy.tick(20, { log: false });
  send('mouseReleased', 0);
}
