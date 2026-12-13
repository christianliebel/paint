import type { MenuEntry } from '../models/menu';
import { ShowThumbnailAction } from './view/show-thumbnail';

/**
 * The entries of the menu of the thumbnail window.
 *
 * Measured in Windows 95 Paint: one entry, "Thumbnail", with a check mark
 * and without a mnemonic. Choosing it hides the window, and View > Zoom >
 * Show Thumbnail is unchecked afterwards.
 */
export const THUMBNAIL_MENU_ENTRIES: MenuEntry[] = [
  {
    caption: 'Thumbnail',
    helpText: 'Shows or hides the thumbnail.',
    instance: new ShowThumbnailAction(),
  },
];
