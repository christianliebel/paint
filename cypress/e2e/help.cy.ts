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

/**
 * Gives the help the given content, opens Help Topics on its Index and
 * types the given word into its field.
 */
const typeInIndex = (content: unknown, word: string) => {
  cy.paintApp()
    .find('paint-help')
    .then(($help) => {
      ($help[0] as HTMLElement & { content: unknown }).content = content;
    });
  cy.pressKeys('F1');
  cy.dialog(HELP_TOPICS);
  cy.pressKeys('Ctrl+Tab');
  helpTopics()
    .find('input')
    .then(($input) => {
      const input = $input[0] as HTMLInputElement;
      input.value = word;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
};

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
   * Yields the caption of the Contents tab's top row.
   */
  const topRow = () =>
    helpTopics()
      .find('[role="treeitem"] .caption')
      .first()
      .invoke('text')
      .invoke('trim');

  const firstButton = () =>
    cy
      .dialog(HELP_TOPICS)
      .find('paint-button')
      .first()
      .invoke('text')
      .invoke('trim');

  const selectedTreeRow = () =>
    helpTopics().find('[role="treeitem"][aria-selected="true"]');

  /**
   * Opens Help Topics on content of three books, the third one open, and
   * selects the first book, which two clicks on the scroll bar's down
   * arrow then move above the view.
   */
  const selectBookAboveView = () => {
    const book = (title: string, from: number, count: number) => ({
      title,
      entries: Array.from({ length: count }, (_, index) => ({
        topic: `t${from + index}`,
      })),
    });
    cy.paintApp()
      .find('paint-help')
      .then(($help) => {
        ($help[0] as HTMLElement & { content: unknown }).content = {
          ...CONTENT,
          books: [
            book('First', 0, 6),
            book('Second', 0, 0),
            book('Third', 6, 14),
          ],
        };
      });
    cy.pressKeys('F1');
    cy.dialog(HELP_TOPICS);
    cy.pressKeys('ArrowDown');
    cy.pressKeys('ArrowDown');
    cy.pressKeys('NumpadAdd');
    cy.pressKeys('ArrowUp');
    cy.pressKeys('ArrowUp');
    topRow().should('equal', 'First');
    helpTopics().find('.tree paint-scroll-bar').click('bottom');
    helpTopics().find('.tree paint-scroll-bar').click('bottom');
    topRow().should('equal', 'Third');
    selectedTreeRow().should('not.exist');
  };

  // Measured in Windows 95 Paint: plus of the keypad on a closed book that
  // the scroll bar's down arrow had moved above the view opened the book,
  // the view did not scroll and the book stayed selected out of view; a
  // click on the Index tab and back on Contents made it the top row.
  it('keeps the view for plus on a book above it', () => {
    selectBookAboveView();
    cy.pressKeys('NumpadAdd');
    topRow().should('equal', 'Topic 01');
    selectedTreeRow().should('not.exist');
    helpTopics().find('.tree').should('not.have.attr', 'aria-activedescendant');
    firstButton().should('equal', 'Open');
    helpTopics().find('[role="tab"]').contains('Index').click();
    helpTopics().find('[role="tab"]').contains('Contents').click();
    topRow().should('equal', 'First');
    selectedTreeRow()
      .find('.caption')
      .invoke('text')
      .invoke('trim')
      .should('equal', 'First');
  });

  // Measured in Windows 95 Paint: the Open push button on a book above the
  // view opened it as plus does, and the button read Close; Alt+C did
  // nothing; Close then closed the book and made it the top row.
  it('opens and closes a book above the view with its push button', () => {
    selectBookAboveView();
    cy.dialog(HELP_TOPICS).clickButton('Open');
    topRow().should('equal', 'Topic 01');
    firstButton().should('equal', 'Close');
    selectedTreeRow().should('not.exist');
    cy.pressKeys('Alt+C');
    topRow().should('equal', 'Topic 01');
    cy.dialog(HELP_TOPICS).clickButton('Close');
    topRow().should('equal', 'First');
    selectedTreeRow()
      .find('.caption')
      .invoke('text')
      .invoke('trim')
      .should('equal', 'First');
    firstButton().should('equal', 'Open');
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

  it('keeps Topics Found in the room at the left and at the bottom', () => {
    cy.paintApp()
      .find('paint-help')
      .then(($help) => {
        ($help[0] as HTMLElement & { content: unknown }).content = CONTENT;
      });
    cy.pressKeys('F1');
    cy.dialog(HELP_TOPICS);
    cy.pressKeys('Ctrl+Tab');
    // Help Topics moved partly out of the room, as a drag can leave it.
    helpTopics().then(($topics) => {
      const window = $topics[0].shadowRoot!.querySelector(
        'paint-window',
      ) as unknown as { position: { x: number; y: number } };
      const view = $topics[0].ownerDocument.defaultView!;
      window.position = { x: -100, y: view.innerHeight - 200 };
    });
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
      .should(($chooser) => {
        const frame = $chooser[0]
          .shadowRoot!.querySelector('paint-window')!
          .getBoundingClientRect();
        const view = $chooser[0].ownerDocument.defaultView!;
        expect([frame.left, frame.bottom]).to.deep.equal([0, view.innerHeight]);
      });
  });

  it('fits Topics Found to the topics of another entry chosen meanwhile', () => {
    const long =
      'A title of a topic that is long enough to widen the window of the ' +
      'topics found';
    cy.paintApp()
      .find('paint-help')
      .then(($help) => {
        ($help[0] as HTMLElement & { content: unknown }).content = {
          ...CONTENT,
          topics: CONTENT.topics.map((topic, index) => {
            if (index < 18) {
              return topic;
            }
            const keywords = [...topic.keywords, { entry: 'shared wide' }];
            return index === 19
              ? { ...topic, title: long, keywords }
              : { ...topic, keywords };
          }),
        };
      });
    cy.pressKeys('F1');
    cy.dialog(HELP_TOPICS);
    cy.pressKeys('Ctrl+Tab');
    helpTopics()
      .find('input')
      .then(($input) => {
        const input = $input[0] as HTMLInputElement;
        input.value = 'shared';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    cy.pressKeys('Enter');
    const frame = () =>
      helpTopics()
        .find('paint-dialog-help-chooser')
        .then(($chooser) =>
          $chooser[0]
            .shadowRoot!.querySelector('paint-window')!
            .getBoundingClientRect(),
        );
    helpTopics()
      .find('paint-dialog-help-chooser')
      .find('.row')
      .should('have.length', 10);
    frame().its('width').should('equal', 294);
    // Topics Found dragged by its title to the right.
    let dragged = { left: 0, top: 0 };
    helpTopics()
      .find('paint-dialog-help-chooser')
      .find('div.title-bar')
      .then(($title) => {
        const title = $title[0];
        const page = title.ownerDocument.documentElement;
        const { left, top } = title.getBoundingClientRect();
        pointAt(title, 'pointerdown', { x: left + 40, y: top + 4 });
        cy.tick(1000);
        cy.wrap(null).then(() => {
          pointAt(page, 'pointermove', { x: left + 540, y: top + 44 });
          pointAt(page, 'pointerup', { x: left + 540, y: top + 44 });
        });
      });
    frame().then((box) => {
      dragged = { left: box.left, top: box.top };
      expect(box.left).to.be.greaterThan(600);
    });
    // Help Topics takes presses while Topics Found is open.
    helpTopics()
      .find('.index-list .row')
      .contains('shared wide')
      .then(($row) => {
        const row = $row[0];
        const view = row.ownerDocument.defaultView!;
        const init = { bubbles: true, composed: true, button: 0 };
        row.dispatchEvent(
          new view.PointerEvent('pointerdown', { ...init, pointerId: 1 }),
        );
        row.dispatchEvent(new view.MouseEvent('dblclick', init));
      });
    helpTopics()
      .find('paint-dialog-help-chooser')
      .should(($chooser) => {
        const root = $chooser[0].shadowRoot!;
        expect(root.querySelectorAll('.row')).to.have.length(2);
        const style = getComputedStyle(root.querySelector('.list-inside')!);
        const context = $chooser[0].ownerDocument
          .createElement('canvas')
          .getContext('2d')!;
        context.font = [
          style.fontStyle,
          style.fontWeight,
          style.fontSize,
          style.fontFamily,
        ].join(' ');
        const width = Math.ceil(context.measureText(long).width) + 54;
        expect(width).to.be.greaterThan(296);
        const box = root.querySelector('paint-window')!.getBoundingClientRect();
        const view = $chooser[0].ownerDocument.defaultView!;
        expect(box.width).to.equal(width);
        // Kept in the room from where it was dragged.
        expect(box.left).to.equal(
          Math.min(dragged.left, view.innerWidth - width),
        );
        expect(box.top).to.equal(dragged.top);
      });
  });

  // Lower than the window, and lower than the list too.
  for (const height of [220, 150]) {
    it(`opens Topics Found in a view ${height} high without moving the page`, () => {
      cy.viewport(600, height);
      typeInIndex(CONTENT, 'shared');
      cy.pressKeys('Enter');
      helpTopics()
        .find('paint-dialog-help-chooser')
        .should(($chooser) => {
          const root = $chooser[0].shadowRoot!;
          expect(root.activeElement).to.have.class('list-frame');
          const doc = $chooser[0].ownerDocument;
          expect(doc.defaultView!.scrollY).to.equal(0);
          expect(doc.documentElement.scrollTop).to.equal(0);
          const box = root
            .querySelector('paint-window')!
            .getBoundingClientRect();
          expect(box.top).to.be.at.least(0);
        });
    });
  }

  it('widens Topics Found for its longest title', () => {
    const long =
      'A title of a topic that is long enough to widen the window of the ' +
      'topics found beyond the room on its right';
    cy.paintApp()
      .find('paint-help')
      .then(($help) => {
        ($help[0] as HTMLElement & { content: unknown }).content = {
          ...CONTENT,
          topics: CONTENT.topics.map((topic, index) =>
            index === 3 ? { ...topic, title: long } : topic,
          ),
        };
      });
    // Help Topics at the right edge: Topics Found would leave the room.
    cy.window().then((window) =>
      window.localStorage.setItem(
        'paint.helpTopicsPlace',
        JSON.stringify({ x: 5000, y: 50 }),
      ),
    );
    cy.pressKeys('F1');
    cy.dialog(HELP_TOPICS);
    cy.pressKeys('Ctrl+Tab');
    helpTopics()
      .find('input')
      .then(($input) => {
        const input = $input[0] as HTMLInputElement;
        input.value = 'shared';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    cy.pressKeys('Enter');
    const chooser = () => helpTopics().find('paint-dialog-help-chooser');
    const fitsTitle = (least: number) =>
      chooser().should(($chooser) => {
        const root = $chooser[0].shadowRoot!;
        const box = (selector: string) =>
          root.querySelector(selector)!.getBoundingClientRect();
        const style = getComputedStyle(root.querySelector('.list-inside')!);
        const context = $chooser[0].ownerDocument
          .createElement('canvas')
          .getContext('2d')!;
        context.font = [
          style.fontStyle,
          style.fontWeight,
          style.fontSize,
          style.fontFamily,
        ].join(' ');
        // The frame is 54 pixels wider than the title; the list and the
        // buttons follow its right edge, which stays in the room.
        const width = Math.ceil(context.measureText(long).width) + 54;
        expect(width).to.be.greaterThan(least);
        const frame = box('paint-window');
        expect(frame.width).to.equal(width);
        expect(frame.right).to.equal(
          $chooser[0].ownerDocument.defaultView!.innerWidth,
        );
        expect(box('.list-frame').width).to.equal(width - 28);
        const [display, cancel] = [
          ...root.querySelectorAll('paint-button'),
        ].map((button) => button.getBoundingClientRect().left - frame.left);
        expect([display, cancel]).to.deep.equal([width - 170, width - 89]);
      });
    fitsTitle(407);
    // Measured again when fonts arrive, in the font the rows have then.
    cy.paintApp().then(($app) => {
      $app[0].style.fontSize = '14px';
      $app[0].ownerDocument.fonts.dispatchEvent(new Event('loadingdone'));
    });
    fitsTitle(520);
  });

  it('dots the focus rectangle of Topics Found in yellow and navy', () => {
    const corner = (root: ShadowRoot | null | undefined, selector: string) =>
      getComputedStyle(root!.querySelector(selector)!)
        .getPropertyValue('--focus-corner')
        .trim();
    typeInIndex(CONTENT, 'shared');
    cy.pressKeys('ArrowDown');
    helpTopics().then(($topics) => {
      $topics[0].shadowRoot!.querySelector<HTMLElement>('.index-list')!.focus();
    });
    helpTopics().should(($topics) => {
      expect(
        corner($topics[0].shadowRoot, '.index-list .row.focused'),
      ).to.equal('black');
    });
    cy.pressKeys('Enter');
    helpTopics()
      .find('paint-dialog-help-chooser')
      .should(($chooser) => {
        expect(corner($chooser[0].shadowRoot, '.row.focused')).to.equal(
          'rgb(255 255 127)',
        );
        expect(
          getComputedStyle(
            $chooser[0].shadowRoot!.querySelector('.row.focused')!,
          ).getPropertyValue('--focus-dot'),
        ).to.match(/rgb\(0,? 0,? 128\)|navy|000080/);
      });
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

    it('begins a new search in the tree a second after a letter', () => {
      const selectedRow = () =>
        helpTopics()
          .find('[role="treeitem"][aria-selected="true"] .caption')
          .invoke('text')
          .invoke('trim');
      cy.pressKeys('Enter');
      cy.pressKeys('b');
      // The page's clock, which the time stamps of its keys count in, once
      // the b has gone in.
      let typed = 0;
      cy.window().then((view) => {
        typed = view.performance.now();
      });
      selectedRow().should('equal', 'Book 1');
      // Joined to the b for longer, "bt" would begin no row: the t follows
      // once more than the second of the tree has passed on that clock.
      cy.window().should((view) => {
        expect(view.performance.now()).to.be.greaterThan(typed + 1050);
      });
      cy.pressKeys('t');
      selectedRow().should('equal', 'Topic 00');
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

    it('chooses no row with the middle or the right button', () => {
      /**
       * Presses a button on the element as the browser does, and yields
       * whether the page kept the browser from acting on the mousedown,
       * once the page has drawn the result.
       */
      const press = (
        element: Cypress.Chainable<JQuery<HTMLElement>>,
        button: number,
      ) =>
        element.then(($element) => {
          const target = $element[0];
          const view = target.ownerDocument.defaultView!;
          const { left, top, height } = target.getBoundingClientRect();
          const init = {
            bubbles: true,
            composed: true,
            cancelable: true,
            button,
            buttons: [1, 4, 2][button],
            clientX: left + 3,
            clientY: top + height / 2,
          };
          const pointer = { ...init, pointerId: 1, pointerType: 'mouse' };
          target.dispatchEvent(new view.PointerEvent('pointerdown', pointer));
          const down = new view.MouseEvent('mousedown', init);
          target.dispatchEvent(down);
          target.dispatchEvent(
            new view.PointerEvent('pointerup', { ...pointer, buttons: 0 }),
          );
          target.dispatchEvent(
            new view.MouseEvent('mouseup', { ...init, buttons: 0 }),
          );
          // After the next frame, when the help has drawn what changed.
          return new Cypress.Promise<boolean>((resolve) =>
            view.requestAnimationFrame(() => resolve(down.defaultPrevented)),
          );
        });
      /**
       * The texts of the selected rows in the given part of Help Topics.
       */
      const texts = (root: ParentNode | null | undefined, selector: string) =>
        [...(root?.querySelectorAll(selector) ?? [])]
          .map((row) => row.textContent?.trim())
          .join(' ');
      const selected = (selector: string) => (root: ShadowRoot) =>
        texts(root, `${selector}.selected`);
      const chooser = () => helpTopics().find('paint-dialog-help-chooser');
      const lists = [
        {
          // On the caption: a press right of it does nothing anyway.
          press: () => helpTopics().find('[role="treeitem"] .caption').eq(2),
          selected: (root: ShadowRoot) =>
            texts(root, '[role="treeitem"][aria-selected="true"] .caption'),
          before: 'Book 1',
          after: 'Topic 01',
          open: () => cy.pressKeys('Enter'),
        },
        {
          press: () => helpTopics().find('.index-list .row').eq(2),
          selected: selected('.index-list .row'),
          before: '',
          after: 'key 02',
          open: () =>
            helpTopics().find('[role="tab"]').contains('Index').click(),
        },
        {
          press: () => helpTopics().find('.find-topics .row').eq(2),
          selected: selected('.find-topics .row'),
          before: 'Topic 00',
          after: 'Topic 02',
          open: () =>
            helpTopics().find('[role="tab"]').contains('Find').click(),
        },
        {
          press: () => helpTopics().find('.find-words .row').eq(2),
          selected: selected('.find-words .row'),
          before: '00 01 02 03 04 05 06',
          after: '02',
        },
        {
          press: () => chooser().find('.row').eq(2),
          selected: (root: ShadowRoot) =>
            texts(
              root.querySelector('paint-dialog-help-chooser')?.shadowRoot,
              '.row.selected',
            ),
          before: 'Topic 00',
          after: 'Topic 02',
          open: () => {
            helpTopics().find('[role="tab"]').contains('Index').click();
            helpTopics()
              .find('input')
              .then(($input) => {
                const input = $input[0] as HTMLInputElement;
                input.value = 'shared';
                input.dispatchEvent(new Event('input', { bubbles: true }));
              });
            cy.pressKeys('Enter');
          },
        },
      ];
      lists.forEach((list) => {
        const shows = (text: string) =>
          helpTopics().should(($topics) => {
            expect(list.selected($topics[0].shadowRoot!)).to.equal(text);
          });
        list.open?.();
        shows(list.before);
        [1, 2].forEach((button) => {
          press(list.press(), button).should('be.true');
          shows(list.before);
        });
        press(list.press(), 0).should('be.false');
        shows(list.after);
      });
    });

    const chooser = () => helpTopics().find('paint-dialog-help-chooser');
    const rowText = (selector: string) =>
      chooser().find(selector).first().invoke('text').invoke('trim');
    /**
     * Opens Topics Found for the Index entry that eleven topics share.
     */
    const openSharedTopics = () => {
      cy.pressKeys('Ctrl+Tab');
      helpTopics()
        .find('input')
        .then(($input) => {
          const input = $input[0] as HTMLInputElement;
          input.value = 'shared';
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      cy.pressKeys('Enter');
    };

    it('scrolls Topics Found for letters, not other keys, keeping its row', () => {
      openSharedTopics();
      chooser().find('.list-frame').trigger('wheel', {
        eventConstructor: 'WheelEvent',
        deltaY: 100,
        deltaMode: 0,
      });
      rowText('.row').should('equal', 'Topic 01');
      chooser().find('.row.selected').should('not.exist');
      chooser().find('.list-frame').trigger('keydown', {
        eventConstructor: 'KeyboardEvent',
        key: 'Home',
      });
      cy.pressKeys('ArrowUp');
      // After the next frame, when the list has drawn what changed.
      cy.window().then(
        (view) =>
          new Cypress.Promise<void>((resolve) =>
            view.requestAnimationFrame(() => resolve()),
          ),
      );
      rowText('.row').should('equal', 'Topic 01');
      chooser().find('.row.selected').should('not.exist');
      // A letter that finds the selected topic scrolls it into view.
      cy.pressKeys('t');
      rowText('.row').should('equal', 'Topic 00');
      rowText('.row.selected').should('equal', 'Topic 00');
      cy.pressKeys('ArrowDown');
      rowText('.row.selected').should('equal', 'Topic 01');
    });

    it('scrolls a topic chosen by a letter into view in Topics Found', () => {
      openSharedTopics();
      // Twenty topics with different first letters, A to T.
      chooser().then(($chooser) => {
        ($chooser[0] as HTMLElement & { topics: unknown }).topics = Array.from(
          { length: 20 },
          (_, index) => ({
            id: `t${index}`,
            title: `${String.fromCodePoint(65 + index)} topic`,
            keywords: [],
            body: [],
          }),
        );
      });
      rowText('.row.selected').should('equal', 'A topic');
      for (let turn = 0; turn < 5; turn++) {
        chooser().find('.list-frame').trigger('wheel', {
          eventConstructor: 'WheelEvent',
          deltaY: 100,
          deltaMode: 0,
        });
      }
      rowText('.row').should('equal', 'K topic');
      cy.pressKeys('b');
      rowText('.row.selected').should('equal', 'B topic');
      rowText('.row').should('equal', 'B topic');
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
