describe('About', () => {
  beforeEach(() => {
    cy.openPaint();
  });

  it('opens from Help > About Paint', () => {
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint').should('be.visible');
  });

  it('closes with its OK button', () => {
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint').clickButton('OK');
    cy.paintApp().find('paint-dialog-about').should('not.exist');
  });

  // Measured in Windows 95 Paint at True Color: the window is 348 by 283
  // pixels, its client area begins 3 pixels right of and 22 below its
  // corner, and OK, 75 by 23 pixels, lies at (255, 224) in it; the rule,
  // 250 pixels wide, at (78, 158).
  it('has the size and the places of its parts', () => {
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint').then(($window) => {
      const frame = $window[0].getBoundingClientRect();
      expect([frame.width, frame.height]).to.deep.equal([348, 283]);
      const place = (selector: string): number[] => {
        const part = $window[0]
          .querySelector(selector)
          ?.getBoundingClientRect();
        return part
          ? [
              part.left - frame.left - 3,
              part.top - frame.top - 22,
              part.width,
              part.height,
            ]
          : [];
      };
      expect(place('paint-button')).to.deep.equal([255, 224, 75, 23]);
      expect(place('paint-ruler')).to.deep.equal([78, 158, 250, 2]);
      expect(place('img')).to.deep.equal([11, 11, 32, 32]);
    });
  });

  // The application's own: with a larger font of the page, the lines move
  // down and the window grows instead of letting them overlap.
  it('lets its lines follow each other with a larger font', () => {
    cy.paintApp().then(($app) => {
      $app[0].style.font = '16px serif';
    });
    cy.menu('Help', 'About Paint');
    cy.dialog('About Paint').should(($window) => {
      const parts = [
        ...$window[0].querySelectorAll(
          '.content > :not(img, .values), .row > span',
        ),
      ].map((part) =>
        Object.assign(part.getBoundingClientRect(), {
          textContent: part.textContent,
        }),
      );
      expect(parts).to.have.length(11);
      const overlaps: string[] = [];
      parts.forEach((part, index) => {
        parts.slice(index + 1).forEach((other) => {
          // Parts that only touch may share a fraction of a pixel.
          if (
            part.left < other.right - 0.5 &&
            other.left < part.right - 0.5 &&
            part.top < other.bottom - 0.5 &&
            other.top < part.bottom - 0.5
          ) {
            overlaps.push(`${part.textContent} / ${other.textContent}`);
          }
        });
      });
      expect(overlaps).to.deep.equal([]);
      expect($window[0].getBoundingClientRect().height).to.be.above(283);
    });
  });
});
