import { getTextBoxKeys, type TextBoxKeysEvent } from './text-box-keys';

describe('getTextBoxKeys', () => {
  // Every flag of every state as [isLost, blocksTextCommands, showsCaret,
  // keepsShortcuts], against what was measured in Windows 95 Paint:
  // - click: a click into the box gives it the keys back;
  // - released: after a cancelled Custom Zoom no caret, a letter did not
  //   arrive, and Del, Ctrl+Z, Ctrl+L, Ctrl+X and Ctrl+V acted on the text;
  // - blocked: after a cancelled Paste From and after View Bitmap no caret
  //   and a letter did not arrive (the commands are kept from the text, as
  //   what the shortcuts do there was not measured);
  // - sizeMessage: after the message about the font size the whole text was
  //   selected with a caret at its start, and Del, Ctrl+Z, Backspace,
  //   Ctrl+A, Ctrl+T and Alt+E did nothing;
  // - fontsWindow: with the keys in the size field Paint's Ctrl commands
  //   acted on the text of the box.
  test.each([
    ['click', [false, false, false, false]],
    ['released', [true, false, false, false]],
    ['blocked', [true, true, false, false]],
    ['sizeMessage', [true, true, true, true]],
    ['fontsWindow', [false, false, false, false]],
  ] as [TextBoxKeysEvent, boolean[]][])(
    'gives for %s the flags %j',
    (event, flags) => {
      const { isLost, blocksTextCommands, showsCaret, keepsShortcuts } =
        getTextBoxKeys(event);
      expect([isLost, blocksTextCommands, showsCaret, keepsShortcuts]).toEqual(
        flags,
      );
    },
  );
});
