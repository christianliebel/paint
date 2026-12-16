import { blockNextClick } from './block-next-click';

/**
 * Sends an event of the given type to the page and tells whether it was kept
 * away: something stopped it or kept the browser from acting on it.
 */
function send(page: EventTarget, type: string): boolean {
  const event = new Event(type, { cancelable: true });
  page.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('blockNextClick', () => {
  let page: EventTarget;
  let timers: (() => void)[];
  const block = (): void =>
    blockNextClick(page as Window, (callback) => timers.push(callback));

  beforeEach(() => {
    page = new EventTarget();
    timers = [];
  });

  test('leaves clicks alone unless it is asked to', () => {
    expect(send(page, 'click')).toBe(false);
  });

  // The click of a finger follows its release: it must not choose the tool
  // that lies below the menu that has just closed.
  test('keeps the click away that follows the release', () => {
    block();
    expect(send(page, 'click')).toBe(true);
    expect(send(page, 'click')).toBe(false);
  });

  test.each(['pointerdown', 'keydown'])(
    'lets the click through after a %s',
    (type) => {
      block();
      send(page, type);
      expect(send(page, 'click')).toBe(false);
    },
  );

  test('lets the click through once the time has run out', () => {
    block();
    expect(timers).toHaveLength(1);
    timers[0]();
    expect(send(page, 'click')).toBe(false);
  });

  test('stops the click from reaching anything else', () => {
    const heard: string[] = [];
    block();
    page.addEventListener('click', () => heard.push('later'));
    send(page, 'click');
    expect(heard).toEqual([]);
  });
});
