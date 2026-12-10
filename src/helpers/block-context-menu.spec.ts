import { blockNextContextMenu } from './block-context-menu';

/**
 * Sends an event of the given type to the page and tells whether something
 * has kept the browser from doing what it does by default.
 */
function send(page: EventTarget, type: string): boolean {
  const event = new Event(type, { cancelable: true });
  page.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('blockNextContextMenu', () => {
  let page: EventTarget;

  beforeEach(() => {
    page = new EventTarget();
  });

  test('leaves the menu of the browser alone unless it is asked to', () => {
    expect(send(page, 'contextmenu')).toBe(false);
  });

  // Some browsers ask for the menu with the press, others with the release:
  // the release in between changes nothing.
  test.each([[['contextmenu']], [['pointerup', 'contextmenu']]])(
    'keeps the menu away that follows the press: %j',
    (events) => {
      blockNextContextMenu(page as Document);

      expect(events.map((type) => send(page, type))).toEqual(
        events.map((type) => type === 'contextmenu'),
      );
    },
  );

  test('keeps only one menu away', () => {
    blockNextContextMenu(page as Document);
    send(page, 'contextmenu');

    expect(send(page, 'contextmenu')).toBe(false);
  });

  // The browser has not asked for the menu of the first press: the next
  // press, in the box for a text for example, gets its menu.
  test('lets the next press have its menu', () => {
    blockNextContextMenu(page as Document);
    send(page, 'pointerdown');

    expect(send(page, 'contextmenu')).toBe(false);
  });
});
