import { isDialogOpen, showDialog } from './dialog';

/**
 * A document with an application that dialogs are added to, and what was
 * added and removed. Returns the dialogs that have been created.
 */
function createDocument(): { close: (result?: unknown) => void }[] {
  const dialogs: { close: (result?: unknown) => void }[] = [];
  Object.assign(globalThis, {
    document: {
      querySelector: () => ({
        shadowRoot: { appendChild: jest.fn(), removeChild: jest.fn() },
      }),
      createElement: () => {
        const dialog: {
          close: (result?: unknown) => void;
          addEventListener: unknown;
        } = {
          close: () => undefined,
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

describe('isDialogOpen', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'document');
  });

  test('tells that a dialog is shown until it closes', async () => {
    const dialogs = createDocument();
    expect(isDialogOpen()).toBe(false);

    const result = showDialog('paint-dialog-flip-and-rotate');
    expect(isDialogOpen()).toBe(true);

    dialogs[0].close('closed');
    expect(isDialogOpen()).toBe(false);
    await expect(result).resolves.toBe('closed');
  });

  // A dialog can show a message box in front of itself.
  test('counts a dialog that another dialog shows', () => {
    const dialogs = createDocument();
    void showDialog('paint-dialog-about');
    void showDialog('paint-dialog-about');

    dialogs[1].close();
    expect(isDialogOpen()).toBe(true);

    dialogs[0].close();
    expect(isDialogOpen()).toBe(false);
  });
});
