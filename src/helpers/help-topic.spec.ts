import { getPopupBox, getTopicKey, getTopicScroll } from './help-topic';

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

  // Not measured: a text that fits into its view.
  it('does not scroll a text that fits (not measured)', () => {
    expect(getTopicScroll(256, 256).max).toBe(0);
    expect(getTopicScroll(100, 0).page).toBe(15);
  });

  // Measured: "copy" (ink from x 602 to 627, underline row 162) gave a
  // pop-up with its shadow from 478 to 745, its top at 162. Centred on the
  // ink, the pop-up lies 3 pixels further right here: which box of the
  // term the help centres on is not known.
  it('centres a pop-up on its term, below it', () => {
    const room = { x: 0, y: 0, width: 800, height: 600 };
    expect(
      getPopupBox(
        { x: 602, y: 148, width: 26, height: 14 },
        { width: 262, height: 99 },
        room,
      ),
    ).toEqual({ x: 481, y: 162, width: 262, height: 99 });
    expect(
      getPopupBox(
        { x: 760, y: 560, width: 30, height: 14 },
        { width: 262, height: 99 },
        room,
      ),
    ).toEqual({ x: 532, y: 495, width: 262, height: 99 });
  });
});
