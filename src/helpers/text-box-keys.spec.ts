import {
  KEYS_AFTER_SIZE_MESSAGE,
  KEYS_BLOCKED,
  KEYS_IN_BOX,
  KEYS_RELEASED,
} from './text-box-keys';

describe('the states of the keys of a box for a text', () => {
  // A state that follows another one replaces it as a whole: measured in
  // Windows 95 Paint, a cancelled Custom Zoom leaves no caret and lets the
  // shortcuts act, whatever state came before.
  test.each([
    ['in the box', KEYS_IN_BOX, [false, false, false, false]],
    ['released', KEYS_RELEASED, [true, false, false, false]],
    ['blocked', KEYS_BLOCKED, [true, true, false, false]],
    [
      'after the size message',
      KEYS_AFTER_SIZE_MESSAGE,
      [true, true, true, true],
    ],
  ])('names every flag for the keys %s', (_name, state, flags) => {
    const { isLost, isWithNobody, showsCaret, keepsShortcuts } = state;
    expect([isLost, isWithNobody, showsCaret, keepsShortcuts]).toEqual(flags);
    expect(Object.keys(state).sort((a, b) => a.localeCompare(b))).toEqual([
      'isLost',
      'isWithNobody',
      'keepsShortcuts',
      'showsCaret',
    ]);
  });
});
