// A module of its own: its names do not meet those of the other specs.
export {};

const HELP_TOPICS = 'Help Topics: Paint Help';

/**
 * Help content made up for these tests: one book of three topics, the
 * first with a pop-up term, the second long enough to scroll.
 */
const CONTENT = {
  books: [
    {
      title: 'Book 1',
      entries: [{ topic: 't0' }, { topic: 't1' }, { topic: 't2' }],
    },
  ],
  topics: [
    {
      id: 't0',
      title: 'Topic 0',
      keywords: [{ entry: 'zero' }],
      body: [
        {
          kind: 'paragraph',
          text: ['See ', { term: 'one', popup: ['First.'] }, '.'],
        },
      ],
    },
    {
      id: 't1',
      title: 'Topic 1',
      keywords: [{ entry: 'one' }],
      body: [
        {
          kind: 'paragraph',
          text: Array.from({ length: 300 }, (_, index) => `w${index}`).join(
            ' ',
          ),
        },
      ],
    },
    {
      id: 't2',
      title: 'Topic 2',
      keywords: [{ entry: 'two' }],
      body: [{ kind: 'paragraph', text: 'Short.' }],
    },
  ],
};

const helpTopics = () => cy.paintApp().find('paint-dialog-help-topics');

const topicWindow = () =>
  cy.paintApp().find('paint-dialog-help-topic:not(.print-only)');

/**
 * Yields the frame of a help window: the window element in its shadow root.
 */
const frameOf = (owner: () => Cypress.Chainable<JQuery<HTMLElement>>) =>
  owner().then(($owner) =>
    cy.wrap($owner[0].shadowRoot?.querySelector('paint-window') as HTMLElement),
  );

const boxOf = (owner: () => Cypress.Chainable<JQuery<HTMLElement>>) =>
  frameOf(owner).then(($frame) => {
    const { left, top, width, height } = $frame[0].getBoundingClientRect();
    return { left, top, width, height };
  });

/**
 * Sends a pointer event of the given kind at a place, on the given element
 * or the page.
 */
const pointAt = (
  target: Element,
  type: string,
  x: number,
  y: number,
  buttons = 1,
) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      button: type === 'pointermove' ? -1 : 0,
      buttons,
      clientX: x,
      clientY: y,
      pointerType: 'mouse',
      pointerId: 1,
    }),
  );

/**
 * Presses the title of a help window and drags it by (dx, dy), the button
 * still held.
 */
const holdTitle = (
  owner: () => Cypress.Chainable<JQuery<HTMLElement>>,
  dx: number,
  dy: number,
) =>
  frameOf(owner).then(($frame) => {
    const frame = $frame[0];
    const title = frame.shadowRoot?.querySelector('div.title-bar') as Element;
    const { left, top } = title.getBoundingClientRect();
    const page = frame.ownerDocument.documentElement;
    pointAt(title, 'pointerdown', left + 40, top + 6);
    pointAt(page, 'pointermove', left + 40 + dx, top + 6 + dy);
    return cy.wrap({ x: left + 40 + dx, y: top + 6 + dy });
  });

const movePointer = (x: number, y: number, type = 'pointermove') =>
  cy.document().then((document) => {
    pointAt(document.documentElement, type, x, y, type === 'pointerup' ? 0 : 1);
  });

interface Updating {
  updateComplete: Promise<boolean>;
}

/**
 * Waits until the topic window has its height for the topic it shows: the
 * help has taken the height of the topic's text, as the window measures it
 * once the text is laid out, and both have drawn themselves since. The
 * window must show that topic already: the text of the topic before has
 * its height taken, too.
 */
const expectFitted = () =>
  topicWindow()
    .should(($topic) => {
      const body = $topic[0].shadowRoot?.querySelector('.text .body');
      const help = ($topic[0].getRootNode() as ShadowRoot).host as Element & {
        textHeight?: number;
      };
      expect(help.textHeight).to.equal(Math.ceil(body?.scrollHeight ?? -1));
    })
    .then(($topic) => {
      const help = ($topic[0].getRootNode() as ShadowRoot).host;
      return cy
        .wrap((help as unknown as Updating).updateComplete)
        .then(() => cy.wrap(($topic[0] as unknown as Updating).updateComplete));
    });

const showTopic = (down: number) => {
  cy.pressKeys('Enter');
  for (let row = 0; row <= down; row++) {
    cy.pressKeys('ArrowDown');
  }
  cy.pressKeys('Enter');
  topicWindow().should('exist');
  expectFitted();
};

describe('the help windows', () => {
  beforeEach(() => {
    cy.openPaint();
    cy.paintApp()
      .find('paint-help')
      .then(($help) => {
        ($help[0] as HTMLElement & { content: unknown }).content = CONTENT;
      });
    cy.pressKeys('F1');
    cy.dialog(HELP_TOPICS);
  });

  // Measured in Windows 95 Paint: Enter while the title is dragged ends
  // the move at the new place and presses no push button.
  it('ends the drag of Help Topics at Enter', () => {
    boxOf(helpTopics).then((before) => {
      holdTitle(helpTopics, 80, 0).then(({ x, y }) => {
        cy.pressKeys('Enter');
        movePointer(x, y + 30);
        movePointer(x, y + 30, 'pointerup');
      });
      boxOf(helpTopics).should((after) => {
        expect(after.left).to.equal(before.left + 80);
        expect(after.top).to.equal(before.top);
      });
    });
    // The book stays closed: Open was not pressed.
    cy.dialog(HELP_TOPICS).find('paint-button').first().contains('Open');
  });

  // Measured in Windows 95 Paint: Esc while the title is dragged puts the
  // window back, and it stays open; Enter ends the move.
  it('puts the topic window back at Esc and leaves it at Enter', () => {
    showTopic(0);
    boxOf(topicWindow).then((before) => {
      holdTitle(topicWindow, 80, 0).then(({ x, y }) => {
        cy.pressKeys('Escape');
        movePointer(x + 30, y + 30);
        movePointer(x + 30, y + 30, 'pointerup');
      });
      boxOf(topicWindow).should((after) => {
        expect(after.left).to.equal(before.left);
        expect(after.top).to.equal(before.top);
      });
      holdTitle(topicWindow, 80, 0).then(({ x, y }) => {
        cy.pressKeys('Enter');
        movePointer(x, y + 30);
        movePointer(x, y + 30, 'pointerup');
      });
      boxOf(topicWindow).should((after) => {
        expect(after.left).to.equal(before.left + 80);
        expect(after.top).to.equal(before.top);
      });
    });
  });
});
