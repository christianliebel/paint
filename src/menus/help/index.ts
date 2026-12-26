import { AboutAction } from './about';
import { HelpTopicsAction } from './help-topics';
import type { MenuEntry } from '../../models/menu';

export const helpMenu: MenuEntry = {
  caption: 'Help',
  mnemonic: 'H',
  helpText: '',
  entries: [
    {
      caption: 'Help Topics',
      mnemonic: 'H',
      helpText: 'Displays Help for the current task or command.',
      instance: new HelpTopicsAction(),
    },
    {
      separator: true,
    },
    {
      caption: 'About Paint',
      mnemonic: 'A',
      helpText: 'Displays program information, version number, and copyright.',
      instance: new AboutAction(),
    },
  ],
};
