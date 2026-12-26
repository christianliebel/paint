import { CLICK_FOLLOWS_WITHIN } from './block-next-click';
import { swallowClickOf } from './swallow-click';

function pointerEvent(type: string, pointerId: number): Event {
  return Object.assign(new Event(type), { pointerId });
}

/**
 * Sends a click to the target and returns whether it was taken: kept from
 * doing anything and from going further.
 */
function click(target: EventTarget, isTrusted = true): boolean {
  const event = new Event('click', { cancelable: true, bubbles: true });
  Object.defineProperty(event, 'isTrusted', { value: isTrusted });
  let wentOn = false;
  const onBubble = (): void => {
    wentOn = true;
  };
  target.addEventListener('click', onBubble);
  target.dispatchEvent(event);
  target.removeEventListener('click', onBubble);
  return event.defaultPrevented && !wentOn;
}

describe('taking the click of a press', () => {
  let clicks: EventTarget;
  let pointers: EventTarget;
  let timers: { callback: () => void; ms: number }[];
  const setTimer = (callback: () => void, ms: number): void => {
    timers.push({ callback, ms });
  };
  const runTimers = (): void =>
    timers.splice(0).forEach(({ callback }) => callback());

  beforeEach(() => {
    clicks = new EventTarget();
    pointers = new EventTarget();
    timers = [];
  });

  // The mouse and the pen: the click comes right after the release.
  it('takes the click that follows the release at once', () => {
    swallowClickOf({ clicks, pointers }, 1, setTimer);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    expect(click(clicks)).toBe(true);
    expect(click(clicks)).toBe(false);
  });

  // A finger: the click comes a moment after the release.
  it('takes the click that comes after a tick', () => {
    swallowClickOf({ clicks, pointers }, 1, setTimer);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    expect(timers.map(({ ms }) => ms)).toEqual([CLICK_FOLLOWS_WITHIN]);
    expect(click(clicks)).toBe(true);
    runTimers();
    expect(click(clicks)).toBe(false);
  });

  it('takes nothing once the time has run out', () => {
    swallowClickOf({ clicks, pointers }, 1, setTimer);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    runTimers();
    expect(click(clicks)).toBe(false);
  });

  it('takes nothing after the next press or key', () => {
    swallowClickOf({ clicks, pointers }, 1, setTimer);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    pointers.dispatchEvent(pointerEvent('pointerdown', 1));
    expect(click(clicks)).toBe(false);

    swallowClickOf({ clicks, pointers }, 1, setTimer);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    pointers.dispatchEvent(new Event('keydown'));
    expect(click(clicks)).toBe(false);
  });

  it('takes nothing after a cancelled press', () => {
    swallowClickOf({ clicks, pointers }, 7, setTimer);
    pointers.dispatchEvent(pointerEvent('pointercancel', 7));
    expect(click(clicks)).toBe(false);
    pointers.dispatchEvent(pointerEvent('pointerup', 7));
    expect(timers).toEqual([]);
  });

  it('waits for the release of its own pointer', () => {
    swallowClickOf({ clicks, pointers }, 1, setTimer);
    expect(click(clicks)).toBe(false);
    pointers.dispatchEvent(pointerEvent('pointerup', 2));
    pointers.dispatchEvent(pointerEvent('pointercancel', 2));
    expect(click(clicks)).toBe(false);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    expect(click(clicks)).toBe(true);
  });

  it('lets a click sent by script pass', () => {
    swallowClickOf({ clicks, pointers }, 1, setTimer);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    expect(click(clicks, false)).toBe(false);
    expect(click(clicks)).toBe(true);
  });

  it('starts the time once', () => {
    swallowClickOf({ clicks, pointers }, 1, setTimer);
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    expect(timers).toHaveLength(1);
  });

  it('leaves nothing listening once it has ended', () => {
    let listening = 0;
    const counted = new EventTarget();
    const add = counted.addEventListener.bind(counted);
    const remove = counted.removeEventListener.bind(counted);
    counted.addEventListener = (...args) => {
      listening += 1;
      add(...args);
    };
    counted.removeEventListener = (...args) => {
      listening -= 1;
      remove(...args);
    };
    swallowClickOf({ clicks: counted, pointers: counted }, 1, setTimer);
    expect(listening).toBe(5);
    counted.dispatchEvent(pointerEvent('pointercancel', 1));
    expect(listening).toBe(0);
  });

  it('can be ended at once', () => {
    const stop = swallowClickOf({ clicks, pointers }, 1, setTimer);
    stop();
    pointers.dispatchEvent(pointerEvent('pointerup', 1));
    expect(click(clicks)).toBe(false);
    expect(timers).toEqual([]);
  });
});
