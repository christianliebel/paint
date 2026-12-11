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

  // What hears the page is taken away again, however the press ends, and it
  // hears the events on their way down, before the page below can stop them.
  test.each(['contextmenu', 'pointerdown'])(
    'leaves nothing behind on the page after a %s',
    (type) => {
      const heard = new Map<string, EventListenerOrEventListenerObject>();
      const options: unknown[] = [];
      const fakePage = {
        addEventListener: (
          name: string,
          listener: EventListenerOrEventListenerObject,
          option: unknown,
        ) => {
          heard.set(name, listener);
          options.push(option);
        },
        removeEventListener: (
          name: string,
          listener: EventListenerOrEventListenerObject,
          option: unknown,
        ) => {
          if (heard.get(name) === listener) {
            heard.delete(name);
          }
          options.push(option);
        },
      } as unknown as Document;
      blockNextContextMenu(fakePage);
      expect([...heard.keys()].sort((a, b) => a.localeCompare(b))).toEqual([
        'contextmenu',
        'pointerdown',
      ]);

      const event = new Event(type, { cancelable: true });
      (heard.get(type) as EventListener)(event);

      expect(heard.size).toBe(0);
      expect(options).toEqual(
        Array.from({ length: 4 }, () => ({ capture: true })),
      );
    },
  );
});
