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
