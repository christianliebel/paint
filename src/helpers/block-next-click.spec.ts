import {
  blockClickOfLift,
  blockNextClick,
  blockRestOfPress,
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

  // The application's own: a push button that a finger pressed keeps away
  // only the browser's click, not one that a page sends by script.
  test('lets a click from a script through, and goes on', () => {
    const scriptClick = new Event('click', { cancelable: true });
    blockNextClick(
      page as Window,
      (callback) => timers.push(callback),
      (event) => event !== scriptClick,
    );
    page.dispatchEvent(scriptClick);
    expect(scriptClick.defaultPrevented).toBe(false);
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

describe('blockClickOfLift', () => {
  let page: EventTarget;
  let blocks: number;
  const pointer = (type: string, pointerId: number): Event =>
    Object.assign(new Event(type), { pointerId });
  const watch = (pointerId: number | undefined): void =>
    blockClickOfLift(pointerId, () => blocks++, page as Window);

  beforeEach(() => {
    page = new EventTarget();
    blocks = 0;
  });

  // The application's own, seen in the browser: the click of a finger whose
  // button went away comes at its lift, however late.
  test('keeps the click of the lift away, once', () => {
    watch(3);
    page.dispatchEvent(pointer('pointerup', 3));
    expect(blocks).toBe(1);
    page.dispatchEvent(pointer('pointerup', 3));
    expect(blocks).toBe(1);
  });

  test('waits for the lift of that finger only', () => {
    watch(3);
    page.dispatchEvent(pointer('pointerup', 4));
    page.dispatchEvent(pointer('pointercancel', 4));
    expect(blocks).toBe(0);
    page.dispatchEvent(pointer('pointerup', 3));
    expect(blocks).toBe(1);
  });

  test.each(['pointercancel', 'pointerdown'])(
    'ends at %s without keeping anything away',
    (type) => {
      watch(3);
      page.dispatchEvent(pointer(type, type === 'pointerdown' ? 4 : 3));
      page.dispatchEvent(pointer('pointerup', 3));
      expect(blocks).toBe(0);
    },
  );

  test('does nothing without a finger', () => {
    const listen = jest.spyOn(page, 'addEventListener');
    watch(undefined);
    page.dispatchEvent(pointer('pointerup', 0));
    expect(listen).not.toHaveBeenCalled();
    expect(blocks).toBe(0);
  });
});

describe('blockRestOfPress', () => {
  let page: EventTarget;
  const pointer = (type: string, pointerId = 1): boolean => {
    const event = Object.assign(new Event(type, { cancelable: true }), {
      pointerId,
    });
    page.dispatchEvent(event);
    return event.defaultPrevented;
  };
  // Every click sent here counts as the browser's, unless a test says so.
  const block = (): (() => void) =>
    blockRestOfPress(
      1,
      page as Window,
      () => undefined,
      () => true,
    );

  beforeEach(() => {
    page = new EventTarget();
  });

  // The click of a finger's tap goes to what lies under it once the layer
  // that took the press has gone: it must not press a button there.
  test('keeps the release and the click away that follows it', () => {
    block();
    expect(pointer('pointerup')).toBe(true);
    expect(send(page, 'click')).toBe(true);
    expect(send(page, 'click')).toBe(false);
  });

  // The application's own: a click that a page sends by script, which is
  // not the browser's, passes and leaves the watch on.
  test('lets a click from a script through, and goes on', () => {
    const scriptClick = new Event('click', { cancelable: true });
    blockRestOfPress(
      1,
      page as Window,
      () => undefined,
      (event) => event !== scriptClick,
    );
    pointer('pointerup');
    page.dispatchEvent(scriptClick);
    expect(scriptClick.defaultPrevented).toBe(false);
    expect(send(page, 'click')).toBe(true);
  });

  test('takes only a click of the browser by default', () => {
    blockRestOfPress(1, page as Window, () => undefined);
    expect(pointer('pointerup')).toBe(true);
    expect(send(page, 'click')).toBe(false);
    // The browser's own click, which a script cannot send.
    const browserClick = Object.defineProperty(
      new Event('click', { cancelable: true }),
      'isTrusted',
      { value: true },
    );
    page.dispatchEvent(browserClick);
    expect(browserClick.defaultPrevented).toBe(true);
  });

  test('waits for the release of the pointer that pressed', () => {
    block();
    expect(pointer('pointerup', 2)).toBe(false);
    expect(pointer('pointerup')).toBe(true);
  });

  test.each(['pointerdown', 'pointercancel'])(
    'lets the release and the click through after a %s',
    (type) => {
      block();
      pointer(type);
      expect(pointer('pointerup')).toBe(false);
      expect(send(page, 'click')).toBe(false);
    },
  );

  test('keeps the release of its pointer after a press of another one', () => {
    block();
    pointer('pointerdown', 2);
    expect(pointer('pointerup', 2)).toBe(false);
    expect(pointer('pointerup')).toBe(true);
  });

  test('lets the release and the click through once it is ended', () => {
    block()();
    expect(pointer('pointerup')).toBe(false);
    expect(send(page, 'click')).toBe(false);
  });

  test('stops the release from reaching anything else', () => {
    const heard: string[] = [];
    block();
    page.addEventListener('pointerup', () => heard.push('later'));
    pointer('pointerup');
    expect(heard).toEqual([]);
  });

  // The page's listeners are counted here: whatever ends the watch takes
  // all of them away again (those of the click's watch after a release).
  test.each(['pointerup', 'pointercancel', 'pointerdown', 'end'])(
    'leaves no listener behind after the %s',
    (end) => {
      const heard = new Map<string, EventListener>();
      const counting = {
        addEventListener: (type: string, listener: EventListener) => {
          heard.set(type, listener);
        },
        removeEventListener: (type: string, listener: EventListener) => {
          if (heard.get(type) === listener) {
            heard.delete(type);
          }
        },
      } as unknown as Window;
      const timers: (() => void)[] = [];
      const stop = blockRestOfPress(1, counting, (callback) =>
        timers.push(callback),
      );
      expect([...heard.keys()].sort((a, b) => a.localeCompare(b))).toEqual([
        'pointercancel',
        'pointerdown',
        'pointerup',
      ]);
      if (end === 'end') {
        stop();
      } else {
        heard.get(end)?.(
          Object.assign(new Event(end, { cancelable: true }), {
            pointerId: 1,
          }),
        );
      }
      timers.forEach((timer) => timer());
      expect([...heard.keys()]).toEqual([]);
    },
  );
});
