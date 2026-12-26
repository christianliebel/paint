import type {
  HelpBlock,
  HelpContent,
  HelpText,
  HelpTopic,
} from '../data/help-topics';

/**
 * Returns a text of a topic as plain text, its pop-up terms with their
 * words only.
 */
export function getPlainText(text: HelpText): string {
  return typeof text === 'string'
    ? text
    : text.map((run) => (typeof run === 'string' ? run : run.term)).join('');
}

/**
 * Returns the lines of plain text that a block holds: a numbered step
 * begins with its number, a single step and the entries of a list with
 * none; a list of keys has the keys and what they do on one line, apart by
 * a tab.
 */
function getBlockLines(block: HelpBlock): string[] {
  switch (block.kind) {
    case 'paragraph':
      return [getPlainText(block.text)];
    case 'steps':
      return block.steps.flatMap((step, index) => [
        block.steps.length > 1
          ? `${index + 1} ${getPlainText(step.text)}`
          : getPlainText(step.text),
        ...(step.bullets ?? []).map(getPlainText),
      ]);
    case 'bullets':
      return block.items.map(getPlainText);
    case 'note':
      return [block.heading, ...block.items.map(getPlainText)];
    case 'keys':
      return block.rows.map(
        ({ keys, action }) => `${keys}\t${getPlainText(action)}`,
      );
  }
}

/**
 * Returns a topic as lines of plain text: its heading and the lines of its
 * blocks, see getBlockLines(). The Find tab searches them.
 */
export function getTopicLines(topic: HelpTopic): string[] {
  return [topic.heading ?? topic.title, ...topic.body.flatMap(getBlockLines)];
}

/**
 * Returns the explanations of a topic's pop-up terms, which the Find tab
 * searches as well.
 */
export function getTopicPopups(topic: HelpTopic): string[] {
  const texts: HelpText[] = topic.body.flatMap((block): HelpText[] => {
    switch (block.kind) {
      case 'paragraph':
        return [block.text];
      case 'steps':
        return block.steps.flatMap((step) => [
          step.text,
          ...(step.bullets ?? []),
        ]);
      case 'bullets':
      case 'note':
        return [...block.items];
      case 'keys':
        return block.rows.map((row) => row.action);
    }
  });
  return texts.flatMap((text) =>
    typeof text === 'string'
      ? []
      : text.flatMap((run) => (typeof run === 'string' ? [] : run.popup)),
  );
}

/**
 * Returns the topic of the given id, if the content has one.
 */
export function findHelpTopic(
  content: HelpContent,
  id: string,
): HelpTopic | undefined {
  return content.topics.find((topic) => topic.id === id);
}

/**
 * Returns the topics of the given ids that the content has, sorted by their
 * titles as the lists of the Find tab and of Topics Found show them.
 *
 * Measured in Windows 95 Paint: Topics Found lists the topics of a keyword
 * in alphabetical order, the first one selected; the Find tab lists all
 * topics in alphabetical order.
 */
export function getSortedTopics(
  content: HelpContent,
  ids: readonly string[],
): HelpTopic[] {
  return ids
    .map((id) => findHelpTopic(content, id))
    .filter((topic): topic is HelpTopic => !!topic)
    .sort((a, b) => compareHelpText(a.title, b.title));
}

/**
 * Compares two texts as the lists of the help sort them: without regard to
 * case, and a text in small letters before the same one with capitals.
 *
 * Measured in Windows 95 Paint, in the Find tab's list of words: "a" before
 * "A", then "able"; "color", "Color", "colored", "colors", "Colors".
 */
export function compareHelpText(a: string, b: string): number {
  const lower = a.toLocaleLowerCase().localeCompare(b.toLocaleLowerCase());
  if (lower !== 0) {
    return lower;
  }
  if (a === b) {
    return 0;
  }
  return a > b ? -1 : 1;
}

/**
 * Returns the lines that Copy writes for a block, see getCopiedText(): a
 * numbered step as its number, a tab and its text; a single step, a
 * bullet and an entry of a note as a tab and the text, without a bullet;
 * a list of keys as the keys, a tab and what they do.
 */
function getCopiedLines(block: HelpBlock): string[] {
  const indented = (text: HelpText): string => `\t${getPlainText(text)}`;
  switch (block.kind) {
    case 'paragraph':
      return [getPlainText(block.text)];
    case 'steps':
      return block.steps.flatMap((step, index) => [
        block.steps.length > 1
          ? `${index + 1}\t${getPlainText(step.text)}`
          : indented(step.text),
        ...(step.bullets ?? []).map(indented),
      ]);
    case 'bullets':
      return block.items.map(indented);
    case 'note':
      return [block.heading, ...block.items.map(indented)];
    case 'keys':
      return getBlockLines(block);
  }
}

/**
 * Returns the text that Options > Copy and Ctrl+C of the topic window put
 * on the clipboard.
 *
 * Measured in Windows 95 Paint, on one topic: the title on the first line,
 * then an empty line; a numbered step as its number, a tab and the whole
 * step on one line; a bullet as a tab and its text, without the bullet;
 * the lines end with CR LF, the last one as well. That topic had an empty
 * line after its first step and none between the later ones; here the
 * blocks are apart by one empty line and the lines of one block follow
 * each other, which is not measured, nor are the single step, the note and
 * the list of keys (written as above here).
 */
export function getCopiedText(topic: HelpTopic): string {
  const blocks = topic.body.map((block) => getCopiedLines(block).join('\r\n'));
  return `${[topic.heading ?? topic.title, ...blocks].join('\r\n\r\n')}\r\n`;
}
