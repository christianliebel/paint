import { getPopupBox, getTopicKey } from './help-topic';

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

  // Not measured: PgUp, the arrows, Home and End.
  it.each`
    key            | does
    ${'PageUp'}    | ${'page-up'}
    ${'ArrowDown'} | ${'line-down'}
    ${'ArrowUp'}   | ${'line-up'}
    ${'Home'}      | ${'start'}
    ${'End'}       | ${'end'}
  `('does $does for $key (not measured)', ({ key, does }) => {
    expect(getTopicKey(key, undefined)).toBe(does);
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
