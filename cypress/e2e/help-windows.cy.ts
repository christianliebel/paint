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

interface FrameBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

const frameBox = ($owner: JQuery<HTMLElement>): FrameBox => {
  const frame = $owner[0].shadowRoot?.querySelector('paint-window');
  const { left, top, width, height } = frame?.getBoundingClientRect() ?? {
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  };
  return { left, top, width, height };
};

const boxOf = (owner: () => Cypress.Chainable<JQuery<HTMLElement>>) =>
  owner().then(frameBox);

/**
 * Checks the frame of a help window until the check passes.
 */
const expectBox = (
  owner: () => Cypress.Chainable<JQuery<HTMLElement>>,
  check: (box: FrameBox) => void,
) => owner().should(($owner) => check(frameBox($owner)));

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
      expectBox(helpTopics, (after) => {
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
      expectBox(topicWindow, (after) => {
        expect(after.left).to.equal(before.left);
        expect(after.top).to.equal(before.top);
      });
      holdTitle(topicWindow, 80, 0).then(({ x, y }) => {
        cy.pressKeys('Enter');
        movePointer(x, y + 30);
        movePointer(x, y + 30, 'pointerup');
      });
      expectBox(topicWindow, (after) => {
        expect(after.left).to.equal(before.left + 80);
        expect(after.top).to.equal(before.top);
      });
    });
  });

  // Measured in Windows 95 Paint: with a pop-up showing, the title pressed
  // and dragged moves nothing; the pop-up stays while the button is held
  // and goes at the release, or at Esc.
  it('keeps a pop-up while the title is held', () => {
    showTopic(0);
    topicWindow().find('.term').click();
    topicWindow().find('.popup').should('exist');
    boxOf(topicWindow).then((before) => {
      holdTitle(topicWindow, 80, 0).then(({ x, y }) => {
        topicWindow().find('.popup').should('exist');
        movePointer(x, y, 'pointerup');
      });
      topicWindow().find('.popup').should('not.exist');
      topicWindow().find('.term').click();
      holdTitle(topicWindow, 80, 0).then(({ x, y }) => {
        cy.pressKeys('Escape');
        topicWindow().find('.popup').should('not.exist');
        movePointer(x, y, 'pointerup');
      });
      expectBox(topicWindow, (after) => {
        expect(after.left).to.equal(before.left);
        expect(after.top).to.equal(before.top);
      });
    });
  });

  // Measured in Windows 95 Paint: a press on a push button of the bar
  // while a pop-up shows keeps the pop-up until the release, and does
  // nothing else. The click of that press is taken only when the browser
  // made it, which events sent by a test are not: see getFollowStep()
  // and its tests for which clicks are taken.
  it('keeps a pop-up while a push button is held', () => {
    showTopic(0);
    topicWindow().find('.term').click();
    topicWindow()
      .find('.bar button')
      .first()
      .then(($button) => {
        const { left, top } = $button[0].getBoundingClientRect();
        pointAt($button[0], 'pointerdown', left + 20, top + 8);
        topicWindow().find('.popup').should('exist');
        topicWindow().should('have.attr', 'holding-popup');
        topicWindow().then(($topic) => {
          pointAt($button[0], 'pointerup', left + 20, top + 8, 0);
          // At once: a retried assertion would outlast the click's watch.
          expect($topic).to.not.have.attr('holding-popup');
        });
      });
    topicWindow().find('.popup').should('not.exist');
    helpTopics().should('not.exist');
  });

  // Measured in Windows 95 Paint: the right button on the topic text while
  // a pop-up shows keeps the pop-up, also after the release, and opens the
  // pop-up's menu at the pointer.
  it('opens the menu of a pop-up by the right button on the text', () => {
    showTopic(0);
    topicWindow().find('.term').click();
    topicWindow()
      .find('.text')
      .then(($text) => {
        const { right, bottom } = $text[0].getBoundingClientRect();
        const [x, y] = [right - 30, bottom - 10];
        const press = (type: string) =>
          $text[0].dispatchEvent(
            new PointerEvent(type, {
              bubbles: true,
              composed: true,
              button: 2,
              buttons: type === 'pointerdown' ? 2 : 0,
              clientX: x,
              clientY: y,
              pointerType: 'mouse',
              pointerId: 1,
            }),
          );
        press('pointerdown');
        topicWindow().find('.popup').should('exist');
        cy.wrap(null).then(() => press('pointerup'));
        topicWindow().find('.popup').should('exist');
        topicWindow()
          .find('.popup-menu')
          .should(($menu) =>
            expect(
              ($menu[0] as HTMLElement & { position?: unknown }).position,
            ).to.deep.equal({ x, y }),
          );
      });
  });

  // A press on Paint takes the pop-up away at once.
  it('takes a pop-up away at a press on Paint', () => {
    showTopic(0);
    topicWindow().find('.term').click();
    cy.paintApp().then(($app) => pointAt($app[0], 'pointerdown', 5, 300));
    topicWindow().find('.popup').should('not.exist');
  });

  /**
   * Shows the next topic of the book in the same topic window, from Help
   * Topics, which opens on the row of the topic shown.
   */
  const shownTopic = ($topic: JQuery<HTMLElement>) =>
    ($topic[0] as unknown as { topic?: { id: string } }).topic?.id;

  const showNextTopic = () => {
    topicWindow().then(($topic) => {
      const before = shownTopic($topic);
      cy.pressKeys('t');
      cy.dialog(HELP_TOPICS);
      cy.pressKeys('ArrowDown');
      cy.pressKeys('Enter');
      // The window shows the next topic before its height is looked at.
      topicWindow().should(($next) =>
        expect(shownTopic($next)).to.not.equal(before),
      );
    });
    expectFitted();
  };

  // Measured in Windows 95 Paint: a topic displayed into the moved window
  // leaves it where it lies, its height fitted down to the same bottom as
  // at its own place; moved afterwards, it keeps its height.
  it('fits a topic into the moved topic window from where it lies', () => {
    showTopic(0);
    cy.window().then((window) => {
      boxOf(topicWindow).then((before) => {
        const dy = window.innerHeight - 150 - before.top;
        holdTitle(topicWindow, -40, dy).then(({ x, y }) =>
          movePointer(x, y, 'pointerup'),
        );
        showNextTopic();
        expectBox(topicWindow, (after) => {
          expect(after.left).to.equal(before.left - 40);
          expect(after.top).to.equal(window.innerHeight - 150);
          expect(after.width).to.equal(281);
          expect(after.height).to.equal(150);
        });
        holdTitle(topicWindow, 0, -100).then(({ x, y }) =>
          movePointer(x, y, 'pointerup'),
        );
        topicWindow().find('.text').click();
        expectBox(topicWindow, (after) => {
          expect(after.top).to.equal(window.innerHeight - 250);
          expect(after.height).to.equal(150);
        });
      });
    });
  });
});
