import {
  getTitleMenu,
  isTitleMenuOpenFor,
} from '../elements/window/title-menu';
import type { Window } from '../elements/window/window';
import type { DialogTitleMenu } from './dialog-key-controller';

/**
 * Returns the menu of the title bar of a dialog's window, for its keys, see
 * DialogKeyOptions.titleMenu. The window is looked up in the dialog's own
 * shadow root each time.
 */
export function getDialogTitleMenu(dialog: {
  readonly shadowRoot: ShadowRoot | null;
}): DialogTitleMenu {
  const getWindow = () =>
    dialog.shadowRoot?.querySelector<Window>('paint-window') ?? undefined;
  return {
    open: () => {
      const window = getWindow();
      if (window) {
        getTitleMenu(window)?.openByKey(window);
      }
    },
    isOpen: () => isTitleMenuOpenFor(getWindow()),
  };
}
