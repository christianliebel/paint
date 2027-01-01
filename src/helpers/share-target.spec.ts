import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  getFileHandlerAccept,
  getSharedImageAccept,
  isSharedImage,
  pickSharedImage,
  receiveSharedImage,
  SHARE_TARGET_CACHE,
  SHARE_TARGET_FIELD,
  SHARE_TARGET_HASH,
  SHARE_TARGET_PATH,
  nameSharedImage,
  takeSharedImage,
} from './share-target';
import type { SharePage } from './share-target';
import type { DrawingContext } from '../models/drawing-context';

// The share target is the application's own feature, so nothing here is a
// reading of Windows 95 Paint. Not measured.

const ORIGIN = 'https://paint.example';

/** Cache Storage as far as the share target uses it, keyed by URL. */
class FakeCacheStorage {
  readonly caches = new Map<string, Map<string, Response>>();
  full = false;

  async open(name: string) {
    const entries = this.caches.get(name) ?? new Map<string, Response>();
    this.caches.set(name, entries);
    return {
      put: async (key: string, response: Response) => {
        if (this.full) {
          throw new DOMException(
            'The quota is exceeded.',
            'QuotaExceededError',
          );
        }
        entries.set(new URL(key, ORIGIN).pathname, response);
      },
    };
  }

  async match(key: string, options?: { cacheName?: string }) {
    const name = options?.cacheName ?? '';
    return this.caches.get(name)?.get(new URL(key, ORIGIN).pathname);
  }

  async delete(name: string) {
    return this.caches.delete(name);
  }
}

type FetchListener = (event: {
  request: Request;
  respondWith: (response: Promise<Response>) => void;
}) => void;

/**
 * Runs the service worker's script, with this cache storage as its caches,
 * and returns its fetch listener.
 */
function loadServiceWorker(cacheStorage: FakeCacheStorage): FetchListener {
  let listener: FetchListener | undefined;
  const scope = globalThis as unknown as Record<string, unknown>;
  scope.self = {
    location: new URL('/sw.js', ORIGIN),
    addEventListener: (type: string, callback: FetchListener) => {
      if (type === 'fetch') {
        listener = callback;
      }
    },
  };
  scope.caches = cacheStorage;
  jest.isolateModules(() =>
    jest.requireActual('../../public/share-target-sw.js'),
  );
  if (!listener) {
    throw new Error('The script adds no fetch listener.');
  }

  return listener;
}

/** Gives the request to the service worker: its answer, if it gives one. */
async function fetchFromServiceWorker(
  cacheStorage: FakeCacheStorage,
  request: Request,
): Promise<Response | undefined> {
  let response: Promise<Response> | undefined;
  loadServiceWorker(cacheStorage)({
    request,
    respondWith: (answer) => (response = answer),
  });
  return response;
}

/** The start of a PNG file. */
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function png(name = 'shared.png', type = 'image/png'): File {
  return new File([new Uint8Array(PNG_SIGNATURE)], name, { type });
}

function text(name = 'notes.txt', type = 'text/plain'): File {
  return new File(['hello'], name, { type });
}

function form(...entries: (File | string)[]): FormData {
  const data = new FormData();
  entries.forEach((entry) => data.append(SHARE_TARGET_FIELD, entry));
  return data;
}

function share(body?: FormData, path = SHARE_TARGET_PATH): Request {
  return new Request(new URL(path, ORIGIN), { method: 'POST', body });
}

