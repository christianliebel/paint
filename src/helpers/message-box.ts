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
 * dialog, also after it was dragged.
 */
export function showDialogMessage(
  dialog: HTMLElement,
  prompt: string,
): Promise<MessageBoxResult | undefined> {
  return showMessageBox(
    dialog,
    prompt,
    'warning',
    'Paint',
    'ok',
    dialog.shadowRoot?.querySelector('paint-window') ?? undefined,
  );
}
