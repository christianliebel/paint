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

/**
 * Waits until the page has drawn two frames: by then the help windows have
 * taken what came before, and drawn it.
 */
const settle = () =>
  cy.window().then(
    (win) =>
      new Cypress.Promise<void>((resolve) => {
        win.requestAnimationFrame(() =>
          win.requestAnimationFrame(() => resolve()),
        );
      }),
  );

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

  /**
   * Holds the topic window's title, ends the move by a key, and releases
   * the button over the given push button of the bar, or over the text
   * after passing over it.
   */
  const releaseAfterKey = (key: string, index: number, off = false) => {
    // The keys come to the window, as at a real press on its title.
    topicWindow().then(($topic) =>
      cy.wrap(
        ($topic[0] as unknown as { takeFocus(): Promise<void> }).takeFocus(),
      ),
    );
    return holdTitle(topicWindow, 40, 0).then(() => {
      cy.pressKeys(key);
      topicWindow().then(($topic) => {
        const button = $topic[0].shadowRoot?.querySelectorAll('.bar button')[
          index
        ] as Element;
        const text = $topic[0].shadowRoot?.querySelector('.text') as Element;
        const { left, top } = button.getBoundingClientRect();
        pointAt(button, 'pointermove', left + 20, top + 8);
        const [target, y] = off ? [text, top + 60] : [button, top + 8];
        pointAt(target, 'pointerup', left + 20, y, 0);
      });
    });
  };

  const optionsMenu = () =>
    topicWindow().find('paint-context-menu[label="Options"]');

  const menuPosition = ($menu: JQuery<HTMLElement>) =>
    ($menu[0] as HTMLElement & { position?: unknown }).position;

  // Measured in Windows 95 Paint: after Enter or Esc ended the move by the
  // title, the push button that the button held was released over acted;
  // moved off it before the release, nothing happened.
  it('presses the push button released over after a key ended a move', () => {
    showTopic(0);
    releaseAfterKey('Enter', 2);
    optionsMenu().should(($menu) => expect(menuPosition($menu)).to.exist);
    cy.pressKeys('Escape');
    optionsMenu().should(($menu) => expect(menuPosition($menu)).to.not.exist);
    releaseAfterKey('Escape', 2, true);
    settle();
    optionsMenu().should(($menu) => expect(menuPosition($menu)).to.not.exist);
    releaseAfterKey('Escape', 2);
    optionsMenu().should(($menu) => expect(menuPosition($menu)).to.exist);
    cy.pressKeys('Escape');
    releaseAfterKey('Enter', 0);
    cy.dialog(HELP_TOPICS);
    cy.pressKeys('ArrowDown');
    cy.pressKeys('ArrowDown');
    cy.pressKeys('Enter');
    topicWindow().should(($topic) => expect(shownTopic($topic)).to.equal('t2'));
    expectFitted();
    releaseAfterKey('Enter', 1);
    topicWindow().should(($topic) => expect(shownTopic($topic)).to.equal('t0'));
  });

  // Measured in Windows 95 Paint: released over the title bar's Maximize
  // button after Enter, nothing happened. A release after an arrow, which
  // goes on with the move, presses no push button either.
  it('presses no other button released over after a move', () => {
    showTopic(0);
    holdTitle(topicWindow, 40, 0).then(() => {
      cy.pressKeys('Enter');
      frameOf(topicWindow).then(($frame) => {
        const maximize = $frame[0].shadowRoot?.querySelectorAll(
          'paint-window-title-bar-button',
        )[1] as Element;
        const { left, top } = maximize.getBoundingClientRect();
        pointAt(maximize, 'pointerup', left + 4, top + 4, 0);
      });
    });
    settle();
    topicWindow().should('not.have.attr', 'maximized');
    holdTitle(topicWindow, 40, 0).then(() => {
      cy.pressKeys('ArrowDown');
      topicWindow().then(($topic) => {
        const options = $topic[0].shadowRoot?.querySelector(
          '.options',
        ) as Element;
        const { left, top } = options.getBoundingClientRect();
        pointAt(options, 'pointerup', left + 20, top + 8, 0);
      });
    });
    settle();
    optionsMenu().should(($menu) => expect(menuPosition($menu)).to.not.exist);
  });

  // The application's own: the release acts only while it ends that hold
  // and the window takes presses; a press in between ends the watch.
  it('presses no push button after the hold has ended otherwise', () => {
    showTopic(0);
    const options = ($topic: JQuery<HTMLElement>) => {
      const button = $topic[0].shadowRoot?.querySelector('.options') as Element;
      const { left, top } = button.getBoundingClientRect();
      return { button, x: left + 20, y: top + 8 };
    };
    const ends: [string, (topic: JQuery<HTMLElement>) => void][] = [
      [
        'pointercancel',
        ($topic) => {
          const { button, x, y } = options($topic);
          pointAt(button, 'pointercancel', x, y, 0);
          pointAt(button, 'pointerup', x, y, 0);
        },
      ],
      [
        'pointerdown',
        ($topic) => {
          const { button, x, y } = options($topic);
          const text = $topic[0].shadowRoot?.querySelector('.text') as Element;
          pointAt(text, 'pointerdown', x, y + 60);
          pointAt(button, 'pointerup', x, y, 0);
        },
      ],
    ];
    for (const [, end] of ends) {
      holdTitle(topicWindow, 40, 0).then(() => {
        cy.pressKeys('Enter');
        topicWindow().then(end);
      });
      settle();
      optionsMenu().should(($menu) => expect(menuPosition($menu)).to.not.exist);
    }
    holdTitle(topicWindow, 40, 0).then(() => {
      cy.pressKeys('Enter');
      cy.pressKeys('t');
      cy.dialog(HELP_TOPICS);
      topicWindow().then(($topic) => {
        const { button, x, y } = options($topic);
        pointAt(button, 'pointerup', x, y, 0);
      });
    });
    settle();
    optionsMenu().should(($menu) => expect(menuPosition($menu)).to.not.exist);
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

  /**
   * Presses the topic window's frame at a place of the window, counted
   * from its corner, and moves the pointer by (dx, dy), the button held.
   */
  const holdFrame = (x: number, y: number, dx: number, dy: number) =>
    frameOf(topicWindow).then(($frame) => {
      const frame = $frame[0];
      const { left, top } = frame.getBoundingClientRect();
      pointAt(frame, 'pointerdown', left + x, top + y);
      pointAt(frame, 'pointermove', left + x + dx, top + y + dy);
      return cy.wrap({ frame, x: left + x + dx, y: top + y + dy });
    });

  // Measured in Windows 95 Paint: the window is drawn at its new size while
  // its frame is held; Esc gives it its size back, Enter keeps the new one;
  // the width stays for the next topic; narrower, the bar wraps; the least
  // size is 112 by 27.
  it('sizes the topic window by its frame', () => {
    showTopic(1);
    boxOf(topicWindow).then((before) => {
      holdFrame(1, 200, -60, 0).then(({ frame, x, y }) => {
        expectBox(topicWindow, (box) => {
          expect(box.left).to.equal(before.left - 60);
          expect(box.width).to.equal(341);
        });
        cy.pressKeys('Escape');
        expectBox(topicWindow, (box) => {
          expect(box.left).to.equal(before.left);
          expect(box.width).to.equal(281);
        });
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
      holdFrame(279, 200, -75, 0).then(({ frame, x, y }) => {
        cy.pressKeys('Enter');
        cy.wrap(null).then(() => {
          pointAt(frame, 'pointermove', x - 30, y);
          pointAt(frame, 'pointerup', x - 30, y, 0);
        });
      });
      expectBox(topicWindow, (box) => expect(box.width).to.equal(206));
      topicWindow()
        .find('.bar button')
        .should(($buttons) => {
          expect($buttons[2].offsetTop).to.equal($buttons[0].offsetTop + 21);
        });
      showNextTopic();
      topicWindow().should(($topic) =>
        expect(
          ($topic[0] as unknown as { topic: { id: string } }).topic.id,
        ).to.equal('t2'),
      );
      expectBox(topicWindow, (box) => expect(box.width).to.equal(206));
      holdFrame(205, 1, -400, 400).then(({ frame, x, y }) =>
        pointAt(frame, 'pointerup', x, y, 0),
      );
      expectBox(topicWindow, (box) => {
        expect(box.width).to.equal(112);
        expect(box.height).to.equal(27);
      });
    });
  });

  /**
   * Takes the focus out of the help, as a click on the picture does.
   */
  const blurAll = () =>
    cy.document().then((document) => {
      let element = document.activeElement;
      while (element?.shadowRoot?.activeElement) {
        element = element.shadowRoot.activeElement;
      }
      (element as HTMLElement | null)?.blur();
      expect(document.activeElement).to.equal(document.body);
    });

  // Measured in Windows 95 Paint: Esc while the frame is held gives the
  // window its size back, Enter keeps the new one; the frame's press gives
  // the window the keys, wherever they were.
  it('ends a sizing by Esc and Enter with the keys outside before', () => {
    showTopic(1);
    boxOf(topicWindow).then((before) => {
      blurAll();
      holdFrame(100, before.height - 2, 0, -60).then(({ frame, x, y }) => {
        expectBox(topicWindow, (box) =>
          expect(box.height).to.equal(before.height - 60),
        );
        cy.pressKeys('Escape');
        expectBox(topicWindow, (box) =>
          expect(box.height).to.equal(before.height),
        );
        cy.wrap(null).then(() => {
          pointAt(frame, 'pointermove', x, y - 30);
          pointAt(frame, 'pointerup', x, y - 30, 0);
        });
      });
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height),
      );
      blurAll();
      holdFrame(100, before.height - 2, 0, -60).then(({ frame, x, y }) => {
        cy.pressKeys('Enter');
        cy.wrap(null).then(() => {
          pointAt(frame, 'pointermove', x, y - 30);
          pointAt(frame, 'pointerup', x, y - 30, 0);
        });
      });
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height - 60),
      );
    });
  });

  // Measured in Windows 95 Paint: nothing sizes the maximized window, and
  // its title dragged moves nothing.
  it('sizes and moves nothing by the frame of the maximized window', () => {
    showTopic(1);
    frameOf(topicWindow).then(($frame) => {
      const buttons = $frame[0].shadowRoot?.querySelectorAll(
        'paint-window-title-bar-button',
      );
      (buttons?.[1] as HTMLElement).click();
    });
    topicWindow().should('have.attr', 'maximized');
    boxOf(topicWindow).then((before) => {
      holdFrame(100, 1, 0, 60).then(({ frame, x, y }) =>
        pointAt(frame, 'pointerup', x, y, 0),
      );
      // The help draws itself after the drag: wait for that first.
      cy.paintApp()
        .find('paint-help')
        .then(
          ($help) =>
            ($help[0] as unknown as { updateComplete: Promise<boolean> })
              .updateComplete,
        );
      boxOf(topicWindow).should((box) => {
        expect(box.top).to.equal(before.top);
        expect(box.height).to.equal(before.height);
      });
      holdTitle(topicWindow, 80, 40).then(({ x, y }) =>
        movePointer(x, y, 'pointerup'),
      );
      expectBox(topicWindow, (box) => {
        expect(box.left).to.equal(before.left);
        expect(box.top).to.equal(before.top);
      });
    });
  });

  // Measured in Windows 95 Paint: with the title or the frame held, Tab, a
  // push button's letter and F1 do nothing, and the drag goes on; with the
  // title held, Down moves the window 9 pixels and the drag goes on.
  it('drops the keys while the title or the frame is held', () => {
    showTopic(1);
    boxOf(topicWindow).then((before) => {
      holdTitle(topicWindow, 40, 0).then(({ x, y }) => {
        cy.pressKeys('t');
        cy.pressKeys('Tab');
        cy.pressKeys('F1');
        movePointer(x + 40, y);
        movePointer(x + 40, y, 'pointerup');
      });
      helpTopics().should('not.exist');
      expectBox(topicWindow, (box) =>
        expect(box.left).to.equal(before.left + 80),
      );
      holdTitle(topicWindow, 0, 0).then(({ x, y }) => {
        cy.pressKeys('ArrowDown');
        movePointer(x, y + 30);
        movePointer(x, y + 30, 'pointerup');
      });
      expectBox(topicWindow, (box) =>
        expect(box.top).to.equal(before.top + 39),
      );
      holdFrame(100, before.height - 2, 0, -60).then(({ frame, x, y }) => {
        cy.pressKeys('t');
        cy.pressKeys('F1');
        cy.wrap(null).then(() => pointAt(frame, 'pointermove', x, y - 20));
        expectBox(topicWindow, (box) =>
          expect(box.height).to.equal(before.height - 80),
        );
        cy.pressKeys('Escape');
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y - 20, 0));
      });
      helpTopics().should('not.exist');
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height),
      );
    });
  });

  // Measured in Windows 95 Paint: Up and Down moved the bottom side held
  // only where its new place lay above the row of the press; Down after
  // Ups took it back, no further than the last move had put it.
  it('moves the bottom side by an arrow only above the row of the press', () => {
    showTopic(1);
    boxOf(topicWindow).then((before) => {
      const pressBottom = (keys: string[], height: number, dy = 0) =>
        frameOf(topicWindow).then(($frame) => {
          const frame = $frame[0];
          const x = before.left + 100;
          const y = before.top + before.height - 2;
          pointAt(frame, 'pointerdown', x, y);
          if (dy) {
            pointAt(frame, 'pointermove', x, y + dy);
          }
          for (const key of keys) {
            if (key.startsWith('move')) {
              const to = y + Number(key.slice(4));
              cy.wrap(null).then(() => pointAt(frame, 'pointermove', x, to));
            } else {
              cy.pressKeys(key);
            }
          }
          // Drawn by then, if it moved.
          settle();
          expectBox(topicWindow, (box) => expect(box.height).to.equal(height));
          cy.pressKeys('Escape');
          cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
          expectBox(topicWindow, (box) =>
            expect(box.height).to.equal(before.height),
          );
        });
      pressBottom(['ArrowDown'], before.height);
      pressBottom(['ArrowUp'], before.height - 9);
      pressBottom(['ArrowUp', 'ArrowUp', 'ArrowDown'], before.height - 9);
      pressBottom(['ArrowUp', 'ArrowDown'], before.height);
      pressBottom(
        ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown'],
        before.height,
      );
      pressBottom(['ArrowUp', 'move0', 'ArrowDown'], before.height);
      // Down counts from where the last move put the bottom.
      pressBottom(['ArrowUp', 'move-5', 'ArrowDown'], before.height - 5, 8);
      pressBottom(['ArrowUp', 'move5', 'ArrowDown'], before.height + 5, 20);
      // A move after an arrow that joined the corner goes on from the
      // bottom where the arrows left it.
      pressBottom(
        ['ArrowUp', 'ArrowRight', 'ArrowDown', 'move1'],
        before.height + 1,
      );
      pressBottom(['ArrowDown'], before.height - 9, -9);
      pressBottom(['ArrowDown'], before.height - 1, -10);
      pressBottom(['ArrowDown'], before.height - 21, -30);
    });
  });

  // Measured in Windows 95 Paint: with the top side held, Up did nothing
  // and Down moved it 9 pixels down.
  it('moves the top side by an arrow only below the row of the press', () => {
    showTopic(1);
    boxOf(topicWindow).then((before) => {
      holdFrame(100, 2, 0, 0).then(({ frame, x, y }) => {
        cy.pressKeys('ArrowUp');
        settle();
        expectBox(topicWindow, (box) => expect(box.top).to.equal(before.top));
        cy.pressKeys('ArrowDown');
        expectBox(topicWindow, (box) => {
          expect(box.top).to.equal(before.top + 9);
          expect(box.height).to.equal(before.height - 9);
        });
        cy.pressKeys('Escape');
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
    });
  });

  // The application's own: a hold whose release went unheard ends at the
  // next move of the mouse with no button held, or when the page loses
  // the focus; the keys are the help's again.
  it('ends a hold whose release went unheard', () => {
    showTopic(1);
    boxOf(topicWindow).then((before) => {
      holdTitle(topicWindow, 40, 0).then(({ x, y }) => {
        cy.document().then((document) =>
          pointAt(document.documentElement, 'pointermove', x + 40, y, 0),
        );
        movePointer(x + 80, y);
      });
      expectBox(topicWindow, (box) =>
        expect(box.left).to.equal(before.left + 40),
      );
      holdFrame(100, before.height - 2, 0, -60).then(({ frame, x, y }) => {
        cy.window().then((window) => window.dispatchEvent(new Event('blur')));
        cy.wrap(null).then(() => pointAt(frame, 'pointermove', x, y - 20));
      });
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height - 60),
      );
      cy.pressKeys('t');
      cy.dialog(HELP_TOPICS);
    });
  });

  // The application's own: a press of another button while the frame is
  // held, which takes the focus away, leaves the keys with the window.
  it('keeps the keys with the window while the frame is held', () => {
    showTopic(1);
    boxOf(topicWindow).then((before) => {
      holdFrame(100, before.height - 2, 0, -60).then(({ frame, x, y }) => {
        blurAll();
        topicWindow().its('0.shadowRoot.activeElement').should('not.be.null');
        cy.pressKeys('Escape');
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height),
      );
    });
  });

  // Measured in Windows 95 Paint: after an arrow across the side held, the
  // corner's diagonal double arrow showed.
  const cursorOf = ($topic: JQuery<HTMLElement>) => {
    const frame = $topic[0].shadowRoot?.querySelector('paint-window');
    return frame ? getComputedStyle(frame).cursor : '';
  };

  /**
   * Checks the pointer shown over the topic window until the check passes.
   */
  const expectCursor = (check: (cursor: string) => void) =>
    topicWindow().should(($topic) => check(cursorOf($topic)));

  /**
   * Sends a pointer event to the topic window at a place given from the
   * window's corner: a move with no button held, or with it held.
   */
  const hoverFrame = (
    box: FrameBox,
    x: number,
    y: number,
    type = 'pointermove',
    held = false,
  ) =>
    frameOf(topicWindow).then(($frame) =>
      pointAt(
        $frame[0],
        type,
        box.left + x,
        box.top + y,
        type === 'pointerup' || (type === 'pointermove' && !held) ? 0 : 1,
      ),
    );

  // Measured in Windows 95 Paint: right after Right with the bottom side
  // held, the corner's double arrow showed; after a second arrow, the plain
  // arrow.
  it('shows the corner pointer once an arrow joins a side', () => {
    showTopic(1);
    boxOf(topicWindow).then((box) => {
      hoverFrame(box, box.width - 2, box.height - 2);
      expectCursor((cursor) => expect(cursor).to.contain('nwse-resize'));
      hoverFrame(box, 100, box.height - 2);
      expectCursor((cursor) => expect(cursor).to.contain('ns-resize'));
      holdFrame(100, box.height - 2, 0, -60).then(({ frame, x, y }) => {
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('ArrowRight');
        expectCursor((cursor) => expect(cursor).to.contain('nwse-resize'));
        cy.pressKeys('ArrowRight');
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
    });
  });

  // Measured in Windows 95 Paint: every arrow across the side held showed
  // the double arrow of the corner joined, also Down at the right side.
  it('shows the corner pointer once Down joins the bottom side', () => {
    showTopic(1);
    boxOf(topicWindow).then((box) => {
      hoverFrame(box, box.width - 2, 200);
      expectCursor((cursor) => expect(cursor).to.contain('ew-resize'));
      holdFrame(box.width - 2, 200, 20, 0).then(({ frame, x, y }) => {
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('ArrowDown');
        expectCursor((cursor) => expect(cursor).to.contain('nwse-resize'));
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
    });
  });

  // Measured in Windows 95 Paint: the frame held shows its double arrow
  // until the pointer moves, then the plain arrow until the release, and
  // then the double arrow of where the pointer lies.
  it('shows the plain arrow while the frame is held and moved', () => {
    showTopic(1);
    boxOf(topicWindow).then((box) => {
      const x = box.width - 2;
      const y = box.height - 30;
      hoverFrame(box, x, y);
      expectCursor((cursor) => expect(cursor).to.contain('ew-resize'));
      hoverFrame(box, x, y, 'pointerdown');
      expectCursor((cursor) => expect(cursor).to.contain('ew-resize'));
      hoverFrame(box, x + 20, y + 20, 'pointermove', true);
      expectCursor((cursor) => expect(cursor).to.equal('default'));
      expectBox(topicWindow, (now) =>
        expect(now.width).to.equal(box.width + 20),
      );
      // The window is 20 wider now, the pointer at its corner.
      hoverFrame(box, x + 20, y + 20, 'pointerup');
      expectCursor((cursor) => expect(cursor).to.contain('nwse-resize'));
      topicWindow().find('.hold-room').should('have.css', 'display', 'none');
    });
  });

  // Measured in Windows 95 Paint: after an arrow along the side held, the
  // I-beam showed where the pointer lay over the text area, else the plain
  // arrow, on the frame and outside the window; a move showed the plain
  // arrow again.
  it('shows the I-beam after an arrow moves the side past the pointer', () => {
    showTopic(1);
    boxOf(topicWindow).then((box) => {
      holdFrame(100, box.height - 2, 0, -60).then(({ frame, x, y }) => {
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('ArrowDown');
        expectCursor((cursor) => expect(cursor).to.equal('text'));
        cy.pressKeys('ArrowUp');
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('ArrowDown');
        expectCursor((cursor) => expect(cursor).to.equal('text'));
        cy.wrap(null).then(() => pointAt(frame, 'pointermove', x, y + 1));
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('ArrowUp');
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('Escape');
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
      expectCursor((cursor) => expect(cursor).to.not.equal('text'));
      // Taken as the same: the top side, here moved past the bar.
      // The fifth Up takes the text area's top above the pointer.
      holdFrame(100, 2, 0, 60).then(({ frame, x, y }) => {
        for (let step = 0; step < 4; step++) {
          cy.pressKeys('ArrowUp');
        }
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('ArrowUp');
        expectCursor((cursor) => expect(cursor).to.equal('text'));
        cy.pressKeys('Escape');
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
      // At the left and the right side the original puts the pointer onto
      // the side, where the plain arrow shows.
      holdFrame(1, 200, 60, 0).then(({ frame, x, y }) => {
        cy.pressKeys('ArrowLeft');
        expectCursor((cursor) => expect(cursor).to.equal('default'));
        cy.pressKeys('Escape');
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
    });
  });

  /**
   * Yields the pointer shown over a part of the topic window's own.
   */
  const cursorOver = ($topic: JQuery<HTMLElement>, selector: string) => {
    const part = $topic[0].shadowRoot?.querySelector(selector);
    return part ? getComputedStyle(part) : undefined;
  };

  // Measured in Windows 95 Paint: after an arrow across the side held, the
  // corner's double arrow showed; the plain arrow over Paint's picture
  // after a move. Here the cover of the room shows the frame's pointer.
  it("shows the frame held's pointer over the text and the room", () => {
    showTopic(1);
    topicWindow().should(($topic) =>
      expect(cursorOver($topic, '.hold-room')?.display).to.equal('none'),
    );
    boxOf(topicWindow).then((box) => {
      holdFrame(100, box.height - 2, 0, -60).then(({ frame, x, y }) => {
        topicWindow().should(($topic) => {
          const room = cursorOver($topic, '.hold-room');
          expect(room?.display).to.equal('block');
          expect(room?.cursor).to.equal('default');
        });
        cy.pressKeys('ArrowDown');
        expectCursor((cursor) => expect(cursor).to.equal('text'));
        cy.pressKeys('ArrowRight');
        topicWindow().should(($topic) => {
          expect(cursorOver($topic, '.text')?.cursor).to.contain('nwse-resize');
          expect(cursorOver($topic, '.hold-room')?.cursor).to.contain(
            'nwse-resize',
          );
        });
        cy.pressKeys('Escape');
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
      });
    });
    topicWindow().should(($topic) => {
      expect(cursorOver($topic, '.hold-room')?.display).to.equal('none');
      expect(cursorOver($topic, '.text')?.cursor).to.equal('text');
    });
  });

  // The application's own: Esc and Enter let go of the frame, which shows
  // its double arrow again.
  it('shows the double arrow again when a key lets go of the frame', () => {
    showTopic(1);
    for (const key of ['Escape', 'Enter']) {
      boxOf(topicWindow).then((box) => {
        hoverFrame(box, box.width - 2, 200);
        holdFrame(box.width - 2, 200, 20, 0).then(({ frame, x, y }) => {
          expectCursor((cursor) => expect(cursor).to.equal('default'));
          cy.pressKeys(key);
          expectCursor((cursor) => expect(cursor).to.contain('ew-resize'));
          topicWindow().should('not.have.attr', 'plain-pointer');
          cy.wrap(null).then(() => pointAt(frame, 'pointerup', x, y, 0));
        });
      });
    }
  });

  // The application's own: a finger next to the scroll bar, which the
  // browser gives the press to, scrolls and sizes nothing.
  it('leaves a press on the scroll bar to the scroll bar', () => {
    showTopic(1);
    // The scroll bar cannot capture a pointer that a test makes up.
    cy.on('uncaught:exception', (error) =>
      error.message.includes('setPointerCapture') ? false : undefined,
    );
    boxOf(topicWindow).then((before) => {
      topicWindow().then(($topic) => {
        const bar = $topic[0].shadowRoot?.querySelector('paint-scroll-bar');
        const thumb = bar?.shadowRoot?.querySelector('.thumb') as Element;
        const frame = $topic[0].shadowRoot?.querySelector(
          'paint-window',
        ) as Element;
        const { top, height } = thumb.getBoundingClientRect();
        const x = before.left + before.width - 2;
        const y = top + height / 2;
        const touch = (target: Element, type: string, at: number) =>
          target.dispatchEvent(
            new PointerEvent(type, {
              bubbles: true,
              composed: true,
              button: type === 'pointermove' ? -1 : 0,
              buttons: type === 'pointerup' ? 0 : 1,
              clientX: at,
              clientY: y,
              pointerType: 'touch',
              pointerId: 7,
            }),
          );
        touch(thumb, 'pointerdown', x);
        touch(frame, 'pointermove', x - 40);
        touch(frame, 'pointerup', x - 40);
      });
      // The window would be drawn narrower by then.
      settle();
      boxOf(topicWindow).then((box) =>
        expect(box.width).to.equal(before.width),
      );
    });
  });

  /**
   * Sets the width of the topic window, as the frame does.
   */
  const setTopicWidth = (width: number) =>
    cy
      .paintApp()
      .find('paint-help')
      .then(($help) => {
        const help = $help[0] as HTMLElement & {
          topicWidth?: number;
          requestUpdate(): void;
        };
        help.topicWidth = width;
        help.requestUpdate();
      });

  /**
   * Checks whether the title of the topic window is cut.
   */
  const expectTitleCut = (cut: boolean) =>
    topicWindow().should(($topic) => {
      const frame = $topic[0].shadowRoot?.querySelector('paint-window');
      const title = frame?.shadowRoot?.querySelector(
        'span.title',
      ) as HTMLElement;
      expect(title.scrollWidth > title.clientWidth).to.equal(cut);
    });

  // Measured in Windows 95 Paint: the title stays whole while its ink
  // ends at least 59 pixels left of the window's right edge; the page's
  // font is narrower, so here it stays whole down to a width of 140.
  it('cuts the title of a narrow topic window', () => {
    showTopic(0);
    setTopicWidth(140);
    expectTitleCut(false);
    setTopicWidth(139);
    expectTitleCut(true);
  });

  /**
   * Yields how many lines the topic's text has.
   */
  const countLines = ($topic: JQuery<HTMLElement>) => {
    const body = $topic[0].shadowRoot?.querySelector('.text .body');
    const range = document.createRange();
    range.selectNodeContents(body as Node);
    return new Set(
      [...range.getClientRects()].map((rect) => Math.round(rect.top)),
    ).size;
  };

  const lineCount = () => topicWindow().then(countLines);

  /**
   * Checks the number of lines, again until it holds: the text is wrapped
   * anew a frame after its size changes.
   */
  const expectLines = (check: (lines: number) => void) =>
    topicWindow().should(($topic) => check(countLines($topic)));

  const pressMaximize = () =>
    frameOf(topicWindow).then(($frame) => {
      const buttons = $frame[0].shadowRoot?.querySelectorAll(
        'paint-window-title-bar-button',
      );
      (buttons?.[1] as HTMLElement).click();
    });

  // Measured in Windows 95 Paint: maximized and restored, a topic with a
  // scroll bar wraps as with no scroll bar, until it is displayed anew.
  it('wraps the text wider after the window is restored', () => {
    showTopic(1);
    topicWindow().find('paint-scroll-bar').should('exist');
    lineCount().then((before) => {
      pressMaximize();
      topicWindow().should('have.attr', 'maximized');
      pressMaximize();
      topicWindow().should('not.have.attr', 'maximized');
      topicWindow().find('paint-scroll-bar').should('exist');
      topicWindow()
        .find('.text .body')
        .should('have.attr', 'style')
        .and('contain', 'margin-right: -10px');
      expectLines((lines) => expect(lines).to.be.lessThan(before));
      // No line ends under the scroll bar.
      topicWindow().should(($topic) => {
        const text = $topic[0].shadowRoot?.querySelector('.text');
        const range = document.createRange();
        range.selectNodeContents(text?.querySelector('.body') as Node);
        const edge = text?.getBoundingClientRect().right ?? 0;
        for (const rect of range.getClientRects()) {
          expect(rect.right).to.be.at.most(edge);
        }
      });
      // Sized by 1 pixel and back, the text wraps as before.
      boxOf(topicWindow).then((box) =>
        holdFrame(100, box.height - 2, 0, 1).then(({ frame, x, y }) => {
          pointAt(frame, 'pointermove', x, y - 1);
          pointAt(frame, 'pointerup', x, y - 1, 0);
        }),
      );
      expectLines((lines) => expect(lines).to.equal(before));
      pressMaximize();
      topicWindow().should('have.attr', 'maximized');
      pressMaximize();
      expectLines((lines) => expect(lines).to.be.lessThan(before));
      cy.pressKeys('t');
      cy.dialog(HELP_TOPICS);
      cy.pressKeys('Enter');
      topicWindow()
        .find('.text .body')
        .should('have.attr', 'style')
        .and('not.contain', 'margin-right: -10px');
      expectLines((lines) => expect(lines).to.equal(before));
    });
  });

  // Measured in Windows 95 Paint: the window made lower until the scroll
  // bar came, the scroll bar stayed when it was made taller again, also
  // at its fitted height; maximized and restored, it went.
  it('keeps the scroll bar when the window is made taller again', () => {
    showTopic(0);
    const scrollBar = () => topicWindow().find('paint-scroll-bar');
    scrollBar().should('not.exist');
    boxOf(topicWindow).then((before) => {
      const sizeTo = (dy: number) =>
        boxOf(topicWindow).then((box) =>
          holdFrame(100, box.height - 2, 0, dy).then(({ frame, x, y }) =>
            pointAt(frame, 'pointerup', x, y, 0),
          ),
        );
      sizeTo(-20);
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height - 20),
      );
      scrollBar().should('exist');
      sizeTo(20);
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height),
      );
      settle();
      scrollBar().should('exist');
      pressMaximize();
      topicWindow().should('have.attr', 'maximized');
      pressMaximize();
      topicWindow().should('not.have.attr', 'maximized');
      expectBox(topicWindow, (box) =>
        expect(box.height).to.equal(before.height),
      );
      scrollBar().should('not.exist');
      // Not measured: another topic, which shows it while it does not fit.
      sizeTo(-20);
      scrollBar().should('exist');
      cy.pressKeys('t');
      cy.dialog(HELP_TOPICS);
      cy.pressKeys('ArrowDown');
      cy.pressKeys('ArrowDown');
      cy.pressKeys('Enter');
      topicWindow().should(($topic) =>
        expect(shownTopic($topic)).to.equal('t2'),
      );
      expectFitted();
      scrollBar().should('not.exist');
    });
  });

  // Measured in Windows 95 Paint: a topic with no scroll bar wrapped as
  // before after the restoring.
  it('wraps a restored text with no scroll bar as before', () => {
    showTopic(0);
    topicWindow().find('paint-scroll-bar').should('not.exist');
    pressMaximize();
    topicWindow().should('have.attr', 'maximized');
    pressMaximize();
    topicWindow().should('not.have.attr', 'maximized');
    topicWindow()
      .find('.text .body')
      .should('have.attr', 'style')
      .and('contain', 'margin-right: 0px');
  });

  // The application's own: blocked while its frame is held, as only a
  // script can do, the window lets go of the frame.
  it('lets go of the frame when the window is blocked', () => {
    showTopic(1);
    boxOf(topicWindow).then((box) => {
      holdFrame(box.width - 2, 200, 20, 0).then(({ frame, x, y }) => {
        topicWindow().then(($topic) =>
          $topic[0].shadowRoot
            ?.querySelector<HTMLElement>('.bar button')
            ?.click(),
        );
        helpTopics().should('exist');
        topicWindow().should('have.attr', 'blocked');
        cy.wrap(null).then(() => pointAt(frame, 'pointermove', x + 40, y));
        settle();
        boxOf(topicWindow).then((after) =>
          expect(after.width).to.equal(box.width + 20),
        );
        cy.wrap(null).then(() => pointAt(frame, 'pointerup', x + 40, y, 0));
      });
    });
  });

  // Measured in Windows 95 Paint: while Help Topics is open, the topic
  // window behind it takes no presses and shows the arrow over a term;
  // closed, it takes them again.
  it('takes no presses while Help Topics is open', () => {
    showTopic(0);
    cy.pressKeys('t');
    cy.dialog(HELP_TOPICS);
    topicWindow()
      .find('.term')
      .should('have.css', 'cursor', 'default')
      .click({ force: true });
    topicWindow().find('.popup').should('not.exist');
    // Nor does a press give the window the focus, which it would have
    // taken by then.
    topicWindow()
      .find('paint-window')
      .trigger('mousedown', { force: true, composed: true });
    settle();
    topicWindow().then(($topic) =>
      cy.wrap($topic[0].shadowRoot?.activeElement ?? null).should('be.null'),
    );
    boxOf(topicWindow).then((before) => {
      holdTitle(topicWindow, 40, 30).then(({ x, y }) =>
        movePointer(x, y, 'pointerup'),
      );
      expectBox(topicWindow, (box) => {
        expect(box.left).to.equal(before.left);
        expect(box.top).to.equal(before.top);
      });
    });
    cy.pressKeys('Escape');
    helpTopics().should('not.exist');
    topicWindow().find('.term').should('have.css', 'cursor', 'pointer').click();
    topicWindow().find('.popup').should('exist');
  });
});
