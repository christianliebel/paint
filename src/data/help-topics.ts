/**
 * The content of Help > Help Topics: the books and topics of its Contents
 * tab, the keywords of its Index tab and the text of each topic, which the
 * Find tab searches and the topic window shows.
 *
 * The application ships it empty: the help's windows and how they work are
 * built, its texts are to be written. Fill HELP_CONTENT below; nothing else
 * has to change. The kinds of blocks follow the structure of Windows 95
 * Paint's own topics (measured: a title, numbered steps or a single step
 * with a triangle, bullets, a bold "Tip", "Tips", "Note", "Notes" or
 * "Caution" with bullets under it, green pop-up terms, and a Related Topics
 * button below a line).
 */

/**
 * A pop-up term inside a text: shown green with a dashed underline in the
 * topic window, a click on it shows its explanation in a small window.
 */
export interface HelpTerm {
  term: string;
  /**
   * The explanation, one string for each paragraph.
   */
  popup: readonly string[];
}

/**
 * A run of text: plain text, or a pop-up term.
 */
export type HelpRun = string | HelpTerm;

/**
 * A text of a topic: a plain string, or runs of text and pop-up terms.
 */
export type HelpText = string | readonly HelpRun[];

/**
 * One step of a procedure, with its further paragraphs and the bullets
 * under it, if it has some.
 */
export interface HelpStep {
  text: HelpText;
  /**
   * Further paragraphs of the step, each under the one before.
   */
  more?: readonly HelpText[];
  bullets?: readonly HelpText[];
}

/**
 * The bold headings of the blocks below the steps.
 */
export type HelpNoteHeading = 'Tip' | 'Tips' | 'Note' | 'Notes' | 'Caution';

/**
 * A row of a list of keys: the keys and what they do.
 */
export interface HelpKeyRow {
  keys: string;
  action: HelpText;
}

/**
 * A block of a topic's text.
 *
 * - `paragraph`: a paragraph of text.
 * - `steps`: a procedure. Several steps are numbered; a single step shows
 *   a triangle instead of its number.
 * - `bullets`: a list with a small square before each entry.
 * - `note`: a bold heading ("Tip", "Notes", ...) with bullets under it.
 * - `keys`: a list of keys and what they do, in two columns.
 */
export type HelpBlock =
  | { kind: 'paragraph'; text: HelpText }
  | { kind: 'steps'; steps: readonly HelpStep[] }
  | { kind: 'bullets'; items: readonly HelpText[] }
  | { kind: 'note'; heading: HelpNoteHeading; items: readonly HelpText[] }
  | { kind: 'keys'; rows: readonly HelpKeyRow[] };

/**
 * A keyword of the Index tab: an entry, or a second-level entry under it
 * (shown indented below the entry, written as "entry, subentry" into the
 * field when it is chosen).
 */
export interface HelpKeyword {
  entry: string;
  subentry?: string;
}

/**
 * A topic.
 */
export interface HelpTopic {
  /**
   * The name by which books and Related Topics name the topic; it never
   * shows.
   */
  id: string;
  /**
   * The title in the lists of the Find tab and of Topics Found.
   */
  title: string;
  /**
   * The bold first line of the topic window; the title unless given.
   */
  heading?: string;
  keywords: readonly HelpKeyword[];
  body: readonly HelpBlock[];
  /**
   * The topics that its Related Topics button offers, by their ids; the
   * topic has no such button without them.
   */
  related?: readonly string[];
}

/**
 * A topic in a book of the Contents tab, with its own caption there if it
 * should not show the topic's title.
 */
export interface HelpContentsTopic {
  topic: string;
  caption?: string;
}

/**
 * A book of the Contents tab, with its topics and books in their order.
 */
export interface HelpBook {
  title: string;
  entries: readonly (HelpBook | HelpContentsTopic)[];
}

/**
 * All of the help: the books of the Contents tab, and every topic, also
 * those that no book holds (the Index, the Find tab and Related Topics
 * reach them).
 */
export interface HelpContent {
  books: readonly HelpBook[];
  topics: readonly HelpTopic[];
}

/**
 * The help's content: empty for now.
 */
export const HELP_CONTENT: HelpContent = {
  books: [],
  topics: [],
};
