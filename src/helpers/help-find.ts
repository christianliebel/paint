import type { HelpContent } from '../data/help-topics';
import { compareHelpText, getTopicLines, getTopicPopups } from './help-content';

/**
 * How long the Find tab waits after the last change of its field before it
 * lists the topics again, in milliseconds.
 *
 * Measured in Windows 95 Paint: the topic count followed the typed words
 * after a short pause; the option "Wait for a pause before searching" was
 * ticked and the setting "When to Search Delay" was 450.
 */
export const FIND_DELAY = 450;

/**
 * How many rows the Find tab's list of words and its list of topics show.
 *
 * Measured in Windows 95 Paint: 7 rows of 13 pixels each.
 */
export const FIND_ROWS = 7;

/**
 * How far PgDn, PgUp and a press in the scroll bar's track move in the
 * Find tab's two lists: as many rows as the list shows.
 *
 * Measured in Windows 95 Paint: 7 rows in both, where the list of words
 * shows 7 whole rows and the list of topics 6 whole rows and a cut one;
 * the Index list and the tree view scroll one row less than they show (16
 * of 17, 14 of 15), which these lists do not follow.
 */
export const FIND_PAGE = 7;

/**
 * The words of the help, each with the topics it is found in.
 */
export type FindWords = ReadonlyMap<string, ReadonlySet<string>>;

/**
 * Splits a text into its words: letters and digits, with an apostrophe
 * inside a word kept.
 */
export function splitWords(text: string): string[] {
  return text.match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) ?? [];
}

/**
 * Returns the words of every topic: its title, its text and the
 * explanations of its pop-up terms, each word with the topics it is in. A
 * word in other letters of case is a word of its own.
 *
 * Measured in Windows 95 Paint: "color" listed 5 words, "color", "Color",
 * "colored", "colors", "Colors".
 */
export function getFindWords(content: HelpContent): FindWords {
  const words = new Map<string, Set<string>>();
  for (const topic of content.topics) {
    const texts = [
      topic.title,
      ...getTopicLines(topic),
      ...getTopicPopups(topic),
    ];
    for (const word of texts.flatMap(splitWords)) {
      const topics = words.get(word) ?? new Set<string>();
      topics.add(topic.id);
      words.set(word, topics);
    }
  }
  return words;
}

/**
 * Returns the words that a typed word stands for, sorted: those that begin
 * with it, whatever the case, or all words for nothing typed.
 *
 * Measured in Windows 95 Paint, with the options "All words, Begin, Auto,
 * Pause": an empty field lists every word; "c" lists the words that begin
 * with c, "color" five words.
 */
export function getMatchingWords(words: FindWords, typed: string): string[] {
  const wanted = typed.toLocaleLowerCase();
  return [...words.keys()]
    .filter((word) => word.toLocaleLowerCase().startsWith(wanted))
    .sort(compareHelpText);
}

/**
 * What the list of words shows for the text of the field: the words that
 * the last typed word stands for, and whether words were typed before it.
 *
 * Measured in Windows 95 Paint: with a second word typed ("color b") the
 * list showed the words that begin with b, each with "..." before it.
 */
export interface FindWordList {
  words: string[];
  continued: boolean;
}

/**
 * Returns the typed words of the field.
 */
function getTypedWords(text: string): string[] {
  return text.split(/\s+/).filter((word) => word !== '');
}

/**
 * Returns the list of words for the text of the field, see FindWordList.
 */
export function getFindWordList(words: FindWords, text: string): FindWordList {
  const typed = getTypedWords(text);
  return {
    words: getMatchingWords(words, typed.at(-1) ?? ''),
    continued: typed.length > 1,
  };
}

/**
 * Returns the topics found, by their ids: those that hold, for every typed
 * word, one of the words it stands for; for the last typed word, or with
 * nothing typed, only those of its words that are selected in the list.
 *
 * Measured in Windows 95 Paint: with nothing typed every topic is found
 * (47), with "color" 19, with "color b" the same 19; all words of the list
 * are selected when it changes; with some words selected, with or without
 * a typed word, the topics that hold any of them; a typed word that no
 * word begins with finds no topic.
 */
export function findTopics(
  content: HelpContent,
  words: FindWords,
  text: string,
  selectedWords: readonly string[],
): string[] {
  const typed = getTypedWords(text);
  const lists =
    typed.length === 0
      ? [selectedWords]
      : typed.map((word, index) =>
          index === typed.length - 1
            ? selectedWords
            : getMatchingWords(words, word),
        );
  return content.topics
    .filter((topic) =>
      lists.every((list) =>
        list.some((word) => words.get(word)?.has(topic.id)),
      ),
    )
    .map((topic) => topic.id);
}

/**
 * How a press chooses in the Find tab's list of words: that word only, that
 * word added or taken away, or the rows from the focused one to it given
 * the focused row's state.
 */
export type FindWordPress = 'only' | 'toggle' | 'range';

/**
 * Returns the words selected after a press on a row of the list of words,
 * in the order of the list.
 *
 * Measured in Windows 95 Paint: a click and Space select only that word,
 * a click with Ctrl and Ctrl+Space add or take it away. A click with
 * Shift, one with Ctrl and Shift, and Shift+Down or Shift+Up give every
 * row from the focused one (as it was before) to the target the focused
 * row's own state: selected if it was selected, else not selected; the
 * rows outside keep theirs. After a click or Space the focus is on that
 * row, after a plain arrow on the row it moved to.
 */
export function pressFindWord(
  words: readonly string[],
  selected: readonly string[],
  {
    row,
    focused,
    press,
  }: { row: number; focused: number; press: FindWordPress },
): string[] {
  const word = words[row];
  const chosen = new Set(press === 'only' ? [] : selected);
  if (press === 'range') {
    const anchor = Math.max(focused, 0);
    const keep = chosen.has(words[anchor]);
    const range = words.slice(Math.min(anchor, row), Math.max(anchor, row) + 1);
    for (const candidate of range) {
      if (keep) {
        chosen.add(candidate);
      } else {
        chosen.delete(candidate);
      }
    }
  } else if (press === 'toggle' && chosen.has(word)) {
    chosen.delete(word);
  } else {
    chosen.add(word);
  }
  return words.filter((candidate) => chosen.has(candidate));
}

/**
 * Returns the text of the field's status line for the number of topics
 * found. Measured in Windows 95 Paint: "47 Topics Found", and "1 Topics
 * Found" for one, "0 Topics Found" for none.
 */
export function getFoundText(count: number): string {
  return `${count} Topics Found`;
}
