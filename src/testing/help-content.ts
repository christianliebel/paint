import type { HelpContent } from '../data/help-topics';

/**
 * Help content made up for the tests, with neutral names: two books, the
 * first with three topics, the second with one topic and a book inside it,
 * and a topic that no book holds.
 */
export const TEST_HELP: HelpContent = {
  books: [
    {
      title: 'Book 1',
      entries: [
        { topic: 't11' },
        { topic: 't12', caption: 'Topic 1.2 in the book' },
        { topic: 't13' },
      ],
    },
    {
      title: 'Book 2',
      entries: [
        { topic: 't21' },
        { title: 'Book 2.2', entries: [{ topic: 't221' }] },
      ],
    },
  ],
  topics: [
    {
      id: 't11',
      title: 'Topic 1.1',
      heading: 'To do the first thing',
      keywords: [{ entry: 'alpha' }, { entry: 'beta', subentry: 'one' }],
      body: [
        {
          kind: 'steps',
          steps: [
            { text: 'Press the first button.', bullets: ['A detail.'] },
            { text: ['Drag the ', { term: 'pointer', popup: ['Explained.'] }] },
          ],
        },
        { kind: 'note', heading: 'Tip', items: ['A tip.'] },
      ],
      related: ['t12', 't21'],
    },
    {
      id: 't12',
      title: 'Topic 1.2',
      keywords: [{ entry: 'alpha' }, { entry: 'Beta', subentry: 'two' }],
      body: [{ kind: 'steps', steps: [{ text: 'Do it once.' }] }],
    },
    {
      id: 't13',
      title: 'Another topic',
      keywords: [{ entry: 'gamma' }],
      body: [
        { kind: 'paragraph', text: 'Color and colour.' },
        { kind: 'bullets', items: ['First', 'Second'] },
        { kind: 'keys', rows: [{ keys: 'Ctrl+Z', action: 'Undoes.' }] },
      ],
    },
    {
      id: 't21',
      title: 'Topic 2.1',
      keywords: [{ entry: 'delta' }],
      body: [],
    },
    {
      id: 't221',
      title: 'Topic 2.2.1',
      keywords: [],
      body: [],
    },
    {
      id: 'loose',
      title: 'A loose topic',
      keywords: [{ entry: 'alpha' }, { entry: 'beta' }],
      body: [{ kind: 'paragraph', text: 'Only the Index finds it.' }],
    },
  ],
};
