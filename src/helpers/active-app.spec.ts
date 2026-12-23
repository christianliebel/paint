import { type Activity, getNextActivity, NO_ACTIVITY } from './active-app';

type App = 'a' | 'b';

const active = (app: App): Activity<App> => ({
  active: app,
  pageUsedLast: false,
});
const pageUsed: Activity<App> = { pageUsedLast: true };

describe('getNextActivity', () => {
  describe('a press', () => {
    test('in an application makes it the active one', () => {
      expect(
        getNextActivity(NO_ACTIVITY, {
          kind: 'press',
          app: 'a',
          onBody: false,
        }),
      ).toEqual(active('a'));
    });

    test('in another application makes that one the active one', () => {
      expect(
        getNextActivity(active('a'), {
          kind: 'press',
          app: 'b',
          onBody: false,
        }),
      ).toEqual(active('b'));
    });

    test('on an element of the page leaves none active', () => {
      expect(
        getNextActivity(active('a'), { kind: 'press', onBody: false }),
      ).toEqual(pageUsed);
    });

    // A margin of the page around the application, for example.
    test('on the bare page changes nothing', () => {
      expect(
        getNextActivity(active('a'), { kind: 'press', onBody: true }),
      ).toEqual(active('a'));
      expect(
        getNextActivity(pageUsed, { kind: 'press', onBody: true }),
      ).toEqual(pageUsed);
    });
  });

  describe('a move of the focus', () => {
    test('into an application makes it the active one', () => {
      expect(
        getNextActivity(pageUsed, { kind: 'focus', app: 'b', onBody: false }),
      ).toEqual(active('b'));
    });

    test('to an element of the page leaves none active', () => {
      expect(
        getNextActivity(active('a'), { kind: 'focus', onBody: false }),
      ).toEqual(pageUsed);
    });

    // The body itself is no application: an application found counts.
    test('into an application counts also where the body is named', () => {
      expect(
        getNextActivity(pageUsed, { kind: 'focus', app: 'b', onBody: true }),
      ).toEqual(active('b'));
    });

    // As when the element that had the focus is removed.
    test('to the body changes nothing', () => {
      expect(
        getNextActivity(active('a'), { kind: 'focus', onBody: true }),
      ).toEqual(active('a'));
      expect(
        getNextActivity(pageUsed, { kind: 'focus', onBody: true }),
      ).toEqual(pageUsed);
    });
  });

  describe('an application put on the page', () => {
    // The page that holds nothing else, before anything was done.
    test('is active at once on a page that nobody used', () => {
      expect(
        getNextActivity(NO_ACTIVITY, {
          kind: 'connect',
          app: 'a',
          onBody: true,
        }),
      ).toEqual(active('a'));
    });

    test('is not active while another one is', () => {
      expect(
        getNextActivity(active('a'), {
          kind: 'connect',
          app: 'b',
          onBody: true,
        }),
      ).toEqual(active('a'));
    });

    test('is not active after the page itself was used', () => {
      expect(
        getNextActivity(pageUsed, { kind: 'connect', app: 'a', onBody: true }),
      ).toEqual(pageUsed);
    });

    test('is not active while an element of the page has the focus', () => {
      expect(
        getNextActivity(NO_ACTIVITY, {
          kind: 'connect',
          app: 'a',
          onBody: false,
        }),
      ).toEqual(NO_ACTIVITY);
    });

    // An active application taken off the page and put back, the page not
    // used meanwhile: moved to another parent, for example.
    test('is active again when it was put back', () => {
      const off = getNextActivity(active('a'), {
        kind: 'disconnect',
        app: 'a',
      });
      expect(
        getNextActivity(off, { kind: 'connect', app: 'a', onBody: true }),
      ).toEqual(active('a'));
    });
  });

  describe('an application taken off the page', () => {
    test('is no longer active', () => {
      expect(
        getNextActivity(active('a'), { kind: 'disconnect', app: 'a' }),
      ).toEqual({ active: undefined, pageUsedLast: false });
    });

    test('leaves another one active', () => {
      expect(
        getNextActivity(active('a'), { kind: 'disconnect', app: 'b' }),
      ).toEqual(active('a'));
    });
  });
});

/**
 * An application on a page without a browser: it hears events itself, and
 * its shadow root names the element of its own that has the focus.
 */
function createApp() {
  return Object.assign(new EventTarget(), {
    localName: 'paint-app',
    isConnected: true,
    getRootNode: () => ({}),
    shadowRoot: { activeElement: null as unknown },
  });
}

