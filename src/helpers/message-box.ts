import type {
  DialogLayout,
  MessageBoxIcon,
  MessageBoxResult,
} from '../elements/dialogs/message-box';
import { showDialog } from './dialog';

// TODO: Allow to disable the close box

export function showMessageBox(
  owner: Node | null,
  prompt: string,
  icon: MessageBoxIcon = null,
  title = '',
  layout: DialogLayout = 'ok',
  over?: Element,
): Promise<MessageBoxResult | undefined> {
  return showDialog(owner, 'paint-dialog-message-box', {
    prompt,
    icon,
    title,
    layout,
    ...(over ? { over } : {}),
  });
}

/**
 * Shows a message of a dialog that stays open behind it, centred on the
 * dialog's window, see centreOnApp(), and returns when it was closed.
 *
 * Measured in Windows 95 Paint: the messages of Stretch and Skew about its
 * numbers and that of Attributes about five characters are centred on the
 * dialog, also after it was dragged. The close button of their title bar
 * is grey, and a click on it does nothing (one reading each); Esc and
 * Enter close them, and on the range message Alt+Space opened a title menu
 * with Move only, as the title menu here shows for a grey close button.
 */
export function showDialogMessage(
  dialog: HTMLElement,
  prompt: string,
): Promise<MessageBoxResult | undefined> {
  const over = dialog.shadowRoot?.querySelector('paint-window');
  return showDialog(dialog, 'paint-dialog-message-box', {
    prompt,
    icon: 'warning',
    title: 'Paint',
    layout: 'ok',
    closeDisabled: true,
    ...(over ? { over } : {}),
  });
}
