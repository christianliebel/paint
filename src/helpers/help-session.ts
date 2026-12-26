import type { HelpContent } from '../data/help-topics';
import { type ContentsState, getFirstContentsState } from './help-contents';
import { FIRST_INDEX_STATE, type IndexState } from './help-index';
import { getStoredHelpTab, type HelpTab } from './help-windows';

/**
 * What the help keeps while it runs: from the first of its windows that
 * opens until the last one closes, a "session".
 *
 * Measured in Windows 95 Paint: within a session Help Topics keeps its
 * tab, the books that are open and the selected row; the topic window
 * keeps the topics shown for Back. A new session shows every book closed,
 * the first one selected, the Index tab's field empty, on the tab it showed
 * last (which outlasts the session, see getStoredHelpTab()). Help Topics'
 * size follows the tab it opens on, see openHelpTopics().
 */
export interface HelpSession {
  tab: HelpTab;
  /**
   * Whether the Find tab has shown since Help Topics opened, which makes
   * it larger, see getHelpTopicsSize().
   */
  findShown: boolean;
  contents: ContentsState;
  index: IndexState;
  findText: string;
  /**
   * The words selected in the Find tab's list, or nothing while all are,
   * as they are each time the list changes.
   */
  findWords?: readonly string[];
  /**
   * The topic selected in the Find tab's list of topics, by its index.
   */
  findTopic: number;
  /**
   * The first row that shows of the Find tab's list of topics.
   */
  findTop: number;
  /**
   * The first row that shows of the Find tab's list of words.
   */
  findWordsTop: number;
  /**
   * The row of the Find tab's list of words that has the dotted focus
   * rectangle, which PgDn, PgUp, Home and End move without changing the
   * selection.
   */
  findWordFocus: number;
  history: readonly string[];
}

/**
 * Returns the state of a new session, see HelpSession.
 */
export function createHelpSession(
  content: HelpContent,
  storage?: Storage | null,
): HelpSession {
  const tab = getStoredHelpTab(storage);
  return {
    tab,
    findShown: tab === 'find',
    contents: getFirstContentsState(content),
    index: { ...FIRST_INDEX_STATE },
    findText: '',
    findTopic: 0,
    findTop: 0,
    findWordsTop: 0,
    findWordFocus: 0,
    history: [],
  };
}

/**
 * Notes that Help Topics opens anew in the session: its size follows the
 * tab it opens on.
 *
 * Measured in Windows 95 Paint: at each opening Help Topics is 443 by 443
 * pixels on the Find tab, else 434 by 428, also after the Find tab had
 * shown earlier in the same session.
 */
export function openHelpTopics(session: HelpSession): void {
  session.findShown = session.tab === 'find';
}
