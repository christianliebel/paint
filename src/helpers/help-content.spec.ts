import {
  HELP_CONTENT,
  type HelpStep,
  type HelpTopic,
} from '../data/help-topics';
import { TEST_HELP } from '../testing/help-content';
import {
  compareHelpText,
  findHelpTopic,
  getCopiedPopupText,
  getCopiedText,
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

  // Measured on four topics: the title and an empty line; numbered steps
  // as number, tab and text with an empty line after the first and the
  // last, a step's second paragraph right under it; bullets, a single
  // step's paragraphs and a heading each with an empty line after them;
  // one more empty line at the end (the original's line for Related
  // Topics is left out). Not measured: a paragraph that is no step,
  // bullets under a step, the keys.
  it('gives the text that Copy writes', () => {
    expect(getCopiedText(TEST_HELP.topics[0])).toBe(
      'To do the first thing\r\n\r\n' +
        '1\tPress the first button.\r\n\tA detail.\r\n\r\n' +
        '2\tDrag the pointer\r\n\r\n' +
        'Tip\r\n\r\n\tA tip.\r\n\r\n',
    );
    expect(getCopiedText(TEST_HELP.topics[1])).toBe(
      'Topic 1.2\r\n\r\n\tDo it once.\r\n\r\n',
    );
    expect(getCopiedText(TEST_HELP.topics[2])).toBe(
      'Another topic\r\n\r\nColor and colour.\r\n\r\n' +
        '\tFirst\r\n\r\n\tSecond\r\n\r\nCtrl+Z\tUndoes.\r\n\r\n',
    );
  });

  // Measured: a pop-up's paragraphs one under the other, an empty line at
  // the end.
  it('gives the text that Copy writes for a pop-up', () => {
    expect(
      getCopiedPopupText({ term: 'term', popup: ['First part.', 'Second.'] }),
    ).toBe('First part.\r\nSecond.\r\n\r\n');
  });

  it('writes the steps of a procedure as measured', () => {
    const topic = (steps: HelpStep[]): HelpTopic => ({
      id: 'x',
      title: 'Steps',
      keywords: [],
      body: [{ kind: 'steps', steps }],
    });
    expect(
      getCopiedText(
        topic([
          { text: 'One.' },
          { text: 'Two.' },
          { text: 'Three.' },
          { text: 'Four.', more: ['Four, more.'] },
        ]),
      ),
    ).toBe(
      'Steps\r\n\r\n1\tOne.\r\n\r\n2\tTwo.\r\n3\tThree.\r\n' +
        '4\tFour.\r\n\tFour, more.\r\n\r\n',
    );
    expect(
      getCopiedText(
        topic([
          {
            text: ['Use the ', { term: 'term', popup: ['Explained.'] }, '.'],
            more: ['Second paragraph.'],
          },
        ]),
      ),
    ).toBe('Steps\r\n\r\n\tUse the term.\r\n\r\n\tSecond paragraph.\r\n\r\n');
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
