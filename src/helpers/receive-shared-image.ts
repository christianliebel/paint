import { openDocument } from './open-document';
import { receiveSharedImage } from './share-target';

/*
 * Opens an image that was shared with the installed application (see
 * share-target.ts). Part of the page, not of the component: the share target
 * is declared by the page's manifest and received by its service worker.
 *
 * The image is opened like a file from File > Open, without a file handle:
 * a picture that was changed is first offered to be saved, and Save asks for
 * a name. In a browser without the API, or when the page is not started by
 * a share, nothing happens.
 */
const app = document.querySelector('paint-app');
if (app) {
  receiveSharedImage(
    app,
    { location, history, caches: 'caches' in window ? caches : undefined },
    async (file, drawingContext) => {
      await openDocument(file, undefined, drawingContext);
    },
  );
}
