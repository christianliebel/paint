import {
  blockNextClick,
  CLICK_FOLLOWS_WITHIN,
  followsReleaseWithClick,
} from './block-next-click';

/**
 * Sends an event of the given type to the page and tells whether it was kept
 * away: something stopped it or kept the browser from acting on it.
 */
function send(page: EventTarget, type: string): boolean {
  const event = new Event(type, { cancelable: true });
  page.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('followsReleaseWithClick', () => {
  // The application's own, as seen in the browser: only a finger's release
  // is followed by a click on what lies there by then.
  test.each([
    ['touch', true],
    ['mouse', false],
    ['pen', false],
    ['', false],
  ])('%s: %s', (pointerType, expected) => {
    expect(followsReleaseWithClick(pointerType)).toBe(expected);
  });
});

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

  test('waits for the click for half a second', () => {
    const waits: number[] = [];
    blockNextClick(page as Window, (_callback, ms) => waits.push(ms));
    expect(waits).toEqual([CLICK_FOLLOWS_WITHIN]);
    expect(CLICK_FOLLOWS_WITHIN).toBe(500);
  });

  // The page's listeners are counted here: whatever ends the watch takes
  // all three of them away again, and they hear the events on their way
  // down.
  test.each(['click', 'pointerdown', 'keydown', 'time'])(
    'leaves no listener behind after the %s',
    (end) => {
      const heard = new Map<string, EventListener>();
      const captured: boolean[] = [];
      const counting = {
        addEventListener: (
          type: string,
          listener: EventListener,
          options: AddEventListenerOptions,
        ) => {
          heard.set(type, listener);
          captured.push(options.capture === true);
        },
        removeEventListener: (
          type: string,
          listener: EventListener,
          options: AddEventListenerOptions,
        ) => {
          if (heard.get(type) === listener && options.capture === true) {
            heard.delete(type);
          }
        },
      } as unknown as Window;
      blockNextClick(counting, (callback) => timers.push(callback));
      expect([...heard.keys()].sort((a, b) => a.localeCompare(b))).toEqual([
        'click',
        'keydown',
        'pointerdown',
      ]);
      expect(captured).toEqual([true, true, true]);
      if (end === 'time') {
        timers[0]();
      } else {
        heard.get(end)?.(new Event(end, { cancelable: true }));
      }
      expect([...heard.keys()]).toEqual([]);
    },
  );

  test('stops the click from reaching anything else', () => {
    const heard: string[] = [];
    block();
    page.addEventListener('click', () => heard.push('later'));
    send(page, 'click');
    expect(heard).toEqual([]);
  });
});
