import { HELP_CONTENT } from '../data/help-topics';
import { TEST_HELP } from '../testing/help-content';
import {
  compareHelpText,
  findHelpTopic,
  getPlainText,
  getSortedTopics,
  getTopicLines,
  getTopicPopups,
} from './help-content';

describe('help content', () => {
  it('ships without content', () => {
    expect(HELP_CONTENT).toEqual({ books: [], topics: [] });
  });

  it('gives texts with pop-up terms as plain text', () => {
    expect(getPlainText('Plain')).toBe('Plain');
    expect(
      getPlainText(['Drag the ', { term: 'pointer', popup: ['x'] }, '.']),
    ).toBe('Drag the pointer.');
  });

  it('gives a topic as lines: numbered steps, bullets and headings', () => {
    expect(getTopicLines(TEST_HELP.topics[0])).toEqual([
      'To do the first thing',
      '1 Press the first button.',
      'A detail.',
      '2 Drag the pointer',
      'Tip',
      'A tip.',
    ]);
  });

  it('gives a single step without its number', () => {
    expect(getTopicLines(TEST_HELP.topics[1])).toEqual([
      'Topic 1.2',
      'Do it once.',
    ]);
  });

  it('gives paragraphs, bullets and keys', () => {
    expect(getTopicLines(TEST_HELP.topics[2])).toEqual([
      'Another topic',
      'Color and colour.',
      'First',
      'Second',
      'Ctrl+Z\tUndoes.',
    ]);
  });

  it('gives the explanations of the pop-up terms', () => {
    expect(getTopicPopups(TEST_HELP.topics[0])).toEqual(['Explained.']);
    expect(getTopicPopups(TEST_HELP.topics[2])).toEqual([]);
  });

  it('finds topics by their ids', () => {
    expect(findHelpTopic(TEST_HELP, 't21')?.title).toBe('Topic 2.1');
    expect(findHelpTopic(TEST_HELP, 'none')).toBeUndefined();
  });

  // Measured: Topics Found lists a keyword's topics in alphabetical order.
  it('sorts topics by their titles', () => {
    expect(
      getSortedTopics(TEST_HELP, ['t12', 'loose', 'none', 't13']).map(
        (topic) => topic.title,
      ),
    ).toEqual(['A loose topic', 'Another topic', 'Topic 1.2']);
  });

  // Measured in the Find tab's list of words: a, A, able; color, Color,
  // colored, colors, Colors.
  it('sorts texts without regard to case, small letters first', () => {
    expect(
      ['Colors', 'colored', 'A', 'Color', 'able', 'colors', 'a', 'color'].sort(
        compareHelpText,
      ),
    ).toEqual([
      'a',
      'A',
      'able',
      'color',
      'Color',
      'colored',
      'colors',
      'Colors',
    ]);
    expect(compareHelpText('same', 'same')).toBe(0);
  });
});
