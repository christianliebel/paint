import type {
  DialogLayout,
  MessageBoxResult,
} from '../elements/dialogs/message-box';
import { getKeyLetter } from './key-letter';

/**
 * The answers of the buttons whose letters are underlined, by the letter.
 */
const LETTER_ANSWERS: Partial<Record<string, MessageBoxResult>> = {
  y: 'yes',
  n: 'no',
};

/**
 * Returns the answer that a key press gives in a message box of the given
 * layout: Y for Yes and N for No, by the letter the key types, see
 * getKeyLetter(), where the message box has these buttons. With Ctrl or the
 * Command key held, a key gives no answer.
 *
 * Measured in Windows 95 Paint: Y answered Yes and N No in the question
 * about black and white, and N answered No in the question to save. Not
 * measured: Y in the question to save, the letters in the question to
 * enlarge the picture for a paste, and Alt or Shift with Y or N, which
 * answer here as well.
 */
export function getAnswerByKey(
  event: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey'>,
  layout: DialogLayout,
): MessageBoxResult | undefined {
  if (layout === 'ok' || event.ctrlKey || event.metaKey) {
    return undefined;
  }
  const letter = getKeyLetter(event);
  return letter ? LETTER_ANSWERS[letter] : undefined;
}
