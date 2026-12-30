import { showDialog } from './dialog';
import { showDialogMessage, showMessageBox, showWarning } from './message-box';

jest.mock('./dialog', () => ({ showDialog: jest.fn() }));

describe('showMessageBox', () => {
  // Two applications on one page: the message box shows in the
  // application of the element that asks.
  test('shows the message box in the application of the given element', () => {
    const owner = { localName: 'paint-canvas' } as unknown as Node;

    void showMessageBox(owner, 'Prompt', 'warning', 'Paint', 'yes-no');

    expect(jest.mocked(showDialog)).toHaveBeenCalledWith(
      owner,
      'paint-dialog-message-box',
      { prompt: 'Prompt', icon: 'warning', title: 'Paint', layout: 'yes-no' },
    );
  });
});

describe('showWarning', () => {
  // Measured in Windows 95 Paint: the messages with OK only have the grey
  // close button and Move only in the menu of their title bar.
  test('shows a warning of Paint with OK only, its close button grey', () => {
    const owner = { localName: 'paint-text-area' } as unknown as Node;

    void showWarning(owner, 'Not enough room to paste text.');

    expect(jest.mocked(showDialog)).toHaveBeenCalledWith(
      owner,
      'paint-dialog-message-box',
      {
        prompt: 'Not enough room to paste text.',
        icon: 'warning',
        title: 'Paint',
        layout: 'ok',
        closeDisabled: true,
      },
    );
  });
});

describe('showDialogMessage', () => {
  // Measured in Windows 95 Paint: the messages of Stretch and Skew are
  // centred on the dialog, which stays open behind them, and their close
  // button is grey.
  test('centres the message on the window of the dialog, its close button grey', () => {
    const window = { localName: 'paint-window' };
    const dialog = {
      localName: 'paint-dialog-stretch-skew',
      shadowRoot: {
        querySelector: (selector: string) =>
          selector === 'paint-window' ? window : null,
      },
    } as unknown as HTMLElement;

    void showDialogMessage(dialog, 'Please enter an integer.');

    expect(jest.mocked(showDialog)).toHaveBeenCalledWith(
      dialog,
      'paint-dialog-message-box',
      {
        prompt: 'Please enter an integer.',
        icon: 'warning',
        title: 'Paint',
        layout: 'ok',
        closeDisabled: true,
        over: window,
      },
    );
  });
});
