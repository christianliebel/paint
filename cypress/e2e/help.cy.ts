const HELP_TOPICS = 'Help Topics: Paint Help';

const chosenTab = () =>
  cy
    .dialog(HELP_TOPICS)
    .find('[role="tab"][aria-selected="true"]')
    .invoke('text')
    .invoke('trim');

/**
 * Help content made up for these tests: one book of twenty topics, each
 * with a keyword of its own, the first eleven also sharing the keyword
 * "shared", the first with two pop-up terms.
 */
const CONTENT = {
  books: [
    {
      title: 'Book 1',
      entries: Array.from({ length: 20 }, (_, index) => ({
        topic: `t${index}`,
      })),
    },
  ],
  topics: Array.from({ length: 20 }, (_, index) => ({
    id: `t${index}`,
    title: `Topic ${String(index).padStart(2, '0')}`,
    keywords: [
      { entry: `key ${String(index).padStart(2, '0')}` },
      ...(index < 11 ? [{ entry: 'shared' }] : []),
    ],
    body: [
      {
        kind: 'paragraph',
        text:
          index === 0
            ? [
                'See ',
                { term: 'one', popup: ['First.'] },
                ' and ',
                { term: 'two', popup: ['Second.'] },
                '.',
              ]
            : `Text ${index}.`,
      },
    ],
  })),
};

interface PointerAt {
  x: number;
  y: number;
  pointerType?: string;
  pointerId?: number;
}

const helpTopics = () => cy.paintApp().find('paint-dialog-help-topics');

const topicWindow = () =>
  cy.paintApp().find('paint-dialog-help-topic:not(.print-only)');

const focusedPart = () =>
  helpTopics().then(($topics) => {
    const active = $topics[0].shadowRoot?.activeElement;
    return active?.getAttribute('data-part') ?? active?.localName;
  });

