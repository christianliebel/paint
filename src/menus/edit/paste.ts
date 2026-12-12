import { getImageFromBlob } from '../../helpers/get-image-from-blob';
import { pasteImage } from '../../helpers/paste-image';
import { getTextEditing } from '../../helpers/text-editing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Pastes the image of the clipboard: it becomes a selected box that floats
 * above the picture {@see pasteImage}.
 */
export class PasteAction implements MenuAction {
  canExecute(): boolean {
    // TODO: Is there something we can paste?
    // Measured in Windows 95 Paint: with a box for a text open, Paste is grey
    // in the Edit menu and in the box's menu while the clipboard holds a
    // picture. Knowing that needs a read of the clipboard, which the browser
    // asks the user to allow, so Paste stays enabled here (a known
    // difference).
    return !!navigator.clipboard?.read;
  }

  async execute(context: DrawingContext): Promise<void> {
    // Measured in Windows 95 Paint: with a box for a text open, the text
    // of the clipboard is pasted into it, and a picture is not pasted.
    const editing = getTextEditing(context);
    if (editing) {
      await editing.paste();
      return;
    }

    const items = await navigator.clipboard.read();
    for (const item of items) {
      // An entry of the clipboard may offer its image in several formats.
      // The first one that can be read is pasted, and that one alone.
      for (const type of item.types.filter((type) => /^image\//.test(type))) {
        try {
          const blob = await item.getType(type);
          const image = await getImageFromBlob(blob);
          await pasteImage(image, context);
          return;
        } catch (e) {
          console.error('Clipboard API paste error', e);
        }
      }
    }
  }
}