describe('the image formats', () => {
  const manifest = JSON.parse(
    readFileSync(join(__dirname, '../../public/manifest.webmanifest'), 'utf8'),
  );

  it('are those of the list, with their types and their extensions', () => {
    expect(getSharedImageAccept()).toEqual([
      'image/bmp',
      'image/x-bmp',
      'image/x-ms-bmp',
      'image/jpeg',
      'image/jpg',
      'image/pjpeg',
      'image/gif',
      'image/png',
      'image/x-png',
      'image/webp',
      '.bmp',
      '.dib',
      '.jpg',
      '.jpeg',
      '.jpe',
      '.jfif',
      '.gif',
      '.png',
      '.webp',
    ]);
  });

  it('are the ones the file handler of the manifest declares', () => {
    expect(getFileHandlerAccept()).toEqual({
      'image/bmp': ['.bmp', '.dib'],
      'image/jpeg': ['.jpg', '.jpeg', '.jpe', '.jfif'],
      'image/gif': ['.gif'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    });
    expect(manifest.file_handlers).toHaveLength(1);
    expect(manifest.file_handlers[0].action).toBe('/');
    expect(manifest.file_handlers[0].accept).toEqual(getFileHandlerAccept());
  });

  it('are the ones the manifest declares', () => {
    expect(manifest.share_target.action).toBe(SHARE_TARGET_PATH);
    expect(manifest.share_target.method).toBe('POST');
    expect(manifest.share_target.enctype).toBe('multipart/form-data');
    expect(manifest.share_target.params.files).toEqual([
      { name: SHARE_TARGET_FIELD, accept: getSharedImageAccept() },
    ]);
  });

  // A shared file counts by its first bytes, whatever its name and type.
  it.each([
    ['a PNG file', png('a.png')],
    ['a PNG file named as a text', png('a.txt', 'text/plain')],
    ['a PNG file without a name and a type', png('', '')],
    ['a GIF file', new File(['GIF89a'], 'a.gif', { type: 'image/gif' })],
  ])('take %s', async (_kind, file) => {
    expect(await isSharedImage(file)).toBe(true);
  });

  it.each([
    ['a text', text()],
    ['a text named as a PNG file', text('a.png', 'image/png')],
    ['an empty file', new File([], 'a.png', { type: 'image/png' })],
    [
      'an icon file',
      new File([new Uint8Array([0, 0, 1, 0, 1, 0])], 'a.ico', {
        type: 'image/x-icon',
      }),
    ],
    ['an SVG file', new File(['<svg/>'], 'a.svg', { type: 'image/svg+xml' })],
  ])('do not take %s', async (_kind, file) => {
    expect(await isSharedImage(file)).toBe(false);
  });

  it('do not take a file that cannot be read', async () => {
    const gone = {
      slice: () => ({
        arrayBuffer: () =>
          Promise.reject(new DOMException('Not found', 'NotFoundError')),
      }),
    } as unknown as File;
    expect(await isSharedImage(gone)).toBe(false);
  });
});

describe('pickSharedImage', () => {
  it('takes the first image of several', async () => {
    const first = png('first.jpg', 'image/jpeg');
    const data = form('text', text('a.png', 'image/png'), first, png());
    expect(await pickSharedImage(data)).toBe(first);
  });

  // The file brings the message that it cannot be read when it is opened.
  it('takes the first file of a form without an image', async () => {
    const first = text();
    expect(await pickSharedImage(form('text', first, text('a.png')))).toBe(
      first,
    );
  });

  it('takes nothing from a form without a file', async () => {
    expect(await pickSharedImage(form('text'))).toBeUndefined();
    expect(await pickSharedImage(form())).toBeUndefined();
  });

  it('only reads the field of the manifest', async () => {
    const data = new FormData();
    data.append('file', png());
    expect(await pickSharedImage(data)).toBeUndefined();
  });
});

describe('the service worker', () => {
  it('keeps the shared form and sends the page to the start URL', async () => {
    const cacheStorage = new FakeCacheStorage();
    const response = await fetchFromServiceWorker(
      cacheStorage,
      share(form(png())),
    );

    expect(response?.status).toBe(303);
    expect(response?.headers.get('Location')).toBe(
      `${ORIGIN}/${SHARE_TARGET_HASH}`,
    );
    const kept = await cacheStorage.match(SHARE_TARGET_PATH, {
      cacheName: SHARE_TARGET_CACHE,
    });
    const file = (await kept?.formData())?.get(SHARE_TARGET_FIELD) as File;
    expect([file.name, file.type, file.size]).toEqual([
      'shared.png',
      'image/png',
      8,
    ]);
  });

  it('replaces a share that was not picked up', async () => {
    const cacheStorage = new FakeCacheStorage();
    await fetchFromServiceWorker(cacheStorage, share(form(png('old.png'))));
    await fetchFromServiceWorker(cacheStorage, share(form(png('new.png'))));

    expect((await takeSharedImage(cacheStorage as never))?.name).toBe(
      'new.png',
    );
  });

  it('leaves no older share behind when a share cannot be kept', async () => {
    const cacheStorage = new FakeCacheStorage();
    await fetchFromServiceWorker(cacheStorage, share(form(png('old.png'))));
    cacheStorage.full = true;
    const response = await fetchFromServiceWorker(
      cacheStorage,
      share(form(png('new.png'))),
    );

    expect(response?.status).toBe(303);
    expect(await takeSharedImage(cacheStorage as never)).toBeUndefined();
  });

  it('redirects also when the request has no form', async () => {
    const cacheStorage = new FakeCacheStorage();
    const response = await fetchFromServiceWorker(cacheStorage, share());

    expect(response?.status).toBe(303);
    expect(await takeSharedImage(cacheStorage as never)).toBeUndefined();
  });

  it.each([
    ['a GET request', new Request(new URL(SHARE_TARGET_PATH, ORIGIN))],
    ['a POST to another path', share(form(png()), '/other')],
    ['a POST to a longer path', share(form(png()), `${SHARE_TARGET_PATH}-x`)],
    [
      'a POST to another origin',
      new Request(`https://other.example${SHARE_TARGET_PATH}`, {
        method: 'POST',
        body: form(png()),
      }),
    ],
  ])('leaves %s to the network', async (_, request) => {
    const cacheStorage = new FakeCacheStorage();
    expect(await fetchFromServiceWorker(cacheStorage, request)).toBeUndefined();
    expect(cacheStorage.caches.size).toBe(0);
  });
});

describe('takeSharedImage', () => {
  it('gives the shared image once', async () => {
    const cacheStorage = new FakeCacheStorage();
    await fetchFromServiceWorker(cacheStorage, share(form(png())));

    expect((await takeSharedImage(cacheStorage as never))?.name).toBe(
      'shared.png',
    );
    expect(await takeSharedImage(cacheStorage as never)).toBeUndefined();
    expect(cacheStorage.caches.size).toBe(0);
  });

  it('gives a file without a type by its name', async () => {
    const cacheStorage = new FakeCacheStorage();
    await fetchFromServiceWorker(cacheStorage, share(form(png('a.bmp', ''))));

    expect((await takeSharedImage(cacheStorage as never))?.name).toBe('a.bmp');
  });

  it('gives nothing for a share without an image and removes it', async () => {
    const cacheStorage = new FakeCacheStorage();
    await fetchFromServiceWorker(cacheStorage, share(form('just text')));

    expect(await takeSharedImage(cacheStorage as never)).toBeUndefined();
    expect(cacheStorage.caches.size).toBe(0);
  });

  it('gives nothing for a kept body that is not a form', async () => {
    const cacheStorage = new FakeCacheStorage();
    const cache = await cacheStorage.open(SHARE_TARGET_CACHE);
    await cache.put(SHARE_TARGET_PATH, new Response('not a form'));

    expect(await takeSharedImage(cacheStorage as never)).toBeUndefined();
    expect(cacheStorage.caches.size).toBe(0);
  });
});

describe('receiveSharedImage', () => {
  const drawingContext = {} as DrawingContext;

  /** Lets the cache and the form be read. */
  const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

  async function start(hash: string, ...entries: (File | string)[]) {
    const cacheStorage = new FakeCacheStorage();
    await fetchFromServiceWorker(cacheStorage, share(form(...entries)));
    const app = new EventTarget();
    const actions: ((context: DrawingContext) => Promise<void>)[] = [];
    app.addEventListener('invoke-action', (event) =>
      actions.push((event as CustomEvent).detail),
    );
    const open = jest.fn(async () => undefined);
    const page = {
      location: { hash, pathname: '/', search: '?a=1' },
      history: { state: { at: 1 }, replaceState: jest.fn() },
      caches: cacheStorage as never,
    } satisfies SharePage;
    receiveSharedImage(app, page, open);
    await settle();
    const ready = async () => {
      app.dispatchEvent(new CustomEvent('canvas-ready'));
      await settle();
    };
    return { app, actions, open, page, cacheStorage, ready };
  }

  it('opens the image once the picture is ready, and only once', async () => {
    const { actions, open, page, cacheStorage, ready } = await start(
      SHARE_TARGET_HASH,
      png(),
    );

    expect(page.history.replaceState).toHaveBeenCalledWith(
      { at: 1 },
      '',
      '/?a=1',
    );
    expect(cacheStorage.caches.size).toBe(0);
    expect(actions).toHaveLength(0);

    await ready();
    expect(actions).toHaveLength(1);
    await actions[0](drawingContext);
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'shared.png' }),
      drawingContext,
    );

    await ready();
    expect(actions).toHaveLength(1);
  });

  it('opens a shared file that is no image, which brings the message', async () => {
    const { actions, open, page, cacheStorage, ready } = await start(
      SHARE_TARGET_HASH,
      text(),
    );
    await ready();
    await actions[0](drawingContext);

    expect(open).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'notes.txt' }),
      drawingContext,
    );
    expect(page.history.replaceState).toHaveBeenCalledTimes(1);
    expect(cacheStorage.caches.size).toBe(0);
  });

  it('leaves the page alone with another fragment', async () => {
    const { actions, page, cacheStorage, ready } = await start(
      `${SHARE_TARGET_HASH}-x`,
      png(),
    );
    await ready();

    expect(actions).toHaveLength(0);
    expect(page.history.replaceState).not.toHaveBeenCalled();
    expect(cacheStorage.caches.size).toBe(1);
  });

  it('lets a file that cannot be opened go without an error', async () => {
    const { actions, open, ready } = await start(SHARE_TARGET_HASH, png());
    open.mockRejectedValue(new Error('The file cannot be read.'));
    await ready();

    await expect(actions[0](drawingContext)).resolves.toBeUndefined();
    expect(open).toHaveBeenCalledTimes(1);
  });

  it.each(['match', 'delete'])(
    'opens nothing when the cache cannot be read (%s)',
    async (method) => {
      const rejected: unknown[] = [];
      const onRejection = (reason: unknown) => rejected.push(reason);
      process.on('unhandledRejection', onRejection);
      try {
        const cacheStorage = new FakeCacheStorage();
        await fetchFromServiceWorker(cacheStorage, share(form(png())));
        Object.assign(cacheStorage, {
          [method]: () => Promise.reject(new Error('The cache is gone.')),
        });
        const app = new EventTarget();
        const listener = jest.fn();
        app.addEventListener('invoke-action', listener);
        receiveSharedImage(
          app,
          {
            location: { hash: SHARE_TARGET_HASH, pathname: '/', search: '' },
            history: { state: null, replaceState: jest.fn() },
            caches: cacheStorage as never,
          },
          jest.fn(),
        );
        app.dispatchEvent(new CustomEvent('canvas-ready'));
        await settle();

        expect(listener).not.toHaveBeenCalled();
        expect(rejected).toEqual([]);
      } finally {
        process.off('unhandledRejection', onRejection);
      }
    },
  );

  it('leaves the page alone without the fragment of a share', async () => {
    const { actions, page, cacheStorage, ready } = await start('', png());
    await ready();

    expect(actions).toHaveLength(0);
    expect(page.history.replaceState).not.toHaveBeenCalled();
    expect(cacheStorage.caches.size).toBe(1);
  });

  it('leaves the page alone without Cache Storage', async () => {
    const app = new EventTarget();
    const replaceState = jest.fn();
    const listener = jest.fn();
    app.addEventListener('invoke-action', listener);
    receiveSharedImage(
      app,
      {
        location: { hash: SHARE_TARGET_HASH, pathname: '/', search: '' },
        history: { state: null, replaceState },
      },
      jest.fn(),
    );
    app.dispatchEvent(new CustomEvent('canvas-ready'));
    await settle();

    expect(replaceState).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('a form written by hand', () => {
  /** A share whose single file part has these headers. */
  function shareFile(disposition: string, type?: string): Request {
    const lines = [
      '--B',
      `Content-Disposition: form-data; name="${SHARE_TARGET_FIELD}"; ${disposition}`,
      ...(type === undefined ? [] : [`Content-Type: ${type}`]),
      '',
      'GIF89a',
      '--B--',
      '',
    ];
    return new Request(new URL(SHARE_TARGET_PATH, ORIGIN), {
      method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data; boundary=B' },
      body: lines.join('\r\n'),
    });
  }

  async function taken(request: Request) {
    const cacheStorage = new FakeCacheStorage();
    await fetchFromServiceWorker(cacheStorage, request);
    return takeSharedImage(cacheStorage as never);
  }

  it.each(['IMAGE/PNG', 'image/jpeg; charset=x'])(
    'gives a file of type %s',
    async (type) => {
      expect((await taken(shareFile('filename="a"', type)))?.name).toBe('a');
    },
  );

  it('gives a part without a type by its content', async () => {
    expect((await taken(shareFile('filename="a.txt"')))?.name).toBe('a.txt');
  });

  it('gives a file without a name the name of a new picture', async () => {
    const file = await taken(shareFile('filename=""', 'image/png'));
    expect([file?.name, file?.type, file?.size]).toEqual([
      'untitled',
      'image/png',
      6,
    ]);
  });
});

describe('nameSharedImage', () => {
  it('names a file without a name like a new picture', () => {
    const file = nameSharedImage(png('', 'image/bmp'));
    expect([file.name, file.type, file.size]).toEqual([
      'untitled',
      'image/bmp',
      8,
    ]);
  });

  it('keeps a file with a name as it is', () => {
    const file = png('a.png');
    expect(nameSharedImage(file)).toBe(file);
  });
});
