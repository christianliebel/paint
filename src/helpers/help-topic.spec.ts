import { breakHelpTextAt } from './dialog-help';
import {
  endTitleDragByKey,
  getPopupBox,
  getFollowStep,
  getHeldKeyStep,
  getPopupLineWidth,
  getTitleDragKey,
  getTopicKey,
  getTopicScroll,
  isBrowserKey,
  isHoldLost,
} from './help-topic';

describe('the topic window', () => {
  // Measured: Esc, B, T, O, Tab, Enter and PgDn act; Backspace and C not.
  it.each`
    key            | letter       | does
    ${'Escape'}    | ${undefined} | ${'close'}
    ${'b'}         | ${'b'}       | ${'back'}
    ${'T'}         | ${'t'}       | ${'topics'}
    ${'o'}         | ${'o'}       | ${'options'}
    ${'Tab'}       | ${undefined} | ${'next'}
    ${'Enter'}     | ${undefined} | ${'activate'}
    ${'PageDown'}  | ${undefined} | ${'page-down'}
    ${'Backspace'} | ${undefined} | ${undefined}
    ${'c'}         | ${'c'}       | ${undefined}
  `('does $does for $key', ({ key, letter, does }) => {
    expect(getTopicKey(key, letter)).toBe(does);
  });

  // Measured: Ctrl+C copies the topic, C alone does nothing.
  it('copies with Ctrl+C', () => {
    expect(getTopicKey('c', 'c', true)).toBe('copy');
    expect(getTopicKey('c', 'c', false)).toBeUndefined();
    expect(getTopicKey('Insert', undefined, true)).toBe('copy');
    expect(getTopicKey('Insert', undefined, false)).toBeUndefined();
  });

  // Measured: PgUp, the arrows, Home and End scroll the text.
  it.each`
    key            | does
    ${'PageUp'}    | ${'page-up'}
    ${'ArrowDown'} | ${'line-down'}
    ${'ArrowUp'}   | ${'line-up'}
    ${'Home'}      | ${'start'}
    ${'End'}       | ${'end'}
  `('does $does for $key', ({ key, does }) => {
    expect(getTopicKey(key, undefined)).toBe(does);
  });

  // Measured in a view of 256 pixels: a line of 15, a page of 241, and the
  // text's end half a view down at the end.
  it('scrolls the text by lines and pages, to half a view past its end', () => {
    expect(getTopicScroll(1000, 256)).toEqual({
      line: 15,
      page: 241,
      max: 872,
    });
    expect(getTopicScroll(257, 256).max).toBe(129);
  });

  // Measured: 528 pixels of text, down to Related Topics, scroll 300 in a
  // view of 456 and 400 in one of 256.
  it('leaves the space below the last line out of the range', () => {
    expect(getTopicScroll(528 + 15, 456, 15).max).toBe(300);
    expect(getTopicScroll(528 + 15, 256, 15).max).toBe(400);
  });

  // Measured: 528 pixels of text in views of 253 to 258 rows; the half of
  // an odd view is rounded up.
  it.each`
    view   | max
    ${253} | ${401}
    ${254} | ${401}
    ${255} | ${400}
    ${256} | ${400}
    ${257} | ${399}
    ${258} | ${399}
  `('scrolls to $max in a view of $view', ({ view, max }) => {
    expect(getTopicScroll(528 + 15, view, 15).max).toBe(max);
  });

  // Measured: a text that fits into its view does not scroll.
  it('does not scroll a text that fits', () => {
    expect(getTopicScroll(256, 256).max).toBe(0);
    expect(getTopicScroll(100, 0).page).toBe(15);
  });

  // Measured: "copy" (ink from x 602 to 627, underline row 162) gave a
  // pop-up with its shadow from 478 to 745, its top at 162. Centred on the
  // ink, the pop-up lies 3 pixels further right here: which box of the
  // term the help centres on is not known. At the left edge the frame
  // starts at x 2, the width kept; a term near the top still has its
  // pop-up below it; one that fits stays centred.
  it.each`
    left   | top    | width | height | x      | y
    ${602} | ${148} | ${26} | ${99}  | ${481} | ${162}
    ${760} | ${560} | ${30} | ${99}  | ${530} | ${457}
    ${102} | ${80}  | ${26} | ${99}  | ${2}   | ${94}
    ${141} | ${80}  | ${32} | ${99}  | ${23}  | ${94}
  `(
    'places a pop-up for a term at ($left, $top)',
    ({ left, top, width, height, x, y }) => {
      const room = { x: 0, y: 0, width: 800, height: 600 };
      expect(
        getPopupBox(
          { x: left, y: top, width, height: 14 },
          { width: 262, height },
          room,
        ),
      ).toEqual({ x, y, width: 262, height });
    },
  );

  // Measured: at the right edge the frame ends at 791, the shadow at 797;
  // at the bottom (underline 417, frame 175 high, shadow to 597) it stays
  // below, two rows lower it moves up by 2, three rows lower it goes above,
  // the shadow ending 3 rows above the ink, whose top is 10 rows above the
  // underline: 13 rows above the underline.
  it.each`
    underline | x      | y
    ${417}    | ${524} | ${417}
    ${419}    | ${524} | ${417}
    ${420}    | ${524} | ${227}
    ${447}    | ${524} | ${254}
  `(
    'keeps a pop-up off the edges (underline $underline)',
    ({ underline, x, y }) => {
      const room = { x: 0, y: 0, width: 800, height: 600 };
      expect(
        getPopupBox(
          { x: 673, y: underline - 14, width: 34, height: 14 },
          { width: 268, height: 175 },
          room,
        ),
      ).toEqual({ x, y, width: 268, height: 175 });
    },
  );

  /**
   * Measures a text of "words" that are their own widths in pixels, with
   * spaces of 4 pixels.
   */
  const measure = (text: string): number =>
    text
      .split(' ')
      .map(Number)
      .reduce((sum, width) => sum + width, 0) +
    4 * (text.split(' ').length - 1);

  // Measured: the pop-ups broke their lines at a width in [244, 245] in a
  // window of 281, [322, 328] in one of 360, [264, 269] in one of 300, and
  // at 211 in one of 225.
  it.each`
    window | width
    ${281} | ${245}
    ${360} | ${324}
    ${300} | ${264}
    ${225} | ${211}
  `('breaks pop-ups at $width in a window of $window', ({ window, width }) => {
    expect(getPopupLineWidth(window)).toBe(width);
  });

  // Measured: greedy lines; pop-up 5 in the window of 281 had a line of 244
  // and pop-ups 1 and 2 broke where a line would have been 246.
  it.each`
    text                  | lines
    ${'200 40'}           | ${['200 40']}
    ${'200 41'}           | ${['200 41']}
    ${'200 42'}           | ${['200', '42']}
    ${'224 210 226'}      | ${['224', '210', '226']}
    ${'100 100 37 10 10'} | ${['100 100 37', '10 10']}
    ${' 200  40\n'}       | ${['200 40']}
  `('breaks "$text" into $lines', ({ text, lines }) => {
    expect(breakHelpTextAt(text, measure, getPopupLineWidth(281))).toEqual(
      lines,
    );
  });

  // Measured: with the title or the frame held, Esc put the window back
  // and Enter ended the move or the sizing; Tab, a push button's letter,
  // Alt with a letter and F1 did nothing; with the title held, an arrow
  // moved the window 9 pixels its way.
  it.each`
    key            | does
    ${'Escape'}    | ${'back'}
    ${'Enter'}     | ${'end'}
    ${'Tab'}       | ${'drop'}
    ${'o'}         | ${'drop'}
    ${'F1'}        | ${'drop'}
    ${'ArrowDown'} | ${'move'}
  `('does $does for $key while the title is held', ({ key, does }) => {
    expect(getTitleDragKey(key)).toBe(does);
  });

  it.each`
    key             | x     | y
    ${'ArrowDown'}  | ${0}  | ${9}
    ${'ArrowUp'}    | ${0}  | ${-9}
    ${'ArrowRight'} | ${9}  | ${0}
    ${'ArrowLeft'}  | ${-9} | ${0}
    ${'Tab'}        | ${0}  | ${0}
  `('moves ($x, $y) for $key while the title is held', ({ key, x, y }) => {
    expect(getHeldKeyStep(key)).toEqual({ x, y });
  });

  // The application's own: keys of the browser keep what it does with them.
  it.each`
    key          | ctrlKey  | metaKey  | isComposing | browser
    ${'r'}       | ${true}  | ${false} | ${false}    | ${true}
    ${'l'}       | ${false} | ${true}  | ${false}    | ${true}
    ${'F5'}      | ${false} | ${false} | ${false}    | ${true}
    ${'F12'}     | ${false} | ${false} | ${false}    | ${true}
    ${'Control'} | ${true}  | ${false} | ${false}    | ${true}
    ${'Shift'}   | ${false} | ${false} | ${false}    | ${true}
    ${'Alt'}     | ${false} | ${false} | ${false}    | ${true}
    ${'Process'} | ${false} | ${false} | ${false}    | ${true}
    ${'a'}       | ${false} | ${false} | ${true}     | ${true}
    ${'a'}       | ${false} | ${false} | ${false}    | ${false}
    ${'F1'}      | ${false} | ${false} | ${false}    | ${false}
    ${'Tab'}     | ${false} | ${false} | ${false}    | ${false}
    ${'Escape'}  | ${false} | ${false} | ${false}    | ${false}
  `(
    "takes $key with Ctrl $ctrlKey, Command $metaKey, composed $isComposing as the browser's: $browser",
    ({ key, ctrlKey, metaKey, isComposing, browser }) => {
      expect(isBrowserKey({ key, ctrlKey, metaKey, isComposing })).toBe(
        browser,
      );
    },
  );

  const press = (key: string, ctrlKey = false) => ({
    key,
    ctrlKey,
    metaKey: false,
    isComposing: false,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    stopPropagation: jest.fn(),
  });

  it('takes every key while the title is held, and only then', () => {
    const ended: boolean[] = [];
    const window = (held: boolean) => ({
      mousePosition: held ? { clientX: 0, clientY: 0 } : null,
      position: { x: 510, y: 59 },
      moveWindow: jest.fn(),
      endTitleDrag: (back: boolean) => {
        ended.push(back);
        return held;
      },
    });
    const escape = press('Escape');
    expect(
      endTitleDragByKey(escape as unknown as KeyboardEvent, window(true)),
    ).toBe(true);
    expect(escape.defaultPrevented).toBe(true);
    expect(escape.stopPropagation).toHaveBeenCalled();
    const tab = press('Tab');
    expect(
      endTitleDragByKey(tab as unknown as KeyboardEvent, window(true)),
    ).toBe(true);
    expect(tab.defaultPrevented).toBe(true);
    expect(tab.stopPropagation).toHaveBeenCalled();
    const reload = press('r', true);
    expect(
      endTitleDragByKey(reload as unknown as KeyboardEvent, window(true)),
    ).toBe(true);
    expect(reload.defaultPrevented).toBe(false);
    expect(reload.stopPropagation).toHaveBeenCalled();
    const enter = press('Enter');
    expect(
      endTitleDragByKey(enter as unknown as KeyboardEvent, window(false)),
    ).toBe(false);
    expect(enter.defaultPrevented).toBe(false);
    expect(enter.stopPropagation).not.toHaveBeenCalled();
    expect(endTitleDragByKey(press('Enter') as never, window(true))).toBe(true);
    expect(endTitleDragByKey(press('Escape') as never, undefined)).toBe(false);
    expect(ended).toEqual([true, false]);
  });

  // Measured: the title held, Down moved the window from a top of 59 to 68.
  it('moves the window by an arrow while the title is held', () => {
    const window = {
      mousePosition: { clientX: 0, clientY: 0 },
      position: { x: 510, y: 59 },
      moveWindow: jest.fn(),
      endTitleDrag: jest.fn(),
    };
    endTitleDragByKey(press('ArrowDown') as never, window);
    endTitleDragByKey(press('ArrowLeft') as never, window);
    expect(window.position).toEqual({ x: 501, y: 68 });
    expect(window.moveWindow).toHaveBeenCalledTimes(2);
    expect(window.endTitleDrag).not.toHaveBeenCalled();
  });

  // The application's own: the click of a pointer and the browser's menu
  // follow a press and are taken; a key's click, and what a page makes up,
  // pass; the next press or key after the release ends the watch.
  it.each`
    type             | isTrusted | detail | released | step
    ${'click'}       | ${true}   | ${1}   | ${true}  | ${'drop'}
    ${'click'}       | ${true}   | ${0}   | ${true}  | ${'pass'}
    ${'click'}       | ${false}  | ${1}   | ${true}  | ${'pass'}
    ${'contextmenu'} | ${true}   | ${0}   | ${false} | ${'drop'}
    ${'contextmenu'} | ${false}  | ${0}   | ${true}  | ${'pass'}
    ${'keydown'}     | ${true}   | ${0}   | ${true}  | ${'end'}
    ${'keydown'}     | ${true}   | ${0}   | ${false} | ${'pass'}
    ${'pointerdown'} | ${true}   | ${0}   | ${true}  | ${'end'}
    ${'pointerdown'} | ${true}   | ${0}   | ${false} | ${'pass'}
  `(
    'takes a $type, trusted $isTrusted, detail $detail, released $released: $step',
    ({ type, isTrusted, detail, released, step }) => {
      expect(getFollowStep({ type, isTrusted, detail }, released)).toBe(step);
    },
  );

  // The application's own: a hold whose release went unheard ends at the
  // next move of its pointer, or of the mouse, with no button held.
  it.each`
    held         | pointerId | pointerType | buttons | lost
    ${1}         | ${1}      | ${'mouse'}  | ${0}    | ${true}
    ${1}         | ${1}      | ${'mouse'}  | ${1}    | ${false}
    ${7}         | ${7}      | ${'touch'}  | ${0}    | ${true}
    ${7}         | ${8}      | ${'touch'}  | ${0}    | ${false}
    ${7}         | ${1}      | ${'mouse'}  | ${0}    | ${true}
    ${7}         | ${1}      | ${'mouse'}  | ${1}    | ${false}
    ${undefined} | ${1}      | ${'mouse'}  | ${0}    | ${false}
  `(
    'takes the hold of $held as lost at a move of $pointerId ($pointerType) with buttons $buttons: $lost',
    ({ held, pointerId, pointerType, buttons, lost }) => {
      expect(isHoldLost(held, { pointerId, pointerType, buttons })).toBe(lost);
    },
  );
});
