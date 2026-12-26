import { HELP_CONTENT } from '../data/help-topics';
import { TEST_HELP } from '../testing/help-content';
import { createStorage } from '../testing/storage';
import { createHelpSession } from './help-session';
import { HELP_TAB_KEY } from './help-windows';

describe('a help session', () => {
  // Measured: a new session shows the books closed, the first selected,
  // the Index field empty, on the tab shown last.
  it('starts on the tab shown last, everything else anew', () => {
    const storage = createStorage({ [HELP_TAB_KEY]: 'index' });
    expect(createHelpSession(TEST_HELP, storage)).toEqual({
      tab: 'index',
      findShown: false,
      contents: {
        expanded: new Set(),
        selected: '0',
        button: 'Open',
        topicLine: false,
        top: 0,
      },
      index: { text: '', selected: -1, top: 0 },
      findText: '',
      findTopic: 0,
      findTop: 0,
      history: [],
    });
  });

  // Help Topics is wider once the Find tab has shown, see findShown.
  it('knows that the Find tab shows when it starts there', () => {
    const storage = createStorage({ [HELP_TAB_KEY]: 'find' });
    expect(createHelpSession(TEST_HELP, storage).findShown).toBe(true);
  });

  it('starts on Contents with nothing selected without content', () => {
    const session = createHelpSession(HELP_CONTENT, null);
    expect(session.tab).toBe('contents');
    expect(session.contents.selected).toBeUndefined();
  });
});
