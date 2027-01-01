import { getPressPlace, listenToPagePointer } from './app-presses';

/**
 * A node of a fake page: it lies in the shadow root of the given host, or
 * in the document without one.
 */
function node(host?: Node): Node {
  return { getRootNode: () => ({ host }) } as unknown as Node;
}

describe('where a press lies that the page hears', () => {
  const page = node();
  const closedHost = node();
  const outerHost = node();
  const innerHost = node(outerHost);

  it('lies in the application where the path holds it', () => {
    const app = node();
    expect(getPressPlace(app, [node(app), app, page])).toBe('app');
  });

  it('lies outside where the path does not lead to the application', () => {
    const app = node(closedHost);
    expect(getPressPlace(app, [page])).toBe('outside');
    expect(getPressPlace(node(), [page])).toBe('outside');
    expect(getPressPlace(app, [])).toBe('outside');
  });

  // The page sees a press in a closed shadow root only on the root's host.
  it('may lie beside the application in a closed shadow root', () => {
    expect(getPressPlace(node(closedHost), [closedHost, page])).toBe('around');
    expect(getPressPlace(node(innerHost), [outerHost, page])).toBe('around');
    expect(getPressPlace(node(innerHost), [innerHost, page])).toBe('around');
  });

  it('counts only the host that the press landed on', () => {
    expect(getPressPlace(node(closedHost), [page, closedHost])).toBe('outside');
  });
});

type Listener = (event: PointerEvent) => void;

interface FakeTarget extends EventTarget {
  /**
   * The listeners given to the target, by type and phase, such as
   * "pointerup capture".
   */
  listeners: Map<string, Listener>;
}

const key = (type: string, capture: unknown): string =>
  `${type} ${capture === true ? 'capture' : 'bubble'}`;

/**
 * A fake target of events that keeps the listeners given to it.
 */
function target(fields: object): FakeTarget {
  const listeners = new Map<string, Listener>();
  return {
    ...fields,
    listeners,
    addEventListener: (type: string, listener: Listener, capture: unknown) =>
      listeners.set(key(type, capture), listener),
    removeEventListener: (type: string, _: Listener, capture: unknown) =>
      listeners.delete(key(type, capture)),
  } as unknown as FakeTarget;
}

function pointerEvent(path: unknown[]): PointerEvent {
  return { composedPath: () => path } as unknown as PointerEvent;
}

/**
 * Sends the event to the listener that the target has in the capture
 * phase.
 */
function capture(at: FakeTarget, event: PointerEvent): void {
  at.listeners.get(key('pointerup', true))?.(event);
}

describe('the events of a pointer anywhere on the page', () => {
  const host = node();
  const app = target({
    localName: 'paint-app',
    isConnected: true,
    getRootNode: () => ({ host }),
  });
  // A part of the application, in its shadow root.
  const part = node(app as unknown as Node);
  const page = target({});
  const heard: [PointerEvent, boolean][] = [];
  let stop: () => void;

  beforeEach(() => {
    jest.useFakeTimers();
    heard.length = 0;
    stop = listenToPagePointer(
      part,
      'pointerup',
      (event, late) => heard.push([event, late]),
      page as unknown as Window,
    );
  });

  afterEach(() => {
    stop();
    jest.useRealTimers();
  });

  it('hears an event whose path the page sees at once', () => {
    const inApp = pointerEvent([part, app, page]);
    const outside = pointerEvent([page]);
    capture(page, inApp);
    capture(page, outside);
    expect(heard).toEqual([
      [inApp, false],
      [outside, false],
    ]);
  });

  // The page sees an event in a closed shadow root only on the root's host.
  it('hears an event in a closed shadow root from the application', () => {
    const event = pointerEvent([host, page]);
    capture(page, event);
    expect(heard).toEqual([]);
    capture(app, event);
    expect(heard).toEqual([[event, false]]);
    jest.runAllTimers();
    expect(heard).toEqual([[event, false]]);
  });

  it('hears an event beside the application once it has passed', () => {
    const event = pointerEvent([host, page]);
    capture(page, event);
    expect(heard).toEqual([]);
    jest.advanceTimersByTime(1);
    expect(heard).toEqual([[event, true]]);
  });

  it('leaves an event to the page that the page has heard', () => {
    const event = pointerEvent([page]);
    capture(page, event);
    capture(app, event);
    expect(heard).toEqual([[event, false]]);
  });

  it('hears every event at once outside of an application', () => {
    const page2 = target({});
    const alone: PointerEvent[] = [];
    const stopAlone = listenToPagePointer(
      node(),
      'pointerup',
      (event) => alone.push(event),
      page2 as unknown as Window,
    );
    const event = pointerEvent([host, page2]);
    capture(page2, event);
    expect(alone).toEqual([event]);
    stopAlone();
  });

  it('stops hearing them', () => {
    stop();
    expect(page.listeners.size).toBe(0);
    expect(app.listeners.size).toBe(0);
  });
});
