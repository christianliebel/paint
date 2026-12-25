import { UNTITLED } from '../data/untitled';
import type { DrawingContext } from '../models/drawing-context';

/*
 * The page's side of the Web Share Target API: an image shared with the
 * installed application from the system's share sheet opens as its picture.
 * This is the application's own feature: Windows 95 Paint has nothing like
 * it. The service worker keeps the shared form in Cache Storage and sends
 * the page to the start URL with the fragment #share-target (see
 * public/share-target-sw.js, which repeats these names).
 */

/** The cache in which the service worker keeps the shared form. */
export const SHARE_TARGET_CACHE = 'paint-share-target';

/** The action URL of the manifest's share_target; the form's cache key. */
export const SHARE_TARGET_PATH = '/share-target';

/** The fragment of the start URL after a share. */
export const SHARE_TARGET_HASH = '#share-target';

/** The form field of the shared files, as declared in the manifest. */
export const SHARE_TARGET_FIELD = 'image';

/**
 * The image types a share may bring, with their file extensions: the types
 * that the browser can decode into a picture (the Web Share Target API
 * exists in Chromium-based browsers only) and whose extensions Save As turns
 * into a .png name (getPngFileName). Some types have further names that
 * systems give; these have no extensions of their own. Not taken: SVG,
 * which the browser does not decode into a bitmap here, and TIFF, which it
 * cannot decode. The manifest's share_target declares this same list, both
 * the types and the extensions, as systems describe a file by one or the
 * other.
 */
export const SHARED_IMAGE_TYPES: Readonly<Record<string, readonly string[]>> = {
  'image/png': ['.png'],
  'image/x-png': [],
  'image/apng': ['.apng'],
  'image/jpeg': ['.jpg', '.jpeg', '.jfif'],
  'image/jpg': [],
  'image/pjpeg': [],
  'image/bmp': ['.bmp', '.dib'],
  'image/x-bmp': [],
  'image/x-ms-bmp': [],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'image/avif': ['.avif'],
  'image/x-icon': ['.ico'],
  'image/vnd.microsoft.icon': [],
  'image/ico': [],
  'image/icon': [],
};

/** The accept list of the manifest's share_target: types, then extensions. */
export function getSharedImageAccept(): string[] {
  const types = Object.keys(SHARED_IMAGE_TYPES);
  const extensions = Object.values(SHARED_IMAGE_TYPES).flat();
  return [...types, ...new Set(extensions)];
}

/**
 * Types that say nothing about the file: a form sends a file without a type
 * as application/octet-stream. A file of such a type counts by the extension
 * of its name. Not among them is text/plain, which a part of a form without
 * a type of its own is read as: a text file named .png would pass by its
 * name, only to fail when it is decoded.
 */
const UNKNOWN_TYPES: ReadonlySet<string> = new Set([
  '',
  'application/octet-stream',
]);

/**
 * A shared file is taken by its type, compared without parameters and case;
 * a file whose type says nothing counts by the extension of its name.
 */
export function isSharedImage(file: File): boolean {
  const type = file.type.split(';')[0].trim().toLowerCase();
  if (!UNKNOWN_TYPES.has(type)) {
    return Object.keys(SHARED_IMAGE_TYPES).includes(type);
  }

  const dot = file.name.lastIndexOf('.');
  const extension = dot < 0 ? '' : file.name.slice(dot).toLowerCase();
  return Object.values(SHARED_IMAGE_TYPES).some((extensions) =>
    extensions.includes(extension),
  );
}

/**
 * A shared file without a name is opened under the name of a new picture,
 * so that the title and Save As read as they do for one.
 */
export function nameSharedImage(file: File): File {
  return file.name === ''
    ? new File([file], UNTITLED, { type: file.type })
    : file;
}

/**
 * Of several shared files, the first image is opened, as a picture holds
 * one image; the others are left. A file opened by the file handler is
 * likewise the first of the files.
 */
export function pickSharedImage(form: FormData): File | undefined {
  return form
    .getAll(SHARE_TARGET_FIELD)
    .find(
      (entry): entry is File =>
        typeof entry !== 'string' && isSharedImage(entry),
    );
}

/**
 * Takes the shared form out of the cache and returns its image, if there is
 * one. The cache is removed whatever it holds, so a share is opened once: a
 * reload of the page or a later start finds nothing.
 */
export async function takeSharedImage(
  cacheStorage: CacheStorage,
): Promise<File | undefined> {
  const response = await cacheStorage.match(SHARE_TARGET_PATH, {
    cacheName: SHARE_TARGET_CACHE,
  });
  await cacheStorage.delete(SHARE_TARGET_CACHE);
  if (!response) {
    return undefined;
  }

  try {
    const file = pickSharedImage(await response.formData());
    return file && nameSharedImage(file);
  } catch {
    // A body that is not a form holds no image.
    return undefined;
  }
}

/** What receiveSharedImage needs of the page. */
export interface SharePage {
  readonly location: Pick<Location, 'hash' | 'pathname' | 'search'>;
  readonly history: Pick<History, 'state' | 'replaceState'>;
  /** Missing where the page is not a secure context. */
  readonly caches?: CacheStorage;
}

/**
 * Opens the image of a share in the application, when the page was started
 * by one: its URL has the fragment of a share. The fragment is removed at
 * once, so a reload does not look for the share again, and the shared form
 * is taken out of the cache. When the picture is ready, the image is handed
 * to the application to be opened, once; a share without an image opens
 * nothing. A page that was not started by a share is left as it is.
 */
export function receiveSharedImage(
  app: EventTarget,
  page: SharePage,
  open: (file: File, drawingContext: DrawingContext) => Promise<void>,
): void {
  const { location, history, caches } = page;
  if (location.hash !== SHARE_TARGET_HASH || !caches) {
    return;
  }

  history.replaceState(history.state, '', location.pathname + location.search);

  const image = takeSharedImage(caches).catch(() => undefined);
  app.addEventListener(
    'canvas-ready',
    async () => {
      const file = await image;
      if (!file) {
        return;
      }

      app.dispatchEvent(
        new CustomEvent('invoke-action', {
          detail: (drawingContext: DrawingContext) =>
            // Opening reports a file that cannot be read and decides what
            // is left of the picture (its pixels, not its name, see
            // openDocument()); its failure ends here.
            open(file, drawingContext).catch(() => undefined),
        }),
      );
    },
    { once: true },
  );
}
