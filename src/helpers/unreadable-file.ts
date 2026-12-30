import { getImageFromBlob } from './get-image-from-blob';
import { showDialog } from './dialog';

/**
 * The failure of a file whose image cannot be read, after the user has been
 * told so, see readImageFile(). Whoever catches it has nothing left to tell
 * the user.
 */
export class UnreadableFileError extends Error {
  constructor(fileName: string) {
    super(`The file ${fileName} is not an image.`);
    this.name = 'UnreadableFileError';
  }
}

/**
 * The message about a file that is not an image, by its lines.
 *
 * Measured in Windows 95 Paint: File > Open and Edit > Paste From with a
 * text file show a message box titled "Paint" with the warning icon, three
 * lines and an OK button: the file's full path, "Paint cannot read this
 * file." and "This is not a valid bitmap file." (210 x 126, centred on
 * Paint's window, 4 readings each). The close button of its title bar is
 * drawn disabled; Enter, Esc and the space bar close it alike (2 readings
 * each, the space bar 1). A browser gives no path: the first line is the
 * file's name.
 */
export function getUnreadableFileMessage(fileName: string): string {
  return `${fileName}\nPaint cannot read this file.\nThis is not a valid bitmap file.`;
}

/**
 * Reads the image of a file that the user picked or handed over. If it
 * cannot be read, the given function is called, then the user is told so in
 * the application of the given node, and an UnreadableFileError is thrown
 * once the message is closed.
 *
 * Measured in Windows 95 Paint: after OK the dialog of File > Open or
 * Edit > Paste From does not show again, and the picture keeps its pixels.
 * After Paste From its name, its steps, its unsaved changes and a selected
 * box stay as well; what is left of the document after File > Open is
 * decided by openDocument().
 *
 * Differs on purpose: Windows 95 Paint opens bitmaps that are cut short
 * without a message (a header cut after 30 bytes as a black picture of the
 * header's size, named after the file; pixels cut short as a partly drawn
 * picture). The browser does not decode them, so they get this message:
 * reading them as Windows 95 Paint does would need a bitmap reader of the
 * application's own. Not measured: images of kinds that the browser cannot
 * decode, which get this message as well, and the message's sound.
 */
export async function readImageFile(
  file: File,
  owner: Node | null,
  onUnreadable?: () => void,
): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await getImageFromBlob(file);
  } catch {
    return refuseImageFile(file, owner, onUnreadable);
  }
}

/**
 * Tells in the application of the given node that the file cannot be read,
 * as readImageFile() does for a file that is no image: the given function
 * is called, then the message shows, and an UnreadableFileError is thrown
 * once it is closed.
 */
export async function refuseImageFile(
  file: File,
  owner: Node | null,
  onUnreadable?: () => void,
): Promise<never> {
  onUnreadable?.();
  await showDialog(owner, 'paint-dialog-message-box', {
    prompt: getUnreadableFileMessage(file.name),
    icon: 'warning',
    title: 'Paint',
    layout: 'ok',
    closeDisabled: true,
  });
  throw new UnreadableFileError(file.name);
}