describe('Help Topics', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('opens from Help > Help Topics and closes with Cancel', () => {
    cy.menu('Help', 'Help Topics');
    chosenTab().should('equal', 'Contents');
    cy.dialog(HELP_TOPICS).clickButton('Cancel');
    cy.paintApp().find('paint-dialog-help-topics').should('not.exist');
  });

  it('opens with F1, changes the tab with Ctrl+Tab and closes with Esc', () => {
    cy.pressKeys('F1');
    chosenTab().should('equal', 'Contents');
    cy.pressKeys('Ctrl+Tab');
    chosenTab().should('equal', 'Index');
    cy.pressKeys('Ctrl+Tab');
    chosenTab().should('equal', 'Find');
    cy.pressKeys('Escape');
    cy.paintApp().find('paint-dialog-help-topics').should('not.exist');
  });

  /**
   * Sends a pointer event of the given kind and pointer at a place.
   */
  const pointAt = (
    target: Element,
    type: string,
    { x, y, pointerType = 'mouse', pointerId = 1 }: PointerAt,
  ) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        button: 0,
        buttons: 1,
        clientX: x,
        clientY: y,
        pointerType,
        pointerId,
      }),
    );

  /**
   * Drags Help Topics by its title with one pointer, then lets a second
   * one, if given, take the title over, and ends the drag with Esc, which
   * puts the window back and leaves it open.
   */
  const dragTitleThenEsc = (pointerType: string, second: boolean) => {
    cy.pressKeys('F1');
    cy.dialog(HELP_TOPICS)
      .find('div.title-bar')
      .then(($title) => {
        const title = $title[0];
        const page = title.ownerDocument.documentElement;
        const { left, top } = title.getBoundingClientRect();
        cy.wrap(left).as('titleLeft');
        const first = { pointerType, pointerId: 1 };
        pointAt(title, 'pointerdown', { x: left + 40, y: top + 4, ...first });
        cy.tick(1000);
        cy.wrap(null).then(() =>
          pointAt(page, 'pointermove', {
            x: left + 120,
            y: top + 46,
            ...first,
          }),
        );
        cy.wrap($title).should(() => {
          expect(title.getBoundingClientRect().left).to.equal(left + 80);
        });
        if (second) {
          const other = { pointerType, pointerId: 2 };
          cy.wrap(null).then(() => {
            pointAt(title, 'pointerdown', {
              x: left + 60,
              y: top + 4,
              ...other,
            });
            pointAt(page, 'pointermove', {
              x: left + 70,
              y: top + 4,
              ...other,
            });
          });
        }
      });
    cy.pressKeys('Escape');
    cy.get<number>('@titleLeft').then((left) =>
      cy
        .dialog(HELP_TOPICS)
        .find('div.title-bar')
        .should(($title) => {
          expect($title[0].getBoundingClientRect().left).to.equal(left);
        }),
    );
    cy.dialog(HELP_TOPICS).clickButton('Cancel');
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'paint.helpTopicsPlace')
      .should('be.null');
  };

  it('keeps no place from a drag that Esc ends', () => {
    dragTitleThenEsc('mouse', false);
  });

  it('keeps no place when a second finger took the drag over', () => {
    dragTitleThenEsc('touch', true);
  });

  it('lets Paint be used and comes back from the menu', () => {
    cy.menu('Help', 'Help Topics');
    cy.dialog(HELP_TOPICS);
    cy.selectTool('Pencil');
    cy.paintApp()
      .find('paint-dialog-help-topics')
      .should('have.attr', 'hidden');
    cy.menu('Help', 'Help Topics');
    cy.paintApp()
      .find('paint-dialog-help-topics')
      .should('not.have.attr', 'hidden');
    chosenTab().should('equal', 'Contents');
  });

  describe('with content', () => {
    beforeEach(() => {
      cy.paintApp()
        .find('paint-help')
        .then(($help) => {
          ($help[0] as HTMLElement & { content: unknown }).content = CONTENT;
        });
      cy.pressKeys('F1');
      cy.dialog(HELP_TOPICS);
    });

    it('puts the focus into the page of a clicked tab', () => {
      helpTopics().find('[role="tab"]').contains('Index').click();
      chosenTab().should('equal', 'Index');
      focusedPart().should('equal', 'input');
      helpTopics().find('[role="tab"]').contains('Contents').click();
      focusedPart().should('equal', 'tree');
    });

    it('keeps the focus on the tab strip for the chosen tab and Ctrl+Tab', () => {
      focusedPart().should('equal', 'tree');
      helpTopics().find('[role="tab"]').contains('Contents').click();
      focusedPart().should('equal', 'tabs');
      cy.pressKeys('Ctrl+Tab');
      chosenTab().should('equal', 'Index');
      focusedPart().should('equal', 'tabs');
    });

    it('offers eleven topics in ten rows with a scroll bar', () => {
      cy.pressKeys('Ctrl+Tab');
      helpTopics()
        .find('input')
        .then(($input) => {
          const input = $input[0] as HTMLInputElement;
          input.value = 'shared';
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      cy.pressKeys('Enter');
      helpTopics()
        .find('paint-dialog-help-chooser')
        .find('.row')
        .should('have.length', 10);
      helpTopics()
        .find('paint-dialog-help-chooser')
        .find('paint-scroll-bar')
        .should('exist');
      cy.pressKeys('Tab');
      helpTopics()
        .find('paint-dialog-help-chooser')
        .should(($chooser) => {
          const active = $chooser[0].shadowRoot?.activeElement;
          expect(active?.textContent?.trim()).to.equal('Display');
        });
    });

    it('moves seven rows with PgDn in the list of topics found', () => {
      cy.pressKeys('Ctrl+Tab');
      cy.pressKeys('Ctrl+Tab');
      chosenTab().should('equal', 'Find');
      helpTopics().find('.find-topics .row').should('have.length', 7);
      cy.pressKeys('Alt+C');
      focusedPart().should('equal', 'find-topics');
      const rowText = (selector: string) =>
        helpTopics().find(selector).invoke('text').invoke('trim');
      cy.pressKeys('PageDown');
      rowText('.find-topics .row.selected').should('equal', 'Topic 07');
      rowText('.find-topics .row:first-child').should('equal', 'Topic 01');
      cy.pressKeys('PageDown');
      rowText('.find-topics .row.selected').should('equal', 'Topic 14');
      rowText('.find-topics .row:first-child').should('equal', 'Topic 08');
      helpTopics()
        .find('.find-topics paint-scroll-bar')
        .should('not.have.attr', 'disabled');
    });

    // The application's own: Windows 95 has no wheel.
    it('scrolls the Index list by three rows a notch of the wheel', () => {
      cy.pressKeys('Ctrl+Tab');
      const rowText = (selector: string) =>
        helpTopics().find(selector).invoke('text').invoke('trim');
      helpTopics().find('.index-list .row').eq(1).click();
      rowText('.index-list .row.selected').should('equal', 'key 01');
      helpTopics().find('.index-list').trigger('wheel', {
        eventConstructor: 'WheelEvent',
        deltaY: 100,
        deltaMode: 0,
      });
      rowText('.index-list .row:first-child').should('equal', 'key 03');
      helpTopics().find('.index-list .row.selected').should('not.exist');
      helpTopics().find('.index-list').trigger('wheel', {
        eventConstructor: 'WheelEvent',
        deltaY: -100,
        deltaMode: 0,
      });
      rowText('.index-list .row:first-child').should('equal', 'key 00');
      rowText('.index-list .row.selected').should('equal', 'key 01');
    });

    it('adds up small turns of the wheel in each list on its own', () => {
      cy.pressKeys('Ctrl+Tab');
      const rowText = (selector: string) =>
        helpTopics().find(selector).invoke('text').invoke('trim');
      const turn = (deltaY: number, deltaX = 0, list = '.index-list') =>
        helpTopics()
          .find(list)
          .then(($list) => {
            const event = new WheelEvent('wheel', {
              deltaX,
              deltaY,
              bubbles: true,
              cancelable: true,
              composed: true,
            });
            $list[0].dispatchEvent(event);
            return event.defaultPrevented;
          });
      turn(20).should('equal', true);
      rowText('.index-list .row:first-child').should('equal', 'key 00');
      turn(20);
      rowText('.index-list .row:first-child').should('equal', 'key 01');
      turn(0, 50).should('equal', false);
      turn(-50);
      rowText('.index-list .row:first-child').should('equal', 'key 00');
      turn(20);
      cy.pressKeys('Ctrl+Tab');
      turn(20, 0, '.find-topics');
      // The list draws itself after the event: wait for that first.
      helpTopics().then(
        ($topics) =>
          ($topics[0] as unknown as { updateComplete: Promise<boolean> })
            .updateComplete,
      );
      rowText('.find-topics .row:first-child').should('equal', 'Topic 00');
      turn(20, 0, '.find-topics');
      rowText('.find-topics .row:first-child').should('equal', 'Topic 01');
    });

    it('keeps a disabled scroll bar on a Find list whose rows fit', () => {
      cy.pressKeys('Ctrl+Tab');
      cy.pressKeys('Ctrl+Tab');
      helpTopics()
        .find('input')
        .then(($input) => {
          const input = $input[0] as HTMLInputElement;
          input.value = 'zz';
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      helpTopics().find('.find-words .row').should('have.length', 0);
      helpTopics()
        .find('.find-words paint-scroll-bar')
        .should('have.attr', 'disabled');
    });

    it('chooses no word with Shift+Space', () => {
      cy.pressKeys('Ctrl+Tab');
      cy.pressKeys('Ctrl+Tab');
      chosenTab().should('equal', 'Find');
      cy.pressKeys('Alt+S');
      focusedPart().should('equal', 'find-words');
      cy.pressKeys('Space');
      helpTopics().find('.find-words .row.selected').should('have.length', 1);
      const selectedText = () =>
        helpTopics()
          .find('.find-words .row.selected')
          .invoke('text')
          .invoke('trim');
      selectedText().then((first) => {
        cy.pressKeys('ArrowDown');
        cy.pressKeys('Shift+Space');
        helpTopics().then(
          ($topics) =>
            ($topics[0] as unknown as { updateComplete: Promise<boolean> })
              .updateComplete,
        );
        helpTopics().find('.find-words .row.selected').should('have.length', 1);
        selectedText().should('equal', first);
      });
    });

    it('tabs to the first term after Esc took a pop-up away', () => {
      cy.pressKeys('Enter');
      cy.pressKeys('ArrowDown');
      cy.pressKeys('Enter');
      topicWindow().find('.term').should('have.length', 2);
      // On the first term: without the rule, Tab would go on to the second.
      cy.pressKeys('Tab');
      cy.pressKeys('Enter');
      topicWindow().find('.popup').should('exist');
      cy.pressKeys('Escape');
      topicWindow().find('.popup').should('not.exist');
      cy.pressKeys('Tab');
      topicWindow().should(($topic) => {
        const active = $topic[0].shadowRoot?.activeElement;
        expect(active?.textContent?.trim()).to.equal('one');
      });
    });

    it('shows a button of the topic window pushed under a finger', () => {
      cy.pressKeys('Enter');
      cy.pressKeys('ArrowDown');
      cy.pressKeys('Enter');
      const finger = (type: string, dy = 0) =>
        topicWindow()
          .find('.bar button')
          .first()
          .then(($button) => {
            const { left, top } = $button[0].getBoundingClientRect();
            $button[0].dispatchEvent(
              new PointerEvent(type, {
                bubbles: true,
                composed: true,
                pointerId: 7,
                pointerType: 'touch',
                clientX: left + 10,
                clientY: top + 8 + dy,
              }),
            );
          });
      finger('pointerdown');
      topicWindow().find('.bar button[data-touch="in"]').should('exist');
      finger('pointermove', 60);
      topicWindow().find('.bar button[data-touch="out"]').should('exist');
      finger('pointerup', 60);
      topicWindow().find('.bar button[data-touch]').should('not.exist');
      // The help draws itself after the lift: wait for that first.
      cy.paintApp()
        .find('paint-help')
        .then(
          ($help) =>
            ($help[0] as unknown as { updateComplete: Promise<boolean> })
              .updateComplete,
        );
      const shownTopics = () =>
        cy.paintApp().find('paint-dialog-help-topics:not([hidden])');
      shownTopics().should('not.exist');
      finger('pointerdown');
      finger('pointerup');
      shownTopics().should('exist');
    });
  });
});
