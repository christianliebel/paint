import { showDialog } from './dialog';
import { showMessageBox } from './message-box';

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