type FakeApp = ReturnType<typeof createApp>;

/**
 * An element of the page that can have the focus.
 */
function createField() {
  return { localName: 'input', getRootNode: () => ({}), blur: jest.fn() };
}

/**
 * The module with a page of its own: a window that hears events, and a
 * document whose body has the focus.
 */
function loadPage() {
  const body = { localName: 'body', getRootNode: () => ({}), blur: jest.fn() };
  const root = { localName: 'html', getRootNode: () => ({}) };
  const page = { activeElement: body as unknown, body, documentElement: root };
  Object.assign(globalThis, { window: new EventTarget(), document: page });
  let module!: typeof import('./active-app');
  jest.isolateModules(() => {
    module = jest.requireActual('./active-app');
  });
  /**
   * Sends an event as the browser does: to the page first, then to the
   * application it happens in, if any.
   */
  const send = (type: string, path: object[], app?: FakeApp) => {
    const event = Object.assign(new Event(type), { composedPath: () => path });
    window.dispatchEvent(event);
    app?.dispatchEvent(event);
  };
  return { module, page, body, root, send };
}

describe('the active application of a page', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'document');
  });

  test('is the first one put on a page whose body has the focus', () => {
    const { module } = loadPage();
    const a = createApp();
    const b = createApp();
    module.connectApp(a as unknown as HTMLElement);
    module.connectApp(b as unknown as HTMLElement);

    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
    expect(module.isActiveApp(b as unknown as Node)).toBe(false);
  });

  test('is none while a field of the page has the focus', () => {
    const { module, page } = loadPage();
    page.activeElement = createField();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);

    expect(module.isActiveApp(a as unknown as Node)).toBe(false);
  });

  test('follows the presses and keeps the bare page out of it', () => {
    const { module, body, send } = loadPage();
    const a = createApp();
    const b = createApp();
    module.connectApp(a as unknown as HTMLElement);
    module.connectApp(b as unknown as HTMLElement);
    const field = createField();

    send('pointerdown', [{}, b], b);
    expect(module.isActiveApp(b as unknown as Node)).toBe(true);
    send('pointerdown', [body]);
    expect(module.isActiveApp(b as unknown as Node)).toBe(true);
    send('pointerdown', [field, body]);
    expect(module.getActiveApp()).toBeUndefined();
    send('focusin', [{}, a], a);
    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
  });

  // A field of the page, or one of another application, would go on
  // getting what is typed.
  test('takes the focus from an element outside of the one pressed', () => {
    const { module, page, send } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);
    const outside = createField();
    page.activeElement = outside;

    send('pointerdown', [{}, a], a);

    expect(outside.blur).toHaveBeenCalled();
  });

  test('leaves the focus of an element of its own', () => {
    const { module, page, send } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);
    const own = createField();
    a.shadowRoot.activeElement = own;
    page.activeElement = a;

    send('pointerdown', [{}, a], a);

    expect(own.blur).not.toHaveBeenCalled();
  });

  // All the page sees of an event in a closed shadow root is its host.
  test('leaves an event in a closed shadow root to the application', () => {
    const { module, body, send } = loadPage();
    const closedHost = { localName: 'div', getRootNode: () => ({}) };
    const a = Object.assign(createApp(), {
      getRootNode: () => ({ host: closedHost }),
    });
    module.connectApp(a as unknown as HTMLElement);
    send('pointerdown', [{ localName: 'input' }, body]);
    expect(module.getActiveApp()).toBeUndefined();

    send('pointerdown', [closedHost, body], a);
    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
    // Elsewhere in the same shadow root.
    send('pointerdown', [closedHost, body]);
    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
  });

  // The picture as large as the screen lies on the page's body.
  test('counts a press on what it shows outside of itself', () => {
    const { module, body, send } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);
    const view = { localName: 'canvas' };
    module.adoptIntoApp(view as Element, a as unknown as Node);

    send('pointerdown', [view, body]);

    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
  });

  test('keeps the bare page out of it at its root element too', () => {
    const { module, root, send } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);

    send('pointerdown', [root]);

    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
  });

  test('tells its listeners only of a change', () => {
    const { module, send } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);
    const listener = jest.fn();
    module.onActiveAppChange(listener);

    send('pointerdown', [{}, a], a);
    send('focusin', [{}, a], a);

    expect(listener).not.toHaveBeenCalled();
  });

  test('no longer tells a listener that unsubscribed', () => {
    const { module } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);
    const listener = jest.fn();
    module.onActiveAppChange(listener)();

    module.disconnectApp(a as unknown as HTMLElement);

    expect(listener).not.toHaveBeenCalled();
  });

  // A page can make the application itself focusable.
  test('leaves the focus of the application itself', () => {
    const { module, page, send } = loadPage();
    const a = Object.assign(createApp(), {
      blur: jest.fn(),
      getRootNode: () => page,
    });
    module.connectApp(a as unknown as HTMLElement);
    page.activeElement = a;

    send('pointerdown', [{}, a], a);

    expect(a.blur).not.toHaveBeenCalled();
  });

  // The document names the host of the shadow root then.
  test('leaves the focus of the application itself in a shadow root', () => {
    const { module, page, send } = loadPage();
    const shadow = { activeElement: null as unknown };
    const a = Object.assign(createApp(), {
      blur: jest.fn(),
      getRootNode: () => shadow,
    });
    shadow.activeElement = a;
    const outer = {
      localName: 'div',
      getRootNode: () => page,
      shadowRoot: shadow,
      blur: jest.fn(),
    };
    page.activeElement = outer;
    module.connectApp(a as unknown as HTMLElement);

    send('pointerdown', [{}, a, outer], a);

    expect([a.blur.mock.calls, outer.blur.mock.calls]).toEqual([[], []]);
  });

  // The page does not hear a focus that moves to an element beside the
  // application in the same shadow root.
  describe('a focus that leaves the application', () => {
    /**
     * Moves the focus out of the first of two applications in the order of
     * a move by the Tab key: the focus leaves, pending work runs while no
     * element has it, then it arrives in the root of the element.
     */
    async function leave(
      relatedTarget: unknown,
      { back = false, arrive = true } = {},
    ) {
      const { module, body, root } = loadPage();
      const a = createApp();
      const b = createApp();
      module.connectApp(a as unknown as HTMLElement);
      module.connectApp(b as unknown as HTMLElement);
      const view = { localName: 'canvas' };
      module.adoptIntoApp(view as Element, a as unknown as Node);
      const shadow = new EventTarget();
      const field = { localName: 'input', getRootNode: () => shadow };
      const listener = jest.fn();
      module.onActiveAppChange(listener);
      const next =
        typeof relatedTarget === 'function'
          ? (relatedTarget as (page: object) => unknown)({
              a,
              b,
              view,
              body,
              root,
              field,
            })
          : relatedTarget;
      a.dispatchEvent(
        Object.assign(new Event('focusout'), { relatedTarget: next }),
      );
      await Promise.resolve();
      const before = module.getActiveApp();
      if (back) {
        a.shadowRoot.activeElement = { localName: 'input' };
      }
      if (arrive) {
        shadow.dispatchEvent(new Event('focusin'));
      }
      return { module, a, b, listener, before, shadow };
    }

    const toField = ({ field }: Record<string, unknown>) => field;

    test('for an element beside it leaves none active', async () => {
      const { module, listener } = await leave(toField);
      expect(module.getActiveApp()).toBeUndefined();
      expect(listener).toHaveBeenCalledWith('focus');
    });

    // Something that closes then would otherwise take the focus back.
    test('changes nothing before the focus arrived', async () => {
      const { module, a, before } = await leave(toField, { arrive: false });
      expect(before).toBe(a);
      expect(module.isActiveApp(a as unknown as Node)).toBe(true);
    });

    test('changes nothing once the focus came back meanwhile', async () => {
      const { module, a, listener } = await leave(toField, { back: true });
      expect(module.isActiveApp(a as unknown as Node)).toBe(true);
      expect(listener).not.toHaveBeenCalled();
    });

    // Each in a shadow root of its own: the first one hears only the host
    // of the other one's root.
    test('leaves the application active that got the focus', async () => {
      const { module, b, shadow } = await leave(toField, { arrive: false });
      b.dispatchEvent(new Event('focusin'));
      shadow.dispatchEvent(new Event('focusin'));
      expect(module.isActiveApp(b as unknown as Node)).toBe(true);
    });

    test('is heard once only', async () => {
      const { module, a, listener, shadow } = await leave(toField);
      a.dispatchEvent(new Event('focusin'));
      listener.mockClear();
      shadow.dispatchEvent(new Event('focusin'));
      expect(module.isActiveApp(a as unknown as Node)).toBe(true);
      expect(listener).not.toHaveBeenCalled();
    });

    // The other application hears its own focus.
    test.each([
      ['inside of it', ({ a }: Record<string, unknown>) => a],
      ['to another application', ({ b }: Record<string, unknown>) => b],
      [
        'to what it shows outside of itself',
        ({ view }: Record<string, unknown>) => view,
      ],
      ['to nothing', null],
      ['to the body', ({ body }: Record<string, unknown>) => body],
      ['to the root element', ({ root }: Record<string, unknown>) => root],
    ])('%s changes nothing', async (_, next) => {
      const { module, a, listener } = await leave(next);
      expect(module.isActiveApp(a as unknown as Node)).toBe(true);
      expect(listener).not.toHaveBeenCalled();
    });

    test('is no longer heard once it is taken off the page', () => {
      const { module } = loadPage();
      const a = createApp();
      const add = jest.spyOn(a, 'addEventListener');
      const remove = jest.spyOn(a, 'removeEventListener');
      module.connectApp(a as unknown as HTMLElement);
      module.disconnectApp(a as unknown as HTMLElement);

      expect(add.mock.calls).toContainEqual([
        'focusout',
        expect.any(Function),
        true,
      ]);
      expect(remove.mock.calls).toEqual(add.mock.calls);
    });
  });

  test('never takes the focus from the body', () => {
    const { module, body, send } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);

    send('pointerdown', [{}, a], a);

    expect(body.blur).not.toHaveBeenCalled();
  });

  // The application lies in an open shadow root of the page.
  test('leaves the focus of an element of its own inside a shadow root', () => {
    const { module, page, send } = loadPage();
    const own = createField();
    const a = createApp();
    a.shadowRoot.activeElement = own;
    const outer = {
      localName: 'div',
      getRootNode: () => ({}),
      shadowRoot: { activeElement: a },
      blur: jest.fn(),
    };
    page.activeElement = outer;
    module.connectApp(a as unknown as HTMLElement);

    send('pointerdown', [{}, a, outer], a);

    expect([own.blur.mock.calls, outer.blur.mock.calls]).toEqual([[], []]);
  });

  test('takes the focus from outside at a press on what it shows outside of itself', () => {
    const { module, page, body, send } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);
    const view = { localName: 'canvas' };
    module.adoptIntoApp(view as Element, a as unknown as Node);
    const outside = createField();
    page.activeElement = outside;

    send('pointerdown', [view, body]);

    expect(outside.blur).toHaveBeenCalled();
  });

  test('takes the focus from outside at a press in a closed shadow root', () => {
    const { module, page, body, send } = loadPage();
    const closedHost = { localName: 'div', getRootNode: () => ({}) };
    const a = Object.assign(createApp(), {
      getRootNode: () => ({ host: closedHost }),
    });
    module.connectApp(a as unknown as HTMLElement);
    const outside = createField();
    page.activeElement = outside;

    send('pointerdown', [closedHost, body], a);

    expect(outside.blur).toHaveBeenCalled();
  });

  test('follows a focus in a closed shadow root', () => {
    const { module, page, body, send } = loadPage();
    const closedHost = { localName: 'div', getRootNode: () => ({}) };
    const a = Object.assign(createApp(), {
      getRootNode: () => ({ host: closedHost }),
    });
    page.activeElement = createField();
    module.connectApp(a as unknown as HTMLElement);

    send('focusin', [closedHost, body], a);

    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
  });

  // Only a press takes the focus; a focus has already moved it.
  test('takes no focus when it gets the focus', () => {
    const { module, page, body, send } = loadPage();
    const a = createApp();
    const view = Object.assign(createField(), { localName: 'canvas' });
    module.adoptIntoApp(view as unknown as Element, a as unknown as Node);
    page.activeElement = createField();
    module.connectApp(a as unknown as HTMLElement);
    page.activeElement = view;

    send('focusin', [view, body]);

    expect(module.isActiveApp(a as unknown as Node)).toBe(true);
    expect(view.blur).not.toHaveBeenCalled();
  });

  test('is none while the active one is no longer on the page', () => {
    const { module } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);

    a.isConnected = false;

    expect(module.getActiveApp()).toBeUndefined();
  });

  test('is none once it is taken off the page', () => {
    const { module } = loadPage();
    const a = createApp();
    module.connectApp(a as unknown as HTMLElement);
    const listener = jest.fn();
    module.onActiveAppChange(listener);

    module.disconnectApp(a as unknown as HTMLElement);

    expect(module.getActiveApp()).toBeUndefined();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith('disconnect');
  });
});
