import {
  getFocusInApp,
  getKeyPath,
  getOwnKeyPath,
  getPressPlace,
  listenToPagePointer,
} from './app-presses';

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

/**
 * A node of a fake page with a name: an element below the given parent in
 * the given root, or a shadow root of the given host.
 */
function named(
  name: string,
  fields: { parentNode?: Node; root?: object; host?: Node },
): Node {
  return {
    name,
    parentNode: fields.parentNode ?? null,
    host: fields.host,
    getRootNode: () => fields.root ?? {},
  } as unknown as Node;
}

const names = (path: readonly EventTarget[]): string[] =>
  path.map((target) => (target as unknown as { name: string }).name);

describe('the path of a key that the page hears', () => {
  const body = named('body', {});
  const closedHost = named('host', { parentNode: body });
  const closedRoot = named('closed root', { host: closedHost });
  const app = named('app', { parentNode: closedRoot, root: closedRoot });
  const appRoot = named('app root', { host: app });
  const field = named('field', { parentNode: appRoot, root: appRoot });
  const page = [closedHost, body];

  it('leads from the focused element up to the host of a closed root', () => {
    expect(names(getKeyPath(app, page, field))).toEqual([
      'field',
      'app root',
      'app',
      'closed root',
      'host',
      'body',
    ]);
    expect(names(getKeyPath(app, page, app))).toEqual([
      'app',
      'closed root',
      'host',
      'body',
    ]);
  });

  it('stays as it is where the application does not have the focus', () => {
    expect(getKeyPath(app, page, null)).toBe(page);
  });

  it('stays as it is where the page sees where the key goes', () => {
    const path = [field, appRoot, app, closedRoot, closedHost, body];
    expect(getKeyPath(app, path, field)).toBe(path);
    const bare = [body];
    expect(getKeyPath(app, bare, field)).toBe(bare);
  });

  it('stays as it is where the focused element lies elsewhere', () => {
    const other = named('other', { parentNode: named('page', {}) });
    expect(getKeyPath(app, page, other)).toBe(page);
  });
});

describe('the path of a key for an application of its own', () => {
  const body = named('body', {});
  const closedHost = named('host', { parentNode: body });
  const closedRoot = {
    name: 'closed root',
    host: closedHost,
    activeElement: null as unknown,
  };
  const appRoot = {
    name: 'app root',
    host: {},
    activeElement: null as unknown,
  };
  const app = {
    ...named('app', { parentNode: closedRoot as never, root: closedRoot }),
    localName: 'paint-app',
    isConnected: true,
    shadowRoot: appRoot,
  } as unknown as HTMLElement;
  appRoot.host = app;
  const field = named('field', { parentNode: appRoot as never, root: appRoot });
  const part = named('part', { parentNode: appRoot as never, root: appRoot });
  const key = (path: unknown[]) => ({ composedPath: () => path as never });

  beforeEach(() => {
    closedRoot.activeElement = null;
    appRoot.activeElement = null;
  });

  it('leads from the element that has the focus in a closed root', () => {
    closedRoot.activeElement = app;
    appRoot.activeElement = field;
    expect(getFocusInApp(app)).toBe(field);
    expect(names(getOwnKeyPath(part, key([closedHost, body])))).toEqual([
      'field',
      'app root',
      'app',
      'closed root',
      'host',
      'body',
    ]);
  });

  it('leads from the application where it has the focus itself', () => {
    closedRoot.activeElement = app;
    expect(getFocusInApp(app)).toBe(app);
    expect(names(getOwnKeyPath(part, key([closedHost, body])))).toEqual([
      'app',
      'closed root',
      'host',
      'body',
    ]);
  });

  // Another application in the same closed root, or the page beside it.
  it('stays as the page sees it where the application has no focus', () => {
    const path = [closedHost, body];
    expect(getFocusInApp(app)).toBeNull();
    expect(getOwnKeyPath(part, key(path))).toBe(path);
  });

  it('stays as the page sees it without an application', () => {
    const path = [field, body];
    expect(getOwnKeyPath(named('loose', {}), key(path))).toBe(path);
    expect(getOwnKeyPath(undefined, key(path))).toBe(path);
  });
});
