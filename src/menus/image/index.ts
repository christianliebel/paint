import { AttributesAction } from './attributes';
import { InvertColorsAction } from './invert-image';
import { ClearImageAction } from './clear-image';
import { FlipRotateAction } from './flip-rotate';
import { StretchSkewAction } from './stretch-skew';
import type { MenuEntry } from '../../models/menu';

// The entries that the menu of a selection shows as well.
export const flipRotateEntry: MenuEntry = {
  caption: 'Flip/Rotate...',
  mnemonic: 'F',
  // shortcut: 'Ctrl+R', <- prevents reloading
  helpText: 'Flips or rotates the picture or a selection.',
  instance: new FlipRotateAction(),
};

export const stretchSkewEntry: MenuEntry = {
  caption: 'Stretch/Skew...',
  mnemonic: 'S',
  // The browser closes the tab with Ctrl+W before the page sees the key.
  shortcut: 'Ctrl+W',
  helpText: 'Stretches or skews the picture or a selection.',
  instance: new StretchSkewAction(),
};

export const invertColorsEntry: MenuEntry = {
  caption: 'Invert Colors',
  mnemonic: 'I',
  shortcut: 'Ctrl+I',
  helpText: 'Inverts the colors of the picture or a selection.',
  instance: new InvertColorsAction(),
};

export const imageMenu: MenuEntry = {
  caption: 'Image',
  mnemonic: 'I',
  helpText: '',
  entries: [
    flipRotateEntry,
    stretchSkewEntry,
    invertColorsEntry,
    {
      caption: 'Attributes...',
      mnemonic: 'A',
      shortcut: 'Ctrl+E',
      helpText: 'Changes the attributes of the picture.',
      instance: new AttributesAction(),
    },
    {
      caption: 'Clear Image',
      mnemonic: 'C',
      shortcut: 'Ctrl+Shft+N',
      helpText: 'Clears the picture or selection.',
      instance: new ClearImageAction(),
    },
  ],
};
