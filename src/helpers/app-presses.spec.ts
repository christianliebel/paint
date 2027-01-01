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

/**
 * A fake target of events that keeps the listeners given to it.
 */
function target(fields: object): {
  listeners: Map<string, Listener>;
} & EventTarget {
  const listeners = new Map<string, Listener>();
  return {
    ...fields,
    listeners,
    addEventListener: (type: string, listener: Listener) =>
      listeners.set(type, listener),
    removeEventListener: (type: string) => listeners.delete(type),
  } as unknown as { listeners: Map<string, Listener> } & EventTarget;
}

function pointerEvent(path: unknown[]): PointerEvent {
  return { composedPath: () => path } as unknown as PointerEvent;
}

describe('the events of a pointer anywhere on the page', () => {
  const host = node();
  const app = target({
    localName: 'paint-app',
    isConnected: true,
    getRootNode: () => ({ host }),
  });
  const page = target({});
  const heard: PointerEvent[] = [];
  let stop: () => void;

  beforeEach(() => {
    jest.useFakeTimers();
    heard.length = 0;
    stop = listenToPagePointer(
      app as unknown as Node,
      'pointerup',
      (event) => heard.push(event),
      page as unknown as Window,
    );
  });

  afterEach(() => {
    stop();
    jest.useRealTimers();
  });

  it('hears an event whose path the page sees at once', () => {
    const inApp = pointerEvent([node(app as unknown as Node), app, page]);
    const outside = pointerEvent([page]);
    page.listeners.get('pointerup')?.(inApp);
    page.listeners.get('pointerup')?.(outside);
    expect(heard).toEqual([inApp, outside]);
  });

  // The page sees an event in a closed shadow root only on the root's host.
  it('hears an event in a closed shadow root from the application', () => {
    const event = pointerEvent([host, page]);
    page.listeners.get('pointerup')?.(event);
    expect(heard).toEqual([]);
    app.listeners.get('pointerup')?.(event);
    expect(heard).toEqual([event]);
    jest.runAllTimers();
    expect(heard).toEqual([event]);
  });

  it('hears an event beside the application once it has passed', () => {
    const event = pointerEvent([host, page]);
    page.listeners.get('pointerup')?.(event);
    expect(heard).toEqual([]);
    jest.runAllTimers();
    expect(heard).toEqual([event]);
  });

  it('leaves an event to the page that the page has heard', () => {
    const event = pointerEvent([page]);
    page.listeners.get('pointerup')?.(event);
    app.listeners.get('pointerup')?.(event);
    expect(heard).toEqual([event]);
  });

  it('stops hearing them', () => {
    stop();
    expect(page.listeners.size).toBe(0);
    expect(app.listeners.size).toBe(0);
  });
});
