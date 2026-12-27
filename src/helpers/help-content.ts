import type {
  HelpBlock,
  HelpContent,
  HelpStep,
  HelpTerm,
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
        ...(step.more ?? []).map(getPlainText),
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
          ...(step.more ?? []),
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
 * Adds an empty line to the lines that Copy writes, unless the last one is
 * empty already.
 */
function addBlankLine(lines: string[]): void {
  if (lines.length > 0 && lines.at(-1) !== '') {
    lines.push('');
  }
}

/**
 * Adds lines that Copy writes, each with an empty line after it.
 */
function addApart(lines: string[], items: readonly string[]): void {
  for (const item of items) {
    lines.push(item);
    addBlankLine(lines);
  }
}

function getTabbed(text: HelpText): string {
  return `\t${getPlainText(text)}`;
}

/**
 * Adds the lines that Copy writes for a procedure, see getCopiedText().
 */
function addCopiedSteps(lines: string[], steps: readonly HelpStep[]): void {
  steps.forEach((step, index) => {
    if (steps.length === 1) {
      addApart(lines, [step.text, ...(step.more ?? [])].map(getTabbed));
    } else {
      lines.push(
        `${index + 1}\t${getPlainText(step.text)}`,
        ...(step.more ?? []).map(getTabbed),
      );
    }
    addApart(lines, (step.bullets ?? []).map(getTabbed));
    if (index === 0 || index === steps.length - 1) {
      addBlankLine(lines);
    }
  });
}

/**
 * Adds the lines that Copy writes for a block, see getCopiedText().
 */
function addCopiedBlock(lines: string[], block: HelpBlock): void {
  switch (block.kind) {
    case 'paragraph':
      addApart(lines, [getPlainText(block.text)]);
      break;
    case 'steps':
      addCopiedSteps(lines, block.steps);
      break;
    case 'bullets':
      addApart(lines, block.items.map(getTabbed));
      break;
    case 'note':
      addApart(lines, [block.heading, ...block.items.map(getTabbed)]);
      break;
    case 'keys':
      lines.push(...getBlockLines(block));
      addBlankLine(lines);
      break;
  }
}

/**
 * Returns the text that Options > Copy, Ctrl+C and Ctrl+Ins of the topic
 * window put on the clipboard: every line ends with CR LF, and the text
 * ends with one more empty line.
 *
 * Measured in Windows 95 Paint, on four topics: the title on the first
 * line, then an empty line. Several steps as the number, a tab and the
 * step's whole text on one line, an empty line after the FIRST step only
 * (seen on two topics) and after the last; a step's second paragraph as a
 * tab and its text right under it. A single step and its second paragraph
 * as a tab and the text, an empty line after each. A bullet as a tab and
 * its text, without the bullet, an empty line after each; "Tip" or "Tips"
 * on a line of its own, an empty line after it. Pop-up terms as plain
 * words. An inline picture is dropped and the spaces on both sides stay;
 * the content here holds no pictures. A topic with Related Topics ends
 * there with three empty lines and a line of the original's own for its
 * button, which is left out here on purpose.
 * In the help of Windows 95 itself, a paragraph that is no step as a line
 * of its own without a tab, an empty line after it (one reading). Not
 * measured: bullets under a step (as other bullets here) and the list of
 * keys, a form of this application's own (its rows one under the other,
 * an empty line after the last).
 */
export function getCopiedText(topic: HelpTopic): string {
  const lines = [topic.heading ?? topic.title, ''];
  for (const block of topic.body) {
    addCopiedBlock(lines, block);
  }
  return `${lines.join('\r\n')}\r\n`;
}

/**
 * Returns the text that Copy in the menu of a pop-up writes: the pop-up's
 * own text, each paragraph on one line, then an empty line.
 *
 * Measured in Windows 95 Paint: no empty line between the paragraphs, two
 * line breaks at the end. Not built: a pop-up that begins with a label of
 * its own on the same line, which came with three spaces after it (one
 * reading); the content model cannot hold a label in a pop-up.
 */
export function getCopiedPopupText(term: HelpTerm): string {
  return [...term.popup, '', ''].join('\r\n');
}
