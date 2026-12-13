import {
  getTextBoxKeys,
  KEYS_AFTER_SIZE_MESSAGE,
  KEYS_BLOCKED,
  KEYS_IN_BOX,
  KEYS_IN_FONTS_WINDOW,
  KEYS_RELEASED,
  type TextBoxKeys,
  type TextBoxKeysEvent,
} from './text-box-keys';

const EVENTS: TextBoxKeysEvent[] = [
  'click',
  'released',
  'blocked',
  'sizeMessage',
  'fontsWindow',
];

/**
 * Returns where the keys go after the given events, one after the other.
 */
function after(events: TextBoxKeysEvent[]): TextBoxKeys {
  return events.reduce((_keys, event) => getTextBoxKeys(event), KEYS_IN_BOX);
}

describe('getTextBoxKeys', () => {
  // Measured in Windows 95 Paint, each from an ordinary box: a cancelled
  // Custom Zoom, the size message; Paste From and View Bitmap only for the
  // letters typed.
  test.each([
    ['click', KEYS_IN_BOX],
    ['released', KEYS_RELEASED],
    ['blocked', KEYS_BLOCKED],
    ['sizeMessage', KEYS_AFTER_SIZE_MESSAGE],
    ['fontsWindow', KEYS_IN_FONTS_WINDOW],
  ] as [TextBoxKeysEvent, TextBoxKeys][])(
    'gives for %s its state',
    (event, keys) => {
      expect(getTextBoxKeys(event)).toBe(keys);
    },
  );

  // Not measured from any state but an ordinary box: a later event replaces
  // the state before it as a whole, whatever it was.
  test.each(
    EVENTS.flatMap((earlier) => EVENTS.map((later) => [earlier, later])),
  )('leaves nothing of %s once %s follows', (earlier, later) => {
    expect(after([earlier, later])).toEqual(getTextBoxKeys(later));
  });

  test('ends the state after the size message when the Fonts window takes the keys', () => {
    expect(after(['sizeMessage', 'fontsWindow'])).toEqual({
      isLost: false,
      blocksTextCommands: false,
      showsCaret: false,
      keepsShortcuts: false,
    });
  });
});
