import { createElement } from '../testing/app';
import { isDialogOpen, showDialog } from './dialog';

interface FakeDialog {
  close: (result?: unknown) => void;
  isConnected: boolean;
}

/**
 * A document whose dialogs are noted as they are created. A dialog lies on
 * the page while it lies in an application that does.
 */
function createDocument(): FakeDialog[] {
  const dialogs: FakeDialog[] = [];
  created = dialogs;
  Object.assign(globalThis, {
    document: {
      createElement: () => {
        const dialog = {
          parentNode: undefined as
            { host: { isConnected: boolean } } | undefined,
          localName: 'paint-dialog',
          get isConnected(): boolean {
            return !!this.parentNode?.host.isConnected;
          },
          getRootNode(): object {
            return this.parentNode ?? {};
          },
          close: ((): void => undefined) as FakeDialog['close'],
          remove(): void {
            this.parentNode = undefined;
          },
          addEventListener: (
            _type: string,
            listener: (event: unknown) => void,
          ) => {
            dialog.close = (detail) => listener({ detail });
          },
        };
        dialogs.push(dialog);
        return dialog;
      },
    },
  });
  return dialogs;
}

/**
 * The dialogs of the running test: a test that fails leaves none open for
 * the next one.
 */
let created: FakeDialog[] = [];

afterEach(() => {
  created.forEach((dialog) => dialog.close());
  created = [];
  Reflect.deleteProperty(globalThis, 'document');
});

describe('isDialogOpen', () => {
  test('tells that a dialog is shown until it closes', async () => {
    const dialogs = createDocument();
    const app = createElement('paint-app');
    expect(isDialogOpen()).toBe(false);

    const result = showDialog(app.inside('paint-canvas'), 'paint-dialog-about');
    expect(isDialogOpen()).toBe(true);

    dialogs[0].close('closed');
    expect(isDialogOpen()).toBe(false);
    await expect(result).resolves.toBe('closed');
  });

  // Each application of a page is a window of its own.
  test('tells of the dialogs of the application of a given node', () => {
    createDocument();
    const first = createElement('paint-app');
    const second = createElement('paint-app');
    void showDialog(first.inside('paint-canvas'), 'paint-dialog-about');

    expect(isDialogOpen(first.inside('paint-menu-bar'))).toBe(true);
    expect(isDialogOpen(second.inside('paint-menu-bar'))).toBe(false);
    expect(isDialogOpen()).toBe(true);
  });

  // A dialog can show a message box in front of itself.
  test('counts a dialog that another dialog shows', () => {
    const dialogs = createDocument();
    const canvas = createElement('paint-app').inside('paint-canvas');
    void showDialog(canvas, 'paint-dialog-about');
    void showDialog(canvas, 'paint-dialog-about');

    dialogs[1].close();
    expect(isDialogOpen()).toBe(true);

    dialogs[0].close();
    expect(isDialogOpen()).toBe(false);
  });

  // Nothing closes the dialog of an application that was taken off the
  // page, and it must not keep the keys from the others.
  test('forgets the dialog of an application taken off the page', () => {
    const dialogs = createDocument();
    const app = createElement('paint-app');
    void showDialog(app.inside('paint-canvas'), 'paint-dialog-about');

    app.host.isConnected = false;
    expect(isDialogOpen()).toBe(false);
    // Put back, it is shown again.
    app.host.isConnected = true;
    expect(isDialogOpen()).toBe(true);
    dialogs[0].close();
  });
});

describe('showDialog', () => {
  // Two applications on one page: each shows its own dialogs.
  test('shows the dialog in the application of the element that asks', () => {
    const dialogs = createDocument();
    const first = createElement('paint-app');
    const second = createElement('paint-app');

    void showDialog(second.inside('paint-canvas'), 'paint-dialog-about');

    expect(second.host.shadowRoot.appendChild).toHaveBeenCalledWith(dialogs[0]);
    expect(first.host.shadowRoot.appendChild).not.toHaveBeenCalled();
    expect(dialogs[0].isConnected).toBe(true);
    dialogs[0].close();
    expect(dialogs[0].isConnected).toBe(false);
  });

  // Nothing could close a dialog that is not shown: it would keep the keys
  // from the application for good.
  test.each([
    ['outside of every application', false, 'host-element'],
    ['in an application taken off the page', false, 'paint-app'],
  ])(
    'shows nothing and counts nothing %s',
    async (_case, isConnected, localName) => {
      const dialogs = createDocument();
      const host = createElement(localName);
      host.host.isConnected = isConnected;

      const result = showDialog(
        host.inside('paint-canvas'),
        'paint-dialog-about',
      );

      expect(dialogs).toEqual([]);
      expect(host.host.shadowRoot.appendChild).not.toHaveBeenCalled();
      expect(isDialogOpen()).toBe(false);
      await expect(result).resolves.toBeUndefined();
    },
  );
});
