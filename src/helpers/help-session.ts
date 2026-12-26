import type { HelpContent } from '../data/help-topics';
import { type ContentsState, getFirstContentsState } from './help-contents';
import { FIRST_INDEX_STATE, type IndexState } from './help-index';
import { getStoredHelpTab, type HelpTab } from './help-windows';

/**
 * What the help keeps while it runs: from the first of its windows that
 * opens until the last one closes, a "session".
 *
 * Measured in Windows 95 Paint: within a session Help Topics keeps its
 * tab, the books that are open and the selected row, and its larger size
 * once the Find tab was shown; the topic window keeps the topics shown for
 * Back. A new session shows every book closed, the first one selected, the
 * Index tab's field empty, and Help Topics in its first size, on the tab it
 * showed last (which outlasts the session, see getStoredHelpTab()).
 */
export interface HelpSession {
  tab: HelpTab;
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
    // Not measured: a session that opens on the Find tab; the window has
    // the size it takes once the Find tab was shown, see
    // getHelpTopicsSize().
    findShown: tab === 'find',
    contents: getFirstContentsState(content),
    index: { ...FIRST_INDEX_STATE },
    findText: '',
    findTopic: 0,
    findTop: 0,
    history: [],
  };
}
