import { isKeptFromApp, keepNextFromApp } from './kept-from-app';

/**
 * Sends an event of the given type to the page and returns it.
 */
function send(page: EventTarget, type: string): Event {
  const event = new Event(type, { cancelable: true });
  page.dispatchEvent(event);
  return event;
}

describe('keepNextFromApp', () => {
  let page: EventTarget;

  beforeEach(() => {
    page = new EventTarget();
  });

  test('leaves events to the application unless it is asked to', () => {
    expect(isKeptFromApp(send(page, 'click'))).toBe(false);
  });

  test.each(['click', 'contextmenu'] as const)(
    'marks the next %s only, and stops nothing',
    (type) => {
      keepNextFromApp(type, page as Window);
      const heard: Event[] = [];
      page.addEventListener(type, (event) => heard.push(event));
      const first = send(page, type);
      const second = send(page, type);

      expect([isKeptFromApp(first), isKeptFromApp(second)]).toEqual([
        true,
        false,
      ]);
      expect(heard).toEqual([first, second]);
      expect(first.defaultPrevented).toBe(false);
    },
  );

  test('marks no event of another type', () => {
    keepNextFromApp('click', page as Window);

    expect(isKeptFromApp(send(page, 'contextmenu'))).toBe(false);
    expect(isKeptFromApp(send(page, 'click'))).toBe(true);
  });

  // The press had no click: the next press gets its own.
  test('lets the next press have its event', () => {
    keepNextFromApp('click', page as Window);
    send(page, 'pointerdown');

    expect(isKeptFromApp(send(page, 'click'))).toBe(false);
  });
});
